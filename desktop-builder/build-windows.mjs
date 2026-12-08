import { execSync } from 'child_process';
import fs from 'fs';
import path from 'path';
import crypto from 'crypto';

const ROOT_DIR = path.resolve(import.meta.dirname, '..');
const BUILDER_DIR = import.meta.dirname;
const DIST_SRC = path.join(ROOT_DIR, 'dist');
const DIST_COPY = path.join(BUILDER_DIR, 'dist');
const OUT_DIR = path.join(BUILDER_DIR, 'out');
const WIN_UNPACKED = path.join(OUT_DIR, 'win-unpacked');
const DESKTOP_DIST = path.join(ROOT_DIR, 'desktop-dist');

function run(cmd, cwd = BUILDER_DIR, env = process.env) {
  console.log(`> ${cmd}`);
  execSync(cmd, { cwd, stdio: 'inherit', env });
}

function sha256File(filePath) {
  const hash = crypto.createHash('sha256');
  const fd = fs.openSync(filePath, 'r');
  const buf = Buffer.alloc(1024 * 1024);
  let bytesRead = 0;
  try {
    while ((bytesRead = fs.readSync(fd, buf, 0, buf.length, null)) > 0) {
      hash.update(buf.subarray(0, bytesRead));
    }
  } finally {
    fs.closeSync(fd);
  }
  return hash.digest('hex');
}

function findNsisDir() {
  const cacheRoot = '/root/.cache/electron-builder';
  if (!fs.existsSync(cacheRoot)) return null;
  const stack = [cacheRoot];
  while (stack.length > 0) {
    const dir = stack.pop();
    const entries = fs.readdirSync(dir, { withFileTypes: true });
    for (const entry of entries) {
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) {
        if (fs.existsSync(path.join(full, 'linux', 'makensis'))) {
          return full;
        }
        stack.push(full);
      }
    }
  }
  return null;
}

// 1. Build Vite web bundle
run('npm run build', ROOT_DIR);

// 2. Copy dist into desktop-builder
fs.rmSync(DIST_COPY, { recursive: true, force: true });
fs.cpSync(DIST_SRC, DIST_COPY, { recursive: true });

// 3. Install electron + electron-builder if missing
if (!fs.existsSync(path.join(BUILDER_DIR, 'node_modules', 'electron-builder'))) {
  run('npm install --save-dev electron electron-builder --no-audit --no-fund');
}

// 4. Build unpacked Windows binary directory
fs.rmSync(OUT_DIR, { recursive: true, force: true });
run('npx electron-builder --win dir');

// 5. Prune unused locales (keep ru.pak and en-US.pak)
const localesDir = path.join(WIN_UNPACKED, 'locales');
if (fs.existsSync(localesDir)) {
  for (const file of fs.readdirSync(localesDir)) {
    if (file !== 'ru.pak' && file !== 'en-US.pak') {
      fs.rmSync(path.join(localesDir, file), { force: true });
    }
  }
}

// 6. Ensure desktop-dist exists and compile single-file GTA-SELP.exe via NSIS
fs.mkdirSync(DESKTOP_DIST, { recursive: true });
let nsisDir = findNsisDir();
let makensisPath = nsisDir ? path.join(nsisDir, 'linux', 'makensis') : null;
let makensisEnv = nsisDir ? { ...process.env, NSISDIR: nsisDir } : process.env;
if (!makensisPath) {
  const { createRequire } = await import('module');
  const require = createRequire(import.meta.url);
  const { getMakeNsisPath } = require(path.join(BUILDER_DIR, 'node_modules', 'app-builder-lib', 'out', 'toolsets', 'windows.js'));
  const resolved = await getMakeNsisPath('0.0.0');
  makensisPath = resolved.path;
  makensisEnv = { ...process.env, ...(resolved.env || {}) };
}
fs.rmSync('/tmp/nsis-3.0.4.1.7z', { force: true });
run(`"${makensisPath}" "${path.join(BUILDER_DIR, 'portable.nsi')}"`, BUILDER_DIR, makensisEnv);

// 7. Build portable ZIP of win-unpacked
const zipOut = path.join(DESKTOP_DIST, 'GTA-SELP-win64.zip');
fs.rmSync(zipOut, { force: true });
run(
  `python3 -c "import os, zipfile; z=zipfile.ZipFile('${zipOut}', 'w', zipfile.ZIP_DEFLATED, compresslevel=6); root='${WIN_UNPACKED}'; [z.write(os.path.join(r,f), os.path.join('GTA-SELP', os.path.relpath(os.path.join(r,f), root))) for r,_,fs_ in os.walk(root) for f in fs_]; z.close()"`,
);

// 8. Build GitHub Actions EXE kit zip
const kitOut = path.join(DESKTOP_DIST, 'GTA-SELP-github-kit.zip');
fs.rmSync(kitOut, { force: true });
const kitReadme = `# Сборка GTA-SELP.exe через GitHub Actions

1. Скопируйте содержимое этого архива в корень репозитория https://github.com/wiesel3070-sys/GTA-SELP
2. В package.json добавьте "main": "electron/main.cjs" и секцию "build":
   {
     "appId": "com.gtaselp.kamennaobi",
     "productName": "GTA-SELP",
     "win": { "target": ["portable"] },
     "files": ["electron/main.cjs", "dist/**/*"]
   }
3. Сделайте git push — GitHub Actions автоматически соберёт GTA-SELP.exe во вкладке Actions -> Artifacts.
`;
const tmpKitReadme = path.join(BUILDER_DIR, 'README-EXE.md');
fs.writeFileSync(tmpKitReadme, kitReadme, 'utf-8');
run(
  `python3 -c "import zipfile; z=zipfile.ZipFile('${kitOut}', 'w', zipfile.ZIP_DEFLATED); z.write('${path.join(BUILDER_DIR, 'main.cjs')}', 'electron/main.cjs'); z.write('${path.join(BUILDER_DIR, 'github-workflow.yml')}', '.github/workflows/build-exe.yml'); z.write('${tmpKitReadme}', 'README-EXE.md'); z.close()"`,
);
fs.rmSync(tmpKitReadme, { force: true });

// 9. Write manifest.json
const fileEntry = (filename) => {
  const full = path.join(DESKTOP_DIST, filename);
  if (!fs.existsSync(full)) return null;
  return {
    filename,
    sizeBytes: fs.statSync(full).size,
    sha256: sha256File(full),
  };
};

const manifest = {
  version: '1.0.0',
  platform: 'Windows 10 / 11 (64-bit)',
  builtAt: new Date().toISOString(),
  exe: fileEntry('GTA-SELP.exe'),
  zip: fileEntry('GTA-SELP-win64.zip'),
  kit: fileEntry('GTA-SELP-github-kit.zip'),
};
fs.writeFileSync(path.join(DESKTOP_DIST, 'manifest.json'), JSON.stringify(manifest, null, 2));

// 10. Cleanup temporary build artifacts
fs.rmSync(DIST_COPY, { recursive: true, force: true });
fs.rmSync(OUT_DIR, { recursive: true, force: true });

console.log('Windows desktop build complete:', manifest);
