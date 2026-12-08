import * as THREE from 'three';

function makeCanvas(w: number, h: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;
  return [canvas, ctx];
}

function finalizeTexture(
  canvas: HTMLCanvasElement,
  maxAniso: number,
  repeatX = 1,
  repeatY = 1,
  isColor = true,
  clamp = false
): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = isColor ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  tex.wrapS = clamp ? THREE.ClampToEdgeWrapping : THREE.RepeatWrapping;
  tex.wrapT = clamp ? THREE.ClampToEdgeWrapping : THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.anisotropy = Math.min(4, maxAniso);
  tex.needsUpdate = true;
  return tex;
}

function drawSignRivets(ctx: CanvasRenderingContext2D, w: number, h: number) {
  ctx.fillStyle = '#9ca3af';
  [
    [20, 20],
    [w - 20, 20],
    [20, h - 20],
    [w - 20, h - 20],
  ].forEach(([rx, ry]) => {
    ctx.beginPath();
    ctx.arc(rx, ry, 4.5, 0, Math.PI * 2);
    ctx.fill();
  });
}

export interface ProceduralTextures {
  mudGround: THREE.CanvasTexture;
  mudBump: THREE.CanvasTexture;
  roadAsphalt: THREE.CanvasTexture;
  birchBark: THREE.CanvasTexture;
  woodPlank: THREE.CanvasTexture;
  selpoSign: THREE.CanvasTexture;
  busSign: THREE.CanvasTexture;
  fenceNotes: THREE.CanvasTexture;
  hayStraw: THREE.CanvasTexture;
  tireTread: THREE.CanvasTexture;
  brickWall: THREE.CanvasTexture;
  garageDoor: THREE.CanvasTexture;
  metroSign: THREE.CanvasTexture;
  metroTile: THREE.CanvasTexture;
  salonBanner: THREE.CanvasTexture;
  selpoFloor: THREE.CanvasTexture;
  shelvesTex: THREE.CanvasTexture;
  mivinaSign: THREE.CanvasTexture;
  hospitalSign: THREE.CanvasTexture;
  atmScreen: THREE.CanvasTexture;
  izbaLog: THREE.CanvasTexture;
  homeSign: THREE.CanvasTexture;
  cashWad: THREE.CanvasTexture;
  clinicTile: THREE.CanvasTexture;
  depotSign: THREE.CanvasTexture;
  gardenSoil: THREE.CanvasTexture;
  wagonSide: THREE.CanvasTexture;
  pritonSign: THREE.CanvasTexture;
  crocScale: THREE.CanvasTexture;
  highwayAsphalt: THREE.CanvasTexture;
  highwaySign: THREE.CanvasTexture;
  bomzhGarageSign: THREE.CanvasTexture;
  busRouteSign: THREE.CanvasTexture;
  dumpsterSteel: THREE.CanvasTexture;
  policeSign: THREE.CanvasTexture;
  truckRust: THREE.CanvasTexture;
  walkwayTile: THREE.CanvasTexture;
  stoneIslandPatch: THREE.CanvasTexture;
  highwayBillboard: THREE.CanvasTexture;
  gypsySign: THREE.CanvasTexture;
  schoolSign: THREE.CanvasTexture;
  junkieHouseSign: THREE.CanvasTexture;
  dumpSign: THREE.CanvasTexture;
  lakeSign: THREE.CanvasTexture;
  waterBump: THREE.CanvasTexture;
  polycarbonateTex: THREE.CanvasTexture;
  azsSign: THREE.CanvasTexture;
  vasyaGarageSign: THREE.CanvasTexture;
  arenaSign: THREE.CanvasTexture;
  kioskSign: THREE.CanvasTexture;
  bankSign: THREE.CanvasTexture;
  ambulanceLivery: THREE.CanvasTexture;
  undergroundSign: THREE.CanvasTexture;
  carWashSign: THREE.CanvasTexture;
  azsPriceTotem: THREE.CanvasTexture;
  ambDepotSign: THREE.CanvasTexture;
  sergeySkylineSign: THREE.CanvasTexture;
  laptopScreenTex: THREE.CanvasTexture;
  outskirtGaragesSign: THREE.CanvasTexture;
  proletarkaSign: THREE.CanvasTexture;
  shawarmaSign: THREE.CanvasTexture;
  fourKSticker: THREE.CanvasTexture;
  rustyVazTex: THREE.CanvasTexture;
  transformerSign: THREE.CanvasTexture;
  electricianSign: THREE.CanvasTexture;
  vodokanalSign: THREE.CanvasTexture;
  pisklyaHouseSign: THREE.CanvasTexture;
  proletarkaFieldSign: THREE.CanvasTexture;
  fieldCropTex: THREE.CanvasTexture;
  dispose: () => void;
}

export function createProceduralTextures(maxAniso: number): ProceduralTextures {
  // 1. Mud & grass terrain texture + bump heightmap for realistic surface relief
  const [mudC, mudCtx] = makeCanvas(512, 512);
  const [bumpC, bumpCtx] = makeCanvas(512, 512);
  mudCtx.fillStyle = '#292219';
  mudCtx.fillRect(0, 0, 512, 512);
  bumpCtx.fillStyle = '#808080';
  bumpCtx.fillRect(0, 0, 512, 512);

  for (let i = 0; i < 2400; i++) {
    const x = Math.random() * 512;
    const y = Math.random() * 512;
    const r = 1 + Math.random() * 6;
    const shade = i % 4 === 0 ? '#1e1812' : i % 4 === 1 ? '#362d22' : i % 4 === 2 ? '#2c331f' : '#3d3327';
    mudCtx.fillStyle = shade;
    mudCtx.beginPath();
    mudCtx.arc(x, y, r, 0, Math.PI * 2);
    mudCtx.fill();

    bumpCtx.fillStyle = i % 2 === 0 ? '#a8a8a8' : '#555555';
    bumpCtx.beginPath();
    bumpCtx.arc(x, y, r * 0.9, 0, Math.PI * 2);
    bumpCtx.fill();
  }
  const mudGround = finalizeTexture(mudC, maxAniso, 48, 48, true);
  const mudBump = finalizeTexture(bumpC, maxAniso, 48, 48, false);

  // 2. Detailed village road texture with gravel shoulders, cracks & tire ruts
  const [roadC, roadCtx] = makeCanvas(256, 256);
  roadCtx.fillStyle = '#38342f';
  roadCtx.fillRect(0, 0, 256, 256);
  // Gravel shoulders
  roadCtx.fillStyle = '#504637';
  roadCtx.fillRect(0, 0, 20, 256);
  roadCtx.fillRect(236, 0, 20, 256);
  for (let i = 0; i < 1100; i++) {
    roadCtx.fillStyle = i % 3 === 0 ? '#272320' : i % 3 === 1 ? '#4a443d' : '#5e5344';
    roadCtx.fillRect(Math.random() * 256, Math.random() * 256, 2 + Math.random() * 4, 2 + Math.random() * 3);
  }
  // Subtle worn wheel tracks & dashed center seam
  roadCtx.fillStyle = 'rgba(20, 16, 12, 0.45)';
  roadCtx.fillRect(54, 0, 34, 256);
  roadCtx.fillRect(168, 0, 34, 256);
  roadCtx.fillStyle = 'rgba(226, 220, 200, 0.35)';
  for (let y = 16; y < 256; y += 64) {
    roadCtx.fillRect(125, y, 6, 28);
  }
  const roadAsphalt = finalizeTexture(roadC, maxAniso, 1, 18, true);

  // 2b. Wide 2-Lane Highway Asphalt with crisp edge lines & dashed median
  const [hwyC, hwyCtx] = makeCanvas(512, 256);
  hwyCtx.fillStyle = '#2b2d30';
  hwyCtx.fillRect(0, 0, 512, 256);
  // Gravel shoulders
  hwyCtx.fillStyle = '#4f4739';
  hwyCtx.fillRect(0, 0, 26, 256);
  hwyCtx.fillRect(486, 0, 26, 256);
  for (let i = 0; i < 1500; i++) {
    hwyCtx.fillStyle = i % 2 === 0 ? '#232528' : '#373a3e';
    hwyCtx.fillRect(26 + Math.random() * 460, Math.random() * 256, 3, 3);
  }
  // White shoulder stripes
  hwyCtx.fillStyle = '#e5e7eb';
  hwyCtx.fillRect(36, 0, 8, 256);
  hwyCtx.fillRect(468, 0, 8, 256);
  // Dashed yellow/white centerline
  hwyCtx.fillStyle = '#facc15';
  for (let y = 12; y < 256; y += 64) {
    hwyCtx.fillRect(251, y, 10, 34);
  }
  const highwayAsphalt = finalizeTexture(hwyC, maxAniso, 1, 24, true);

  // 3. Birch bark texture
  const [birchC, birchCtx] = makeCanvas(128, 256);
  birchCtx.fillStyle = '#e7e2d8';
  birchCtx.fillRect(0, 0, 128, 256);
  for (let i = 0; i < 70; i++) {
    birchCtx.fillStyle = i % 4 === 0 ? '#181715' : '#3a3732';
    birchCtx.fillRect(Math.random() * 110, Math.random() * 250, 10 + Math.random() * 38, 2 + Math.random() * 5);
  }
  const birchBark = finalizeTexture(birchC, maxAniso, 1, 2, true);

  // 4. Weathered timber planks
  const [woodC, woodCtx] = makeCanvas(256, 256);
  woodCtx.fillStyle = '#4c3826';
  woodCtx.fillRect(0, 0, 256, 256);
  for (let y = 0; y < 256; y += 32) {
    woodCtx.fillStyle = y % 64 === 0 ? '#453221' : '#553e2b';
    woodCtx.fillRect(0, y, 256, 30);
    woodCtx.fillStyle = '#251a10';
    woodCtx.fillRect(0, y + 30, 256, 2);
    for (let g = 0; g < 14; g++) {
      woodCtx.fillStyle = 'rgba(25,18,10,0.22)';
      woodCtx.fillRect(0, y + Math.random() * 28, 256, 1);
    }
  }
  const woodPlank = finalizeTexture(woodC, maxAniso, 2, 2, true);

  // 5. Flickering SELPO signboard (crisp padding + rivets)
  const [signC, signCtx] = makeCanvas(512, 160);
  signCtx.fillStyle = '#1b1612';
  signCtx.fillRect(0, 0, 512, 160);
  signCtx.strokeStyle = '#e5a93c';
  signCtx.lineWidth = 8;
  signCtx.strokeRect(10, 10, 492, 140);
  drawSignRivets(signCtx, 512, 160);
  signCtx.textAlign = 'center';
  signCtx.fillStyle = '#090705';
  signCtx.font = 'bold 72px sans-serif';
  signCtx.fillText('СЕЛЬПО', 259, 91, 440);
  signCtx.fillStyle = '#f5b841';
  signCtx.fillText('СЕЛЬПО', 256, 88, 440);
  signCtx.fillStyle = '#e5decb';
  signCtx.font = 'bold 21px sans-serif';
  signCtx.fillText('ПРОДУКТЫ · ГРЕЧКА · 200 КМ', 256, 130, 440);
  const selpoSign = finalizeTexture(signC, maxAniso, 1, 1, true, true);

  // 6. Bus stop weathered sign (high-res, zero clipping, Bogdans stop here!)
  const [busC, busCtx] = makeCanvas(512, 192);
  busCtx.fillStyle = '#1e3a5f';
  busCtx.fillRect(0, 0, 512, 192);
  busCtx.strokeStyle = '#e2e8f0';
  busCtx.lineWidth = 7;
  busCtx.strokeRect(12, 12, 488, 168);
  drawSignRivets(busCtx, 512, 192);
  busCtx.textAlign = 'center';
  busCtx.fillStyle = '#f8fafc';
  busCtx.font = 'bold 40px sans-serif';
  busCtx.fillText('ОСТАНОВКА «СЕЛЬПО»', 256, 78, 448);
  busCtx.fillStyle = '#fde047';
  busCtx.font = 'bold 24px sans-serif';
  busCtx.fillText('АВТОБУС «БОГДАН» · ПО РАСПИСАНИЮ', 256, 134, 448);
  const busSign = finalizeTexture(busC, maxAniso, 1, 1, true, true);

  // 7. Fence notes texture (512x256 weathered planks, graffiti & layered flyers)
  const [fenceC, fenceCtx] = makeCanvas(512, 256);
  fenceCtx.fillStyle = '#4e3927';
  fenceCtx.fillRect(0, 0, 512, 256);
  for (let x = 0; x < 512; x += 32) {
    fenceCtx.fillStyle = (x / 32) % 3 === 0 ? '#5c4430' : (x / 32) % 2 === 0 ? '#473322' : '#533d29';
    fenceCtx.fillRect(x, 0, 29, 256);
    fenceCtx.fillStyle = '#24170d';
    fenceCtx.fillRect(x + 29, 0, 3, 256);
    // Nail heads & wood grain
    fenceCtx.fillStyle = '#1f140c';
    fenceCtx.fillRect(x + 13, 38, 4, 4);
    fenceCtx.fillRect(x + 13, 212, 4, 4);
    fenceCtx.fillStyle = 'rgba(20, 12, 5, 0.2)';
    fenceCtx.fillRect(x + 8, 20, 2, 180);
    fenceCtx.fillRect(x + 20, 45, 2, 160);
  }
  // Chalk graffiti along bottom planks
  fenceCtx.save();
  fenceCtx.fillStyle = 'rgba(226, 232, 240, 0.55)';
  fenceCtx.font = 'bold 20px monospace';
  fenceCtx.fillText('СЕЛЬПО ЖИВО · 2007', 22, 238);
  fenceCtx.fillStyle = 'rgba(248, 113, 113, 0.65)';
  fenceCtx.fillText('ГРИША ЛОХ', 340, 232);
  fenceCtx.restore();

  // Tilted flyers & handwritten notes with pins/tape
  const drawFlyer = (
    fx: number,
    fy: number,
    fw: number,
    fh: number,
    angle: number,
    paper: string,
    title: string,
    sub: string,
    accent: string
  ) => {
    fenceCtx.save();
    fenceCtx.translate(fx, fy);
    fenceCtx.rotate(angle);
    fenceCtx.fillStyle = 'rgba(0,0,0,0.35)';
    fenceCtx.fillRect(-fw / 2 + 4, -fh / 2 + 5, fw, fh);
    fenceCtx.fillStyle = paper;
    fenceCtx.fillRect(-fw / 2, -fh / 2, fw, fh);
    fenceCtx.strokeStyle = '#a8a29e';
    fenceCtx.lineWidth = 2;
    fenceCtx.strokeRect(-fw / 2, -fh / 2, fw, fh);
    // Duct tape / pushpin
    fenceCtx.fillStyle = '#d97706';
    fenceCtx.fillRect(-14, -fh / 2 - 5, 28, 10);
    fenceCtx.fillStyle = accent;
    fenceCtx.fillRect(-fw / 2 + 8, -fh / 2 + 10, fw - 16, 18);
    fenceCtx.fillStyle = '#ffffff';
    fenceCtx.font = 'bold 12px sans-serif';
    fenceCtx.textAlign = 'center';
    fenceCtx.fillText(title, 0, -fh / 2 + 23, fw - 20);
    fenceCtx.fillStyle = '#1c1917';
    fenceCtx.font = 'bold 11px monospace';
    fenceCtx.fillText(sub, 0, 8, fw - 14);
    for (let l = 22; l < fh / 2 - 12; l += 10) {
      fenceCtx.fillStyle = '#57534e';
      fenceCtx.fillRect(-fw / 2 + 10, l, fw - 20 - (l % 12), 3);
    }
    fenceCtx.restore();
  };
  drawFlyer(88, 106, 94, 122, -0.06, '#fef3c7', 'ЯМПОЛЬ', 'Матарик ждёт!', '#b45309');
  drawFlyer(205, 98, 98, 128, 0.05, '#f8fafc', 'ПРОПАЛ ЛИС', 'Спасти ночью', '#dc2626');
  drawFlyer(326, 108, 92, 118, -0.04, '#ecfccb', 'КОЛЁСА', 'В лесу ищи', '#15803d');
  drawFlyer(436, 96, 88, 116, 0.07, '#fee2e2', 'УКАЗ №14', 'Гречку сдать!', '#7f1d1d');
  const fenceNotes = finalizeTexture(fenceC, maxAniso, 1, 1, true, true);

  // 8. Hay bale straw texture
  const [hayC, hayCtx] = makeCanvas(128, 128);
  hayCtx.fillStyle = '#c49a3a';
  hayCtx.fillRect(0, 0, 128, 128);
  for (let i = 0; i < 240; i++) {
    hayCtx.strokeStyle = i % 2 === 0 ? '#deb552' : '#967122';
    hayCtx.beginPath();
    const x = Math.random() * 128;
    const y = Math.random() * 128;
    hayCtx.moveTo(x, y);
    hayCtx.lineTo(x + (Math.random() - 0.5) * 26, y + (Math.random() - 0.5) * 10);
    hayCtx.stroke();
  }
  const hayStraw = finalizeTexture(hayC, maxAniso, 2, 2, true);

  // 9. Tractor rubber tread texture
  const [tireC, tireCtx] = makeCanvas(128, 128);
  tireCtx.fillStyle = '#1b1b1d';
  tireCtx.fillRect(0, 0, 128, 128);
  tireCtx.fillStyle = '#2c2c30';
  for (let y = 0; y < 128; y += 16) {
    tireCtx.fillRect(8, y, 48, 8);
    tireCtx.fillRect(72, y + 8, 48, 8);
  }
  const tireTread = finalizeTexture(tireC, maxAniso, 3, 2, true);

  // 10. Brick wall for Garages
  const [brickC, brickCtx] = makeCanvas(256, 256);
  brickCtx.fillStyle = '#6b655e';
  brickCtx.fillRect(0, 0, 256, 256);
  for (let row = 0; row < 16; row++) {
    const offset = row % 2 === 0 ? 0 : 16;
    for (let col = -1; col < 9; col++) {
      const shade = (row + col) % 3 === 0 ? '#7d4436' : (row + col) % 2 === 0 ? '#8c4c3b' : '#6c3b2f';
      brickCtx.fillStyle = shade;
      brickCtx.fillRect(col * 32 + offset + 2, row * 16 + 2, 28, 12);
    }
  }
  const brickWall = finalizeTexture(brickC, maxAniso, 2, 2, true);

  // 11. Corrugated rusted metal garage door
  const [gDoorC, gDoorCtx] = makeCanvas(256, 256);
  gDoorCtx.fillStyle = '#3b4a54';
  gDoorCtx.fillRect(0, 0, 256, 256);
  for (let x = 0; x < 256; x += 16) {
    gDoorCtx.fillStyle = x % 32 === 0 ? '#2f3c45' : '#4a5a66';
    gDoorCtx.fillRect(x, 0, 10, 256);
  }
  gDoorCtx.fillStyle = 'rgba(130, 65, 30, 0.38)';
  gDoorCtx.fillRect(0, 190, 256, 66);
  const garageDoor = finalizeTexture(gDoorC, maxAniso, 1, 1, true);

  // 12. Metro "Пиздовка" (Бахмут) sign — balanced emblem & safe margins
  const [mSignC, mSignCtx] = makeCanvas(512, 160);
  mSignCtx.fillStyle = '#0d2319';
  mSignCtx.fillRect(0, 0, 512, 160);
  mSignCtx.strokeStyle = '#22c55e';
  mSignCtx.lineWidth = 7;
  mSignCtx.strokeRect(10, 10, 492, 140);
  mSignCtx.fillStyle = '#14532d';
  mSignCtx.beginPath();
  mSignCtx.arc(68, 80, 38, 0, Math.PI * 2);
  mSignCtx.fill();
  mSignCtx.strokeStyle = '#4ade80';
  mSignCtx.lineWidth = 4;
  mSignCtx.stroke();
  mSignCtx.fillStyle = '#4ade80';
  mSignCtx.font = 'bold 48px sans-serif';
  mSignCtx.textAlign = 'center';
  mSignCtx.fillText('М', 68, 97);
  mSignCtx.textAlign = 'left';
  mSignCtx.fillStyle = '#f8fafc';
  mSignCtx.font = 'bold 38px sans-serif';
  mSignCtx.fillText('МЕТРО «ПИЗДОВКА»', 124, 72, 360);
  mSignCtx.fillStyle = '#a7f3d0';
  mSignCtx.font = 'bold 22px sans-serif';
  mSignCtx.fillText('ЛИНИЯ БАХМУТ · ПЕРРОН ВНИЗУ', 124, 118, 360);
  const metroSign = finalizeTexture(mSignC, maxAniso, 1, 1, true, true);

  // 13. Underground Metro Tiles
  const [mTileC, mTileCtx] = makeCanvas(256, 256);
  mTileCtx.fillStyle = '#9ca89e';
  mTileCtx.fillRect(0, 0, 256, 256);
  for (let y = 0; y < 256; y += 32) {
    for (let x = 0; x < 256; x += 64) {
      mTileCtx.fillStyle = (x + y) % 64 === 0 ? '#b7c2b9' : '#a3b0a6';
      mTileCtx.fillRect(x + 2, y + 2, 60, 28);
    }
  }
  const metroTile = finalizeTexture(mTileC, maxAniso, 3, 2, true);

  // 14. Auto Salon Banner (Danil Basaev — moved out of village along distant road)
  const [salonC, salonCtx] = makeCanvas(512, 160);
  salonCtx.fillStyle = '#111827';
  salonCtx.fillRect(0, 0, 512, 160);
  salonCtx.strokeStyle = '#38bdf8';
  salonCtx.lineWidth = 7;
  salonCtx.strokeRect(10, 10, 492, 140);
  drawSignRivets(salonCtx, 512, 160);
  salonCtx.textAlign = 'center';
  salonCtx.fillStyle = '#38bdf8';
  salonCtx.font = 'bold 30px sans-serif';
  salonCtx.fillText('АВТОСАЛОН · ДАНИЛ БАСАЕВ', 256, 58, 456);
  salonCtx.fillStyle = '#facc15';
  salonCtx.font = 'bold 23px sans-serif';
  salonCtx.fillText('АУКЦИОН АВТО ИЗ США (COPART)', 256, 100, 456);
  salonCtx.fillStyle = '#cbd5e1';
  salonCtx.font = 'bold 17px sans-serif';
  salonCtx.fillText('БИТЫЕ ТАЧКИ · У ТРАССЫ ЗА СЕЛОМ', 256, 134, 456);
  const salonBanner = finalizeTexture(salonC, maxAniso, 1, 1, true, true);

  // 15. Selpo Interior Linoleum Floor
  const [floorC, floorCtx] = makeCanvas(256, 256);
  floorCtx.fillStyle = '#8b8373';
  floorCtx.fillRect(0, 0, 256, 256);
  for (let y = 0; y < 256; y += 64) {
    for (let x = 0; x < 256; x += 64) {
      floorCtx.fillStyle = ((x + y) / 64) % 2 === 0 ? '#a89f8d' : '#7a7263';
      floorCtx.fillRect(x + 1, y + 1, 62, 62);
    }
  }
  const selpoFloor = finalizeTexture(floorC, maxAniso, 3, 2, true);

  // 16. Grocery Store Shelves Texture
  const [shelfC, shelfCtx] = makeCanvas(256, 256);
  shelfCtx.fillStyle = '#2d241b';
  shelfCtx.fillRect(0, 0, 256, 256);
  for (let row = 0; row < 4; row++) {
    const sy = row * 64;
    shelfCtx.fillStyle = '#6b533b';
    shelfCtx.fillRect(0, sy + 54, 256, 8);
    for (let px = 8; px < 246; px += 26) {
      const colors = ['#d97706', '#dc2626', '#2563eb', '#ca8a04', '#16a34a'];
      shelfCtx.fillStyle = colors[(px + row * 7) % colors.length];
      shelfCtx.fillRect(px, sy + 16, 18, 36);
      shelfCtx.fillStyle = '#f8fafc';
      shelfCtx.fillRect(px + 2, sy + 22, 14, 10);
    }
  }
  const shelvesTex = finalizeTexture(shelfC, maxAniso, 2, 1, true);

  // 17. Uncle Petya Mivina Sign (512x192 crisp garage sign)
  const [mivC, mivCtx] = makeCanvas(512, 192);
  mivCtx.fillStyle = '#7f1d1d';
  mivCtx.fillRect(0, 0, 512, 192);
  mivCtx.strokeStyle = '#facc15';
  mivCtx.lineWidth = 8;
  mivCtx.strokeRect(10, 10, 492, 172);
  drawSignRivets(mivCtx, 512, 192);
  mivCtx.textAlign = 'center';
  mivCtx.fillStyle = '#facc15';
  mivCtx.font = 'bold 54px sans-serif';
  mivCtx.fillText('ЛАПША «МИВИНА»', 256, 86, 448);
  mivCtx.fillStyle = '#fef2f2';
  mivCtx.font = 'bold 28px sans-serif';
  mivCtx.fillText('ГАРАЖ ДЯДИ ПЕТИ · 45 ₽', 256, 142, 448);
  const mivinaSign = finalizeTexture(mivC, maxAniso, 1, 1, true, true);

  // 18. Village Hospital (ФАП) Sign
  const [hospC, hospCtx] = makeCanvas(512, 160);
  hospCtx.fillStyle = '#f8fafc';
  hospCtx.fillRect(0, 0, 512, 160);
  hospCtx.strokeStyle = '#dc2626';
  hospCtx.lineWidth = 8;
  hospCtx.strokeRect(10, 10, 492, 140);
  hospCtx.fillStyle = '#dc2626';
  hospCtx.fillRect(42, 36, 26, 88);
  hospCtx.fillRect(22, 67, 66, 26);
  hospCtx.fillStyle = '#0f172a';
  hospCtx.font = 'bold 40px sans-serif';
  hospCtx.textAlign = 'left';
  hospCtx.fillText('БОЛЬНИЦА · ФАП', 112, 74, 372);
  hospCtx.fillStyle = '#dc2626';
  hospCtx.font = 'bold 22px sans-serif';
  hospCtx.fillText('«СЕЛЬПО-МЕД» · 24/7', 112, 118, 372);
  const hospitalSign = finalizeTexture(hospC, maxAniso, 1, 1, true, true);

  // 19. ATM Terminal Screen (Села-дала Банк)
  const [atmC, atmCtx] = makeCanvas(256, 256);
  atmCtx.fillStyle = '#0f172a';
  atmCtx.fillRect(0, 0, 256, 256);
  atmCtx.fillStyle = '#15803d';
  atmCtx.fillRect(14, 14, 228, 60);
  atmCtx.fillStyle = '#f8fafc';
  atmCtx.font = 'bold 21px sans-serif';
  atmCtx.textAlign = 'center';
  atmCtx.fillText('СЕЛА-ДАЛА БАНК', 128, 52, 212);
  atmCtx.fillStyle = '#0284c7';
  atmCtx.fillRect(26, 92, 204, 108);
  atmCtx.fillStyle = '#e0f2fe';
  atmCtx.font = 'bold 22px monospace';
  atmCtx.fillText('ВСТАВЬТЕ КАРТУ', 128, 138);
  atmCtx.font = '18px monospace';
  atmCtx.fillStyle = '#fde047';
  atmCtx.fillText('КОМИССИЯ 0%', 128, 174);
  const atmScreen = finalizeTexture(atmC, maxAniso, 1, 1, true);

  // 20. Izba Timber Logs
  const [logC, logCtx] = makeCanvas(256, 256);
  logCtx.fillStyle = '#6c492c';
  logCtx.fillRect(0, 0, 256, 256);
  for (let y = 0; y < 256; y += 32) {
    const grad = logCtx.createLinearGradient(0, y, 0, y + 32);
    grad.addColorStop(0, '#3d2817');
    grad.addColorStop(0.45, '#8a5d38');
    grad.addColorStop(0.85, '#593b22');
    grad.addColorStop(1, '#291a0d');
    logCtx.fillStyle = grad;
    logCtx.fillRect(0, y, 256, 32);
    for (let i = 0; i < 8; i++) {
      logCtx.fillStyle = 'rgba(20, 12, 6, 0.18)';
      logCtx.fillRect(0, y + 6 + Math.random() * 18, 256, 2);
    }
  }
  const izbaLog = finalizeTexture(logC, maxAniso, 2, 2, true);

  // 21. Protagonist Home Signboard (high-res 512x192, clean padding)
  const [homeC, homeCtx] = makeCanvas(512, 192);
  homeCtx.fillStyle = '#292524';
  homeCtx.fillRect(0, 0, 512, 192);
  homeCtx.strokeStyle = '#f59e0b';
  homeCtx.lineWidth = 7;
  homeCtx.strokeRect(10, 10, 492, 172);
  drawSignRivets(homeCtx, 512, 192);
  homeCtx.fillStyle = '#fef3c7';
  homeCtx.font = 'bold 40px sans-serif';
  homeCtx.textAlign = 'center';
  homeCtx.fillText('ДОМ ГГ · УЛ. ОБИ, 1', 256, 84, 448);
  homeCtx.fillStyle = '#fbbf24';
  homeCtx.font = 'bold 26px sans-serif';
  homeCtx.fillText('КРОВАТЬ · СЕЙФ · ОГОРОД', 256, 138, 448);
  const homeSign = finalizeTexture(homeC, maxAniso, 1, 1, true, true);

  // 22. Cash Banknote Stack (Пачка рублей)
  const [cashC, cashCtx] = makeCanvas(128, 64);
  cashCtx.fillStyle = '#15803d';
  cashCtx.fillRect(0, 0, 128, 64);
  cashCtx.strokeStyle = '#bbf7d0';
  cashCtx.lineWidth = 4;
  cashCtx.strokeRect(4, 4, 120, 56);
  cashCtx.fillStyle = '#fef9c3';
  cashCtx.fillRect(52, 4, 24, 56);
  cashCtx.fillStyle = '#14532d';
  cashCtx.font = 'bold 22px sans-serif';
  cashCtx.textAlign = 'center';
  cashCtx.fillText('₽', 28, 40);
  cashCtx.fillText('₽', 100, 40);
  const cashWad = finalizeTexture(cashC, maxAniso, 1, 1, true);

  // 23. Clean Hospital Tile Floor
  const [clinC, clinCtx] = makeCanvas(256, 256);
  clinCtx.fillStyle = '#e2e8f0';
  clinCtx.fillRect(0, 0, 256, 256);
  for (let y = 0; y < 256; y += 64) {
    for (let x = 0; x < 256; x += 64) {
      clinCtx.fillStyle = ((x + y) / 64) % 2 === 0 ? '#f1f5f9' : '#cbd5e1';
      clinCtx.fillRect(x + 1, y + 1, 62, 62);
    }
  }
  const clinicTile = finalizeTexture(clinC, maxAniso, 3, 2, true);

  // 24. Wagon Depot Signboard (Вагонное депо · Дядя Армен)
  const [depC, depCtx] = makeCanvas(512, 160);
  depCtx.fillStyle = '#1f2421';
  depCtx.fillRect(0, 0, 512, 160);
  depCtx.strokeStyle = '#d97706';
  depCtx.lineWidth = 8;
  depCtx.strokeRect(10, 10, 492, 140);
  drawSignRivets(depCtx, 512, 160);
  depCtx.fillStyle = '#f59e0b';
  depCtx.font = 'bold 42px sans-serif';
  depCtx.textAlign = 'center';
  depCtx.fillText('ВАГОННОЕ ДЕПО', 256, 68, 448);
  depCtx.fillStyle = '#e7e5e4';
  depCtx.font = 'bold 23px sans-serif';
  depCtx.fillText('ЗА СЕЛЬПО · ДЯДЯ АРМЕН (350 ₽)', 256, 116, 448);
  const depotSign = finalizeTexture(depC, maxAniso, 1, 1, true, true);

  // 25. Rich Garden Bed Soil Texture
  const [soilC, soilCtx] = makeCanvas(256, 256);
  soilCtx.fillStyle = '#291c12';
  soilCtx.fillRect(0, 0, 256, 256);
  for (let y = 0; y < 256; y += 24) {
    soilCtx.fillStyle = y % 48 === 0 ? '#1e130b' : '#362518';
    soilCtx.fillRect(0, y, 256, 18);
  }
  for (let i = 0; i < 650; i++) {
    soilCtx.fillStyle = i % 2 === 0 ? '#422e1e' : '#170e07';
    soilCtx.fillRect(Math.random() * 256, Math.random() * 256, 3, 3);
  }
  const gardenSoil = finalizeTexture(soilC, maxAniso, 2, 2, true);

  // 26. Freight Railway Wagon Planking
  const [wagC, wagCtx] = makeCanvas(256, 256);
  wagCtx.fillStyle = '#3f523a';
  wagCtx.fillRect(0, 0, 256, 256);
  for (let x = 0; x < 256; x += 32) {
    wagCtx.fillStyle = '#2d3b29';
    wagCtx.fillRect(x, 0, 4, 256);
  }
  wagCtx.fillStyle = '#78350f';
  wagCtx.fillRect(0, 200, 256, 56);
  wagCtx.fillStyle = '#f1f5f9';
  wagCtx.font = 'bold 24px monospace';
  wagCtx.fillText('РЖД-404', 72, 128);
  const wagonSide = finalizeTexture(wagC, maxAniso, 2, 1, true);

  // 27. Forest Crocodile Den Signboard (Притон с крокодилом)
  const [pritC, pritCtx] = makeCanvas(512, 192);
  pritCtx.fillStyle = '#1c1210';
  pritCtx.fillRect(0, 0, 512, 192);
  pritCtx.strokeStyle = '#ef4444';
  pritCtx.lineWidth = 8;
  pritCtx.strokeRect(10, 10, 492, 172);
  drawSignRivets(pritCtx, 512, 192);
  pritCtx.textAlign = 'center';
  pritCtx.fillStyle = '#84cc16';
  pritCtx.font = 'bold 42px sans-serif';
  pritCtx.fillText('ПРИТОН В ЛЕСУ', 256, 78, 448);
  pritCtx.fillStyle = '#fca5a5';
  pritCtx.font = 'bold 26px sans-serif';
  pritCtx.fillText('ОСТОРОЖНО: КРОКОДИЛ!', 256, 134, 448);
  const pritonSign = finalizeTexture(pritC, maxAniso, 1, 1, true, true);

  // 28. Crocodile Armored Scales Texture
  const [crocC, crocCtx] = makeCanvas(256, 256);
  crocCtx.fillStyle = '#2d3b1e';
  crocCtx.fillRect(0, 0, 256, 256);
  for (let y = 0; y < 256; y += 24) {
    for (let x = 0; x < 256; x += 28) {
      crocCtx.fillStyle = (x + y) % 48 === 0 ? '#3f5228' : '#232e16';
      crocCtx.fillRect(x + 2, y + 2, 22, 18);
      crocCtx.strokeStyle = '#141a0d';
      crocCtx.lineWidth = 2;
      crocCtx.strokeRect(x + 2, y + 2, 22, 18);
    }
  }
  const crocScale = finalizeTexture(crocC, maxAniso, 2, 2, true);

  // 29. Highway Gantry Road Sign (Выезд на трассу)
  const [hwySC, hwySCtx] = makeCanvas(512, 160);
  hwySCtx.fillStyle = '#0f5132';
  hwySCtx.fillRect(0, 0, 512, 160);
  hwySCtx.strokeStyle = '#f8fafc';
  hwySCtx.lineWidth = 8;
  hwySCtx.strokeRect(10, 10, 492, 140);
  hwySCtx.textAlign = 'center';
  hwySCtx.fillStyle = '#ffffff';
  hwySCtx.font = 'bold 34px sans-serif';
  hwySCtx.fillText('ТРАССА М-4 · ВЫЕЗД', 256, 66, 456);
  hwySCtx.fillStyle = '#fde047';
  hwySCtx.font = 'bold 24px sans-serif';
  hwySCtx.fillText('← ЯМПОЛЬ 12   |   БАХМУТ 40 →', 256, 120, 456);
  const highwaySign = finalizeTexture(hwySC, maxAniso, 1, 1, true, true);

  // 30. Junkyard Garage Sign (Гараж с хламом · Бомжи)
  const [bmC, bmCtx] = makeCanvas(512, 192);
  bmCtx.fillStyle = '#29221c';
  bmCtx.fillRect(0, 0, 512, 192);
  bmCtx.strokeStyle = '#f59e0b';
  bmCtx.lineWidth = 8;
  bmCtx.strokeRect(10, 10, 492, 172);
  drawSignRivets(bmCtx, 512, 192);
  bmCtx.textAlign = 'center';
  bmCtx.fillStyle = '#fbbf24';
  bmCtx.font = 'bold 40px sans-serif';
  bmCtx.fillText('ГАРАЖ · СВАЛКА ХЛАМА', 256, 78, 448);
  bmCtx.fillStyle = '#d6d3d1';
  bmCtx.font = 'bold 25px sans-serif';
  bmCtx.fillText('МЕСТНЫЕ БОМЖИ · НЕ ЗЛИ ИХ!', 256, 134, 448);
  const bomzhGarageSign = finalizeTexture(bmC, maxAniso, 1, 1, true, true);

  // 31. Bogdan Bus Route Placard
  const [brC, brCtx] = makeCanvas(512, 128);
  brCtx.fillStyle = '#f8fafc';
  brCtx.fillRect(0, 0, 512, 128);
  brCtx.strokeStyle = '#1e293b';
  brCtx.lineWidth = 6;
  brCtx.strokeRect(6, 6, 500, 116);
  brCtx.textAlign = 'center';
  brCtx.fillStyle = '#dc2626';
  brCtx.font = 'bold 42px sans-serif';
  brCtx.fillText('404  СЕЛЬПО — ЯМПОЛЬ', 256, 60, 472);
  brCtx.fillStyle = '#0f172a';
  brCtx.font = 'bold 24px sans-serif';
  brCtx.fillText('БОГДАН А092 · ЛЬГОТ НЕТ', 256, 102, 472);
  const busRouteSign = finalizeTexture(brC, maxAniso, 1, 1, true, true);

  // 32. Detailed Dumpster Ribbed Steel Texture
  const [dmpC, dmpCtx] = makeCanvas(512, 256);
  dmpCtx.fillStyle = '#2c4c34';
  dmpCtx.fillRect(0, 0, 512, 256);
  for (let x = 0; x < 512; x += 32) {
    dmpCtx.fillStyle = x % 64 === 0 ? '#233f2a' : '#35593e';
    dmpCtx.fillRect(x, 0, 18, 256);
  }
  // Rust stains & grime near bottom
  dmpCtx.fillStyle = 'rgba(120, 53, 15, 0.45)';
  dmpCtx.fillRect(0, 180, 512, 76);
  for (let i = 0; i < 40; i++) {
    dmpCtx.fillStyle = 'rgba(92, 42, 14, 0.32)';
    dmpCtx.fillRect(Math.random() * 500, 110 + Math.random() * 110, 6, 36);
  }
  // Hazard yellow-black warning stripe
  for (let x = 0; x < 512; x += 28) {
    dmpCtx.fillStyle = (x / 28) % 2 === 0 ? '#eab308' : '#18181b';
    dmpCtx.fillRect(x, 12, 28, 16);
  }
  dmpCtx.fillStyle = '#f8fafc';
  dmpCtx.font = 'bold 34px sans-serif';
  dmpCtx.textAlign = 'center';
  dmpCtx.fillText('ТКО · СЕЛЬПО №1', 256, 112);
  dmpCtx.fillStyle = '#fde047';
  dmpCtx.font = 'bold 20px monospace';
  dmpCtx.fillText('НЕ БРОСАТЬ КАМЕНЬ', 256, 152);
  const dumpsterSteel = finalizeTexture(dmpC, maxAniso, 1, 1, true, true);

  // 33. Police Station + SIZO Signboard
  const [polC, polCtx] = makeCanvas(512, 160);
  polCtx.fillStyle = '#0f2544';
  polCtx.fillRect(0, 0, 512, 160);
  polCtx.fillStyle = '#1d4ed8';
  polCtx.fillRect(0, 0, 512, 22);
  polCtx.fillStyle = '#dc2626';
  polCtx.fillRect(0, 138, 512, 22);
  polCtx.strokeStyle = '#93c5fd';
  polCtx.lineWidth = 4;
  polCtx.strokeRect(10, 26, 492, 108);
  drawSignRivets(polCtx, 512, 160);
  polCtx.textAlign = 'center';
  polCtx.fillStyle = '#f8fafc';
  polCtx.font = 'bold 42px sans-serif';
  polCtx.fillText('ПОЛИЦИЯ · СИЗО', 256, 80, 460);
  polCtx.fillStyle = '#fde047';
  polCtx.font = 'bold 22px sans-serif';
  polCtx.fillText('ДЕЖУРНАЯ ЧАСТЬ №1 · С. СЕЛЬПО', 256, 118, 460);
  const policeSign = finalizeTexture(polC, maxAniso, 1, 1, true, true);

  // 34. Abandoned Soviet Truck Rusted Paint
  const [trkC, trkCtx] = makeCanvas(256, 256);
  trkCtx.fillStyle = '#3b6d7c';
  trkCtx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 420; i++) {
    trkCtx.fillStyle =
      i % 3 === 0 ? 'rgba(124, 45, 18, 0.42)' : i % 3 === 1 ? 'rgba(87, 35, 16, 0.36)' : 'rgba(161, 98, 7, 0.25)';
    trkCtx.fillRect(Math.random() * 240, Math.random() * 240, 8 + Math.random() * 28, 4 + Math.random() * 18);
  }
  trkCtx.strokeStyle = 'rgba(20, 20, 20, 0.45)';
  trkCtx.lineWidth = 3;
  trkCtx.strokeRect(10, 10, 236, 236);
  const truckRust = finalizeTexture(trkC, maxAniso, 1, 1, true, false);

  // 35. Concrete Paver Tile Texture (Store Walkway)
  const [wlkC, wlkCtx] = makeCanvas(256, 256);
  wlkCtx.fillStyle = '#64625d';
  wlkCtx.fillRect(0, 0, 256, 256);
  for (let y = 0; y < 256; y += 64) {
    for (let x = 0; x < 256; x += 64) {
      const shade = 92 + Math.floor(Math.random() * 18);
      wlkCtx.fillStyle = `rgb(${shade}, ${shade - 2}, ${shade - 5})`;
      wlkCtx.fillRect(x + 2, y + 2, 60, 60);
    }
  }
  wlkCtx.strokeStyle = '#3d3a35';
  wlkCtx.lineWidth = 3;
  for (let i = 0; i <= 256; i += 64) {
    wlkCtx.beginPath();
    wlkCtx.moveTo(i, 0);
    wlkCtx.lineTo(i, 256);
    wlkCtx.stroke();
    wlkCtx.beginPath();
    wlkCtx.moveTo(0, i);
    wlkCtx.lineTo(256, i);
    wlkCtx.stroke();
  }
  const walkwayTile = finalizeTexture(wlkC, maxAniso, 2, 3, true, false);

  // 36. Stone Island Sleeve Compass Patch (for Sportiki)
  const [siC, siCtx] = makeCanvas(128, 128);
  siCtx.fillStyle = '#0c0d10';
  siCtx.fillRect(0, 0, 128, 128);
  siCtx.strokeStyle = '#a3e635';
  siCtx.lineWidth = 5;
  siCtx.strokeRect(8, 8, 112, 112);
  siCtx.strokeStyle = '#facc15';
  siCtx.lineWidth = 3;
  siCtx.beginPath();
  siCtx.arc(64, 64, 34, 0, Math.PI * 2);
  siCtx.stroke();
  siCtx.fillStyle = '#facc15';
  for (let i = 0; i < 4; i++) {
    siCtx.save();
    siCtx.translate(64, 64);
    siCtx.rotate((i * Math.PI) / 2);
    siCtx.beginPath();
    siCtx.moveTo(0, -40);
    siCtx.lineTo(8, -10);
    siCtx.lineTo(0, 0);
    siCtx.lineTo(-8, -10);
    siCtx.closePath();
    siCtx.fill();
    siCtx.restore();
  }
  siCtx.fillStyle = '#84cc16';
  siCtx.beginPath();
  siCtx.arc(64, 64, 8, 0, Math.PI * 2);
  siCtx.fill();
  const stoneIslandPatch = finalizeTexture(siC, maxAniso, 1, 1, true, false);

  // 37. Highway M-4 East Extension Billboard
  const [hbC, hbCtx] = makeCanvas(512, 256);
  hbCtx.fillStyle = '#1e3a8a';
  hbCtx.fillRect(0, 0, 512, 256);
  hbCtx.strokeStyle = '#f8fafc';
  hbCtx.lineWidth = 8;
  hbCtx.strokeRect(12, 12, 488, 232);
  drawSignRivets(hbCtx, 512, 256);
  hbCtx.fillStyle = '#f8fafc';
  hbCtx.font = 'bold 42px sans-serif';
  hbCtx.textAlign = 'center';
  hbCtx.fillText('ТРАССА М-4 «ДОН»', 256, 78, 450);
  hbCtx.fillStyle = '#fde047';
  hbCtx.font = 'bold 30px sans-serif';
  hbCtx.fillText('ЛЕОНИДА → 404 КМ', 256, 134, 450);
  hbCtx.fillStyle = '#cbd5e1';
  hbCtx.font = 'bold 22px monospace';
  hbCtx.fillText('ОСТОРОЖНО: ОБОЧИНА И ЯМЫ', 256, 192, 450);
  const highwayBillboard = finalizeTexture(hbC, maxAniso, 1, 1, true, false);

  // 38. Gypsy House Signboard
  const [gypC, gypCtx] = makeCanvas(512, 160);
  gypCtx.fillStyle = '#4c0519';
  gypCtx.fillRect(0, 0, 512, 160);
  gypCtx.strokeStyle = '#fbbf24';
  gypCtx.lineWidth = 8;
  gypCtx.strokeRect(8, 8, 496, 144);
  drawSignRivets(gypCtx, 512, 160);
  gypCtx.textAlign = 'center';
  gypCtx.fillStyle = '#fde047';
  gypCtx.font = 'bold 42px sans-serif';
  gypCtx.fillText('ДОМ ЦЫГАН · ТАБОР', 256, 74, 460);
  gypCtx.fillStyle = '#fecdd3';
  gypCtx.font = 'bold 22px sans-serif';
  gypCtx.fillText('ЗОЛОТО · КОНЕЙ НЕ ТРОГАТЬ', 256, 122, 460);
  const gypsySign = finalizeTexture(gypC, maxAniso, 1, 1, true, true);

  // 39. Abandoned School Signboard
  const [schC, schCtx] = makeCanvas(512, 160);
  schCtx.fillStyle = '#334155';
  schCtx.fillRect(0, 0, 512, 160);
  schCtx.fillStyle = 'rgba(15, 23, 42, 0.35)';
  for (let i = 0; i < 60; i++) {
    schCtx.fillRect(Math.random() * 490, Math.random() * 140, 14, 6);
  }
  schCtx.strokeStyle = '#94a3b8';
  schCtx.lineWidth = 6;
  schCtx.strokeRect(10, 10, 492, 140);
  drawSignRivets(schCtx, 512, 160);
  schCtx.textAlign = 'center';
  schCtx.fillStyle = '#f8fafc';
  schCtx.font = 'bold 34px sans-serif';
  schCtx.fillText('ЗАБРОШЕННАЯ ШКОЛА №0', 256, 72, 460);
  schCtx.fillStyle = '#fca5a5';
  schCtx.font = 'bold 22px sans-serif';
  schCtx.fillText('АВАРИЙНЫЙ ОБЪЕКТ · ВХОД ВОСПРЕЩЁН', 256, 118, 460);
  const schoolSign = finalizeTexture(schC, maxAniso, 1, 1, true, true);

  // 40. Abandoned Junkie House Sign
  const [jnkC, jnkCtx] = makeCanvas(512, 160);
  jnkCtx.fillStyle = '#292524';
  jnkCtx.fillRect(0, 0, 512, 160);
  jnkCtx.strokeStyle = '#a8a29e';
  jnkCtx.lineWidth = 6;
  jnkCtx.strokeRect(10, 10, 492, 140);
  jnkCtx.textAlign = 'center';
  jnkCtx.fillStyle = '#f87171';
  jnkCtx.font = 'bold 30px sans-serif';
  jnkCtx.fillText('ЗАБРОШЕННЫЙ ДОМ НАРКОМАНОВ', 256, 72, 470);
  jnkCtx.fillStyle = '#d6d3d1';
  jnkCtx.font = 'bold 22px monospace';
  jnkCtx.fillText('ТИХО! КРЫША ГНИЛАЯ', 256, 120, 460);
  const junkieHouseSign = finalizeTexture(jnkC, maxAniso, 1, 1, true, true);

  // 41. Village Dump Signboard
  const [dmxC, dmxCtx] = makeCanvas(512, 160);
  dmxCtx.fillStyle = '#422006';
  dmxCtx.fillRect(0, 0, 512, 160);
  dmxCtx.strokeStyle = '#eab308';
  dmxCtx.lineWidth = 8;
  dmxCtx.strokeRect(8, 8, 496, 144);
  drawSignRivets(dmxCtx, 512, 160);
  dmxCtx.textAlign = 'center';
  dmxCtx.fillStyle = '#fde047';
  dmxCtx.font = 'bold 38px sans-serif';
  dmxCtx.fillText('СЕЛЬСКАЯ СВАЛКА', 256, 72, 460);
  dmxCtx.fillStyle = '#fed7aa';
  dmxCtx.font = 'bold 22px sans-serif';
  dmxCtx.fillText('МЕТАЛЛОЛОМ · КУЗОВА · ХЛАМ', 256, 120, 460);
  const dumpSign = finalizeTexture(dmxC, maxAniso, 1, 1, true, true);

  // 42. Lake Signboard
  const [lakC, lakCtx] = makeCanvas(512, 160);
  lakCtx.fillStyle = '#0c4a6e';
  lakCtx.fillRect(0, 0, 512, 160);
  lakCtx.strokeStyle = '#7dd3fc';
  lakCtx.lineWidth = 6;
  lakCtx.strokeRect(10, 10, 492, 140);
  drawSignRivets(lakCtx, 512, 160);
  lakCtx.textAlign = 'center';
  lakCtx.fillStyle = '#f0f9ff';
  lakCtx.font = 'bold 38px sans-serif';
  lakCtx.fillText('ОЗЕРО КАРПОВОЕ', 256, 74, 460);
  lakCtx.fillStyle = '#bae6fd';
  lakCtx.font = 'bold 22px sans-serif';
  lakCtx.fillText('ПЛЯЖ · РЫБАЛКА · ШАШЛЫКИ', 256, 120, 460);
  const lakeSign = finalizeTexture(lakC, maxAniso, 1, 1, true, true);

  // 43. Water Ripple Bump Texture (for Puddles and Lake)
  const [wbC, wbCtx] = makeCanvas(256, 256);
  wbCtx.fillStyle = '#808080';
  wbCtx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 42; i++) {
    const cx = Math.random() * 256;
    const cy = Math.random() * 256;
    const r = 10 + Math.random() * 28;
    const grad = wbCtx.createRadialGradient(cx, cy, 1, cx, cy, r);
    grad.addColorStop(0, 'rgba(215, 215, 215, 0.35)');
    grad.addColorStop(0.55, 'rgba(95, 95, 95, 0.35)');
    grad.addColorStop(1, 'rgba(128, 128, 128, 0)');
    wbCtx.fillStyle = grad;
    wbCtx.beginPath();
    wbCtx.arc(cx, cy, r, 0, Math.PI * 2);
    wbCtx.fill();
  }
  const waterBump = finalizeTexture(wbC, maxAniso, 3, 3, false, false);

  // Ribbed cellular polycarbonate texture for greenhouse (eliminates blank glass clipping artifacts)
  const [pcC, pcCtx] = makeCanvas(256, 256);
  pcCtx.fillStyle = '#c8f7df';
  pcCtx.fillRect(0, 0, 256, 256);
  for (let x = 0; x < 256; x += 8) {
    pcCtx.fillStyle = x % 32 === 0 ? 'rgba(15, 118, 110, 0.36)' : 'rgba(20, 83, 45, 0.14)';
    pcCtx.fillRect(x, 0, 2, 256);
    pcCtx.fillStyle = 'rgba(255, 255, 255, 0.28)';
    pcCtx.fillRect(x + 2, 0, 2, 256);
  }
  for (let y = 0; y < 256; y += 64) {
    pcCtx.fillStyle = 'rgba(15, 23, 42, 0.2)';
    pcCtx.fillRect(0, y, 256, 3);
  }
  const polycarbonateTex = finalizeTexture(pcC, maxAniso, 4, 2, true, false);

  // AZS Gas Station sign
  const [azsC, azsCtx] = makeCanvas(512, 160);
  azsCtx.fillStyle = '#b91c1c';
  azsCtx.fillRect(0, 0, 512, 160);
  azsCtx.fillStyle = '#facc15';
  azsCtx.fillRect(0, 126, 512, 34);
  azsCtx.strokeStyle = '#ffffff';
  azsCtx.lineWidth = 5;
  azsCtx.strokeRect(8, 8, 496, 144);
  azsCtx.fillStyle = '#ffffff';
  azsCtx.font = 'bold 40px sans-serif';
  azsCtx.textAlign = 'center';
  azsCtx.fillText('АЗС «НЕФТЬ-СЕЛЬПО»', 256, 62);
  azsCtx.fillStyle = '#fef08a';
  azsCtx.font = 'bold 23px monospace';
  azsCtx.fillText('АИ-92: ДЕФИЦИТ! · ДТ: ЛИМИТ', 256, 102);
  azsCtx.fillStyle = '#111827';
  azsCtx.font = 'bold 18px sans-serif';
  azsCtx.fillText('ЗАПРАВКА ПО ТАЛОНАМ И ЗА РУБЛИ', 256, 148);
  drawSignRivets(azsCtx, 512, 160);
  const azsSign = finalizeTexture(azsC, maxAniso, 1, 1, true, true);

  // Uncle Vasya Repair Garage sign
  const [vgC, vgCtx] = makeCanvas(512, 160);
  vgCtx.fillStyle = '#1e293b';
  vgCtx.fillRect(0, 0, 512, 160);
  vgCtx.fillStyle = '#f59e0b';
  vgCtx.fillRect(0, 0, 512, 18);
  vgCtx.fillRect(0, 142, 512, 18);
  vgCtx.fillStyle = '#f8fafc';
  vgCtx.font = 'bold 36px sans-serif';
  vgCtx.textAlign = 'center';
  vgCtx.fillText('ГАРАЖ ДЯДИ ВАСИ', 256, 66);
  vgCtx.fillStyle = '#fbbf24';
  vgCtx.font = 'bold 22px monospace';
  vgCtx.fillText('АВТО-РЕМКOMПЛЕКТЫ · КУЗОВ · МОТОР', 256, 112);
  drawSignRivets(vgCtx, 512, 160);
  const vasyaGarageSign = finalizeTexture(vgC, maxAniso, 1, 1, true, true);

  // Village Arena & Noggano Concert banner
  const [arC, arCtx] = makeCanvas(512, 192);
  const arGrad = arCtx.createLinearGradient(0, 0, 512, 192);
  arGrad.addColorStop(0, '#111827');
  arGrad.addColorStop(0.5, '#3b0764');
  arGrad.addColorStop(1, '#111827');
  arCtx.fillStyle = arGrad;
  arCtx.fillRect(0, 0, 512, 192);
  arCtx.strokeStyle = '#facc15';
  arCtx.lineWidth = 6;
  arCtx.strokeRect(8, 8, 496, 176);
  arCtx.fillStyle = '#facc15';
  arCtx.font = 'bold 42px sans-serif';
  arCtx.textAlign = 'center';
  arCtx.fillText('НОГГАНО · LIVE', 256, 68);
  arCtx.fillStyle = '#ffffff';
  arCtx.font = 'bold 26px sans-serif';
  arCtx.fillText('«ЗАСТРАХУЙ БРАТУХУ»', 256, 114);
  arCtx.fillStyle = '#fda4af';
  arCtx.font = 'bold 18px monospace';
  arCtx.fillText('ДЕРЕВЕНСКАЯ АРЕНА · BMW M5 E60 GOLD', 256, 156);
  const arenaSign = finalizeTexture(arC, maxAniso, 1, 1, true, true);

  // Kiosk Gazava & Khrumki sign
  const [kiC, kiCtx] = makeCanvas(512, 140);
  kiCtx.fillStyle = '#047857';
  kiCtx.fillRect(0, 0, 512, 140);
  kiCtx.fillStyle = '#fde047';
  kiCtx.fillRect(0, 102, 512, 38);
  kiCtx.fillStyle = '#ffffff';
  kiCtx.font = 'bold 38px sans-serif';
  kiCtx.textAlign = 'center';
  kiCtx.fillText('КИОСК «У ОСТАНОВКИ»', 256, 56);
  kiCtx.fillStyle = '#fef08a';
  kiCtx.font = 'bold 22px sans-serif';
  kiCtx.fillText('ХОЛОДНАЯ ГАЗЯВА · ХРУМКИ', 256, 88);
  kiCtx.fillStyle = '#14532d';
  kiCtx.font = 'bold 18px monospace';
  kiCtx.fillText('ГАЗЯВА 35 ₽ · ХРУМКИ 45 ₽', 256, 127);
  const kioskSign = finalizeTexture(kiC, maxAniso, 1, 1, true, true);

  // Small Town Bank sign
  const [bkC, bkCtx] = makeCanvas(512, 140);
  bkCtx.fillStyle = '#064e3b';
  bkCtx.fillRect(0, 0, 512, 140);
  bkCtx.strokeStyle = '#fbbf24';
  bkCtx.lineWidth = 6;
  bkCtx.strokeRect(8, 8, 496, 124);
  bkCtx.fillStyle = '#fde68a';
  bkCtx.font = 'bold 38px sans-serif';
  bkCtx.textAlign = 'center';
  bkCtx.fillText('СЕЛЬСКИЙ БАНК', 256, 60);
  bkCtx.fillStyle = '#d1fae5';
  bkCtx.font = 'bold 20px monospace';
  bkCtx.fillText('ПЕНСИИ · КАССА №1 · ВКЛАДЫ', 256, 104);
  drawSignRivets(bkCtx, 512, 140);
  const bankSign = finalizeTexture(bkC, maxAniso, 1, 1, true, true);

  // Ambulance 103 Side Livery (high-detail)
  const [amC, amCtx] = makeCanvas(512, 256);
  amCtx.fillStyle = '#f8fafc';
  amCtx.fillRect(0, 0, 512, 256);
  // Subtle lower body sill & wheel arch accent
  amCtx.fillStyle = '#e2e8f0';
  amCtx.fillRect(0, 224, 512, 32);
  // Bold red+yellow high-vis stripe band
  amCtx.fillStyle = '#dc2626';
  amCtx.fillRect(0, 114, 512, 42);
  amCtx.fillStyle = '#facc15';
  amCtx.fillRect(0, 108, 512, 6);
  amCtx.fillRect(0, 156, 512, 6);
  // Rear Battenburg red/yellow safety chevrons
  for (let i = 0; i < 6; i++) {
    amCtx.fillStyle = i % 2 === 0 ? '#dc2626' : '#facc15';
    amCtx.fillRect(454, 42 + i * 30, 58, 30);
  }
  // Medical Cross + Star of Life emblem
  amCtx.fillStyle = '#ffffff';
  amCtx.fillRect(28, 80, 92, 92);
  amCtx.fillStyle = '#dc2626';
  amCtx.fillRect(62, 88, 24, 76);
  amCtx.fillRect(36, 114, 76, 24);
  amCtx.strokeStyle = '#991b1b';
  amCtx.lineWidth = 3;
  amCtx.strokeRect(28, 80, 92, 92);
  // Dark tinted ambulance compartment frosted window
  amCtx.fillStyle = '#1e293b';
  amCtx.fillRect(148, 26, 150, 56);
  amCtx.fillStyle = '#cbd5e1';
  amCtx.fillRect(154, 32, 138, 44);
  amCtx.fillStyle = '#ffffff';
  amCtx.fillRect(216, 39, 14, 30);
  amCtx.fillRect(208, 47, 30, 14);
  // Door seam lines & handle
  amCtx.strokeStyle = '#94a3b8';
  amCtx.lineWidth = 2;
  amCtx.strokeRect(320, 18, 126, 212);
  amCtx.fillStyle = '#334155';
  amCtx.fillRect(334, 174, 22, 8);
  // Crisp Russian EMS lettering
  amCtx.fillStyle = '#0f172a';
  amCtx.font = 'bold 26px sans-serif';
  amCtx.textAlign = 'center';
  amCtx.fillText('СКОРАЯ ПОМОЩЬ', 284, 102);
  amCtx.fillStyle = '#ffffff';
  amCtx.font = 'bold 24px monospace';
  amCtx.fillText('МЕДСЛУЖБА · 103', 284, 143);
  amCtx.fillStyle = '#dc2626';
  amCtx.font = 'bold 20px monospace';
  amCtx.fillText('ФАП · ЭКСТРЕННАЯ БРИГАДА', 268, 198);
  const ambulanceLivery = finalizeTexture(amC, maxAniso, 1, 1, true, true);

  // Underground Illegal Ammo Garage sign
  const [ugC, ugCtx] = makeCanvas(512, 160);
  ugCtx.fillStyle = '#09090b';
  ugCtx.fillRect(0, 0, 512, 160);
  ugCtx.fillStyle = '#f59e0b';
  for (let i = 0; i < 512; i += 32) {
    ugCtx.fillRect(i, 0, 16, 14);
    ugCtx.fillRect(i + 16, 146, 16, 14);
  }
  ugCtx.strokeStyle = '#ef4444';
  ugCtx.lineWidth = 4;
  ugCtx.strokeRect(10, 18, 492, 124);
  ugCtx.textAlign = 'center';
  ugCtx.fillStyle = '#f8fafc';
  ugCtx.font = 'bold 34px sans-serif';
  ugCtx.fillText('ПОДПОЛЬНЫЙ ГАРАЖ · БК', 256, 68);
  ugCtx.fillStyle = '#fbbf24';
  ugCtx.font = 'bold 21px monospace';
  ugCtx.fillText('ОБОЙМЫ 9ММ · ЧЁРНЫЙ РЫНОК · КРОТ', 256, 112);
  const undergroundSign = finalizeTexture(ugC, maxAniso, 1, 1, true, true);

  // Car Wash Banshi sign
  const [cwC, cwCtx] = makeCanvas(512, 160);
  cwCtx.fillStyle = '#0f172a';
  cwCtx.fillRect(0, 0, 512, 160);
  cwCtx.fillStyle = '#0284c7';
  cwCtx.fillRect(0, 116, 512, 44);
  cwCtx.strokeStyle = '#38bdf8';
  cwCtx.lineWidth = 5;
  cwCtx.strokeRect(8, 8, 496, 144);
  cwCtx.textAlign = 'center';
  cwCtx.fillStyle = '#f8fafc';
  cwCtx.font = 'bold 36px sans-serif';
  cwCtx.fillText('АВТОМОЙКА «БАНШИ»', 256, 62);
  cwCtx.fillStyle = '#fde68a';
  cwCtx.font = 'bold 21px sans-serif';
  cwCtx.fillText('ПЕНА · ПОЛИРОВКА · ПОДРАБОТКА 24/7', 256, 98);
  cwCtx.fillStyle = '#ffffff';
  cwCtx.font = 'bold 19px monospace';
  cwCtx.fillText('МОЙКА АВТО 35 ₽ · СМЕНА У БАНШИ +120 ₽', 256, 144);
  drawSignRivets(cwCtx, 512, 160);
  const carWashSign = finalizeTexture(cwC, maxAniso, 1, 1, true, true);

  // AZS Digital Price Totem
  const [ptC, ptCtx] = makeCanvas(256, 512);
  ptCtx.fillStyle = '#7f1d1d';
  ptCtx.fillRect(0, 0, 256, 512);
  ptCtx.fillStyle = '#111827';
  ptCtx.fillRect(18, 22, 220, 468);
  ptCtx.fillStyle = '#dc2626';
  ptCtx.fillRect(18, 22, 220, 74);
  ptCtx.textAlign = 'center';
  ptCtx.fillStyle = '#facc15';
  ptCtx.font = 'bold 30px sans-serif';
  ptCtx.fillText('АЗС 24 ЧАСА', 128, 70);
  const fuels = [
    ['АИ-92', '54.90'],
    ['АИ-95', '59.40'],
    ['ДТ', '62.10'],
    ['МОЙКА', '35.00'],
  ];
  fuels.forEach(([label, price], idx) => {
    const y = 122 + idx * 88;
    ptCtx.fillStyle = '#1e293b';
    ptCtx.fillRect(30, y, 196, 70);
    ptCtx.textAlign = 'left';
    ptCtx.fillStyle = '#f8fafc';
    ptCtx.font = 'bold 24px sans-serif';
    ptCtx.fillText(label, 42, y + 44);
    ptCtx.textAlign = 'right';
    ptCtx.fillStyle = '#4ade80';
    ptCtx.font = 'bold 28px monospace';
    ptCtx.fillText(price, 214, y + 44);
  });
  const azsPriceTotem = finalizeTexture(ptC, maxAniso, 1, 1, true, true);

  // Ambulance Depot Fascia Sign
  const [adC, adCtx] = makeCanvas(512, 140);
  adCtx.fillStyle = '#f8fafc';
  adCtx.fillRect(0, 0, 512, 140);
  adCtx.fillStyle = '#dc2626';
  adCtx.fillRect(0, 0, 512, 20);
  adCtx.fillRect(0, 120, 512, 20);
  adCtx.fillRect(28, 34, 18, 72);
  adCtx.fillRect(8, 60, 58, 20);
  adCtx.fillStyle = '#0f172a';
  adCtx.textAlign = 'center';
  adCtx.font = 'bold 34px sans-serif';
  adCtx.fillText('ДЕПО СКОРОЙ ПОМОЩИ 103', 282, 68);
  adCtx.fillStyle = '#b91c1c';
  adCtx.font = 'bold 20px monospace';
  adCtx.fillText('ВЫЕЗД НА УЛ. СЕЛЬСКУЮ · ФАП', 282, 102);
  const ambDepotSign = finalizeTexture(adC, maxAniso, 1, 1, true, true);

  // Sergey Skyline Dirty House Sign
  const [skC, skCtx] = makeCanvas(512, 140);
  skCtx.fillStyle = '#3f2e21';
  skCtx.fillRect(0, 0, 512, 140);
  skCtx.fillStyle = 'rgba(20,18,12,0.45)';
  for (let i = 0; i < 18; i++) {
    skCtx.beginPath();
    skCtx.arc((i * 73) % 512, (i * 41) % 140, 12 + (i % 5) * 6, 0, Math.PI * 2);
    skCtx.fill();
  }
  skCtx.strokeStyle = '#78716c';
  skCtx.lineWidth = 6;
  skCtx.strokeRect(8, 8, 496, 124);
  skCtx.textAlign = 'center';
  skCtx.fillStyle = '#e7e5e4';
  skCtx.font = 'bold 32px sans-serif';
  skCtx.fillText('ХАТА СЕРГЕЯ СКАЙЛАЙНА', 256, 58);
  skCtx.fillStyle = '#a3e635';
  skCtx.font = 'bold 20px monospace';
  skCtx.fillText('НЕ ВЛЕЗАЙ · ОСТОРОЖНО БЛЕВОТА', 256, 102);
  const sergeySkylineSign = finalizeTexture(skC, maxAniso, 1, 1, true, true);

  // Gaming Laptop Screen Texture
  const [lpC, lpCtx] = makeCanvas(256, 160);
  const lpGrad = lpCtx.createLinearGradient(0, 0, 256, 160);
  lpGrad.addColorStop(0, '#0f172a');
  lpGrad.addColorStop(0.5, '#1e1b4b');
  lpGrad.addColorStop(1, '#312e81');
  lpCtx.fillStyle = lpGrad;
  lpCtx.fillRect(0, 0, 256, 160);
  lpCtx.fillStyle = '#22d3ee';
  lpCtx.fillRect(14, 16, 140, 96);
  lpCtx.fillStyle = '#09090b';
  lpCtx.fillRect(18, 20, 132, 88);
  lpCtx.fillStyle = '#22c55e';
  lpCtx.font = 'bold 16px monospace';
  lpCtx.fillText('DOTA / CS: 144 FPS', 24, 52);
  lpCtx.fillStyle = '#f43f5e';
  lpCtx.fillRect(24, 68, 92, 12);
  lpCtx.fillStyle = '#a855f7';
  lpCtx.fillRect(166, 20, 74, 92);
  lpCtx.fillStyle = '#e2e8f0';
  lpCtx.font = 'bold 13px sans-serif';
  lpCtx.fillText('STEAM', 178, 48);
  lpCtx.fillStyle = '#38bdf8';
  lpCtx.fillRect(0, 134, 256, 26);
  const laptopScreenTex = finalizeTexture(lpC, maxAniso, 1, 1, true, true);

  // Outskirt Row Garages Sign
  const [ogC, ogCtx] = makeCanvas(512, 128);
  ogCtx.fillStyle = '#334155';
  ogCtx.fillRect(0, 0, 512, 128);
  ogCtx.strokeStyle = '#94a3b8';
  ogCtx.lineWidth = 5;
  ogCtx.strokeRect(8, 8, 496, 112);
  ogCtx.textAlign = 'center';
  ogCtx.fillStyle = '#f8fafc';
  ogCtx.font = 'bold 34px sans-serif';
  ogCtx.fillText('ГСК «ЗАДВОРКИ» · БОКСЫ 1-4', 256, 56);
  ogCtx.fillStyle = '#fbbf24';
  ogCtx.font = 'bold 20px monospace';
  ogCtx.fillText('ЗАПЧАСТИ · ХЛАМ · РЕМОНТ', 256, 94);
  const outskirtGaragesSign = finalizeTexture(ogC, maxAniso, 1, 1, true, true);

  // Village Proletarka welcome sign
  const [prC, prCtx] = makeCanvas(512, 160);
  prCtx.fillStyle = '#14532d';
  prCtx.fillRect(0, 0, 512, 160);
  prCtx.strokeStyle = '#fde047';
  prCtx.lineWidth = 7;
  prCtx.strokeRect(10, 10, 492, 140);
  drawSignRivets(prCtx, 512, 160);
  prCtx.textAlign = 'center';
  prCtx.fillStyle = '#ffffff';
  prCtx.font = 'bold 38px sans-serif';
  prCtx.fillText('ДЕРЕВНЯ «ПРОЛЕТАРКА»', 256, 70, 456);
  prCtx.fillStyle = '#fde047';
  prCtx.font = 'bold 21px monospace';
  prCtx.fillText('СКВЕР · ШАУРМА ДЯДИ ВИТИ · 2 ГА ПОЛЕЙ', 256, 118, 456);
  const proletarkaSign = finalizeTexture(prC, maxAniso, 1, 1, true, true);

  // Shawarma booth Uncle Vitya sign
  const [shC, shCtx] = makeCanvas(512, 160);
  shCtx.fillStyle = '#7c2d12';
  shCtx.fillRect(0, 0, 512, 160);
  shCtx.fillStyle = '#facc15';
  shCtx.fillRect(0, 118, 512, 42);
  shCtx.strokeStyle = '#fef08a';
  shCtx.lineWidth = 6;
  shCtx.strokeRect(8, 8, 496, 144);
  shCtx.textAlign = 'center';
  shCtx.fillStyle = '#ffffff';
  shCtx.font = 'bold 34px sans-serif';
  shCtx.fillText('ШАУРМЕЧНАЯ У ДЯДИ ВИТИ', 256, 62, 464);
  shCtx.fillStyle = '#fed7aa';
  shCtx.font = 'bold 22px sans-serif';
  shCtx.fillText('СОЧНАЯ ШАУРМА 50 ₽ · КОФЕ · СНЮС', 256, 100, 464);
  shCtx.fillStyle = '#7c2d12';
  shCtx.font = 'bold 20px monospace';
  shCtx.fillText('ПРОЛЕТАРКА · ОТКРЫТО 24 ЧАСА', 256, 145, 464);
  const shawarmaSign = finalizeTexture(shC, maxAniso, 1, 1, true, true);

  // VAZ-2110 "4K" Rear Windshield Decal
  const [fkC, fkCtx] = makeCanvas(256, 128);
  fkCtx.fillStyle = '#09090b';
  fkCtx.fillRect(0, 0, 256, 128);
  fkCtx.strokeStyle = '#ef4444';
  fkCtx.lineWidth = 6;
  fkCtx.strokeRect(8, 8, 240, 112);
  fkCtx.textAlign = 'center';
  fkCtx.fillStyle = '#f8fafc';
  fkCtx.font = 'bold 68px sans-serif';
  fkCtx.fillText('4К', 128, 82);
  fkCtx.fillStyle = '#facc15';
  fkCtx.font = 'bold 16px monospace';
  fkCtx.fillText('ПЫЯЛА · DOLBIT NORMALNO', 128, 110);
  const fourKSticker = finalizeTexture(fkC, maxAniso, 1, 1, true, true);

  // Rusty Rotten VAZ-2109 Paint Texture
  const [rvC, rvCtx] = makeCanvas(256, 256);
  rvCtx.fillStyle = '#2d5a5e';
  rvCtx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 480; i++) {
    rvCtx.fillStyle =
      i % 3 === 0 ? 'rgba(124, 45, 18, 0.55)' : i % 3 === 1 ? 'rgba(87, 35, 16, 0.45)' : 'rgba(154, 52, 18, 0.32)';
    rvCtx.fillRect(Math.random() * 240, Math.random() * 240, 8 + Math.random() * 26, 4 + Math.random() * 18);
  }
  const rustyVazTex = finalizeTexture(rvC, maxAniso, 1, 1, true, false);

  // Hydro-Transformer Warning Sign
  const [trC, trCtx] = makeCanvas(512, 160);
  trCtx.fillStyle = '#facc15';
  trCtx.fillRect(0, 0, 512, 160);
  trCtx.strokeStyle = '#18181b';
  trCtx.lineWidth = 10;
  trCtx.strokeRect(10, 10, 492, 140);
  trCtx.fillStyle = '#18181b';
  trCtx.textAlign = 'center';
  trCtx.font = 'bold 34px sans-serif';
  trCtx.fillText('ГИДРОТРАНСФОРМАТОР 10 кВ', 256, 68, 456);
  trCtx.fillStyle = '#b91c1c';
  trCtx.font = 'bold 26px sans-serif';
  trCtx.fillText('НЕ ВЛЕЗАЙ — УБЬЁТ! · СЕЛЬПОЭНЕРГО', 256, 118, 456);
  const transformerSign = finalizeTexture(trC, maxAniso, 1, 1, true, true);

  // Electrician Booth Sign
  const [elC, elCtx] = makeCanvas(512, 140);
  elCtx.fillStyle = '#1e3a8a';
  elCtx.fillRect(0, 0, 512, 140);
  elCtx.strokeStyle = '#facc15';
  elCtx.lineWidth = 6;
  elCtx.strokeRect(8, 8, 496, 124);
  elCtx.textAlign = 'center';
  elCtx.fillStyle = '#fef08a';
  elCtx.font = 'bold 36px sans-serif';
  elCtx.fillText('БУДКА ЭЛЕКТРИКА · 220В', 256, 58, 460);
  elCtx.fillStyle = '#e0f2fe';
  elCtx.font = 'bold 20px monospace';
  elCtx.fillText('ДЕЖУРНЫЙ МИХАЛЫЧ · ПРОСПИРТОВАН', 256, 104, 460);
  const electricianSign = finalizeTexture(elC, maxAniso, 1, 1, true, true);

  // Vodokanal Booth Sign
  const [vdC, vdCtx] = makeCanvas(512, 140);
  vdCtx.fillStyle = '#0c4a6e';
  vdCtx.fillRect(0, 0, 512, 140);
  vdCtx.strokeStyle = '#38bdf8';
  vdCtx.lineWidth = 6;
  vdCtx.strokeRect(8, 8, 496, 124);
  vdCtx.textAlign = 'center';
  vdCtx.fillStyle = '#f8fafc';
  vdCtx.font = 'bold 36px sans-serif';
  vdCtx.fillText('СЕЛЬПО ВОДОКАНАЛ', 256, 58, 460);
  vdCtx.fillStyle = '#7dd3fc';
  vdCtx.font = 'bold 20px monospace';
  vdCtx.fillText('АВАРИЙНАЯ БРИГАДА · ПРОРЫВ ТРУБЫ', 256, 104, 460);
  const vodokanalSign = finalizeTexture(vdC, maxAniso, 1, 1, true, true);

  // Pisklya Dirty House Sign
  const [pkC, pkCtx] = makeCanvas(512, 140);
  pkCtx.fillStyle = '#3f2e21';
  pkCtx.fillRect(0, 0, 512, 140);
  pkCtx.strokeStyle = '#ef4444';
  pkCtx.lineWidth = 6;
  pkCtx.strokeRect(8, 8, 496, 124);
  pkCtx.textAlign = 'center';
  pkCtx.fillStyle = '#fca5a5';
  pkCtx.font = 'bold 36px sans-serif';
  pkCtx.fillText('ХАТА ПИСКЛИ · ОБРЫГАНО', 256, 58, 460);
  pkCtx.fillStyle = '#facc15';
  pkCtx.font = 'bold 20px monospace';
  pkCtx.fillText('ТУЛЕВО ЗА ПК · НЕ ЗАЕБЫВАТЬ!', 256, 104, 460);
  const pisklyaHouseSign = finalizeTexture(pkC, maxAniso, 1, 1, true, true);

  // Proletarka 2-Hectare Field Sign
  const [pfC, pfCtx] = makeCanvas(512, 160);
  pfCtx.fillStyle = '#365314';
  pfCtx.fillRect(0, 0, 512, 160);
  pfCtx.strokeStyle = '#bef264';
  pfCtx.lineWidth = 6;
  pfCtx.strokeRect(10, 10, 492, 140);
  pfCtx.textAlign = 'center';
  pfCtx.fillStyle = '#fef9c3';
  pfCtx.font = 'bold 36px sans-serif';
  pfCtx.fillText('ПОЛЕ «ПРОЛЕТАРКА» · 2 ГА', 256, 68, 456);
  pfCtx.fillStyle = '#bef264';
  pfCtx.font = 'bold 22px monospace';
  pfCtx.fillText('20 000 М² · ПШЕНИЦА И ПАШНЯ', 256, 118, 456);
  const proletarkaFieldSign = finalizeTexture(pfC, maxAniso, 1, 1, true, true);

  // Golden-green plowed crop stripes for the 2-hectare field
  const [fcC, fcCtx] = makeCanvas(256, 256);
  fcCtx.fillStyle = '#4c3a21';
  fcCtx.fillRect(0, 0, 256, 256);
  for (let y = 0; y < 256; y += 32) {
    fcCtx.fillStyle = '#382a16';
    fcCtx.fillRect(0, y, 256, 14);
    fcCtx.fillStyle = '#6f7c2c';
    fcCtx.fillRect(0, y + 14, 256, 18);
  }
  const fieldCropTex = finalizeTexture(fcC, maxAniso, 18, 18, true, false);

  return {
    mudGround,
    mudBump,
    roadAsphalt,
    birchBark,
    woodPlank,
    selpoSign,
    busSign,
    fenceNotes,
    hayStraw,
    tireTread,
    brickWall,
    garageDoor,
    metroSign,
    metroTile,
    salonBanner,
    selpoFloor,
    shelvesTex,
    mivinaSign,
    hospitalSign,
    atmScreen,
    izbaLog,
    homeSign,
    cashWad,
    clinicTile,
    depotSign,
    gardenSoil,
    wagonSide,
    pritonSign,
    crocScale,
    highwayAsphalt,
    highwaySign,
    bomzhGarageSign,
    busRouteSign,
    dumpsterSteel,
    policeSign,
    truckRust,
    walkwayTile,
    stoneIslandPatch,
    highwayBillboard,
    gypsySign,
    schoolSign,
    junkieHouseSign,
    dumpSign,
    lakeSign,
    waterBump,
    polycarbonateTex,
    azsSign,
    vasyaGarageSign,
    arenaSign,
    kioskSign,
    bankSign,
    ambulanceLivery,
    undergroundSign,
    carWashSign,
    azsPriceTotem,
    ambDepotSign,
    sergeySkylineSign,
    laptopScreenTex,
    outskirtGaragesSign,
    proletarkaSign,
    shawarmaSign,
    fourKSticker,
    rustyVazTex,
    transformerSign,
    electricianSign,
    vodokanalSign,
    pisklyaHouseSign,
    proletarkaFieldSign,
    fieldCropTex,
    dispose: () => {
      mudGround.dispose();
      mudBump.dispose();
      roadAsphalt.dispose();
      birchBark.dispose();
      woodPlank.dispose();
      selpoSign.dispose();
      busSign.dispose();
      fenceNotes.dispose();
      hayStraw.dispose();
      tireTread.dispose();
      brickWall.dispose();
      garageDoor.dispose();
      metroSign.dispose();
      metroTile.dispose();
      salonBanner.dispose();
      selpoFloor.dispose();
      shelvesTex.dispose();
      mivinaSign.dispose();
      hospitalSign.dispose();
      atmScreen.dispose();
      izbaLog.dispose();
      homeSign.dispose();
      cashWad.dispose();
      clinicTile.dispose();
      depotSign.dispose();
      gardenSoil.dispose();
      wagonSide.dispose();
      pritonSign.dispose();
      crocScale.dispose();
      highwayAsphalt.dispose();
      highwaySign.dispose();
      bomzhGarageSign.dispose();
      busRouteSign.dispose();
      dumpsterSteel.dispose();
      policeSign.dispose();
      truckRust.dispose();
      walkwayTile.dispose();
      stoneIslandPatch.dispose();
      highwayBillboard.dispose();
      gypsySign.dispose();
      schoolSign.dispose();
      junkieHouseSign.dispose();
      dumpSign.dispose();
      lakeSign.dispose();
      waterBump.dispose();
      polycarbonateTex.dispose();
      azsSign.dispose();
      vasyaGarageSign.dispose();
      arenaSign.dispose();
      kioskSign.dispose();
      bankSign.dispose();
      ambulanceLivery.dispose();
      undergroundSign.dispose();
      carWashSign.dispose();
      azsPriceTotem.dispose();
      ambDepotSign.dispose();
      sergeySkylineSign.dispose();
      laptopScreenTex.dispose();
      outskirtGaragesSign.dispose();
      proletarkaSign.dispose();
      shawarmaSign.dispose();
      fourKSticker.dispose();
      rustyVazTex.dispose();
      transformerSign.dispose();
      electricianSign.dispose();
      vodokanalSign.dispose();
      pisklyaHouseSign.dispose();
      proletarkaFieldSign.dispose();
      fieldCropTex.dispose();
    },
  };
}
