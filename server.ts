import express from 'express';
import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 3000);
const DIST_DIR = path.resolve(__dirname, 'dist');
const DESKTOP_DIST_DIR = path.resolve(__dirname, 'desktop-dist');

interface ManifestFileInfo {
  filename: string;
  sizeBytes: number;
  sha256: string;
}

interface BuildManifest {
  version: string;
  platform: string;
  builtAt: string;
  exe: ManifestFileInfo | null;
  zip: ManifestFileInfo | null;
  kit: ManifestFileInfo | null;
}

function readFileInfo(filename: string): ManifestFileInfo | null {
  const fullPath = path.join(DESKTOP_DIST_DIR, filename);
  if (!fs.existsSync(fullPath)) return null;
  const stat = fs.statSync(fullPath);
  if (!stat.isFile()) return null;

  const hash = crypto.createHash('sha256');
  const fd = fs.openSync(fullPath, 'r');
  const buf = Buffer.alloc(1024 * 1024);
  let bytesRead = 0;
  try {
    while ((bytesRead = fs.readSync(fd, buf, 0, buf.length, null)) > 0) {
      hash.update(buf.subarray(0, bytesRead));
    }
  } finally {
    fs.closeSync(fd);
  }

  return {
    filename,
    sizeBytes: stat.size,
    sha256: hash.digest('hex'),
  };
}

let cachedManifest: BuildManifest | null = null;

function getBuildManifest(): BuildManifest {
  const manifestPath = path.join(DESKTOP_DIST_DIR, 'manifest.json');
  if (fs.existsSync(manifestPath)) {
    try {
      const raw = JSON.parse(fs.readFileSync(manifestPath, 'utf-8')) as BuildManifest;
      if (raw.exe && fs.existsSync(path.join(DESKTOP_DIST_DIR, raw.exe.filename))) {
        return raw;
      }
    } catch {
      // fall through to live inspect
    }
  }

  if (cachedManifest && cachedManifest.exe && fs.existsSync(path.join(DESKTOP_DIST_DIR, cachedManifest.exe.filename))) {
    return cachedManifest;
  }

  cachedManifest = {
    version: '1.0.0',
    platform: 'Windows 10 / 11 (64-bit)',
    builtAt: new Date().toISOString(),
    exe: readFileInfo('GTA-SELP.exe'),
    zip: readFileInfo('GTA-SELP-win64.zip'),
    kit: readFileInfo('GTA-SELP-github-kit.zip'),
  };
  return cachedManifest;
}

const ALLOWED_DOWNLOADS: Record<string, { file: string; mime: string }> = {
  'GTA-SELP.exe': {
    file: 'GTA-SELP.exe',
    mime: 'application/vnd.microsoft.portable-executable',
  },
  'GTA-SELP-win64.zip': {
    file: 'GTA-SELP-win64.zip',
    mime: 'application/zip',
  },
  'GTA-SELP-github-kit.zip': {
    file: 'GTA-SELP-github-kit.zip',
    mime: 'application/zip',
  },
};

async function startServer() {
  const app = express();

  app.get('/api/exe-info', (_req, res) => {
    const manifest = getBuildManifest();
    res.json(manifest);
  });

  app.get('/api/download/:filename', (req, res) => {
    const entry = ALLOWED_DOWNLOADS[req.params.filename];
    if (!entry) {
      res.status(404).json({ error: 'File not found' });
      return;
    }

    const filePath = path.join(DESKTOP_DIST_DIR, entry.file);
    if (!fs.existsSync(filePath)) {
      res.status(404).json({ error: 'Desktop build is not generated yet' });
      return;
    }

    const stat = fs.statSync(filePath);
    const totalSize = stat.size;
    const rangeHeader = req.headers.range;

    res.setHeader('Accept-Ranges', 'bytes');
    res.setHeader('Content-Type', entry.mime);
    res.setHeader('Content-Disposition', `attachment; filename="${entry.file}"`);
    res.setHeader('Cache-Control', 'no-store');

    if (rangeHeader) {
      const match = /^bytes=(\d*)-(\d*)$/.exec(rangeHeader);
      if (!match) {
        res.status(416).setHeader('Content-Range', `bytes */${totalSize}`).end();
        return;
      }

      const start = match[1] ? Number.parseInt(match[1], 10) : 0;
      const end = match[2] ? Math.min(Number.parseInt(match[2], 10), totalSize - 1) : totalSize - 1;

      if (Number.isNaN(start) || Number.isNaN(end) || start > end || start >= totalSize) {
        res.status(416).setHeader('Content-Range', `bytes */${totalSize}`).end();
        return;
      }

      const chunkSize = end - start + 1;
      res.status(206);
      res.setHeader('Content-Range', `bytes ${start}-${end}/${totalSize}`);
      res.setHeader('Content-Length', String(chunkSize));

      const stream = fs.createReadStream(filePath, { start, end });
      stream.on('error', () => {
        if (!res.headersSent) res.status(500).end();
      });
      stream.pipe(res);
      return;
    }

    res.setHeader('Content-Length', String(totalSize));
    const stream = fs.createReadStream(filePath);
    stream.on('error', () => {
      if (!res.headersSent) res.status(500).end();
    });
    stream.pipe(res);
  });

  if (process.env.NODE_ENV !== 'production') {
    app.get('/@vite/client', (_req, res) => {
      res.setHeader('Content-Type', 'application/javascript; charset=utf-8');
      res.setHeader('Cache-Control', 'no-store');
      res.send(`
const sheetsMap = new Map();
const linkSheetsMap = new Map();
if (typeof document !== 'undefined') {
  document.querySelectorAll('style[data-vite-dev-id]').forEach((el) => {
    sheetsMap.set(el.getAttribute('data-vite-dev-id'), el);
  });
  document.querySelectorAll('link[rel="stylesheet"][data-vite-dev-id]').forEach((el) => {
    linkSheetsMap.set(el.getAttribute('data-vite-dev-id'), el);
  });
}
let lastInsertedStyle;
export function updateStyle(id, content) {
  if (linkSheetsMap.has(id)) return;
  let style = sheetsMap.get(id);
  if (!style) {
    style = document.createElement('style');
    style.setAttribute('type', 'text/css');
    style.setAttribute('data-vite-dev-id', id);
    style.textContent = content;
    if (!lastInsertedStyle) {
      document.head.appendChild(style);
      setTimeout(() => { lastInsertedStyle = undefined; }, 0);
    } else {
      lastInsertedStyle.insertAdjacentElement('afterend', style);
    }
    lastInsertedStyle = style;
  } else if (style.textContent !== content) {
    style.textContent = content;
  }
  sheetsMap.set(id, style);
}
export function removeStyle(id) {
  if (linkSheetsMap.has(id)) {
    document.querySelectorAll('link[rel="stylesheet"][data-vite-dev-id="' + CSS.escape(id) + '"]').forEach((el) => el.remove());
    linkSheetsMap.delete(id);
  }
  const style = sheetsMap.get(id);
  if (style) {
    document.head.removeChild(style);
    sheetsMap.delete(id);
  }
}
export function createHotContext() {
  return {
    data: {},
    accept() {},
    acceptExports() {},
    dispose() {},
    prune() {},
    decline() {},
    invalidate() {},
    on() {},
    off() {},
    send() {},
  };
}
export function injectQuery(url, queryToInject) {
  if (url[0] !== '.' && url[0] !== '/') return url;
  const pathname = url.replace(/[?#].*$/, '');
  const parsed = new URL(url, 'http://vite.dev');
  return pathname + '?' + queryToInject + (parsed.search ? '&' + parsed.search.slice(1) : '') + (parsed.hash || '');
}
export class ErrorOverlay extends HTMLElement {}
`);
    });
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true, hmr: false, ws: false },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(DIST_DIR));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(DIST_DIR, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`GTA: Selpo server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
