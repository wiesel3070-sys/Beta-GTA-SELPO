import * as THREE from 'three';
import type { ProceduralTextures } from './textures';
import { mergeStaticGroup } from './meshOptimizer';

export interface PlayerRig {
  group: THREE.Group;
  upperBody: THREE.Group;
  headGroup: THREE.Group;
  leftLeg: THREE.Group;
  rightLeg: THREE.Group;
  leftKnee: THREE.Group;
  rightKnee: THREE.Group;
  leftArm: THREE.Group;
  rightArm: THREE.Group;
  leftElbow: THREE.Group;
  rightElbow: THREE.Group;
  heldStone: THREE.Mesh;
  knucklesMesh: THREE.Group;
  dildoMesh: THREE.Group;
  makarovMesh: THREE.Group;
  makarovSlide: THREE.Group;
  makarovMag: THREE.Group;
  furrySmgMesh: THREE.Group;
  smgBolt: THREE.Mesh;
  smgMag: THREE.Group;
  muzzleFlashMesh: THREE.Mesh;
  smgMuzzleFlashMesh: THREE.Mesh;
  cigaretteMesh: THREE.Group;
}

export interface FoxRig {
  group: THREE.Group;
  leftLeg: THREE.Object3D;
  rightLeg: THREE.Object3D;
  leftArm: THREE.Group;
  rightArm: THREE.Group;
  tailGroup: THREE.Group;
}

export interface SellerRig {
  group: THREE.Group;
  leftArm: THREE.Group;
  rightArm: THREE.Group;
  leftLeg: THREE.Mesh;
  rightLeg: THREE.Mesh;
}

export interface GrishaRig {
  group: THREE.Group;
  upperBody: THREE.Group;
  leftLeg: THREE.Group;
  rightLeg: THREE.Group;
  leftArm: THREE.Group;
  rightArm: THREE.Group;
  baton: THREE.Mesh;
}

export interface NpcRig {
  group: THREE.Group;
  leftArm: THREE.Group;
  rightArm: THREE.Group;
  leftLeg: THREE.Mesh;
  rightLeg: THREE.Mesh;
}

export interface BarsikRig {
  group: THREE.Group;
  body: THREE.Mesh;
  headGroup: THREE.Group;
  earL: THREE.Mesh;
  earR: THREE.Mesh;
  jaw: THREE.Group;
  legs: THREE.Mesh[];
  tail: THREE.Group;
}

export interface CrocodileRig {
  group: THREE.Group;
  upperHead: THREE.Group;
  lowerJaw: THREE.Group;
  tailSeg1: THREE.Group;
  tailSeg2: THREE.Group;
  legs: THREE.Mesh[];
}

function makeFramedSign(
  w: number,
  h: number,
  d: number,
  frontMat: THREE.MeshStandardMaterial,
  frameHex = 0x1e2024
): { group: THREE.Group; face: THREE.Mesh } {
  const sg = new THREE.Group();
  const backing = new THREE.Mesh(
    new THREE.BoxGeometry(w + 0.14, h + 0.14, d),
    new THREE.MeshStandardMaterial({ color: frameHex, roughness: 0.55, metalness: 0.65 })
  );
  backing.castShadow = true;
  const face = new THREE.Mesh(new THREE.PlaneGeometry(w, h), frontMat);
  face.position.z = d * 0.5 + 0.015;
  sg.add(backing, face);
  return { group: sg, face };
}

function makeGableRoofTriGeo(spanZ: number, heightY: number, thickX: number): THREE.ExtrudeGeometry {
  const shape = new THREE.Shape();
  shape.moveTo(-spanZ * 0.5, 0);
  shape.lineTo(spanZ * 0.5, 0);
  shape.lineTo(0, heightY);
  shape.closePath();
  const geo = new THREE.ExtrudeGeometry(shape, { depth: thickX, bevelEnabled: false });
  geo.rotateY(Math.PI / 2);
  geo.translate(-thickX * 0.5, 0, 0);
  geo.computeVertexNormals();
  return geo;
}

function makeRealisticGlassMat(tintHex = 0xa5d8ff, opacity = 0.46): THREE.MeshStandardMaterial {
  return new THREE.MeshStandardMaterial({
    color: tintHex,
    roughness: 0.12,
    metalness: 0.28,
    transparent: true,
    opacity,
    depthWrite: false,
  });
}

function makeRealisticWindow(
  w: number,
  h: number,
  frameMat: THREE.Material,
  backingMat: THREE.Material,
  glassMat: THREE.Material,
  curtainColor = 0xd6cfc2
): THREE.Group {
  const wg = new THREE.Group();
  // Interior glowing/curtained backing
  const back = new THREE.Mesh(new THREE.BoxGeometry(w - 0.14, h - 0.14, 0.05), backingMat);
  back.position.z = -0.05;

  // Fabric curtains along inner left/right edges
  const curtainMat = new THREE.MeshStandardMaterial({ color: curtainColor, roughness: 0.92 });
  const cW = Math.max(0.14, (w - 0.2) * 0.22);
  const curtL = new THREE.Mesh(new THREE.BoxGeometry(cW, h - 0.18, 0.03), curtainMat);
  curtL.position.set(-w * 0.5 + 0.08 + cW * 0.5, 0, -0.015);
  const curtR = new THREE.Mesh(new THREE.BoxGeometry(cW, h - 0.18, 0.03), curtainMat);
  curtR.position.set(w * 0.5 - 0.08 - cW * 0.5, 0, -0.015);

  // Glossy clearcoat glass pane
  const glass = new THREE.Mesh(new THREE.PlaneGeometry(w - 0.14, h - 0.14), glassMat);
  glass.position.z = 0.015;

  // Outer 4 casing bars
  const barT = 0.09;
  const topBar = new THREE.Mesh(new THREE.BoxGeometry(w + 0.08, barT, 0.16), frameMat);
  topBar.position.set(0, h * 0.5 - barT * 0.5, 0);
  const botBar = new THREE.Mesh(new THREE.BoxGeometry(w + 0.08, barT, 0.16), frameMat);
  botBar.position.set(0, -h * 0.5 + barT * 0.5, 0);
  const sill = new THREE.Mesh(new THREE.BoxGeometry(w + 0.22, 0.07, 0.26), frameMat);
  sill.position.set(0, -h * 0.5 - 0.02, 0.05);
  const leftBar = new THREE.Mesh(new THREE.BoxGeometry(barT, h, 0.16), frameMat);
  leftBar.position.set(-w * 0.5 + barT * 0.5, 0, 0);
  const rightBar = new THREE.Mesh(new THREE.BoxGeometry(barT, h, 0.16), frameMat);
  rightBar.position.set(w * 0.5 - barT * 0.5, 0, 0);

  // Cross mullions (крестовина)
  const vMull = new THREE.Mesh(new THREE.BoxGeometry(0.05, h - 0.12, 0.08), frameMat);
  vMull.position.z = 0.03;
  const hMull = new THREE.Mesh(new THREE.BoxGeometry(w - 0.12, 0.05, 0.08), frameMat);
  hMull.position.set(0, h * 0.12, 0.03);

  wg.add(back, curtL, curtR, glass, topBar, botBar, sill, leftBar, rightBar, vMull, hMull);
  return wg;
}

// Ordinary Human Protagonist (articulated shoulder/hip pivots, backpack, zipper, boots, muzzle flash)
export function createHumanPlayer(): PlayerRig {
  const group = new THREE.Group();

  const jacketMat = new THREE.MeshStandardMaterial({
    color: 0x3b493f,
    roughness: 0.85,
    metalness: 0.04,
  });
  const backpackMat = new THREE.MeshStandardMaterial({
    color: 0x4b3b2c,
    roughness: 0.88,
  });
  const jeansMat = new THREE.MeshStandardMaterial({
    color: 0x263547,
    roughness: 0.88,
    metalness: 0.02,
  });
  const bootMat = new THREE.MeshStandardMaterial({
    color: 0x231a13,
    roughness: 0.58,
    metalness: 0.08,
  });
  const soleMat = new THREE.MeshStandardMaterial({
    color: 0x111111,
    roughness: 0.9,
  });
  const skinMat = new THREE.MeshStandardMaterial({
    color: 0xdcb496,
    roughness: 0.72,
    metalness: 0.02,
  });
  const hairMat = new THREE.MeshStandardMaterial({
    color: 0x261d17,
    roughness: 0.9,
  });
  const beltMat = new THREE.MeshStandardMaterial({
    color: 0x1c1917,
    roughness: 0.5,
    metalness: 0.3,
  });
  const buckleMat = new THREE.MeshStandardMaterial({
    color: 0xd4af37,
    roughness: 0.3,
    metalness: 0.85,
  });
  const stoneMat = new THREE.MeshStandardMaterial({
    color: 0x94a3b8,
    roughness: 0.65,
    metalness: 0.15,
    emissive: 0x2b210e,
    emissiveIntensity: 0.35,
  });

  // Hip-pivoted articulated Legs with Knee Pivots & Boots with Soles (total height 0.74m -> grounded at y=0)
  const makeLeg = (side: -1 | 1): { legPivot: THREE.Group; kneePivot: THREE.Group } => {
    const legPivot = new THREE.Group();
    legPivot.position.set(side * 0.15, 0.74, 0);

    const thighMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.112, 0.096, 0.35, 10), jeansMat);
    thighMesh.position.y = -0.175;
    thighMesh.castShadow = true;

    const kneeCap = new THREE.Mesh(new THREE.SphereGeometry(0.094, 8, 8), jeansMat);
    kneeCap.position.y = -0.34;

    const kneePivot = new THREE.Group();
    kneePivot.position.set(0, -0.34, 0);

    const shinMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.092, 0.08, 0.28, 10), jeansMat);
    shinMesh.position.y = -0.14;
    shinMesh.castShadow = true;

    const jeanCuff = new THREE.Mesh(new THREE.CylinderGeometry(0.088, 0.088, 0.04, 10), jeansMat);
    jeanCuff.position.y = -0.27;

    const boot = new THREE.Mesh(new THREE.BoxGeometry(0.165, 0.13, 0.27), bootMat);
    boot.position.set(0, -0.32, 0.05);
    boot.castShadow = true;

    const sole = new THREE.Mesh(new THREE.BoxGeometry(0.175, 0.036, 0.29), soleMat);
    sole.position.set(0, -0.382, 0.05);

    kneePivot.add(shinMesh, jeanCuff, boot, sole);
    legPivot.add(thighMesh, kneeCap, kneePivot);
    return { legPivot, kneePivot };
  };
  const leftLegBuilt = makeLeg(-1);
  const rightLegBuilt = makeLeg(1);
  const leftLeg = leftLegBuilt.legPivot;
  const rightLeg = rightLegBuilt.legPivot;
  const leftKnee = leftLegBuilt.kneePivot;
  const rightKnee = rightLegBuilt.kneePivot;

  // Upper body group (pivots from waist at y=0.74 for realistic sprint forward lean & breathing)
  const upperBody = new THREE.Group();
  upperBody.position.set(0, 0.74, 0);

  const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.27, 0.78, 12), jacketMat);
  torso.position.y = 0.36;
  torso.castShadow = true;

  const zipper = new THREE.Mesh(
    new THREE.BoxGeometry(0.03, 0.72, 0.03),
    new THREE.MeshStandardMaterial({ color: 0x94a3b8, metalness: 0.8, roughness: 0.3 })
  );
  zipper.position.set(0, 0.36, 0.255);

  const belt = new THREE.Mesh(new THREE.CylinderGeometry(0.275, 0.275, 0.07, 12), beltMat);
  belt.position.y = 0.03;

  const beltBuckle = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.06, 0.04), buckleMat);
  beltBuckle.position.set(0, 0.03, 0.275);

  // Satchel / Detailed Tactical Village Backpack (clear of torso, stitched flap, buckles, bedroll, side canteen)
  const packAccentMat = new THREE.MeshStandardMaterial({ color: 0x382b20, roughness: 0.9 });
  const flaskMat = new THREE.MeshStandardMaterial({ color: 0x64748b, roughness: 0.35, metalness: 0.72 });
  const backpack = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.5, 0.21), backpackMat);
  backpack.position.set(0, 0.4, -0.37);
  backpack.castShadow = true;
  const packFlap = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.16, 0.235), packAccentMat);
  packFlap.position.set(0, 0.58, -0.37);
  const packFrontPocket = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.22, 0.065), packAccentMat);
  packFrontPocket.position.set(0, 0.3, -0.495);
  [-0.1, 0.1].forEach((bx) => {
    const strap = new THREE.Mesh(new THREE.BoxGeometry(0.036, 0.28, 0.025), beltMat);
    strap.position.set(bx, 0.48, -0.48);
    const buckle = new THREE.Mesh(new THREE.BoxGeometry(0.046, 0.038, 0.032), buckleMat);
    buckle.position.set(bx, 0.44, -0.486);
    upperBody.add(strap, buckle);
  });
  const bedroll = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.075, 0.38, 10), packAccentMat);
  bedroll.rotation.z = Math.PI / 2;
  bedroll.position.set(0, 0.11, -0.37);
  const sidePouchL = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.22, 0.14), packAccentMat);
  sidePouchL.position.set(-0.22, 0.31, -0.37);
  const canteen = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.042, 0.18, 8), flaskMat);
  canteen.position.set(0.22, 0.34, -0.37);
  upperBody.add(packFrontPocket, bedroll, sidePouchL, canteen);

  const hood = new THREE.Mesh(new THREE.TorusGeometry(0.18, 0.06, 8, 12), jacketMat);
  hood.rotation.x = Math.PI / 2;
  hood.position.set(0, 0.74, -0.04);

  // Articulated Neck & Head Group + Hair + Nose + Eyes + Eyebrows + Cigarette
  const headGroup = new THREE.Group();
  headGroup.position.set(0, 0.78, 0);

  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.09, 0.1, 8), skinMat);
  neck.position.set(0, 0.03, 0);

  const head = new THREE.Mesh(new THREE.SphereGeometry(0.2, 14, 12), skinMat);
  head.position.set(0, 0.18, 0);
  head.castShadow = true;

  const hair = new THREE.Mesh(
    new THREE.SphereGeometry(0.21, 12, 10, 0, Math.PI * 2, 0, Math.PI * 0.58),
    hairMat
  );
  hair.position.set(0, 0.21, -0.02);

  const nose = new THREE.Mesh(new THREE.ConeGeometry(0.03, 0.08, 6), skinMat);
  nose.rotation.x = Math.PI / 2;
  nose.position.set(0, 0.16, 0.21);

  const eyeMat = new THREE.MeshStandardMaterial({ color: 0x151515, roughness: 0.2 });
  const eyeL = new THREE.Mesh(new THREE.SphereGeometry(0.024, 6, 6), eyeMat);
  eyeL.position.set(-0.07, 0.19, 0.18);
  const eyeR = new THREE.Mesh(new THREE.SphereGeometry(0.024, 6, 6), eyeMat);
  eyeR.position.set(0.07, 0.19, 0.18);

  const browGeo = new THREE.BoxGeometry(0.065, 0.018, 0.02);
  const browL = new THREE.Mesh(browGeo, hairMat);
  browL.position.set(-0.07, 0.23, 0.18);
  const browR = new THREE.Mesh(browGeo, hairMat);
  browR.position.set(0.07, 0.23, 0.18);

  // Cigarette in mouth
  const cigaretteMesh = new THREE.Group();
  const cigPaper = new THREE.Mesh(
    new THREE.CylinderGeometry(0.012, 0.012, 0.14, 6),
    new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.8 })
  );
  cigPaper.rotation.x = Math.PI / 2;
  const cigEmber = new THREE.Mesh(
    new THREE.SphereGeometry(0.014, 6, 6),
    new THREE.MeshStandardMaterial({ color: 0xf97316, emissive: 0xea580c, emissiveIntensity: 1.5 })
  );
  cigEmber.position.z = 0.07;
  cigaretteMesh.add(cigPaper, cigEmber);
  cigaretteMesh.position.set(0.04, 0.1, 0.24);
  cigaretteMesh.visible = false;

  headGroup.add(neck, head, hair, nose, eyeL, eyeR, browL, browR, cigaretteMesh);

  // Jacket lapels, pocket flaps & backpack shoulder straps
  const lapelGeo = new THREE.BoxGeometry(0.11, 0.24, 0.04);
  const lapelL = new THREE.Mesh(lapelGeo, jacketMat);
  lapelL.position.set(-0.09, 0.64, 0.24);
  lapelL.rotation.z = 0.28;
  const lapelR = new THREE.Mesh(lapelGeo, jacketMat);
  lapelR.position.set(0.09, 0.64, 0.24);
  lapelR.rotation.z = -0.28;

  // Wraparound backpack straps hugging chest, top of shoulders, and connecting cleanly to pack
  [-0.145, 0.145].forEach((sx) => {
    const frontStrap = new THREE.Mesh(new THREE.BoxGeometry(0.056, 0.46, 0.03), beltMat);
    frontStrap.position.set(sx, 0.47, 0.245);
    const shoulderCapStrap = new THREE.Mesh(new THREE.BoxGeometry(0.058, 0.045, 0.52), beltMat);
    shoulderCapStrap.position.set(sx, 0.735, -0.02);
    const backStrap = new THREE.Mesh(new THREE.BoxGeometry(0.054, 0.42, 0.03), beltMat);
    backStrap.position.set(sx, 0.48, -0.265);
    upperBody.add(frontStrap, shoulderCapStrap, backStrap);
  });

  // Shoulder & Elbow Pivoted Arms + Cuffs + Hands with thumbs
  const makeArm = (side: -1 | 1): { armPivot: THREE.Group; elbowPivot: THREE.Group } => {
    const armPivot = new THREE.Group();
    armPivot.position.set(side * 0.33, 0.68, 0);

    const shoulderCap = new THREE.Mesh(new THREE.SphereGeometry(0.088, 8, 8), jacketMat);
    const upperSleeve = new THREE.Mesh(new THREE.CylinderGeometry(0.086, 0.078, 0.28, 10), jacketMat);
    upperSleeve.position.y = -0.14;
    upperSleeve.castShadow = true;

    const elbowCap = new THREE.Mesh(new THREE.SphereGeometry(0.076, 8, 8), jacketMat);
    elbowCap.position.y = -0.27;

    const elbowPivot = new THREE.Group();
    elbowPivot.position.set(0, -0.27, 0);

    const foreSleeve = new THREE.Mesh(new THREE.CylinderGeometry(0.076, 0.072, 0.25, 10), jacketMat);
    foreSleeve.position.y = -0.125;
    foreSleeve.castShadow = true;

    const cuff = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.055, 10), beltMat);
    cuff.position.y = -0.25;

    const hand = new THREE.Mesh(new THREE.SphereGeometry(0.072, 8, 8), skinMat);
    hand.scale.set(0.95, 1.15, 0.85);
    hand.position.y = -0.31;

    const thumb = new THREE.Mesh(new THREE.SphereGeometry(0.03, 6, 6), skinMat);
    thumb.position.set(-side * 0.055, -0.3, 0.05);

    elbowPivot.add(foreSleeve, cuff, hand, thumb);
    armPivot.add(shoulderCap, upperSleeve, elbowCap, elbowPivot);
    armPivot.rotation.z = side * -0.13;
    return { armPivot, elbowPivot };
  };
  const leftArmBuilt = makeArm(-1);
  const rightArmBuilt = makeArm(1);
  const leftArm = leftArmBuilt.armPivot;
  const rightArm = rightArmBuilt.armPivot;
  const leftElbow = leftArmBuilt.elbowPivot;
  const rightElbow = rightArmBuilt.elbowPivot;

  const heldStone = new THREE.Mesh(new THREE.DodecahedronGeometry(0.14, 1), stoneMat);
  heldStone.position.set(0.03, -0.31, 0.14);
  leftElbow.add(heldStone);
  upperBody.add(lapelL, lapelR);

  // Equipped detailed 4-ring spiked brass knuckles with leather-wrapped grip on right hand
  const knucklesMesh = new THREE.Group();
  const brassMat = new THREE.MeshStandardMaterial({ color: 0xd4af37, roughness: 0.22, metalness: 0.92 });
  const studMat = new THREE.MeshStandardMaterial({ color: 0xfef08a, roughness: 0.18, metalness: 0.95 });
  const wrapMat = new THREE.MeshStandardMaterial({ color: 0x3b2314, roughness: 0.88 });
  const palmBrace = new THREE.Mesh(new THREE.CylinderGeometry(0.019, 0.019, 0.155, 10), wrapMat);
  palmBrace.rotation.z = Math.PI / 2;
  palmBrace.position.set(0, -0.022, -0.022);
  const bridgeBar = new THREE.Mesh(new THREE.BoxGeometry(0.145, 0.012, 0.014), brassMat);
  bridgeBar.position.set(0, 0.002, 0.022);
  knucklesMesh.add(palmBrace, bridgeBar);
  [-0.052, -0.017, 0.017, 0.052].forEach((kx) => {
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.021, 0.007, 8, 14), brassMat);
    ring.position.set(kx, 0.016, 0.022);
    const collar = new THREE.Mesh(new THREE.BoxGeometry(0.018, 0.014, 0.012), brassMat);
    collar.position.set(kx, 0.016, 0.038);
    const stud = new THREE.Mesh(new THREE.CylinderGeometry(0.002, 0.011, 0.026, 4), studMat);
    stud.rotation.x = Math.PI / 2;
    stud.position.set(kx, 0.016, 0.052);
    knucklesMesh.add(ring, collar, stud);
  });
  const thumbGuard = new THREE.Mesh(new THREE.TorusGeometry(0.024, 0.006, 6, 12, Math.PI * 1.25), brassMat);
  thumbGuard.position.set(-0.078, -0.006, 0.0);
  thumbGuard.rotation.z = 0.65;
  knucklesMesh.add(thumbGuard);
  knucklesMesh.position.set(0, -0.31, 0.075);
  knucklesMesh.visible = false;
  rightElbow.add(knucklesMesh);

  // Detailed Pink Silicone Argument with flared ergonomic hilt collar & contoured tip
  const dildoMesh = new THREE.Group();
  const pinkMat = new THREE.MeshStandardMaterial({ color: 0xec4899, roughness: 0.22, metalness: 0.08 });
  const pinkAccentMat = new THREE.MeshStandardMaterial({ color: 0xf472b6, roughness: 0.28, metalness: 0.05 });
  const dBase = new THREE.Mesh(new THREE.CylinderGeometry(0.095, 0.11, 0.05, 12), pinkAccentMat);
  dBase.rotation.x = Math.PI / 2;
  dBase.position.set(0, 0, -0.02);
  const dCollar = new THREE.Mesh(new THREE.TorusGeometry(0.072, 0.016, 8, 14), pinkAccentMat);
  dCollar.position.set(0, 0, 0.04);
  const dShaft = new THREE.Mesh(new THREE.CylinderGeometry(0.056, 0.074, 0.52, 14), pinkMat);
  dShaft.rotation.x = Math.PI / 2;
  dShaft.position.set(0, 0, 0.27);
  const dRing = new THREE.Mesh(new THREE.TorusGeometry(0.059, 0.008, 6, 12), pinkAccentMat);
  dRing.position.set(0, 0, 0.44);
  const dTip = new THREE.Mesh(new THREE.SphereGeometry(0.062, 12, 10), pinkMat);
  dTip.scale.set(1, 1, 1.25);
  dTip.position.set(0, 0, 0.54);
  dildoMesh.add(dBase, dCollar, dShaft, dRing, dTip);
  dildoMesh.position.set(0, -0.29, 0.05);
  dildoMesh.visible = false;
  rightElbow.add(dildoMesh);

  // Detailed PM Makarov 9x18mm (machined slide serrations, safety lever, lanyard loop, sights, bore)
  const makarovMesh = new THREE.Group();
  const gunSteel = new THREE.MeshStandardMaterial({ color: 0x1e2026, roughness: 0.24, metalness: 0.9 });
  const gunFrameMat = new THREE.MeshStandardMaterial({ color: 0x2a2d34, roughness: 0.36, metalness: 0.82 });
  const gunChrome = new THREE.MeshStandardMaterial({ color: 0xd4d4d8, roughness: 0.18, metalness: 0.95 });
  const gunGripMat = new THREE.MeshStandardMaterial({ color: 0x6b2f1b, roughness: 0.62, metalness: 0.08 });
  const gunDark = new THREE.MeshStandardMaterial({ color: 0x09090b, roughness: 0.8 });
  const sightDotMat = new THREE.MeshStandardMaterial({ color: 0xfef9c3, emissive: 0xfef08a, emissiveIntensity: 0.5 });

  // Lower steel frame + dust cover
  const frame = new THREE.Mesh(new THREE.BoxGeometry(0.044, 0.032, 0.25), gunFrameMat);
  frame.position.set(0, 0.014, 0.115);

  // Slide with upper chamfered rib, rear serrations, safety lever, ejection port & white-dot sights (animated blowback!)
  const makarovSlide = new THREE.Group();
  const slide = new THREE.Mesh(new THREE.BoxGeometry(0.048, 0.048, 0.265), gunSteel);
  slide.position.set(0, 0.052, 0.112);
  const slideRib = new THREE.Mesh(new THREE.BoxGeometry(0.032, 0.012, 0.26), gunSteel);
  slideRib.position.set(0, 0.078, 0.112);
  makarovSlide.add(slide, slideRib);
  for (let sr = 0; sr < 5; sr++) {
    const serration = new THREE.Mesh(new THREE.BoxGeometry(0.052, 0.032, 0.005), gunDark);
    serration.position.set(0, 0.052, 0.004 + sr * 0.011);
    makarovSlide.add(serration);
  }
  const safetyLever = new THREE.Mesh(new THREE.BoxGeometry(0.012, 0.018, 0.032), gunChrome);
  safetyLever.position.set(-0.028, 0.054, 0.018);
  const ejectionPort = new THREE.Mesh(new THREE.BoxGeometry(0.014, 0.022, 0.068), gunChrome);
  ejectionPort.position.set(0.02, 0.056, 0.13);
  const rearSight = new THREE.Mesh(new THREE.BoxGeometry(0.028, 0.014, 0.016), gunSteel);
  rearSight.position.set(0, 0.086, -0.008);
  const frontSight = new THREE.Mesh(new THREE.BoxGeometry(0.008, 0.016, 0.018), gunSteel);
  frontSight.position.set(0, 0.086, 0.232);
  const frontDot = new THREE.Mesh(new THREE.BoxGeometry(0.006, 0.006, 0.004), sightDotMat);
  frontDot.position.set(0, 0.089, 0.222);
  makarovSlide.add(safetyLever, ejectionPort, rearSight, frontSight, frontDot);

  const hammer = new THREE.Mesh(new THREE.BoxGeometry(0.016, 0.022, 0.02), gunChrome);
  hammer.position.set(0, 0.048, -0.022);
  hammer.rotation.x = -0.35;

  // Exposed precision barrel + dark bore
  const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.055, 10), gunChrome);
  barrel.rotation.x = Math.PI / 2;
  barrel.position.set(0, 0.048, 0.255);
  const muzzleBore = new THREE.Mesh(new THREE.CylinderGeometry(0.007, 0.007, 0.01, 8), gunDark);
  muzzleBore.rotation.x = Math.PI / 2;
  muzzleBore.position.set(0, 0.048, 0.281);

  // Trigger guard + curved trigger
  const guardBottom = new THREE.Mesh(new THREE.BoxGeometry(0.018, 0.01, 0.072), gunFrameMat);
  guardBottom.position.set(0, -0.036, 0.128);
  const guardFront = new THREE.Mesh(new THREE.BoxGeometry(0.018, 0.042, 0.01), gunFrameMat);
  guardFront.position.set(0, -0.015, 0.16);
  const trigger = new THREE.Mesh(new THREE.BoxGeometry(0.01, 0.032, 0.012), gunChrome);
  trigger.position.set(0, -0.012, 0.122);
  trigger.rotation.x = 0.28;

  // Bakelite grip + star medallion + detachable PM magazine with brass round + lanyard loop
  const grip = new THREE.Mesh(new THREE.BoxGeometry(0.046, 0.135, 0.072), gunGripMat);
  grip.position.set(0, -0.052, 0.022);
  grip.rotation.x = -0.22;
  const gripStar = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.05, 5), gunDark);
  gripStar.rotation.z = Math.PI / 2;
  gripStar.position.set(0, -0.055, 0.022);

  const makarovMag = new THREE.Group();
  const magTube = new THREE.Mesh(new THREE.BoxGeometry(0.034, 0.125, 0.056), gunFrameMat);
  magTube.position.set(0, -0.056, 0.02);
  magTube.rotation.x = -0.22;
  const magBrassMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.22, metalness: 0.9 });
  const magRound = new THREE.Mesh(new THREE.CylinderGeometry(0.009, 0.009, 0.032, 8), magBrassMat);
  magRound.rotation.x = Math.PI / 2;
  magRound.position.set(0, 0.008, 0.036);
  const magBase = new THREE.Mesh(new THREE.BoxGeometry(0.042, 0.016, 0.068), gunDark);
  magBase.position.set(0, -0.122, 0.006);
  magBase.rotation.x = -0.22;
  makarovMag.add(magTube, magRound, magBase);

  const lanyardRing = new THREE.Mesh(new THREE.TorusGeometry(0.011, 0.003, 6, 8), gunChrome);
  lanyardRing.position.set(0, -0.132, -0.025);

  const muzzleFlashMesh = new THREE.Mesh(
    new THREE.ConeGeometry(0.12, 0.32, 7),
    new THREE.MeshBasicMaterial({ color: 0xfef08a, transparent: true, opacity: 0.94 })
  );
  muzzleFlashMesh.rotation.x = Math.PI / 2;
  muzzleFlashMesh.position.set(0, 0.048, 0.43);
  muzzleFlashMesh.visible = false;

  makarovMesh.add(
    frame,
    makarovSlide,
    hammer,
    barrel,
    muzzleBore,
    guardBottom,
    guardFront,
    trigger,
    grip,
    gripStar,
    makarovMag,
    lanyardRing,
    muzzleFlashMesh
  );
  makarovMesh.rotation.set(Math.PI / 2, 0.05, 0);
  makarovMesh.position.set(-0.015, -0.255, 0.055);
  makarovMesh.visible = false;
  rightElbow.add(makarovMesh);

  // Custom Upgraded Tactical Furry SMG (stepped receiver, vented handguard & suppressor, twin-rod stock, holo reflex optic, segmented curved mag, charging bolt)
  const furrySmgMesh = new THREE.Group();
  const smgBodyMat = new THREE.MeshStandardMaterial({ color: 0x18181b, roughness: 0.28, metalness: 0.84 });
  const smgPolymerMat = new THREE.MeshStandardMaterial({ color: 0x27272a, roughness: 0.68, metalness: 0.18 });
  const smgCyanMat = new THREE.MeshStandardMaterial({
    color: 0x22d3ee,
    emissive: 0x06b6d4,
    emissiveIntensity: 0.72,
    roughness: 0.25,
  });
  const smgPinkMat = new THREE.MeshStandardMaterial({
    color: 0xf472b6,
    emissive: 0xec4899,
    emissiveIntensity: 0.62,
    roughness: 0.3,
  });
  const holoGlassMat = new THREE.MeshBasicMaterial({
    color: 0x67e8f9,
    transparent: true,
    opacity: 0.52,
    side: THREE.DoubleSide,
  });
  const smgRec = new THREE.Mesh(new THREE.BoxGeometry(0.068, 0.088, 0.37), smgBodyMat);
  smgRec.position.set(0, 0.044, 0.14);
  const smgLower = new THREE.Mesh(new THREE.BoxGeometry(0.056, 0.044, 0.28), smgPolymerMat);
  smgLower.position.set(0, 0.002, 0.12);
  const smgMagWell = new THREE.Mesh(new THREE.BoxGeometry(0.048, 0.055, 0.078), smgPolymerMat);
  smgMagWell.position.set(0, -0.025, 0.205);
  smgMagWell.rotation.x = 0.18;
  const smgHandguard = new THREE.Mesh(new THREE.BoxGeometry(0.058, 0.072, 0.14), smgBodyMat);
  smgHandguard.position.set(0, 0.044, 0.335);
  for (let vs = 0; vs < 3; vs++) {
    const vent = new THREE.Mesh(new THREE.BoxGeometry(0.064, 0.014, 0.02), smgCyanMat);
    vent.position.set(0, 0.048, 0.295 + vs * 0.038);
    furrySmgMesh.add(vent);
  }
  const smgBolt = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.016, 0.038), gunChrome);
  smgBolt.position.set(-0.046, 0.062, 0.19);
  const smgPort = new THREE.Mesh(new THREE.BoxGeometry(0.01, 0.024, 0.068), gunChrome);
  smgPort.position.set(0.032, 0.058, 0.18);
  const smgRail = new THREE.Mesh(new THREE.BoxGeometry(0.036, 0.016, 0.34), gunChrome);
  smgRail.position.set(0, 0.094, 0.16);
  const smgShroud = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.031, 0.21, 12), smgBodyMat);
  smgShroud.rotation.x = Math.PI / 2;
  smgShroud.position.set(0, 0.048, 0.44);
  const smgInnerBarrel = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.05, 8), gunChrome);
  smgInnerBarrel.rotation.x = Math.PI / 2;
  smgInnerBarrel.position.set(0, 0.048, 0.555);
  const smgSuppressorBand = new THREE.Mesh(new THREE.CylinderGeometry(0.031, 0.031, 0.038, 12), smgCyanMat);
  smgSuppressorBand.rotation.x = Math.PI / 2;
  smgSuppressorBand.position.set(0, 0.048, 0.5);
  const smgMuzzleRing = new THREE.Mesh(new THREE.CylinderGeometry(0.029, 0.029, 0.015, 10), gunChrome);
  smgMuzzleRing.rotation.x = Math.PI / 2;
  smgMuzzleRing.position.set(0, 0.048, 0.54);
  const smgStripeL = new THREE.Mesh(new THREE.BoxGeometry(0.008, 0.02, 0.32), smgPinkMat);
  smgStripeL.position.set(-0.036, 0.048, 0.15);
  const smgStripeR = new THREE.Mesh(new THREE.BoxGeometry(0.008, 0.02, 0.32), smgCyanMat);
  smgStripeR.position.set(0.036, 0.048, 0.15);
  // Holo reflex optic + crisp window hood + glowing Fox-Ear iron sights
  const holoBase = new THREE.Mesh(new THREE.BoxGeometry(0.048, 0.018, 0.072), smgBodyMat);
  holoBase.position.set(0, 0.104, 0.14);
  const holoHood = new THREE.Mesh(new THREE.BoxGeometry(0.046, 0.034, 0.064), smgBodyMat);
  holoHood.position.set(0, 0.124, 0.14);
  const holoLens = new THREE.Mesh(new THREE.PlaneGeometry(0.034, 0.028), holoGlassMat);
  holoLens.position.set(0, 0.124, 0.173);
  const holoDot = new THREE.Mesh(new THREE.BoxGeometry(0.006, 0.006, 0.004), smgPinkMat);
  holoDot.position.set(0, 0.124, 0.145);
  const earSightL = new THREE.Mesh(new THREE.ConeGeometry(0.014, 0.036, 4), smgPinkMat);
  earSightL.position.set(-0.021, 0.154, 0.14);
  const earSightR = new THREE.Mesh(new THREE.ConeGeometry(0.014, 0.036, 4), smgCyanMat);
  earSightR.position.set(0.021, 0.154, 0.14);
  // Detachable Extended Curved Magazine (two-segment curve + baseplate + brass round) + Angled Foregrip + Pistol Grip + Twin-Rail Folding Stock
  const smgMag = new THREE.Group();
  const smgMagUpper = new THREE.Mesh(new THREE.BoxGeometry(0.034, 0.12, 0.046), smgPolymerMat);
  smgMagUpper.position.set(0, -0.055, 0.205);
  smgMagUpper.rotation.x = 0.16;
  const smgMagLower = new THREE.Mesh(new THREE.BoxGeometry(0.033, 0.125, 0.046), smgBodyMat);
  smgMagLower.position.set(0, -0.165, 0.232);
  smgMagLower.rotation.x = 0.34;
  const smgMagRib = new THREE.Mesh(new THREE.BoxGeometry(0.038, 0.02, 0.052), smgCyanMat);
  smgMagRib.position.set(0, -0.22, 0.252);
  smgMagRib.rotation.x = 0.34;
  const smgMagStripe = new THREE.Mesh(new THREE.BoxGeometry(0.036, 0.08, 0.01), smgPinkMat);
  smgMagStripe.position.set(0, -0.14, 0.228);
  smgMagStripe.rotation.x = 0.28;
  const smgTopRound = new THREE.Mesh(new THREE.CylinderGeometry(0.009, 0.009, 0.034, 8), brassMat);
  smgTopRound.rotation.x = Math.PI / 2;
  smgTopRound.position.set(0, 0.012, 0.194);
  smgMag.add(smgMagUpper, smgMagLower, smgMagRib, smgMagStripe, smgTopRound);

  const smgForegrip = new THREE.Mesh(new THREE.CylinderGeometry(0.017, 0.019, 0.105, 8), smgPinkMat);
  smgForegrip.position.set(0, -0.054, 0.33);
  smgForegrip.rotation.x = -0.25;
  const smgGrip = new THREE.Mesh(new THREE.BoxGeometry(0.042, 0.122, 0.054), smgPinkMat);
  smgGrip.position.set(0, -0.055, 0.022);
  smgGrip.rotation.x = -0.24;
  const smgTriggerGuard = new THREE.Mesh(new THREE.BoxGeometry(0.022, 0.032, 0.055), smgPolymerMat);
  smgTriggerGuard.position.set(0, -0.026, 0.088);
  [-0.018, 0.018].forEach((sx) => {
    const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.006, 0.19, 6), gunChrome);
    bar.rotation.x = Math.PI / 2;
    bar.position.set(sx, 0.064, -0.115);
    furrySmgMesh.add(bar);
  });
  const smgStockPad = new THREE.Mesh(new THREE.BoxGeometry(0.046, 0.098, 0.028), smgPolymerMat);
  smgStockPad.position.set(0, 0.035, -0.21);

  const smgMuzzleFlashMesh = new THREE.Mesh(
    new THREE.ConeGeometry(0.11, 0.28, 7),
    new THREE.MeshBasicMaterial({ color: 0x67e8f9, transparent: true, opacity: 0.92 })
  );
  smgMuzzleFlashMesh.rotation.x = Math.PI / 2;
  smgMuzzleFlashMesh.position.set(0, 0.048, 0.68);
  smgMuzzleFlashMesh.visible = false;

  furrySmgMesh.add(
    smgRec,
    smgLower,
    smgMagWell,
    smgHandguard,
    smgBolt,
    smgPort,
    smgRail,
    smgShroud,
    smgInnerBarrel,
    smgSuppressorBand,
    smgMuzzleRing,
    smgStripeL,
    smgStripeR,
    holoBase,
    holoHood,
    holoLens,
    holoDot,
    earSightL,
    earSightR,
    smgMag,
    smgForegrip,
    smgGrip,
    smgTriggerGuard,
    smgStockPad,
    smgMuzzleFlashMesh
  );
  furrySmgMesh.rotation.x = Math.PI / 2;
  furrySmgMesh.position.set(0, -0.3, 0.04);
  furrySmgMesh.visible = false;
  rightElbow.add(furrySmgMesh);

  upperBody.add(
    torso,
    zipper,
    belt,
    beltBuckle,
    backpack,
    packFlap,
    hood,
    headGroup,
    leftArm,
    rightArm
  );

  group.add(leftLeg, rightLeg, upperBody);

  return {
    group,
    upperBody,
    headGroup,
    leftLeg,
    rightLeg,
    leftKnee,
    rightKnee,
    leftArm,
    rightArm,
    leftElbow,
    rightElbow,
    heldStone,
    knucklesMesh,
    dildoMesh,
    makarovMesh,
    makarovSlide,
    makarovMag,
    furrySmgMesh,
    smgBolt,
    smgMag,
    muzzleFlashMesh,
    smgMuzzleFlashMesh,
    cigaretteMesh,
  };
}

// Leonida GTA6-style Fox Fursuit NPC — FIXED with full articulated arms, fox paws/hands & realistic fursuit detail!
export function createFoxFursuitNpc(): FoxRig {
  const group = new THREE.Group();

  const foxOrange = new THREE.MeshStandardMaterial({
    color: 0xd95d24,
    roughness: 0.86,
    metalness: 0.02,
  });
  const foxWhite = new THREE.MeshStandardMaterial({
    color: 0xf4efe6,
    roughness: 0.84,
  });
  const earInnerMat = new THREE.MeshStandardMaterial({
    color: 0xfbcfe8,
    roughness: 0.9,
  });
  const hoodieMat = new THREE.MeshStandardMaterial({
    color: 0x2563eb, // Leonida street hoodie
    roughness: 0.76,
  });
  const hoodiePocketMat = new THREE.MeshStandardMaterial({
    color: 0x1d4ed8,
    roughness: 0.82,
  });
  const sneakerMat = new THREE.MeshStandardMaterial({
    color: 0xe2e8f0,
    roughness: 0.45,
  });
  const scleraMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    roughness: 0.2,
  });
  const irisMat = new THREE.MeshStandardMaterial({
    color: 0xf59e0b,
    roughness: 0.25,
    emissive: 0x78350f,
    emissiveIntensity: 0.25,
  });
  const darkMat = new THREE.MeshStandardMaterial({
    color: 0x18181b,
    roughness: 0.25,
  });

  // Articulated Hip-Pivoted Fursuit Legs + High-top Sneakers (bends cleanly when sitting!)
  const makeFoxLeg = (side: -1 | 1): THREE.Group => {
    const legPivot = new THREE.Group();
    legPivot.position.set(side * 0.16, 0.68, 0);
    const legMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.13, 0.62, 12), foxOrange);
    legMesh.position.y = -0.31;
    legMesh.castShadow = true;
    const shoe = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.14, 0.32), sneakerMat);
    shoe.position.set(0, -0.61, 0.05);
    legPivot.add(legMesh, shoe);
    return legPivot;
  };
  const leftLeg = makeFoxLeg(-1);
  const rightLeg = makeFoxLeg(1);

  // Leonida Hoodie Torso + Kangaroo Pocket + Hood Collar + Drawstrings
  const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.27, 0.31, 0.8, 14), hoodieMat);
  torso.position.y = 1.06;
  torso.castShadow = true;

  const pocket = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.22, 0.08), hoodiePocketMat);
  pocket.position.set(0, 0.86, 0.28);

  const hoodCollar = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.085, 8, 14), hoodieMat);
  hoodCollar.rotation.x = Math.PI / 2;
  hoodCollar.position.set(0, 1.44, -0.02);

  const stringL = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.24, 6), foxWhite);
  stringL.position.set(-0.08, 1.28, 0.28);
  const stringR = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.24, 6), foxWhite);
  stringR.position.set(0.08, 1.28, 0.28);

  // FULL ARTICULATED ARMS WITH HANDS (Fox Fursuit Paws!)
  const makeFoxArm = (side: -1 | 1): THREE.Group => {
    const armPivot = new THREE.Group();
    armPivot.position.set(side * 0.36, 1.38, 0);

    // Hoodie sleeve upper + lower arm
    const sleeve = new THREE.Mesh(new THREE.CylinderGeometry(0.095, 0.09, 0.42, 10), hoodieMat);
    sleeve.position.set(0, -0.2, 0);
    sleeve.castShadow = true;

    const wristFur = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.09, 0.16, 10), foxOrange);
    wristFur.position.set(0, -0.46, 0);
    wristFur.castShadow = true;

    // Plush Fox Paw / Hand with White Finger Cuff + Dark Paw Pad
    const paw = new THREE.Mesh(new THREE.SphereGeometry(0.11, 10, 10), foxWhite);
    paw.scale.set(0.95, 1.15, 0.9);
    paw.position.set(0, -0.58, 0.03);
    paw.castShadow = true;

    const thumb = new THREE.Mesh(new THREE.SphereGeometry(0.045, 8, 8), foxWhite);
    thumb.position.set(-side * 0.075, -0.55, 0.08);

    const pawPad = new THREE.Mesh(new THREE.SphereGeometry(0.055, 8, 8), darkMat);
    pawPad.position.set(-side * 0.03, -0.58, 0.09);
    pawPad.scale.set(0.8, 0.8, 0.4);

    armPivot.add(sleeve, wristFur, paw, thumb, pawPad);
    armPivot.rotation.z = side * -0.18;
    return armPivot;
  };

  const leftArm = makeFoxArm(-1);
  const rightArm = makeFoxArm(1);

  // Articulated Bushy Fox Tail with White Tip
  const tailGroup = new THREE.Group();
  tailGroup.position.set(0, 0.74, -0.26);
  const tailBase = new THREE.Mesh(new THREE.ConeGeometry(0.21, 0.72, 12), foxOrange);
  tailBase.position.set(0, 0.14, -0.28);
  tailBase.rotation.x = -1.05;
  tailBase.castShadow = true;
  const tailTip = new THREE.Mesh(new THREE.ConeGeometry(0.13, 0.34, 12), foxWhite);
  tailTip.position.set(0, 0.32, -0.62);
  tailTip.rotation.x = -1.05;
  tailGroup.add(tailBase, tailTip);

  // Realistic Multi-Part Plush Fox Head + Muzzle + Jaw + Sclera/Iris Eyes + Inner Ears
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.32, 16, 14), foxOrange);
  head.position.set(0, 1.72, 0);
  head.castShadow = true;

  const cheekFluff = new THREE.Mesh(new THREE.SphereGeometry(0.28, 12, 10), foxWhite);
  cheekFluff.position.set(0, 1.63, 0.11);
  cheekFluff.scale.set(1.24, 0.65, 0.78);

  const upperSnout = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.15, 0.3, 12), foxOrange);
  upperSnout.rotation.x = Math.PI / 2;
  upperSnout.position.set(0, 1.68, 0.32);

  const lowerJaw = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.06, 0.24), foxWhite);
  lowerJaw.position.set(0, 1.61, 0.31);

  const nose = new THREE.Mesh(new THREE.SphereGeometry(0.052, 10, 8), darkMat);
  nose.position.set(0, 1.69, 0.48);

  // Expressive Sclera + Iris + Pupil Eyes
  [-1, 1].forEach((side) => {
    const sclera = new THREE.Mesh(new THREE.SphereGeometry(0.06, 10, 8), scleraMat);
    sclera.position.set(side * 0.125, 1.78, 0.26);
    const iris = new THREE.Mesh(new THREE.SphereGeometry(0.042, 8, 8), irisMat);
    iris.position.set(side * 0.128, 1.78, 0.295);
    const pupil = new THREE.Mesh(new THREE.SphereGeometry(0.025, 8, 8), darkMat);
    pupil.position.set(side * 0.13, 1.78, 0.32);
    group.add(sclera, iris, pupil);
  });

  // Tall Pointed Ears with Inner Pink Fur
  [-1, 1].forEach((side) => {
    const earOuter = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.36, 8), foxOrange);
    earOuter.position.set(side * 0.21, 2.09, -0.02);
    earOuter.rotation.z = side * -0.22;
    const earInner = new THREE.Mesh(new THREE.ConeGeometry(0.07, 0.25, 6), earInnerMat);
    earInner.position.set(side * 0.21, 2.08, 0.04);
    earInner.rotation.z = side * -0.22;
    group.add(earOuter, earInner);
  });

  group.add(
    leftLeg,
    rightLeg,
    torso,
    pocket,
    hoodCollar,
    stringL,
    stringR,
    leftArm,
    rightArm,
    tailGroup,
    head,
    cheekFluff,
    upperSnout,
    lowerJaw,
    nose
  );

  return { group, leftLeg, rightLeg, leftArm, rightArm, tailGroup };
}

export function createTractorWheel(textures: ProceduralTextures, isRear = true): THREE.Group {
  const group = new THREE.Group();
  const radius = isRear ? 0.72 : 0.48;
  const width = isRear ? 0.42 : 0.3;

  const rubberMat = new THREE.MeshStandardMaterial({
    map: textures.tireTread,
    color: 0x222326,
    roughness: 0.88,
    metalness: 0.06,
  });
  const rimMat = new THREE.MeshStandardMaterial({
    color: 0xb24424,
    roughness: 0.48,
    metalness: 0.52,
  });
  const boltMat = new THREE.MeshStandardMaterial({
    color: 0x35373d,
    roughness: 0.35,
    metalness: 0.85,
  });

  const tire = new THREE.Mesh(new THREE.CylinderGeometry(radius, radius, width, 20), rubberMat);
  tire.rotation.z = Math.PI / 2;
  tire.position.y = radius;
  tire.castShadow = true;

  // Radial chevron tread lugs around tire circumference
  const lugCount = isRear ? 12 : 10;
  const lugW = width * 0.44;
  for (let i = 0; i < lugCount; i++) {
    const a = (i / lugCount) * Math.PI * 2;
    const lug = new THREE.Mesh(new THREE.BoxGeometry(lugW, 0.055, isRear ? 0.11 : 0.08), rubberMat);
    lug.position.set(
      i % 2 === 0 ? width * 0.22 : -width * 0.22,
      radius + Math.cos(a) * radius,
      Math.sin(a) * radius
    );
    lug.rotation.x = -a;
    lug.rotation.y = i % 2 === 0 ? 0.28 : -0.28;
    group.add(lug);
  }

  // Deep dished steel agricultural rim + outer flange ring
  const rim = new THREE.Mesh(
    new THREE.CylinderGeometry(radius * 0.57, radius * 0.57, width + 0.025, 16),
    rimMat
  );
  rim.rotation.z = Math.PI / 2;
  rim.position.y = radius;

  const rimDish = new THREE.Mesh(
    new THREE.CylinderGeometry(radius * 0.44, radius * 0.52, width + 0.055, 14),
    rimMat
  );
  rimDish.rotation.z = Math.PI / 2;
  rimDish.position.y = radius;

  const hub = new THREE.Mesh(
    new THREE.CylinderGeometry(radius * 0.19, radius * 0.19, width + 0.1, 10),
    boltMat
  );
  hub.rotation.z = Math.PI / 2;
  hub.position.y = radius;

  // 6 lug bolts on both outer faces
  for (let b = 0; b < 6; b++) {
    const ba = (b / 6) * Math.PI * 2;
    const br = radius * 0.31;
    const bolt = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.024, width + 0.075, 6), boltMat);
    bolt.rotation.z = Math.PI / 2;
    bolt.position.set(0, radius + Math.cos(ba) * br, Math.sin(ba) * br);
    group.add(bolt);
  }

  group.add(tire, rim, rimDish, hub);
  mergeStaticGroup(group, { freeze: false });
  return group;
}

export function createTrailerWheel(textures: ProceduralTextures): THREE.Group {
  const group = new THREE.Group();
  const radius = 0.44;
  const width = 0.28;

  const rubberMat = new THREE.MeshStandardMaterial({
    map: textures.tireTread,
    color: 0x26282c,
    roughness: 0.88,
    metalness: 0.06,
  });
  const rimMat = new THREE.MeshStandardMaterial({
    color: 0xfbbf24,
    roughness: 0.38,
    metalness: 0.45,
  });
  const boltMat = new THREE.MeshStandardMaterial({
    color: 0xe2e8f0,
    roughness: 0.3,
    metalness: 0.82,
  });

  const tire = new THREE.Mesh(new THREE.CylinderGeometry(radius, radius, width, 16), rubberMat);
  tire.rotation.z = Math.PI / 2;
  tire.position.y = radius;
  tire.castShadow = true;

  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    const rib = new THREE.Mesh(new THREE.BoxGeometry(width * 0.72, 0.032, 0.06), rubberMat);
    rib.position.set(0, radius + Math.cos(a) * radius, Math.sin(a) * radius);
    rib.rotation.x = -a;
    group.add(rib);
  }

  const rim = new THREE.Mesh(new THREE.CylinderGeometry(radius * 0.56, radius * 0.56, width + 0.02, 14), rimMat);
  rim.rotation.z = Math.PI / 2;
  rim.position.y = radius;

  const hub = new THREE.Mesh(new THREE.CylinderGeometry(radius * 0.24, radius * 0.24, width + 0.065, 10), boltMat);
  hub.rotation.z = Math.PI / 2;
  hub.position.y = radius;

  for (let b = 0; b < 5; b++) {
    const ba = (b / 5) * Math.PI * 2;
    const bolt = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, width + 0.05, 6), boltMat);
    bolt.rotation.z = Math.PI / 2;
    bolt.position.set(0, radius + Math.cos(ba) * radius * 0.36, Math.sin(ba) * radius * 0.36);
    group.add(bolt);
  }

  group.add(tire, rim, hub);
  mergeStaticGroup(group, { freeze: false });
  return group;
}

export function createStreetLamp(): { group: THREE.Group; bulbMat: THREE.MeshStandardMaterial } {
  const group = new THREE.Group();
  const concreteMat = new THREE.MeshStandardMaterial({ color: 0x71717a, roughness: 0.92 });
  const poleMat = new THREE.MeshStandardMaterial({
    color: 0x3f434a,
    roughness: 0.58,
    metalness: 0.55,
  });
  const hoodMat = new THREE.MeshStandardMaterial({
    color: 0x272a30,
    roughness: 0.42,
    metalness: 0.72,
  });
  const bulbMat = new THREE.MeshStandardMaterial({
    color: 0xffe4a3,
    emissive: 0xffb347,
    emissiveIntensity: 0.0,
    roughness: 0.2,
  });

  // Concrete hexagonal plinth & steel mounting flange
  const plinth = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.28, 0.7, 6), concreteMat);
  plinth.position.y = 0.35;
  plinth.castShadow = true;

  const flange = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.18, 0.12, 10), hoodMat);
  flange.position.y = 0.74;

  // Tapered galvanized shaft + electrical service box
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.125, 4.9, 10), poleMat);
  pole.position.y = 3.2;
  pole.castShadow = true;

  const jBox = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.34, 0.18), hoodMat);
  jBox.position.set(0, 1.55, 0.11);

  // Curved gooseneck bracket arm
  const armCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 5.45, 0),
    new THREE.Vector3(0.35, 5.82, 0),
    new THREE.Vector3(0.88, 5.88, 0),
    new THREE.Vector3(1.22, 5.75, 0),
  ]);
  const arm = new THREE.Mesh(new THREE.TubeGeometry(armCurve, 10, 0.042, 8, false), poleMat);
  arm.castShadow = true;

  // Cobra-head aluminum luminaire housing + glowing glass diffuser lens
  const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.065, 0.22, 8), hoodMat);
  collar.rotation.z = Math.PI / 2.2;
  collar.position.set(1.24, 5.74, 0);

  const hood = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.14, 0.3), hoodMat);
  hood.position.set(1.48, 5.75, 0);
  hood.rotation.z = -0.08;
  hood.castShadow = true;

  const lens = new THREE.Mesh(new THREE.SphereGeometry(0.14, 10, 8), bulbMat);
  lens.scale.set(1.4, 0.55, 0.9);
  lens.position.set(1.48, 5.66, 0);

  group.add(plinth, flange, pole, jBox, arm, collar, hood, lens);
  return { group, bulbMat };
}

export function createSelpoStore(textures: ProceduralTextures): {
  group: THREE.Group;
  roofGroup: THREE.Group;
  doorPivot: THREE.Group;
  signMesh: THREE.Mesh;
  winMat: THREE.MeshStandardMaterial;
  interiorLight: THREE.PointLight;
} {
  const group = new THREE.Group();

  const wallMat = new THREE.MeshStandardMaterial({
    map: textures.woodPlank,
    roughness: 0.88,
    metalness: 0.05,
  });
  const innerWallMat = new THREE.MeshStandardMaterial({
    color: 0xc2b9a5,
    roughness: 0.85,
  });
  const roofMat = new THREE.MeshStandardMaterial({
    color: 0x3f4347,
    roughness: 0.48,
    metalness: 0.55,
  });
  const porchMat = new THREE.MeshStandardMaterial({
    color: 0x433223,
    roughness: 0.9,
    metalness: 0.02,
  });
  const floorMat = new THREE.MeshStandardMaterial({
    map: textures.selpoFloor,
    roughness: 0.68,
    metalness: 0.08,
  });
  const shelfMat = new THREE.MeshStandardMaterial({
    map: textures.shelvesTex,
    roughness: 0.75,
  });
  const winMat = new THREE.MeshStandardMaterial({
    color: 0xffd27d,
    emissive: 0xd9821f,
    emissiveIntensity: 0.65,
    roughness: 0.25,
    metalness: 0.2,
  });

  // Walkable Interior Floor (10m x 7m)
  const floor = new THREE.Mesh(new THREE.BoxGeometry(10, 0.2, 7), floorMat);
  floor.position.set(0, 0.1, 0);
  floor.receiveShadow = true;

  // Hollow Walls with open front doorway (gap from x=-1.1 to +1.1)
  const backWall = new THREE.Mesh(new THREE.BoxGeometry(10, 4.2, 0.25), wallMat);
  backWall.position.set(0, 2.2, -3.4);
  backWall.castShadow = true;
  backWall.receiveShadow = true;

  const leftWall = new THREE.Mesh(new THREE.BoxGeometry(0.25, 4.2, 7), wallMat);
  leftWall.position.set(-4.9, 2.2, 0);
  leftWall.castShadow = true;

  const rightWall = new THREE.Mesh(new THREE.BoxGeometry(0.25, 4.2, 7), wallMat);
  rightWall.position.set(4.9, 2.2, 0);
  rightWall.castShadow = true;

  const frontLeftWall = new THREE.Mesh(new THREE.BoxGeometry(3.8, 4.2, 0.25), wallMat);
  frontLeftWall.position.set(-3.1, 2.2, 3.4);
  frontLeftWall.castShadow = true;

  const frontRightWall = new THREE.Mesh(new THREE.BoxGeometry(3.8, 4.2, 0.25), wallMat);
  frontRightWall.position.set(3.1, 2.2, 3.4);
  frontRightWall.castShadow = true;

  const doorHeader = new THREE.Mesh(new THREE.BoxGeometry(2.6, 1.4, 0.25), wallMat);
  doorHeader.position.set(0, 3.6, 3.4);

  // Hinged Entrance Door (pivots on left jamb x = -1.15, z = 3.4)
  const doorPivot = new THREE.Group();
  doorPivot.position.set(-1.15, 0.2, 3.4);
  const doorLeaf = new THREE.Mesh(
    new THREE.BoxGeometry(2.2, 2.7, 0.14),
    new THREE.MeshStandardMaterial({ color: 0x4b3523, roughness: 0.78 })
  );
  doorLeaf.position.set(1.1, 1.35, 0);
  doorLeaf.castShadow = true;
  const doorGlass = new THREE.Mesh(
    new THREE.BoxGeometry(1.3, 1.05, 0.18),
    new THREE.MeshStandardMaterial({ color: 0xbfdbfe, emissive: 0x3b82f6, emissiveIntensity: 0.2, transparent: true, opacity: 0.55 })
  );
  doorGlass.position.set(1.1, 1.85, 0);
  const doorHandle = new THREE.Mesh(
    new THREE.BoxGeometry(0.16, 0.28, 0.24),
    new THREE.MeshStandardMaterial({ color: 0xfacc15, metalness: 0.85, roughness: 0.25 })
  );
  doorHandle.position.set(1.95, 1.15, 0);
  doorPivot.add(doorLeaf, doorGlass, doorHandle);

  // Interior Counter (Cash Register + Scales + Mayo Display)
  const counter = new THREE.Mesh(new THREE.BoxGeometry(3.6, 1.05, 0.9), porchMat);
  counter.position.set(-2.3, 0.72, -1.7);
  counter.castShadow = true;

  const cashReg = new THREE.Mesh(
    new THREE.BoxGeometry(0.55, 0.4, 0.45),
    new THREE.MeshStandardMaterial({ color: 0x3f3f46, roughness: 0.4, metalness: 0.6 })
  );
  cashReg.position.set(-1.3, 1.45, -1.7);

  const mayoJar = new THREE.Mesh(
    new THREE.CylinderGeometry(0.14, 0.14, 0.36, 10),
    new THREE.MeshStandardMaterial({ color: 0xfef08a, emissive: 0xca8a04, emissiveIntensity: 0.35 })
  );
  mayoJar.position.set(-2.9, 1.43, -1.7);

  // Grocery Shelf Aisles inside store
  const shelf1 = new THREE.Mesh(new THREE.BoxGeometry(3.0, 2.1, 0.75), shelfMat);
  shelf1.position.set(2.5, 1.25, -1.8);
  shelf1.castShadow = true;

  const shelf2 = new THREE.Mesh(new THREE.BoxGeometry(3.0, 2.1, 0.75), shelfMat);
  shelf2.position.set(2.5, 1.25, 0.6);
  shelf2.castShadow = true;

  const fridge = new THREE.Mesh(
    new THREE.BoxGeometry(1.4, 2.3, 0.9),
    new THREE.MeshStandardMaterial({ color: 0xdbeafe, emissive: 0x3b82f6, emissiveIntensity: 0.25, roughness: 0.3 })
  );
  fridge.position.set(-4.1, 1.35, 1.2);

  // Mop bucket near counter
  const bucket = new THREE.Mesh(
    new THREE.CylinderGeometry(0.24, 0.18, 0.42, 10),
    new THREE.MeshStandardMaterial({ color: 0x2563eb, roughness: 0.5 })
  );
  bucket.position.set(-0.3, 0.41, -2.5);

  const interiorLight = new THREE.PointLight(0xfffbeb, 7.5, 14, 1.4);
  interiorLight.position.set(0, 3.6, 0);

  // Roof Group (hides smoothly when player walks inside Selpo so interior is fully visible!)
  const roofGroup = new THREE.Group();
  const roofLeft = new THREE.Mesh(new THREE.BoxGeometry(10.8, 0.25, 4.4), roofMat);
  roofLeft.position.set(0, 5.1, -1.65);
  roofLeft.rotation.x = -0.38;
  roofLeft.castShadow = true;

  const roofRight = new THREE.Mesh(new THREE.BoxGeometry(10.8, 0.25, 4.4), roofMat);
  roofRight.position.set(0, 5.1, 1.65);
  roofRight.rotation.x = 0.38;
  roofRight.castShadow = true;

  const ceilingPanel = new THREE.Mesh(new THREE.PlaneGeometry(9.6, 6.6), innerWallMat);
  ceilingPanel.rotation.x = Math.PI / 2;
  ceilingPanel.position.set(0, 4.28, 0);
  roofGroup.add(roofLeft, roofRight, ceilingPanel);

  // Exterior Porch & Awning
  const porch = new THREE.Mesh(new THREE.BoxGeometry(10.2, 0.25, 2.4), porchMat);
  porch.position.set(0, 0.125, 4.7);
  porch.receiveShadow = true;

  const pillarGeo = new THREE.CylinderGeometry(0.12, 0.14, 3.2, 8);
  [-4.4, -1.7, 1.7, 4.4].forEach((px) => {
    const p = new THREE.Mesh(pillarGeo, porchMat);
    p.position.set(px, 1.85, 5.6);
    p.castShadow = true;
    group.add(p);
  });

  const awning = new THREE.Mesh(new THREE.BoxGeometry(10.4, 0.18, 2.8), roofMat);
  awning.position.set(0, 3.65, 4.7);
  awning.rotation.x = 0.18;

  const selpoFrameMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.55 });
  const selpoGlassMat = makeRealisticGlassMat(0xbae6fd, 0.45);
  const win1 = makeRealisticWindow(2.2, 1.45, selpoFrameMat, winMat, selpoGlassMat, 0xfef3c7);
  win1.position.set(-3.1, 2.2, 3.52);
  const win2 = makeRealisticWindow(2.2, 1.45, selpoFrameMat, winMat, selpoGlassMat, 0xfef3c7);
  win2.position.set(3.1, 2.2, 3.52);

  const signMat = new THREE.MeshStandardMaterial({
    map: textures.selpoSign,
    emissive: 0xe5a93c,
    emissiveMap: textures.selpoSign,
    emissiveIntensity: 0.9,
    roughness: 0.4,
  });
  const selpoFramed = makeFramedSign(5.8, 1.75, 0.22, signMat, 0x26211c);
  selpoFramed.group.position.set(0, 4.95, 3.72);
  const signMesh = selpoFramed.face;

  group.add(
    floor,
    backWall,
    leftWall,
    rightWall,
    frontLeftWall,
    frontRightWall,
    doorHeader,
    doorPivot,
    counter,
    cashReg,
    mayoJar,
    shelf1,
    shelf2,
    fridge,
    bucket,
    interiorLight,
    roofGroup,
    porch,
    awning,
    win1,
    win2,
    selpoFramed.group
  );
  return { group, roofGroup, doorPivot, signMesh, winMat, interiorLight };
}

export function createTractorWithCart(
  textures: ProceduralTextures,
  showTractorWheels: boolean,
  showTrailerWheels = showTractorWheels
): THREE.Group {
  const group = new THREE.Group();

  const bodyPaintMat = new THREE.MeshStandardMaterial({
    color: 0x9e3d21,
    roughness: 0.64,
    metalness: 0.36,
  });
  const hoodWhiteMat = new THREE.MeshStandardMaterial({
    color: 0xe6dfd0,
    roughness: 0.56,
    metalness: 0.18,
  });
  const ironMat = new THREE.MeshStandardMaterial({
    color: 0x24262b,
    roughness: 0.48,
    metalness: 0.78,
  });
  const chromeMat = new THREE.MeshStandardMaterial({
    color: 0xcbd5e1,
    roughness: 0.25,
    metalness: 0.88,
  });
  const glassMat = new THREE.MeshStandardMaterial({
    color: 0x93c5fd,
    roughness: 0.14,
    metalness: 0.28,
    transparent: true,
    opacity: 0.46,
  });
  const seatMat = new THREE.MeshStandardMaterial({
    color: 0x3b2a1e,
    roughness: 0.88,
  });
  const cartWoodMat = new THREE.MeshStandardMaterial({
    map: textures.woodPlank,
    color: 0x8a6d49,
    roughness: 0.9,
    metalness: 0.04,
  });
  const hayMat = new THREE.MeshStandardMaterial({
    color: 0xc99c3c,
    roughness: 0.94,
  });
  const sackMat = new THREE.MeshStandardMaterial({
    color: 0xb7a078,
    roughness: 0.93,
  });
  const headGlow = new THREE.MeshStandardMaterial({
    color: 0xfffbeb,
    emissive: 0xfef08a,
    emissiveIntensity: 0.95,
    roughness: 0.2,
  });
  const tailGlow = new THREE.MeshStandardMaterial({
    color: 0xef4444,
    emissive: 0xdc2626,
    emissiveIntensity: 0.85,
    roughness: 0.25,
  });
  const beaconMat = new THREE.MeshStandardMaterial({
    color: 0xf59e0b,
    emissive: 0xd97706,
    emissiveIntensity: 0.75,
    roughness: 0.2,
  });

  const baseHeight = showTractorWheels ? 0.82 : 0.24;

  // --- MTZ-80 Heavy Chassis Frame + Front Counterweight Stack ---
  [-0.36, 0.36].forEach((rx) => {
    const rail = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.22, 3.25), ironMat);
    rail.position.set(rx, baseHeight + 0.12, 0.12);
    rail.castShadow = true;
    group.add(rail);
  });
  const frontBumper = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.24, 0.24), ironMat);
  frontBumper.position.set(0, baseHeight + 0.14, 1.82);
  frontBumper.castShadow = true;
  group.add(frontBumper);
  for (let w = -1.5; w <= 1.5; w += 1) {
    const weight = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.34, 0.22), ironMat);
    weight.position.set(w * 0.17, baseHeight + 0.18, 1.98);
    group.add(weight);
  }
  const towPin = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 0.28, 8), chromeMat);
  towPin.position.set(0, baseHeight + 0.24, 1.92);
  group.add(towPin);

  // --- Engine Block + Beveled MTZ-80 Hood + Radiator Slats + Side Louvers ---
  const engineBlock = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.72, 1.85), ironMat);
  engineBlock.position.set(0, baseHeight + 0.56, 0.65);
  engineBlock.castShadow = true;

  const hoodMain = new THREE.Mesh(new THREE.BoxGeometry(1.16, 0.76, 2.04), bodyPaintMat);
  hoodMain.position.set(0, baseHeight + 0.86, 0.74);
  hoodMain.castShadow = true;

  const hoodTopCap = new THREE.Mesh(new THREE.BoxGeometry(1.02, 0.14, 1.98), bodyPaintMat);
  hoodTopCap.position.set(0, baseHeight + 1.29, 0.74);
  hoodTopCap.castShadow = true;

  const hoodCrown = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.04, 1.92), chromeMat);
  hoodCrown.position.set(0, baseHeight + 1.37, 0.74);

  // Side accent stripes & engine cooling vents
  [-0.59, 0.59].forEach((sx) => {
    const stripe = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.14, 1.92), hoodWhiteMat);
    stripe.position.set(sx, baseHeight + 1.02, 0.74);
    group.add(stripe);
    for (let v = 0; v < 4; v++) {
      const vent = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.24, 0.1), ironMat);
      vent.position.set(sx, baseHeight + 0.72, 0.25 + v * 0.28);
      group.add(vent);
    }
  });

  // Slatted Front Radiator Grille + Badge
  const grilleRecess = new THREE.Mesh(new THREE.BoxGeometry(1.04, 0.68, 0.08), ironMat);
  grilleRecess.position.set(0, baseHeight + 0.86, 1.77);
  for (let s = 0; s < 5; s++) {
    const slat = new THREE.Mesh(new THREE.BoxGeometry(0.96, 0.045, 0.1), hoodWhiteMat);
    slat.position.set(0, baseHeight + 0.6 + s * 0.125, 1.79);
    group.add(slat);
  }
  const badge = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.11, 0.06), chromeMat);
  badge.position.set(0, baseHeight + 1.23, 1.78);

  // Dual Round Headlights on Side Stalks
  [-0.66, 0.66].forEach((lx) => {
    const stalk = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.06, 0.08), ironMat);
    stalk.position.set(lx * 0.88, baseHeight + 0.72, 1.56);
    const housing = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.1, 0.16, 12), ironMat);
    housing.rotation.x = Math.PI / 2;
    housing.position.set(lx, baseHeight + 0.75, 1.62);
    const lens = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.04, 12), headGlow);
    lens.rotation.x = Math.PI / 2;
    lens.position.set(lx, baseHeight + 0.75, 1.7);
    group.add(stalk, housing, lens);
  });

  // Air pre-cleaner + Vertical Exhaust Muffler with Rain Flap
  const airCleaner = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.34, 10), ironMat);
  airCleaner.position.set(-0.28, baseHeight + 1.48, 1.38);
  const airCap = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.13, 0.08, 10), bodyPaintMat);
  airCap.position.set(-0.28, baseHeight + 1.66, 1.38);

  const exhaustPipe = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.06, 0.95, 10), ironMat);
  exhaustPipe.position.set(0.46, baseHeight + 1.62, 1.05);
  const mufflerCan = new THREE.Mesh(new THREE.CylinderGeometry(0.095, 0.095, 0.44, 10), ironMat);
  mufflerCan.position.set(0.46, baseHeight + 1.55, 1.05);
  const exhaustTip = new THREE.Mesh(new THREE.CylinderGeometry(0.052, 0.052, 0.25, 10), chromeMat);
  exhaustTip.position.set(0.46, baseHeight + 2.12, 1.05);
  exhaustTip.rotation.z = -0.14;

  // --- Detailed MTZ-80 Cab (ROPS Pillars, Roof Visor, Interior Seat, Dashboard, Steps, Fenders) ---
  const cabFloor = new THREE.Mesh(new THREE.BoxGeometry(1.56, 0.12, 1.52), ironMat);
  cabFloor.position.set(0, baseHeight + 0.34, -0.96);
  cabFloor.castShadow = true;

  // Side Steps & Fuel Tanks under Cab
  [-0.74, 0.74].forEach((sx) => {
    const tank = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.34, 0.85), ironMat);
    tank.position.set(sx, baseHeight + 0.24, -0.15);
    const step = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.05, 0.42), chromeMat);
    step.position.set(sx * 1.12, baseHeight + 0.02, -0.18);
    group.add(tank, step);
  });

  // Lower cab side aprons + rear panel
  const cabRearLower = new THREE.Mesh(new THREE.BoxGeometry(1.56, 0.65, 0.1), bodyPaintMat);
  cabRearLower.position.set(0, baseHeight + 0.7, -1.68);
  const cabFrontBulkhead = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.68, 0.12), bodyPaintMat);
  cabFrontBulkhead.position.set(0, baseHeight + 0.72, -0.24);

  // Curved Rear Wheel Fenders + Rear Work Lights & Turn Lamps
  [-0.98, 0.98].forEach((fx) => {
    const fenderTop = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.08, 0.96), bodyPaintMat);
    fenderTop.position.set(fx, baseHeight + 0.98, -1.0);
    fenderTop.castShadow = true;
    const fenderFront = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.48, 0.08), bodyPaintMat);
    fenderFront.position.set(fx, baseHeight + 0.76, -0.52);
    fenderFront.rotation.x = 0.35;
    const fenderRear = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.56, 0.08), bodyPaintMat);
    fenderRear.position.set(fx, baseHeight + 0.72, -1.48);
    fenderRear.rotation.x = -0.35;
    const rearLamp = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.1, 0.07), tailGlow);
    rearLamp.position.set(fx, baseHeight + 0.9, -1.56);
    group.add(fenderTop, fenderFront, fenderRear, rearLamp);
  });

  // 4 ROPS Cab Pillars + Roof Frame + White Stamped Roof + Amber Strobe Beacon + Mirrors
  [
    [-0.72, -0.26],
    [0.72, -0.26],
    [-0.72, -1.66],
    [0.72, -1.66],
  ].forEach(([px, pz]) => {
    const pillar = new THREE.Mesh(new THREE.BoxGeometry(0.11, 1.38, 0.11), bodyPaintMat);
    pillar.position.set(px, baseHeight + 1.56, pz);
    pillar.castShadow = true;
    group.add(pillar);
  });

  const cabRoofRim = new THREE.Mesh(new THREE.BoxGeometry(1.66, 0.14, 1.68), bodyPaintMat);
  cabRoofRim.position.set(0, baseHeight + 2.24, -0.96);
  cabRoofRim.castShadow = true;
  const cabRoofCap = new THREE.Mesh(new THREE.BoxGeometry(1.74, 0.12, 1.76), hoodWhiteMat);
  cabRoofCap.position.set(0, baseHeight + 2.34, -0.96);
  cabRoofCap.castShadow = true;

  const roofBeacon = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.09, 0.16, 10), beaconMat);
  roofBeacon.position.set(0, baseHeight + 2.48, -0.26);

  // Side Mirrors on brackets
  [-0.92, 0.92].forEach((mx) => {
    const arm = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.035, 0.035), ironMat);
    arm.position.set(mx * 0.88, baseHeight + 1.82, -0.22);
    const mirror = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.24, 0.14), ironMat);
    mirror.position.set(mx, baseHeight + 1.76, -0.22);
    group.add(arm, mirror);
  });

  // Cab Glass Windows (Front, Left/Right, Rear)
  const frontWindshield = new THREE.Mesh(new THREE.BoxGeometry(1.36, 1.05, 0.04), glassMat);
  frontWindshield.position.set(0, baseHeight + 1.62, -0.26);
  const rearGlass = new THREE.Mesh(new THREE.BoxGeometry(1.36, 1.05, 0.04), glassMat);
  rearGlass.position.set(0, baseHeight + 1.62, -1.66);
  [-0.72, 0.72].forEach((gx) => {
    const sideWin = new THREE.Mesh(new THREE.BoxGeometry(0.04, 1.05, 1.28), glassMat);
    sideWin.position.set(gx, baseHeight + 1.62, -0.96);
    group.add(sideWin);
  });

  // Cab Interior: Seat, Dashboard, Steering Wheel, Gear Levers
  const seatBase = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.14, 0.48), seatMat);
  seatBase.position.set(0, baseHeight + 0.72, -1.16);
  const seatBack = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.46, 0.12), seatMat);
  seatBack.position.set(0, baseHeight + 0.98, -1.36);
  const dash = new THREE.Mesh(new THREE.BoxGeometry(0.84, 0.36, 0.28), ironMat);
  dash.position.set(0, baseHeight + 0.96, -0.44);
  const steerCol = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.04, 0.38, 8), ironMat);
  steerCol.position.set(0, baseHeight + 1.12, -0.6);
  steerCol.rotation.x = 0.55;
  const steeringWheel = new THREE.Mesh(new THREE.TorusGeometry(0.2, 0.026, 6, 14), ironMat);
  steeringWheel.position.set(0, baseHeight + 1.26, -0.71);
  steeringWheel.rotation.x = -0.58;
  const gearStick = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.42, 6), chromeMat);
  gearStick.position.set(0.18, baseHeight + 0.62, -0.68);
  gearStick.rotation.z = -0.15;

  // Axles
  const axle1 = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.085, 2.24, 8), ironMat);
  axle1.rotation.z = Math.PI / 2;
  axle1.position.set(0, baseHeight - 0.12, 1.1);

  const axle2 = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.13, 2.38, 10), ironMat);
  axle2.rotation.z = Math.PI / 2;
  axle2.position.set(0, baseHeight - 0.04, -1.0);

  if (showTractorWheels) {
    [-1.12, 1.12].forEach((wx) => {
      const wf = createTractorWheel(textures, false);
      wf.position.set(wx, 0, 1.1);
      const wr = createTractorWheel(textures, true);
      wr.position.set(wx, 0, -1.0);
      group.add(wf, wr);
    });
  } else {
    // Wooden jack chocks under axles when tractor has no wheels
    [
      [-0.85, 1.1],
      [0.85, 1.1],
      [-0.85, -1.0],
      [0.85, -1.0],
    ].forEach(([cx, cz]) => {
      const chock = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.18, 0.34), cartWoodMat);
      chock.position.set(cx, 0.09, cz);
      group.add(chock);
    });
  }

  // --- A-Frame Drawbar Hitch + 2-Axle Farm Trailer («2ПТС-4») with Wooden Ribbed Sides & Hay/Sack Cargo ---
  const hitchBeamL = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.1, 1.38), ironMat);
  hitchBeamL.position.set(-0.26, 0.58, -2.25);
  hitchBeamL.rotation.y = 0.24;
  const hitchBeamR = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.1, 1.38), ironMat);
  hitchBeamR.position.set(0.26, 0.58, -2.25);
  hitchBeamR.rotation.y = -0.24;
  const hitchPin = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.2, 8), chromeMat);
  hitchPin.position.set(0, 0.62, -1.78);

  const trailerFrameL = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.14, 2.7), ironMat);
  trailerFrameL.position.set(-0.68, 0.58, -4.15);
  const trailerFrameR = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.14, 2.7), ironMat);
  trailerFrameR.position.set(0.68, 0.58, -4.15);
  const trailerAxleF = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.075, 2.54, 8), ironMat);
  trailerAxleF.rotation.z = Math.PI / 2;
  trailerAxleF.position.set(0, 0.44, -3.25);
  const trailerAxleR = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.075, 2.54, 8), ironMat);
  trailerAxleR.rotation.z = Math.PI / 2;
  trailerAxleR.position.set(0, 0.44, -4.95);

  if (showTrailerWheels) {
    [
      [-1.2, -3.25],
      [1.2, -3.25],
      [-1.2, -4.95],
      [1.2, -4.95],
    ].forEach(([tx, tz]) => {
      const tw = createTrailerWheel(textures);
      tw.position.set(tx, 0, tz);
      group.add(tw);
    });
  } else {
    [
      [-0.75, -3.25],
      [0.75, -3.25],
      [-0.75, -4.95],
      [0.75, -4.95],
    ].forEach(([cx, cz]) => {
      const block = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.4, 0.3), cartWoodMat);
      block.position.set(cx, 0.2, cz);
      group.add(block);
    });
  }

  // Hollow Trailer Bed: Floor + 4 Slatted Wooden Sides + Vertical Steel Stakes
  const cartFloor = new THREE.Mesh(new THREE.BoxGeometry(2.04, 0.12, 2.66), cartWoodMat);
  cartFloor.position.set(0, 0.7, -4.15);
  cartFloor.castShadow = true;
  cartFloor.receiveShadow = true;

  const sideL = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.62, 2.66), cartWoodMat);
  sideL.position.set(-0.97, 1.06, -4.15);
  sideL.castShadow = true;
  const sideR = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.62, 2.66), cartWoodMat);
  sideR.position.set(0.97, 1.06, -4.15);
  sideR.castShadow = true;
  const frontBoard = new THREE.Mesh(new THREE.BoxGeometry(2.04, 0.62, 0.1), cartWoodMat);
  frontBoard.position.set(0, 1.06, -2.86);
  const tailGate = new THREE.Mesh(new THREE.BoxGeometry(2.04, 0.58, 0.1), cartWoodMat);
  tailGate.position.set(0, 1.04, -5.43);

  [-2.9, -3.7, -4.6, -5.38].forEach((sz) => {
    [-1.04, 1.04].forEach((sx) => {
      const stake = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.72, 0.08), ironMat);
      stake.position.set(sx, 1.08, sz);
      group.add(stake);
    });
  });

  // Tail Lights & Rear Reflector Strip on Trailer
  [-0.78, 0.78].forEach((lx) => {
    const tl = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.12, 0.08), tailGlow);
    tl.position.set(lx, 0.64, -5.5);
    group.add(tl);
  });

  // Farm Cargo inside Trailer: Stacked Hay Bales & Burlap Grain Sacks
  const bale1 = new THREE.Mesh(new THREE.BoxGeometry(0.86, 0.44, 1.15), hayMat);
  bale1.position.set(-0.42, 0.98, -3.65);
  bale1.castShadow = true;
  const bale2 = new THREE.Mesh(new THREE.BoxGeometry(0.82, 0.44, 1.1), hayMat);
  bale2.position.set(0.45, 0.98, -3.72);
  bale2.castShadow = true;
  const baleTop = new THREE.Mesh(new THREE.BoxGeometry(0.84, 0.4, 1.05), hayMat);
  baleTop.position.set(-0.08, 1.38, -3.68);
  baleTop.rotation.y = 0.08;
  baleTop.castShadow = true;

  const sack1 = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.28, 0.82), sackMat);
  sack1.position.set(-0.36, 0.9, -4.85);
  sack1.rotation.y = 0.12;
  const sack2 = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.26, 0.78), sackMat);
  sack2.position.set(0.38, 0.89, -4.88);
  sack2.rotation.y = -0.18;

  group.add(
    engineBlock,
    hoodMain,
    hoodTopCap,
    hoodCrown,
    grilleRecess,
    badge,
    airCleaner,
    airCap,
    exhaustPipe,
    mufflerCan,
    exhaustTip,
    cabFloor,
    cabRearLower,
    cabFrontBulkhead,
    cabRoofRim,
    cabRoofCap,
    roofBeacon,
    frontWindshield,
    rearGlass,
    seatBase,
    seatBack,
    dash,
    steerCol,
    steeringWheel,
    gearStick,
    axle1,
    axle2,
    hitchBeamL,
    hitchBeamR,
    hitchPin,
    trailerFrameL,
    trailerFrameR,
    trailerAxleF,
    trailerAxleR,
    cartFloor,
    sideL,
    sideR,
    frontBoard,
    tailGate,
    bale1,
    bale2,
    baleTop,
    sack1,
    sack2
  );
  mergeStaticGroup(group, { freeze: false });
  return group;
}

export function createOneWheelAist(): { group: THREE.Group; frontWheel: THREE.Group } {
  const group = new THREE.Group();
  const frameMat = new THREE.MeshStandardMaterial({
    color: 0x2563eb,
    roughness: 0.35,
    metalness: 0.68,
  });
  const chromeMat = new THREE.MeshStandardMaterial({
    color: 0xd4d4d8,
    roughness: 0.22,
    metalness: 0.88,
  });
  const tireMat = new THREE.MeshStandardMaterial({
    color: 0x18181b,
    roughness: 0.86,
    metalness: 0.08,
  });
  const seatMat = new THREE.MeshStandardMaterial({
    color: 0x451a03,
    roughness: 0.82,
  });
  const gripMat = new THREE.MeshStandardMaterial({
    color: 0x1e293b,
    roughness: 0.9,
  });
  const redMat = new THREE.MeshStandardMaterial({
    color: 0xdc2626,
    emissive: 0x7f1d1d,
    emissiveIntensity: 0.35,
    roughness: 0.4,
  });

  const makeSpokedWheel = () => {
    const wg = new THREE.Group();
    const tire = new THREE.Mesh(new THREE.TorusGeometry(0.36, 0.052, 10, 22), tireMat);
    tire.rotation.y = Math.PI / 2;
    tire.castShadow = true;
    const rim = new THREE.Mesh(new THREE.TorusGeometry(0.31, 0.02, 8, 20), chromeMat);
    rim.rotation.y = Math.PI / 2;
    const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.14, 10), chromeMat);
    hub.rotation.z = Math.PI / 2;
    wg.add(tire, rim, hub);
    for (let i = 0; i < 6; i++) {
      const sp = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.6, 5), chromeMat);
      sp.rotation.x = (i * Math.PI) / 6;
      wg.add(sp);
    }
    return wg;
  };

  const rearWheel = makeSpokedWheel();
  rearWheel.position.set(0, 0.41, -0.52);

  // Removable front wheel (visible when repaired!)
  const frontWheel = makeSpokedWheel();
  frontWheel.position.set(0, 0.41, 0.58);
  frontWheel.visible = false;

  // Classic Soviet "Aist" diamond/step-through frame tubes
  const seatTube = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.026, 0.56, 8), frameMat);
  seatTube.position.set(0, 0.72, -0.14);
  seatTube.rotation.x = -0.24;

  const headTube = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.26, 8), frameMat);
  headTube.position.set(0, 0.88, 0.42);
  headTube.rotation.x = -0.32;

  const downTube = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.028, 0.68, 8), frameMat);
  downTube.position.set(0, 0.66, 0.17);
  downTube.rotation.x = 1.05;

  const topTube = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.024, 0.58, 8), frameMat);
  topTube.position.set(0, 0.9, 0.14);
  topTube.rotation.x = Math.PI / 2.15;

  [-0.06, 0.06].forEach((sx) => {
    const chainStay = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.5, 6), frameMat);
    chainStay.position.set(sx, 0.44, -0.28);
    chainStay.rotation.x = Math.PI / 2 - 0.1;
    const seatStay = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.56, 6), frameMat);
    seatStay.position.set(sx, 0.68, -0.34);
    seatStay.rotation.x = 0.62;
    group.add(chainStay, seatStay);
  });

  // Front fork + dropouts
  const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.24, 8), chromeMat);
  stem.position.set(0, 1.06, 0.47);
  stem.rotation.x = -0.25;
  [-0.065, 0.065].forEach((fx) => {
    const blade = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.012, 0.48, 8), frameMat);
    blade.position.set(fx, 0.64, 0.52);
    blade.rotation.x = -0.25;
    group.add(blade);
  });

  // Swept handlebars + rubber grips + brass bell + dynamo headlight
  const handlebarMid = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.56, 8), chromeMat);
  handlebarMid.rotation.z = Math.PI / 2;
  handlebarMid.position.set(0, 1.15, 0.48);
  [-0.27, 0.27].forEach((gx) => {
    const sweep = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.16, 8), gripMat);
    sweep.rotation.x = Math.PI / 2;
    sweep.rotation.z = gx > 0 ? -0.22 : 0.22;
    sweep.position.set(gx, 1.15, 0.41);
    group.add(sweep);
  });
  const headlight = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.038, 0.09, 10), chromeMat);
  headlight.rotation.x = Math.PI / 2;
  headlight.position.set(0, 1.04, 0.56);

  // Seatpost + sprung leather saddle + luggage rack + rear mudguard + reflector
  const seatPost = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, 0.18, 8), chromeMat);
  seatPost.position.set(0, 0.99, -0.2);
  const saddle = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.065, 0.3), seatMat);
  saddle.position.set(0, 1.07, -0.22);
  saddle.rotation.x = -0.05;

  const rearFender = new THREE.Mesh(new THREE.TorusGeometry(0.41, 0.032, 6, 14, Math.PI * 0.9), frameMat);
  rearFender.rotation.y = Math.PI / 2;
  rearFender.rotation.z = 0.25;
  rearFender.position.set(0, 0.42, -0.52);

  const rack = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.03, 0.46), chromeMat);
  rack.position.set(0, 0.87, -0.56);
  const reflector = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.06, 0.03), redMat);
  reflector.position.set(0, 0.84, -0.8);

  // Crankset + chain guard + pedals + kickstand
  const chainGuard = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.16, 0.48), chromeMat);
  chainGuard.position.set(0.08, 0.46, -0.26);
  const crankGear = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.025, 14), chromeMat);
  crankGear.rotation.z = Math.PI / 2;
  crankGear.position.set(0.06, 0.46, -0.05);
  [-1, 1].forEach((side) => {
    const pedal = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.025, 0.06), tireMat);
    pedal.position.set(side * 0.13, 0.46 + side * 0.1, -0.05 + side * 0.05);
    group.add(pedal);
  });
  const kickstand = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.38, 6), chromeMat);
  kickstand.position.set(-0.14, 0.2, -0.14);
  kickstand.rotation.z = 0.32;

  group.add(
    rearWheel,
    frontWheel,
    seatTube,
    headTube,
    downTube,
    topTube,
    stem,
    handlebarMid,
    headlight,
    seatPost,
    saddle,
    rearFender,
    rack,
    reflector,
    chainGuard,
    crankGear,
    kickstand
  );
  return { group, frontWheel };
}

export function createBusStop(textures: ProceduralTextures): THREE.Group {
  const group = new THREE.Group();
  const metalMat = new THREE.MeshStandardMaterial({
    color: 0x2c4a63,
    roughness: 0.58,
    metalness: 0.4,
  });
  const steelMat = new THREE.MeshStandardMaterial({
    color: 0x1e293b,
    roughness: 0.45,
    metalness: 0.7,
  });
  const woodMat = new THREE.MeshStandardMaterial({
    color: 0x5c4632,
    roughness: 0.9,
  });

  const basePad = new THREE.Mesh(
    new THREE.BoxGeometry(5.3, 0.1, 2.9),
    new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.9 })
  );
  basePad.position.set(0, 0.05, 0.15);
  basePad.receiveShadow = true;

  const backWall = new THREE.Mesh(new THREE.BoxGeometry(4.8, 2.7, 0.18), metalMat);
  backWall.position.set(0, 1.4, -1.1);
  backWall.castShadow = true;

  const sideL = new THREE.Mesh(new THREE.BoxGeometry(0.18, 2.7, 2.2), metalMat);
  sideL.position.set(-2.3, 1.4, 0);
  const sideR = new THREE.Mesh(new THREE.BoxGeometry(0.18, 2.7, 2.2), metalMat);
  sideR.position.set(2.3, 1.4, 0);

  const roof = new THREE.Mesh(new THREE.BoxGeometry(5.2, 0.16, 2.6), metalMat);
  roof.position.set(0, 2.8, 0.1);
  roof.castShadow = true;

  const bench = new THREE.Mesh(new THREE.BoxGeometry(3.6, 0.14, 0.55), woodMat);
  bench.position.set(0, 0.55, -0.65);

  const bin = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.17, 0.55, 8), steelMat);
  bin.position.set(2.65, 0.32, 0.85);

  // Two vertical mounting struts lift the signboard cleanly ABOVE the roof (zero texture clipping!)
  [-1.05, 1.05].forEach((sx) => {
    const strut = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.5, 0.1), steelMat);
    strut.position.set(sx, 3.05, 1.38);
    group.add(strut);
  });

  const signFramed = makeFramedSign(
    3.1,
    1.18,
    0.14,
    new THREE.MeshStandardMaterial({ map: textures.busSign, roughness: 0.45 }),
    0x1e3a5f
  );
  signFramed.group.position.set(0, 3.68, 1.44);

  group.add(basePad, backWall, sideL, sideR, roof, bench, bin, signFramed.group);
  return group;
}

export function createFenceWithNotes(textures: ProceduralTextures): THREE.Group {
  const group = new THREE.Group();
  const postMat = new THREE.MeshStandardMaterial({ color: 0x3b2c1e, roughness: 0.92 });
  const railMat = new THREE.MeshStandardMaterial({ color: 0x4b3826, roughness: 0.9 });
  const concreteMat = new THREE.MeshStandardMaterial({ color: 0x64748b, roughness: 0.94 });
  const boardMat = new THREE.MeshStandardMaterial({
    map: textures.fenceNotes,
    roughness: 0.85,
  });
  const wireMat = new THREE.MeshStandardMaterial({ color: 0x71717a, metalness: 0.75, roughness: 0.4 });

  // Main textured plank panel + top galvanized cap & upper/lower rails
  const panel = new THREE.Mesh(new THREE.BoxGeometry(6.5, 1.9, 0.12), boardMat);
  panel.position.set(0, 1.02, 0);
  panel.castShadow = true;
  panel.receiveShadow = true;

  const railTop = new THREE.Mesh(new THREE.BoxGeometry(6.6, 0.1, 0.16), railMat);
  railTop.position.set(0, 1.82, -0.04);
  const railBot = new THREE.Mesh(new THREE.BoxGeometry(6.6, 0.1, 0.16), railMat);
  railBot.position.set(0, 0.36, -0.04);
  const topWire = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 6.7, 6), wireMat);
  topWire.rotation.z = Math.PI / 2;
  topWire.position.set(0, 2.15, 0);

  // Subtle 3D bevelled vertical pickets & crooked layered notice papers tacked onto front
  for (let i = 0; i < 13; i++) {
    const px = -3.0 + i * 0.5;
    const cleat = new THREE.Mesh(new THREE.BoxGeometry(0.05, 1.94 + (i % 3) * 0.05, 0.15), railMat);
    cleat.position.set(px, 1.02, 0);
    group.add(cleat);
  }

  const flyerSpecs: [number, number, number, number, number, number][] = [
    [-2.05, 1.18, 0.78, 0.92, -0.07, 0xfef3c7],
    [-0.68, 1.24, 0.82, 0.96, 0.06, 0xf8fafc],
    [0.78, 1.16, 0.76, 0.88, -0.05, 0xecfccb],
    [2.12, 1.26, 0.74, 0.86, 0.08, 0xfee2e2],
  ];
  flyerSpecs.forEach(([fx, fy, fw, fh, rotZ, col]) => {
    const paper = new THREE.Mesh(
      new THREE.BoxGeometry(fw, fh, 0.016),
      new THREE.MeshStandardMaterial({ color: col, roughness: 0.82 })
    );
    paper.position.set(fx, fy, 0.082);
    paper.rotation.z = rotZ;
    const tack = new THREE.Mesh(
      new THREE.SphereGeometry(0.025, 6, 6),
      new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.4 })
    );
    tack.position.set(fx, fy + fh * 0.42, 0.095);
    group.add(paper, tack);
  });

  [-3.25, 0, 3.25].forEach((px) => {
    const footing = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.24, 0.36), concreteMat);
    footing.position.set(px, 0.12, 0);
    const post = new THREE.Mesh(new THREE.BoxGeometry(0.24, 2.28, 0.24), postMat);
    post.position.set(px, 1.14, 0);
    post.castShadow = true;
    const cap = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.06, 0.28), wireMat);
    cap.position.set(px, 2.3, 0);
    group.add(footing, post, cap);
  });

  group.add(panel, railTop, railBot, topWire);
  return group;
}

// Fully Articulated Officer Grisha Rig (legs, arms, epaulets, collar lapels, radio, holster, baton)
export function createGrishaRig(): GrishaRig {
  const group = new THREE.Group();
  const uniformMat = new THREE.MeshStandardMaterial({ color: 0x1e3a5f, roughness: 0.68 });
  const shirtMat = new THREE.MeshStandardMaterial({ color: 0x3b6396, roughness: 0.72 });
  const skinMat = new THREE.MeshStandardMaterial({ color: 0xdfb99b, roughness: 0.76 });
  const batonMat = new THREE.MeshStandardMaterial({ color: 0x18181b, roughness: 0.32, metalness: 0.35 });
  const brassMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.28, metalness: 0.85 });
  const redStripe = new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.7 });

  const makeLeg = (side: -1 | 1): THREE.Group => {
    const pivot = new THREE.Group();
    pivot.position.set(side * 0.16, 0.72, 0);
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.11, 0.62, 10), uniformMat);
    leg.position.y = -0.31;
    leg.castShadow = true;
    const redPiping = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.56, 0.02), redStripe);
    redPiping.position.set(side * 0.115, -0.31, 0);
    const boot = new THREE.Mesh(new THREE.BoxGeometry(0.17, 0.14, 0.28), batonMat);
    boot.position.set(0, -0.65, 0.05);
    pivot.add(leg, redPiping, boot);
    return pivot;
  };
  const leftLeg = makeLeg(-1);
  const rightLeg = makeLeg(1);

  const upperBody = new THREE.Group();
  upperBody.position.set(0, 0.72, 0);

  const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.3, 0.78, 12), uniformMat);
  torso.position.y = 0.38;
  torso.castShadow = true;

  const tiePlacket = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.34, 0.04), shirtMat);
  tiePlacket.position.set(0, 0.56, 0.27);
  const lapelL = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.24, 0.04), uniformMat);
  lapelL.position.set(-0.09, 0.6, 0.265);
  lapelL.rotation.z = 0.26;
  const lapelR = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.24, 0.04), uniformMat);
  lapelR.position.set(0.09, 0.6, 0.265);
  lapelR.rotation.z = -0.26;

  const belt = new THREE.Mesh(new THREE.CylinderGeometry(0.305, 0.305, 0.08, 12), batonMat);
  belt.position.y = 0.04;
  const buckle = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.07, 0.04), brassMat);
  buckle.position.set(0, 0.04, 0.31);
  const radioPouch = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.15, 0.07), batonMat);
  radioPouch.position.set(-0.22, 0.62, 0.22);
  const radioAnt = new THREE.Mesh(new THREE.CylinderGeometry(0.009, 0.012, 0.18, 6), batonMat);
  radioAnt.position.set(-0.24, 0.76, 0.22);

  const badge = new THREE.Mesh(new THREE.OctahedronGeometry(0.06, 0), brassMat);
  badge.position.set(0.13, 0.54, 0.28);

  const epL = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.04, 0.12), redStripe);
  epL.position.set(-0.24, 0.78, 0);
  const epR = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.04, 0.12), redStripe);
  epR.position.set(0.24, 0.78, 0);

  const head = new THREE.Mesh(new THREE.SphereGeometry(0.22, 12, 10), skinMat);
  head.position.y = 0.98;
  head.castShadow = true;

  const mustache = new THREE.Mesh(
    new THREE.BoxGeometry(0.18, 0.04, 0.05),
    new THREE.MeshStandardMaterial({ color: 0x3b2a1e, roughness: 0.9 })
  );
  mustache.position.set(0, 0.91, 0.2);

  const gEyeMat = new THREE.MeshStandardMaterial({ color: 0x151515, roughness: 0.25 });
  const gEyeL = new THREE.Mesh(new THREE.SphereGeometry(0.022, 6, 6), gEyeMat);
  gEyeL.position.set(-0.075, 1.0, 0.19);
  const gEyeR = new THREE.Mesh(new THREE.SphereGeometry(0.022, 6, 6), gEyeMat);
  gEyeR.position.set(0.075, 1.0, 0.19);
  const gNose = new THREE.Mesh(new THREE.ConeGeometry(0.032, 0.08, 6), skinMat);
  gNose.rotation.x = Math.PI / 2;
  gNose.position.set(0, 0.96, 0.22);

  const holster = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.22, 0.14), batonMat);
  holster.position.set(0.32, -0.02, 0.06);

  const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.23, 0.14, 12), uniformMat);
  cap.position.y = 1.18;
  const capBand = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.04, 12), redStripe);
  capBand.position.y = 1.13;
  const capCockade = new THREE.Mesh(new THREE.SphereGeometry(0.034, 8, 8), brassMat);
  capCockade.position.set(0, 1.2, 0.24);
  const visor = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.04, 0.2), batonMat);
  visor.position.set(0, 1.12, 0.21);

  const leftArm = new THREE.Group();
  leftArm.position.set(-0.36, 0.7, 0);
  const lSleeve = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.085, 0.56, 8), uniformMat);
  lSleeve.position.y = -0.26;
  const lCuff = new THREE.Mesh(new THREE.CylinderGeometry(0.094, 0.094, 0.05, 8), redStripe);
  lCuff.position.y = -0.5;
  const lHand = new THREE.Mesh(new THREE.SphereGeometry(0.075, 8, 8), skinMat);
  lHand.position.y = -0.56;
  leftArm.add(lSleeve, lCuff, lHand);

  const rightArm = new THREE.Group();
  rightArm.position.set(0.36, 0.7, 0);
  const rSleeve = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.085, 0.56, 8), uniformMat);
  rSleeve.position.y = -0.26;
  const rCuff = new THREE.Mesh(new THREE.CylinderGeometry(0.094, 0.094, 0.05, 8), redStripe);
  rCuff.position.y = -0.5;
  const rHand = new THREE.Mesh(new THREE.SphereGeometry(0.075, 8, 8), skinMat);
  rHand.position.y = -0.56;
  const baton = new THREE.Mesh(new THREE.CylinderGeometry(0.038, 0.038, 0.7, 8), batonMat);
  baton.position.set(0, -0.52, 0.28);
  baton.rotation.x = Math.PI / 2.2;
  rightArm.add(rSleeve, rCuff, rHand, baton);

  upperBody.add(
    torso,
    tiePlacket,
    lapelL,
    lapelR,
    belt,
    buckle,
    radioPouch,
    radioAnt,
    badge,
    holster,
    epL,
    epR,
    head,
    mustache,
    gEyeL,
    gEyeR,
    gNose,
    cap,
    capBand,
    capCockade,
    visor,
    leftArm,
    rightArm
  );
  group.add(leftLeg, rightLeg, upperBody);

  return { group, upperBody, leftLeg, rightLeg, leftArm, rightArm, baton };
}

export function createNpcCharacter(role: 'babka' | 'vasya' | 'noggano'): NpcRig {
  const group = new THREE.Group();
  const skinMat = new THREE.MeshStandardMaterial({ color: 0xdfb99b, roughness: 0.78 });
  const eyeMat = new THREE.MeshStandardMaterial({ color: 0x18181b, roughness: 0.25 });

  if (role === 'noggano') {
    const trackMat = new THREE.MeshStandardMaterial({ color: 0x111827, roughness: 0.55 });
    const stripeMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.45 });
    const goldMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, metalness: 0.9, roughness: 0.22 });
    const shadesMat = new THREE.MeshStandardMaterial({ color: 0x09090b, roughness: 0.15, metalness: 0.6 });
    const shoeMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.55 });

    const leftLeg = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.1, 0.62, 8), trackMat);
    leftLeg.position.set(-0.15, 0.31, 0);
    const lShoe = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.11, 0.24), shoeMat);
    lShoe.position.set(0, -0.26, 0.04);
    leftLeg.add(lShoe);
    const rightLeg = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.1, 0.62, 8), trackMat);
    rightLeg.position.set(0.15, 0.31, 0);
    const rShoe = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.11, 0.24), shoeMat);
    rShoe.position.set(0, -0.26, 0.04);
    rightLeg.add(rShoe);

    const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.28, 0.74, 10), trackMat);
    torso.position.y = 0.97;
    torso.castShadow = true;
    const jacketZip = new THREE.Mesh(new THREE.BoxGeometry(0.025, 0.68, 0.03), stripeMat);
    jacketZip.position.set(0, 0.97, 0.28);
    const standCollar = new THREE.Mesh(new THREE.TorusGeometry(0.17, 0.045, 6, 12), trackMat);
    standCollar.rotation.x = Math.PI / 2;
    standCollar.position.set(0, 1.33, 0);
    const chain = new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.022, 6, 12), goldMat);
    chain.position.set(0, 1.21, 0.14);
    chain.rotation.x = Math.PI * 0.42;
    const medallion = new THREE.Mesh(new THREE.OctahedronGeometry(0.045, 0), goldMat);
    medallion.position.set(0, 1.12, 0.295);

    const head = new THREE.Mesh(new THREE.SphereGeometry(0.22, 12, 10), skinMat);
    head.position.y = 1.52;
    const beardTrim = new THREE.Mesh(
      new THREE.SphereGeometry(0.16, 10, 8, 0, Math.PI * 2, Math.PI * 0.48, Math.PI * 0.5),
      new THREE.MeshStandardMaterial({ color: 0x27272a, roughness: 0.9 })
    );
    beardTrim.position.set(0, 1.46, 0.07);
    const shades = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.08, 0.09), shadesMat);
    shades.position.set(0, 1.54, 0.2);
    const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.23, 0.22, 0.12, 10), trackMat);
    cap.position.y = 1.71;
    const capVisor = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.03, 0.19), trackMat);
    capVisor.position.set(0, 1.66, 0.19);

    const leftArm = new THREE.Group();
    leftArm.position.set(-0.36, 1.25, 0);
    const lArmN = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.075, 0.54, 8), trackMat);
    lArmN.position.y = -0.25;
    const lStripe = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.46, 0.03), stripeMat);
    lStripe.position.set(-0.075, -0.24, 0);
    const watch = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.04, 8), goldMat);
    watch.position.y = -0.46;
    const lHandN = new THREE.Mesh(new THREE.SphereGeometry(0.07, 8, 8), skinMat);
    lHandN.position.y = -0.54;
    leftArm.add(lArmN, lStripe, watch, lHandN);

    const rightArm = new THREE.Group();
    rightArm.position.set(0.36, 1.25, 0);
    const rArmN = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.075, 0.54, 8), trackMat);
    rArmN.position.y = -0.25;
    const rStripe = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.46, 0.03), stripeMat);
    rStripe.position.set(0.075, -0.24, 0);
    const rHandN = new THREE.Mesh(new THREE.SphereGeometry(0.07, 8, 8), skinMat);
    rHandN.position.y = -0.54;
    rightArm.add(rArmN, rStripe, rHandN);

    group.add(leftLeg, rightLeg, torso, jacketZip, standCollar, chain, medallion, head, beardTrim, shades, cap, capVisor, leftArm, rightArm);
    return { group, leftArm, rightArm, leftLeg, rightLeg };
  }

  if (role === 'babka') {
    const coatMat = new THREE.MeshStandardMaterial({ color: 0x3b3048, roughness: 0.9 });
    const vestMat = new THREE.MeshStandardMaterial({ color: 0x2f5241, roughness: 0.86 });
    const blouseMat = new THREE.MeshStandardMaterial({ color: 0x9d4b58, roughness: 0.88 });
    const apronMat = new THREE.MeshStandardMaterial({ color: 0xebe3d3, roughness: 0.86 });
    const apronTrimMat = new THREE.MeshStandardMaterial({ color: 0xb91c1c, roughness: 0.8 });
    const scarfMat = new THREE.MeshStandardMaterial({ color: 0x9f1239, roughness: 0.84 });
    const scarfDotMat = new THREE.MeshStandardMaterial({ color: 0xfca5a5, roughness: 0.82 });
    const valenkiMat = new THREE.MeshStandardMaterial({ color: 0x52525b, roughness: 0.95 });
    const galoshMat = new THREE.MeshStandardMaterial({ color: 0x18181b, roughness: 0.45 });
    const bunMat = new THREE.MeshStandardMaterial({ color: 0xd4d4d8, roughness: 0.85 });
    const goldMat = new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.28, metalness: 0.85 });
    const glassLensMat = new THREE.MeshStandardMaterial({
      color: 0xe0f2fe,
      roughness: 0.12,
      metalness: 0.25,
      transparent: true,
      opacity: 0.48,
    });
    const caneWoodMat = new THREE.MeshStandardMaterial({ color: 0x78350f, roughness: 0.78 });

    // Pleated warm winter skirt + lace hem trim
    const skirt = new THREE.Mesh(new THREE.ConeGeometry(0.43, 0.82, 14), coatMat);
    skirt.position.y = 0.56;
    skirt.castShadow = true;
    const hemTrim = new THREE.Mesh(new THREE.TorusGeometry(0.41, 0.025, 6, 16), apronTrimMat);
    hemTrim.rotation.x = Math.PI / 2;
    hemTrim.position.y = 0.17;

    // Quilted vest (душегрейка) over floral blouse torso + embroidered apron & pocket
    const chest = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.26, 0.46, 12), vestMat);
    chest.position.y = 0.96;
    chest.castShadow = true;
    const collar = new THREE.Mesh(new THREE.TorusGeometry(0.14, 0.038, 6, 12), blouseMat);
    collar.rotation.x = Math.PI / 2;
    collar.position.set(0, 1.18, 0.02);

    const apronBody = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.66, 0.12), apronMat);
    apronBody.position.set(0, 0.6, 0.22);
    const apronBib = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.26, 0.1), apronMat);
    apronBib.position.set(0, 0.97, 0.21);
    const apronBand = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.055, 0.13), apronTrimMat);
    apronBand.position.set(0, 0.82, 0.22);
    const apronPocket = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.15, 0.04), apronTrimMat);
    apronPocket.position.set(0, 0.55, 0.28);

    // Amber bead necklace
    for (let bi = -2; bi <= 2; bi++) {
      const bead = new THREE.Mesh(
        new THREE.SphereGeometry(0.022, 6, 6),
        new THREE.MeshStandardMaterial({ color: bi % 2 === 0 ? 0xf59e0b : 0xb45309, roughness: 0.35 })
      );
      bead.position.set(bi * 0.044, 1.12 - (2 - Math.abs(bi)) * 0.02, 0.21 - Math.abs(bi) * 0.015);
      group.add(bead);
    }

    // Expressive Head + Rosy Cheeks + Gray Bun + Red Floral Platok + Wire Glasses + Headset Mic
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.215, 14, 12), skinMat);
    head.position.set(0, 1.33, 0.01);
    head.castShadow = true;
    const cheekMat = new THREE.MeshStandardMaterial({ color: 0xf4a29e, roughness: 0.78 });
    [-0.095, 0.095].forEach((cx) => {
      const cheek = new THREE.Mesh(new THREE.SphereGeometry(0.036, 8, 6), cheekMat);
      cheek.scale.set(1, 0.7, 0.55);
      cheek.position.set(cx, 1.29, 0.17);
      group.add(cheek);
    });

    const hairBun = new THREE.Mesh(new THREE.SphereGeometry(0.095, 10, 8), bunMat);
    hairBun.position.set(0, 1.48, -0.11);
    const frontHair = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.055, 0.12), bunMat);
    frontHair.position.set(0, 1.44, 0.11);

    // Scarf framing face (back drape + cheek flaps + neck knot)
    const scarfDome = new THREE.Mesh(
      new THREE.SphereGeometry(0.245, 14, 12, 0, Math.PI * 2, 0, Math.PI * 0.62),
      scarfMat
    );
    scarfDome.position.set(0, 1.35, -0.02);
    scarfDome.rotation.x = -0.32;
    const scarfBackDrape = new THREE.Mesh(new THREE.ConeGeometry(0.24, 0.36, 10), scarfMat);
    scarfBackDrape.position.set(0, 1.18, -0.15);
    scarfBackDrape.rotation.x = 0.18;
    const scarfKnot = new THREE.Mesh(new THREE.SphereGeometry(0.085, 8, 8), scarfMat);
    scarfKnot.position.set(0, 1.14, 0.17);
    const knotTailL = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.16, 0.03), scarfMat);
    knotTailL.position.set(-0.04, 1.05, 0.21);
    knotTailL.rotation.z = 0.28;
    const knotTailR = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.16, 0.03), scarfDotMat);
    knotTailR.position.set(0.04, 1.05, 0.21);
    knotTailR.rotation.z = -0.28;

    const bEyeL = new THREE.Mesh(new THREE.SphereGeometry(0.022, 6, 6), eyeMat);
    bEyeL.position.set(-0.072, 1.35, 0.2);
    const bEyeR = new THREE.Mesh(new THREE.SphereGeometry(0.022, 6, 6), eyeMat);
    bEyeR.position.set(0.072, 1.35, 0.2);
    const bNose = new THREE.Mesh(new THREE.SphereGeometry(0.034, 8, 6), skinMat);
    bNose.position.set(0, 1.31, 0.225);

    // Round wire-rimmed granny glasses
    [-0.072, 0.072].forEach((gx) => {
      const gRim = new THREE.Mesh(new THREE.TorusGeometry(0.042, 0.006, 6, 14), goldMat);
      gRim.position.set(gx, 1.35, 0.215);
      const gLens = new THREE.Mesh(new THREE.CircleGeometry(0.039, 12), glassLensMat);
      gLens.position.set(gx, 1.35, 0.215);
      group.add(gRim, gLens);
    });
    const gBridge = new THREE.Mesh(new THREE.BoxGeometry(0.065, 0.008, 0.008), goldMat);
    gBridge.position.set(0, 1.355, 0.218);

    // Iconic headset earpiece & boom mic ("42 фразы с гарнитуры")
    const hsBand = new THREE.Mesh(new THREE.TorusGeometry(0.245, 0.011, 6, 16, Math.PI * 0.9), eyeMat);
    hsBand.position.set(0, 1.35, 0.0);
    const hsCup = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.042, 0.03, 10), eyeMat);
    hsCup.rotation.z = Math.PI / 2;
    hsCup.position.set(0.24, 1.33, 0.02);
    const hsMicBoom = new THREE.Mesh(new THREE.BoxGeometry(0.012, 0.012, 0.22), eyeMat);
    hsMicBoom.position.set(0.2, 1.26, 0.11);
    hsMicBoom.rotation.y = -0.35;

    // Felt Valenki + Rubber Galoshes
    const makeValenok = (lx: number) => {
      const legM = new THREE.Mesh(new THREE.CylinderGeometry(0.082, 0.088, 0.26, 8), valenkiMat);
      legM.position.set(lx, 0.13, 0);
      const galosh = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.09, 0.24), galoshMat);
      galosh.position.set(lx, 0.045, 0.04);
      return { legM, galosh };
    };
    const vL = makeValenok(-0.12);
    const vR = makeValenok(0.12);

    // Left Arm holding carved wooden Walking Cane grounded cleanly on y=0
    const leftArm = new THREE.Group();
    leftArm.position.set(-0.31, 1.08, 0);
    const lArmM = new THREE.Mesh(new THREE.CylinderGeometry(0.072, 0.066, 0.44, 8), blouseMat);
    lArmM.position.y = -0.2;
    const lHandM = new THREE.Mesh(new THREE.SphereGeometry(0.056, 8, 8), skinMat);
    lHandM.position.y = -0.44;
    const caneShaft = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.016, 0.68, 8), caneWoodMat);
    caneShaft.position.set(0, -0.74, 0.08);
    caneShaft.rotation.x = 0.08;
    const caneHandle = new THREE.Mesh(new THREE.TorusGeometry(0.05, 0.018, 6, 10, Math.PI), caneWoodMat);
    caneHandle.rotation.y = Math.PI / 2;
    caneHandle.position.set(0, -0.41, 0.12);
    leftArm.add(lArmM, lHandM, caneShaft, caneHandle);

    // Right Arm holding rolled newspaper cone of black sunflower seeds (кулёк семечек)
    const rightArm = new THREE.Group();
    rightArm.position.set(0.31, 1.08, 0);
    const rArmM = new THREE.Mesh(new THREE.CylinderGeometry(0.072, 0.066, 0.44, 8), blouseMat);
    rArmM.position.y = -0.2;
    const rHandM = new THREE.Mesh(new THREE.SphereGeometry(0.056, 8, 8), skinMat);
    rHandM.position.y = -0.44;
    const seedCone = new THREE.Mesh(
      new THREE.ConeGeometry(0.11, 0.28, 10),
      new THREE.MeshStandardMaterial({ color: 0xd6cfc2, roughness: 0.92 })
    );
    seedCone.rotation.x = Math.PI * 0.86;
    seedCone.position.set(-0.02, -0.36, 0.13);
    const seedsTop = new THREE.Mesh(
      new THREE.SphereGeometry(0.085, 8, 6),
      new THREE.MeshStandardMaterial({ color: 0x18181b, roughness: 0.88 })
    );
    seedsTop.scale.set(1, 0.55, 1);
    seedsTop.position.set(-0.02, -0.24, 0.17);
    rightArm.add(rArmM, rHandM, seedCone, seedsTop);

    group.add(
      vL.legM,
      vL.galosh,
      vR.legM,
      vR.galosh,
      skirt,
      hemTrim,
      chest,
      collar,
      apronBody,
      apronBib,
      apronBand,
      apronPocket,
      head,
      hairBun,
      frontHair,
      scarfDome,
      scarfBackDrape,
      scarfKnot,
      knotTailL,
      knotTailR,
      bEyeL,
      bEyeR,
      bNose,
      gBridge,
      hsBand,
      hsCup,
      hsMicBoom,
      leftArm,
      rightArm
    );
    return { group, leftArm, rightArm, leftLeg: vL.legM, rightLeg: vR.legM };
  }

  const vestMat = new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.65 });
  const shirtMat = new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.85 });
  const pantsMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.88 });
  const bootMat = new THREE.MeshStandardMaterial({ color: 0x1c1917, roughness: 0.7 });
  const pocketMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.85 });
  const ragMat = new THREE.MeshStandardMaterial({ color: 0xb91c1c, roughness: 0.9 });
  const leftLeg = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.6, 8), pantsMat);
  leftLeg.position.set(-0.15, 0.3, 0);
  const bootL = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.12, 0.25), bootMat);
  bootL.position.set(0, -0.25, 0.04);
  leftLeg.add(bootL);
  const rightLeg = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.6, 8), pantsMat);
  rightLeg.position.set(0.15, 0.3, 0);
  const bootR = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.12, 0.25), bootMat);
  bootR.position.set(0, -0.25, 0.04);
  rightLeg.add(bootR);

  const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.28, 0.72, 10), shirtMat);
  torso.position.y = 0.96;
  torso.castShadow = true;
  const vest = new THREE.Mesh(new THREE.CylinderGeometry(0.315, 0.295, 0.58, 10), vestMat);
  vest.position.y = 0.96;
  const vestPocketL = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.13, 0.04), pocketMat);
  vestPocketL.position.set(-0.15, 0.86, 0.29);
  const vestPocketR = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.13, 0.04), pocketMat);
  vestPocketR.position.set(0.15, 0.86, 0.29);
  const rag = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.18, 0.04), ragMat);
  rag.position.set(-0.22, 0.64, 0.25);
  rag.rotation.z = 0.22;
  const belt = new THREE.Mesh(new THREE.CylinderGeometry(0.305, 0.305, 0.06, 10), bootMat);
  belt.position.y = 0.64;

  const head = new THREE.Mesh(new THREE.SphereGeometry(0.22, 12, 10), skinMat);
  head.position.y = 1.5;
  const beard = new THREE.Mesh(new THREE.SphereGeometry(0.18, 10, 8), new THREE.MeshStandardMaterial({ color: 0x443326, roughness: 0.95 }));
  beard.position.set(0, 1.4, 0.09);
  beard.scale.set(1, 0.7, 0.75);
  const vEyeL = new THREE.Mesh(new THREE.SphereGeometry(0.022, 6, 6), eyeMat);
  vEyeL.position.set(-0.07, 1.53, 0.19);
  const vEyeR = new THREE.Mesh(new THREE.SphereGeometry(0.022, 6, 6), eyeMat);
  vEyeR.position.set(0.07, 1.53, 0.19);
  const vNose = new THREE.Mesh(new THREE.ConeGeometry(0.03, 0.07, 6), skinMat);
  vNose.rotation.x = Math.PI / 2;
  vNose.position.set(0, 1.48, 0.22);
  const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.23, 0.22, 0.12, 10), pantsMat);
  cap.position.y = 1.69;
  const capBadge = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.045, 0.02), vestMat);
  capBadge.position.set(0, 1.7, 0.225);
  const capVisor = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.03, 0.18), pantsMat);
  capVisor.position.set(0, 1.65, 0.18);

  const leftArm = new THREE.Group();
  leftArm.position.set(-0.35, 1.24, 0);
  const lArmV = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.075, 0.52, 8), shirtMat);
  lArmV.position.y = -0.24;
  const lHandV = new THREE.Mesh(new THREE.SphereGeometry(0.07, 8, 8), skinMat);
  lHandV.position.y = -0.52;
  leftArm.add(lArmV, lHandV);

  const rightArm = new THREE.Group();
  rightArm.position.set(0.35, 1.24, 0);
  const rArmV = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.075, 0.52, 8), shirtMat);
  rArmV.position.y = -0.24;
  const rHandV = new THREE.Mesh(new THREE.SphereGeometry(0.07, 8, 8), skinMat);
  rHandV.position.y = -0.52;
  const wrench = new THREE.Mesh(
    new THREE.BoxGeometry(0.05, 0.05, 0.44),
    new THREE.MeshStandardMaterial({ color: 0x94a3b8, metalness: 0.85, roughness: 0.28 })
  );
  wrench.position.set(0, -0.48, 0.16);
  rightArm.add(rArmV, rHandV, wrench);

  group.add(
    leftLeg,
    rightLeg,
    torso,
    vest,
    vestPocketL,
    vestPocketR,
    rag,
    belt,
    head,
    beard,
    vEyeL,
    vEyeR,
    vNose,
    cap,
    capBadge,
    capVisor,
    leftArm,
    rightArm
  );
  return { group, leftArm, rightArm, leftLeg, rightLeg };
}

export function createNurseNpc(): NpcRig {
  const group = new THREE.Group();
  const skinMat = new THREE.MeshStandardMaterial({ color: 0xe2bea2, roughness: 0.75 });
  const coatMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.72 });
  const crossMat = new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.5 });
  const hairMat = new THREE.MeshStandardMaterial({ color: 0x5c3422, roughness: 0.85 });
  const eyeMat = new THREE.MeshStandardMaterial({ color: 0x18181b, roughness: 0.2 });

  const leftLeg = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.62, 8), skinMat);
  leftLeg.position.set(-0.12, 0.31, 0);
  const rightLeg = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.62, 8), skinMat);
  rightLeg.position.set(0.12, 0.31, 0);

  const coat = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.31, 0.92, 12), coatMat);
  coat.position.y = 0.92;
  coat.castShadow = true;

  // Stethoscope around neck
  const steth = new THREE.Mesh(
    new THREE.TorusGeometry(0.18, 0.022, 6, 12),
    new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.4, metalness: 0.6 })
  );
  steth.rotation.x = Math.PI / 2.4;
  steth.position.set(0, 1.32, 0.05);

  const head = new THREE.Mesh(new THREE.SphereGeometry(0.2, 12, 10), skinMat);
  head.position.y = 1.56;
  const bun = new THREE.Mesh(new THREE.SphereGeometry(0.12, 8, 8), hairMat);
  bun.position.set(0, 1.62, -0.18);
  const nEyeL = new THREE.Mesh(new THREE.SphereGeometry(0.02, 6, 6), eyeMat);
  nEyeL.position.set(-0.065, 1.58, 0.18);
  const nEyeR = new THREE.Mesh(new THREE.SphereGeometry(0.02, 6, 6), eyeMat);
  nEyeR.position.set(0.065, 1.58, 0.18);

  const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.18, 0.14, 10), coatMat);
  cap.position.y = 1.76;
  const crossV = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.08, 0.02), crossMat);
  crossV.position.set(0, 1.76, 0.17);
  const crossH = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.03, 0.02), crossMat);
  crossH.position.set(0, 1.76, 0.17);

  const leftArm = new THREE.Group();
  leftArm.position.set(-0.3, 1.28, 0);
  const lA = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.065, 0.5, 8), coatMat);
  lA.position.y = -0.23;
  const lH = new THREE.Mesh(new THREE.SphereGeometry(0.06, 8, 8), skinMat);
  lH.position.y = -0.5;
  const clipboard = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.32, 0.03), new THREE.MeshStandardMaterial({ color: 0x78350f }));
  clipboard.position.set(0, -0.45, 0.12);
  leftArm.add(lA, lH, clipboard);

  const rightArm = new THREE.Group();
  rightArm.position.set(0.3, 1.28, 0);
  const rA = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.065, 0.5, 8), coatMat);
  rA.position.y = -0.23;
  const rH = new THREE.Mesh(new THREE.SphereGeometry(0.06, 8, 8), skinMat);
  rH.position.y = -0.5;
  rightArm.add(rA, rH);

  group.add(leftLeg, rightLeg, coat, steth, head, bun, nEyeL, nEyeR, cap, crossV, crossH, leftArm, rightArm);
  return { group, leftArm, rightArm, leftLeg, rightLeg };
}

export function createCatBarsik(): BarsikRig {
  const group = new THREE.Group();
  const furMat = new THREE.MeshStandardMaterial({ color: 0x828891, roughness: 0.84 });
  const darkFurMat = new THREE.MeshStandardMaterial({ color: 0x4b5159, roughness: 0.88 });
  const stripeMat = new THREE.MeshStandardMaterial({ color: 0x2f343a, roughness: 0.92 });
  const whiteMat = new THREE.MeshStandardMaterial({ color: 0xf4f6f8, roughness: 0.8 });
  const pinkMat = new THREE.MeshStandardMaterial({ color: 0xf48fb1, roughness: 0.6 });
  const collarMat = new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.46 });
  const bellMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, metalness: 0.9, roughness: 0.24 });
  const eyeMat = new THREE.MeshStandardMaterial({ color: 0x84cc16, emissive: 0x4d7c0f, emissiveIntensity: 0.55 });
  const pupilMat = new THREE.MeshStandardMaterial({ color: 0x09090b, roughness: 0.18 });

  // Rounded capsule-like spine torso + chest + haunches
  const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.145, 0.38, 8, 14), furMat);
  body.rotation.x = Math.PI / 2;
  body.position.set(0, 0.26, 0);
  body.castShadow = true;

  const belly = new THREE.Mesh(new THREE.SphereGeometry(0.135, 10, 8), whiteMat);
  belly.scale.set(0.82, 0.72, 1.55);
  belly.position.set(0, -0.05, 0.02);
  body.add(belly);

  const chestBib = new THREE.Mesh(new THREE.SphereGeometry(0.13, 10, 8), whiteMat);
  chestBib.position.set(0, 0.22, -0.03);
  body.add(chestBib);

  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.095, 0.12, 0.14, 10), furMat);
  neck.rotation.x = -Math.PI / 2 + 0.35;
  neck.position.set(0, 0.25, 0.08);
  body.add(neck);

  // Tabby dorsal & flank stripes
  [-0.14, -0.02, 0.1].forEach((sy) => {
    const stripe = new THREE.Mesh(new THREE.TorusGeometry(0.146, 0.016, 6, 14, Math.PI * 1.1), stripeMat);
    stripe.rotation.x = Math.PI / 2;
    stripe.rotation.z = -Math.PI * 0.55;
    stripe.position.set(0, sy, 0);
    body.add(stripe);
  });
  const spineStripe = new THREE.Mesh(new THREE.BoxGeometry(0.038, 0.38, 0.03), stripeMat);
  spineStripe.position.set(0, 0, -0.135);
  body.add(spineStripe);

  // Tapered feline legs with fluffy haunches & white mittens
  const legGeo = new THREE.CylinderGeometry(0.044, 0.032, 0.21, 10);
  const pawGeo = new THREE.SphereGeometry(0.044, 8, 8);
  const legCoords: [number, number, boolean][] = [
    [-0.105, 0.19, false],
    [0.105, 0.19, false],
    [-0.105, -0.19, true],
    [0.105, -0.19, true],
  ];
  const legs = legCoords.map(([lx, lz, isHind]) => {
    const leg = new THREE.Mesh(legGeo, furMat);
    leg.position.set(lx, 0.11, lz);
    leg.castShadow = true;
    if (isHind) {
      const thigh = new THREE.Mesh(new THREE.SphereGeometry(0.072, 8, 8), darkFurMat);
      thigh.scale.set(0.8, 1.15, 1.1);
      thigh.position.set(0, 0.06, -0.01);
      leg.add(thigh);
    }
    const paw = new THREE.Mesh(pawGeo, whiteMat);
    paw.scale.set(0.95, 0.72, 1.18);
    paw.position.set(0, -0.095, 0.025);
    leg.add(paw);
    group.add(leg);
    return leg;
  });

  // Articulated Feline Head with Cheek Puffs, Inner Pink Ears, Muzzle & Hissing Jaw
  const headGroup = new THREE.Group();
  headGroup.position.set(0, 0.42, 0.31);

  const head = new THREE.Mesh(new THREE.SphereGeometry(0.155, 14, 12), furMat);
  head.scale.set(1.06, 0.96, 1.0);
  head.castShadow = true;
  const foreheadStripe = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.025, 0.11), stripeMat);
  foreheadStripe.position.set(0, 0.135, 0.05);

  const cheekL = new THREE.Mesh(new THREE.SphereGeometry(0.068, 8, 8), whiteMat);
  cheekL.position.set(-0.072, -0.035, 0.105);
  const cheekR = new THREE.Mesh(new THREE.SphereGeometry(0.068, 8, 8), whiteMat);
  cheekR.position.set(0.072, -0.035, 0.105);
  const muzzle = new THREE.Mesh(new THREE.SphereGeometry(0.06, 8, 8), whiteMat);
  muzzle.scale.set(1.15, 0.8, 0.9);
  muzzle.position.set(0, -0.032, 0.132);

  const collar = new THREE.Mesh(new THREE.TorusGeometry(0.125, 0.024, 8, 16), collarMat);
  collar.rotation.x = Math.PI / 2;
  collar.position.set(0, -0.115, -0.03);
  const bell = new THREE.Mesh(new THREE.SphereGeometry(0.032, 8, 8), bellMat);
  bell.position.set(0, -0.135, 0.095);

  const earGeo = new THREE.ConeGeometry(0.058, 0.135, 4);
  const innerEarGeo = new THREE.ConeGeometry(0.032, 0.085, 4);
  const earL = new THREE.Mesh(earGeo, darkFurMat);
  earL.position.set(-0.098, 0.145, 0);
  earL.rotation.z = 0.22;
  earL.rotation.y = Math.PI / 4;
  const innerEarL = new THREE.Mesh(innerEarGeo, pinkMat);
  innerEarL.position.set(0, -0.01, 0.022);
  earL.add(innerEarL);

  const earR = new THREE.Mesh(earGeo, darkFurMat);
  earR.position.set(0.098, 0.145, 0);
  earR.rotation.z = -0.22;
  earR.rotation.y = Math.PI / 4;
  const innerEarR = new THREE.Mesh(innerEarGeo, pinkMat);
  innerEarR.position.set(0, -0.01, 0.022);
  earR.add(innerEarR);

  const nose = new THREE.Mesh(new THREE.ConeGeometry(0.022, 0.024, 3), pinkMat);
  nose.rotation.x = Math.PI;
  nose.position.set(0, -0.008, 0.172);

  const eyeL = new THREE.Mesh(new THREE.SphereGeometry(0.029, 8, 8), eyeMat);
  eyeL.scale.set(1.05, 0.9, 0.7);
  eyeL.position.set(-0.065, 0.036, 0.136);
  const eyeR = new THREE.Mesh(new THREE.SphereGeometry(0.029, 8, 8), eyeMat);
  eyeR.scale.set(1.05, 0.9, 0.7);
  eyeR.position.set(0.065, 0.036, 0.136);
  const pL = new THREE.Mesh(new THREE.BoxGeometry(0.01, 0.038, 0.015), pupilMat);
  pL.position.set(-0.065, 0.036, 0.156);
  const pR = new THREE.Mesh(new THREE.BoxGeometry(0.01, 0.038, 0.015), pupilMat);
  pR.position.set(0.065, 0.036, 0.156);

  [-1, 1].forEach((side) => {
    [-0.018, 0.008, 0.032].forEach((wy) => {
      const w = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.005, 0.005), whiteMat);
      w.position.set(side * 0.095, -0.026 + wy * 0.65, 0.145);
      w.rotation.z = side * (wy * 3.5);
      headGroup.add(w);
    });
  });

  const jaw = new THREE.Group();
  jaw.position.set(0, -0.058, 0.09);
  const jawMesh = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.03, 0.085), whiteMat);
  jawMesh.position.set(0, -0.012, 0.03);
  const tongue = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.01, 0.05), pinkMat);
  tongue.position.set(0, 0.004, 0.038);
  const fangMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.2 });
  const fangL = new THREE.Mesh(new THREE.ConeGeometry(0.009, 0.028, 4), fangMat);
  fangL.position.set(-0.028, 0.012, 0.062);
  const fangR = new THREE.Mesh(new THREE.ConeGeometry(0.009, 0.028, 4), fangMat);
  fangR.position.set(0.028, 0.012, 0.062);
  jaw.add(jawMesh, tongue, fangL, fangR);

  headGroup.add(head, foreheadStripe, cheekL, cheekR, muzzle, collar, bell, earL, earR, nose, eyeL, eyeR, pL, pR, jaw);

  // Curved Multi-Segment Striped Tail
  const tail = new THREE.Group();
  tail.position.set(0, 0.34, -0.27);
  const tailSeg1 = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.04, 0.24, 8), furMat);
  tailSeg1.position.set(0, 0.1, -0.07);
  tailSeg1.rotation.x = -0.62;
  const tailBand = new THREE.Mesh(new THREE.CylinderGeometry(0.033, 0.033, 0.05, 8), stripeMat);
  tailBand.position.set(0, 0.16, -0.11);
  tailBand.rotation.x = -0.62;
  const tailSeg2 = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.032, 0.22, 8), furMat);
  tailSeg2.position.set(0, 0.26, -0.16);
  tailSeg2.rotation.x = -0.15;
  const tailTip = new THREE.Mesh(new THREE.SphereGeometry(0.03, 8, 8), whiteMat);
  tailTip.position.set(0, 0.37, -0.175);
  tail.add(tailSeg1, tailBand, tailSeg2, tailTip);

  group.add(body, headGroup, tail);
  return { group, body, headGroup, earL, earR, jaw, legs, tail };
}

export function createBirchTree(textures: ProceduralTextures, scale = 1): THREE.Group {
  const group = new THREE.Group();
  const trunkMat = new THREE.MeshStandardMaterial({
    map: textures.birchBark,
    roughness: 0.85,
  });
  const leafMat = new THREE.MeshStandardMaterial({
    color: 0x4f6838,
    roughness: 0.9,
  });

  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.18 * scale, 0.26 * scale, 4.5 * scale, 8), trunkMat);
  trunk.position.y = 2.25 * scale;
  trunk.castShadow = true;

  const crown1 = new THREE.Mesh(new THREE.DodecahedronGeometry(1.45 * scale, 1), leafMat);
  crown1.position.set(0, 4.7 * scale, 0);
  crown1.castShadow = true;

  const crown2 = new THREE.Mesh(new THREE.DodecahedronGeometry(1.1 * scale, 1), leafMat);
  crown2.position.set(0.45 * scale, 5.6 * scale, -0.3 * scale);
  crown2.castShadow = true;

  group.add(trunk, crown1, crown2);
  return group;
}

export function createBikeWheelPickup(): THREE.Group {
  const group = new THREE.Group();
  const tireMat = new THREE.MeshStandardMaterial({ color: 0x18181b, roughness: 0.85 });
  const rimMat = new THREE.MeshStandardMaterial({ color: 0xd4d4d8, roughness: 0.25, metalness: 0.85 });
  const tire = new THREE.Mesh(new THREE.TorusGeometry(0.38, 0.06, 8, 18), tireMat);
  tire.position.y = 0.44;
  const rim = new THREE.Mesh(new THREE.TorusGeometry(0.31, 0.025, 6, 18), rimMat);
  rim.position.y = 0.44;
  group.add(tire, rim);
  return group;
}

// Detailed Lada Granta Sedan WITHOUT Side Mirrors (double-sided glass, spinning wheels, grille badge, fog lights, antenna)
export function createLadaGrantaNoMirrors(): {
  group: THREE.Group;
  bodyGroup: THREE.Group;
  headlightL: THREE.SpotLight;
  headlightR: THREE.SpotLight;
  wheels: THREE.Group[];
  steerPivots: THREE.Group[];
} {
  const group = new THREE.Group();

  const paintMat = new THREE.MeshStandardMaterial({
    color: 0x8b959e,
    roughness: 0.25,
    metalness: 0.72,
  });
  const glassMat = makeRealisticGlassMat(0x94a3b8, 0.44);
  const plasticMat = new THREE.MeshStandardMaterial({ color: 0x18181b, roughness: 0.76 });
  const interiorMat = new THREE.MeshStandardMaterial({ color: 0x26262a, roughness: 0.88 });
  const tireMat = new THREE.MeshStandardMaterial({ color: 0x141416, roughness: 0.9 });
  const hubMat = new THREE.MeshStandardMaterial({ color: 0xd4d4d8, roughness: 0.26, metalness: 0.88 });
  const caliperMat = new THREE.MeshStandardMaterial({ color: 0xb91c1c, roughness: 0.35, metalness: 0.65 });
  const headGlow = new THREE.MeshStandardMaterial({
    color: 0xfffbeb,
    emissive: 0xfef08a,
    emissiveIntensity: 1.15,
  });
  const amberMat = new THREE.MeshStandardMaterial({ color: 0xf59e0b, emissive: 0xd97706, emissiveIntensity: 0.55 });
  const tailGlow = new THREE.MeshStandardMaterial({
    color: 0xef4444,
    emissive: 0xdc2626,
    emissiveIntensity: 0.95,
  });
  const reverseMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, emissive: 0xe2e8f0, emissiveIntensity: 0.35 });

  // Lower chassis tub + rockers + sloped hood & rear trunk deck
  const chassis = new THREE.Mesh(new THREE.BoxGeometry(1.88, 0.58, 4.28), paintMat);
  chassis.position.set(0, 0.56, 0);
  chassis.castShadow = true;

  const sideSkirtL = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.14, 2.3), plasticMat);
  sideSkirtL.position.set(-0.94, 0.34, 0);
  const sideSkirtR = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.14, 2.3), plasticMat);
  sideSkirtR.position.set(0.94, 0.34, 0);

  const hood = new THREE.Mesh(new THREE.BoxGeometry(1.76, 0.16, 1.32), paintMat);
  hood.position.set(0, 0.89, 1.42);
  hood.rotation.x = 0.085;
  hood.castShadow = true;

  const trunkDeck = new THREE.Mesh(new THREE.BoxGeometry(1.74, 0.2, 0.92), paintMat);
  trunkDeck.position.set(0, 0.9, -1.68);
  trunkDeck.rotation.x = -0.05;
  trunkDeck.castShadow = true;

  const spoilerLip = new THREE.Mesh(new THREE.BoxGeometry(1.64, 0.06, 0.14), paintMat);
  spoilerLip.position.set(0, 1.02, -2.08);

  // Sculpted Front/Rear Bumpers, Fog Lights, Radiator Grille & Lada Boat Badge
  const frontBumper = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.26, 0.26), paintMat);
  frontBumper.position.set(0, 0.42, 2.15);
  const lowerIntake = new THREE.Mesh(new THREE.BoxGeometry(1.16, 0.14, 0.08), plasticMat);
  lowerIntake.position.set(0, 0.37, 2.26);
  const grille = new THREE.Mesh(new THREE.BoxGeometry(0.98, 0.21, 0.08), plasticMat);
  grille.position.set(0, 0.68, 2.17);
  const chromeBarTop = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.032, 0.09), hubMat);
  chromeBarTop.position.set(0, 0.74, 2.18);
  const ladaBadge = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.03, 12), hubMat);
  ladaBadge.rotation.x = Math.PI / 2;
  ladaBadge.position.set(0, 0.68, 2.21);

  [-0.74, 0.74].forEach((fx) => {
    const fogHousing = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.06, 10), plasticMat);
    fogHousing.rotation.x = Math.PI / 2;
    fogHousing.position.set(fx, 0.4, 2.26);
    const fogLens = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.07, 10), headGlow);
    fogLens.rotation.x = Math.PI / 2;
    fogLens.position.set(fx, 0.4, 2.26);
    group.add(fogHousing, fogLens);
  });

  const rearBumper = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.28, 0.24), paintMat);
  rearBumper.position.set(0, 0.43, -2.14);

  // Visible Cabin Interior: Seats, Headrests, Dashboard & Steering Wheel
  const dash = new THREE.Mesh(new THREE.BoxGeometry(1.56, 0.24, 0.42), plasticMat);
  dash.position.set(0, 0.94, 0.62);
  const seatL = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.62, 0.48), interiorMat);
  seatL.position.set(-0.42, 0.92, -0.02);
  const seatR = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.62, 0.48), interiorMat);
  seatR.position.set(0.42, 0.92, -0.02);
  const headRestL = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.16, 0.12), interiorMat);
  headRestL.position.set(-0.42, 1.3, -0.14);
  const headRestR = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.16, 0.12), interiorMat);
  headRestR.position.set(0.42, 1.3, -0.14);
  const rearBench = new THREE.Mesh(new THREE.BoxGeometry(1.48, 0.56, 0.48), interiorMat);
  rearBench.position.set(0, 0.9, -0.82);

  const steeringWheel = new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.024, 6, 12), plasticMat);
  steeringWheel.position.set(-0.42, 1.06, 0.45);
  steeringWheel.rotation.x = -0.5;

  // Roof + Roof Antenna + A/B/C Pillars + Solid Box Glass (visible from both sides!)
  const roof = new THREE.Mesh(new THREE.BoxGeometry(1.62, 0.09, 1.72), paintMat);
  roof.position.set(0, 1.54, -0.22);
  roof.castShadow = true;

  const antenna = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.012, 0.34, 6), plasticMat);
  antenna.position.set(0, 1.72, -0.92);
  antenna.rotation.x = -0.35;

  [-0.78, 0.78].forEach((px) => {
    const aPillar = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.58, 0.1), paintMat);
    aPillar.position.set(px, 1.26, 0.82);
    aPillar.rotation.x = -0.52;
    const bPillar = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.56, 0.12), plasticMat);
    bPillar.position.set(px + (px > 0 ? 0.03 : -0.03), 1.24, -0.18);
    const cPillar = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.58, 0.18), paintMat);
    cPillar.position.set(px, 1.26, -1.16);
    cPillar.rotation.x = 0.55;
    group.add(aPillar, bPillar, cPillar);
  });

  const windshield = new THREE.Mesh(new THREE.BoxGeometry(1.52, 0.54, 0.04), glassMat);
  windshield.position.set(0, 1.26, 0.84);
  windshield.rotation.x = -0.52;
  const rearWindow = new THREE.Mesh(new THREE.BoxGeometry(1.48, 0.5, 0.04), glassMat);
  rearWindow.position.set(0, 1.26, -1.18);
  rearWindow.rotation.x = 0.55;
  const sideGlassL = new THREE.Mesh(new THREE.BoxGeometry(0.035, 0.45, 1.74), glassMat);
  sideGlassL.position.set(-0.81, 1.26, -0.18);
  const sideGlassR = new THREE.Mesh(new THREE.BoxGeometry(0.035, 0.45, 1.74), glassMat);
  sideGlassR.position.set(0.81, 1.26, -0.18);

  [-0.36, 0.32].forEach((wx) => {
    const wiper = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.02, 0.025), plasticMat);
    wiper.position.set(wx, 1.0, 0.99);
    wiper.rotation.z = 0.14;
    group.add(wiper);
  });

  // Missing Mirror Mounts (bare black triangles where side mirrors were ripped off — strictly NO mirrors!)
  const stubL = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.11, 0.12), plasticMat);
  stubL.position.set(-0.85, 1.03, 0.65);
  const stubR = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.11, 0.12), plasticMat);
  stubR.position.set(0.85, 1.03, 0.65);

  const handleGeo = new THREE.BoxGeometry(0.04, 0.05, 0.16);
  [-0.95, 0.95].forEach((hx) => {
    const hF = new THREE.Mesh(handleGeo, plasticMat);
    hF.position.set(hx, 0.82, 0.2);
    const hR = new THREE.Mesh(handleGeo, plasticMat);
    hR.position.set(hx, 0.82, -0.75);
    const bSeam = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.54, 0.02), plasticMat);
    bSeam.position.set(hx, 0.6, -0.18);
    const molding = new THREE.Mesh(new THREE.BoxGeometry(0.025, 0.045, 2.25), plasticMat);
    molding.position.set(hx, 0.62, -0.15);
    group.add(hF, hR, bSeam, molding);
  });

  const plateMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.35 });
  const frontPlate = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.13, 0.04), plateMat);
  frontPlate.position.set(0, 0.45, 2.28);
  const rearPlate = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.13, 0.04), plateMat);
  rearPlate.position.set(0, 0.62, -2.22);

  const exhaust = new THREE.Mesh(
    new THREE.CylinderGeometry(0.04, 0.042, 0.28, 8),
    new THREE.MeshStandardMaterial({ color: 0x71717a, metalness: 0.85, roughness: 0.3 })
  );
  exhaust.rotation.x = Math.PI / 2;
  exhaust.position.set(-0.55, 0.28, -2.24);

  [-0.68, 0.68].forEach((lx) => {
    const hl = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.17, 0.08), headGlow);
    hl.position.set(lx, 0.7, 2.18);
    const blink = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.1, 0.08), amberMat);
    blink.position.set(lx + (lx > 0 ? 0.2 : -0.2), 0.7, 2.16);
    const tl = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.18, 0.08), tailGlow);
    tl.position.set(lx, 0.76, -2.18);
    const rev = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.07, 0.09), reverseMat);
    rev.position.set(lx + (lx > 0 ? -0.1 : 0.1), 0.72, -2.18);
    group.add(hl, blink, tl, rev);
  });

  // 4 Rotating Multi-Spoke Wheels with Front Steering Pivots + Static Wheel Arch Flares + Brake Calipers
  const wheels: THREE.Group[] = [];
  const steerPivots: THREE.Group[] = [];
  const wheelCoords: [number, number, boolean][] = [
    [-0.9, 1.35, true],
    [0.9, 1.35, true],
    [-0.9, -1.35, false],
    [0.9, -1.35, false],
  ];
  wheelCoords.forEach(([wx, wz, isFront]) => {
    const arch = new THREE.Mesh(
      new THREE.TorusGeometry(0.41, 0.055, 6, 14, Math.PI),
      plasticMat
    );
    arch.rotation.y = Math.PI / 2;
    arch.position.set(wx > 0 ? 0.93 : -0.93, 0.36, wz);
    group.add(arch);

    const caliper = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.12, 0.1), caliperMat);
    caliper.position.set(wx > 0 ? wx + 0.04 : wx - 0.04, 0.34, wz + 0.09);
    group.add(caliper);

    const steerPivot = new THREE.Group();
    steerPivot.position.set(wx, 0.34, wz);
    const wGrp = new THREE.Group();
    const tire = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.34, 0.24, 18), tireMat);
    tire.rotation.z = Math.PI / 2;
    tire.castShadow = true;
    const rimRing = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.25, 14), hubMat);
    rimRing.rotation.z = Math.PI / 2;
    wGrp.add(tire, rimRing);
    for (let s = 0; s < 5; s++) {
      const spoke = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.035, 0.05), plasticMat);
      spoke.rotation.x = (s * Math.PI) / 5;
      wGrp.add(spoke);
    }
    steerPivot.add(wGrp);
    wheels.push(wGrp);
    if (isFront) steerPivots.push(steerPivot);
    group.add(steerPivot);
  });

  const headlightL = new THREE.SpotLight(0xfffbeb, 0, 26, Math.PI / 5, 0.4, 1.2);
  headlightL.position.set(-0.68, 0.75, 2.25);
  const targetL = new THREE.Object3D();
  targetL.position.set(-0.68, 0.2, 12);
  group.add(targetL);
  headlightL.target = targetL;

  const headlightR = new THREE.SpotLight(0xfffbeb, 0, 26, Math.PI / 5, 0.4, 1.2);
  headlightR.position.set(0.68, 0.75, 2.25);
  const targetR = new THREE.Object3D();
  targetR.position.set(0.68, 0.2, 12);
  group.add(targetR);
  headlightR.target = targetR;

  group.add(
    chassis,
    sideSkirtL,
    sideSkirtR,
    hood,
    trunkDeck,
    spoilerLip,
    frontBumper,
    lowerIntake,
    grille,
    chromeBarTop,
    ladaBadge,
    rearBumper,
    dash,
    seatL,
    seatR,
    headRestL,
    headRestR,
    rearBench,
    steeringWheel,
    roof,
    antenna,
    windshield,
    rearWindow,
    sideGlassL,
    sideGlassR,
    stubL,
    stubR,
    frontPlate,
    rearPlate,
    exhaust,
    headlightL,
    headlightR
  );
  const bodyGroup = new THREE.Group();
  const wheelAncestors = new Set(wheels.map((w) => w.parent));
  const staticObjs = group.children.filter(
    (c) => !wheelAncestors.has(c) && c !== headlightL && c !== headlightR && c !== targetL && c !== targetR
  );
  staticObjs.forEach((c) => bodyGroup.add(c));
  group.add(bodyGroup);
  return { group, bodyGroup, headlightL, headlightR, wheels, steerPivots };
}

// Classic Gloss-Black VAZ-2107 («Семёрка») Parked at Protagonist's Home
export function createLada2107Black(): {
  group: THREE.Group;
  bodyGroup: THREE.Group;
  headlightL: THREE.SpotLight;
  headlightR: THREE.SpotLight;
  wheels: THREE.Group[];
  steerPivots: THREE.Group[];
} {
  const group = new THREE.Group();

  const blackPaint = new THREE.MeshStandardMaterial({
    color: 0x101216,
    roughness: 0.22,
    metalness: 0.65,
  });
  const chromeMat = new THREE.MeshStandardMaterial({ color: 0xe4e4e7, roughness: 0.16, metalness: 0.95 });
  const rubberMat = new THREE.MeshStandardMaterial({ color: 0x18181b, roughness: 0.85 });
  const glassMat = makeRealisticGlassMat(0x94a3b8, 0.42);
  const interiorMat = new THREE.MeshStandardMaterial({ color: 0x3b2820, roughness: 0.88 });
  const tireMat = new THREE.MeshStandardMaterial({ color: 0x111113, roughness: 0.92 });
  const rimSteelMat = new THREE.MeshStandardMaterial({ color: 0x71717a, roughness: 0.45, metalness: 0.72 });
  const headGlow = new THREE.MeshStandardMaterial({
    color: 0xfffbeb,
    emissive: 0xfef08a,
    emissiveIntensity: 1.05,
  });
  const amberMat = new THREE.MeshStandardMaterial({ color: 0xf59e0b, emissive: 0xd97706, emissiveIntensity: 0.5 });
  const tailGlow = new THREE.MeshStandardMaterial({
    color: 0xdc2626,
    emissive: 0xb91c1c,
    emissiveIntensity: 0.9,
  });
  const plateMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.35 });

  // Classic boxy 3-box VAZ-2107 silhouette
  const chassis = new THREE.Mesh(new THREE.BoxGeometry(1.78, 0.56, 4.18), blackPaint);
  chassis.position.set(0, 0.56, 0);
  chassis.castShadow = true;

  const hood = new THREE.Mesh(new THREE.BoxGeometry(1.72, 0.12, 1.32), blackPaint);
  hood.position.set(0, 0.88, 1.38);
  hood.rotation.x = 0.03;
  hood.castShadow = true;

  // Signature raised center hood bulge feeding into tall 2107 chrome grille
  const hoodBulge = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.06, 1.24), blackPaint);
  hoodBulge.position.set(0, 0.95, 1.4);

  const trunkDeck = new THREE.Mesh(new THREE.BoxGeometry(1.72, 0.14, 0.98), blackPaint);
  trunkDeck.position.set(0, 0.89, -1.62);
  trunkDeck.castShadow = true;

  // Tall iconic VAZ-2107 chrome radiator grille + Lada emblem
  const grilleFrame = new THREE.Mesh(new THREE.BoxGeometry(0.78, 0.36, 0.1), chromeMat);
  grilleFrame.position.set(0, 0.71, 2.09);
  const grilleCore = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.3, 0.11), rubberMat);
  grilleCore.position.set(0, 0.71, 2.095);
  for (let gx = -0.26; gx <= 0.27; gx += 0.065) {
    const rib = new THREE.Mesh(new THREE.BoxGeometry(0.018, 0.29, 0.12), chromeMat);
    rib.position.set(gx, 0.71, 2.1);
    group.add(rib);
  }
  const badge2107 = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.09, 0.13), chromeMat);
  badge2107.position.set(0, 0.71, 2.1);

  // Chrome & rubber impact bumpers
  const frontBumper = new THREE.Mesh(new THREE.BoxGeometry(1.86, 0.16, 0.22), chromeMat);
  frontBumper.position.set(0, 0.4, 2.14);
  const frontRub = new THREE.Mesh(new THREE.BoxGeometry(1.88, 0.07, 0.24), rubberMat);
  frontRub.position.set(0, 0.4, 2.15);

  const rearBumper = new THREE.Mesh(new THREE.BoxGeometry(1.86, 0.16, 0.22), chromeMat);
  rearBumper.position.set(0, 0.41, -2.14);
  const rearRub = new THREE.Mesh(new THREE.BoxGeometry(1.88, 0.07, 0.24), rubberMat);
  rearRub.position.set(0, 0.41, -2.15);

  // Cabin interior: brown vinyl seats, boxy dash, 2-spoke steering wheel
  const dash = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.22, 0.38), rubberMat);
  dash.position.set(0, 0.94, 0.56);
  const seatL = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.62, 0.46), interiorMat);
  seatL.position.set(-0.4, 0.92, -0.02);
  const seatR = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.62, 0.46), interiorMat);
  seatR.position.set(0.4, 0.92, -0.02);
  const rearBench = new THREE.Mesh(new THREE.BoxGeometry(1.44, 0.56, 0.46), interiorMat);
  rearBench.position.set(0, 0.9, -0.82);
  const steeringWheel = new THREE.Mesh(new THREE.TorusGeometry(0.17, 0.022, 6, 14), rubberMat);
  steeringWheel.position.set(-0.4, 1.07, 0.42);
  steeringWheel.rotation.x = -0.48;

  // Boxy Roof + Rain Drip Chrome Rails + A/B/C Pillars + Solid Glass
  const roof = new THREE.Mesh(new THREE.BoxGeometry(1.56, 0.08, 1.72), blackPaint);
  roof.position.set(0, 1.5, -0.18);
  roof.castShadow = true;

  [-0.78, 0.78].forEach((px) => {
    const dripRail = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.03, 1.76), chromeMat);
    dripRail.position.set(px, 1.48, -0.18);
    const aPillar = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.56, 0.08), blackPaint);
    aPillar.position.set(px * 0.96, 1.24, 0.74);
    aPillar.rotation.x = -0.34;
    const bPillar = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.54, 0.1), blackPaint);
    bPillar.position.set(px * 0.98, 1.23, -0.16);
    const cPillar = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.56, 0.16), blackPaint);
    cPillar.position.set(px * 0.96, 1.24, -1.06);
    cPillar.rotation.x = 0.34;
    // Classic 2107 side mirrors!
    const mirArm = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.035, 0.04), rubberMat);
    mirArm.position.set(px + (px > 0 ? 0.06 : -0.06), 1.0, 0.58);
    const mirCap = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.1, 0.07), rubberMat);
    mirCap.position.set(px + (px > 0 ? 0.13 : -0.13), 1.02, 0.57);
    // Chrome handles & side trim
    const hF = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.04, 0.15), chromeMat);
    hF.position.set(px > 0 ? 0.9 : -0.9, 0.8, 0.14);
    const hR = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.04, 0.15), chromeMat);
    hR.position.set(px > 0 ? 0.9 : -0.9, 0.8, -0.68);
    const trim = new THREE.Mesh(new THREE.BoxGeometry(0.025, 0.035, 3.7), chromeMat);
    trim.position.set(px > 0 ? 0.9 : -0.9, 0.64, -0.02);
    group.add(dripRail, aPillar, bPillar, cPillar, mirArm, mirCap, hF, hR, trim);
  });

  const windshield = new THREE.Mesh(new THREE.BoxGeometry(1.48, 0.52, 0.04), glassMat);
  windshield.position.set(0, 1.24, 0.76);
  windshield.rotation.x = -0.34;
  const rearWindow = new THREE.Mesh(new THREE.BoxGeometry(1.46, 0.5, 0.04), glassMat);
  rearWindow.position.set(0, 1.24, -1.08);
  rearWindow.rotation.x = 0.34;
  const sideGlassL = new THREE.Mesh(new THREE.BoxGeometry(0.035, 0.46, 1.72), glassMat);
  sideGlassL.position.set(-0.77, 1.24, -0.16);
  const sideGlassR = new THREE.Mesh(new THREE.BoxGeometry(0.035, 0.46, 1.72), glassMat);
  sideGlassR.position.set(0.77, 1.24, -0.16);

  // Big rectangular VAZ-2107 headlights & amber wrap-around corners + rectangular taillights
  [-0.6, 0.6].forEach((lx) => {
    const hl = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.22, 0.08), headGlow);
    hl.position.set(lx, 0.7, 2.09);
    const blink = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.21, 0.09), amberMat);
    blink.position.set(lx + (lx > 0 ? 0.22 : -0.22), 0.7, 2.08);
    const tl = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.19, 0.08), tailGlow);
    tl.position.set(lx, 0.68, -2.09);
    const tlAmber = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.09, 0.09), amberMat);
    tlAmber.position.set(lx + (lx > 0 ? 0.14 : -0.14), 0.73, -2.09);
    group.add(hl, blink, tl, tlAmber);
  });

  const frontPlate = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.12, 0.04), plateMat);
  frontPlate.position.set(0, 0.4, 2.27);
  const rearPlate = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.12, 0.04), plateMat);
  rearPlate.position.set(0, 0.66, -2.11);

  const exhaust = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.038, 0.28, 8), chromeMat);
  exhaust.rotation.x = Math.PI / 2;
  exhaust.position.set(-0.54, 0.27, -2.2);

  // 4 Classic Stamped Steel Wheels with Chrome Center Hubcaps + Front Steering Pivots
  const wheels: THREE.Group[] = [];
  const steerPivots: THREE.Group[] = [];
  const wheelCoords: [number, number, boolean][] = [
    [-0.86, 1.3, true],
    [0.86, 1.3, true],
    [-0.86, -1.3, false],
    [0.86, -1.3, false],
  ];
  wheelCoords.forEach(([wx, wz, isFront]) => {
    const steerPivot = new THREE.Group();
    steerPivot.position.set(wx, 0.32, wz);
    const wGrp = new THREE.Group();
    const tire = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.21, 18), tireMat);
    tire.rotation.z = Math.PI / 2;
    tire.castShadow = true;
    const dish = new THREE.Mesh(new THREE.CylinderGeometry(0.21, 0.21, 0.22, 14), rimSteelMat);
    dish.rotation.z = Math.PI / 2;
    const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.24, 12), chromeMat);
    cap.rotation.z = Math.PI / 2;
    wGrp.add(tire, dish, cap);
    steerPivot.add(wGrp);
    wheels.push(wGrp);
    if (isFront) steerPivots.push(steerPivot);
    group.add(steerPivot);
  });

  const headlightL = new THREE.SpotLight(0xfffbeb, 0, 26, Math.PI / 5, 0.4, 1.2);
  headlightL.position.set(-0.6, 0.72, 2.2);
  const targetL = new THREE.Object3D();
  targetL.position.set(-0.6, 0.2, 12);
  group.add(targetL);
  headlightL.target = targetL;

  const headlightR = new THREE.SpotLight(0xfffbeb, 0, 26, Math.PI / 5, 0.4, 1.2);
  headlightR.position.set(0.6, 0.72, 2.2);
  const targetR = new THREE.Object3D();
  targetR.position.set(0.6, 0.2, 12);
  group.add(targetR);
  headlightR.target = targetR;

  group.add(
    chassis,
    hood,
    hoodBulge,
    trunkDeck,
    grilleFrame,
    grilleCore,
    badge2107,
    frontBumper,
    frontRub,
    rearBumper,
    rearRub,
    dash,
    seatL,
    seatR,
    rearBench,
    steeringWheel,
    roof,
    windshield,
    rearWindow,
    sideGlassL,
    sideGlassR,
    frontPlate,
    rearPlate,
    exhaust,
    headlightL,
    headlightR
  );
  const bodyGroup = new THREE.Group();
  const wheelAncestors = new Set(wheels.map((w) => w.parent));
  const staticObjs = group.children.filter(
    (c) => !wheelAncestors.has(c) && c !== headlightL && c !== headlightR && c !== targetL && c !== targetR
  );
  staticObjs.forEach((c) => bodyGroup.add(c));
  group.add(bodyGroup);
  return { group, bodyGroup, headlightL, headlightR, wheels, steerPivots };
}

// Police Hideout Bunker Shed (Укрытие от полиции с открывающимися воротами и интерьером)
export function createHideoutShed(textures: ProceduralTextures): {
  group: THREE.Group;
  roofGroup: THREE.Group;
  gatePivotL: THREE.Group;
  gatePivotR: THREE.Group;
} {
  const group = new THREE.Group();
  const tinMat = new THREE.MeshStandardMaterial({
    map: textures.garageDoor,
    roughness: 0.62,
    metalness: 0.55,
  });
  const woodMat = new THREE.MeshStandardMaterial({
    map: textures.woodPlank,
    roughness: 0.9,
  });
  const concreteMat = new THREE.MeshStandardMaterial({ color: 0x4b5563, roughness: 0.94 });
  const steelMat = new THREE.MeshStandardMaterial({ color: 0x27272a, roughness: 0.4, metalness: 0.8 });
  const lanternMat = new THREE.MeshStandardMaterial({
    color: 0xfde68a,
    emissive: 0xf59e0b,
    emissiveIntensity: 1.0,
  });

  // Walkable concrete floor slab (4.8m x 4.4m)
  const floor = new THREE.Mesh(new THREE.BoxGeometry(4.8, 0.16, 4.4), concreteMat);
  floor.position.set(0, 0.08, 0);
  floor.receiveShadow = true;

  // Back + Left + Right + Front Gate Jamb Walls
  const back = new THREE.Mesh(new THREE.BoxGeometry(4.8, 3.0, 0.24), tinMat);
  back.position.set(0, 1.5, -2.08);
  back.castShadow = true;

  const sideL = new THREE.Mesh(new THREE.BoxGeometry(0.24, 3.0, 4.4), woodMat);
  sideL.position.set(-2.28, 1.5, 0);
  sideL.castShadow = true;
  const sideR = new THREE.Mesh(new THREE.BoxGeometry(0.24, 3.0, 4.4), woodMat);
  sideR.position.set(2.28, 1.5, 0);
  sideR.castShadow = true;

  const frontPillarL = new THREE.Mesh(new THREE.BoxGeometry(0.65, 3.0, 0.24), tinMat);
  frontPillarL.position.set(-1.95, 1.5, 2.08);
  const frontPillarR = new THREE.Mesh(new THREE.BoxGeometry(0.65, 3.0, 0.24), tinMat);
  frontPillarR.position.set(1.95, 1.5, 2.08);
  const lintel = new THREE.Mesh(new THREE.BoxGeometry(4.8, 0.55, 0.26), tinMat);
  lintel.position.set(0, 2.75, 2.08);

  // Hinged Double Steel Gates at z = 2.08 (opening = 3.2m wide: x = -1.6..+1.6)
  const gatePivotL = new THREE.Group();
  gatePivotL.position.set(-1.6, 0.16, 2.08);
  const gateLeafL = new THREE.Mesh(new THREE.BoxGeometry(1.58, 2.32, 0.12), tinMat);
  gateLeafL.position.set(0.79, 1.16, 0);
  gateLeafL.castShadow = true;
  const latchL = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.08, 0.18), steelMat);
  latchL.position.set(1.44, 1.1, 0);
  gatePivotL.add(gateLeafL, latchL);

  const gatePivotR = new THREE.Group();
  gatePivotR.position.set(1.6, 0.16, 2.08);
  const gateLeafR = new THREE.Mesh(new THREE.BoxGeometry(1.58, 2.32, 0.12), tinMat);
  gateLeafR.position.set(-0.79, 1.16, 0);
  gateLeafR.castShadow = true;
  const latchR = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.08, 0.18), steelMat);
  latchR.position.set(-1.44, 1.1, 0);
  gatePivotR.add(gateLeafR, latchR);

  // Full Hideout Interior: Cot, Table with Police Scanner Radio & Lamp, Supply Crates, Wall Map
  const cotFrame = new THREE.Mesh(new THREE.BoxGeometry(1.05, 0.42, 2.0), steelMat);
  cotFrame.position.set(-1.45, 0.37, -0.75);
  const cotMattress = new THREE.Mesh(
    new THREE.BoxGeometry(0.95, 0.16, 1.88),
    new THREE.MeshStandardMaterial({ color: 0x365314, roughness: 0.9 })
  );
  cotMattress.position.set(-1.45, 0.64, -0.75);
  const cotPillow = new THREE.Mesh(
    new THREE.BoxGeometry(0.65, 0.12, 0.36),
    new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.88 })
  );
  cotPillow.position.set(-1.45, 0.76, -1.45);

  const table = new THREE.Mesh(new THREE.BoxGeometry(1.35, 0.78, 0.78), woodMat);
  table.position.set(1.15, 0.55, -1.35);
  table.castShadow = true;

  const radioBody = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.24, 0.26), steelMat);
  radioBody.position.set(1.05, 1.06, -1.35);
  const radioDial = new THREE.Mesh(
    new THREE.BoxGeometry(0.24, 0.08, 0.03),
    new THREE.MeshStandardMaterial({ color: 0x22c55e, emissive: 0x16a34a, emissiveIntensity: 1.2 })
  );
  radioDial.position.set(1.05, 1.08, -1.21);
  const radioAntenna = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.012, 0.48, 6), steelMat);
  radioAntenna.position.set(1.22, 1.38, -1.38);

  const crate1 = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.6, 0.65), woodMat);
  crate1.position.set(1.65, 0.46, 0.9);
  crate1.rotation.y = 0.25;
  const crate2 = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.44, 0.48), woodMat);
  crate2.position.set(1.65, 0.98, 0.9);
  crate2.rotation.y = -0.18;

  // Comfortable Wooden Armchair inside Hideout for the rescued Fox!
  const chairMat = new THREE.MeshStandardMaterial({ color: 0x7c2d12, roughness: 0.78 });
  const cushionMat = new THREE.MeshStandardMaterial({ color: 0x991b1b, roughness: 0.85 });
  const chairGroup = new THREE.Group();
  chairGroup.position.set(0.38, 0.16, -0.35);
  chairGroup.rotation.y = 0.22;
  const cSeat = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.12, 0.64), cushionMat);
  cSeat.position.set(0, 0.44, 0);
  const cBack = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.66, 0.11), cushionMat);
  cBack.position.set(0, 0.76, -0.27);
  cBack.rotation.x = -0.12;
  [-0.31, 0.31].forEach((cx) => {
    const cArm = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.26, 0.6), chairMat);
    cArm.position.set(cx, 0.56, -0.02);
    [-0.25, 0.25].forEach((cz) => {
      const cLeg = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.44, 0.08), chairMat);
      cLeg.position.set(cx * 0.9, 0.22, cz);
      chairGroup.add(cLeg);
    });
    chairGroup.add(cArm);
  });
  chairGroup.add(cSeat, cBack);
  group.add(chairGroup);

  const wallMap = new THREE.Mesh(
    new THREE.BoxGeometry(1.4, 0.95, 0.03),
    new THREE.MeshStandardMaterial({ color: 0xfef3c7, roughness: 0.85 })
  );
  wallMap.position.set(0, 1.78, -1.94);

  const interiorLight = new THREE.PointLight(0xffb347, 7, 10, 1.4);
  interiorLight.position.set(0, 2.35, 0);

  // Removable Roof Group (hides cleanly when player walks inside the Hideout!)
  const roofGroup = new THREE.Group();
  const roof = new THREE.Mesh(new THREE.BoxGeometry(5.2, 0.2, 4.9), tinMat);
  roof.position.set(0, 3.1, 0);
  roof.rotation.x = 0.07;
  roof.castShadow = true;
  const ceilingBulb = new THREE.Mesh(new THREE.SphereGeometry(0.11, 8, 8), lanternMat);
  ceilingBulb.position.set(0, 2.8, 0);
  roofGroup.add(roof, ceilingBulb);

  const lantern = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.32, 0.28), lanternMat);
  lantern.position.set(0, 2.85, 2.24);

  group.add(
    floor,
    back,
    sideL,
    sideR,
    frontPillarL,
    frontPillarR,
    lintel,
    gatePivotL,
    gatePivotR,
    cotFrame,
    cotMattress,
    cotPillow,
    table,
    radioBody,
    radioDial,
    radioAntenna,
    crate1,
    crate2,
    wallMap,
    interiorLight,
    roofGroup,
    lantern
  );
  return { group, roofGroup, gatePivotL, gatePivotR };
}

export function createWeaponPickup(kind: 'knuckles' | 'dildo' | 'makarov'): THREE.Group {
  const group = new THREE.Group();
  if (kind === 'knuckles') {
    const brass = new THREE.MeshStandardMaterial({
      color: 0xeab308,
      emissive: 0x713f12,
      emissiveIntensity: 0.35,
      roughness: 0.22,
      metalness: 0.92,
    });
    const studMat = new THREE.MeshStandardMaterial({
      color: 0xfef08a,
      roughness: 0.18,
      metalness: 0.95,
    });
    const wrapMat = new THREE.MeshStandardMaterial({ color: 0x3b2314, roughness: 0.88 });
    const kGroup = new THREE.Group();
    const brace = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.35, 10), wrapMat);
    brace.rotation.z = Math.PI / 2;
    brace.position.set(0, -0.07, 0);
    const bridge = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.025, 0.03), brass);
    bridge.position.set(0, -0.015, 0);
    kGroup.add(brace, bridge);
    [-0.12, -0.04, 0.04, 0.12].forEach((kx) => {
      const ring = new THREE.Mesh(new THREE.TorusGeometry(0.045, 0.016, 8, 14), brass);
      ring.position.set(kx, 0.022, 0);
      const stud = new THREE.Mesh(new THREE.CylinderGeometry(0.004, 0.022, 0.052, 4), studMat);
      stud.position.set(kx, 0.09, 0);
      kGroup.add(ring, stud);
    });
    const guard = new THREE.Mesh(new THREE.TorusGeometry(0.056, 0.014, 6, 12, Math.PI * 1.2), brass);
    guard.position.set(-0.17, -0.03, 0);
    guard.rotation.z = 0.62;
    kGroup.add(guard);
    kGroup.position.y = 0.48;
    group.add(kGroup);
  } else if (kind === 'dildo') {
    const mat = new THREE.MeshStandardMaterial({
      color: 0xec4899,
      emissive: 0x831843,
      emissiveIntensity: 0.45,
      roughness: 0.22,
      metalness: 0.08,
    });
    const accent = new THREE.MeshStandardMaterial({ color: 0xf472b6, roughness: 0.28 });
    const collar = new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.025, 8, 12), accent);
    collar.position.set(0.15, 0.22, 0);
    collar.rotation.x = Math.PI / 2;
    collar.rotation.y = 0.35;
    const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.13, 0.85, 14), mat);
    shaft.position.y = 0.52;
    shaft.rotation.z = 0.35;
    const tip = new THREE.Mesh(new THREE.SphereGeometry(0.1, 12, 10), mat);
    tip.position.set(-0.14, 0.9, 0);
    group.add(collar, shaft, tip);
  } else {
    const steel = new THREE.MeshStandardMaterial({
      color: 0x1e2026,
      emissive: 0x3f3f46,
      emissiveIntensity: 0.35,
      roughness: 0.22,
      metalness: 0.9,
    });
    const dark = new THREE.MeshStandardMaterial({ color: 0x09090b, roughness: 0.8 });
    const chrome = new THREE.MeshStandardMaterial({ color: 0xd4d4d8, roughness: 0.18, metalness: 0.94 });
    const grip = new THREE.MeshStandardMaterial({ color: 0x6b2f1b, roughness: 0.64 });
    const slide = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.12, 0.52), steel);
    slide.position.set(0, 0.56, 0.04);
    for (let s = 0; s < 5; s++) {
      const ser = new THREE.Mesh(new THREE.BoxGeometry(0.118, 0.08, 0.012), dark);
      ser.position.set(0, 0.56, -0.18 + s * 0.024);
      group.add(ser);
    }
    const ejection = new THREE.Mesh(new THREE.BoxGeometry(0.025, 0.045, 0.12), chrome);
    ejection.position.set(0.048, 0.58, 0.06);
    const hammer = new THREE.Mesh(new THREE.BoxGeometry(0.032, 0.05, 0.04), chrome);
    hammer.position.set(0, 0.55, -0.23);
    hammer.rotation.x = -0.35;
    const rearSight = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.03, 0.03), steel);
    rearSight.position.set(0, 0.635, -0.18);
    const frontSight = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.03, 0.035), steel);
    frontSight.position.set(0, 0.635, 0.26);
    const frame = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.06, 0.44), steel);
    frame.position.set(0, 0.48, 0.02);
    const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.1, 10), chrome);
    barrel.rotation.x = Math.PI / 2;
    barrel.position.set(0, 0.56, 0.31);
    const guard = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.08, 0.14), steel);
    guard.position.set(0, 0.42, 0.08);
    const handle = new THREE.Mesh(new THREE.BoxGeometry(0.095, 0.25, 0.14), grip);
    handle.position.set(0, 0.38, -0.12);
    handle.rotation.x = -0.22;
    group.add(slide, ejection, hammer, rearSight, frontSight, frame, barrel, guard, handle);
  }
  return group;
}

// Angry Saleswoman (Тётя Люба) with a 3D Wooden Mop (Швабра)
export function createAngrySellerNpc(): SellerRig {
  const group = new THREE.Group();
  const skinMat = new THREE.MeshStandardMaterial({ color: 0xe0b596, roughness: 0.75 });
  const sweaterMat = new THREE.MeshStandardMaterial({ color: 0x7c2d12, roughness: 0.88 });
  const apronMat = new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.85 });
  const hairMat = new THREE.MeshStandardMaterial({ color: 0x6b2c2c, roughness: 0.9 });
  const woodMat = new THREE.MeshStandardMaterial({ color: 0x854d0e, roughness: 0.85 });
  const ragMat = new THREE.MeshStandardMaterial({ color: 0x9ca3af, roughness: 0.95 });

  const leftLeg = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.65, 8), sweaterMat);
  leftLeg.position.set(-0.14, 0.325, 0);
  const rightLeg = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.65, 8), sweaterMat);
  rightLeg.position.set(0.14, 0.325, 0);

  const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.34, 0.82, 10), sweaterMat);
  torso.position.y = 0.98;
  torso.castShadow = true;

  const apron = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.72, 0.1), apronMat);
  apron.position.set(0, 0.9, 0.26);

  const head = new THREE.Mesh(new THREE.SphereGeometry(0.22, 12, 10), skinMat);
  head.position.set(0, 1.56, 0);
  const hairBun = new THREE.Mesh(new THREE.SphereGeometry(0.14, 8, 8), hairMat);
  hairBun.position.set(0, 1.66, -0.18);

  // Stern furrowed brows, eyes & nose
  const browMat = new THREE.MeshStandardMaterial({ color: 0x1c1917 });
  const browL = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.02, 0.02), browMat);
  browL.position.set(-0.07, 1.61, 0.2);
  browL.rotation.z = -0.3;
  const browR = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.02, 0.02), browMat);
  browR.position.set(0.07, 1.61, 0.2);
  browR.rotation.z = 0.3;
  const sEyeL = new THREE.Mesh(new THREE.SphereGeometry(0.022, 6, 6), browMat);
  sEyeL.position.set(-0.07, 1.57, 0.195);
  const sEyeR = new THREE.Mesh(new THREE.SphereGeometry(0.022, 6, 6), browMat);
  sEyeR.position.set(0.07, 1.57, 0.195);
  const sNose = new THREE.Mesh(new THREE.SphereGeometry(0.03, 6, 6), skinMat);
  sNose.position.set(0, 1.53, 0.22);

  const leftArm = new THREE.Group();
  leftArm.position.set(-0.34, 1.32, 0);
  const lArmMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.52, 8), sweaterMat);
  lArmMesh.position.set(0, -0.24, 0);
  const lHandS = new THREE.Mesh(new THREE.SphereGeometry(0.068, 8, 8), skinMat);
  lHandS.position.set(0, -0.52, 0);
  leftArm.add(lArmMesh, lHandS);

  // Right arm holding the Mop (Швабра!)
  const rightArm = new THREE.Group();
  rightArm.position.set(0.35, 1.32, 0);
  const rArmMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.52, 8), sweaterMat);
  rArmMesh.position.set(0, -0.24, 0);
  const rHandS = new THREE.Mesh(new THREE.SphereGeometry(0.068, 8, 8), skinMat);
  rHandS.position.set(0, -0.52, 0);
  const mopStick = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 1.65, 8), woodMat);
  mopStick.position.set(0, -0.4, 0.45);
  mopStick.rotation.x = Math.PI / 2.2;
  const mopHead = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.12, 0.22), ragMat);
  mopHead.position.set(0, -0.52, 1.25);
  rightArm.add(rArmMesh, rHandS, mopStick, mopHead);

  group.add(leftLeg, rightLeg, torso, apron, head, hairBun, browL, browR, sEyeL, sEyeR, sNose, leftArm, rightArm);
  return { group, leftArm, rightArm, leftLeg, rightLeg };
}

// Bakhmut Metro Station «Пиздовка» (stairs descending underground + glowing M sign + tiled hall)
export function createMetroPizdovka(textures: ProceduralTextures): THREE.Group {
  const group = new THREE.Group();
  const concreteMat = new THREE.MeshStandardMaterial({ color: 0x52525b, roughness: 0.9 });
  const tileMat = new THREE.MeshStandardMaterial({ map: textures.metroTile, roughness: 0.55 });
  const greenMetal = new THREE.MeshStandardMaterial({ color: 0x166534, roughness: 0.5, metalness: 0.4 });
  const signMat = new THREE.MeshStandardMaterial({
    map: textures.metroSign,
    emissive: 0x22c55e,
    emissiveMap: textures.metroSign,
    emissiveIntensity: 0.85,
  });

  // Entrance Pavilion Walls & Roof
  const wallL = new THREE.Mesh(new THREE.BoxGeometry(0.35, 3.2, 6.2), tileMat);
  wallL.position.set(-2.6, 1.6, 0);
  wallL.castShadow = true;
  const wallR = new THREE.Mesh(new THREE.BoxGeometry(0.35, 3.2, 6.2), tileMat);
  wallR.position.set(2.6, 1.6, 0);
  wallR.castShadow = true;
  const backWall = new THREE.Mesh(new THREE.BoxGeometry(5.5, 3.2, 0.35), tileMat);
  backWall.position.set(0, 1.6, -3.0);

  const roof = new THREE.Mesh(new THREE.BoxGeometry(6.0, 0.35, 6.8), concreteMat);
  roof.position.set(0, 3.3, 0.1);
  roof.castShadow = true;

  const signFramed = makeFramedSign(4.8, 1.45, 0.22, signMat, 0x0f291e);
  signFramed.group.position.set(0, 4.05, 3.22);

  // Descending Stairs into Underground Platform
  for (let i = 0; i < 8; i++) {
    const step = new THREE.Mesh(new THREE.BoxGeometry(4.6, 0.28, 0.65), concreteMat);
    step.position.set(0, -i * 0.25 + 0.1, 2.2 - i * 0.55);
    step.receiveShadow = true;
    group.add(step);
  }

  // Underground Tiled Platform Floor & Bench & Turnstile
  const platformFloor = new THREE.Mesh(new THREE.BoxGeometry(5.2, 0.3, 3.6), tileMat);
  platformFloor.position.set(0, -1.9, -2.0);
  const bench = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.5, 0.6), greenMetal);
  bench.position.set(-1.1, -1.5, -2.6);

  const turnstile = new THREE.Mesh(new THREE.BoxGeometry(0.4, 1.0, 0.8), greenMetal);
  turnstile.position.set(1.5, 0.5, 2.3);

  const metroLight = new THREE.PointLight(0x86efac, 8, 14, 1.4);
  metroLight.position.set(0, 2.3, 0);

  group.add(wallL, wallR, backWall, roof, signFramed.group, platformFloor, bench, turnstile, metroLight);
  return group;
}

// Brick & Corrugated Iron Garages (Lockpickable Left & Right Bays + Uncle Petya's Open Middle Kitchen)
export function createGaragesWithPetya(textures: ProceduralTextures): {
  group: THREE.Group;
  doorPivotL: THREE.Group;
  doorPivotR: THREE.Group;
} {
  const group = new THREE.Group();
  const brickMat = new THREE.MeshStandardMaterial({ map: textures.brickWall, roughness: 0.9 });
  const doorMat = new THREE.MeshStandardMaterial({ map: textures.garageDoor, roughness: 0.6, metalness: 0.55 });
  const roofMat = new THREE.MeshStandardMaterial({ color: 0x3f3f46, roughness: 0.6, metalness: 0.4 });
  const woodMat = new THREE.MeshStandardMaterial({ map: textures.woodPlank, roughness: 0.88 });
  const steelMat = new THREE.MeshStandardMaterial({ color: 0x71717a, metalness: 0.8, roughness: 0.35 });
  const tireMat = new THREE.MeshStandardMaterial({ color: 0x18181b, roughness: 0.92 });
  const mivinaMat = new THREE.MeshStandardMaterial({
    map: textures.mivinaSign,
    emissive: 0x991b1b,
    emissiveIntensity: 0.35,
  });

  // Main 3-bay brick garage block (15m wide x 5.5m deep)
  const floor = new THREE.Mesh(
    new THREE.BoxGeometry(15, 0.14, 5.4),
    new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.92 })
  );
  floor.position.set(0, 0.07, 0);
  floor.receiveShadow = true;

  const backWall = new THREE.Mesh(new THREE.BoxGeometry(15, 3.5, 0.35), brickMat);
  backWall.position.set(0, 1.75, -2.6);
  backWall.castShadow = true;

  const sideL = new THREE.Mesh(new THREE.BoxGeometry(0.35, 3.5, 5.5), brickMat);
  sideL.position.set(-7.35, 1.75, 0);
  const sideR = new THREE.Mesh(new THREE.BoxGeometry(0.35, 3.5, 5.5), brickMat);
  sideR.position.set(7.35, 1.75, 0);

  const divider1 = new THREE.Mesh(new THREE.BoxGeometry(0.25, 3.4, 5.2), brickMat);
  divider1.position.set(-2.5, 1.7, 0);
  const divider2 = new THREE.Mesh(new THREE.BoxGeometry(0.25, 3.4, 5.2), brickMat);
  divider2.position.set(2.5, 1.7, 0);

  const roof = new THREE.Mesh(new THREE.BoxGeometry(15.6, 0.25, 6.0), roofMat);
  roof.position.set(0, 3.6, 0);
  roof.rotation.x = 0.06;
  roof.castShadow = true;

  // Hinged Lockpickable Doors on Left Bay (-7.2 -> -2.6) & Right Bay (+2.6 -> +7.2)
  const doorPivotL = new THREE.Group();
  doorPivotL.position.set(-7.18, 0.14, 2.65);
  const doorLeafL = new THREE.Mesh(new THREE.BoxGeometry(4.55, 2.8, 0.16), doorMat);
  doorLeafL.position.set(2.275, 1.4, 0);
  doorLeafL.castShadow = true;
  const lockL = new THREE.Mesh(
    new THREE.BoxGeometry(0.18, 0.24, 0.24),
    new THREE.MeshStandardMaterial({ color: 0xeab308, metalness: 0.8, roughness: 0.3 })
  );
  lockL.position.set(4.35, 1.25, 0.06);
  doorPivotL.add(doorLeafL, lockL);

  const doorPivotR = new THREE.Group();
  doorPivotR.position.set(2.65, 0.14, 2.65);
  const doorLeafR = new THREE.Mesh(new THREE.BoxGeometry(4.55, 2.8, 0.16), doorMat);
  doorLeafR.position.set(2.275, 1.4, 0);
  doorLeafR.castShadow = true;
  const lockR = new THREE.Mesh(
    new THREE.BoxGeometry(0.18, 0.24, 0.24),
    new THREE.MeshStandardMaterial({ color: 0xeab308, metalness: 0.8, roughness: 0.3 })
  );
  lockR.position.set(4.35, 1.25, 0.06);
  doorPivotR.add(doorLeafR, lockR);

  // Left Bay Interior Stash (Spare tires, Jerrycan, Tool Chest, Stash Crate)
  const lShelf = new THREE.Mesh(new THREE.BoxGeometry(2.8, 1.4, 0.7), steelMat);
  lShelf.position.set(-5.0, 0.7, -1.85);
  const lCrate = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.75, 0.9), woodMat);
  lCrate.position.set(-4.8, 0.48, -0.5);
  const lTire1 = new THREE.Mesh(new THREE.TorusGeometry(0.34, 0.12, 8, 14), tireMat);
  lTire1.rotation.x = Math.PI / 2;
  lTire1.position.set(-6.2, 0.24, -1.6);
  const lCan = new THREE.Mesh(
    new THREE.BoxGeometry(0.28, 0.42, 0.2),
    new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.5 })
  );
  lCan.position.set(-4.2, 1.6, -1.85);

  // Right Bay Interior Stash (Auto Jack, Welding Tank, Stash Crate)
  const rBench = new THREE.Mesh(new THREE.BoxGeometry(3.1, 0.9, 0.85), woodMat);
  rBench.position.set(5.0, 0.45, -1.9);
  const rCrate = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.8, 0.9), woodMat);
  rCrate.position.set(5.1, 0.52, -0.4);
  const rTank = new THREE.Mesh(
    new THREE.CylinderGeometry(0.18, 0.18, 1.35, 10),
    new THREE.MeshStandardMaterial({ color: 0x0284c7, roughness: 0.45, metalness: 0.5 })
  );
  rTank.position.set(3.4, 0.75, -1.8);

  // Workbench + Mivina Pot inside middle open garage
  const table = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.9, 0.9), woodMat);
  table.position.set(0, 0.45, 0.5);
  const pot = new THREE.Mesh(
    new THREE.CylinderGeometry(0.32, 0.28, 0.38, 12),
    new THREE.MeshStandardMaterial({ color: 0xd4d4d8, metalness: 0.8, roughness: 0.3 })
  );
  pot.position.set(-0.4, 1.09, 0.5);

  // Two vertical steel struts lift Mivina signboard cleanly ABOVE roof (zero clipping!)
  [-1.15, 1.15].forEach((sx) => {
    const strut = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.95, 0.12), steelMat);
    strut.position.set(sx, 3.88, 2.5);
    group.add(strut);
  });

  const mivSign = makeFramedSign(3.8, 1.38, 0.16, mivinaMat, 0x450a0a);
  mivSign.group.position.set(0, 4.55, 2.55);

  const bulb = new THREE.PointLight(0xfde68a, 6, 12, 1.5);
  bulb.position.set(0, 2.9, 1.2);

  group.add(
    floor,
    backWall,
    sideL,
    sideR,
    divider1,
    divider2,
    roof,
    doorPivotL,
    doorPivotR,
    lShelf,
    lCrate,
    lTire1,
    lCan,
    rBench,
    rCrate,
    rTank,
    table,
    pot,
    mivSign.group,
    bulb
  );
  return { group, doorPivotL, doorPivotR };
}

export function createUnclePetyaNpc(): THREE.Group {
  const group = new THREE.Group();
  const jacketMat = new THREE.MeshStandardMaterial({ color: 0x3f4e37, roughness: 0.9 });
  const pantsMat = new THREE.MeshStandardMaterial({ color: 0x292524, roughness: 0.88 });
  const apronMat = new THREE.MeshStandardMaterial({ color: 0xd6d3d1, roughness: 0.85 });
  const skinMat = new THREE.MeshStandardMaterial({ color: 0xdcb496, roughness: 0.78 });
  const capMat = new THREE.MeshStandardMaterial({ color: 0x27272a, roughness: 0.85 });
  const eyeMat = new THREE.MeshStandardMaterial({ color: 0x18181b, roughness: 0.2 });

  [-0.14, 0.14].forEach((lx) => {
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.1, 0.62, 8), pantsMat);
    leg.position.set(lx, 0.31, 0);
    const boot = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.12, 0.24), capMat);
    boot.position.set(lx, 0.06, 0.04);
    group.add(leg, boot);
  });

  const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.29, 0.32, 0.76, 10), jacketMat);
  torso.position.y = 0.98;
  torso.castShadow = true;
  const apron = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.68, 0.08), apronMat);
  apron.position.set(0, 0.88, 0.28);

  [-1, 1].forEach((side) => {
    const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.07, 0.5, 8), jacketMat);
    arm.position.set(side * 0.34, 1.02, 0);
    arm.rotation.z = side * -0.14;
    const hand = new THREE.Mesh(new THREE.SphereGeometry(0.065, 8, 8), skinMat);
    hand.position.set(side * 0.37, 0.74, 0.02);
    group.add(arm, hand);
  });
  const ladle = new THREE.Mesh(
    new THREE.CylinderGeometry(0.02, 0.02, 0.42, 6),
    new THREE.MeshStandardMaterial({ color: 0xd4d4d8, metalness: 0.85, roughness: 0.25 })
  );
  ladle.rotation.x = Math.PI / 2.2;
  ladle.position.set(0.37, 0.78, 0.2);

  const head = new THREE.Mesh(new THREE.SphereGeometry(0.22, 12, 10), skinMat);
  head.position.y = 1.54;
  const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.23, 0.14, 10), capMat);
  cap.position.y = 1.72;
  const visor = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.03, 0.16), capMat);
  visor.position.set(0, 1.67, 0.18);
  const mustache = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.04, 0.05), capMat);
  mustache.position.set(0, 1.48, 0.2);
  const eyeL = new THREE.Mesh(new THREE.SphereGeometry(0.02, 6, 6), eyeMat);
  eyeL.position.set(-0.07, 1.57, 0.19);
  const eyeR = new THREE.Mesh(new THREE.SphereGeometry(0.02, 6, 6), eyeMat);
  eyeR.position.set(0.07, 1.57, 0.19);

  group.add(torso, apron, ladle, head, cap, visor, mustache, eyeL, eyeR);
  return group;
}

// Auto Salon Behind the Garages (Автосалон Данила Басаева)
export function createAutoSalonDanil(textures: ProceduralTextures): THREE.Group {
  const group = new THREE.Group();
  const steelMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.4, metalness: 0.75 });
  const roofMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.5, metalness: 0.5 });
  const bannerMat = new THREE.MeshStandardMaterial({
    map: textures.salonBanner,
    emissive: 0x0284c7,
    emissiveMap: textures.salonBanner,
    emissiveIntensity: 0.45,
  });

  // Carport Canopy (9m x 6m)
  [
    [-4.2, -2.8],
    [4.2, -2.8],
    [-4.2, 2.8],
    [4.2, 2.8],
  ].forEach(([px, pz]) => {
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 3.4, 8), steelMat);
    post.position.set(px, 1.7, pz);
    post.castShadow = true;
    group.add(post);
  });

  const canopy = new THREE.Mesh(new THREE.BoxGeometry(9.4, 0.2, 6.4), roofMat);
  canopy.position.set(0, 3.45, 0);
  canopy.castShadow = true;

  const bannerFramed = makeFramedSign(8.2, 2.0, 0.22, bannerMat, 0x0f172a);
  bannerFramed.group.position.set(0, 4.45, 3.18);

  const booth = new THREE.Mesh(
    new THREE.BoxGeometry(1.8, 1.1, 1.0),
    new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.6 })
  );
  booth.position.set(-3.1, 0.55, 1.6);

  const salonLight = new THREE.PointLight(0x38bdf8, 8, 16, 1.4);
  salonLight.position.set(0, 3.1, 0.5);

  group.add(canopy, bannerFramed.group, booth, salonLight);
  return group;
}

export function createDanilBasaevNpc(): THREE.Group {
  const group = new THREE.Group();
  const leatherMat = new THREE.MeshStandardMaterial({ color: 0x18181b, roughness: 0.38, metalness: 0.25 });
  const teeMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.75 });
  const pantsMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.8 });
  const skinMat = new THREE.MeshStandardMaterial({ color: 0xdfb895, roughness: 0.7 });
  const hairMat = new THREE.MeshStandardMaterial({ color: 0x1c1917, roughness: 0.45 });
  const goldMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, metalness: 0.9, roughness: 0.2 });

  [-0.14, 0.14].forEach((lx) => {
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.09, 0.64, 8), pantsMat);
    leg.position.set(lx, 0.32, 0);
    const shoe = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.1, 0.25), leatherMat);
    shoe.position.set(lx, 0.05, 0.04);
    group.add(leg, shoe);
  });

  const jacket = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.26, 0.76, 10), leatherMat);
  jacket.position.y = 1.02;
  jacket.castShadow = true;
  const tee = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.64, 0.06), teeMat);
  tee.position.set(0, 1.0, 0.25);

  [-1, 1].forEach((side) => {
    const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.07, 0.5, 8), leatherMat);
    arm.position.set(side * 0.33, 1.06, 0);
    arm.rotation.z = side * -0.12;
    const hand = new THREE.Mesh(new THREE.SphereGeometry(0.065, 8, 8), skinMat);
    hand.position.set(side * 0.36, 0.78, 0);
    group.add(arm, hand);
  });
  const watch = new THREE.Mesh(new THREE.TorusGeometry(0.075, 0.018, 6, 10), goldMat);
  watch.rotation.x = Math.PI / 2;
  watch.position.set(0.35, 0.86, 0);

  const head = new THREE.Mesh(new THREE.SphereGeometry(0.21, 12, 10), skinMat);
  head.position.y = 1.56;
  const hair = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.13, 0.34), hairMat);
  hair.position.set(0, 1.72, -0.01);
  const shades = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.07, 0.08), leatherMat);
  shades.position.set(0, 1.58, 0.19);

  group.add(jacket, tee, watch, head, hair, shades);
  return group;
}

// Realistic Salvage USA Battered Hyundai Solaris (sculpted hood, pillars, interior, wheel arches, 3 alloys + spare donut)
export function createBatteredHyundaiSolaris(): {
  group: THREE.Group;
  bodyGroup: THREE.Group;
  headlightL: THREE.SpotLight;
  headlightR: THREE.SpotLight;
  wheels: THREE.Group[];
  steerPivots: THREE.Group[];
} {
  const group = new THREE.Group();

  const bluePaint = new THREE.MeshStandardMaterial({
    color: 0x1e3a8a,
    roughness: 0.28,
    metalness: 0.65,
  });
  const primerGrey = new THREE.MeshStandardMaterial({
    color: 0x71717a,
    roughness: 0.86,
    metalness: 0.14,
  });
  const glassMat = makeRealisticGlassMat(0x94a3b8, 0.45);
  const plasticMat = new THREE.MeshStandardMaterial({ color: 0x18181b, roughness: 0.78 });
  const interiorMat = new THREE.MeshStandardMaterial({ color: 0x27272a, roughness: 0.9 });
  const radiatorMat = new THREE.MeshStandardMaterial({ color: 0x52525b, roughness: 0.5, metalness: 0.85 });
  const tapeMat = new THREE.MeshStandardMaterial({ color: 0xa1a1aa, roughness: 0.55 });
  const copartStickerMat = new THREE.MeshStandardMaterial({
    color: 0xfef08a,
    emissive: 0xca8a04,
    emissiveIntensity: 0.25,
  });
  const tireMat = new THREE.MeshStandardMaterial({ color: 0x141416, roughness: 0.9 });
  const alloyMat = new THREE.MeshStandardMaterial({ color: 0xd4d4d8, roughness: 0.26, metalness: 0.86 });
  const brokenLightMat = new THREE.MeshStandardMaterial({ color: 0x1f2024, roughness: 0.72 });
  const goodLightMat = new THREE.MeshStandardMaterial({
    color: 0xfffbeb,
    emissive: 0xfef08a,
    emissiveIntensity: 1.05,
  });
  const amberMat = new THREE.MeshStandardMaterial({ color: 0xf59e0b, emissive: 0xd97706, emissiveIntensity: 0.5 });
  const tailMat = new THREE.MeshStandardMaterial({
    color: 0xef4444,
    emissive: 0xdc2626,
    emissiveIntensity: 0.85,
  });

  // Main chassis tub + primer replacement fender + creased hood & rear trunk deck
  const chassis = new THREE.Mesh(new THREE.BoxGeometry(1.84, 0.56, 4.24), bluePaint);
  chassis.position.set(0, 0.56, 0);
  chassis.castShadow = true;

  const primerFender = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.52, 1.15), primerGrey);
  primerFender.position.set(-0.9, 0.62, 1.46);
  const ductTape1 = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.08, 0.36), tapeMat);
  ductTape1.position.set(-0.96, 0.74, 1.92);
  ductTape1.rotation.x = 0.18;

  const bentHood = new THREE.Mesh(new THREE.BoxGeometry(1.66, 0.1, 1.32), bluePaint);
  bentHood.position.set(0, 1.01, 1.42);
  bentHood.rotation.x = 0.16;
  bentHood.rotation.z = -0.05;
  bentHood.castShadow = true;
  const hoodCrease = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.05, 0.9), bluePaint);
  hoodCrease.position.set(-0.22, 1.06, 1.5);
  hoodCrease.rotation.x = 0.2;

  // Exposed Radiator Core + Fan Shroud visible under popped hood!
  const radCore = new THREE.Mesh(new THREE.BoxGeometry(1.05, 0.42, 0.14), radiatorMat);
  radCore.position.set(0, 0.66, 2.02);
  const radFan = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 0.16, 12), plasticMat);
  radFan.rotation.x = Math.PI / 2;
  radFan.position.set(0.12, 0.64, 2.03);

  const trunkDeck = new THREE.Mesh(new THREE.BoxGeometry(1.72, 0.18, 0.88), bluePaint);
  trunkDeck.position.set(0, 0.88, -1.66);
  trunkDeck.rotation.x = -0.06;
  const trunkChrome = new THREE.Mesh(new THREE.BoxGeometry(0.84, 0.04, 0.04), alloyMat);
  trunkChrome.position.set(0, 0.78, -2.14);

  // Crooked dented front bumper + rear bumper + grille + fog intake
  const frontBumper = new THREE.Mesh(new THREE.BoxGeometry(1.86, 0.24, 0.24), primerGrey);
  frontBumper.position.set(0.05, 0.41, 2.13);
  frontBumper.rotation.z = -0.06;
  const grille = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.18, 0.08), plasticMat);
  grille.position.set(0.02, 0.64, 2.13);
  const hyundaiOval = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.065, 0.03, 12), alloyMat);
  hyundaiOval.rotation.x = Math.PI / 2;
  hyundaiOval.scale.set(1.5, 1, 0.85);
  hyundaiOval.position.set(0.02, 0.64, 2.17);
  const rearBumper = new THREE.Mesh(new THREE.BoxGeometry(1.86, 0.25, 0.22), bluePaint);
  rearBumper.position.set(0, 0.42, -2.12);

  // Visible Cabin Interior + Seats + Headrests + Dash + Steering Wheel
  const dash = new THREE.Mesh(new THREE.BoxGeometry(1.52, 0.22, 0.4), plasticMat);
  dash.position.set(0, 0.92, 0.6);
  const seatL = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.58, 0.46), interiorMat);
  seatL.position.set(-0.4, 0.9, -0.02);
  const seatR = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.58, 0.46), interiorMat);
  seatR.position.set(0.4, 0.9, -0.02);
  const rearBench = new THREE.Mesh(new THREE.BoxGeometry(1.44, 0.52, 0.45), interiorMat);
  rearBench.position.set(0, 0.88, -0.8);
  const steeringWheel = new THREE.Mesh(new THREE.TorusGeometry(0.15, 0.022, 6, 12), plasticMat);
  steeringWheel.position.set(-0.4, 1.04, 0.44);
  steeringWheel.rotation.x = -0.5;

  // Roof + Pillars + Clearcoat Box Glass (double-sided visibility!)
  const roof = new THREE.Mesh(new THREE.BoxGeometry(1.58, 0.08, 1.66), bluePaint);
  roof.position.set(0, 1.5, -0.2);
  roof.castShadow = true;

  [-0.76, 0.76].forEach((px) => {
    const aPillar = new THREE.Mesh(new THREE.BoxGeometry(0.075, 0.56, 0.1), bluePaint);
    aPillar.position.set(px, 1.24, 0.8);
    aPillar.rotation.x = -0.54;
    const bPillar = new THREE.Mesh(new THREE.BoxGeometry(0.075, 0.54, 0.11), plasticMat);
    bPillar.position.set(px + (px > 0 ? 0.03 : -0.03), 1.22, -0.18);
    const cPillar = new THREE.Mesh(new THREE.BoxGeometry(0.095, 0.56, 0.18), bluePaint);
    cPillar.position.set(px, 1.24, -1.12);
    cPillar.rotation.x = 0.56;
    group.add(aPillar, bPillar, cPillar);
  });

  const windshield = new THREE.Mesh(new THREE.BoxGeometry(1.48, 0.52, 0.04), glassMat);
  windshield.position.set(0, 1.24, 0.82);
  windshield.rotation.x = -0.54;
  const copartSticker = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.18, 0.025), copartStickerMat);
  copartSticker.position.set(0.45, 1.24, 0.86);
  copartSticker.rotation.x = -0.54;
  const rearWindow = new THREE.Mesh(new THREE.BoxGeometry(1.44, 0.48, 0.04), glassMat);
  rearWindow.position.set(0, 1.24, -1.14);
  rearWindow.rotation.x = 0.56;
  const sideGlassL = new THREE.Mesh(new THREE.BoxGeometry(0.035, 0.44, 1.7), glassMat);
  sideGlassL.position.set(-0.79, 1.24, -0.18);
  const sideGlassR = new THREE.Mesh(new THREE.BoxGeometry(0.035, 0.44, 1.7), glassMat);
  sideGlassR.position.set(0.79, 1.24, -0.18);

  const mirR = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.09, 0.12), bluePaint);
  mirR.position.set(0.88, 1.02, 0.62);
  const mirL = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.08, 0.12), primerGrey);
  mirL.position.set(-0.86, 0.97, 0.62);
  mirL.rotation.z = 0.42;

  [-0.93, 0.93].forEach((hx) => {
    const hF = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.045, 0.15), plasticMat);
    hF.position.set(hx, 0.8, 0.2);
    const hR = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.045, 0.15), plasticMat);
    hR.position.set(hx, 0.8, -0.72);
    const bTrim = new THREE.Mesh(new THREE.BoxGeometry(0.025, 0.04, 2.2), plasticMat);
    bTrim.position.set(hx, 0.6, -0.15);
    group.add(hF, hR, bTrim);
  });

  const rearPlate = new THREE.Mesh(
    new THREE.BoxGeometry(0.46, 0.14, 0.04),
    new THREE.MeshStandardMaterial({ color: 0x1e40af, roughness: 0.4 })
  );
  rearPlate.position.set(0, 0.6, -2.18);

  const exhaust = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.26, 8), alloyMat);
  exhaust.rotation.x = Math.PI / 2;
  exhaust.position.set(0.55, 0.28, -2.18);

  // Left headlight CRACKED/SHATTERED + Right headlight PROJECTOR WORKING
  const hlL = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.16, 0.08), brokenLightMat);
  hlL.position.set(-0.66, 0.7, 2.13);
  const crackedBulb = new THREE.Mesh(new THREE.SphereGeometry(0.045, 8, 8), alloyMat);
  crackedBulb.position.set(-0.68, 0.66, 2.16);
  const hlR = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.16, 0.08), goodLightMat);
  hlR.position.set(0.66, 0.7, 2.13);
  const amberR = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.08, 0.09), amberMat);
  amberR.position.set(0.84, 0.7, 2.09);

  const tlL = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.17, 0.08), tailMat);
  tlL.position.set(-0.66, 0.74, -2.14);
  const tlR = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.17, 0.08), tailMat);
  tlR.position.set(0.66, 0.74, -2.14);

  // 3 Rotating Alloy Wheels + 1 Rotating Small Steel Spare Donut on Front-Left with Front Steering Pivots!
  const wheels: THREE.Group[] = [];
  const steerPivots: THREE.Group[] = [];
  const wheelCoords: [number, number, boolean, boolean][] = [
    [-0.88, 1.32, true, true],
    [0.88, 1.32, false, true],
    [-0.88, -1.32, false, false],
    [0.88, -1.32, false, false],
  ];
  wheelCoords.forEach(([wx, wz, isSpare, isFront]) => {
    const r = isSpare ? 0.29 : 0.34;
    const arch = new THREE.Mesh(new THREE.TorusGeometry(0.4, 0.05, 6, 14, Math.PI), plasticMat);
    arch.rotation.y = Math.PI / 2;
    arch.position.set(wx > 0 ? 0.91 : -0.91, 0.35, wz);
    group.add(arch);

    const steerPivot = new THREE.Group();
    steerPivot.position.set(wx, r, wz);
    const wGrp = new THREE.Group();
    const tire = new THREE.Mesh(new THREE.CylinderGeometry(r, r, 0.22, 18), tireMat);
    tire.rotation.z = Math.PI / 2;
    tire.castShadow = true;
    const hub = new THREE.Mesh(
      new THREE.CylinderGeometry(r * 0.62, r * 0.62, 0.24, 14),
      isSpare ? brokenLightMat : alloyMat
    );
    hub.rotation.z = Math.PI / 2;
    wGrp.add(tire, hub);
    if (!isSpare) {
      for (let s = 0; s < 5; s++) {
        const spoke = new THREE.Mesh(new THREE.BoxGeometry(0.25, 0.032, 0.045), plasticMat);
        spoke.rotation.x = (s * Math.PI) / 5;
        wGrp.add(spoke);
      }
    }
    steerPivot.add(wGrp);
    wheels.push(wGrp);
    if (isFront) steerPivots.push(steerPivot);
    group.add(steerPivot);
  });

  const headlightL = new THREE.SpotLight(0xfffbeb, 0, 18, Math.PI / 6, 0.4, 1.2);
  headlightL.position.set(-0.66, 0.72, 2.2);
  const headlightR = new THREE.SpotLight(0xfffbeb, 0, 26, Math.PI / 5, 0.4, 1.2);
  headlightR.position.set(0.66, 0.72, 2.2);
  const tR = new THREE.Object3D();
  tR.position.set(0.66, 0.2, 12);
  group.add(tR);
  headlightR.target = tR;

  group.add(
    chassis,
    primerFender,
    ductTape1,
    bentHood,
    hoodCrease,
    radCore,
    radFan,
    trunkDeck,
    trunkChrome,
    frontBumper,
    grille,
    hyundaiOval,
    rearBumper,
    dash,
    seatL,
    seatR,
    rearBench,
    steeringWheel,
    roof,
    windshield,
    copartSticker,
    rearWindow,
    sideGlassL,
    sideGlassR,
    mirR,
    mirL,
    rearPlate,
    exhaust,
    hlL,
    crackedBulb,
    hlR,
    amberR,
    tlL,
    tlR,
    headlightL,
    headlightR
  );
  const bodyGroup = new THREE.Group();
  const wheelAncestors = new Set(wheels.map((w) => w.parent));
  const staticObjs = group.children.filter(
    (c) => !wheelAncestors.has(c) && c !== headlightL && c !== headlightR && c !== tR
  );
  staticObjs.forEach((c) => bodyGroup.add(c));
  group.add(bodyGroup);
  return { group, bodyGroup, headlightL, headlightR, wheels, steerPivots };
}

// ATM Terminal (Банкомат «Сельпо-Банк»)
export function createAtmTerminal(textures: ProceduralTextures): THREE.Group {
  const group = new THREE.Group();
  const bodyMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.45, metalness: 0.6 });
  const greenTrim = new THREE.MeshStandardMaterial({ color: 0x15803d, roughness: 0.4 });
  const screenMat = new THREE.MeshStandardMaterial({
    map: textures.atmScreen,
    emissive: 0x0ea5e9,
    emissiveMap: textures.atmScreen,
    emissiveIntensity: 0.75,
  });

  const stand = new THREE.Mesh(new THREE.BoxGeometry(0.9, 1.85, 0.7), bodyMat);
  stand.position.y = 0.925;
  stand.castShadow = true;

  const hood = new THREE.Mesh(new THREE.BoxGeometry(0.96, 0.24, 0.85), greenTrim);
  hood.position.set(0, 1.88, 0.08);

  const screen = new THREE.Mesh(new THREE.BoxGeometry(0.66, 0.56, 0.06), screenMat);
  screen.position.set(0, 1.38, 0.36);

  const keypad = new THREE.Mesh(
    new THREE.BoxGeometry(0.54, 0.08, 0.22),
    new THREE.MeshStandardMaterial({ color: 0x94a3b8, metalness: 0.7, roughness: 0.3 })
  );
  keypad.position.set(0, 0.98, 0.42);
  keypad.rotation.x = 0.25;

  const light = new THREE.PointLight(0x38bdf8, 3.5, 6, 1.5);
  light.position.set(0, 1.6, 0.7);

  group.add(stand, hood, screen, keypad, light);
  return group;
}

// 3D Dropped Cash Bundle Pickup (Пачка рублей)
export function createCashBundlePickup(textures: ProceduralTextures): THREE.Group {
  const group = new THREE.Group();
  const wadMat = new THREE.MeshStandardMaterial({
    map: textures.cashWad,
    emissive: 0x16a34a,
    emissiveIntensity: 0.35,
    roughness: 0.65,
  });
  const wad = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.14, 0.22), wadMat);
  wad.position.y = 0.25;
  wad.castShadow = true;
  const wadTop = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.1, 0.2), wadMat);
  wadTop.position.set(0.04, 0.36, 0.02);
  wadTop.rotation.y = 0.28;
  group.add(wad, wadTop);
  return group;
}

// Village Hospital (Больница · ФАП «Сельпо-Мед») with Hinged Entrance Door & Realistic Windows
export function createVillageHospital(textures: ProceduralTextures): {
  group: THREE.Group;
  roofGroup: THREE.Group;
  doorPivot: THREE.Group;
  light: THREE.PointLight;
} {
  const group = new THREE.Group();
  const wallMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.8 });
  const trimMat = new THREE.MeshStandardMaterial({ color: 0xb91c1c, roughness: 0.55 });
  const roofMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.5, metalness: 0.45 });
  const floorMat = new THREE.MeshStandardMaterial({ map: textures.clinicTile, roughness: 0.5 });
  const winMat = new THREE.MeshStandardMaterial({
    color: 0xe0f2fe,
    emissive: 0x7dd3fc,
    emissiveIntensity: 0.45,
    roughness: 0.2,
  });
  const pvcFrameMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.4 });
  const hospGlassMat = makeRealisticGlassMat(0xbae6fd, 0.46);

  // Floor (10m x 7m)
  const floor = new THREE.Mesh(new THREE.BoxGeometry(10, 0.2, 7), floorMat);
  floor.position.set(0, 0.1, 0);
  floor.receiveShadow = true;

  // Walls with front entrance
  const backWall = new THREE.Mesh(new THREE.BoxGeometry(10, 4.0, 0.25), wallMat);
  backWall.position.set(0, 2.1, -3.4);
  backWall.castShadow = true;
  const leftWall = new THREE.Mesh(new THREE.BoxGeometry(0.25, 4.0, 7), wallMat);
  leftWall.position.set(-4.9, 2.1, 0);
  leftWall.castShadow = true;
  const rightWall = new THREE.Mesh(new THREE.BoxGeometry(0.25, 4.0, 7), wallMat);
  rightWall.position.set(4.9, 2.1, 0);
  rightWall.castShadow = true;
  const frontL = new THREE.Mesh(new THREE.BoxGeometry(3.7, 4.0, 0.25), wallMat);
  frontL.position.set(-3.15, 2.1, 3.4);
  frontL.castShadow = true;
  const frontR = new THREE.Mesh(new THREE.BoxGeometry(3.7, 4.0, 0.25), wallMat);
  frontR.position.set(3.15, 2.1, 3.4);
  frontR.castShadow = true;
  const header = new THREE.Mesh(new THREE.BoxGeometry(2.8, 1.2, 0.25), wallMat);
  header.position.set(0, 3.5, 3.4);

  // Hinged Entrance Door (pivots on left jamb x = -1.25, z = 3.4)
  const doorPivot = new THREE.Group();
  doorPivot.position.set(-1.25, 0.2, 3.4);
  const doorLeaf = new THREE.Mesh(new THREE.BoxGeometry(2.4, 2.68, 0.14), pvcFrameMat);
  doorLeaf.position.set(1.2, 1.34, 0);
  doorLeaf.castShadow = true;
  const doorGlass = new THREE.Mesh(new THREE.BoxGeometry(1.4, 1.15, 0.16), hospGlassMat);
  doorGlass.position.set(1.2, 1.85, 0);
  const doorCrossV = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.36, 0.18), trimMat);
  doorCrossV.position.set(1.2, 1.85, 0);
  const doorCrossH = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.1, 0.18), trimMat);
  doorCrossH.position.set(1.2, 1.85, 0);
  const doorHandle = new THREE.Mesh(
    new THREE.BoxGeometry(0.12, 0.34, 0.22),
    new THREE.MeshStandardMaterial({ color: 0x94a3b8, metalness: 0.85, roughness: 0.25 })
  );
  doorHandle.position.set(2.15, 1.2, 0);
  doorPivot.add(doorLeaf, doorGlass, doorCrossV, doorCrossH, doorHandle);

  // Realistic Framed PVC Windows
  const win1 = makeRealisticWindow(2.0, 1.5, pvcFrameMat, winMat, hospGlassMat, 0xe0f2fe);
  win1.position.set(-3.1, 2.2, 3.53);
  const win2 = makeRealisticWindow(2.0, 1.5, pvcFrameMat, winMat, hospGlassMat, 0xe0f2fe);
  win2.position.set(3.1, 2.2, 3.53);

  // Hospital Interior: 2 Detailed Beds + IV Drip Stands + ECG Monitors + Reception Counter + Waiting Chairs
  const chromeSteelMat = new THREE.MeshStandardMaterial({ color: 0xcbd5e1, metalness: 0.85, roughness: 0.25 });
  const ecgScreenMat = new THREE.MeshStandardMaterial({
    color: 0x052e16,
    emissive: 0x22c55e,
    emissiveIntensity: 0.9,
  });
  const ivBagMat = new THREE.MeshStandardMaterial({ color: 0xe0f2fe, transparent: true, opacity: 0.82 });

  [-2.8, 2.8].forEach((bx) => {
    const bedFrame = new THREE.Mesh(
      new THREE.BoxGeometry(1.5, 0.5, 2.2),
      new THREE.MeshStandardMaterial({ color: 0x94a3b8, metalness: 0.6, roughness: 0.4 })
    );
    bedFrame.position.set(bx, 0.45, -1.8);
    const headboard = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.45, 0.08), chromeSteelMat);
    headboard.position.set(bx, 0.82, -2.86);
    const mattress = new THREE.Mesh(
      new THREE.BoxGeometry(1.38, 0.22, 2.05),
      new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.85 })
    );
    mattress.position.set(bx, 0.78, -1.8);
    const blanket = new THREE.Mesh(
      new THREE.BoxGeometry(1.4, 0.08, 1.2),
      new THREE.MeshStandardMaterial({ color: 0x60a5fa, roughness: 0.85 })
    );
    blanket.position.set(bx, 0.88, -1.35);
    const pillow = new THREE.Mesh(
      new THREE.BoxGeometry(0.9, 0.14, 0.45),
      new THREE.MeshStandardMaterial({ color: 0xdbeafe })
    );
    pillow.position.set(bx, 0.94, -2.48);

    // IV drip pole & saline bag next to bed
    const ivSign = bx > 0 ? -1 : 1;
    const ivPole = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 1.9, 8), chromeSteelMat);
    ivPole.position.set(bx + ivSign * 0.95, 1.15, -2.25);
    const ivBase = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.06, 8), chromeSteelMat);
    ivBase.position.set(bx + ivSign * 0.95, 0.23, -2.25);
    const ivBag = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.24, 0.08), ivBagMat);
    ivBag.position.set(bx + ivSign * 0.95, 1.92, -2.18);

    // Bedside ECG monitor cabinet
    const ecgStand = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.82, 0.46), wallMat);
    ecgStand.position.set(bx + ivSign * 1.0, 0.61, -2.85);
    const ecgMonitor = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.28, 0.26), pvcFrameMat);
    ecgMonitor.position.set(bx + ivSign * 1.0, 1.16, -2.85);
    const ecgFace = new THREE.Mesh(new THREE.PlaneGeometry(0.28, 0.2), ecgScreenMat);
    ecgFace.position.set(bx + ivSign * 1.0, 1.16, -2.71);

    group.add(bedFrame, headboard, mattress, blanket, pillow, ivPole, ivBase, ivBag, ecgStand, ecgMonitor, ecgFace);
  });

  // Reception Desk, Computer Monitor & Patient Waiting Chairs inside Front Area
  const recDesk = new THREE.Mesh(new THREE.BoxGeometry(1.85, 1.02, 0.65), pvcFrameMat);
  recDesk.position.set(-3.2, 0.71, 1.65);
  const recTop = new THREE.Mesh(
    new THREE.BoxGeometry(1.92, 0.08, 0.72),
    new THREE.MeshStandardMaterial({ color: 0x0284c7, roughness: 0.4 })
  );
  recTop.position.set(-3.2, 1.24, 1.65);
  const recMonitor = new THREE.Mesh(
    new THREE.BoxGeometry(0.46, 0.34, 0.06),
    new THREE.MeshStandardMaterial({ color: 0x1e293b, emissive: 0x38bdf8, emissiveIntensity: 0.45 })
  );
  recMonitor.position.set(-3.2, 1.48, 1.68);
  group.add(recDesk, recTop, recMonitor);

  [2.5, 3.3, 4.1].forEach((cx) => {
    const chairSeat = new THREE.Mesh(
      new THREE.BoxGeometry(0.55, 0.08, 0.5),
      new THREE.MeshStandardMaterial({ color: 0x2563eb, roughness: 0.6 })
    );
    chairSeat.position.set(cx, 0.64, 1.75);
    const chairBack = new THREE.Mesh(
      new THREE.BoxGeometry(0.55, 0.48, 0.08),
      new THREE.MeshStandardMaterial({ color: 0x2563eb, roughness: 0.6 })
    );
    chairBack.position.set(cx, 0.9, 1.98);
    const chairLeg = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.44, 6), chromeSteelMat);
    chairLeg.position.set(cx, 0.42, 1.75);
    group.add(chairSeat, chairBack, chairLeg);
  });

  const medCab = new THREE.Mesh(
    new THREE.BoxGeometry(1.6, 2.1, 0.65),
    new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.4 })
  );
  medCab.position.set(0, 1.25, -2.85);
  const crossV = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.52, 0.06), trimMat);
  crossV.position.set(0, 1.55, -2.51);
  const crossH = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.16, 0.06), trimMat);
  crossH.position.set(0, 1.55, -2.51);

  // Porch + Wheelchair Accessibility Ramp + Steel Handrails + Emergency Red Beacon
  const porch = new THREE.Mesh(
    new THREE.BoxGeometry(10.2, 0.25, 2.2),
    new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.85 })
  );
  porch.position.set(0, 0.125, 4.6);

  const ramp = new THREE.Mesh(
    new THREE.BoxGeometry(2.4, 0.14, 1.8),
    new THREE.MeshStandardMaterial({ color: 0x64748b, roughness: 0.9 })
  );
  ramp.position.set(3.4, 0.09, 6.4);
  ramp.rotation.x = 0.14;
  const railBar = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 2.4, 8), chromeSteelMat);
  railBar.rotation.x = Math.PI / 2 - 0.14;
  railBar.position.set(2.3, 0.96, 5.9);
  const railPost1 = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.92, 8), chromeSteelMat);
  railPost1.position.set(2.3, 0.58, 4.8);
  const railPost2 = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.92, 8), chromeSteelMat);
  railPost2.position.set(2.3, 0.46, 7.0);
  const porchCanopy = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.14, 1.9), roofMat);
  porchCanopy.position.set(0, 3.2, 4.4);
  const emergLight = new THREE.Mesh(
    new THREE.SphereGeometry(0.14, 8, 8),
    new THREE.MeshStandardMaterial({ color: 0xdc2626, emissive: 0xef4444, emissiveIntensity: 1.4 })
  );
  emergLight.position.set(0, 3.1, 3.55);
  group.add(ramp, railBar, railPost1, railPost2, porchCanopy, emergLight);

  const hospSignFramed = makeFramedSign(
    6.2,
    1.8,
    0.22,
    new THREE.MeshStandardMaterial({
      map: textures.hospitalSign,
      emissive: 0xffffff,
      emissiveMap: textures.hospitalSign,
      emissiveIntensity: 0.35,
    }),
    0x334155
  );
  hospSignFramed.group.position.set(0, 4.9, 3.66);

  const roofGroup = new THREE.Group();
  const roofL = new THREE.Mesh(new THREE.BoxGeometry(10.7, 0.22, 4.35), roofMat);
  roofL.position.set(0, 4.92, -1.62);
  roofL.rotation.x = -0.36;
  roofL.castShadow = true;
  const roofR = new THREE.Mesh(new THREE.BoxGeometry(10.7, 0.22, 4.35), roofMat);
  roofR.position.set(0, 4.92, 1.62);
  roofR.rotation.x = 0.36;
  roofR.castShadow = true;

  // Hospital Ridge Cap, White Fascia Trim, Side Gables, Vents & Roof Cross
  const ridgeCap = new THREE.Mesh(
    new THREE.BoxGeometry(10.78, 0.16, 0.34),
    new THREE.MeshStandardMaterial({ color: 0xb91c1c, roughness: 0.45, metalness: 0.3 })
  );
  ridgeCap.position.set(0, 5.74, 0);
  const fasciaF = new THREE.Mesh(new THREE.BoxGeometry(10.74, 0.16, 0.08), pvcFrameMat);
  fasciaF.position.set(0, 4.16, 3.68);
  const fasciaB = new THREE.Mesh(new THREE.BoxGeometry(10.74, 0.16, 0.08), pvcFrameMat);
  fasciaB.position.set(0, 4.16, -3.68);

  const hospGableShape = new THREE.Shape();
  hospGableShape.moveTo(-3.55, 0);
  hospGableShape.lineTo(3.55, 0);
  hospGableShape.lineTo(0, 1.48);
  hospGableShape.closePath();
  const hospGableGeo = new THREE.ShapeGeometry(hospGableShape);
  const gableL = new THREE.Mesh(hospGableGeo, pvcFrameMat);
  gableL.rotation.y = -Math.PI / 2;
  gableL.position.set(-5.05, 4.18, 0);
  const gableR = new THREE.Mesh(hospGableGeo, pvcFrameMat);
  gableR.rotation.y = Math.PI / 2;
  gableR.position.set(5.05, 4.18, 0);

  [-2.8, 2.8].forEach((vx) => {
    const ventBase = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.22, 0.55, 8), chromeSteelMat);
    ventBase.position.set(vx, 5.38, -0.95);
    const ventCap = new THREE.Mesh(new THREE.ConeGeometry(0.32, 0.18, 8), roofMat);
    ventCap.position.set(vx, 5.72, -0.95);
    roofGroup.add(ventBase, ventCap);
  });

  const roofCrossMat = new THREE.MeshStandardMaterial({
    color: 0xdc2626,
    emissive: 0xef4444,
    emissiveIntensity: 0.6,
    roughness: 0.35,
  });
  const roofCrossStand = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.14, 0.26), pvcFrameMat);
  roofCrossStand.position.set(0, 5.84, 0);
  const roofCrossV = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.9, 0.12), roofCrossMat);
  roofCrossV.position.set(0, 6.32, 0);
  const roofCrossH = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.28, 0.12), roofCrossMat);
  roofCrossH.position.set(0, 6.32, 0);

  const interiorCeiling = new THREE.Mesh(
    new THREE.PlaneGeometry(9.8, 6.7),
    new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.9, side: THREE.DoubleSide })
  );
  interiorCeiling.rotation.x = Math.PI / 2;
  interiorCeiling.position.set(0, 4.14, 0);

  roofGroup.add(roofL, roofR, ridgeCap, fasciaF, fasciaB, gableL, gableR, roofCrossStand, roofCrossV, roofCrossH, interiorCeiling);

  const light = new THREE.PointLight(0xe0f2fe, 7.5, 14, 1.4);
  light.position.set(0, 3.4, 0);

  group.add(
    floor,
    backWall,
    leftWall,
    rightWall,
    frontL,
    frontR,
    header,
    doorPivot,
    win1,
    win2,
    medCab,
    crossV,
    crossH,
    porch,
    hospSignFramed.group,
    roofGroup,
    light
  );
  return { group, roofGroup, doorPivot, light };
}

// Traditional Russian Village House / Izba (Fixed watertight log gables, foundation, porch canopy & framed glass windows)
export function createVillageHouse(
  textures: ProceduralTextures,
  roofColor = 0x5b342e
): { group: THREE.Group; winMat: THREE.MeshStandardMaterial } {
  const group = new THREE.Group();
  const logMat = new THREE.MeshStandardMaterial({ map: textures.izbaLog, roughness: 0.9 });
  const roofMat = new THREE.MeshStandardMaterial({ color: roofColor, roughness: 0.72 });
  const trimMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.72 });
  const stoneMat = new THREE.MeshStandardMaterial({ color: 0x57534e, roughness: 0.94 });
  const brickMat = new THREE.MeshStandardMaterial({ map: textures.brickWall, roughness: 0.9 });
  const woodMat = new THREE.MeshStandardMaterial({ map: textures.woodPlank, roughness: 0.88 });
  const winMat = new THREE.MeshStandardMaterial({
    color: 0xffd27d,
    emissive: 0xd97706,
    emissiveIntensity: 0.55,
    roughness: 0.25,
  });
  const glassMat = makeRealisticGlassMat(0xbae6fd, 0.44);

  // Stone Foundation Plinth
  const foundation = new THREE.Mesh(new THREE.BoxGeometry(5.86, 0.36, 5.46), stoneMat);
  foundation.position.set(0, 0.18, 0);
  foundation.receiveShadow = true;

  // Main Timber Log Walls
  const body = new THREE.Mesh(new THREE.BoxGeometry(5.6, 2.85, 5.2), logMat);
  body.position.set(0, 1.72, 0);
  body.castShadow = true;
  body.receiveShadow = true;

  // Watertight Triangular Gable Prism under Pitched Roof (no hollow gap!)
  const gableShape = new THREE.Shape();
  gableShape.moveTo(-2.6, 0);
  gableShape.lineTo(2.6, 0);
  gableShape.lineTo(0, 1.48);
  gableShape.closePath();
  const gableGeo = new THREE.ExtrudeGeometry(gableShape, { depth: 5.56, bevelEnabled: false });
  gableGeo.rotateY(Math.PI / 2);
  gableGeo.translate(-2.78, 3.12, 0);
  const gableMesh = new THREE.Mesh(gableGeo, logMat);
  gableMesh.castShadow = true;

  // Sloped Roof + Ridge Beam + Overhangs
  const roofL = new THREE.Mesh(new THREE.BoxGeometry(6.35, 0.22, 3.45), roofMat);
  roofL.position.set(0, 3.82, -1.28);
  roofL.rotation.x = -0.52;
  roofL.castShadow = true;

  const roofR = new THREE.Mesh(new THREE.BoxGeometry(6.35, 0.22, 3.45), roofMat);
  roofR.position.set(0, 3.82, 1.28);
  roofR.rotation.x = 0.52;
  roofR.castShadow = true;

  const ridgeCap = new THREE.Mesh(new THREE.BoxGeometry(6.4, 0.14, 0.26), roofMat);
  ridgeCap.position.set(0, 4.62, 0);

  const chimney = new THREE.Mesh(new THREE.BoxGeometry(0.65, 1.5, 0.65), brickMat);
  chimney.position.set(1.4, 4.45, -0.8);
  chimney.castShadow = true;

  // Front Entrance Door + Handle + Stepped Covered Porch
  const doorFrame = new THREE.Mesh(new THREE.BoxGeometry(1.26, 2.15, 0.14), trimMat);
  doorFrame.position.set(-1.3, 1.42, 2.61);
  const door = new THREE.Mesh(
    new THREE.BoxGeometry(1.06, 2.02, 0.18),
    new THREE.MeshStandardMaterial({ color: 0x3b2618, roughness: 0.85 })
  );
  door.position.set(-1.3, 1.38, 2.63);
  const doorHandle = new THREE.Mesh(
    new THREE.BoxGeometry(0.08, 0.18, 0.12),
    new THREE.MeshStandardMaterial({ color: 0xfacc15, metalness: 0.8, roughness: 0.3 })
  );
  doorHandle.position.set(-0.92, 1.32, 2.72);

  const porch = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.3, 1.35), woodMat);
  porch.position.set(-1.3, 0.15, 3.25);
  const porchStep = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.15, 0.45), woodMat);
  porchStep.position.set(-1.3, 0.075, 4.05);
  const porchCanopy = new THREE.Mesh(new THREE.BoxGeometry(2.3, 0.14, 1.45), roofMat);
  porchCanopy.position.set(-1.3, 2.7, 3.3);
  porchCanopy.rotation.x = 0.22;
  [-2.25, -0.35].forEach((px) => {
    const post = new THREE.Mesh(new THREE.BoxGeometry(0.11, 2.4, 0.11), trimMat);
    post.position.set(px, 1.45, 3.82);
    group.add(post);
  });

  // Realistic Framed Multi-Pane Glass Windows (Front, Both Sides & Back)
  const frontWin = makeRealisticWindow(1.48, 1.24, trimMat, winMat, glassMat, 0xfef3c7);
  frontWin.position.set(1.22, 1.82, 2.66);

  const sideWinR = makeRealisticWindow(1.28, 1.12, trimMat, winMat, glassMat, 0xfef3c7);
  sideWinR.rotation.y = Math.PI / 2;
  sideWinR.position.set(2.86, 1.82, 0);

  const sideWinL = makeRealisticWindow(1.28, 1.12, trimMat, winMat, glassMat, 0xfef3c7);
  sideWinL.rotation.y = -Math.PI / 2;
  sideWinL.position.set(-2.86, 1.82, 0);

  const backWin = makeRealisticWindow(1.36, 1.12, trimMat, winMat, glassMat, 0xfef3c7);
  backWin.rotation.y = Math.PI;
  backWin.position.set(0, 1.82, -2.66);

  group.add(
    foundation,
    body,
    gableMesh,
    roofL,
    roofR,
    ridgeCap,
    chimney,
    doorFrame,
    door,
    doorHandle,
    porch,
    porchStep,
    porchCanopy,
    frontWin,
    sideWinR,
    sideWinL,
    backWin
  );
  return { group, winMat };
}

// Protagonist's Walkable Home (Дом ГГ с дверью, реалистичными окнами, кроватью и сейфом)
export function createPlayerHome(textures: ProceduralTextures): {
  group: THREE.Group;
  roofGroup: THREE.Group;
  doorPivot: THREE.Group;
  winMat: THREE.MeshStandardMaterial;
  interiorLight: THREE.PointLight;
} {
  const group = new THREE.Group();
  const logMat = new THREE.MeshStandardMaterial({ map: textures.izbaLog, roughness: 0.88 });
  const roofMat = new THREE.MeshStandardMaterial({ color: 0x1e4d38, roughness: 0.65, metalness: 0.25 });
  const floorMat = new THREE.MeshStandardMaterial({ map: textures.woodPlank, roughness: 0.82 });
  const metalMat = new THREE.MeshStandardMaterial({ color: 0x27272a, roughness: 0.35, metalness: 0.8 });
  const trimMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.68 });
  const winMat = new THREE.MeshStandardMaterial({
    color: 0xfef08a,
    emissive: 0xea580c,
    emissiveIntensity: 0.65,
  });
  const glassMat = makeRealisticGlassMat(0xbae6fd, 0.45);

  // Walkable floor (8m x 6.5m)
  const floor = new THREE.Mesh(new THREE.BoxGeometry(8, 0.2, 6.5), floorMat);
  floor.position.set(0, 0.1, 0);
  floor.receiveShadow = true;

  // Hollow Walls with front doorway
  const backWall = new THREE.Mesh(new THREE.BoxGeometry(8, 3.6, 0.25), logMat);
  backWall.position.set(0, 1.9, -3.15);
  backWall.castShadow = true;
  const leftWall = new THREE.Mesh(new THREE.BoxGeometry(0.25, 3.6, 6.5), logMat);
  leftWall.position.set(-3.9, 1.9, 0);
  leftWall.castShadow = true;
  const rightWall = new THREE.Mesh(new THREE.BoxGeometry(0.25, 3.6, 6.5), logMat);
  rightWall.position.set(3.9, 1.9, 0);
  rightWall.castShadow = true;

  const frontL = new THREE.Mesh(new THREE.BoxGeometry(2.8, 3.6, 0.25), logMat);
  frontL.position.set(-2.6, 1.9, 3.15);
  frontL.castShadow = true;
  const frontR = new THREE.Mesh(new THREE.BoxGeometry(2.8, 3.6, 0.25), logMat);
  frontR.position.set(2.6, 1.9, 3.15);
  frontR.castShadow = true;
  const header = new THREE.Mesh(new THREE.BoxGeometry(2.4, 1.2, 0.25), logMat);
  header.position.set(0, 3.1, 3.15);

  // Hinged Entrance Door in Home (pivots on left jamb x = -1.15, z = 3.15)
  const doorPivot = new THREE.Group();
  doorPivot.position.set(-1.15, 0.2, 3.15);
  const doorLeaf = new THREE.Mesh(
    new THREE.BoxGeometry(2.26, 2.52, 0.14),
    new THREE.MeshStandardMaterial({ color: 0x4b3523, roughness: 0.78 })
  );
  doorLeaf.position.set(1.13, 1.26, 0);
  doorLeaf.castShadow = true;
  const doorGlass = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.9, 0.16), glassMat);
  doorGlass.position.set(1.13, 1.72, 0);
  const doorHandle = new THREE.Mesh(
    new THREE.BoxGeometry(0.14, 0.24, 0.22),
    new THREE.MeshStandardMaterial({ color: 0xfacc15, metalness: 0.85, roughness: 0.25 })
  );
  doorHandle.position.set(1.98, 1.15, 0);
  doorPivot.add(doorLeaf, doorGlass, doorHandle);

  // Realistic Framed Glass Windows on Front & Sides
  const win1 = makeRealisticWindow(1.5, 1.18, trimMat, winMat, glassMat, 0xfef3c7);
  win1.position.set(-2.55, 1.9, 3.28);
  const win2 = makeRealisticWindow(1.5, 1.18, trimMat, winMat, glassMat, 0xfef3c7);
  win2.position.set(2.55, 1.9, 3.28);
  const sideWinR = makeRealisticWindow(1.35, 1.12, trimMat, winMat, glassMat, 0xfef3c7);
  sideWinR.rotation.y = Math.PI / 2;
  sideWinR.position.set(4.04, 1.9, 0);

  // Interior Bed (left rear)
  const bedFrame = new THREE.Mesh(
    new THREE.BoxGeometry(1.7, 0.45, 2.3),
    new THREE.MeshStandardMaterial({ color: 0x451a03, roughness: 0.85 })
  );
  bedFrame.position.set(-2.6, 0.42, -1.7);
  const blanket = new THREE.Mesh(
    new THREE.BoxGeometry(1.58, 0.24, 1.85),
    new THREE.MeshStandardMaterial({ color: 0x991b1b, roughness: 0.9 })
  );
  blanket.position.set(-2.6, 0.72, -1.5);
  const pillow = new THREE.Mesh(
    new THREE.BoxGeometry(1.0, 0.16, 0.45),
    new THREE.MeshStandardMaterial({ color: 0xf8fafc })
  );
  pillow.position.set(-2.6, 0.76, -2.5);

  // Cash Safe (Сейф) in right rear
  const safeBox = new THREE.Mesh(new THREE.BoxGeometry(0.95, 1.25, 0.85), metalMat);
  safeBox.position.set(2.9, 0.82, -2.4);
  safeBox.castShadow = true;
  const safeWheel = new THREE.Mesh(
    new THREE.TorusGeometry(0.16, 0.03, 6, 12),
    new THREE.MeshStandardMaterial({ color: 0xfacc15, metalness: 0.9, roughness: 0.2 })
  );
  safeWheel.position.set(2.9, 0.9, -1.96);

  // Table + Old CRT TV + Fridge
  const table = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.8, 1.0), floorMat);
  table.position.set(0.3, 0.5, -2.1);
  const tv = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.65, 0.6), metalMat);
  tv.position.set(0.3, 1.22, -2.15);
  const tvScreen = new THREE.Mesh(
    new THREE.BoxGeometry(0.62, 0.46, 0.05),
    new THREE.MeshStandardMaterial({ color: 0x38bdf8, emissive: 0x0284c7, emissiveIntensity: 0.5 })
  );
  tvScreen.position.set(0.3, 1.22, -1.84);

  const fridge = new THREE.Mesh(
    new THREE.BoxGeometry(0.95, 1.95, 0.85),
    new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.35 })
  );
  fridge.position.set(3.15, 1.15, 0.8);

  // Exterior Porch + Signboard
  const porch = new THREE.Mesh(new THREE.BoxGeometry(4.2, 0.22, 1.6), floorMat);
  porch.position.set(0, 0.11, 3.95);

  const homeSignFramed = makeFramedSign(
    3.8,
    1.35,
    0.16,
    new THREE.MeshStandardMaterial({
      map: textures.homeSign,
      emissive: 0xf59e0b,
      emissiveMap: textures.homeSign,
      emissiveIntensity: 0.25,
    }),
    0x292524
  );
  homeSignFramed.group.position.set(0, 4.18, 3.35);

  const roofGroup = new THREE.Group();
  const roofL = new THREE.Mesh(new THREE.BoxGeometry(8.8, 0.22, 4.1), roofMat);
  roofL.position.set(0, 4.45, -1.55);
  roofL.rotation.x = -0.38;
  roofL.castShadow = true;
  const roofR = new THREE.Mesh(new THREE.BoxGeometry(8.8, 0.22, 4.1), roofMat);
  roofR.position.set(0, 4.45, 1.55);
  roofR.rotation.x = 0.38;
  roofR.castShadow = true;
  roofGroup.add(roofL, roofR);

  const interiorLight = new THREE.PointLight(0xfde68a, 6.5, 12, 1.4);
  interiorLight.position.set(0, 3.1, 0);

  group.add(
    floor,
    backWall,
    leftWall,
    rightWall,
    frontL,
    frontR,
    header,
    doorPivot,
    win1,
    win2,
    sideWinR,
    bedFrame,
    blanket,
    pillow,
    safeBox,
    safeWheel,
    table,
    tv,
    tvScreen,
    fridge,
    porch,
    homeSignFramed.group,
    roofGroup,
    interiorLight
  );
  return { group, roofGroup, doorPivot, winMat, interiorLight };
}

export interface GreenhouseRig {
  group: THREE.Group;
  doorPivot: THREE.Group;
  roofGroup: THREE.Group;
  waterSprayGroup: THREE.Group;
  ventPivot: THREE.Group;
  polyMat: THREE.MeshStandardMaterial;
  growLampMat: THREE.MeshStandardMaterial;
  growLight: THREE.PointLight;
  soilMats: THREE.MeshStandardMaterial[];
  plants: {
    sprout: THREE.Group;
    growing: THREE.Group;
    mature: THREE.Group;
  }[];
}

// Upgraded Arched Polycarbonate Greenhouse (Single DoubleSide glazing pass — zero z-fighting, steel door frame, purlins, auto-drip)
export function createGreenhousePlot(textures: ProceduralTextures): GreenhouseRig {
  const group = new THREE.Group();
  const woodMat = new THREE.MeshStandardMaterial({ map: textures.woodPlank, roughness: 0.9 });
  const steelMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.4, metalness: 0.75 });
  const polyMat = new THREE.MeshStandardMaterial({
    map: textures.polycarbonateTex,
    color: 0xdffef0,
    roughness: 0.14,
    metalness: 0.12,
    transparent: true,
    opacity: 0.34,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
  const normalizeGableUvs = (geo: THREE.ShapeGeometry) => {
    const uv = geo.attributes.uv;
    if (!uv) return geo;
    for (let i = 0; i < uv.count; i++) {
      const u = (uv.getX(i) + 2.84) / 5.68;
      const v = uv.getY(i) / 4.15;
      uv.setXY(i, u, v);
    }
    uv.needsUpdate = true;
    return geo;
  };
  const pathMat = new THREE.MeshStandardMaterial({ color: 0x57534e, roughness: 0.94 });
  const hoseMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.72 });
  const leafLight = new THREE.MeshStandardMaterial({ color: 0x4d7c0f, roughness: 0.78 });
  const leafLush = new THREE.MeshStandardMaterial({ color: 0x15803d, roughness: 0.72 });
  const budMat = new THREE.MeshStandardMaterial({
    color: 0xa3e635,
    emissive: 0x365314,
    emissiveIntensity: 0.35,
    roughness: 0.65,
  });
  const growLampMat = new THREE.MeshStandardMaterial({
    color: 0xf5d0fe,
    emissive: 0xd946ef,
    emissiveIntensity: 1.15,
    roughness: 0.2,
  });

  // Base foundation & central gravel walkway (5.8m wide x 4.4m deep) + West utility apron
  const basePad = new THREE.Mesh(new THREE.BoxGeometry(5.86, 0.14, 4.46), pathMat);
  basePad.position.set(0, 0.07, 0);
  basePad.receiveShadow = true;
  const westApron = new THREE.Mesh(new THREE.BoxGeometry(1.75, 0.1, 2.45), pathMat);
  westApron.position.set(-3.75, 0.05, 0.88);
  westApron.receiveShadow = true;
  group.add(westApron);

  // Arched polycarbonate front/back gable walls (DoubleSide glazing, cleanly inset inside frame)
  const gableShape = new THREE.Shape();
  gableShape.moveTo(-2.82, 0);
  gableShape.lineTo(-2.82, 1.24);
  gableShape.absarc(0, 1.24, 2.82, Math.PI, 0, true);
  gableShape.lineTo(2.82, 0);
  gableShape.closePath();
  const backGableGeo = normalizeGableUvs(new THREE.ShapeGeometry(gableShape));
  const backWall = new THREE.Mesh(backGableGeo, polyMat);
  backWall.position.set(0, 0.14, -2.14);
  backWall.rotation.y = Math.PI;
  backWall.renderOrder = 2;

  const frontGableShape = new THREE.Shape();
  frontGableShape.moveTo(-2.82, 0);
  frontGableShape.lineTo(-2.82, 1.24);
  frontGableShape.absarc(0, 1.24, 2.82, Math.PI, 0, true);
  frontGableShape.lineTo(2.82, 0);
  frontGableShape.closePath();
  const doorHole = new THREE.Path();
  doorHole.moveTo(-0.88, 0);
  doorHole.lineTo(0.88, 0);
  doorHole.lineTo(0.88, 1.98);
  doorHole.lineTo(-0.88, 1.98);
  doorHole.closePath();
  frontGableShape.holes.push(doorHole);
  const frontGableGeo = normalizeGableUvs(new THREE.ShapeGeometry(frontGableShape));
  const frontWall = new THREE.Mesh(frontGableGeo, polyMat);
  frontWall.position.set(0, 0.14, 2.135);
  frontWall.renderOrder = 2;

  const frontL = new THREE.Mesh(new THREE.BoxGeometry(0.1, 1.96, 0.12), steelMat);
  frontL.position.set(-0.88, 1.12, 2.18);
  const frontR = new THREE.Mesh(new THREE.BoxGeometry(0.1, 1.96, 0.12), steelMat);
  frontR.position.set(0.88, 1.12, 2.18);
  const frontHeader = new THREE.Mesh(new THREE.BoxGeometry(1.86, 0.1, 0.12), steelMat);
  frontHeader.position.set(0, 2.1, 2.18);

  // Steel bottom sills & vertical mullions along sides so polycarbonate panels sit inside crisp frames
  [-2.86, 2.86].forEach((sx) => {
    const sill = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.1, 4.38), steelMat);
    sill.position.set(sx, 0.17, 0);
    const eaveRail = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.08, 4.38), steelMat);
    eaveRail.position.set(sx, 1.39, 0);
    group.add(sill, eaveRail);
    for (let mz = -2.14; mz <= 2.15; mz += 1.07) {
      const post = new THREE.Mesh(new THREE.BoxGeometry(0.07, 1.24, 0.07), steelMat);
      post.position.set(sx, 0.77, mz);
      group.add(post);
    }
  });

  // Climate Sensor Panel beside Door
  const sensorBox = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.38, 0.1), steelMat);
  sensorBox.position.set(1.16, 1.45, 2.24);
  const sensorScreen = new THREE.Mesh(
    new THREE.PlaneGeometry(0.2, 0.16),
    new THREE.MeshStandardMaterial({ color: 0x052e16, emissive: 0x4ade80, emissiveIntensity: 0.8 })
  );
  sensorScreen.position.set(1.16, 1.5, 2.3);
  group.add(frontWall, sensorBox, sensorScreen);

  // Hinged Steel-Framed Polycarbonate Door cleanly offset in Z from gable wall
  const doorPivot = new THREE.Group();
  doorPivot.position.set(-0.82, 0.14, 2.24);
  const dStileL = new THREE.Mesh(new THREE.BoxGeometry(0.065, 1.92, 0.065), steelMat);
  dStileL.position.set(0.032, 0.96, 0);
  const dStileR = new THREE.Mesh(new THREE.BoxGeometry(0.065, 1.92, 0.065), steelMat);
  dStileR.position.set(1.608, 0.96, 0);
  const dRailT = new THREE.Mesh(new THREE.BoxGeometry(1.64, 0.065, 0.065), steelMat);
  dRailT.position.set(0.82, 1.888, 0);
  const dRailM = new THREE.Mesh(new THREE.BoxGeometry(1.56, 0.05, 0.06), steelMat);
  dRailM.position.set(0.82, 0.92, 0);
  const dRailB = new THREE.Mesh(new THREE.BoxGeometry(1.64, 0.07, 0.065), steelMat);
  dRailB.position.set(0.82, 0.035, 0);
  const doorGlass = new THREE.Mesh(new THREE.PlaneGeometry(1.52, 1.8), polyMat);
  doorGlass.position.set(0.82, 0.96, 0.005);
  doorGlass.renderOrder = 3;
  const doorLatch = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.2, 0.12), steelMat);
  doorLatch.position.set(1.52, 0.96, 0);
  doorPivot.add(dStileL, dStileR, dRailT, dRailM, dRailB, doorGlass, doorLatch);

  // Arched Steel Ribs + Longitudinal Purlins + Side Panes + Polycarbonate Arch Roof
  const roofGroup = new THREE.Group();
  for (let rz = -2.14; rz <= 2.15; rz += 1.07) {
    const arch = new THREE.Mesh(new THREE.TorusGeometry(2.89, 0.055, 6, 18, Math.PI), steelMat);
    arch.position.set(0, 1.39, rz);
    roofGroup.add(arch);
  }
  [-1.05, 0, 1.05].forEach((pa) => {
    const purlin = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.055, 4.34), steelMat);
    purlin.position.set(Math.sin(pa) * 2.89, 1.39 + Math.cos(pa) * 2.89, 0);
    roofGroup.add(purlin);
  });
  [-2.85, 2.85].forEach((sx) => {
    const sidePaneOut = new THREE.Mesh(new THREE.PlaneGeometry(4.22, 1.15), polyMat);
    sidePaneOut.rotation.y = sx < 0 ? -Math.PI / 2 : Math.PI / 2;
    sidePaneOut.position.set(sx, 0.77, 0);
    sidePaneOut.renderOrder = 2;
    group.add(sidePaneOut);
  });
  const archGeo = new THREE.CylinderGeometry(2.85, 2.85, 4.22, 22, 1, true, Math.PI / 2, Math.PI);
  const archShellOut = new THREE.Mesh(archGeo, polyMat);
  archShellOut.rotation.x = Math.PI / 2;
  archShellOut.position.set(0, 1.39, 0);
  archShellOut.renderOrder = 2;
  roofGroup.add(archShellOut);

  const ventPivot = new THREE.Group();
  ventPivot.position.set(0, 4.26, -0.45);
  const ventFrame = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.08, 0.9), steelMat);
  ventFrame.position.set(0, 0, 0.45);
  const ventPane = new THREE.Mesh(new THREE.PlaneGeometry(1.0, 0.76), polyMat);
  ventPane.rotation.x = -Math.PI / 2;
  ventPane.position.set(0, 0.03, 0.45);
  ventPane.renderOrder = 3;
  ventPivot.add(ventFrame, ventPane);
  roofGroup.add(ventPivot);

  // Overhead Irrigation Pipe, Full-Spectrum Grow Lamps & Drip Hoses
  const pipe = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 4.0, 8), steelMat);
  pipe.rotation.x = Math.PI / 2;
  pipe.position.set(0, 2.55, 0);
  group.add(pipe);

  [-0.95, 0.95].forEach((lz) => {
    const lampHood = new THREE.Mesh(new THREE.BoxGeometry(2.9, 0.08, 0.24), steelMat);
    lampHood.position.set(0, 2.28, lz);
    const lampTube = new THREE.Mesh(new THREE.BoxGeometry(2.72, 0.05, 0.14), growLampMat);
    lampTube.position.set(0, 2.23, lz);
    group.add(lampHood, lampTube);
  });
  const growLight = new THREE.PointLight(0xe879f9, 4.5, 9, 1.5);
  growLight.position.set(0, 2.15, 0);
  group.add(growLight);

  const waterSprayGroup = new THREE.Group();
  const dropMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.75 });
  const slotCoords: [number, number][] = [
    [-1.72, -0.95],
    [1.72, -0.95],
    [-1.72, 0.95],
    [1.72, 0.95],
  ];
  slotCoords.forEach(([sx, sz]) => {
    const nozzle = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.04, 0.14, 6), steelMat);
    nozzle.position.set(sx * 0.75, 2.38, sz);
    // Drip irrigation line along each bed
    const dripPipe = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 1.35, 6), hoseMat);
    dripPipe.rotation.z = Math.PI / 2;
    dripPipe.position.set(sx, 0.41, sz);
    group.add(nozzle, dripPipe);
    for (let d = 0; d < 6; d++) {
      const drop = new THREE.Mesh(new THREE.SphereGeometry(0.035, 5, 5), dropMat);
      drop.position.set(sx + (d - 2.5) * 0.16, 0.6 + d * 0.32, sz + ((d % 2) - 0.5) * 0.25);
      waterSprayGroup.add(drop);
    }
  });
  waterSprayGroup.visible = false;

  // Raised Steel Stand + Blue Rainwater Barrel + Fertilizer Sack + Hashish Press Table (clear of west wall)
  const standFrame = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.45, 0.92), steelMat);
  standFrame.position.set(-3.75, 0.225, 1.5);
  const barrel = new THREE.Mesh(
    new THREE.CylinderGeometry(0.42, 0.42, 1.05, 12),
    new THREE.MeshStandardMaterial({ color: 0x1d4ed8, roughness: 0.45 })
  );
  barrel.position.set(-3.75, 0.95, 1.5);
  barrel.castShadow = true;

  const feedPipe = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.9, 6), hoseMat);
  feedPipe.rotation.z = Math.PI / 2;
  feedPipe.position.set(-3.3, 0.62, 1.5);

  const pressTable = new THREE.Mesh(new THREE.BoxGeometry(1.05, 0.72, 0.8), woodMat);
  pressTable.position.set(-3.75, 0.36, 0.25);
  const canBody = new THREE.Mesh(
    new THREE.CylinderGeometry(0.16, 0.18, 0.32, 10),
    new THREE.MeshStandardMaterial({ color: 0x2563eb, roughness: 0.4, metalness: 0.5 })
  );
  canBody.position.set(-3.75, 0.88, 0.25);
  const fertBag = new THREE.Mesh(
    new THREE.BoxGeometry(0.45, 0.22, 0.36),
    new THREE.MeshStandardMaterial({ color: 0x3f6212, roughness: 0.9 })
  );
  fertBag.position.set(-3.75, 0.83, -0.02);

  const soilMats: THREE.MeshStandardMaterial[] = [];
  const plants = slotCoords.map(([sx, sz]) => {
    const bedBox = new THREE.Mesh(new THREE.BoxGeometry(1.54, 0.26, 1.45), woodMat);
    bedBox.position.set(sx, 0.22, sz);
    bedBox.receiveShadow = true;
    const sMat = new THREE.MeshStandardMaterial({ map: textures.gardenSoil, color: 0xffffff, roughness: 0.95 });
    soilMats.push(sMat);
    const soilMesh = new THREE.Mesh(new THREE.BoxGeometry(1.38, 0.08, 1.28), sMat);
    soilMesh.position.set(sx, 0.35, sz);
    group.add(bedBox, soilMesh);

    const slotGroup = new THREE.Group();
    slotGroup.position.set(sx, 0.38, sz);

    const sprout = new THREE.Group();
    const sStem = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.03, 0.28, 6), leafLight);
    sStem.position.y = 0.14;
    const sLeaf1 = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.03, 0.08), leafLight);
    sLeaf1.position.set(0, 0.26, 0);
    sLeaf1.rotation.y = 0.5;
    sprout.add(sStem, sLeaf1);
    sprout.visible = false;

    const growing = new THREE.Group();
    const gStem = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.055, 0.65, 6), leafLush);
    gStem.position.y = 0.32;
    growing.add(gStem);
    for (let i = 0; i < 5; i++) {
      const frond = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.04, 0.11), leafLush);
      frond.position.set(0, 0.42 + (i % 2) * 0.14, 0);
      frond.rotation.y = (i * Math.PI) / 2.5;
      frond.rotation.z = 0.25;
      growing.add(frond);
    }
    growing.visible = false;

    const mature = new THREE.Group();
    const mStem = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.075, 1.15, 8), leafLush);
    mStem.position.y = 0.57;
    mature.add(mStem);
    for (let i = 0; i < 7; i++) {
      const leaf = new THREE.Mesh(new THREE.BoxGeometry(0.72, 0.05, 0.15), leafLush);
      leaf.position.set(0, 0.52 + (i % 3) * 0.22, 0);
      leaf.rotation.y = (i * Math.PI) / 3.5;
      leaf.rotation.z = 0.22;
      mature.add(leaf);
    }
    for (let b = 0; b < 4; b++) {
      const bud = new THREE.Mesh(new THREE.DodecahedronGeometry(0.11, 0), budMat);
      bud.position.set(Math.cos(b * 1.6) * 0.14, 0.95 + (b % 2) * 0.18, Math.sin(b * 1.6) * 0.14);
      mature.add(bud);
    }
    mature.visible = false;

    slotGroup.add(sprout, growing, mature);
    group.add(slotGroup);
    return { sprout, growing, mature };
  });

  group.add(
    basePad,
    backWall,
    frontL,
    frontR,
    frontHeader,
    doorPivot,
    roofGroup,
    waterSprayGroup,
    standFrame,
    barrel,
    feedPipe,
    pressTable,
    canBody,
    fertBag
  );
  return { group, doorPivot, roofGroup, waterSprayGroup, ventPivot, polyMat, growLampMat, growLight, soilMats, plants };
}

// Detailed Wagon Depot behind Selpo Village (Вагонное депо: кран-балка, смотровая яма, сварочный пост, вагон РЖД, тупик)
export function createWagonDepot(textures: ProceduralTextures): THREE.Group {
  const group = new THREE.Group();
  const brickMat = new THREE.MeshStandardMaterial({ map: textures.brickWall, roughness: 0.9 });
  const roofMat = new THREE.MeshStandardMaterial({ color: 0x3f3f46, roughness: 0.55, metalness: 0.5 });
  const steelMat = new THREE.MeshStandardMaterial({ color: 0x71717a, roughness: 0.35, metalness: 0.85 });
  const darkSteel = new THREE.MeshStandardMaterial({ color: 0x27272a, roughness: 0.45, metalness: 0.78 });
  const craneYellow = new THREE.MeshStandardMaterial({ color: 0xeab308, roughness: 0.42, metalness: 0.45 });
  const redStopMat = new THREE.MeshStandardMaterial({ color: 0xb91c1c, roughness: 0.65 });
  const sleeperMat = new THREE.MeshStandardMaterial({ color: 0x291e14, roughness: 0.92 });
  const wagonMat = new THREE.MeshStandardMaterial({ map: textures.wagonSide, roughness: 0.78 });
  const signMat = new THREE.MeshStandardMaterial({
    map: textures.depotSign,
    emissive: 0xd97706,
    emissiveMap: textures.depotSign,
    emissiveIntensity: 0.5,
  });

  // Concrete apron under branch spur (world z = -59.8 -> local z = +3.2) + inspection pit under shed
  const spurApron = new THREE.Mesh(
    new THREE.BoxGeometry(24.0, 0.06, 2.8),
    new THREE.MeshStandardMaterial({
      color: 0x3b3834,
      roughness: 0.96,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
    })
  );
  spurApron.position.set(0, 0.03, 3.2);
  spurApron.receiveShadow = true;
  group.add(spurApron);

  // Concrete Shed Floor + Recessed Inspection Pit (Смотровая яма)
  const shedFloor = new THREE.Mesh(
    new THREE.BoxGeometry(11.4, 0.12, 6.2),
    new THREE.MeshStandardMaterial({
      color: 0x44403c,
      roughness: 0.94,
      polygonOffset: true,
      polygonOffsetFactor: -2,
      polygonOffsetUnits: -2,
    })
  );
  shedFloor.position.set(0, 0.06, 0);
  shedFloor.receiveShadow = true;
  const pitStripe = new THREE.Mesh(
    new THREE.BoxGeometry(7.2, 0.03, 1.35),
    new THREE.MeshStandardMaterial({ color: 0x09090b, roughness: 0.98 })
  );
  pitStripe.position.set(0.5, 0.125, -0.5);
  group.add(shedFloor, pitStripe);

  // Brick Depot Shed with Steel Support Columns & Overhead Yellow Gantry Crane (Кран-балка)
  const backWall = new THREE.Mesh(new THREE.BoxGeometry(11.5, 4.6, 0.35), brickMat);
  backWall.position.set(0, 2.3, -3.2);
  backWall.castShadow = true;
  const sideL = new THREE.Mesh(new THREE.BoxGeometry(0.35, 4.6, 6.4), brickMat);
  sideL.position.set(-5.6, 2.3, 0);
  const sideR = new THREE.Mesh(new THREE.BoxGeometry(0.35, 4.6, 6.4), brickMat);
  sideR.position.set(5.6, 2.3, 0);
  const frontHeader = new THREE.Mesh(new THREE.BoxGeometry(11.5, 0.85, 0.32), brickMat);
  frontHeader.position.set(0, 4.2, 3.15);
  const roof = new THREE.Mesh(new THREE.BoxGeometry(12.2, 0.28, 7.0), roofMat);
  roof.position.set(0, 4.72, 0);
  roof.castShadow = true;

  const craneBridge = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.36, 5.8), craneYellow);
  craneBridge.position.set(0.8, 3.9, 0);
  const craneTrolley = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.3, 0.75), darkSteel);
  craneTrolley.position.set(0.8, 3.68, -0.2);
  const hoistCable = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 1.2, 6), steelMat);
  hoistCable.position.set(0.8, 3.0, -0.2);
  const craneHook = new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.03, 6, 12, Math.PI * 1.4), craneYellow);
  craneHook.position.set(0.8, 2.36, -0.2);
  group.add(craneBridge, craneTrolley, hoistCable, craneHook);

  // Welding Cart (Oxygen + Acetylene Cylinders), Tool Workbench & Industrial Enamel Lamps
  const weldCart = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.14, 0.55), darkSteel);
  weldCart.position.set(-4.3, 0.22, -2.2);
  const cylOxy = new THREE.Mesh(
    new THREE.CylinderGeometry(0.12, 0.12, 1.25, 10),
    new THREE.MeshStandardMaterial({ color: 0x0284c7, roughness: 0.45 })
  );
  cylOxy.position.set(-4.44, 0.86, -2.2);
  const cylAcet = new THREE.Mesh(
    new THREE.CylinderGeometry(0.12, 0.12, 1.15, 10),
    new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.45 })
  );
  cylAcet.position.set(-4.16, 0.81, -2.2);

  const workBench = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.88, 0.78), darkSteel);
  workBench.position.set(3.2, 0.44, -2.45);
  const benchTop = new THREE.Mesh(
    new THREE.BoxGeometry(2.5, 0.08, 0.84),
    new THREE.MeshStandardMaterial({ map: textures.woodPlank, roughness: 0.85 })
  );
  benchTop.position.set(3.2, 0.9, -2.45);

  [-2.6, 2.6].forEach((lx) => {
    const shade = new THREE.Mesh(new THREE.ConeGeometry(0.32, 0.24, 10, 1, true), darkSteel);
    shade.position.set(lx, 4.1, -0.4);
    const bulb = new THREE.Mesh(
      new THREE.SphereGeometry(0.11, 8, 8),
      new THREE.MeshStandardMaterial({ color: 0xfef08a, emissive: 0xfbbf24, emissiveIntensity: 1.5 })
    );
    bulb.position.set(lx, 4.02, -0.4);
    group.add(shade, bulb);
  });
  group.add(weldCart, cylOxy, cylAcet, workBench, benchTop);

  // Red Railway Buffer Stop (Тупиковый упор) at east end of depot track
  const bufferCross = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.34, 2.1), redStopMat);
  bufferCross.position.set(12.2, 0.78, 3.2);
  const bufferLegL = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.14, 0.14), redStopMat);
  bufferLegL.position.set(11.75, 0.44, 2.35);
  bufferLegL.rotation.z = 0.62;
  const bufferLegR = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.14, 0.14), redStopMat);
  bufferLegR.position.set(11.75, 0.44, 4.05);
  bufferLegR.rotation.z = 0.62;
  group.add(bufferCross, bufferLegL, bufferLegR);

  // Detailed RZD Railway Freight Wagon on Tracks (ribs, sliding door, end ladder, buffers, brake wheel)
  const wagonBody = new THREE.Mesh(new THREE.BoxGeometry(7.2, 2.4, 2.6), wagonMat);
  wagonBody.position.set(-1.5, 1.8, 3.2);
  wagonBody.castShadow = true;
  const wagonRoof = new THREE.Mesh(new THREE.BoxGeometry(7.4, 0.22, 2.75), roofMat);
  wagonRoof.position.set(-1.5, 3.08, 3.2);
  const cargoDoor = new THREE.Mesh(new THREE.BoxGeometry(2.1, 2.05, 0.12), darkSteel);
  cargoDoor.position.set(-1.5, 1.78, 4.49);
  const doorBar = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 1.9, 6), craneYellow);
  doorBar.position.set(-0.6, 1.78, 4.58);
  const brakeWheel = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.03, 6, 12), craneYellow);
  brakeWheel.rotation.y = Math.PI / 2;
  brakeWheel.position.set(2.16, 1.55, 3.7);
  group.add(cargoDoor, doorBar, brakeWheel);

  // Steel end ladder on wagon + spring buffers
  [-5.16, 2.16].forEach((bx) => {
    [-0.7, 0.7].forEach((bz) => {
      const buf = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.36, 8), darkSteel);
      buf.rotation.z = Math.PI / 2;
      buf.position.set(bx, 1.05, 3.2 + bz);
      group.add(buf);
    });
  });
  [-2.6, 0.1].forEach((bogX) => {
    [-1.08, 1.08].forEach((bogZ) => {
      const bogieFrame = new THREE.Mesh(new THREE.BoxGeometry(2.05, 0.26, 0.18), darkSteel);
      bogieFrame.position.set(bogX, 0.44, 3.2 + bogZ);
      group.add(bogieFrame);
    });
  });

  [-3.8, -1.5, 1.0].forEach((wx) => {
    [-0.95, 0.95].forEach((wz) => {
      const wheel = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.36, 0.16, 12), steelMat);
      wheel.rotation.x = Math.PI / 2;
      wheel.position.set(wx, 0.42, 3.2 + wz);
      group.add(wheel);
    });
  });

  // Solidly mounted double-sided signboard above front fascia beam (no roof clipping, readable from both sides!)
  [-2.1, 2.1].forEach((sx) => {
    const signStrut = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.86, 0.14), darkSteel);
    signStrut.position.set(sx, 5.18, 3.55);
    const arm = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.12, 0.56), darkSteel);
    arm.position.set(sx, 4.88, 3.3);
    group.add(signStrut, arm);
  });
  const depotFramed = makeFramedSign(6.4, 1.75, 0.22, signMat, 0x1f2421);
  const backFace = new THREE.Mesh(new THREE.PlaneGeometry(6.4, 1.75), signMat);
  backFace.position.z = -(0.22 * 0.5 + 0.015);
  backFace.rotation.y = Math.PI;
  depotFramed.group.add(backFace);
  depotFramed.group.position.set(0, 5.66, 3.58);

  const depotLight = new THREE.PointLight(0xfbbf24, 9.5, 18, 1.4);
  depotLight.position.set(1.5, 3.8, 1.5);

  // Spare Railway Wheelset Rack (Колёсная пара на станине) + Uncle Armen Dispatch Desk + Semaphore Signal
  const rackMat = new THREE.MeshStandardMaterial({ color: 0x3f3f46, roughness: 0.5, metalness: 0.7 });
  const rackBase = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.18, 1.8), rackMat);
  rackBase.position.set(-8.6, 0.09, -0.4);
  [-1.0, 1.0].forEach((wz) => {
    const spareWheel = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.18, 14), steelMat);
    spareWheel.rotation.x = Math.PI / 2;
    spareWheel.position.set(-8.6, 0.54, -0.4 + wz * 0.78);
    group.add(spareWheel);
  });
  const spareAxle = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 1.9, 8), darkSteel);
  spareAxle.rotation.x = Math.PI / 2;
  spareAxle.position.set(-8.6, 0.54, -0.4);

  // Dispatch Office Desk beside Depot Entry
  const desk = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.78, 0.75), sleeperMat);
  desk.position.set(4.1, 0.45, 0.9);
  const deskLamp = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.18, 0.22, 8), craneYellow);
  deskLamp.position.set(4.45, 0.96, 0.9);

  // Trackside Railway Semaphore Signal near Depot Approach
  const semMast = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.1, 4.4, 8), steelMat);
  semMast.position.set(-9.8, 2.2, 5.4);
  const semHead = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.92, 0.26), darkSteel);
  semHead.position.set(-9.8, 3.9, 5.4);
  const semGreen = new THREE.Mesh(
    new THREE.SphereGeometry(0.1, 8, 8),
    new THREE.MeshStandardMaterial({ color: 0x22c55e, emissive: 0x22c55e, emissiveIntensity: 1.5 })
  );
  semGreen.position.set(-9.8, 4.1, 5.55);
  const semRed = new THREE.Mesh(
    new THREE.SphereGeometry(0.1, 8, 8),
    new THREE.MeshStandardMaterial({ color: 0xef4444, emissive: 0xdc2626, emissiveIntensity: 0.7 })
  );
  semRed.position.set(-9.8, 3.72, 5.55);

  // Oil barrels & tool cabinet beside the depot shed
  [
    [-6.6, 0.54, 1.8],
    [-6.6, 0.54, 0.7],
    [6.8, 0.54, -2.0],
  ].forEach(([dx, dy, dz], idx) => {
    const drum = new THREE.Mesh(
      new THREE.CylinderGeometry(0.32, 0.32, 0.98, 10),
      idx === 1 ? craneYellow : redStopMat
    );
    drum.position.set(dx, dy, dz);
    drum.castShadow = true;
    group.add(drum);
  });
  const toolCabinet = new THREE.Mesh(new THREE.BoxGeometry(1.1, 1.85, 0.65), darkSteel);
  toolCabinet.position.set(-4.8, 0.98, -0.3);

  group.add(
    backWall,
    sideL,
    sideR,
    frontHeader,
    roof,
    wagonBody,
    wagonRoof,
    depotFramed.group,
    depotLight,
    rackBase,
    spareAxle,
    desk,
    deskLamp,
    semMast,
    semHead,
    semGreen,
    semRed,
    toolCabinet
  );
  return group;
}

// Detailed Uncle Armen NPC (Дядя Армен на вагонном депо)
export function createUncleArmenNpc(): THREE.Group {
  const group = new THREE.Group();
  const vestMat = new THREE.MeshStandardMaterial({ color: 0x271c15, roughness: 0.48, metalness: 0.2 });
  const shirtMat = new THREE.MeshStandardMaterial({ color: 0x7f1d1d, roughness: 0.8 });
  const pantsMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.82 });
  const skinMat = new THREE.MeshStandardMaterial({ color: 0xd9ab87, roughness: 0.72 });
  const hairMat = new THREE.MeshStandardMaterial({ color: 0x18181b, roughness: 0.88 });
  const goldMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, metalness: 0.9, roughness: 0.2 });

  [-0.14, 0.14].forEach((lx) => {
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.1, 0.68, 8), pantsMat);
    leg.position.set(lx, 0.34, 0);
    const boot = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.11, 0.25), hairMat);
    boot.position.set(lx, 0.055, 0.04);
    group.add(leg, boot);
  });

  const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.28, 0.78, 10), vestMat);
  torso.position.y = 1.05;
  torso.castShadow = true;
  const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.24, 0.2, 10), shirtMat);
  collar.position.y = 1.38;
  const chain = new THREE.Mesh(new THREE.TorusGeometry(0.14, 0.02, 6, 12), goldMat);
  chain.position.set(0, 1.24, 0.26);
  chain.rotation.x = 0.4;

  [-1, 1].forEach((side) => {
    const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.075, 0.52, 8), shirtMat);
    arm.position.set(side * 0.34, 1.1, 0);
    arm.rotation.z = side * -0.14;
    const hand = new THREE.Mesh(new THREE.SphereGeometry(0.068, 8, 8), skinMat);
    hand.position.set(side * 0.38, 0.82, 0.02);
    group.add(arm, hand);
  });

  const head = new THREE.Mesh(new THREE.SphereGeometry(0.21, 12, 10), skinMat);
  head.position.y = 1.58;
  const mustache = new THREE.Mesh(new THREE.BoxGeometry(0.19, 0.045, 0.05), hairMat);
  mustache.position.set(0, 1.51, 0.2);
  const eyeL = new THREE.Mesh(new THREE.SphereGeometry(0.02, 6, 6), hairMat);
  eyeL.position.set(-0.07, 1.6, 0.19);
  const eyeR = new THREE.Mesh(new THREE.SphereGeometry(0.02, 6, 6), hairMat);
  eyeR.position.set(0.07, 1.6, 0.19);
  const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.24, 0.1, 12), hairMat);
  cap.position.set(0, 1.77, 0.02);

  group.add(torso, collar, chain, head, mustache, eyeL, eyeR, cap);
  return group;
}

// Realistic Forest Crocodile Den Shack (Притон далеко в лесу: брёвна, заколоченное окно, печь, матрас, мостки и камыши)
export function createForestCrocodileDen(textures: ProceduralTextures): THREE.Group {
  const group = new THREE.Group();
  const woodMat = new THREE.MeshStandardMaterial({ map: textures.woodPlank, roughness: 0.92 });
  const logMat = new THREE.MeshStandardMaterial({ map: textures.izbaLog, roughness: 0.92 });
  const tinMat = new THREE.MeshStandardMaterial({ color: 0x3f3a36, roughness: 0.68, metalness: 0.48 });
  const rustMat = new THREE.MeshStandardMaterial({ color: 0x7c2d12, roughness: 0.72, metalness: 0.45 });
  const swampMat = new THREE.MeshStandardMaterial({
    color: 0x223318,
    roughness: 0.12,
    metalness: 0.35,
    polygonOffset: true,
    polygonOffsetFactor: -1,
  });
  const bottleMat = new THREE.MeshStandardMaterial({
    color: 0x4ade80,
    roughness: 0.2,
    transparent: true,
    opacity: 0.78,
  });
  const signMat = new THREE.MeshStandardMaterial({
    map: textures.pritonSign,
    emissive: 0xef4444,
    emissiveMap: textures.pritonSign,
    emissiveIntensity: 0.38,
  });

  // Wooden Deck Floor
  const floor = new THREE.Mesh(new THREE.BoxGeometry(6.6, 0.18, 5.6), woodMat);
  floor.position.set(0, 0.09, 0);
  floor.receiveShadow = true;

  // Weathered Log/Plank Shack Walls (open front facing +Z) + Porch Overhang
  const backWall = new THREE.Mesh(new THREE.BoxGeometry(6.4, 3.1, 0.26), logMat);
  backWall.position.set(0, 1.6, -2.6);
  backWall.castShadow = true;
  const sideL = new THREE.Mesh(new THREE.BoxGeometry(0.26, 3.1, 5.2), logMat);
  sideL.position.set(-3.1, 1.6, 0);
  sideL.castShadow = true;
  const sideR = new THREE.Mesh(new THREE.BoxGeometry(0.26, 3.1, 5.2), logMat);
  sideR.position.set(3.1, 1.6, 0);
  sideR.castShadow = true;

  const frontPillarL = new THREE.Mesh(new THREE.BoxGeometry(0.22, 3.1, 0.22), woodMat);
  frontPillarL.position.set(-3.0, 1.6, 2.55);
  const frontPillarR = new THREE.Mesh(new THREE.BoxGeometry(0.22, 3.1, 0.22), woodMat);
  frontPillarR.position.set(3.0, 1.6, 2.55);

  const roof = new THREE.Mesh(new THREE.BoxGeometry(7.2, 0.22, 6.2), tinMat);
  roof.position.set(0, 3.22, 0.1);
  roof.rotation.x = 0.09;
  roof.castShadow = true;

  // Boarded-up Side Window with Crooked Planks
  const boardedHole = new THREE.Mesh(
    new THREE.BoxGeometry(0.08, 1.0, 1.1),
    new THREE.MeshStandardMaterial({ color: 0x181412, roughness: 0.95 })
  );
  boardedHole.position.set(-3.24, 1.75, -0.3);
  [-0.25, 0.22].forEach((py, i) => {
    const plank = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.18, 1.38), woodMat);
    plank.position.set(-3.29, 1.75 + py, -0.3);
    plank.rotation.x = i === 0 ? 0.14 : -0.11;
    group.add(plank);
  });

  // Interior Gritty Table, Bottles, Ashtray, Kettle on Glowing Barrel Stove, Tattered Mattress
  const table = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.84, 0.95), woodMat);
  table.position.set(-1.3, 0.5, -1.2);
  [-1.75, -1.35, -0.95].forEach((bx) => {
    const bottle = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.07, 0.34, 8), bottleMat);
    bottle.position.set(bx, 1.08, -1.2);
    group.add(bottle);
  });
  const ashtray = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.09, 0.05, 8), tinMat);
  ashtray.position.set(-0.65, 0.94, -1.1);

  const mattress = new THREE.Mesh(
    new THREE.BoxGeometry(1.9, 0.22, 1.1),
    new THREE.MeshStandardMaterial({ color: 0x6b7280, roughness: 0.96 })
  );
  mattress.position.set(0.65, 0.25, -1.85);
  mattress.rotation.y = 0.12;

  const stove = new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.42, 1.05, 12), rustMat);
  stove.position.set(2.2, 0.6, -1.8);
  const stoveCoals = new THREE.Mesh(
    new THREE.BoxGeometry(0.24, 0.22, 0.12),
    new THREE.MeshStandardMaterial({ color: 0xf97316, emissive: 0xea580c, emissiveIntensity: 1.6 })
  );
  stoveCoals.position.set(2.2, 0.52, -1.4);
  const kettle = new THREE.Mesh(
    new THREE.CylinderGeometry(0.15, 0.18, 0.24, 10),
    new THREE.MeshStandardMaterial({ color: 0xd4d4d8, metalness: 0.85, roughness: 0.25 })
  );
  kettle.position.set(2.2, 1.24, -1.8);
  const pipe = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.085, 2.8, 8), tinMat);
  pipe.position.set(2.2, 2.5, -1.8);

  // Murky Swamp Pit + Wooden Dock with Posts + Cattails & Reeds
  const swampPool = new THREE.Mesh(new THREE.CircleGeometry(4.4, 24), swampMat);
  swampPool.rotation.x = -Math.PI / 2;
  swampPool.position.set(0, 0.03, 7.0);

  const plankWalk = new THREE.Mesh(new THREE.BoxGeometry(1.65, 0.16, 3.2), woodMat);
  plankWalk.position.set(-2.3, 0.12, 4.1);
  [-3.05, -1.55].forEach((dx) => {
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.1, 1.05, 6), logMat);
    post.position.set(dx, 0.52, 5.5);
    group.add(post);
  });

  // Swamp Reeds / Cattails (Рогоз) around water edge
  const reedMat = new THREE.MeshStandardMaterial({ color: 0x4d7c0f, roughness: 0.9 });
  const cattailMat = new THREE.MeshStandardMaterial({ color: 0x451a03, roughness: 0.95 });
  const reedSpots: [number, number][] = [
    [-3.6, 5.8], [-3.2, 8.4], [3.5, 5.6], [3.8, 8.2], [1.4, 10.6], [-1.5, 10.5],
  ];
  reedSpots.forEach(([rx, rz]) => {
    for (let k = 0; k < 3; k++) {
      const stalk = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.025, 1.2 + k * 0.15, 5), reedMat);
      stalk.position.set(rx + (k - 1) * 0.18, 0.6, rz + k * 0.12);
      stalk.rotation.z = (k - 1) * 0.1;
      const head = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.22, 6), cattailMat);
      head.position.set(rx + (k - 1) * 0.18, 1.15 + k * 0.15, rz + k * 0.12);
      group.add(stalk, head);
    }
  });

  const denSign = makeFramedSign(4.8, 1.75, 0.18, signMat, 0x1c1210);
  denSign.group.position.set(0, 4.0, 2.75);

  const redBulb = new THREE.PointLight(0xf97316, 7.5, 15, 1.4);
  redBulb.position.set(0, 2.6, 1.2);

  group.add(
    floor,
    backWall,
    sideL,
    sideR,
    frontPillarL,
    frontPillarR,
    roof,
    boardedHole,
    table,
    ashtray,
    mattress,
    stove,
    stoveCoals,
    kettle,
    pipe,
    swampPool,
    plankWalk,
    denSign.group,
    redBulb
  );
  return group;
}

// Multi-Part Animated 3D Crocodile (Крокодил в лесу)
export function createCrocodileModel(textures: ProceduralTextures): CrocodileRig {
  const group = new THREE.Group();
  const scaleMat = new THREE.MeshStandardMaterial({ map: textures.crocScale, roughness: 0.65 });
  const ridgeMat = new THREE.MeshStandardMaterial({ color: 0x1a2610, roughness: 0.72 });
  const bellyMat = new THREE.MeshStandardMaterial({ color: 0x9ca868, roughness: 0.78 });
  const eyeMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, emissive: 0x854d0e, emissiveIntensity: 0.65 });
  const toothMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.25 });

  const body = new THREE.Mesh(new THREE.BoxGeometry(0.74, 0.38, 1.85), scaleMat);
  body.position.set(0, 0.34, 0);
  body.castShadow = true;
  const belly = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.1, 1.75), bellyMat);
  belly.position.set(0, 0.15, 0);

  // Dorsal armored ridge osteoderms
  for (let z = -0.7; z <= 0.7; z += 0.28) {
    [-0.18, 0.18].forEach((ox) => {
      const scute = new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.12, 5), ridgeMat);
      scute.position.set(ox, 0.56, z);
      group.add(scute);
    });
  }

  // Splayed Clawed Reptilian Legs
  const legs: THREE.Mesh[] = [];
  [
    [-0.45, 0.62],
    [0.45, 0.62],
    [-0.45, -0.58],
    [0.45, -0.58],
  ].forEach(([lx, lz]) => {
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.22, 0.24), scaleMat);
    leg.position.set(lx, 0.18, lz);
    group.add(leg);
    legs.push(leg);
  });

  // Articulated Upper Snout + Hinged Snapping Jaw with Teeth
  const upperHead = new THREE.Group();
  upperHead.position.set(0, 0.36, 0.92);
  const skull = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.26, 0.45), scaleMat);
  skull.position.set(0, 0.04, 0.2);
  const snout = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.16, 0.68), scaleMat);
  snout.position.set(0, 0.01, 0.68);
  const eyeL = new THREE.Mesh(new THREE.SphereGeometry(0.06, 8, 8), eyeMat);
  eyeL.position.set(-0.2, 0.18, 0.24);
  const eyeR = new THREE.Mesh(new THREE.SphereGeometry(0.06, 8, 8), eyeMat);
  eyeR.position.set(0.2, 0.18, 0.24);
  upperHead.add(skull, snout, eyeL, eyeR);

  const lowerJaw = new THREE.Group();
  lowerJaw.position.set(0, 0.24, 0.92);
  const jawBase = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.1, 0.85), bellyMat);
  jawBase.position.set(0, -0.02, 0.52);
  lowerJaw.add(jawBase);
  for (let tz = 0.28; tz <= 0.92; tz += 0.16) {
    [-0.14, 0.14].forEach((tx) => {
      const tooth = new THREE.Mesh(new THREE.ConeGeometry(0.022, 0.075, 4), toothMat);
      tooth.position.set(tx, 0.06, tz);
      lowerJaw.add(tooth);
    });
  }

  // 2-Segment Articulated Swishing Tail
  const tailSeg1 = new THREE.Group();
  tailSeg1.position.set(0, 0.32, -0.92);
  const t1 = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.3, 0.95), scaleMat);
  t1.position.set(0, 0, -0.45);
  tailSeg1.add(t1);

  const tailSeg2 = new THREE.Group();
  tailSeg2.position.set(0, 0, -0.9);
  const t2 = new THREE.Mesh(new THREE.ConeGeometry(0.2, 1.05, 6), scaleMat);
  t2.rotation.x = -Math.PI / 2;
  t2.position.set(0, -0.02, -0.5);
  tailSeg2.add(t2);
  tailSeg1.add(tailSeg2);

  group.add(body, belly, upperHead, lowerJaw, tailSeg1);
  return { group, upperHead, lowerJaw, tailSeg1, tailSeg2, legs };
}

// Shady Forest Den Dealer (Барыга Сява в притоне)
export function createDenDealerSyava(): THREE.Group {
  const group = new THREE.Group();
  const hoodieMat = new THREE.MeshStandardMaterial({ color: 0x365314, roughness: 0.86 });
  const pantsMat = new THREE.MeshStandardMaterial({ color: 0x18181b, roughness: 0.88 });
  const skinMat = new THREE.MeshStandardMaterial({ color: 0xd4a987, roughness: 0.78 });
  const beanieMat = new THREE.MeshStandardMaterial({ color: 0x7f1d1d, roughness: 0.85 });

  [-0.13, 0.13].forEach((lx) => {
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.095, 0.65, 8), pantsMat);
    leg.position.set(lx, 0.325, 0);
    group.add(leg);
  });
  const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.28, 0.76, 10), hoodieMat);
  torso.position.y = 1.0;
  torso.castShadow = true;
  [-1, 1].forEach((side) => {
    const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.07, 0.5, 8), hoodieMat);
    arm.position.set(side * 0.31, 1.04, 0);
    arm.rotation.z = side * -0.14;
    const hand = new THREE.Mesh(new THREE.SphereGeometry(0.06, 8, 8), skinMat);
    hand.position.set(side * 0.35, 0.76, 0);
    group.add(arm, hand);
  });
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.2, 12, 10), skinMat);
  head.position.y = 1.54;
  const beanie = new THREE.Mesh(new THREE.SphereGeometry(0.21, 10, 8, 0, Math.PI * 2, 0, Math.PI * 0.6), beanieMat);
  beanie.position.y = 1.59;
  const eyeL = new THREE.Mesh(new THREE.SphereGeometry(0.02, 6, 6), pantsMat);
  eyeL.position.set(-0.065, 1.55, 0.18);
  const eyeR = new THREE.Mesh(new THREE.SphereGeometry(0.02, 6, 6), pantsMat);
  eyeR.position.set(0.065, 1.55, 0.18);

  group.add(torso, head, beanie, eyeL, eyeR);
  return group;
}

// Village Environment Props: Utility Poles + Sagging Wires, Bushes, Fallen Logs, Oil Barrels & Crates
export function createUtilityPole(): THREE.Group {
  const group = new THREE.Group();
  const woodMat = new THREE.MeshStandardMaterial({ color: 0x3b2b1d, roughness: 0.92 });
  const ceramicMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.35 });
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.15, 6.4, 8), woodMat);
  pole.position.y = 3.2;
  pole.castShadow = true;
  const crossArm = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.1, 0.1), woodMat);
  crossArm.position.set(0, 6.0, 0);
  [-0.65, 0.65].forEach((ix) => {
    const ins = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.055, 0.14, 8), ceramicMat);
    ins.position.set(ix, 6.1, 0);
    group.add(ins);
  });
  group.add(pole, crossArm);
  return group;
}

export function createPowerWire(p1: THREE.Vector3, p2: THREE.Vector3): THREE.Mesh {
  const mid = p1.clone().lerp(p2, 0.5);
  mid.y -= 0.75;
  const curve = new THREE.CatmullRomCurve3([p1, mid, p2]);
  return new THREE.Mesh(
    new THREE.TubeGeometry(curve, 12, 0.022, 5, false),
    new THREE.MeshStandardMaterial({ color: 0x18181b, roughness: 0.6 })
  );
}

export function createForestBush(scale = 1): THREE.Group {
  const group = new THREE.Group();
  const mat1 = new THREE.MeshStandardMaterial({ color: 0x2d4a22, roughness: 0.92 });
  const mat2 = new THREE.MeshStandardMaterial({ color: 0x3f6212, roughness: 0.9 });
  [
    [0, 0.38, 0, 0.55],
    [-0.35, 0.28, 0.2, 0.4],
    [0.35, 0.3, -0.15, 0.42],
  ].forEach(([x, y, z, r], i) => {
    const puff = new THREE.Mesh(new THREE.DodecahedronGeometry(r * scale, 1), i % 2 === 0 ? mat1 : mat2);
    puff.position.set(x * scale, y * scale, z * scale);
    puff.castShadow = true;
    group.add(puff);
  });
  return group;
}

export function createBarrelAndCrates(textures: ProceduralTextures): THREE.Group {
  const group = new THREE.Group();
  const barrelMat = new THREE.MeshStandardMaterial({ color: 0x7c2d12, roughness: 0.65, metalness: 0.45 });
  const crateMat = new THREE.MeshStandardMaterial({ map: textures.woodPlank, roughness: 0.88 });
  const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.38, 1.05, 12), barrelMat);
  barrel.position.set(0, 0.525, 0);
  barrel.castShadow = true;
  const crate = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.85, 0.85), crateMat);
  crate.position.set(0.95, 0.425, 0.15);
  crate.rotation.y = 0.25;
  crate.castShadow = true;
  group.add(barrel, crate);
  return group;
}

// Detailed & Optimized Yellow Post-Soviet Bus «Богдан А092»
export function createBogdanBus(textures: ProceduralTextures): {
  group: THREE.Group;
  wheels: THREE.Mesh[];
  headlightL: THREE.SpotLight;
  headlightR: THREE.SpotLight;
} {
  const group = new THREE.Group();
  const staticBody = new THREE.Group();
  const yellowMat = new THREE.MeshStandardMaterial({ color: 0xeab308, roughness: 0.35, metalness: 0.25 });
  const accentOrange = new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.45, metalness: 0.2 });
  const darkTrim = new THREE.MeshStandardMaterial({ color: 0x18181b, roughness: 0.72 });
  const glassMat = new THREE.MeshStandardMaterial({
    color: 0x1e293b,
    roughness: 0.12,
    metalness: 0.35,
    transparent: true,
    opacity: 0.72,
  });
  const roofMat = new THREE.MeshStandardMaterial({ color: 0xfef3c7, roughness: 0.55 });
  const seatMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.85 });
  const chromeMat = new THREE.MeshStandardMaterial({ color: 0xd4d4d8, metalness: 0.88, roughness: 0.25 });
  const tireMat = new THREE.MeshStandardMaterial({ color: 0x141416, roughness: 0.9 });
  const rimMat = new THREE.MeshStandardMaterial({ color: 0xcbd5e1, metalness: 0.8, roughness: 0.3 });
  const headGlow = new THREE.MeshStandardMaterial({
    color: 0xfffbeb,
    emissive: 0xfef08a,
    emissiveIntensity: 1.0,
  });
  const amberGlow = new THREE.MeshStandardMaterial({
    color: 0xf59e0b,
    emissive: 0xd97706,
    emissiveIntensity: 0.8,
  });
  const tailGlow = new THREE.MeshStandardMaterial({
    color: 0xef4444,
    emissive: 0xdc2626,
    emissiveIntensity: 0.9,
  });

  // Main chassis, protective skirt stripe, bumpers & grille
  const lowerBody = new THREE.Mesh(new THREE.BoxGeometry(2.35, 1.05, 7.6), yellowMat);
  lowerBody.position.set(0, 0.95, 0);
  lowerBody.castShadow = true;
  const sideStripe = new THREE.Mesh(new THREE.BoxGeometry(2.39, 0.16, 7.52), accentOrange);
  sideStripe.position.set(0, 0.66, 0);
  const bumperF = new THREE.Mesh(new THREE.BoxGeometry(2.38, 0.34, 0.25), darkTrim);
  bumperF.position.set(0, 0.5, 3.84);
  const bumperR = new THREE.Mesh(new THREE.BoxGeometry(2.38, 0.34, 0.25), darkTrim);
  bumperR.position.set(0, 0.5, -3.84);
  const grille = new THREE.Mesh(new THREE.BoxGeometry(1.32, 0.32, 0.08), darkTrim);
  grille.position.set(0, 0.85, 3.82);
  const grillBar = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.05, 0.09), chromeMat);
  grillBar.position.set(0, 0.85, 3.83);
  const exhaustPipe = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.055, 0.72, 8), chromeMat);
  exhaustPipe.rotation.x = Math.PI / 2;
  exhaustPipe.position.set(-0.75, 0.34, -3.72);
  staticBody.add(lowerBody, sideStripe, bumperF, bumperR, grille, grillBar, exhaustPipe);

  // Wheel arches
  [2.15, -2.05].forEach((az) => {
    [-1.17, 1.17].forEach((ax) => {
      const arch = new THREE.Mesh(new THREE.TorusGeometry(0.52, 0.065, 6, 12, Math.PI), darkTrim);
      arch.rotation.y = Math.PI / 2;
      arch.position.set(ax, 0.48, az);
      staticBody.add(arch);
    });
  });

  // Interior floor, driver partition & passenger seats visible through windows
  const busFloor = new THREE.Mesh(new THREE.BoxGeometry(2.12, 0.08, 7.1), darkTrim);
  busFloor.position.set(0, 1.38, -0.05);
  const driverDivider = new THREE.Mesh(new THREE.BoxGeometry(1.05, 1.12, 0.06), darkTrim);
  driverDivider.position.set(-0.5, 1.95, 2.35);
  staticBody.add(busFloor, driverDivider);
  for (let sz = -2.8; sz <= 1.6; sz += 1.1) {
    [-0.68, 0.68].forEach((sx) => {
      const seat = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.52, 0.42), seatMat);
      seat.position.set(sx, 1.66, sz);
      staticBody.add(seat);
    });
  }

  // Vertical window pillars + folding doors + roof + hatches + mirrors + wipers + marker lights
  for (let pz = -3.5; pz <= 3.5; pz += 1.4) {
    [-1.15, 1.15].forEach((px) => {
      const pillar = new THREE.Mesh(new THREE.BoxGeometry(0.08, 1.24, 0.14), yellowMat);
      pillar.position.set(px, 2.08, pz);
      staticBody.add(pillar);
    });
  }
  const doorF = new THREE.Mesh(new THREE.BoxGeometry(0.09, 2.1, 1.05), darkTrim);
  doorF.position.set(1.19, 1.5, 2.35);
  const doorR = new THREE.Mesh(new THREE.BoxGeometry(0.09, 2.1, 1.05), darkTrim);
  doorR.position.set(1.19, 1.5, -2.15);
  const roof = new THREE.Mesh(new THREE.BoxGeometry(2.34, 0.18, 7.45), roofMat);
  roof.position.set(0, 2.76, -0.05);
  roof.castShadow = true;
  const hatchF = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.1, 0.8), darkTrim);
  hatchF.position.set(0, 2.88, 1.3);
  const hatchR = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.1, 0.8), darkTrim);
  hatchR.position.set(0, 2.88, -1.6);
  [-1.26, 1.26].forEach((mx) => {
    const mirArm = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.04, 0.04), darkTrim);
    mirArm.position.set(mx > 0 ? 1.19 : -1.19, 1.98, 3.65);
    const mir = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.34, 0.16), darkTrim);
    mir.position.set(mx, 1.86, 3.65);
    staticBody.add(mirArm, mir);
  });
  [-0.55, 0.55].forEach((wx) => {
    const wiper = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.035, 0.04), darkTrim);
    wiper.position.set(wx, 1.52, 3.74);
    wiper.rotation.z = 0.22;
    staticBody.add(wiper);
  });
  [-0.86, 0.86].forEach((lx) => {
    const hl = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.18, 0.08), headGlow);
    hl.position.set(lx, 0.82, 3.82);
    const frontSig = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.14, 0.08), amberGlow);
    frontSig.position.set(lx + (lx > 0 ? 0.26 : -0.26), 0.82, 3.81);
    const tl = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.32, 0.08), tailGlow);
    tl.position.set(lx, 0.92, -3.82);
    const roofMark = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.08, 0.08), amberGlow);
    roofMark.position.set(lx * 0.85, 2.86, 3.62);
    staticBody.add(hl, frontSig, tl, roofMark);
  });
  staticBody.add(doorF, doorR, roof, hatchF, hatchR);

  // Batch static opaque bus meshes into minimal draw calls
  mergeStaticGroup(staticBody);

  // Upper glazed cabin & route boards stay unmerged
  const upperCabin = new THREE.Mesh(new THREE.BoxGeometry(2.28, 1.22, 7.35), glassMat);
  upperCabin.position.set(0, 2.08, -0.05);
  const routeSignMat = new THREE.MeshStandardMaterial({
    map: textures.busRouteSign,
    emissive: 0xffffff,
    emissiveMap: textures.busRouteSign,
    emissiveIntensity: 0.35,
  });
  const routeSign = new THREE.Mesh(new THREE.PlaneGeometry(1.65, 0.36), routeSignMat);
  routeSign.position.set(0, 2.52, 3.68);
  const sideRouteSign = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 0.32), routeSignMat);
  sideRouteSign.rotation.y = Math.PI / 2;
  sideRouteSign.position.set(1.19, 2.28, 0.6);

  // 4 Heavy Bus Wheels
  const wheels: THREE.Mesh[] = [];
  [
    [-1.12, 2.15],
    [1.12, 2.15],
    [-1.12, -2.05],
    [1.12, -2.05],
  ].forEach(([wx, wz]) => {
    const tire = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.46, 0.32, 16), tireMat);
    tire.rotation.z = Math.PI / 2;
    tire.position.set(wx, 0.46, wz);
    tire.castShadow = true;
    const rim = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.26, 0.34, 10), rimMat);
    rim.rotation.z = Math.PI / 2;
    tire.add(rim);
    group.add(tire);
    wheels.push(tire);
  });

  const headlightL = new THREE.SpotLight(0xfffbeb, 0, 28, Math.PI / 5, 0.4, 1.2);
  headlightL.position.set(-0.85, 0.85, 3.85);
  const tL = new THREE.Object3D();
  tL.position.set(-0.85, 0.2, 15);
  group.add(tL);
  headlightL.target = tL;

  const headlightR = new THREE.SpotLight(0xfffbeb, 0, 28, Math.PI / 5, 0.4, 1.2);
  headlightR.position.set(0.85, 0.85, 3.85);
  const tR = new THREE.Object3D();
  tR.position.set(0.85, 0.2, 15);
  group.add(tR);
  headlightR.target = tR;

  group.add(staticBody, upperCabin, routeSign, sideRouteSign, headlightL, headlightR);
  return { group, wheels, headlightL, headlightR };
}

// Cluttered Junkyard Two-Bay Garages with Homeless Residents («Гаражи бомжей» с пристройкой и двором)
export function createBomzhGarage(textures: ProceduralTextures): THREE.Group {
  const group = new THREE.Group();
  const brickMat = new THREE.MeshStandardMaterial({ map: textures.brickWall, roughness: 0.92 });
  const tinMat = new THREE.MeshStandardMaterial({ map: textures.garageDoor, roughness: 0.65, metalness: 0.48 });
  const woodMat = new THREE.MeshStandardMaterial({ map: textures.woodPlank, roughness: 0.9 });
  const tireMat = new THREE.MeshStandardMaterial({ color: 0x18181b, roughness: 0.92 });
  const rustMat = new THREE.MeshStandardMaterial({ color: 0x7c2d12, roughness: 0.72, metalness: 0.45 });
  const whiteJunk = new THREE.MeshStandardMaterial({ color: 0xd4d4d8, roughness: 0.75 });
  const signMat = new THREE.MeshStandardMaterial({
    map: textures.bomzhGarageSign,
    emissive: 0xf59e0b,
    emissiveMap: textures.bomzhGarageSign,
    emissiveIntensity: 0.28,
  });

  // Main Concrete Yard Slab spanning both bays (total width ~12.4m centered slightly right)
  const floor = new THREE.Mesh(
    new THREE.BoxGeometry(12.6, 0.16, 7.6),
    new THREE.MeshStandardMaterial({ color: 0x3f3f46, roughness: 0.95 })
  );
  floor.position.set(1.8, 0.08, 0.4);
  floor.receiveShadow = true;

  // Bay 1: Brick & Sheet-metal Garage (x = -4.1 .. +4.1)
  const backWall = new THREE.Mesh(new THREE.BoxGeometry(8.2, 3.5, 0.32), brickMat);
  backWall.position.set(0, 1.75, -3.15);
  backWall.castShadow = true;

  const wallL = new THREE.Mesh(new THREE.BoxGeometry(0.32, 3.5, 6.4), brickMat);
  wallL.position.set(-3.95, 1.75, 0);
  wallL.castShadow = true;

  const wallM = new THREE.Mesh(new THREE.BoxGeometry(0.28, 3.5, 6.4), tinMat);
  wallM.position.set(3.95, 1.75, 0);
  wallM.castShadow = true;

  const roof = new THREE.Mesh(new THREE.BoxGeometry(8.8, 0.22, 7.0), tinMat);
  roof.position.set(0, 3.58, 0);
  roof.rotation.x = 0.06;
  roof.castShadow = true;

  // Bay 2: Adjacent Lean-to Corrugated Metal Garage Stall (x = +4.1 .. +7.8)
  const backWall2 = new THREE.Mesh(new THREE.BoxGeometry(3.8, 3.05, 0.26), tinMat);
  backWall2.position.set(5.85, 1.55, -3.12);
  backWall2.castShadow = true;
  const wallR2 = new THREE.Mesh(new THREE.BoxGeometry(0.26, 3.05, 6.2), tinMat);
  wallR2.position.set(7.65, 1.55, -0.08);
  wallR2.castShadow = true;
  const roof2 = new THREE.Mesh(new THREE.BoxGeometry(4.2, 0.18, 6.6), rustMat);
  roof2.position.set(5.9, 3.12, -0.05);
  roof2.rotation.z = -0.08;
  roof2.castShadow = true;
  const halfGate = new THREE.Mesh(new THREE.BoxGeometry(1.75, 2.4, 0.12), rustMat);
  halfGate.position.set(8.0, 1.25, 3.45);
  halfGate.rotation.y = 0.95;
  const scrapTable = new THREE.Mesh(new THREE.BoxGeometry(1.85, 0.82, 0.78), woodMat);
  scrapTable.position.set(5.85, 0.49, -2.25);
  const spareDoor = new THREE.Mesh(
    new THREE.BoxGeometry(1.15, 0.92, 0.12),
    new THREE.MeshStandardMaterial({ color: 0x1d4ed8, roughness: 0.75 })
  );
  spareDoor.position.set(6.95, 0.56, 0.25);
  spareDoor.rotation.z = 0.22;
  spareDoor.rotation.y = -0.35;

  // Piles of Junk inside & outside: old tires, broken washing machine, rusty barrels, crates, old mattress
  [
    [-2.9, 0.18, -2.1],
    [-2.9, 0.46, -2.05],
    [-2.9, 0.74, -2.12],
    [-2.2, 0.18, -2.4],
    [3.1, 0.18, 2.2],
    [6.9, 0.18, 2.6],
    [6.9, 0.44, 2.58],
  ].forEach(([tx, ty, tz]) => {
    const tire = new THREE.Mesh(new THREE.TorusGeometry(0.36, 0.14, 8, 16), tireMat);
    tire.rotation.x = Math.PI / 2;
    tire.position.set(tx, ty, tz);
    tire.castShadow = true;
    group.add(tire);
  });

  // Broken washing machine in corner
  const washer = new THREE.Mesh(new THREE.BoxGeometry(0.85, 1.05, 0.8), whiteJunk);
  washer.position.set(2.9, 0.6, -2.2);
  washer.rotation.y = -0.35;
  const drum = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.1, 12), tireMat);
  drum.rotation.x = Math.PI / 2;
  drum.position.set(2.78, 0.68, -1.82);

  // Old mattress + crates + wooden pallet bench
  const mattress = new THREE.Mesh(
    new THREE.BoxGeometry(1.9, 0.26, 1.1),
    new THREE.MeshStandardMaterial({ color: 0x6b7280, roughness: 0.96 })
  );
  mattress.position.set(-1.3, 0.25, -2.1);
  const crate = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.85, 0.95), woodMat);
  crate.position.set(1.6, 0.55, -2.25);
  crate.rotation.y = 0.2;
  const yardBench = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.42, 0.55), woodMat);
  yardBench.position.set(5.4, 0.29, 3.65);

  // Burning Oil Barrel outside doorway for warmth
  const fireBarrel = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 1.05, 12), rustMat);
  fireBarrel.position.set(-2.5, 0.52, 2.85);
  fireBarrel.castShadow = true;
  const embers = new THREE.Mesh(
    new THREE.SphereGeometry(0.3, 8, 8),
    new THREE.MeshStandardMaterial({ color: 0xf97316, emissive: 0xea580c, emissiveIntensity: 1.5 })
  );
  embers.position.set(-2.5, 1.02, 2.85);
  const fireLight = new THREE.PointLight(0xfb923c, 7.5, 16, 1.4);
  fireLight.position.set(-2.5, 1.65, 2.85);

  const signFramed = makeFramedSign(5.4, 1.65, 0.2, signMat, 0x29221c);
  signFramed.group.position.set(0, 4.45, 3.25);

  group.add(
    floor,
    backWall,
    wallL,
    wallM,
    roof,
    backWall2,
    wallR2,
    roof2,
    halfGate,
    scrapTable,
    spareDoor,
    washer,
    drum,
    mattress,
    crate,
    yardBench,
    fireBarrel,
    embers,
    fireLight,
    signFramed.group
  );
  return group;
}

// Peaceful-until-provoked Homeless NPC (Бомж)
export function createBomzhNpc(variant: 0 | 1 | 2): NpcRig {
  const group = new THREE.Group();
  const coatColors = [0x4a4036, 0x334139, 0x52453b];
  const coatMat = new THREE.MeshStandardMaterial({ color: coatColors[variant], roughness: 0.94 });
  const patchMat = new THREE.MeshStandardMaterial({ color: 0x6b5b4a, roughness: 0.95 });
  const scarfMat = new THREE.MeshStandardMaterial({ color: variant === 0 ? 0x7f1d1d : 0x3f6212, roughness: 0.92 });
  const pantsMat = new THREE.MeshStandardMaterial({ color: 0x262626, roughness: 0.9 });
  const bootMat = new THREE.MeshStandardMaterial({ color: 0x18181b, roughness: 0.8 });
  const skinMat = new THREE.MeshStandardMaterial({ color: 0xd4a686, roughness: 0.8 });
  const beardMat = new THREE.MeshStandardMaterial({ color: variant === 1 ? 0x9ca3af : 0x3b2b1e, roughness: 0.95 });
  const hatMat = new THREE.MeshStandardMaterial({ color: variant === 2 ? 0x7f1d1d : 0x27272a, roughness: 0.88 });
  const eyeMat = new THREE.MeshStandardMaterial({ color: 0x18181b, roughness: 0.25 });

  const leftLeg = new THREE.Mesh(new THREE.CylinderGeometry(0.105, 0.095, 0.62, 8), pantsMat);
  leftLeg.position.set(-0.14, 0.31, 0);
  const bootL = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.12, 0.24), bootMat);
  bootL.position.set(0, -0.26, 0.04);
  leftLeg.add(bootL);
  const rightLeg = new THREE.Mesh(new THREE.CylinderGeometry(0.105, 0.095, 0.62, 8), pantsMat);
  rightLeg.position.set(0.14, 0.31, 0);
  const bootR = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.12, 0.24), bootMat);
  bootR.position.set(0, -0.26, 0.04);
  rightLeg.add(bootR);

  const coat = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.33, 0.85, 10), coatMat);
  coat.position.y = 0.98;
  coat.castShadow = true;
  const patch = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.16, 0.04), patchMat);
  patch.position.set(-0.14, 0.82, 0.29);
  const scarf = new THREE.Mesh(new THREE.TorusGeometry(0.19, 0.055, 6, 12), scarfMat);
  scarf.rotation.x = Math.PI / 2;
  scarf.position.y = 1.38;
  const scarfTail = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.24, 0.04), scarfMat);
  scarfTail.position.set(0.08, 1.24, 0.27);
  scarfTail.rotation.z = -0.14;

  const head = new THREE.Mesh(new THREE.SphereGeometry(0.2, 12, 10), skinMat);
  head.position.y = 1.56;
  const beard = new THREE.Mesh(new THREE.SphereGeometry(0.17, 8, 8), beardMat);
  beard.position.set(0, 1.46, 0.09);
  beard.scale.set(1, 0.85, 0.72);
  const hat = new THREE.Mesh(new THREE.SphereGeometry(0.21, 10, 8, 0, Math.PI * 2, 0, Math.PI * 0.58), hatMat);
  hat.position.y = 1.6;
  const hatRim = new THREE.Mesh(new THREE.TorusGeometry(0.205, 0.032, 6, 12), hatMat);
  hatRim.rotation.x = Math.PI / 2;
  hatRim.position.y = 1.61;
  const eyeL = new THREE.Mesh(new THREE.SphereGeometry(0.02, 6, 6), eyeMat);
  eyeL.position.set(-0.065, 1.58, 0.18);
  const eyeR = new THREE.Mesh(new THREE.SphereGeometry(0.02, 6, 6), eyeMat);
  eyeR.position.set(0.065, 1.58, 0.18);
  const nose = new THREE.Mesh(new THREE.SphereGeometry(0.032, 6, 6), skinMat);
  nose.position.set(0, 1.54, 0.205);

  const leftArm = new THREE.Group();
  leftArm.position.set(-0.33, 1.28, 0);
  const lA = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.07, 0.5, 8), coatMat);
  lA.position.y = -0.23;
  const lMitten = new THREE.Mesh(new THREE.CylinderGeometry(0.072, 0.072, 0.09, 8), hatMat);
  lMitten.position.y = -0.46;
  const lH = new THREE.Mesh(new THREE.SphereGeometry(0.062, 8, 8), skinMat);
  lH.position.y = -0.5;
  leftArm.add(lA, lMitten, lH);

  const rightArm = new THREE.Group();
  rightArm.position.set(0.33, 1.28, 0);
  const rA = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.07, 0.5, 8), coatMat);
  rA.position.y = -0.23;
  const rMitten = new THREE.Mesh(new THREE.CylinderGeometry(0.072, 0.072, 0.09, 8), hatMat);
  rMitten.position.y = -0.46;
  const rH = new THREE.Mesh(new THREE.SphereGeometry(0.062, 8, 8), skinMat);
  rH.position.y = -0.5;
  const pipe = new THREE.Mesh(
    new THREE.CylinderGeometry(0.024, 0.024, 0.68, 6),
    new THREE.MeshStandardMaterial({ color: 0x71717a, metalness: 0.8, roughness: 0.4 })
  );
  pipe.rotation.x = Math.PI / 2.2;
  pipe.position.set(0, -0.48, 0.25);
  rightArm.add(rA, rMitten, rH, pipe);

  group.add(
    leftLeg,
    rightLeg,
    coat,
    patch,
    scarf,
    scarfTail,
    head,
    beard,
    hat,
    hatRim,
    eyeL,
    eyeR,
    nose,
    leftArm,
    rightArm
  );
  return { group, leftArm, rightArm, leftLeg, rightLeg };
}

// Junkie NPC (Наркоман, ищущий закладки кладмена)
export function createJunkieNpc(variant: number): NpcRig {
  const group = new THREE.Group();
  const hoodieHex = [0x3f3f46, 0x312e81, 0x451a03][variant % 3];
  const hoodieMat = new THREE.MeshStandardMaterial({ color: hoodieHex, roughness: 0.88 });
  const pantsMat = new THREE.MeshStandardMaterial({ color: 0x18181b, roughness: 0.85 });
  const skinMat = new THREE.MeshStandardMaterial({ color: 0xd6bfa9, roughness: 0.78 });
  const shoeMat = new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.65 });
  const eyeMat = new THREE.MeshStandardMaterial({ color: 0x111111 });

  const leftLeg = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.075, 0.64, 8), pantsMat);
  leftLeg.position.set(-0.12, 0.32, 0);
  const shoeL = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.1, 0.22), shoeMat);
  shoeL.position.set(0, -0.28, 0.04);
  leftLeg.add(shoeL);

  const rightLeg = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.075, 0.64, 8), pantsMat);
  rightLeg.position.set(0.12, 0.32, 0);
  const shoeR = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.1, 0.22), shoeMat);
  shoeR.position.set(0, -0.28, 0.04);
  rightLeg.add(shoeR);

  const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.2, 0.72, 10), hoodieMat);
  torso.position.y = 0.98;
  torso.rotation.x = 0.12; // hunched posture
  torso.castShadow = true;

  const head = new THREE.Mesh(new THREE.SphereGeometry(0.18, 10, 8), skinMat);
  head.position.set(0, 1.48, 0.06);
  const hood = new THREE.Mesh(new THREE.SphereGeometry(0.205, 10, 8, 0, Math.PI * 2, 0, Math.PI * 0.65), hoodieMat);
  hood.position.set(0, 1.5, 0.02);
  hood.rotation.x = -0.3;
  const eyeL = new THREE.Mesh(new THREE.SphereGeometry(0.02, 6, 6), eyeMat);
  eyeL.position.set(-0.06, 1.49, 0.22);
  const eyeR = new THREE.Mesh(new THREE.SphereGeometry(0.02, 6, 6), eyeMat);
  eyeR.position.set(0.06, 1.49, 0.22);

  const leftArm = new THREE.Group();
  leftArm.position.set(-0.27, 1.24, 0.04);
  const lA = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.055, 0.48, 8), hoodieMat);
  lA.position.y = -0.22;
  leftArm.add(lA);

  const rightArm = new THREE.Group();
  rightArm.position.set(0.27, 1.24, 0.04);
  const rA = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.055, 0.48, 8), hoodieMat);
  rA.position.y = -0.22;
  rightArm.add(rA);

  group.add(leftLeg, rightLeg, torso, head, hood, eyeL, eyeR, leftArm, rightArm);
  return { group, leftArm, rightArm, leftLeg, rightLeg };
}

// Small Wrapped Stash Parcel (Закладка в кустах)
export function createStashParcel(): THREE.Group {
  const group = new THREE.Group();
  const tapeMat = new THREE.MeshStandardMaterial({
    color: 0xfacc15,
    emissive: 0xca8a04,
    emissiveIntensity: 0.55,
    roughness: 0.45,
  });
  const wrap = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.14, 0.18), tapeMat);
  wrap.position.y = 0.12;
  const ring = new THREE.Mesh(
    new THREE.RingGeometry(0.26, 0.34, 16),
    new THREE.MeshBasicMaterial({ color: 0xfacc15, side: THREE.DoubleSide, transparent: true, opacity: 0.7 })
  );
  ring.rotation.x = -Math.PI / 2;
  ring.position.y = 0.04;
  group.add(wrap, ring);
  return group;
}

// Overhead Highway Road Gantry Sign (Выезд на трассу)
export function createHighwaySignGantry(textures: ProceduralTextures): THREE.Group {
  const group = new THREE.Group();
  const steelMat = new THREE.MeshStandardMaterial({ color: 0x64748b, metalness: 0.75, roughness: 0.4 });
  [-3.8, 3.8].forEach((px) => {
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.16, 5.8, 8), steelMat);
    post.position.set(px, 2.9, 0);
    post.castShadow = true;
    group.add(post);
  });
  const beam = new THREE.Mesh(new THREE.BoxGeometry(8.0, 0.22, 0.22), steelMat);
  beam.position.set(0, 5.7, 0);
  const signFramed = makeFramedSign(
    5.6,
    1.75,
    0.16,
    new THREE.MeshStandardMaterial({
      map: textures.highwaySign,
      emissive: 0x16a34a,
      emissiveMap: textures.highwaySign,
      emissiveIntensity: 0.25,
    }),
    0x064e3b
  );
  signFramed.group.position.set(0, 5.15, 0.18);
  group.add(beam, signFramed.group);
  return group;
}

// Extended Countryside Railway Track (рельсы далеко за селом)
export function createLongRailway(textures: ProceduralTextures, halfLength = 125): THREE.Group {
  const group = new THREE.Group();
  const ballastMat = new THREE.MeshStandardMaterial({ color: 0x4b4640, roughness: 0.96 });
  const sleeperMat = new THREE.MeshStandardMaterial({ color: 0x2c1f14, roughness: 0.92 });
  const steelMat = new THREE.MeshStandardMaterial({ color: 0x71717a, roughness: 0.35, metalness: 0.86 });
  const redMat = new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.5 });
  const whiteMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.5 });

  const ballast = new THREE.Mesh(new THREE.BoxGeometry(halfLength * 2, 0.08, 3.6), ballastMat);
  ballast.position.set(0, 0.04, 0);
  ballast.receiveShadow = true;
  group.add(ballast);

  for (let rx = -halfLength + 1; rx <= halfLength - 1; rx += 1.4) {
    const sleeper = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.08, 2.25), sleeperMat);
    sleeper.position.set(rx, 0.09, 0);
    group.add(sleeper);
  }
  [-0.85, 0.85].forEach((rz) => {
    const rail = new THREE.Mesh(new THREE.BoxGeometry(halfLength * 2, 0.12, 0.12), steelMat);
    rail.position.set(0, 0.16, rz);
    group.add(rail);
  });

  // Two railway crossing crossbuck signs & timber level-crossing deck near depot road (x=2)
  [-3.8, 7.8].forEach((cx) => {
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.07, 2.8, 8), steelMat);
    post.position.set(cx, 1.4, 2.4);
    const bar1 = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.14, 0.05), whiteMat);
    bar1.position.set(cx, 2.5, 2.46);
    bar1.rotation.z = 0.65;
    const bar2 = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.14, 0.05), redMat);
    bar2.position.set(cx, 2.5, 2.47);
    bar2.rotation.z = -0.65;
    group.add(post, bar1, bar2);
  });

  // Level crossing timber planks at roadDepot (world x = 2)
  const woodMat = new THREE.MeshStandardMaterial({ map: textures.woodPlank, roughness: 0.9 });
  const plankDeck = new THREE.Mesh(new THREE.BoxGeometry(5.2, 0.14, 3.8), woodMat);
  plankDeck.position.set(2, 0.085, 0);
  plankDeck.receiveShadow = true;
  group.add(plankDeck);

  // Railway crossing warning signal posts + red/white barrier pedestals beside roadDepot (x = -1.35 & +5.35)
  const yellowSignalMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.45 });
  const relayGrayMat = new THREE.MeshStandardMaterial({ color: 0x64748b, roughness: 0.65, metalness: 0.35 });
  const concreteMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.88 });
  const amberLampMat = new THREE.MeshStandardMaterial({
    color: 0xef4444,
    emissive: 0xdc2626,
    emissiveIntensity: 1.15,
    roughness: 0.25,
  });

  [
    [-1.4, 2.35, 1],
    [5.4, -2.35, -1],
  ].forEach(([bx, bz, dir]) => {
    const ped = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.88, 0.46), yellowSignalMat);
    ped.position.set(bx, 0.44, bz);
    const sigPost = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.065, 2.6, 8), steelMat);
    sigPost.position.set(bx, 1.3, bz + dir * 0.55);
    const sigBox = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.28, 0.14), relayGrayMat);
    sigBox.position.set(bx, 2.35, bz + dir * 0.55);
    [-0.17, 0.17].forEach((lx) => {
      const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.085, 8, 8), amberLampMat);
      lamp.position.set(bx + lx, 2.35, bz + dir * 0.63);
      group.add(lamp);
    });
    const boomStub = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.09, 0.08), whiteMat);
    boomStub.position.set(bx + (bx < 2 ? 0.52 : -0.52), 0.92, bz);
    boomStub.rotation.z = bx < 2 ? 0.42 : -0.42;
    const boomStripe = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.095, 0.09), redMat);
    boomStripe.position.set(bx + (bx < 2 ? 0.52 : -0.52), 0.92, bz);
    boomStripe.rotation.z = bx < 2 ? 0.42 : -0.42;
    group.add(ped, sigPost, sigBox, boomStub, boomStripe);
  });

  // Trackside SCB Relay Cabinets (Шкафы СЦБ), Concrete Telegraph Poles & Kilometer Picket Posts
  [-34, 21, -72, 62].forEach((rx, idx) => {
    const sz = idx % 2 === 0 ? 2.55 : -2.65;
    const cab = new THREE.Mesh(new THREE.BoxGeometry(1.25, 1.48, 0.68), relayGrayMat);
    cab.position.set(rx, 0.74, sz);
    const cap = new THREE.Mesh(new THREE.BoxGeometry(1.34, 0.1, 0.76), concreteMat);
    cap.position.set(rx, 1.5, sz);
    const stripe = new THREE.Mesh(new THREE.BoxGeometry(1.27, 0.14, 0.7), yellowSignalMat);
    stripe.position.set(rx, 1.18, sz);
    group.add(cab, cap, stripe);
  });

  for (let px = -104; px <= 104; px += 26) {
    if (px > -16 && px < 18) continue; // Keep Wagon Depot & crossing yard clear
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.14, 5.2, 6), concreteMat);
    pole.position.set(px, 2.6, -2.95);
    const arm = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.1, 0.1), steelMat);
    arm.position.set(px, 4.75, -2.95);
    group.add(pole, arm);

    // Alternating white/black kilometer picket post on ballast edge
    const kmPost = new THREE.Mesh(new THREE.BoxGeometry(0.16, 1.1, 0.14), whiteMat);
    kmPost.position.set(px + 9, 0.55, 2.18);
    const kmBand = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.24, 0.16), redMat);
    kmBand.position.set(px + 9, 0.96, 2.18);
    group.add(kmPost, kmBand);
  }

  // Stacked Spare Sleepers & Spare Rail Piles along Siding
  [
    [-15.5, -2.9],
    [16.8, 2.65],
  ].forEach(([sx, sz]) => {
    for (let row = 0; row < 3; row++) {
      for (let col = 0; col < 2; col++) {
        const sp = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.14, 0.26), sleeperMat);
        sp.position.set(sx, 0.07 + row * 0.14, sz + (col - 0.5) * 0.34);
        group.add(sp);
      }
    }
  });

  // Dedicated Curved + Straight Railway Branch Spur ("Ветка ЖД") from main track (-28, 0) into Wagon Depot siding (x = -12..+14.5, local z = -7.0 -> world z = -59.8)
  const spurSteps = 18;
  for (let i = 0; i <= spurSteps; i++) {
    const t = i / spurSteps;
    const sx = -28 + t * 16.2;
    const smoothT = t * t * (3 - 2 * t);
    const sz = -smoothT * 7.0;
    const dx = 16.2;
    const dz = -7.0 * (6 * t * (1 - t));
    const yaw = Math.atan2(-dz, dx);

    const sleeper = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.08, 2.25), sleeperMat);
    sleeper.position.set(sx, 0.085, sz);
    sleeper.rotation.y = yaw;
    const ballastSeg = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.07, 3.4), ballastMat);
    ballastSeg.position.set(sx, 0.035, sz);
    ballastSeg.rotation.y = yaw;
    ballastSeg.receiveShadow = true;
    group.add(ballastSeg, sleeper);

    if (i < spurSteps) {
      const t2 = (i + 1) / spurSteps;
      const sx2 = -28 + t2 * 16.2;
      const smoothT2 = t2 * t2 * (3 - 2 * t2);
      const sz2 = -smoothT2 * 7.0;
      const segLen = Math.hypot(sx2 - sx, sz2 - sz) + 0.06;
      const midX = (sx + sx2) * 0.5;
      const midZ = (sz + sz2) * 0.5;
      const segYaw = Math.atan2(-(sz2 - sz), sx2 - sx);
      const nx = -Math.sin(segYaw);
      const nz = Math.cos(segYaw);
      [-0.85, 0.85].forEach((off) => {
        const railSeg = new THREE.Mesh(new THREE.BoxGeometry(segLen, 0.12, 0.12), steelMat);
        railSeg.position.set(midX + nx * off, 0.155, midZ + nz * off);
        railSeg.rotation.y = segYaw;
        group.add(railSeg);
      });
    }
  }

  // Straight branch track running East right through Wagon Depot siding (x = -11.8 .. +14.8, z = -7.0 -> world -59.8)
  const spurBallast = new THREE.Mesh(new THREE.BoxGeometry(26.6, 0.07, 3.4), ballastMat);
  spurBallast.position.set(1.5, 0.035, -7.0);
  spurBallast.receiveShadow = true;
  group.add(spurBallast);
  for (let rx = -11.2; rx <= 14.4; rx += 1.2) {
    const sl = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.08, 2.25), sleeperMat);
    sl.position.set(rx, 0.085, -7.0);
    group.add(sl);
  }
  [-7.85, -6.15].forEach((rz) => {
    const spurRail = new THREE.Mesh(new THREE.BoxGeometry(26.6, 0.12, 0.12), steelMat);
    spurRail.position.set(1.5, 0.155, rz);
    group.add(spurRail);
  });

  // Turnout Switch Stand & Lever (Стрелочный перевод)
  const switchBase = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.25, 0.55), sleeperMat);
  switchBase.position.set(-28.4, 0.12, -1.9);
  const switchMast = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.05, 1.35, 6), steelMat);
  switchMast.position.set(-28.4, 0.8, -1.9);
  const switchTarget = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.32, 0.08), redMat);
  switchTarget.position.set(-28.4, 1.48, -1.9);
  const switchLever = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.72, 0.08), whiteMat);
  switchLever.position.set(-28.4, 0.52, -1.65);
  switchLever.rotation.x = 0.45;
  group.add(switchBase, switchMast, switchTarget, switchLever);

  return group;
}

// Detailed Steel Waste Dumpster with Wheels, Ribbed Sides, Dual Lids & Trash Bags
export function createDetailedDumpster(textures: ProceduralTextures): THREE.Group {
  const group = new THREE.Group();
  const steelMat = new THREE.MeshStandardMaterial({
    map: textures.dumpsterSteel,
    roughness: 0.62,
    metalness: 0.45,
  });
  const darkMetal = new THREE.MeshStandardMaterial({ color: 0x18181b, roughness: 0.55, metalness: 0.72 });
  const lidMat = new THREE.MeshStandardMaterial({ color: 0x1f2937, roughness: 0.75 });
  const bagMat = new THREE.MeshStandardMaterial({ color: 0x09090b, roughness: 0.35, metalness: 0.1 });

  // Caster wheels
  [
    [-1.05, -0.68],
    [1.05, -0.68],
    [-1.05, 0.68],
    [1.05, 0.68],
  ].forEach(([wx, wz]) => {
    const wheel = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.08, 10), darkMetal);
    wheel.rotation.z = Math.PI / 2;
    wheel.position.set(wx, 0.14, wz);
    group.add(wheel);
  });

  // Main ribbed steel tub
  const body = new THREE.Mesh(new THREE.BoxGeometry(2.55, 1.25, 1.65), steelMat);
  body.position.set(0, 0.88, 0);
  body.castShadow = true;
  body.receiveShadow = true;

  // Top steel collar & side forklift pockets
  const rim = new THREE.Mesh(new THREE.BoxGeometry(2.68, 0.12, 1.76), darkMetal);
  rim.position.set(0, 1.52, 0);
  [-1.34, 1.34].forEach((px) => {
    const pocket = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.24, 0.62), darkMetal);
    pocket.position.set(px, 0.82, 0);
    group.add(pocket);
  });

  // Dual slanted hinged lids (right lid propped open by trash bags!)
  const lidL = new THREE.Mesh(new THREE.BoxGeometry(1.26, 0.09, 1.72), lidMat);
  lidL.position.set(-0.64, 1.62, 0);
  lidL.rotation.x = 0.06;
  const lidR = new THREE.Mesh(new THREE.BoxGeometry(1.26, 0.09, 1.72), lidMat);
  lidR.position.set(0.64, 1.78, -0.15);
  lidR.rotation.x = -0.35;

  // Overflowing black garbage bags
  [
    [0.52, 1.56, 0.22, 0.34],
    [0.85, 1.52, -0.18, 0.3],
    [0.25, 1.52, -0.2, 0.26],
  ].forEach(([bx, by, bz, br]) => {
    const bag = new THREE.Mesh(new THREE.DodecahedronGeometry(br, 1), bagMat);
    bag.position.set(bx, by, bz);
    group.add(bag);
  });

  group.add(body, rim, lidL, lidR);
  return group;
}

export interface PitBikeRig {
  group: THREE.Group;
  frontWheel: THREE.Group;
  rearWheel: THREE.Group;
  handlebar: THREE.Group;
  exhaustTip: THREE.Vector3;
}

// Knobby "Farting" 125cc Pit Bike for Village Schoolboys
export function createPitBike(colorHex = 0xef4444): PitBikeRig {
  const group = new THREE.Group();
  const plasticMat = new THREE.MeshStandardMaterial({ color: colorHex, roughness: 0.35, metalness: 0.2 });
  const frameMat = new THREE.MeshStandardMaterial({ color: 0x18181b, roughness: 0.6, metalness: 0.5 });
  const chromeMat = new THREE.MeshStandardMaterial({ color: 0xd4d4d8, roughness: 0.25, metalness: 0.88 });
  const tireMat = new THREE.MeshStandardMaterial({ color: 0x111113, roughness: 0.92 });
  const seatMat = new THREE.MeshStandardMaterial({ color: 0x27272a, roughness: 0.82 });

  const buildSpokedWheel = (radius: number, tube: number, hubR: number, width: number): THREE.Group => {
    const wg = new THREE.Group();
    const tire = new THREE.Mesh(new THREE.TorusGeometry(radius, tube, 8, 16), tireMat);
    tire.rotation.y = Math.PI / 2;
    tire.castShadow = true;
    const hub = new THREE.Mesh(new THREE.CylinderGeometry(hubR, hubR, width, 10), chromeMat);
    hub.rotation.z = Math.PI / 2;
    const spokeA = new THREE.Mesh(new THREE.BoxGeometry(0.03, radius * 1.85, 0.025), chromeMat);
    const spokeB = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.025, radius * 1.85), chromeMat);
    wg.add(tire, hub, spokeA, spokeB);
    return wg;
  };

  const rearWheel = buildSpokedWheel(0.28, 0.075, 0.14, 0.12);
  rearWheel.position.set(0, 0.35, -0.58);

  const frontWheel = buildSpokedWheel(0.32, 0.07, 0.15, 0.11);
  frontWheel.position.set(0, 0.39, 0.66);

  // Chassis frame, engine block & mono-shock
  const engine = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.3, 0.34), chromeMat);
  engine.position.set(0, 0.44, 0.04);
  const frameBar = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.14, 1.05), frameMat);
  frameBar.position.set(0, 0.64, -0.02);
  frameBar.rotation.x = 0.24;

  const tank = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.22, 0.44), plasticMat);
  tank.position.set(0, 0.78, 0.22);
  const seat = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.12, 0.68), seatMat);
  seat.position.set(0, 0.76, -0.24);
  const rearFender = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.06, 0.48), plasticMat);
  rearFender.position.set(0, 0.72, -0.68);
  rearFender.rotation.x = -0.22;

  // Upturned 2-stroke "farting" exhaust muffler
  const muffler = new THREE.Mesh(new THREE.CylinderGeometry(0.052, 0.045, 0.64, 8), chromeMat);
  muffler.rotation.x = Math.PI / 2.3;
  muffler.position.set(0.17, 0.56, -0.34);

  // Front fork + Handlebar + Number plate + High MX Fender
  const handlebar = new THREE.Group();
  handlebar.position.set(0, 0.85, 0.48);
  const fork = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.72, 8), chromeMat);
  fork.position.set(0, -0.22, 0.1);
  fork.rotation.x = -0.32;
  const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.72, 8), frameMat);
  bar.rotation.z = Math.PI / 2;
  bar.position.set(0, 0.14, 0);
  const numPlate = new THREE.Mesh(
    new THREE.BoxGeometry(0.28, 0.26, 0.05),
    new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.4 })
  );
  numPlate.position.set(0, 0.06, 0.14);
  numPlate.rotation.x = -0.25;
  const frontFender = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.05, 0.44), plasticMat);
  frontFender.position.set(0, -0.08, 0.24);
  handlebar.add(fork, bar, numPlate, frontFender);

  group.add(rearWheel, frontWheel, engine, frameBar, tank, seat, rearFender, muffler, handlebar);
  return { group, frontWheel, rearWheel, handlebar, exhaustTip: new THREE.Vector3(0.17, 0.64, -0.65) };
}

// Schoolboy Pit-Bike Rider NPC (Школьник в шлеме с рюкзаком)
export function createSchoolboyNpc(variant: 0 | 1 | 2): NpcRig {
  const group = new THREE.Group();
  const hoodieColors = [0xdc2626, 0x16a34a, 0xea580c];
  const hoodieMat = new THREE.MeshStandardMaterial({ color: hoodieColors[variant], roughness: 0.82 });
  const shortsMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.88 });
  const skinMat = new THREE.MeshStandardMaterial({ color: 0xe2bea2, roughness: 0.75 });
  const shoeMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.55 });
  const helmetMat = new THREE.MeshStandardMaterial({ color: 0x18181b, roughness: 0.3, metalness: 0.4 });
  const visorMat = new THREE.MeshStandardMaterial({ color: 0x38bdf8, roughness: 0.15, metalness: 0.7 });
  const packMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.85 });

  const leftLeg = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.068, 0.52, 8), shortsMat);
  leftLeg.position.set(-0.11, 0.26, 0);
  const shoeL = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.09, 0.2), shoeMat);
  shoeL.position.set(0, -0.24, 0.03);
  leftLeg.add(shoeL);

  const rightLeg = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.068, 0.52, 8), shortsMat);
  rightLeg.position.set(0.11, 0.26, 0);
  const shoeR = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.09, 0.2), shoeMat);
  shoeR.position.set(0, -0.24, 0.03);
  rightLeg.add(shoeR);

  const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.22, 0.62, 10), hoodieMat);
  torso.position.y = 0.82;
  torso.castShadow = true;

  const schoolBag = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.42, 0.18), packMat);
  schoolBag.position.set(0, 0.85, -0.24);

  const head = new THREE.Mesh(new THREE.SphereGeometry(0.2, 12, 10), helmetMat);
  head.position.y = 1.32;
  const goggles = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.09, 0.12), visorMat);
  goggles.position.set(0, 1.34, 0.16);

  const leftArm = new THREE.Group();
  leftArm.position.set(-0.25, 1.06, 0);
  const lA = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.055, 0.42, 8), hoodieMat);
  lA.position.y = -0.19;
  const lH = new THREE.Mesh(new THREE.SphereGeometry(0.055, 6, 6), skinMat);
  lH.position.y = -0.42;
  leftArm.add(lA, lH);

  const rightArm = new THREE.Group();
  rightArm.position.set(0.25, 1.06, 0);
  const rA = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.055, 0.42, 8), hoodieMat);
  rA.position.y = -0.19;
  const rH = new THREE.Mesh(new THREE.SphereGeometry(0.055, 6, 6), skinMat);
  rH.position.y = -0.42;
  rightArm.add(rA, rH);

  group.add(leftLeg, rightLeg, torso, schoolBag, head, goggles, leftArm, rightArm);
  return { group, leftArm, rightArm, leftLeg, rightLeg };
}

// Villager NPC for Real 3D Selpo Store Queue (Жители в очереди с авоськами и шапками)
export function createQueueVillagerNpc(variant: 0 | 1 | 2 | 3): NpcRig {
  const group = new THREE.Group();
  const coatHex = [0x3b4d3b, 0x5c3c2e, 0x2f3e4e, 0x6b2f3c][variant];
  const hatHex = [0x27272a, 0x713f12, 0x1e293b, 0x7f1d1d][variant];
  const coatMat = new THREE.MeshStandardMaterial({ color: coatHex, roughness: 0.88 });
  const pantsMat = new THREE.MeshStandardMaterial({ color: 0x1f2937, roughness: 0.9 });
  const skinMat = new THREE.MeshStandardMaterial({ color: 0xe0b998, roughness: 0.78 });
  const hatMat = new THREE.MeshStandardMaterial({ color: hatHex, roughness: 0.85 });
  const bagMat = new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.8 });
  const eyeMat = new THREE.MeshStandardMaterial({ color: 0x18181b, roughness: 0.25 });

  const leftLeg = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.09, 0.62, 8), pantsMat);
  leftLeg.position.set(-0.13, 0.31, 0);
  const rightLeg = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.09, 0.62, 8), pantsMat);
  rightLeg.position.set(0.13, 0.31, 0);

  const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.3, 0.82, 10), coatMat);
  torso.position.y = 1.02;
  torso.castShadow = true;

  const head = new THREE.Mesh(new THREE.SphereGeometry(0.2, 12, 10), skinMat);
  head.position.y = 1.6;
  const hat =
    variant % 2 === 0
      ? new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.16, 10), hatMat)
      : new THREE.Mesh(new THREE.SphereGeometry(0.215, 10, 8, 0, Math.PI * 2, 0, Math.PI * 0.56), hatMat);
  hat.position.y = variant % 2 === 0 ? 1.78 : 1.63;
  const eyeL = new THREE.Mesh(new THREE.SphereGeometry(0.02, 6, 6), eyeMat);
  eyeL.position.set(-0.065, 1.62, 0.18);
  const eyeR = new THREE.Mesh(new THREE.SphereGeometry(0.02, 6, 6), eyeMat);
  eyeR.position.set(0.065, 1.62, 0.18);

  const leftArm = new THREE.Group();
  leftArm.position.set(-0.31, 1.32, 0);
  const lA = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.065, 0.48, 8), coatMat);
  lA.position.y = -0.22;
  const lH = new THREE.Mesh(new THREE.SphereGeometry(0.06, 8, 8), skinMat);
  lH.position.y = -0.48;
  leftArm.add(lA, lH);

  const rightArm = new THREE.Group();
  rightArm.position.set(0.31, 1.32, 0);
  const rA = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.065, 0.48, 8), coatMat);
  rA.position.y = -0.22;
  const rH = new THREE.Mesh(new THREE.SphereGeometry(0.06, 8, 8), skinMat);
  rH.position.y = -0.48;
  // String bag (авоська) in right hand
  const avoska = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.28, 0.14), bagMat);
  avoska.position.set(0.02, -0.64, 0.04);
  rightArm.add(rA, rH, avoska);

  group.add(leftLeg, rightLeg, torso, head, hat, eyeL, eyeR, leftArm, rightArm);
  return { group, leftArm, rightArm, leftLeg, rightLeg };
}

// Blacksmith Forge Hearth & Iron Anvil Props for Izba Kuzneca Semyona
export function createBlacksmithAnvilProps(): THREE.Group {
  const group = new THREE.Group();
  const stoneMat = new THREE.MeshStandardMaterial({ color: 0x57534e, roughness: 0.95 });
  const ironMat = new THREE.MeshStandardMaterial({ color: 0x27272a, metalness: 0.85, roughness: 0.35 });
  const woodMat = new THREE.MeshStandardMaterial({ color: 0x451a03, roughness: 0.9 });
  const emberMat = new THREE.MeshStandardMaterial({
    color: 0xf97316,
    emissive: 0xea580c,
    emissiveIntensity: 1.4,
  });

  // Forge stone hearth
  const hearth = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.95, 1.1), stoneMat);
  hearth.position.set(0, 0.475, 0);
  hearth.castShadow = true;
  const coals = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.14, 0.6), emberMat);
  coals.position.set(0, 0.96, 0);

  // Oak stump + Iron Anvil
  const stump = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.36, 0.58, 10), woodMat);
  stump.position.set(1.35, 0.29, 0.2);
  stump.castShadow = true;
  const anvilBase = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.16, 0.28), ironMat);
  anvilBase.position.set(1.35, 0.64, 0.2);
  const anvilTop = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.2, 0.24), ironMat);
  anvilTop.position.set(1.35, 0.8, 0.2);
  const horn = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.32, 8), ironMat);
  horn.rotation.z = -Math.PI / 2;
  horn.position.set(1.8, 0.82, 0.2);

  group.add(hearth, coals, stump, anvilBase, anvilTop, horn);
  return group;
}

// Walkable Rural Police Station with SIZO Detention Cell (Полицейский участок + СИЗО с решёткой)
export function createPoliceStationWithSizo(textures: ProceduralTextures): {
  group: THREE.Group;
  roofGroup: THREE.Group;
  doorPivot: THREE.Group;
  cellDoorPivot: THREE.Group;
  beaconRed: THREE.Mesh;
  beaconBlue: THREE.Mesh;
  beaconRedLight: THREE.PointLight;
  beaconBlueLight: THREE.PointLight;
} {
  const group = new THREE.Group();
  const wallMat = new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.85 });
  const stripeMat = new THREE.MeshStandardMaterial({ color: 0x1d4ed8, roughness: 0.55 });
  const floorMat = new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.92 });
  const roofMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.65, metalness: 0.35 });
  const ironMat = new THREE.MeshStandardMaterial({ color: 0x27272a, metalness: 0.82, roughness: 0.32 });
  const woodMat = new THREE.MeshStandardMaterial({ map: textures.woodPlank, roughness: 0.88 });
  const deskMat = new THREE.MeshStandardMaterial({ color: 0x5c4033, roughness: 0.8 });
  const glassMat = makeRealisticGlassMat(0xbae6fd, 0.45);
  const trimMat = new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.65 });

  // Solid Concrete Foundation Floor (9.2m x 6.0m)
  const floor = new THREE.Mesh(new THREE.BoxGeometry(9.2, 0.18, 6.0), floorMat);
  floor.position.set(0, 0.09, 0);
  floor.receiveShadow = true;

  // Perimeter Walls (non-overlapping exact seams so zero z-fighting occurs!)
  const backWall = new THREE.Mesh(new THREE.BoxGeometry(8.72, 3.4, 0.24), wallMat);
  backWall.position.set(0, 1.88, -2.88);
  backWall.castShadow = true;
  const wallL = new THREE.Mesh(new THREE.BoxGeometry(0.24, 3.4, 6.0), wallMat);
  wallL.position.set(-4.48, 1.88, 0);
  wallL.castShadow = true;
  const wallR = new THREE.Mesh(new THREE.BoxGeometry(0.24, 3.4, 6.0), wallMat);
  wallR.position.set(4.48, 1.88, 0);
  wallR.castShadow = true;

  // Front Wall with Wide Entrance Door Gap (x = -2.55 .. -0.45, flush against wallL/wallR at ±4.36)
  const frontL = new THREE.Mesh(new THREE.BoxGeometry(1.81, 3.4, 0.24), wallMat);
  frontL.position.set(-3.455, 1.88, 2.88);
  const frontR = new THREE.Mesh(new THREE.BoxGeometry(4.81, 3.4, 0.24), wallMat);
  frontR.position.set(1.955, 1.88, 2.88);
  const doorHeader = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.88, 0.24), wallMat);
  doorHeader.position.set(-1.5, 3.14, 2.88);

  // Exterior Police Blue Stripes (proud outside surface only — zero z-fighting with walls)
  const stripeF1 = new THREE.Mesh(new THREE.BoxGeometry(1.83, 0.34, 0.04), stripeMat);
  stripeF1.position.set(-3.46, 1.35, 3.025);
  const stripeF2 = new THREE.Mesh(new THREE.BoxGeometry(4.83, 0.34, 0.04), stripeMat);
  stripeF2.position.set(1.96, 1.35, 3.025);
  const stripeSideL = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.34, 6.04), stripeMat);
  stripeSideL.position.set(-4.625, 1.35, 0);
  const stripeSideR = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.34, 6.04), stripeMat);
  stripeSideR.position.set(4.625, 1.35, 0);
  group.add(stripeSideL, stripeSideR);

  // Hinged Front Entrance Door (x = -2.52 .. -0.48 at z = 2.88)
  const doorPivot = new THREE.Group();
  doorPivot.position.set(-2.52, 0.18, 2.88);
  const doorLeaf = new THREE.Mesh(
    new THREE.BoxGeometry(2.02, 2.48, 0.12),
    new THREE.MeshStandardMaterial({ color: 0x1e3a5f, roughness: 0.6 })
  );
  doorLeaf.position.set(1.01, 1.24, 0);
  const doorHandle = new THREE.Mesh(
    new THREE.BoxGeometry(0.1, 0.22, 0.2),
    new THREE.MeshStandardMaterial({ color: 0xfacc15, metalness: 0.8, roughness: 0.3 })
  );
  doorHandle.position.set(1.82, 1.1, 0);
  doorPivot.add(doorLeaf, doorHandle);

  // Front Windows
  const winDesk = makeRealisticWindow(1.4, 1.15, trimMat, new THREE.MeshStandardMaterial({ color: 0xfef08a, emissive: 0xd97706, emissiveIntensity: 0.45 }), glassMat, 0xfef3c7);
  winDesk.position.set(-3.46, 2.22, 3.03);
  // Barred SIZO Window on Front Right (deep interior tint so iron cell bars pop cleanly)
  const sizoWin = makeRealisticWindow(1.6, 1.0, trimMat, new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.9 }), glassMat, 0x334155);
  sizoWin.position.set(2.4, 2.22, 3.03);
  for (let bx = 1.85; bx <= 2.95; bx += 0.28) {
    const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.98, 6), ironMat);
    bar.position.set(bx, 2.22, 3.09);
    group.add(bar);
  }

  // Interior Duty Desk (Дежурная часть, Left side)
  const desk = new THREE.Mesh(new THREE.BoxGeometry(2.4, 1.0, 0.9), deskMat);
  desk.position.set(-2.8, 0.68, -1.2);
  desk.castShadow = true;
  const monitor = new THREE.Mesh(
    new THREE.BoxGeometry(0.55, 0.38, 0.08),
    new THREE.MeshStandardMaterial({ color: 0x0f172a, emissive: 0x1d4ed8, emissiveIntensity: 0.45 })
  );
  monitor.position.set(-2.8, 1.38, -1.2);

  // SIZO Detention Cell Partition with Vertical Iron Bars (x = 0.4, z = -2.8..1.8 & front z = 1.8, x = 0.4..4.4)
  for (let bz = -2.6; bz <= 1.7; bz += 0.28) {
    const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 2.8, 8), ironMat);
    bar.position.set(0.4, 1.58, bz);
    group.add(bar);
  }
  const topRailSide = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.12, 4.6), ironMat);
  topRailSide.position.set(0.4, 2.96, -0.5);
  const midRailSide = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.08, 4.6), ironMat);
  midRailSide.position.set(0.4, 1.5, -0.5);

  // Fixed front SIZO cage bars (x = 2.2 .. 4.35 at z = 1.8)
  for (let bx = 2.2; bx <= 4.35; bx += 0.28) {
    const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 2.8, 8), ironMat);
    bar.position.set(bx, 1.58, 1.8);
    group.add(bar);
  }
  const topRailFront = new THREE.Mesh(new THREE.BoxGeometry(4.1, 0.12, 0.1), ironMat);
  topRailFront.position.set(2.4, 2.96, 1.8);

  // Hinged SIZO Iron Bar Cell Door (x = 0.48 .. 2.06 at z = 1.8)
  const cellDoorPivot = new THREE.Group();
  cellDoorPivot.position.set(0.48, 0.18, 1.8);
  const cellFrameT = new THREE.Mesh(new THREE.BoxGeometry(1.58, 0.09, 0.09), ironMat);
  cellFrameT.position.set(0.79, 2.52, 0);
  const cellFrameB = new THREE.Mesh(new THREE.BoxGeometry(1.58, 0.09, 0.09), ironMat);
  cellFrameB.position.set(0.79, 0.12, 0);
  for (let cx = 0.12; cx <= 1.48; cx += 0.26) {
    const cbar = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.028, 2.44, 6), ironMat);
    cbar.position.set(cx, 1.32, 0);
    cellDoorPivot.add(cbar);
  }
  const cellLock = new THREE.Mesh(
    new THREE.BoxGeometry(0.18, 0.24, 0.16),
    new THREE.MeshStandardMaterial({ color: 0xf59e0b, metalness: 0.8, roughness: 0.3 })
  );
  cellLock.position.set(1.42, 1.22, 0.06);
  cellDoorPivot.add(cellFrameT, cellFrameB, cellLock);

  // Wooden Bunks inside SIZO Cell
  const bunk1 = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.48, 0.85), woodMat);
  bunk1.position.set(3.2, 0.42, -2.25);
  const bunk2 = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.48, 0.85), woodMat);
  bunk2.position.set(3.2, 0.42, -0.4);
  const sizoBucket = new THREE.Mesh(
    new THREE.CylinderGeometry(0.2, 0.16, 0.36, 10),
    new THREE.MeshStandardMaterial({ color: 0x71717a, metalness: 0.7, roughness: 0.4 })
  );
  sizoBucket.position.set(3.95, 0.36, 1.25);

  const interiorLight = new THREE.PointLight(0xe0f2fe, 7, 13, 1.4);
  interiorLight.position.set(0, 3.0, 0);

  // Removable Roof Group (hides inside Police Station!) + Red/Blue Police Beacons + Roof-mounted Signboard
  const roofGroup = new THREE.Group();
  const roofL = new THREE.Mesh(new THREE.BoxGeometry(9.8, 0.22, 3.65), roofMat);
  roofL.position.set(0, 4.18, -1.48);
  roofL.rotation.x = -0.32;
  roofL.castShadow = true;
  const roofR = new THREE.Mesh(new THREE.BoxGeometry(9.8, 0.22, 3.65), roofMat);
  roofR.position.set(0, 4.18, 1.48);
  roofR.rotation.x = 0.32;
  roofR.castShadow = true;
  const ceiling = new THREE.Mesh(
    new THREE.PlaneGeometry(8.68, 5.5),
    new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.9, side: THREE.DoubleSide })
  );
  ceiling.rotation.x = Math.PI / 2;
  ceiling.position.set(0, 3.55, 0);

  // Triangular East & West Roof Gables outside walls (zero coplanar flicker)
  const polGableShape = new THREE.Shape();
  polGableShape.moveTo(-2.98, 0);
  polGableShape.lineTo(2.98, 0);
  polGableShape.lineTo(0, 1.15);
  polGableShape.closePath();
  const polGableGeo = new THREE.ShapeGeometry(polGableShape);
  const gableL = new THREE.Mesh(polGableGeo, wallMat);
  gableL.rotation.y = -Math.PI / 2;
  gableL.position.set(-4.615, 3.58, 0);
  const gableR = new THREE.Mesh(polGableGeo, wallMat);
  gableR.rotation.y = Math.PI / 2;
  gableR.position.set(4.615, 3.58, 0);

  const beaconRed = new THREE.Mesh(
    new THREE.CylinderGeometry(0.16, 0.18, 0.26, 10),
    new THREE.MeshStandardMaterial({ color: 0xef4444, emissive: 0xdc2626, emissiveIntensity: 1.5 })
  );
  beaconRed.position.set(-0.55, 4.65, 0);
  const beaconBlue = new THREE.Mesh(
    new THREE.CylinderGeometry(0.16, 0.18, 0.26, 10),
    new THREE.MeshStandardMaterial({ color: 0x3b82f6, emissive: 0x2563eb, emissiveIntensity: 1.5 })
  );
  beaconBlue.position.set(0.55, 4.65, 0);
  const beaconRedLight = new THREE.PointLight(0xef4444, 0, 14, 1.5);
  beaconRedLight.position.set(-0.55, 4.95, 0.35);
  const beaconBlueLight = new THREE.PointLight(0x3b82f6, 0, 14, 1.5);
  beaconBlueLight.position.set(0.55, 4.95, 0.35);

  // Framed Police Signboard mounted cleanly onto front roof eaves (hides cleanly when inside, zero clipping!)
  const signFramed = makeFramedSign(
    4.6,
    1.25,
    0.16,
    new THREE.MeshStandardMaterial({
      map: textures.policeSign,
      emissive: 0x1d4ed8,
      emissiveMap: textures.policeSign,
      emissiveIntensity: 0.45,
    }),
    0x0f172a
  );
  signFramed.group.position.set(0, 4.38, 2.35);
  [-1.5, 1.5].forEach((sx) => {
    const strut = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.72, 0.1), ironMat);
    strut.position.set(sx, 3.92, 2.3);
    roofGroup.add(strut);
  });

  roofGroup.add(roofL, roofR, ceiling, gableL, gableR, beaconRed, beaconBlue, beaconRedLight, beaconBlueLight, signFramed.group);

  group.add(
    floor,
    backWall,
    wallL,
    wallR,
    frontL,
    frontR,
    doorHeader,
    stripeF1,
    stripeF2,
    doorPivot,
    winDesk,
    sizoWin,
    desk,
    monitor,
    topRailSide,
    midRailSide,
    topRailFront,
    cellDoorPivot,
    bunk1,
    bunk2,
    sizoBucket,
    interiorLight,
    roofGroup
  );
  return { group, roofGroup, doorPivot, cellDoorPivot, beaconRed, beaconBlue, beaconRedLight, beaconBlueLight };
}

// Detained Homeless NPC inside Police SIZO Cell
export function createSizoDetaineeNpc(variant: 0 | 1): NpcRig {
  const group = new THREE.Group();
  const coatMat = new THREE.MeshStandardMaterial({ color: variant === 0 ? 0x4b5563 : 0x57534e, roughness: 0.94 });
  const pantsMat = new THREE.MeshStandardMaterial({ color: 0x1f2937, roughness: 0.92 });
  const skinMat = new THREE.MeshStandardMaterial({ color: 0xcba184, roughness: 0.82 });
  const beardMat = new THREE.MeshStandardMaterial({ color: variant === 0 ? 0x27272a : 0x71717a, roughness: 0.92 });
  const hatMat = new THREE.MeshStandardMaterial({ color: variant === 0 ? 0x1e293b : 0x7f1d1d, roughness: 0.88 });
  const eyeMat = new THREE.MeshStandardMaterial({ color: 0x18181b });

  const leftLeg = new THREE.Mesh(new THREE.CylinderGeometry(0.095, 0.09, 0.58, 8), pantsMat);
  leftLeg.position.set(-0.12, 0.29, 0);
  const rightLeg = new THREE.Mesh(new THREE.CylinderGeometry(0.095, 0.09, 0.58, 8), pantsMat);
  rightLeg.position.set(0.12, 0.29, 0);

  const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.29, 0.78, 10), coatMat);
  torso.position.y = 0.96;
  torso.castShadow = true;

  const head = new THREE.Mesh(new THREE.SphereGeometry(0.19, 10, 10), skinMat);
  head.position.y = 1.52;
  const beard = new THREE.Mesh(new THREE.SphereGeometry(0.16, 8, 8), beardMat);
  beard.scale.set(1.0, 0.85, 0.75);
  beard.position.set(0, 1.4, 0.08);
  const beanie = new THREE.Mesh(new THREE.SphereGeometry(0.205, 10, 8, 0, Math.PI * 2, 0, Math.PI * 0.55), hatMat);
  beanie.position.y = 1.56;
  const eyeL = new THREE.Mesh(new THREE.SphereGeometry(0.02, 6, 6), eyeMat);
  eyeL.position.set(-0.06, 1.54, 0.17);
  const eyeR = new THREE.Mesh(new THREE.SphereGeometry(0.02, 6, 6), eyeMat);
  eyeR.position.set(0.06, 1.54, 0.17);

  const leftArm = new THREE.Group();
  leftArm.position.set(-0.3, 1.24, 0);
  const lA = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.064, 0.46, 8), coatMat);
  lA.position.y = -0.22;
  leftArm.add(lA);

  const rightArm = new THREE.Group();
  rightArm.position.set(0.3, 1.24, 0);
  const rA = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.064, 0.46, 8), coatMat);
  rA.position.y = -0.22;
  rightArm.add(rA);

  group.add(leftLeg, rightLeg, torso, head, beard, beanie, eyeL, eyeR, leftArm, rightArm);
  return { group, leftArm, rightArm, leftLeg, rightLeg };
}

// Detailed Abandoned ZIL-130 Truck on Far End of M-4 Highway
export function createAbandonedTruck(textures: ProceduralTextures): THREE.Group {
  const group = new THREE.Group();
  const cabMat = new THREE.MeshStandardMaterial({ map: textures.truckRust, roughness: 0.82, metalness: 0.35 });
  const whiteMaskMat = new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.82, metalness: 0.15 });
  const rustIronMat = new THREE.MeshStandardMaterial({ color: 0x451a03, roughness: 0.88, metalness: 0.45 });
  const chassisMat = new THREE.MeshStandardMaterial({ color: 0x27272a, roughness: 0.78, metalness: 0.6 });
  const chromeMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.45, metalness: 0.75 });
  const woodMat = new THREE.MeshStandardMaterial({ map: textures.woodPlank, roughness: 0.94 });
  const tireMat = new THREE.MeshStandardMaterial({ color: 0x18181b, roughness: 0.94 });
  const tarpMat = new THREE.MeshStandardMaterial({ color: 0x3f6212, roughness: 0.92 });
  const drumMat = new THREE.MeshStandardMaterial({ color: 0x991b1b, roughness: 0.78, metalness: 0.42 });
  const glassMat = new THREE.MeshStandardMaterial({
    color: 0x64748b,
    roughness: 0.4,
    metalness: 0.2,
    transparent: true,
    opacity: 0.55,
  });

  // Main tilted frame (left front wheel missing, so truck tilts slightly down-left!)
  const bodyRoot = new THREE.Group();
  bodyRoot.rotation.z = 0.09;
  bodyRoot.rotation.x = 0.04;

  const frame = new THREE.Mesh(new THREE.BoxGeometry(1.7, 0.25, 6.2), chassisMat);
  frame.position.set(0, 0.62, 0);
  const fuelTank = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 1.05, 10), rustIronMat);
  fuelTank.rotation.x = Math.PI / 2;
  fuelTank.position.set(-0.96, 0.68, 0.1);
  const footStepR = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.06, 0.75), chassisMat);
  footStepR.position.set(1.06, 0.62, 0.7);
  const exhaustStack = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.065, 1.9, 8), chromeMat);
  exhaustStack.position.set(1.05, 1.72, 0.0);

  // Rusted ZIL-130 Style Rounded Hood + White Nose Mask + Cab + Sun Visor + Mirrors
  const hood = new THREE.Mesh(new THREE.BoxGeometry(1.75, 0.95, 1.6), cabMat);
  hood.position.set(0, 1.18, 2.0);
  hood.castShadow = true;

  const noseMask = new THREE.Mesh(new THREE.BoxGeometry(1.68, 0.76, 0.14), whiteMaskMat);
  noseMask.position.set(0, 1.16, 2.78);

  const engine = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.55, 0.95), rustIronMat);
  engine.position.set(0, 1.38, 2.05);
  const hoodLid = new THREE.Mesh(new THREE.BoxGeometry(1.72, 0.08, 1.55), cabMat);
  hoodLid.position.set(0, 1.82, 1.65);
  hoodLid.rotation.x = -0.38;

  const cab = new THREE.Mesh(new THREE.BoxGeometry(2.05, 1.5, 1.45), cabMat);
  cab.position.set(0, 1.52, 0.65);
  cab.castShadow = true;
  const cabRoofCap = new THREE.Mesh(new THREE.BoxGeometry(1.94, 0.18, 1.36), cabMat);
  cabRoofCap.position.set(0, 2.34, 0.65);
  const sunVisor = new THREE.Mesh(new THREE.BoxGeometry(1.88, 0.08, 0.34), cabMat);
  sunVisor.position.set(0, 2.24, 1.48);
  sunVisor.rotation.x = 0.25;

  const windshield = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.6, 0.08), glassMat);
  windshield.position.set(0, 1.85, 1.38);
  const wiperL = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.36, 0.03), chassisMat);
  wiperL.position.set(-0.42, 1.72, 1.43);
  wiperL.rotation.z = 0.55;
  const wiperR = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.36, 0.03), chassisMat);
  wiperR.position.set(0.38, 1.72, 1.43);
  wiperR.rotation.z = 0.45;

  // Front winged fenders + round headlights + turn blinkers + side mirrors
  [-0.92, 0.92].forEach((fx) => {
    const fender = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.52, 1.42), cabMat);
    fender.position.set(fx, 0.96, 2.04);
    const hlRing = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.12, 12), chromeMat);
    hlRing.rotation.x = Math.PI / 2;
    hlRing.position.set(fx * 0.72, 1.12, 2.84);
    const hlLens = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.14, 12), glassMat);
    hlLens.rotation.x = Math.PI / 2;
    hlLens.position.set(fx * 0.72, 1.12, 2.85);
    const mArm = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.04, 0.04), chassisMat);
    mArm.position.set(fx * 1.24, 1.88, 1.15);
    const mGlass = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.32, 0.18), chassisMat);
    mGlass.position.set(fx * 1.38, 1.82, 1.15);
    bodyRoot.add(fender, hlRing, hlLens, mArm, mGlass);
  });

  const grille = new THREE.Mesh(new THREE.BoxGeometry(1.22, 0.56, 0.1), rustIronMat);
  grille.position.set(0, 1.12, 2.84);
  for (let s = 0; s < 4; s++) {
    const slat = new THREE.Mesh(new THREE.BoxGeometry(1.12, 0.04, 0.12), whiteMaskMat);
    slat.position.set(0, 0.94 + s * 0.12, 2.85);
    bodyRoot.add(slat);
  }

  const bumper = new THREE.Mesh(new THREE.BoxGeometry(2.15, 0.22, 0.24), chassisMat);
  bumper.position.set(0, 0.68, 2.95);
  bumper.rotation.z = -0.08;

  // Wooden Cargo Flatbed with Broken Side Boards, Stakes, Crates, Rusted Drum & Tarp Bundle
  const bedFloor = new THREE.Mesh(new THREE.BoxGeometry(2.25, 0.18, 3.2), woodMat);
  bedFloor.position.set(0, 0.85, -1.65);
  const boardL = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.72, 3.2), woodMat);
  boardL.position.set(-1.08, 1.25, -1.65);
  const boardR = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.72, 3.2), woodMat);
  boardR.position.set(1.08, 1.25, -1.65);
  const boardFront = new THREE.Mesh(new THREE.BoxGeometry(2.25, 0.85, 0.12), woodMat);
  boardFront.position.set(0, 1.34, -0.1);
  const boardBack = new THREE.Mesh(new THREE.BoxGeometry(2.25, 0.62, 0.12), woodMat);
  boardBack.position.set(0, 1.15, -3.22);
  boardBack.rotation.x = 0.35;
  [-0.25, -1.15, -2.15, -3.05].forEach((sz) => {
    [-1.15, 1.15].forEach((sx) => {
      const stake = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.84, 0.08), chassisMat);
      stake.position.set(sx, 1.28, sz);
      bodyRoot.add(stake);
    });
  });

  const bedCrate = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.75, 0.95), woodMat);
  bedCrate.position.set(0.35, 1.3, -1.4);
  bedCrate.rotation.y = 0.4;
  const oilDrum = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.88, 12), drumMat);
  oilDrum.position.set(-0.48, 1.38, -2.05);
  const tarpRoll = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 1.45, 10), tarpMat);
  tarpRoll.rotation.z = Math.PI / 2;
  tarpRoll.rotation.y = 0.18;
  tarpRoll.position.set(-0.08, 1.16, -0.78);
  const mudflapL = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.42, 0.05), tireMat);
  mudflapL.position.set(-0.98, 0.48, -2.38);
  const mudflapR = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.42, 0.05), tireMat);
  mudflapR.position.set(0.98, 0.48, -2.38);

  // Wheels (Front-Left missing & propped on bricks; other 3 worn tires attached)
  [
    [1.02, 0.48, 2.1],
    [-1.02, 0.48, -1.7],
    [1.02, 0.48, -1.7],
  ].forEach(([wx, wy, wz]) => {
    const tire = new THREE.Mesh(new THREE.CylinderGeometry(0.48, 0.48, 0.32, 14), tireMat);
    tire.rotation.z = Math.PI / 2;
    tire.position.set(wx, wy, wz);
    tire.castShadow = true;
    const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.35, 8), rustIronMat);
    hub.rotation.z = Math.PI / 2;
    tire.add(hub);
    bodyRoot.add(tire);
  });

  // Brick stack under front-left axle
  const bricks = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.32, 0.42), rustIronMat);
  bricks.position.set(-0.92, 0.16, 2.1);

  bodyRoot.add(
    frame,
    fuelTank,
    footStepR,
    exhaustStack,
    hood,
    noseMask,
    engine,
    hoodLid,
    cab,
    cabRoofCap,
    sunVisor,
    windshield,
    wiperL,
    wiperR,
    grille,
    bumper,
    bedFloor,
    boardL,
    boardR,
    boardFront,
    boardBack,
    bedCrate,
    oilDrum,
    tarpRoll,
    mudflapL,
    mudflapR
  );
  group.add(bodyRoot, bricks);
  return group;
}

// Detailed Highway Girl NPC ("Девочка давалка" on opposite side of M-4 highway near Abandoned Truck)
export function createHighwayGirlNpc(): NpcRig {
  const group = new THREE.Group();
  const skinMat = new THREE.MeshStandardMaterial({ color: 0xf1c7aa, roughness: 0.7 });
  const jacketMat = new THREE.MeshStandardMaterial({ color: 0xdb2777, roughness: 0.5 });
  const furMat = new THREE.MeshStandardMaterial({ color: 0xfef2f2, roughness: 0.92 });
  const skirtMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.75 });
  const bootMat = new THREE.MeshStandardMaterial({ color: 0x09090b, roughness: 0.35, metalness: 0.25 });
  const hairMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.78 });
  const lipMat = new THREE.MeshStandardMaterial({ color: 0xbe123c, roughness: 0.32 });
  const goldMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, metalness: 0.9, roughness: 0.2 });
  const eyeMat = new THREE.MeshStandardMaterial({ color: 0x18181b });

  const leftLeg = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.062, 0.68, 8), skinMat);
  leftLeg.position.set(-0.11, 0.34, 0);
  const lBoot = new THREE.Mesh(new THREE.CylinderGeometry(0.078, 0.07, 0.42, 10), bootMat);
  lBoot.position.set(0, -0.13, 0);
  const lSole = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.08, 0.21), bootMat);
  lSole.position.set(0, -0.3, 0.04);
  leftLeg.add(lBoot, lSole);

  const rightLeg = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.062, 0.68, 8), skinMat);
  rightLeg.position.set(0.11, 0.34, 0);
  const rBoot = new THREE.Mesh(new THREE.CylinderGeometry(0.078, 0.07, 0.42, 10), bootMat);
  rBoot.position.set(0, -0.13, 0);
  const rSole = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.08, 0.21), bootMat);
  rSole.position.set(0, -0.3, 0.04);
  rightLeg.add(rBoot, rSole);

  const skirt = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.27, 0.32, 10), skirtMat);
  skirt.position.y = 0.74;
  const skirtBelt = new THREE.Mesh(new THREE.CylinderGeometry(0.205, 0.205, 0.05, 10), bootMat);
  skirtBelt.position.y = 0.88;
  const buckle = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.045, 0.03), goldMat);
  buckle.position.set(0, 0.88, 0.21);

  const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.18, 0.52, 10), jacketMat);
  torso.position.y = 1.14;
  torso.castShadow = true;
  const furCollar = new THREE.Mesh(new THREE.TorusGeometry(0.165, 0.055, 8, 14), furMat);
  furCollar.rotation.x = Math.PI / 2;
  furCollar.position.set(0, 1.38, 0.02);
  const bagStrap = new THREE.Mesh(new THREE.TorusGeometry(0.25, 0.012, 6, 16), goldMat);
  bagStrap.rotation.y = Math.PI / 2;
  bagStrap.rotation.x = 0.36;
  bagStrap.position.set(-0.08, 1.12, 0.0);

  const head = new THREE.Mesh(new THREE.SphereGeometry(0.18, 12, 10), skinMat);
  head.position.y = 1.56;
  const hairTop = new THREE.Mesh(new THREE.SphereGeometry(0.195, 10, 8, 0, Math.PI * 2, 0, Math.PI * 0.62), hairMat);
  hairTop.position.y = 1.58;
  const hairBack = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.38, 0.12), hairMat);
  hairBack.position.set(0, 1.42, -0.14);
  const ponytail = new THREE.Mesh(new THREE.ConeGeometry(0.085, 0.38, 8), hairMat);
  ponytail.position.set(0, 1.5, -0.24);
  ponytail.rotation.x = -0.35;

  const shades = new THREE.Mesh(new THREE.BoxGeometry(0.25, 0.065, 0.06), eyeMat);
  shades.position.set(0, 1.585, 0.168);
  const lips = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.025, 0.03), lipMat);
  lips.position.set(0, 1.49, 0.175);
  [-0.185, 0.185].forEach((ex) => {
    const hoop = new THREE.Mesh(new THREE.TorusGeometry(0.038, 0.006, 6, 12), goldMat);
    hoop.rotation.y = Math.PI / 2;
    hoop.position.set(ex, 1.52, 0.0);
    group.add(hoop);
  });

  const leftArm = new THREE.Group();
  leftArm.position.set(-0.24, 1.32, 0);
  const lA = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.05, 0.44, 8), jacketMat);
  lA.position.y = -0.21;
  const lCuff = new THREE.Mesh(new THREE.CylinderGeometry(0.062, 0.062, 0.06, 8), furMat);
  lCuff.position.y = -0.4;
  const bag = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.22, 0.11), lipMat);
  bag.position.set(-0.04, -0.45, 0.05);
  const bagClasp = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.04, 0.02), goldMat);
  bagClasp.position.set(-0.04, -0.42, 0.11);
  leftArm.add(lA, lCuff, bag, bagClasp);

  const rightArm = new THREE.Group();
  rightArm.position.set(0.24, 1.32, 0);
  const rA = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.05, 0.44, 8), jacketMat);
  rA.position.y = -0.21;
  const rCuff = new THREE.Mesh(new THREE.CylinderGeometry(0.062, 0.062, 0.06, 8), furMat);
  rCuff.position.y = -0.4;
  const rHand = new THREE.Mesh(new THREE.SphereGeometry(0.048, 8, 8), skinMat);
  rHand.position.y = -0.45;
  rightArm.add(rA, rCuff, rHand);

  group.add(
    leftLeg,
    rightLeg,
    skirt,
    skirtBelt,
    buckle,
    torso,
    furCollar,
    bagStrap,
    head,
    hairTop,
    hairBack,
    ponytail,
    shades,
    lips,
    leftArm,
    rightArm
  );
  return { group, leftArm, rightArm, leftLeg, rightLeg };
}

// Wooden Bench outside Selpo Store (Лавочка для Бабки Зинаиды)
export function createSelpoBench(textures: ProceduralTextures): THREE.Group {
  const group = new THREE.Group();
  const woodMat = new THREE.MeshStandardMaterial({ map: textures.woodPlank, roughness: 0.88 });
  const ironMat = new THREE.MeshStandardMaterial({ color: 0x1f2937, roughness: 0.6, metalness: 0.7 });

  const seat = new THREE.Mesh(new THREE.BoxGeometry(1.85, 0.08, 0.56), woodMat);
  seat.position.set(0, 0.46, 0);
  seat.castShadow = true;
  const back = new THREE.Mesh(new THREE.BoxGeometry(1.85, 0.44, 0.07), woodMat);
  back.position.set(0, 0.82, -0.24);
  back.rotation.x = -0.14;
  back.castShadow = true;

  [-0.78, 0.78].forEach((lx) => {
    const legF = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.46, 0.08), ironMat);
    legF.position.set(lx, 0.23, 0.2);
    const legB = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.96, 0.08), ironMat);
    legB.position.set(lx, 0.48, -0.23);
    const arm = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.06, 0.48), ironMat);
    arm.position.set(lx, 0.64, -0.02);
    group.add(legF, legB, arm);
  });

  group.add(seat, back);
  return group;
}

// Highway M-4 Extension Decor Props (billboard, km markers, abandoned tires, barrier cones)
export function createHighwayDecorProp(
  kind: 'billboard' | 'km_post' | 'tire_stack' | 'cone_barrier',
  textures: ProceduralTextures
): THREE.Group {
  const group = new THREE.Group();
  const steelMat = new THREE.MeshStandardMaterial({ color: 0x71717a, metalness: 0.78, roughness: 0.35 });
  if (kind === 'billboard') {
    [-2.1, 2.1].forEach((px) => {
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.16, 4.6, 8), steelMat);
      leg.position.set(px, 2.3, 0);
      leg.castShadow = true;
      group.add(leg);
    });
    const signFramed = makeFramedSign(
      5.6,
      2.6,
      0.18,
      new THREE.MeshStandardMaterial({ map: textures.highwayBillboard, roughness: 0.45 }),
      0x1e293b
    );
    signFramed.group.position.set(0, 4.5, 0);
    group.add(signFramed.group);
  } else if (kind === 'km_post') {
    const post = new THREE.Mesh(
      new THREE.BoxGeometry(0.14, 1.15, 0.08),
      new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.75 })
    );
    post.position.y = 0.575;
    const band = new THREE.Mesh(
      new THREE.BoxGeometry(0.15, 0.18, 0.09),
      new THREE.MeshStandardMaterial({ color: 0x1d4ed8, roughness: 0.65 })
    );
    band.position.y = 0.96;
    const refl = new THREE.Mesh(
      new THREE.BoxGeometry(0.08, 0.12, 0.095),
      new THREE.MeshStandardMaterial({ color: 0xef4444, emissive: 0xdc2626, emissiveIntensity: 0.55 })
    );
    refl.position.y = 0.72;
    group.add(post, band, refl);
  } else if (kind === 'tire_stack') {
    const tireMat = new THREE.MeshStandardMaterial({ color: 0x18181b, roughness: 0.92 });
    [0.14, 0.42, 0.7].forEach((ty, i) => {
      const t = new THREE.Mesh(new THREE.TorusGeometry(0.34, 0.12, 8, 14), tireMat);
      t.rotation.x = Math.PI / 2;
      t.position.set((i % 2) * 0.06, ty, (i === 2 ? -0.05 : 0));
      t.castShadow = true;
      group.add(t);
    });
  } else {
    const orangeMat = new THREE.MeshStandardMaterial({ color: 0xf97316, roughness: 0.55 });
    const whiteMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.45 });
    const base = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.06, 0.42), orangeMat);
    base.position.y = 0.03;
    const cone = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.65, 10), orangeMat);
    cone.position.y = 0.35;
    const stripe = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.12, 0.16, 10), whiteMat);
    stripe.position.y = 0.38;
    group.add(base, cone, stripe);
  }
  return group;
}

// Village Street Trash Cluster (Мусор: пакеты, бутылки, коробки, банки)
export function createVillageTrashCluster(variant = 0): THREE.Group {
  const group = new THREE.Group();
  const bagMat = new THREE.MeshStandardMaterial({ color: 0x18181b, roughness: 0.45 });
  const boxMat = new THREE.MeshStandardMaterial({ color: 0x92724e, roughness: 0.92 });
  const bottleMat = new THREE.MeshStandardMaterial({
    color: variant % 2 === 0 ? 0x15803d : 0x92400e,
    roughness: 0.2,
    transparent: true,
    opacity: 0.85,
  });
  const canMat = new THREE.MeshStandardMaterial({ color: 0xd4d4d8, metalness: 0.85, roughness: 0.3 });

  const bag1 = new THREE.Mesh(new THREE.DodecahedronGeometry(0.24, 1), bagMat);
  bag1.scale.set(1.1, 0.85, 1.0);
  bag1.position.set(0, 0.18, 0);
  bag1.castShadow = true;
  const bag2 = new THREE.Mesh(new THREE.DodecahedronGeometry(0.19, 1), bagMat);
  bag2.position.set(0.32, 0.14, 0.16);
  const box = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.24, 0.34), boxMat);
  box.position.set(-0.34, 0.12, 0.14);
  box.rotation.y = 0.45;
  group.add(bag1, bag2, box);

  for (let i = 0; i < 3; i++) {
    const b = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.036, 0.2, 7), bottleMat);
    b.rotation.z = Math.PI / 2 - 0.1;
    b.rotation.y = i * 1.1;
    b.position.set(-0.2 + i * 0.22, 0.036, -0.26);
    group.add(b);
  }
  const can = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.11, 8), canMat);
  can.rotation.x = Math.PI / 2;
  can.position.set(0.26, 0.035, -0.22);
  group.add(can);
  return group;
}

// Roadside Russian Village Decor (Почтовый ящик, клумба из покрышки, бидоны молока)
export function createVillageStreetDecor(kind: 'mailbox' | 'tire_planter' | 'milk_cans'): THREE.Group {
  const group = new THREE.Group();
  if (kind === 'mailbox') {
    const post = new THREE.Mesh(
      new THREE.CylinderGeometry(0.04, 0.04, 1.25, 8),
      new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.7 })
    );
    post.position.y = 0.625;
    const box = new THREE.Mesh(
      new THREE.BoxGeometry(0.32, 0.42, 0.22),
      new THREE.MeshStandardMaterial({ color: 0x1d4ed8, roughness: 0.5 })
    );
    box.position.set(0, 1.15, 0.06);
    const slot = new THREE.Mesh(
      new THREE.BoxGeometry(0.22, 0.03, 0.04),
      new THREE.MeshStandardMaterial({ color: 0x09090b })
    );
    slot.position.set(0, 1.28, 0.17);
    group.add(post, box, slot);
  } else if (kind === 'tire_planter') {
    const tire = new THREE.Mesh(
      new THREE.TorusGeometry(0.42, 0.14, 8, 16),
      new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.85 })
    );
    tire.rotation.x = Math.PI / 2;
    tire.position.y = 0.14;
    const dirt = new THREE.Mesh(
      new THREE.CylinderGeometry(0.36, 0.36, 0.2, 12),
      new THREE.MeshStandardMaterial({ color: 0x3f2e1f, roughness: 0.96 })
    );
    dirt.position.y = 0.12;
    const flowerColors = [0xef4444, 0xfacc15, 0xec4899];
    for (let f = 0; f < 5; f++) {
      const fBush = new THREE.Mesh(
        new THREE.DodecahedronGeometry(0.09, 0),
        new THREE.MeshStandardMaterial({ color: flowerColors[f % 3], roughness: 0.8 })
      );
      fBush.position.set(Math.cos(f * 1.25) * 0.18, 0.28, Math.sin(f * 1.25) * 0.18);
      group.add(fBush);
    }
    group.add(tire, dirt);
  } else {
    const aluMat = new THREE.MeshStandardMaterial({ color: 0xd4d4d8, metalness: 0.78, roughness: 0.32 });
    [-0.18, 0.2].forEach((mx, i) => {
      const can = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.16, 0.56, 12), aluMat);
      can.position.set(mx, 0.28, i * 0.12);
      const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.12, 0.12, 12), aluMat);
      neck.position.set(mx, 0.6, i * 0.12);
      group.add(can, neck);
    });
  }
  return group;
}

// Police Sergeant NPC (Сержанты полиции в отделении и на входе — без уродливого конуса фонарика)
export function createPoliceSergeantNpc(variant: 0 | 1 | 2): NpcRig {
  const group = new THREE.Group();
  const uniformMat = new THREE.MeshStandardMaterial({ color: 0x1e3a5f, roughness: 0.68 });
  const shirtMat = new THREE.MeshStandardMaterial({ color: 0x3b6396, roughness: 0.72 });
  const darkMat = new THREE.MeshStandardMaterial({ color: 0x18181b, roughness: 0.4 });
  const skinMat = new THREE.MeshStandardMaterial({
    color: variant === 0 ? 0xe0b596 : variant === 1 ? 0xd4a482 : 0xe5bfa2,
    roughness: 0.74,
  });
  const redMat = new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.7 });
  const brassMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, metalness: 0.85, roughness: 0.25 });

  const leftLeg = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.1, 0.66, 8), uniformMat);
  leftLeg.position.set(-0.14, 0.33, 0);
  const bootL = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.13, 0.24), darkMat);
  bootL.position.set(0, -0.27, 0.04);
  leftLeg.add(bootL);
  const rightLeg = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.1, 0.66, 8), uniformMat);
  rightLeg.position.set(0.14, 0.33, 0);
  const bootR = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.13, 0.24), darkMat);
  bootR.position.set(0, -0.27, 0.04);
  rightLeg.add(bootR);

  const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.27, 0.74, 10), variant === 2 ? shirtMat : uniformMat);
  torso.position.y = 1.02;
  torso.castShadow = true;
  const collarL = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.2, 0.04), uniformMat);
  collarL.position.set(-0.08, 1.24, 0.24);
  collarL.rotation.z = 0.28;
  const collarR = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.2, 0.04), uniformMat);
  collarR.position.set(0.08, 1.24, 0.24);
  collarR.rotation.z = -0.28;
  const belt = new THREE.Mesh(new THREE.CylinderGeometry(0.275, 0.275, 0.07, 10), darkMat);
  belt.position.y = 0.7;
  const buckle = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.055, 0.03), brassMat);
  buckle.position.set(0, 0.7, 0.28);
  const holster = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.18, 0.12), darkMat);
  holster.position.set(0.27, 0.64, 0.04);
  const radio = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.12, 0.06), darkMat);
  radio.position.set(-0.19, 1.22, 0.2);
  const badge = new THREE.Mesh(new THREE.OctahedronGeometry(0.048, 0), brassMat);
  badge.position.set(0.11, 1.15, 0.25);

  const head = new THREE.Mesh(new THREE.SphereGeometry(0.195, 12, 10), skinMat);
  head.position.y = 1.56;
  const eyeL = new THREE.Mesh(new THREE.SphereGeometry(0.02, 6, 6), darkMat);
  eyeL.position.set(-0.065, 1.58, 0.175);
  const eyeR = new THREE.Mesh(new THREE.SphereGeometry(0.02, 6, 6), darkMat);
  eyeR.position.set(0.065, 1.58, 0.175);
  const nose = new THREE.Mesh(new THREE.ConeGeometry(0.026, 0.065, 6), skinMat);
  nose.rotation.x = Math.PI / 2;
  nose.position.set(0, 1.54, 0.195);

  const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.21, 0.13, 12), uniformMat);
  cap.position.y = 1.75;
  const capBand = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.035, 12), redMat);
  capBand.position.y = 1.7;
  const cockade = new THREE.Mesh(new THREE.SphereGeometry(0.028, 6, 6), brassMat);
  cockade.position.set(0, 1.77, 0.21);
  const visor = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.035, 0.18), darkMat);
  visor.position.set(0, 1.69, 0.19);

  const leftArm = new THREE.Group();
  leftArm.position.set(-0.32, 1.32, 0);
  const lA = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.07, 0.5, 8), variant === 2 ? shirtMat : uniformMat);
  lA.position.y = -0.24;
  const lHand = new THREE.Mesh(new THREE.SphereGeometry(0.062, 8, 8), skinMat);
  lHand.position.y = -0.51;
  leftArm.add(lA, lHand);

  const rightArm = new THREE.Group();
  rightArm.position.set(0.32, 1.32, 0);
  const rA = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.07, 0.5, 8), variant === 2 ? shirtMat : uniformMat);
  rA.position.y = -0.24;
  const rHand = new THREE.Mesh(new THREE.SphereGeometry(0.062, 8, 8), skinMat);
  rHand.position.y = -0.51;
  const baton = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.028, 0.48, 8), darkMat);
  baton.rotation.x = Math.PI / 2;
  baton.position.set(0, -0.48, 0.2);
  rightArm.add(rA, rHand, baton);

  group.add(
    leftLeg,
    rightLeg,
    torso,
    collarL,
    collarR,
    belt,
    buckle,
    holster,
    radio,
    badge,
    head,
    eyeL,
    eyeR,
    nose,
    cap,
    capBand,
    cockade,
    visor,
    leftArm,
    rightArm
  );
  return { group, leftArm, rightArm, leftLeg, rightLeg };
}

// Everyday Village Strolling / Bus-Stop Villager NPC
export function createCasualVillagerNpc(variant: number): NpcRig {
  const group = new THREE.Group();
  const coatPalette = [0x475569, 0x713f12, 0x365314, 0x7c2d12, 0x334155, 0x6b21a8];
  const pantsPalette = [0x1e293b, 0x27272a, 0x3f3f46];
  const scarfPalette = [0xb91c1c, 0xd97706, 0x0f766e, 0x4338ca];
  const coatMat = new THREE.MeshStandardMaterial({ color: coatPalette[variant % coatPalette.length], roughness: 0.85 });
  const pantsMat = new THREE.MeshStandardMaterial({ color: pantsPalette[variant % pantsPalette.length], roughness: 0.9 });
  const scarfMat = new THREE.MeshStandardMaterial({ color: scarfPalette[variant % scarfPalette.length], roughness: 0.88 });
  const bootMat = new THREE.MeshStandardMaterial({ color: 0x18181b, roughness: 0.72 });
  const skinMat = new THREE.MeshStandardMaterial({ color: 0xe0b596, roughness: 0.75 });
  const hairMat = new THREE.MeshStandardMaterial({ color: variant % 2 === 0 ? 0x27272a : 0x78350f, roughness: 0.9 });

  const leftLeg = new THREE.Mesh(new THREE.CylinderGeometry(0.095, 0.088, 0.64, 8), pantsMat);
  leftLeg.position.set(-0.12, 0.32, 0);
  const bootL = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.11, 0.22), bootMat);
  bootL.position.set(0, -0.27, 0.04);
  leftLeg.add(bootL);
  const rightLeg = new THREE.Mesh(new THREE.CylinderGeometry(0.095, 0.088, 0.64, 8), pantsMat);
  rightLeg.position.set(0.12, 0.32, 0);
  const bootR = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.11, 0.22), bootMat);
  bootR.position.set(0, -0.27, 0.04);
  rightLeg.add(bootR);

  const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.26, 0.74, 10), coatMat);
  torso.position.y = 1.01;
  torso.castShadow = true;
  const belt = new THREE.Mesh(new THREE.CylinderGeometry(0.265, 0.265, 0.055, 10), bootMat);
  belt.position.y = 0.7;
  const scarf = new THREE.Mesh(new THREE.TorusGeometry(0.17, 0.045, 6, 12), scarfMat);
  scarf.rotation.x = Math.PI / 2;
  scarf.position.y = 1.37;

  const head = new THREE.Mesh(new THREE.SphereGeometry(0.19, 10, 10), skinMat);
  head.position.y = 1.54;
  const hat = new THREE.Mesh(new THREE.SphereGeometry(0.205, 10, 8, 0, Math.PI * 2, 0, Math.PI * 0.56), hairMat);
  hat.position.y = 1.58;
  const hatRim = new THREE.Mesh(new THREE.TorusGeometry(0.2, 0.025, 6, 12), scarfMat);
  hatRim.rotation.x = Math.PI / 2;
  hatRim.position.y = 1.59;
  const eyeMat = new THREE.MeshStandardMaterial({ color: 0x18181b });
  const eyeL = new THREE.Mesh(new THREE.SphereGeometry(0.02, 6, 6), eyeMat);
  eyeL.position.set(-0.06, 1.56, 0.175);
  const eyeR = new THREE.Mesh(new THREE.SphereGeometry(0.02, 6, 6), eyeMat);
  eyeR.position.set(0.06, 1.56, 0.175);

  const leftArm = new THREE.Group();
  leftArm.position.set(-0.29, 1.3, 0);
  const lA = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.062, 0.48, 8), coatMat);
  lA.position.y = -0.23;
  const lH = new THREE.Mesh(new THREE.SphereGeometry(0.055, 8, 8), skinMat);
  lH.position.y = -0.49;
  leftArm.add(lA, lH);

  const rightArm = new THREE.Group();
  rightArm.position.set(0.29, 1.3, 0);
  const rA = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.062, 0.48, 8), coatMat);
  rA.position.y = -0.23;
  const rH = new THREE.Mesh(new THREE.SphereGeometry(0.055, 8, 8), skinMat);
  rH.position.y = -0.49;
  if (variant % 2 === 1) {
    const bag = new THREE.Mesh(
      new THREE.BoxGeometry(0.14, 0.34, 0.24),
      new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.82 })
    );
    bag.position.set(0.04, -0.64, 0.02);
    rightArm.add(bag);
  }
  rightArm.add(rA, rH);

  group.add(leftLeg, rightLeg, torso, belt, scarf, head, hat, hatRim, eyeL, eyeR, leftArm, rightArm);
  return { group, leftArm, rightArm, leftLeg, rightLeg };
}

// Salty Junkie NPC («Солевой наркоман» — согнутый, смотрит строго в небо!)
export function createSaltyJunkieNpc(): {
  group: THREE.Group;
  headGroup: THREE.Group;
  leftArm: THREE.Group;
  rightArm: THREE.Group;
} {
  const group = new THREE.Group();
  const hoodieMat = new THREE.MeshStandardMaterial({ color: 0x262626, roughness: 0.92 });
  const pantsMat = new THREE.MeshStandardMaterial({ color: 0x171717, roughness: 0.9 });
  const skinMat = new THREE.MeshStandardMaterial({ color: 0xd6d3d1, roughness: 0.82 });
  const eyeWhite = new THREE.MeshStandardMaterial({ color: 0xf8fafc, emissive: 0xffffff, emissiveIntensity: 0.15 });
  const pupilMat = new THREE.MeshStandardMaterial({ color: 0x09090b });

  [-0.12, 0.12].forEach((lx) => {
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.075, 0.65, 8), pantsMat);
    leg.position.set(lx, 0.325, 0);
    group.add(leg);
  });

  const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.22, 0.72, 10), hoodieMat);
  torso.position.set(0, 0.98, 0.04);
  torso.rotation.x = 0.22; // hunched posture
  torso.castShadow = true;

  // Head tilted sharply UPWARD staring straight into the sky!
  const headGroup = new THREE.Group();
  headGroup.position.set(0, 1.46, 0.12);
  headGroup.rotation.x = -1.08;

  const head = new THREE.Mesh(new THREE.SphereGeometry(0.185, 10, 10), skinMat);
  const hood = new THREE.Mesh(new THREE.SphereGeometry(0.2, 10, 8, 0, Math.PI * 2, 0, Math.PI * 0.58), hoodieMat);
  hood.position.set(0, 0.02, -0.04);
  const eyeL = new THREE.Mesh(new THREE.SphereGeometry(0.032, 6, 6), eyeWhite);
  eyeL.position.set(-0.06, 0.03, 0.165);
  const eyeR = new THREE.Mesh(new THREE.SphereGeometry(0.032, 6, 6), eyeWhite);
  eyeR.position.set(0.06, 0.03, 0.165);
  const pupL = new THREE.Mesh(new THREE.SphereGeometry(0.013, 6, 6), pupilMat);
  pupL.position.set(-0.06, 0.03, 0.192);
  const pupR = new THREE.Mesh(new THREE.SphereGeometry(0.013, 6, 6), pupilMat);
  pupR.position.set(0.06, 0.03, 0.192);
  const mouth = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.03, 0.03), pupilMat);
  mouth.position.set(0, -0.065, 0.175);
  headGroup.add(head, hood, eyeL, eyeR, pupL, pupR, mouth);

  const leftArm = new THREE.Group();
  leftArm.position.set(-0.25, 1.24, 0.08);
  const lA = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.055, 0.48, 8), hoodieMat);
  lA.position.y = -0.22;
  leftArm.add(lA);

  const rightArm = new THREE.Group();
  rightArm.position.set(0.25, 1.24, 0.08);
  const rA = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.055, 0.48, 8), hoodieMat);
  rA.position.y = -0.22;
  rightArm.add(rA);

  group.add(torso, headGroup, leftArm, rightArm);
  return { group, headGroup, leftArm, rightArm };
}

// Stone Island «Спортик» Enforcer NPC (4-star Wanted Level, black tracksuit, Stone Island sleeve patch, armed with Dildo!)
export function createSportikNpc(textures: ProceduralTextures, variant: 0 | 1 | 2): NpcRig {
  const group = new THREE.Group();
  const trackColors = [0x0f172a, 0x18181b, 0x1e293b];
  const suitMat = new THREE.MeshStandardMaterial({ color: trackColors[variant % 3], roughness: 0.72 });
  const stripeMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.65 });
  const skinMat = new THREE.MeshStandardMaterial({ color: 0xdfb99b, roughness: 0.75 });
  const capMat = new THREE.MeshStandardMaterial({ color: 0x09090b, roughness: 0.85 });
  const patchMat = new THREE.MeshStandardMaterial({
    map: textures.stoneIslandPatch,
    emissive: 0x365314,
    emissiveMap: textures.stoneIslandPatch,
    emissiveIntensity: 0.25,
    roughness: 0.65,
  });
  const pinkMat = new THREE.MeshStandardMaterial({ color: 0xec4899, roughness: 0.32 });

  const leftLeg = new THREE.Mesh(new THREE.CylinderGeometry(0.105, 0.095, 0.68, 8), suitMat);
  leftLeg.position.set(-0.14, 0.34, 0);
  const lStripe = new THREE.Mesh(new THREE.BoxGeometry(0.025, 0.64, 0.04), stripeMat);
  lStripe.position.set(-0.105, 0, 0);
  leftLeg.add(lStripe);

  const rightLeg = new THREE.Mesh(new THREE.CylinderGeometry(0.105, 0.095, 0.68, 8), suitMat);
  rightLeg.position.set(0.14, 0.34, 0);
  const rStripe = new THREE.Mesh(new THREE.BoxGeometry(0.025, 0.64, 0.04), stripeMat);
  rStripe.position.set(0.105, 0, 0);
  rightLeg.add(rStripe);

  const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.26, 0.78, 10), suitMat);
  torso.position.y = 1.06;
  torso.castShadow = true;

  const head = new THREE.Mesh(new THREE.SphereGeometry(0.2, 10, 10), skinMat);
  head.position.y = 1.62;
  const cap = new THREE.Mesh(new THREE.SphereGeometry(0.21, 10, 8, 0, Math.PI * 2, 0, Math.PI * 0.52), capMat);
  cap.position.y = 1.65;
  const visor = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.03, 0.16), capMat);
  visor.position.set(0, 1.66, 0.19);
  const eyeMat = new THREE.MeshStandardMaterial({ color: 0x09090b });
  const eyeL = new THREE.Mesh(new THREE.SphereGeometry(0.022, 6, 6), eyeMat);
  eyeL.position.set(-0.07, 1.62, 0.185);
  const eyeR = new THREE.Mesh(new THREE.SphereGeometry(0.022, 6, 6), eyeMat);
  eyeR.position.set(0.07, 1.62, 0.185);

  const leftArm = new THREE.Group();
  leftArm.position.set(-0.34, 1.38, 0);
  const lSleeve = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.078, 0.54, 8), suitMat);
  lSleeve.position.y = -0.25;
  const lHand = new THREE.Mesh(new THREE.SphereGeometry(0.07, 8, 8), skinMat);
  lHand.position.y = -0.54;
  // Iconic Stone Island Patch on Left Upper Sleeve!
  const patch = new THREE.Mesh(new THREE.BoxGeometry(0.022, 0.13, 0.16), patchMat);
  patch.position.set(-0.086, -0.14, 0);
  leftArm.add(lSleeve, lHand, patch);

  const rightArm = new THREE.Group();
  rightArm.position.set(0.34, 1.38, 0);
  const rSleeve = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.078, 0.54, 8), suitMat);
  rSleeve.position.y = -0.25;
  const rHand = new THREE.Mesh(new THREE.SphereGeometry(0.07, 8, 8), skinMat);
  rHand.position.y = -0.54;
  // Armed with a pink Dildo!
  const dShaft = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.075, 0.58, 10), pinkMat);
  dShaft.rotation.x = Math.PI / 2;
  dShaft.position.set(0, -0.54, 0.3);
  const dTip = new THREE.Mesh(new THREE.SphereGeometry(0.06, 10, 8), pinkMat);
  dTip.position.set(0, -0.54, 0.59);
  rightArm.add(rSleeve, rHand, dShaft, dTip);

  group.add(leftLeg, rightLeg, torso, head, cap, visor, eyeL, eyeR, leftArm, rightArm);
  return { group, leftArm, rightArm, leftLeg, rightLeg };
}

// Classic Soviet Boxy Lada Niva 4x4 SUV («Нива 4x4» с высоким клиренсом и багажником на крыше)
export function createLadaNiva4x4(): {
  group: THREE.Group;
  bodyGroup: THREE.Group;
  headlightL: THREE.SpotLight;
  headlightR: THREE.SpotLight;
  wheels: THREE.Group[];
  steerPivots: THREE.Group[];
} {
  const group = new THREE.Group();
  const bodyGroup = new THREE.Group();

  const paintMat = new THREE.MeshStandardMaterial({
    color: 0x365314,
    roughness: 0.3,
    metalness: 0.55,
  });
  const blackPlastic = new THREE.MeshStandardMaterial({ color: 0x18181b, roughness: 0.85 });
  const chromeMat = new THREE.MeshStandardMaterial({ color: 0xe4e4e7, roughness: 0.2, metalness: 0.92 });
  const glassMat = makeRealisticGlassMat(0x94a3b8, 0.44);
  const interiorMat = new THREE.MeshStandardMaterial({ color: 0x27272a, roughness: 0.88 });
  const tireMat = new THREE.MeshStandardMaterial({ color: 0x141416, roughness: 0.92 });
  const steelRimMat = new THREE.MeshStandardMaterial({ color: 0xa1a1aa, roughness: 0.4, metalness: 0.78 });
  const headGlow = new THREE.MeshStandardMaterial({ color: 0xfffbeb, emissive: 0xfef08a, emissiveIntensity: 1.15 });
  const amberMat = new THREE.MeshStandardMaterial({ color: 0xf59e0b, emissive: 0xd97706, emissiveIntensity: 0.65 });
  const tailGlow = new THREE.MeshStandardMaterial({ color: 0xdc2626, emissive: 0xb91c1c, emissiveIntensity: 0.9 });

  const glassBucket = new THREE.Group();
  const bodyStatic = new THREE.Group();

  // High-clearance SUV lower tub + boxy hood + louver intake + tow hooks + wipers + mudflaps
  const chassis = new THREE.Mesh(new THREE.BoxGeometry(1.78, 0.64, 3.74), paintMat);
  chassis.position.set(0, 0.72, 0);
  chassis.castShadow = true;

  const hood = new THREE.Mesh(new THREE.BoxGeometry(1.72, 0.16, 1.12), paintMat);
  hood.position.set(0, 1.09, 1.24);
  hood.rotation.x = 0.04;
  hood.castShadow = true;
  const hoodVent = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.04, 0.22), blackPlastic);
  hoodVent.position.set(0, 1.17, 0.88);
  [-0.32, 0.32].forEach((wx) => {
    const wiper = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.025, 0.03), blackPlastic);
    wiper.position.set(wx, 1.19, 0.69);
    wiper.rotation.z = 0.18;
    const towHook = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.08, 0.14), chromeMat);
    towHook.position.set(wx * 1.6, 0.44, 1.92);
    const mudFlap = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.22, 0.04), blackPlastic);
    mudFlap.position.set(wx * 2.55, 0.24, -1.52);
    bodyStatic.add(wiper, towHook, mudFlap);
  });

  const frontGrille = new THREE.Mesh(new THREE.BoxGeometry(1.06, 0.28, 0.08), blackPlastic);
  frontGrille.position.set(0, 0.84, 1.88);
  const ladaLogo = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.08, 0.1), chromeMat);
  ladaLogo.position.set(0, 0.84, 1.9);

  // Iconic aluminum Niva tubular bumpers on rubber mounts + rear exhaust
  const frontBumper = new THREE.Mesh(new THREE.BoxGeometry(1.86, 0.14, 0.2), chromeMat);
  frontBumper.position.set(0, 0.56, 1.96);
  const rearBumper = new THREE.Mesh(new THREE.BoxGeometry(1.86, 0.14, 0.2), chromeMat);
  rearBumper.position.set(0, 0.56, -1.94);
  const exhaust = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.36, 8), chromeMat);
  exhaust.rotation.x = Math.PI / 2;
  exhaust.position.set(-0.52, 0.4, -1.95);

  // Round headlamps + signature brow turn-signals + side fender repeaters!
  [-0.64, 0.64].forEach((lx) => {
    const hl = new THREE.Mesh(new THREE.CylinderGeometry(0.125, 0.125, 0.08, 14), headGlow);
    hl.rotation.x = Math.PI / 2;
    hl.position.set(lx, 0.84, 1.88);
    const sig = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.065, 0.08), amberMat);
    sig.position.set(lx, 1.03, 1.86);
    const sideSig = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.06, 0.1), amberMat);
    sideSig.position.set(lx > 0 ? 0.9 : -0.9, 0.9, 0.84);
    const tl = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.14, 0.08), tailGlow);
    tl.position.set(lx, 0.86, -1.88);
    bodyStatic.add(hl, sig, sideSig, tl);
  });

  // Cabin + Upright Pillars + Glass + Interior (steering wheel + shifter)
  const roof = new THREE.Mesh(new THREE.BoxGeometry(1.62, 0.09, 1.96), paintMat);
  roof.position.set(0, 1.66, -0.45);
  roof.castShadow = true;

  // Expedition Steel Roof Rack + Spare/Jerrycan
  const rackFrame = new THREE.Mesh(new THREE.BoxGeometry(1.42, 0.08, 1.56), blackPlastic);
  rackFrame.position.set(0, 1.77, -0.48);
  const jerryCan = new THREE.Mesh(
    new THREE.BoxGeometry(0.34, 0.22, 0.44),
    new THREE.MeshStandardMaterial({ color: 0xb91c1c, roughness: 0.65 })
  );
  jerryCan.position.set(-0.32, 1.91, -0.6);

  // Tailgate mounted spare wheel + hub cap
  const rearSpareTire = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.34, 0.2, 16), tireMat);
  rearSpareTire.rotation.x = Math.PI / 2;
  rearSpareTire.position.set(0, 0.94, -1.96);
  const rearSpareRim = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 0.22, 10), steelRimMat);
  rearSpareRim.rotation.x = Math.PI / 2;
  rearSpareRim.position.set(0, 0.94, -1.96);

  [-0.78, 0.78].forEach((px) => {
    const aP = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.6, 0.09), paintMat);
    aP.position.set(px, 1.38, 0.58);
    aP.rotation.x = -0.3;
    const bP = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.58, 0.1), paintMat);
    bP.position.set(px, 1.38, -0.42);
    const cP = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.6, 0.16), paintMat);
    cP.position.set(px, 1.38, -1.44);
    cP.rotation.x = 0.22;
    const mir = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.1, 0.08), blackPlastic);
    mir.position.set(px + (px > 0 ? 0.12 : -0.12), 1.15, 0.46);
    bodyStatic.add(aP, bP, cP, mir);
  });

  const windshield = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.54, 0.04), glassMat);
  windshield.position.set(0, 1.38, 0.6);
  windshield.rotation.x = -0.3;
  const rearWindow = new THREE.Mesh(new THREE.BoxGeometry(1.48, 0.52, 0.04), glassMat);
  rearWindow.position.set(0, 1.38, -1.48);
  rearWindow.rotation.x = 0.22;
  const sideGlassL = new THREE.Mesh(new THREE.BoxGeometry(0.035, 0.5, 1.94), glassMat);
  sideGlassL.position.set(-0.79, 1.38, -0.44);
  const sideGlassR = new THREE.Mesh(new THREE.BoxGeometry(0.035, 0.5, 1.94), glassMat);
  sideGlassR.position.set(0.79, 1.38, -0.44);
  glassBucket.add(windshield, rearWindow, sideGlassL, sideGlassR);

  const dash = new THREE.Mesh(new THREE.BoxGeometry(1.48, 0.22, 0.36), blackPlastic);
  dash.position.set(0, 1.08, 0.42);
  const steerWheel = new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.025, 6, 12), blackPlastic);
  steerWheel.rotation.x = 0.42;
  steerWheel.position.set(-0.38, 1.24, 0.25);
  const shifter = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.24, 6), chromeMat);
  shifter.position.set(0, 0.98, 0.12);
  const seatL = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.58, 0.44), interiorMat);
  seatL.position.set(-0.4, 1.06, -0.15);
  const seatR = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.58, 0.44), interiorMat);
  seatR.position.set(0.4, 1.06, -0.15);

  bodyStatic.add(
    chassis,
    hood,
    hoodVent,
    frontGrille,
    ladaLogo,
    frontBumper,
    rearBumper,
    exhaust,
    roof,
    rackFrame,
    jerryCan,
    rearSpareTire,
    rearSpareRim,
    dash,
    steerWheel,
    shifter,
    seatL,
    seatR
  );

  // Off-road knobby tires + Front steering pivots
  const wheels: THREE.Group[] = [];
  const steerPivots: THREE.Group[] = [];
  const wheelCoords: [number, number, boolean][] = [
    [-0.9, 1.18, true],
    [0.9, 1.18, true],
    [-0.9, -1.18, false],
    [0.9, -1.18, false],
  ];
  wheelCoords.forEach(([wx, wz, isFront]) => {
    const arch = new THREE.Mesh(new THREE.TorusGeometry(0.45, 0.06, 6, 14, Math.PI), blackPlastic);
    arch.rotation.y = Math.PI / 2;
    arch.position.set(wx > 0 ? 0.91 : -0.91, 0.46, wz);
    bodyStatic.add(arch);

    const steerPivot = new THREE.Group();
    steerPivot.position.set(wx, 0.39, wz);
    const wGrp = new THREE.Group();
    const tire = new THREE.Mesh(new THREE.CylinderGeometry(0.39, 0.39, 0.25, 18), tireMat);
    tire.rotation.z = Math.PI / 2;
    tire.castShadow = true;
    const rim = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.26, 14), steelRimMat);
    rim.rotation.z = Math.PI / 2;
    wGrp.add(tire, rim);
    steerPivot.add(wGrp);
    wheels.push(wGrp);
    if (isFront) steerPivots.push(steerPivot);
    group.add(steerPivot);
  });

  // Optimize opaque body submeshes into minimal draw calls
  mergeStaticGroup(bodyStatic);
  bodyGroup.add(bodyStatic, glassBucket);

  const headlightL = new THREE.SpotLight(0xfffbeb, 0, 28, Math.PI / 5, 0.4, 1.2);
  headlightL.position.set(-0.64, 0.85, 2.0);
  const targetL = new THREE.Object3D();
  targetL.position.set(-0.64, 0.2, 12);
  group.add(targetL);
  headlightL.target = targetL;

  const headlightR = new THREE.SpotLight(0xfffbeb, 0, 28, Math.PI / 5, 0.4, 1.2);
  headlightR.position.set(0.64, 0.85, 2.0);
  const targetR = new THREE.Object3D();
  targetR.position.set(0.64, 0.2, 12);
  group.add(targetR);
  headlightR.target = targetR;

  group.add(bodyGroup, headlightL, headlightR);
  return { group, bodyGroup, headlightL, headlightR, wheels, steerPivots };
}

// 5-Star Wanted Level Homing Delta-Wing Drone («Шахед»)
export function createShahedDrone(): {
  group: THREE.Group;
  propeller: THREE.Group;
  strobeMesh: THREE.Mesh;
} {
  const group = new THREE.Group();
  const hullMat = new THREE.MeshStandardMaterial({ color: 0x26262b, roughness: 0.55, metalness: 0.35 });
  const darkOliveMat = new THREE.MeshStandardMaterial({ color: 0x2d3326, roughness: 0.68, metalness: 0.2 });
  const woodPropMat = new THREE.MeshStandardMaterial({ color: 0x78350f, roughness: 0.72 });
  const strobeMat = new THREE.MeshStandardMaterial({
    color: 0xef4444,
    emissive: 0xdc2626,
    emissiveIntensity: 2.2,
  });

  // Central cylindrical/blended fuselage pointing +Z
  const fuselage = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.22, 2.8, 10), hullMat);
  fuselage.rotation.x = Math.PI / 2;
  fuselage.castShadow = true;

  const noseCone = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.65, 10), hullMat);
  noseCone.rotation.x = Math.PI / 2;
  noseCone.position.z = 1.7;

  // Delta wing triangular geometry
  const wingShape = new THREE.Shape();
  wingShape.moveTo(0, 1.45);
  wingShape.lineTo(1.45, -1.25);
  wingShape.lineTo(-1.45, -1.25);
  wingShape.closePath();
  const wingGeo = new THREE.ExtrudeGeometry(wingShape, { depth: 0.06, bevelEnabled: false });
  wingGeo.rotateX(Math.PI / 2);
  const deltaWing = new THREE.Mesh(wingGeo, darkOliveMat);
  deltaWing.position.set(0, 0.03, 0);
  deltaWing.castShadow = true;

  // Upturned wingtip vertical fins
  [-1.42, 1.42].forEach((wx) => {
    const fin = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.42, 0.65), hullMat);
    fin.position.set(wx, 0.14, -1.05);
    group.add(fin);
  });

  // Rear pusher propeller + flashing red strobe beacon
  const propeller = new THREE.Group();
  propeller.position.set(0, 0, -1.48);
  const blade1 = new THREE.Mesh(new THREE.BoxGeometry(0.82, 0.09, 0.03), woodPropMat);
  const blade2 = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.82, 0.03), woodPropMat);
  const spinner = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.18, 8), hullMat);
  spinner.rotation.x = -Math.PI / 2;
  spinner.position.z = -0.09;
  propeller.add(blade1, blade2, spinner);

  const strobeMesh = new THREE.Mesh(new THREE.SphereGeometry(0.09, 8, 8), strobeMat);
  strobeMesh.position.set(0, 0.24, -0.5);

  group.add(fuselage, noseCone, deltaWing, propeller, strobeMesh);
  return { group, propeller, strobeMesh };
}

// Detailed Organic Mud Puddle with Multi-lobed Silhouette, Damp Earth Bank & Dual Animated Ripple Rings
export function createPuddleMesh(
  textures: ProceduralTextures,
  radius = 1.65,
  seed = 1.7
): {
  group: THREE.Group;
  mudRimMat: THREE.MeshStandardMaterial;
  waterMat: THREE.MeshStandardMaterial;
  rippleMesh: THREE.Mesh;
  rippleMesh2: THREE.Mesh;
  radius: number;
} {
  const group = new THREE.Group();
  const buildOrganicShape = (baseR: number, lobeAmp: number) => {
    const pts: THREE.Vector2[] = [];
    const segs = 28;
    for (let i = 0; i < segs; i++) {
      const a = (i / segs) * Math.PI * 2;
      const r =
        baseR *
        (1 +
          lobeAmp * Math.sin(3 * a + seed) +
          lobeAmp * 0.55 * Math.cos(5 * a - seed * 1.4) +
          lobeAmp * 0.3 * Math.sin(2 * a + seed * 0.7));
      pts.push(new THREE.Vector2(Math.cos(a) * r, Math.sin(a) * r * 0.82));
    }
    return new THREE.Shape(pts);
  };

  const mudRimMat = new THREE.MeshStandardMaterial({
    color: 0x261a10,
    roughness: 0.72,
    metalness: 0.06,
    transparent: true,
    opacity: 0.92,
    polygonOffset: true,
    polygonOffsetFactor: -1,
  });
  const mudRimGeo = new THREE.ShapeGeometry(buildOrganicShape(radius * 1.18, 0.16));
  const mudRim = new THREE.Mesh(mudRimGeo, mudRimMat);
  mudRim.rotation.x = -Math.PI / 2;
  mudRim.position.y = 0.006;
  mudRim.receiveShadow = true;

  const waterMat = new THREE.MeshStandardMaterial({
    color: 0x3b4d5e,
    roughness: 0.08,
    metalness: 0.42,
    bumpMap: textures.waterBump,
    bumpScale: 0.032,
    transparent: true,
    opacity: 0.86,
    polygonOffset: true,
    polygonOffsetFactor: -3,
    polygonOffsetUnits: -3,
  });
  const waterGeo = new THREE.ShapeGeometry(buildOrganicShape(radius * 0.96, 0.15));
  const waterDisc = new THREE.Mesh(waterGeo, waterMat);
  waterDisc.rotation.x = -Math.PI / 2;
  waterDisc.position.y = 0.015;
  waterDisc.receiveShadow = true;

  const rippleMesh = new THREE.Mesh(
    new THREE.RingGeometry(0.24, 0.31, 22),
    new THREE.MeshBasicMaterial({
      color: 0xdbeafe,
      transparent: true,
      opacity: 0.45,
      side: THREE.DoubleSide,
      depthWrite: false,
      polygonOffset: true,
      polygonOffsetFactor: -4,
    })
  );
  rippleMesh.rotation.x = -Math.PI / 2;
  rippleMesh.position.set(radius * 0.14, 0.022, -radius * 0.08);

  const rippleMesh2 = new THREE.Mesh(
    new THREE.RingGeometry(0.2, 0.26, 20),
    new THREE.MeshBasicMaterial({
      color: 0xbae6fd,
      transparent: true,
      opacity: 0.35,
      side: THREE.DoubleSide,
      depthWrite: false,
      polygonOffset: true,
      polygonOffsetFactor: -4,
    })
  );
  rippleMesh2.rotation.x = -Math.PI / 2;
  rippleMesh2.position.set(-radius * 0.2, 0.022, radius * 0.12);

  group.add(mudRim, waterDisc, rippleMesh, rippleMesh2);
  return { group, mudRimMat, waterMat, rippleMesh, rippleMesh2, radius };
}

// Carp Lake («Озеро Карповое») across the M-4 Highway with Sandy Shore, Fishing Pier, Moored Rowboat, Shore Bench, Buoy, Lily Pads & Reeds
export function createLakeZone(textures: ProceduralTextures): {
  group: THREE.Group;
  waterMat: THREE.MeshStandardMaterial;
  boatGroup: THREE.Group;
} {
  const group = new THREE.Group();
  const sandMat = new THREE.MeshStandardMaterial({ color: 0xd6b889, roughness: 0.92 });
  const woodMat = new THREE.MeshStandardMaterial({ map: textures.woodPlank, roughness: 0.88 });
  const reedMat = new THREE.MeshStandardMaterial({ color: 0x4d7c0f, roughness: 0.85 });
  const cattailMat = new THREE.MeshStandardMaterial({ color: 0x451a03, roughness: 0.95 });
  const rockMat = new THREE.MeshStandardMaterial({ color: 0x64748b, roughness: 0.88 });
  const padMat = new THREE.MeshStandardMaterial({ color: 0x15803d, roughness: 0.72, side: THREE.DoubleSide });

  // Outer sandy shore ring (17m x 12m ellipse)
  const sandBank = new THREE.Mesh(new THREE.CylinderGeometry(16.5, 17.5, 0.14, 28), sandMat);
  sandBank.scale.set(1.22, 1, 0.82);
  sandBank.position.y = 0.03;
  sandBank.receiveShadow = true;

  const waterMat = new THREE.MeshStandardMaterial({
    color: 0x0e7490,
    roughness: 0.12,
    metalness: 0.24,
    bumpMap: textures.waterBump,
    bumpScale: 0.045,
    transparent: true,
    opacity: 0.88,
  });
  const waterSurface = new THREE.Mesh(new THREE.CircleGeometry(14.5, 32), waterMat);
  waterSurface.rotation.x = -Math.PI / 2;
  waterSurface.scale.set(1.2, 0.78, 1);
  waterSurface.position.y = 0.11;
  waterSurface.receiveShadow = true;

  // Wooden Fishing Pier extending from northern bank (local z = -12) onto lake water
  for (let pz = -13.2; pz <= -6.2; pz += 1.4) {
    const plank = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.1, 1.2), woodMat);
    plank.position.set(0, 0.55, pz);
    plank.castShadow = true;
    plank.receiveShadow = true;
    group.add(plank);
    if (Math.abs(pz % 2.8) < 1.0) {
      [-1.05, 1.05].forEach((px) => {
        const pile = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.12, 0.9, 8), woodMat);
        pile.position.set(px, 0.28, pz);
        group.add(pile);
      });
    }
  }
  // Lantern post + fishing bucket + wooden shore bench + buoy + moored wooden rowboat
  const pierPost = new THREE.Mesh(new THREE.BoxGeometry(0.14, 2.2, 0.14), woodMat);
  pierPost.position.set(1.05, 1.35, -6.5);
  const pierBulb = new THREE.Mesh(
    new THREE.SphereGeometry(0.16, 8, 8),
    new THREE.MeshStandardMaterial({ color: 0xfef08a, emissive: 0xf59e0b, emissiveIntensity: 1.25 })
  );
  pierBulb.position.set(1.05, 2.45, -6.5);
  const lakeLight = new THREE.PointLight(0xfbbf24, 6, 14, 1.5);
  lakeLight.position.set(1.05, 2.5, -6.5);
  const bucket = new THREE.Mesh(
    new THREE.CylinderGeometry(0.2, 0.16, 0.34, 10),
    new THREE.MeshStandardMaterial({ color: 0x94a3b8, metalness: 0.75, roughness: 0.35 })
  );
  bucket.position.set(-0.7, 0.75, -7.1);

  const shoreBench = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.44, 0.52), woodMat);
  shoreBench.position.set(-3.8, 0.3, -12.1);
  shoreBench.rotation.y = 0.24;

  // Moored wooden rowboat gently rocking alongside pier
  const boatGroup = new THREE.Group();
  boatGroup.position.set(-2.9, 0.16, -6.6);
  boatGroup.rotation.y = 0.32;
  const boatHull = new THREE.Mesh(
    new THREE.BoxGeometry(1.35, 0.44, 3.1),
    new THREE.MeshStandardMaterial({ color: 0x1d4ed8, roughness: 0.75 })
  );
  boatHull.position.y = 0.2;
  const boatInner = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.32, 2.75), woodMat);
  boatInner.position.y = 0.28;
  const boatBench = new THREE.Mesh(new THREE.BoxGeometry(1.22, 0.08, 0.32), woodMat);
  boatBench.position.y = 0.44;
  boatGroup.add(boatHull, boatInner, boatBench);

  // Red & white fishing float buoy + lily pads on lake surface
  const buoyPole = new THREE.Mesh(
    new THREE.CylinderGeometry(0.12, 0.18, 0.65, 10),
    new THREE.MeshStandardMaterial({ color: 0xef4444, roughness: 0.45 })
  );
  buoyPole.position.set(5.4, 0.24, 2.2);
  const buoyCap = new THREE.Mesh(
    new THREE.SphereGeometry(0.14, 8, 8),
    new THREE.MeshStandardMaterial({ color: 0xfef08a, emissive: 0xf59e0b, emissiveIntensity: 0.9 })
  );
  buoyCap.position.set(5.4, 0.58, 2.2);
  [
    [-5.8, 2.5],
    [-6.6, 3.2],
    [4.4, -3.5],
    [7.2, 0.8],
  ].forEach(([lx, lz]) => {
    const pad = new THREE.Mesh(new THREE.CircleGeometry(0.42, 10), padMat);
    pad.rotation.x = -Math.PI / 2;
    pad.position.set(lx, 0.125, lz);
    group.add(pad);
  });

  // Signboard on shore
  const signPosts = [-1.4, 1.4];
  signPosts.forEach((sx) => {
    const post = new THREE.Mesh(new THREE.BoxGeometry(0.14, 2.8, 0.14), woodMat);
    post.position.set(4.5 + sx, 1.4, -12.6);
    group.add(post);
  });
  const lakeFramed = makeFramedSign(
    3.6,
    1.15,
    0.16,
    new THREE.MeshStandardMaterial({ map: textures.lakeSign, roughness: 0.48 }),
    0x0c4a6e
  );
  lakeFramed.group.position.set(4.5, 2.4, -12.5);
  lakeFramed.group.rotation.y = Math.PI;

  // Shoreline Boulders & Reed/Cattail Clusters
  for (let i = 0; i < 16; i++) {
    const ang = (i / 16) * Math.PI * 2;
    if (Math.abs(Math.sin(ang) + 1) < 0.25 && Math.abs(Math.cos(ang)) < 0.25) continue; // skip pier entry
    const rx = Math.cos(ang) * 16.2;
    const rz = Math.sin(ang) * 10.6;
    if (i % 2 === 0) {
      const rock = new THREE.Mesh(new THREE.DodecahedronGeometry(0.55 + (i % 3) * 0.25, 0), rockMat);
      rock.position.set(rx, 0.2, rz);
      group.add(rock);
    }
    for (let s = 0; s < 3; s++) {
      const stalk = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.035, 1.45, 6), reedMat);
      stalk.position.set(rx + (s - 1) * 0.28, 0.72, rz + (s % 2) * 0.24);
      stalk.rotation.z = (s - 1) * 0.12;
      const head = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.26, 6), cattailMat);
      head.position.set(rx + (s - 1) * 0.28, 1.32, rz + (s % 2) * 0.24);
      group.add(stalk, head);
    }
  }

  group.add(sandBank, waterSurface, pierPost, pierBulb, lakeLight, bucket, shoreBench, boatGroup, buoyPole, buoyCap, lakeFramed.group);
  return { group, waterMat, boatGroup };
}

// Ornate Gypsy House («Дом цыган» — золото, закрытые фронтоны, ступени, ковёр, самовар)
export function createGypsyHouse(textures: ProceduralTextures): {
  group: THREE.Group;
  roofGroup: THREE.Group;
  doorPivot: THREE.Group;
} {
  const group = new THREE.Group();
  const wallMat = new THREE.MeshStandardMaterial({ color: 0xfef3c7, roughness: 0.78 });
  const trimGold = new THREE.MeshStandardMaterial({ color: 0xf59e0b, metalness: 0.85, roughness: 0.22 });
  const roofTileMat = new THREE.MeshStandardMaterial({ color: 0x991b1b, roughness: 0.58 });
  const floorMat = new THREE.MeshStandardMaterial({ color: 0x7c2d12, roughness: 0.88 });
  const carpetMat = new THREE.MeshStandardMaterial({ color: 0xbe123c, roughness: 0.9 });
  const winBackMat = new THREE.MeshStandardMaterial({
    color: 0x3b2416,
    emissive: 0xd97706,
    emissiveIntensity: 0.28,
    roughness: 0.85,
  });
  const glassMat = makeRealisticGlassMat(0xfde68a, 0.48);

  const floor = new THREE.Mesh(new THREE.BoxGeometry(9.4, 0.24, 6.8), floorMat);
  floor.position.set(0, 0.12, 0);
  floor.receiveShadow = true;

  const backWall = new THREE.Mesh(new THREE.BoxGeometry(9.4, 3.6, 0.26), wallMat);
  backWall.position.set(0, 1.9, -3.28);
  backWall.castShadow = true;
  const wallL = new THREE.Mesh(new THREE.BoxGeometry(0.26, 3.6, 6.8), wallMat);
  wallL.position.set(-4.58, 1.9, 0);
  const wallR = new THREE.Mesh(new THREE.BoxGeometry(0.26, 3.6, 6.8), wallMat);
  wallR.position.set(4.58, 1.9, 0);

  // Side triangular gable walls closing the pitched roof cleanly at both ends!
  const gGableShape = new THREE.Shape();
  gGableShape.moveTo(-3.4, 0);
  gGableShape.lineTo(3.4, 0);
  gGableShape.lineTo(0, 1.55);
  gGableShape.closePath();
  const gGableGeo = new THREE.ShapeGeometry(gGableShape);
  const gableL = new THREE.Mesh(gGableGeo, wallMat);
  gableL.rotation.y = -Math.PI / 2;
  gableL.position.set(-4.58, 3.68, 0.1);
  const gableR = new THREE.Mesh(gGableGeo, wallMat);
  gableR.rotation.y = Math.PI / 2;
  gableR.position.set(4.58, 3.68, 0.1);

  const frontL = new THREE.Mesh(new THREE.BoxGeometry(3.8, 3.6, 0.26), wallMat);
  frontL.position.set(-2.8, 1.9, 3.28);
  const frontR = new THREE.Mesh(new THREE.BoxGeometry(3.8, 3.6, 0.26), wallMat);
  frontR.position.set(2.8, 1.9, 3.28);
  const doorHeader = new THREE.Mesh(new THREE.BoxGeometry(2.0, 0.85, 0.26), wallMat);
  doorHeader.position.set(0, 3.25, 3.28);

  const doorPivot = new THREE.Group();
  doorPivot.position.set(-0.9, 0.24, 3.28);
  const doorLeaf = new THREE.Mesh(new THREE.BoxGeometry(1.78, 2.58, 0.12), floorMat);
  doorLeaf.position.set(0.89, 1.29, 0);
  const doorKnocker = new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.025, 6, 12), trimGold);
  doorKnocker.position.set(1.42, 1.32, 0.08);
  doorPivot.add(doorLeaf, doorKnocker);

  // Gold-framed ornate windows (proper dark warm interior backing instead of red carpet!) & side windows
  [-2.9, 2.9].forEach((wx) => {
    const win = makeRealisticWindow(1.5, 1.3, trimGold, winBackMat, glassMat, 0xfde047);
    win.position.set(wx, 2.1, 3.42);
    group.add(win);
  });
  const sideWinL = makeRealisticWindow(1.45, 1.25, trimGold, winBackMat, glassMat, 0xfde047);
  sideWinL.rotation.y = -Math.PI / 2;
  sideWinL.position.set(-4.72, 2.1, 0);
  const sideWinR = makeRealisticWindow(1.45, 1.25, trimGold, winBackMat, glassMat, 0xfde047);
  sideWinR.rotation.y = Math.PI / 2;
  sideWinR.position.set(4.72, 2.1, 0);

  const porch = new THREE.Mesh(new THREE.BoxGeometry(5.8, 0.24, 1.9), floorMat);
  porch.position.set(0, 0.12, 4.25);
  const porchStep = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.14, 0.65), floorMat);
  porchStep.position.set(0, 0.07, 5.45);
  const carpet = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.03, 2.05), carpetMat);
  carpet.position.set(0, 0.25, 4.2);

  [-2.3, -1.1, 1.1, 2.3].forEach((cx) => {
    const col = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.18, 3.3, 12), wallMat);
    col.position.set(cx, 1.88, 4.8);
    const cap = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.18, 0.46), trimGold);
    cap.position.set(cx, 3.55, 4.8);
    group.add(col, cap);
  });
  const verandaBeam = new THREE.Mesh(new THREE.BoxGeometry(5.6, 0.26, 0.34), wallMat);
  verandaBeam.position.set(0, 3.74, 4.8);
  const verandaGoldTrim = new THREE.Mesh(new THREE.BoxGeometry(5.7, 0.1, 0.38), trimGold);
  verandaGoldTrim.position.set(0, 3.62, 4.82);

  // Interior table, samovar & large patterned rug
  const innerRug = new THREE.Mesh(new THREE.BoxGeometry(4.4, 0.03, 3.2), carpetMat);
  innerRug.position.set(0, 0.255, -0.5);
  const table = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.8, 1.1), floorMat);
  table.position.set(0, 0.64, -0.5);
  const cloth = new THREE.Mesh(new THREE.BoxGeometry(2.3, 0.1, 1.2), carpetMat);
  cloth.position.set(0, 1.06, -0.5);
  const samovar = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.12, 0.52, 10), trimGold);
  samovar.position.set(0, 1.37, -0.5);

  // Removable Roof Group + Signboard flush onto veranda beam
  const roofGroup = new THREE.Group();
  const roofL = new THREE.Mesh(new THREE.BoxGeometry(10.6, 0.26, 4.8), roofTileMat);
  roofL.position.set(0, 4.48, -1.65);
  roofL.rotation.x = -0.36;
  roofL.castShadow = true;
  const roofR = new THREE.Mesh(new THREE.BoxGeometry(10.6, 0.26, 5.2), roofTileMat);
  roofR.position.set(0, 4.35, 2.2);
  roofR.rotation.x = 0.36;
  roofR.castShadow = true;
  const ridgeTrim = new THREE.Mesh(new THREE.BoxGeometry(10.7, 0.2, 0.28), trimGold);
  ridgeTrim.position.set(0, 5.26, 0.12);
  roofGroup.add(gableL, gableR, roofL, roofR, ridgeTrim);

  const signFramed = makeFramedSign(
    4.6,
    1.2,
    0.16,
    new THREE.MeshStandardMaterial({ map: textures.gypsySign, roughness: 0.45 }),
    0x78350f
  );
  signFramed.group.position.set(0, 4.18, 4.92);

  group.add(
    floor,
    backWall,
    wallL,
    wallR,
    frontL,
    frontR,
    doorHeader,
    doorPivot,
    sideWinL,
    sideWinR,
    porch,
    porchStep,
    carpet,
    verandaBeam,
    verandaGoldTrim,
    innerRug,
    table,
    cloth,
    samovar,
    roofGroup,
    signFramed.group
  );
  return { group, roofGroup, doorPivot };
}

// Colorful Gypsy NPC (Цыган/Цыганка с жилеткой, часами и золотом)
export function createGypsyNpc(variant: 0 | 1 | 2): NpcRig {
  const group = new THREE.Group();
  const shirtColors = [0xdc2626, 0x059669, 0x7c3aed];
  const shirtMat = new THREE.MeshStandardMaterial({ color: shirtColors[variant % 3], roughness: 0.72 });
  const vestMat = new THREE.MeshStandardMaterial({ color: 0x18181b, roughness: 0.65 });
  const pantsMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.85 });
  const skinMat = new THREE.MeshStandardMaterial({ color: 0xc6946c, roughness: 0.74 });
  const hairMat = new THREE.MeshStandardMaterial({ color: 0x09090b, roughness: 0.88 });
  const goldMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, metalness: 0.9, roughness: 0.2 });

  const leftLeg = new THREE.Mesh(new THREE.CylinderGeometry(0.105, 0.095, 0.68, 8), pantsMat);
  leftLeg.position.set(-0.14, 0.34, 0);
  const bootL = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.12, 0.24), vestMat);
  bootL.position.set(0, -0.28, 0.04);
  leftLeg.add(bootL);
  const rightLeg = new THREE.Mesh(new THREE.CylinderGeometry(0.105, 0.095, 0.68, 8), pantsMat);
  rightLeg.position.set(0.14, 0.34, 0);
  const bootR = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.12, 0.24), vestMat);
  bootR.position.set(0, -0.28, 0.04);
  rightLeg.add(bootR);

  const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.28, 0.76, 10), shirtMat);
  torso.position.y = 1.04;
  torso.castShadow = true;
  const vest = new THREE.Mesh(new THREE.CylinderGeometry(0.27, 0.285, 0.56, 10), vestMat);
  vest.position.y = 1.06;
  const goldChain = new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.025, 6, 12), goldMat);
  goldChain.rotation.x = Math.PI / 2 - 0.35;
  goldChain.position.set(0, 1.32, 0.09);
  const pocketChain = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.02, 0.03), goldMat);
  pocketChain.position.set(0.12, 0.86, 0.28);
  pocketChain.rotation.z = -0.35;

  const head = new THREE.Mesh(new THREE.SphereGeometry(0.195, 12, 10), skinMat);
  head.position.y = 1.59;
  const hatBrim = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.04, 14), hairMat);
  hatBrim.position.y = 1.74;
  const hatTop = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.2, 0.16, 12), hairMat);
  hatTop.position.y = 1.83;
  const hatBand = new THREE.Mesh(new THREE.CylinderGeometry(0.195, 0.195, 0.035, 12), goldMat);
  hatBand.position.y = 1.77;
  const mustache = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.035, 0.04), hairMat);
  mustache.position.set(0, 1.53, 0.185);
  const eyeL = new THREE.Mesh(new THREE.SphereGeometry(0.02, 6, 6), hairMat);
  eyeL.position.set(-0.065, 1.61, 0.175);
  const eyeR = new THREE.Mesh(new THREE.SphereGeometry(0.02, 6, 6), hairMat);
  eyeR.position.set(0.065, 1.61, 0.175);

  const leftArm = new THREE.Group();
  leftArm.position.set(-0.32, 1.34, 0);
  const lA = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.07, 0.5, 8), shirtMat);
  lA.position.y = -0.24;
  const lHand = new THREE.Mesh(new THREE.SphereGeometry(0.06, 8, 8), skinMat);
  lHand.position.y = -0.51;
  leftArm.add(lA, lHand);

  const rightArm = new THREE.Group();
  rightArm.position.set(0.32, 1.34, 0);
  const rA = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.07, 0.5, 8), shirtMat);
  rA.position.y = -0.24;
  const rHand = new THREE.Mesh(new THREE.SphereGeometry(0.06, 8, 8), skinMat);
  rHand.position.y = -0.51;
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.022, 0.008, 6, 8), goldMat);
  ring.rotation.x = Math.PI / 2;
  ring.position.set(0, -0.51, 0.04);
  rightArm.add(rA, rHand, ring);

  group.add(
    leftLeg,
    rightLeg,
    torso,
    vest,
    goldChain,
    pocketChain,
    head,
    hatBrim,
    hatTop,
    hatBand,
    mustache,
    eyeL,
    eyeR,
    leftArm,
    rightArm
  );
  return { group, leftArm, rightArm, leftLeg, rightLeg };
}

// Derelict Abandoned Village School (Заброшенная школа №0 — без мерцания стыков и стен)
export function createAbandonedSchool(textures: ProceduralTextures): {
  group: THREE.Group;
  roofGroup: THREE.Group;
  doorPivot: THREE.Group;
} {
  const group = new THREE.Group();
  const brickMat = new THREE.MeshStandardMaterial({ map: textures.brickWall, color: 0x9ca3af, roughness: 0.94 });
  const plasterMat = new THREE.MeshStandardMaterial({ color: 0x64748b, roughness: 0.92 });
  const floorMat = new THREE.MeshStandardMaterial({
    map: textures.woodPlank,
    color: 0x78716c,
    roughness: 0.94,
    polygonOffset: true,
    polygonOffsetFactor: -1,
  });
  const roofMat = new THREE.MeshStandardMaterial({ color: 0x27272a, roughness: 0.72, metalness: 0.35 });
  const woodMat = new THREE.MeshStandardMaterial({ map: textures.woodPlank, roughness: 0.9 });
  const boardMat = new THREE.MeshStandardMaterial({ color: 0x14532d, roughness: 0.85 });

  // Concrete base slab (11.6m x 7.4m, top at y=0.2)
  const floor = new THREE.Mesh(new THREE.BoxGeometry(11.6, 0.2, 7.4), floorMat);
  floor.position.set(0, 0.1, 0);
  floor.receiveShadow = true;

  // Non-overlapping Brick Walls sitting cleanly ON floor slab (y = 0.2..4.2, height 4.0)
  const backWall = new THREE.Mesh(new THREE.BoxGeometry(11.6, 4.0, 0.28), brickMat);
  backWall.position.set(0, 2.2, -3.56);
  backWall.castShadow = true;
  const wallL = new THREE.Mesh(new THREE.BoxGeometry(0.28, 4.0, 6.84), brickMat);
  wallL.position.set(-5.66, 2.2, 0);
  const wallR = new THREE.Mesh(new THREE.BoxGeometry(0.28, 4.0, 6.84), brickMat);
  wallR.position.set(5.66, 2.2, 0);

  const frontL = new THREE.Mesh(new THREE.BoxGeometry(4.65, 4.0, 0.28), brickMat);
  frontL.position.set(-3.475, 2.2, 3.56);
  const frontR = new THREE.Mesh(new THREE.BoxGeometry(4.65, 4.0, 0.28), brickMat);
  frontR.position.set(3.475, 2.2, 3.56);
  const frontHeader = new THREE.Mesh(new THREE.BoxGeometry(2.3, 1.1, 0.28), brickMat);
  frontHeader.position.set(0, 3.65, 3.56);

  const doorPivot = new THREE.Group();
  doorPivot.position.set(-1.1, 0.2, 3.56);
  const doorLeaf = new THREE.Mesh(new THREE.BoxGeometry(2.15, 2.7, 0.12), plasterMat);
  doorLeaf.position.set(1.075, 1.35, 0);
  doorPivot.add(doorLeaf);

  // Cleanly protruding dark window recesses & outer sills/planks (zero coplanar flicker)
  [-4.1, -2.4, 2.4, 4.1].forEach((wx) => {
    const winHole = new THREE.Mesh(
      new THREE.BoxGeometry(1.15, 1.5, 0.36),
      new THREE.MeshStandardMaterial({ color: 0x09090b, roughness: 0.95 })
    );
    winHole.position.set(wx, 2.35, 3.56);
    const sill = new THREE.Mesh(new THREE.BoxGeometry(1.32, 0.08, 0.42), plasterMat);
    sill.position.set(wx, 1.56, 3.58);
    const plank1 = new THREE.Mesh(new THREE.BoxGeometry(1.35, 0.16, 0.08), woodMat);
    plank1.position.set(wx, 2.55, 3.79);
    plank1.rotation.z = 0.22;
    const plank2 = new THREE.Mesh(new THREE.BoxGeometry(1.35, 0.16, 0.08), woodMat);
    plank2.position.set(wx, 2.05, 3.79);
    plank2.rotation.z = -0.18;
    group.add(winHole, sill, plank1, plank2);
  });

  // Interior Wrecked Classroom: Chalkboard on Back Wall + Overturned Desks + Broken Chairs
  const board = new THREE.Mesh(new THREE.BoxGeometry(4.2, 1.5, 0.08), boardMat);
  board.position.set(0, 2.1, -3.38);
  const deskPositions: [number, number, number][] = [
    [-3.1, -0.5, 0.18],
    [-0.9, 0.3, -0.65],
    [2.8, -0.9, 0.42],
    [3.4, 1.2, -0.25],
  ];
  deskPositions.forEach(([dx, dz, rot]) => {
    const desk = new THREE.Mesh(new THREE.BoxGeometry(1.35, 0.72, 0.65), woodMat);
    desk.position.set(dx, 0.52, dz);
    desk.rotation.y = rot;
    if (dx < 0) desk.rotation.z = 0.35; // tipped over
    group.add(desk);
  });

  // Removable Roof Group + School Signboard
  const roofGroup = new THREE.Group();
  const roof = new THREE.Mesh(new THREE.BoxGeometry(12.4, 0.28, 8.2), roofMat);
  roof.position.set(0, 4.22, 0);
  roof.castShadow = true;
  roofGroup.add(roof);

  const signFramed = makeFramedSign(
    5.6,
    1.45,
    0.18,
    new THREE.MeshStandardMaterial({ map: textures.schoolSign, roughness: 0.5 }),
    0x1e293b
  );
  signFramed.group.position.set(0, 4.95, 3.7);
  signFramed.group.rotation.z = -0.04;

  const interiorLight = new THREE.PointLight(0x94a3b8, 5, 14, 1.5);
  interiorLight.position.set(0, 3.4, 0);

  group.add(
    floor,
    backWall,
    wallL,
    wallR,
    frontL,
    frontR,
    frontHeader,
    doorPivot,
    board,
    roofGroup,
    signFramed.group,
    interiorLight
  );
  return { group, roofGroup, doorPivot };
}

// Furry Otter NPC «Чейз» (Chase the Otter inside Abandoned School!)
export function createOtterChaseNpc(): FoxRig {
  const group = new THREE.Group();
  const otterBrown = new THREE.MeshStandardMaterial({ color: 0x5c3a21, roughness: 0.85 });
  const otterCream = new THREE.MeshStandardMaterial({ color: 0xe7d3b3, roughness: 0.84 });
  const hoodieMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.82 });
  const tealTrim = new THREE.MeshStandardMaterial({
    color: 0x14b8a6,
    emissive: 0x0d9488,
    emissiveIntensity: 0.35,
    roughness: 0.45,
  });
  const noseMat = new THREE.MeshStandardMaterial({ color: 0x18181b, roughness: 0.25 });
  const eyeMat = new THREE.MeshStandardMaterial({ color: 0x22d3ee, emissive: 0x0891b2, emissiveIntensity: 0.45 });

  const leftLeg = new THREE.Mesh(new THREE.CylinderGeometry(0.125, 0.115, 0.65, 10), otterBrown);
  leftLeg.position.set(-0.16, 0.325, 0);
  const rightLeg = new THREE.Mesh(new THREE.CylinderGeometry(0.125, 0.115, 0.65, 10), otterBrown);
  rightLeg.position.set(0.16, 0.325, 0);

  const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.31, 0.78, 12), hoodieMat);
  torso.position.y = 1.02;
  torso.castShadow = true;
  const chestFur = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.56, 0.12), otterCream);
  chestFur.position.set(0, 1.03, 0.24);
  const collar = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.055, 8, 14), tealTrim);
  collar.rotation.x = Math.PI / 2;
  collar.position.set(0, 1.4, 0);

  // Otter head: broad streamlined snout, cream cheeks, small rounded ears, whiskers
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.26, 14, 12), otterBrown);
  head.position.y = 1.64;
  head.scale.set(1.06, 0.94, 1.05);
  const muzzle = new THREE.Mesh(new THREE.SphereGeometry(0.15, 10, 10), otterCream);
  muzzle.position.set(0, 1.58, 0.22);
  muzzle.scale.set(1.18, 0.82, 0.95);
  const nose = new THREE.Mesh(new THREE.SphereGeometry(0.052, 8, 8), noseMat);
  nose.position.set(0, 1.63, 0.35);
  const eyeL = new THREE.Mesh(new THREE.SphereGeometry(0.032, 8, 8), eyeMat);
  eyeL.position.set(-0.095, 1.69, 0.22);
  const eyeR = new THREE.Mesh(new THREE.SphereGeometry(0.032, 8, 8), eyeMat);
  eyeR.position.set(0.095, 1.69, 0.22);

  [-0.21, 0.21].forEach((ex) => {
    const ear = new THREE.Mesh(new THREE.SphereGeometry(0.075, 8, 8), otterBrown);
    ear.scale.set(0.85, 0.9, 0.55);
    ear.position.set(ex, 1.81, -0.02);
    group.add(ear);
  });

  // Thick tapered otter tail!
  const tailGroup = new THREE.Group();
  tailGroup.position.set(0, 0.72, -0.22);
  const tailMesh = new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.95, 10), otterBrown);
  tailMesh.rotation.x = -Math.PI / 2 - 0.35;
  tailMesh.scale.set(1.15, 1, 0.68);
  tailMesh.position.set(0, -0.18, -0.42);
  tailGroup.add(tailMesh);

  const leftArm = new THREE.Group();
  leftArm.position.set(-0.34, 1.32, 0);
  const lA = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.08, 0.52, 8), hoodieMat);
  lA.position.y = -0.24;
  const lPaw = new THREE.Mesh(new THREE.SphereGeometry(0.09, 8, 8), otterBrown);
  lPaw.position.y = -0.52;
  leftArm.add(lA, lPaw);

  const rightArm = new THREE.Group();
  rightArm.position.set(0.34, 1.32, 0);
  const rA = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.08, 0.52, 8), hoodieMat);
  rA.position.y = -0.24;
  const rPaw = new THREE.Mesh(new THREE.SphereGeometry(0.09, 8, 8), otterBrown);
  rPaw.position.y = -0.52;
  rightArm.add(rA, rPaw);

  group.add(leftLeg, rightLeg, torso, chestFur, collar, head, muzzle, nose, eyeL, eyeR, tailGroup, leftArm, rightArm);
  return { group, leftLeg, rightLeg, leftArm, rightArm, tailGroup };
}

// Abandoned Junkie Trap House (Заброшенный дом наркоманов)
export function createAbandonedJunkieHouse(textures: ProceduralTextures): {
  group: THREE.Group;
  roofGroup: THREE.Group;
  doorPivot: THREE.Group;
} {
  const group = new THREE.Group();
  const woodMat = new THREE.MeshStandardMaterial({ map: textures.woodPlank, color: 0x6b5b4a, roughness: 0.95 });
  const plasterMat = new THREE.MeshStandardMaterial({ color: 0x57534e, roughness: 0.94 });
  const mattressMat = new THREE.MeshStandardMaterial({ color: 0xa8a29e, roughness: 0.95 });
  const roofMat = new THREE.MeshStandardMaterial({ map: textures.garageDoor, color: 0x33302c, roughness: 0.78 });
  const bottleMat = new THREE.MeshStandardMaterial({ color: 0x15803d, roughness: 0.25, transparent: true, opacity: 0.85 });

  const floor = new THREE.Mesh(new THREE.BoxGeometry(7.2, 0.18, 5.6), plasterMat);
  floor.position.set(0, 0.09, 0);
  floor.receiveShadow = true;

  const backWall = new THREE.Mesh(new THREE.BoxGeometry(7.2, 3.0, 0.22), woodMat);
  backWall.position.set(0, 1.68, -2.69);
  backWall.castShadow = true;
  const wallL = new THREE.Mesh(new THREE.BoxGeometry(0.22, 3.0, 5.6), woodMat);
  wallL.position.set(-3.49, 1.68, 0);
  wallL.castShadow = true;
  const wallR = new THREE.Mesh(new THREE.BoxGeometry(0.22, 3.0, 5.6), woodMat);
  wallR.position.set(3.49, 1.68, 0);
  wallR.castShadow = true;

  const frontL = new THREE.Mesh(new THREE.BoxGeometry(2.7, 3.0, 0.22), woodMat);
  frontL.position.set(-2.25, 1.68, 2.69);
  const frontR = new THREE.Mesh(new THREE.BoxGeometry(2.7, 3.0, 0.22), woodMat);
  frontR.position.set(2.25, 1.68, 2.69);
  const doorHeader = new THREE.Mesh(new THREE.BoxGeometry(2.0, 0.76, 0.22), woodMat);
  doorHeader.position.set(0, 2.8, 2.69);

  // Boarded dark windows on left & right of front facade
  [-2.25, 2.25].forEach((wx) => {
    const winHole = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.92, 0.25), new THREE.MeshStandardMaterial({ color: 0x18181b, roughness: 0.9 }));
    winHole.position.set(wx, 1.65, 2.69);
    const board = new THREE.Mesh(new THREE.BoxGeometry(1.32, 0.16, 0.06), woodMat);
    board.position.set(wx, 1.7, 2.83);
    board.rotation.z = wx < 0 ? 0.15 : -0.14;
    group.add(winHole, board);
  });

  const doorPivot = new THREE.Group();
  doorPivot.position.set(-0.9, 0.18, 2.69);
  const doorLeaf = new THREE.Mesh(new THREE.BoxGeometry(1.78, 2.24, 0.1), woodMat);
  doorLeaf.position.set(0.89, 1.12, 0);
  doorPivot.add(doorLeaf);

  // Dirty floor mattresses, table + empty bottles inside
  const m1 = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.18, 0.95), mattressMat);
  m1.position.set(-2.1, 0.27, -1.6);
  m1.rotation.y = 0.2;
  const m2 = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.18, 0.95), mattressMat);
  m2.position.set(2.0, 0.27, -1.3);
  m2.rotation.y = -0.3;
  const stashTable = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.72, 0.8), woodMat);
  stashTable.position.set(0, 0.54, -1.85);
  for (let b = 0; b < 4; b++) {
    const bt = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.045, 0.24, 7), bottleMat);
    bt.position.set(-0.4 + b * 0.26, 1.02, -1.85);
    group.add(bt);
  }

  // Properly seated gabled corrugated roof + closed side gable triangles (zero floating/clipping)
  const gableGeo = makeGableRoofTriGeo(5.6, 1.12, 0.22);
  const gableL = new THREE.Mesh(gableGeo, woodMat);
  gableL.position.set(-3.49, 3.18, 0);
  const gableR = new THREE.Mesh(gableGeo, woodMat);
  gableR.position.set(3.49, 3.18, 0);

  const roofGroup = new THREE.Group();
  const roofL = new THREE.Mesh(new THREE.BoxGeometry(7.7, 0.16, 3.35), roofMat);
  roofL.position.set(0, 3.68, -1.45);
  roofL.rotation.x = -0.37;
  roofL.castShadow = true;
  const roofR = new THREE.Mesh(new THREE.BoxGeometry(7.7, 0.16, 3.35), roofMat);
  roofR.position.set(0, 3.68, 1.45);
  roofR.rotation.x = 0.37;
  roofR.castShadow = true;
  const ridgeCap = new THREE.Mesh(new THREE.BoxGeometry(7.76, 0.16, 0.28), roofMat);
  ridgeCap.position.set(0, 4.24, 0);
  roofGroup.add(roofL, roofR, ridgeCap);

  // Flush mounted signboard cleanly under the front eaves (y = 2.74, zero mid-air gap or roof clip)
  const signFramed = makeFramedSign(
    4.5,
    0.92,
    0.14,
    new THREE.MeshStandardMaterial({ map: textures.junkieHouseSign, roughness: 0.55 }),
    0x292524
  );
  signFramed.group.position.set(0, 2.72, 2.86);

  const entryStep = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.12, 0.68), woodMat);
  entryStep.position.set(0, 0.06, 3.05);

  group.add(
    floor,
    entryStep,
    backWall,
    wallL,
    wallR,
    frontL,
    frontR,
    doorHeader,
    doorPivot,
    m1,
    m2,
    stashTable,
    gableL,
    gableR,
    roofGroup,
    signFramed.group
  );
  return { group, roofGroup, doorPivot };
}

// Detailed Village Scrapyard / Dump (Сельская свалка + пункт приёма вторсырья у Палыча)
export function createExtraDumpYard(textures: ProceduralTextures): THREE.Group {
  const group = new THREE.Group();
  const rustMat = new THREE.MeshStandardMaterial({ map: textures.truckRust, roughness: 0.92 });
  const tireMat = new THREE.MeshStandardMaterial({ color: 0x18181b, roughness: 0.92 });
  const steelMat = new THREE.MeshStandardMaterial({ color: 0x52525b, roughness: 0.55, metalness: 0.72 });
  const woodMat = new THREE.MeshStandardMaterial({ map: textures.woodPlank, roughness: 0.9 });
  const tinMat = new THREE.MeshStandardMaterial({ map: textures.garageDoor, roughness: 0.7, metalness: 0.45 });
  const cardboardMat = new THREE.MeshStandardMaterial({ color: 0xa17c52, roughness: 0.94 });
  const bottleMat = new THREE.MeshStandardMaterial({ color: 0x15803d, roughness: 0.25, transparent: true, opacity: 0.85 });

  // Ground dirt/gravel yard slab clearly raised above ground & flush inside yard perimeter (zero flicker with road)
  const yardPad = new THREE.Mesh(
    new THREE.BoxGeometry(13.8, 0.1, 11.8),
    new THREE.MeshStandardMaterial({
      color: 0x3f3427,
      roughness: 0.96,
    })
  );
  yardPad.position.set(0, 0.055, 0);
  yardPad.receiveShadow = true;

  // Corrugated Perimeter Fence Segments + Entry Gate Posts
  [-6.8, 6.8].forEach((fx) => {
    const fSide = new THREE.Mesh(new THREE.BoxGeometry(0.16, 1.85, 11.4), tinMat);
    fSide.position.set(fx, 0.96, 0);
    fSide.castShadow = true;
    group.add(fSide);
  });
  [-2.6, 2.6].forEach((px) => {
    const post = new THREE.Mesh(new THREE.BoxGeometry(0.22, 3.6, 0.22), woodMat);
    post.position.set(px, 1.8, 5.6);
    group.add(post);
  });
  const dumpSign = makeFramedSign(
    5.2,
    1.35,
    0.18,
    new THREE.MeshStandardMaterial({ map: textures.dumpSign, roughness: 0.5 }),
    0x422006
  );
  dumpSign.group.position.set(0, 3.55, 5.6);

  // Scavenger Collection Booth + Platform Scales (Весы + стол приёмки на восточной стороне)
  const boothFloor = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.14, 3.4), woodMat);
  boothFloor.position.set(4.5, 0.11, 2.2);
  const boothBack = new THREE.Mesh(new THREE.BoxGeometry(0.18, 2.35, 3.4), tinMat);
  boothBack.position.set(5.95, 1.28, 2.2);
  const boothRoof = new THREE.Mesh(new THREE.BoxGeometry(3.6, 0.14, 3.8), rustMat);
  boothRoof.position.set(4.5, 2.52, 2.2);
  boothRoof.rotation.z = 0.08;
  const counter = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.96, 2.6), woodMat);
  counter.position.set(3.25, 0.58, 2.2);
  const scaleBase = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.12, 0.85), steelMat);
  scaleBase.position.set(2.3, 0.14, 2.4);
  const scaleCol = new THREE.Mesh(new THREE.BoxGeometry(0.12, 1.15, 0.12), steelMat);
  scaleCol.position.set(2.65, 0.72, 2.4);
  const scaleDial = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.28, 0.16), new THREE.MeshStandardMaterial({ color: 0xf8fafc }));
  scaleDial.position.set(2.65, 1.28, 2.4);

  // Tied Cardboard Bales + Bottle Crates + Rusted Scrap Skip Bin
  for (let b = 0; b < 3; b++) {
    const bale = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.62, 0.72), cardboardMat);
    bale.position.set(4.4, 0.42 + b * 0.62, -0.4);
    bale.rotation.y = b * 0.14;
    group.add(bale);
  }
  const bottleCrate = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.45, 0.55), woodMat);
  bottleCrate.position.set(3.3, 1.28, 1.4);
  for (let g = 0; g < 4; g++) {
    const btl = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.05, 0.24, 7), bottleMat);
    btl.position.set(3.12 + (g % 2) * 0.2, 1.56, 1.28 + Math.floor(g / 2) * 0.22);
    group.add(btl);
  }

  // Two rusted stripped car hulls + Heavy Steel Scrap Skip Container
  [
    [-4.1, -2.0, 0.45],
    [3.8, -2.8, -0.75],
  ].forEach(([cx, cz, rot]) => {
    const hull = new THREE.Mesh(new THREE.BoxGeometry(1.85, 0.85, 3.9), rustMat);
    hull.position.set(cx, 0.52, cz);
    hull.rotation.y = rot;
    hull.rotation.z = 0.09;
    hull.castShadow = true;
    group.add(hull);
  });

  const skipBin = new THREE.Mesh(new THREE.BoxGeometry(2.8, 1.25, 1.8), steelMat);
  skipBin.position.set(-4.3, 0.68, 2.4);
  skipBin.castShadow = true;

  // Stacked Tire Pyramids + Scrap Metal Mound
  for (let i = 0; i < 8; i++) {
    const tx = -2.2 + (i % 4) * 1.45;
    const tz = -0.2 + Math.floor(i / 4) * 1.5;
    const tire = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.14, 8, 14), tireMat);
    tire.rotation.x = Math.PI / 2;
    tire.position.set(tx, 0.2, tz);
    group.add(tire);
  }
  const scrapPile = new THREE.Mesh(new THREE.DodecahedronGeometry(1.7, 0), steelMat);
  scrapPile.scale.set(1.4, 0.82, 1.15);
  scrapPile.position.set(0, 0.78, -3.7);
  scrapPile.castShadow = true;

  group.add(
    yardPad,
    dumpSign.group,
    boothFloor,
    boothBack,
    boothRoof,
    counter,
    scaleBase,
    scaleCol,
    scaleDial,
    bottleCrate,
    skipBin,
    scrapPile
  );
  return group;
}

// Dump Scavenger Collector NPC («Старьёвщик Палыч» — приём бутылок, металла, макулатуры)
export function createDumpScavengerNpc(): NpcRig {
  const group = new THREE.Group();
  const coatMat = new THREE.MeshStandardMaterial({ color: 0x3f4e39, roughness: 0.9 });
  const apronMat = new THREE.MeshStandardMaterial({ color: 0x785535, roughness: 0.88 });
  const pantsMat = new THREE.MeshStandardMaterial({ color: 0x292524, roughness: 0.9 });
  const skinMat = new THREE.MeshStandardMaterial({ color: 0xdfb99b, roughness: 0.76 });
  const beardMat = new THREE.MeshStandardMaterial({ color: 0x9ca3af, roughness: 0.94 });
  const capMat = new THREE.MeshStandardMaterial({ color: 0x44403c, roughness: 0.9 });
  const rimMat = new THREE.MeshStandardMaterial({ color: 0x18181b, metalness: 0.65 });

  const leftLeg = new THREE.Mesh(new THREE.CylinderGeometry(0.105, 0.095, 0.64, 8), pantsMat);
  leftLeg.position.set(-0.13, 0.32, 0);
  const bootL = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.12, 0.24), rimMat);
  bootL.position.set(0, -0.27, 0.04);
  leftLeg.add(bootL);
  const rightLeg = new THREE.Mesh(new THREE.CylinderGeometry(0.105, 0.095, 0.64, 8), pantsMat);
  rightLeg.position.set(0.13, 0.32, 0);
  const bootR = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.12, 0.24), rimMat);
  bootR.position.set(0, -0.27, 0.04);
  rightLeg.add(bootR);

  const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.27, 0.3, 0.78, 10), coatMat);
  torso.position.y = 1.02;
  torso.castShadow = true;
  const apron = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.68, 0.06), apronMat);
  apron.position.set(0, 0.92, 0.27);
  const apronPocket = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.16, 0.04), coatMat);
  apronPocket.position.set(0, 0.84, 0.31);

  const head = new THREE.Mesh(new THREE.SphereGeometry(0.2, 12, 10), skinMat);
  head.position.y = 1.56;
  const beard = new THREE.Mesh(new THREE.SphereGeometry(0.16, 8, 8), beardMat);
  beard.scale.set(1, 0.72, 0.68);
  beard.position.set(0, 1.46, 0.09);
  [-0.065, 0.065].forEach((gx) => {
    const lensRim = new THREE.Mesh(new THREE.TorusGeometry(0.036, 0.006, 6, 12), rimMat);
    lensRim.position.set(gx, 1.58, 0.195);
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.018, 6, 6), rimMat);
    eye.position.set(gx, 1.58, 0.18);
    group.add(lensRim, eye);
  });
  const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.21, 0.11, 12), capMat);
  cap.position.y = 1.72;
  const visor = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.03, 0.16), capMat);
  visor.position.set(0, 1.68, 0.16);

  const leftArm = new THREE.Group();
  leftArm.position.set(-0.33, 1.28, 0);
  const lA = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.07, 0.5, 8), coatMat);
  lA.position.y = -0.23;
  const lH = new THREE.Mesh(new THREE.SphereGeometry(0.065, 8, 8), apronMat);
  lH.position.y = -0.5;
  leftArm.add(lA, lH);

  const rightArm = new THREE.Group();
  rightArm.position.set(0.33, 1.28, 0);
  const rA = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.07, 0.5, 8), coatMat);
  rA.position.y = -0.23;
  const rH = new THREE.Mesh(new THREE.SphereGeometry(0.065, 8, 8), apronMat);
  rH.position.y = -0.5;
  const hook = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.72, 6), rimMat);
  hook.rotation.x = Math.PI / 2.4;
  hook.position.set(0, -0.49, 0.26);
  rightArm.add(rA, rH, hook);

  group.add(leftLeg, rightLeg, torso, apron, apronPocket, head, beard, cap, visor, leftArm, rightArm);
  return { group, leftArm, rightArm, leftLeg, rightLeg };
}

// Scavengeable Resource Pile (Бутылки / Металлолом / Макулатура — free to place cleanly)
export function createScavengePileMesh(kind: 'bottles' | 'scrap' | 'paper'): THREE.Group {
  const group = new THREE.Group();
  if (kind === 'bottles') {
    const gMat = new THREE.MeshStandardMaterial({ color: 0x16a34a, roughness: 0.22, transparent: true, opacity: 0.88 });
    const aMat = new THREE.MeshStandardMaterial({ color: 0xb45309, roughness: 0.26, transparent: true, opacity: 0.88 });
    [
      [-0.14, 0.14, -0.06, 0],
      [0.08, 0.14, 0.09, 0.3],
      [0.2, 0.06, -0.14, Math.PI / 2],
      [-0.04, 0.06, 0.2, Math.PI / 2],
    ].forEach(([bx, by, bz, rot], idx) => {
      const bottle = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.048, 0.26, 8), idx % 2 === 0 ? gMat : aMat);
      bottle.position.set(bx, by, bz);
      if (rot !== 0) {
        bottle.rotation.z = rot;
        bottle.rotation.y = idx * 0.9;
      }
      bottle.castShadow = true;
      group.add(bottle);
    });
  } else if (kind === 'scrap') {
    const rustMat = new THREE.MeshStandardMaterial({ color: 0x7c2d12, roughness: 0.76, metalness: 0.55 });
    const ironMat = new THREE.MeshStandardMaterial({ color: 0x52525b, roughness: 0.5, metalness: 0.8 });
    const sheet = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.06, 0.42), rustMat);
    sheet.position.set(0, 0.05, 0);
    sheet.rotation.z = 0.08;
    const gear = new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.045, 6, 12), ironMat);
    gear.rotation.x = Math.PI / 2 - 0.22;
    gear.position.set(0.08, 0.14, 0.04);
    const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 0.56, 6), ironMat);
    bar.rotation.z = Math.PI / 2;
    bar.rotation.y = 0.65;
    bar.position.set(-0.06, 0.11, -0.04);
    group.add(sheet, gear, bar);
  } else {
    const paperMat = new THREE.MeshStandardMaterial({ color: 0xd6cfc2, roughness: 0.94 });
    const boxMat = new THREE.MeshStandardMaterial({ color: 0xa17c52, roughness: 0.92 });
    const twineMat = new THREE.MeshStandardMaterial({ color: 0x78350f, roughness: 0.95 });
    const stack1 = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.24, 0.36), boxMat);
    stack1.position.set(0, 0.12, 0);
    stack1.castShadow = true;
    const stack2 = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.16, 0.3), paperMat);
    stack2.position.set(0.02, 0.32, -0.02);
    stack2.rotation.y = 0.18;
    const strap = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.26, 0.04), twineMat);
    strap.position.set(0, 0.14, 0);
    group.add(stack1, stack2, strap);
  }
  mergeStaticGroup(group, { freeze: false });
  return group;
}

// Pine / Spruce Tree for Deep Western Forest Biome
export function createPineTree(scale = 1): THREE.Group {
  const group = new THREE.Group();
  const trunkMat = new THREE.MeshStandardMaterial({ color: 0x452b18, roughness: 0.95 });
  const needleDark = new THREE.MeshStandardMaterial({ color: 0x14532d, roughness: 0.88 });
  const needleTop = new THREE.MeshStandardMaterial({ color: 0x166534, roughness: 0.85 });

  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.32, 4.2, 8), trunkMat);
  trunk.position.y = 2.1;
  trunk.castShadow = true;
  group.add(trunk);

  const tiers: [number, number, number][] = [
    [2.1, 2.3, 2.6],
    [1.7, 2.1, 4.0],
    [1.3, 1.9, 5.2],
    [0.85, 1.6, 6.2],
  ];
  tiers.forEach(([r, h, y], idx) => {
    const cone = new THREE.Mesh(new THREE.ConeGeometry(r, h, 9), idx % 2 === 0 ? needleDark : needleTop);
    cone.position.y = y;
    cone.castShadow = true;
    group.add(cone);
  });

  group.scale.setScalar(scale);
  return group;
}

// Golden BMW M5 E60 parked by the Noggano Concert Arena
export function createGoldBmwM5E60(): {
  group: THREE.Group;
  bodyGroup: THREE.Group;
  headlightL: THREE.SpotLight;
  headlightR: THREE.SpotLight;
  wheels: THREE.Group[];
  steerPivots: THREE.Group[];
} {
  const group = new THREE.Group();
  const bodyGroup = new THREE.Group();

  const goldPaint = new THREE.MeshStandardMaterial({
    color: 0xeab308,
    roughness: 0.18,
    metalness: 0.88,
  });
  const darkTrim = new THREE.MeshStandardMaterial({ color: 0x111827, roughness: 0.72 });
  const chromeMat = new THREE.MeshStandardMaterial({ color: 0xf4f4f5, roughness: 0.15, metalness: 0.95 });
  const glassMat = makeRealisticGlassMat(0x93c5fd, 0.42);
  const leatherMat = new THREE.MeshStandardMaterial({ color: 0x1c1917, roughness: 0.85 });
  const tireMat = new THREE.MeshStandardMaterial({ color: 0x111113, roughness: 0.9 });
  const rimMat = new THREE.MeshStandardMaterial({ color: 0xe5e7eb, roughness: 0.22, metalness: 0.92 });
  const angelMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, emissive: 0xbae6fd, emissiveIntensity: 1.6 });
  const tailMat = new THREE.MeshStandardMaterial({ color: 0xef4444, emissive: 0xdc2626, emissiveIntensity: 1.2 });

  const chassis = new THREE.Mesh(new THREE.BoxGeometry(1.88, 0.56, 4.46), goldPaint);
  chassis.position.set(0, 0.56, 0);
  chassis.castShadow = true;

  const hood = new THREE.Mesh(new THREE.BoxGeometry(1.82, 0.14, 1.46), goldPaint);
  hood.position.set(0, 0.88, 1.44);
  hood.rotation.x = 0.06;
  hood.castShadow = true;

  const trunk = new THREE.Mesh(new THREE.BoxGeometry(1.82, 0.14, 0.82), goldPaint);
  trunk.position.set(0, 0.88, -1.78);
  const lipSpoiler = new THREE.Mesh(new THREE.BoxGeometry(1.66, 0.07, 0.14), darkTrim);
  lipSpoiler.position.set(0, 0.97, -2.14);

  const roof = new THREE.Mesh(new THREE.BoxGeometry(1.56, 0.08, 1.72), goldPaint);
  roof.position.set(0, 1.38, -0.18);
  roof.castShadow = true;

  const cabin = new THREE.Mesh(new THREE.BoxGeometry(1.56, 0.44, 1.68), glassMat);
  cabin.position.set(0, 1.12, -0.18);
  const interior = new THREE.Mesh(new THREE.BoxGeometry(1.42, 0.36, 1.48), leatherMat);
  interior.position.set(0, 0.98, -0.18);

  // BMW Signature Dual Kidney Grille + Front M-Sport Bumper + Quad Exhaust
  [-0.2, 0.2].forEach((kx) => {
    const kFrame = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.22, 0.06), chromeMat);
    kFrame.position.set(kx, 0.68, 2.24);
    const kCore = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.17, 0.07), darkTrim);
    kCore.position.set(kx, 0.68, 2.25);
    bodyGroup.add(kFrame, kCore);
  });

  [-0.68, 0.68].forEach((lx) => {
    const hl = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.14, 0.08), angelMat);
    hl.position.set(lx, 0.72, 2.22);
    const tl = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.14, 0.08), tailMat);
    tl.position.set(lx, 0.75, -2.23);
    const pipe1 = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.042, 0.16, 10), chromeMat);
    pipe1.rotation.x = Math.PI / 2;
    pipe1.position.set(lx - 0.06, 0.3, -2.26);
    const pipe2 = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.042, 0.16, 10), chromeMat);
    pipe2.rotation.x = Math.PI / 2;
    pipe2.position.set(lx + 0.06, 0.3, -2.26);
    bodyGroup.add(hl, tl, pipe1, pipe2);
  });

  const frontBumper = new THREE.Mesh(new THREE.BoxGeometry(1.92, 0.22, 0.14), goldPaint);
  frontBumper.position.set(0, 0.42, 2.24);
  const rearDiffuser = new THREE.Mesh(new THREE.BoxGeometry(1.88, 0.2, 0.12), darkTrim);
  rearDiffuser.position.set(0, 0.38, -2.22);

  bodyGroup.add(chassis, hood, trunk, lipSpoiler, roof, cabin, interior, frontBumper, rearDiffuser);

  const wheels: THREE.Group[] = [];
  const steerPivots: THREE.Group[] = [];
  [
    [-0.92, 0.33, 1.44, true],
    [0.92, 0.33, 1.44, true],
    [-0.92, 0.33, -1.44, false],
    [0.92, 0.33, -1.44, false],
  ].forEach(([wx, wy, wz, isFront]) => {
    const wg = new THREE.Group();
    const tire = new THREE.Mesh(new THREE.CylinderGeometry(0.33, 0.33, 0.24, 18), tireMat);
    tire.rotation.z = Math.PI / 2;
    tire.castShadow = true;
    const rim = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.25, 14), rimMat);
    rim.rotation.z = Math.PI / 2;
    wg.add(tire, rim);
    wheels.push(wg);

    if (isFront) {
      const pivot = new THREE.Group();
      pivot.position.set(wx as number, wy as number, wz as number);
      pivot.add(wg);
      steerPivots.push(pivot);
      group.add(pivot);
    } else {
      wg.position.set(wx as number, wy as number, wz as number);
      group.add(wg);
    }
  });

  const headlightL = new THREE.SpotLight(0xe0f2fe, 0, 32, Math.PI / 5, 0.4, 1.2);
  headlightL.position.set(-0.68, 0.72, 2.22);
  const hlTgtL = new THREE.Object3D();
  hlTgtL.position.set(-0.68, 0.1, 14);
  group.add(hlTgtL);
  headlightL.target = hlTgtL;

  const headlightR = new THREE.SpotLight(0xe0f2fe, 0, 32, Math.PI / 5, 0.4, 1.2);
  headlightR.position.set(0.68, 0.72, 2.22);
  const hlTgtR = new THREE.Object3D();
  hlTgtR.position.set(0.68, 0.1, 14);
  group.add(hlTgtR);
  headlightR.target = hlTgtR;

  group.add(bodyGroup, headlightL, headlightR);
  return { group, bodyGroup, headlightL, headlightR, wheels, steerPivots };
}

// Patrolling Village Ambulance («Скорая помощь 103» — detailed chassis, livery, beacons, rear doors & hub wheels)
export function createAmbulanceModel(textures: ProceduralTextures): {
  group: THREE.Group;
  wheels: THREE.Mesh[];
  beaconBlue: THREE.Mesh;
  beaconRed: THREE.Mesh;
  headlightL: THREE.SpotLight;
  headlightR: THREE.SpotLight;
} {
  const group = new THREE.Group();
  const whiteMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.34, metalness: 0.08 });
  const redStripeMat = new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.42 });
  const yellowAccentMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.38 });
  const liveryMat = new THREE.MeshStandardMaterial({ map: textures.ambulanceLivery, roughness: 0.42 });
  const blackMat = new THREE.MeshStandardMaterial({ color: 0x18181b, roughness: 0.85 });
  const chromeMat = new THREE.MeshStandardMaterial({ color: 0xd4d4d8, metalness: 0.84, roughness: 0.25 });
  const glassMat = makeRealisticGlassMat(0x93c5fd, 0.42);
  const headGlow = new THREE.MeshStandardMaterial({ color: 0xfffbeb, emissive: 0xfef08a, emissiveIntensity: 1.1 });
  const tailGlow = new THREE.MeshStandardMaterial({ color: 0xdc2626, emissive: 0xef4444, emissiveIntensity: 0.85 });

  // Van rear medical box + side livery panels + roof AC pod
  const medicalBox = new THREE.Mesh(new THREE.BoxGeometry(2.06, 1.76, 3.24), whiteMat);
  medicalBox.position.set(0, 1.34, -0.75);
  medicalBox.castShadow = true;

  [-1.045, 1.045].forEach((sx) => {
    const panel = new THREE.Mesh(new THREE.PlaneGeometry(3.04, 1.56), liveryMat);
    panel.position.set(sx, 1.34, -0.75);
    panel.rotation.y = sx > 0 ? Math.PI / 2 : -Math.PI / 2;
    group.add(panel);
  });

  // Rear doors with frosted windows, red cross & chevron bumper (clean z-offsets, zero z-fighting)
  const rearDoorSeam = new THREE.Mesh(new THREE.BoxGeometry(0.03, 1.58, 0.03), blackMat);
  rearDoorSeam.position.set(0, 1.32, -2.382);
  [-0.5, 0.5].forEach((rx) => {
    const rWin = new THREE.Mesh(new THREE.PlaneGeometry(0.68, 0.52), glassMat);
    rWin.position.set(rx, 1.72, -2.392);
    rWin.rotation.y = Math.PI;
    const tLight = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.34, 0.06), tailGlow);
    tLight.position.set(rx * 1.65, 0.78, -2.385);
    group.add(rWin, tLight);
  });
  const rearCrossV = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.52, 0.03), redStripeMat);
  rearCrossV.position.set(0, 1.16, -2.398);
  const rearCrossH = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.16, 0.03), redStripeMat);
  rearCrossH.position.set(0, 1.16, -2.404);
  const rearStripe = new THREE.Mesh(new THREE.BoxGeometry(2.08, 0.18, 0.03), yellowAccentMat);
  rearStripe.position.set(0, 0.72, -2.384);
  const rearBumper = new THREE.Mesh(new THREE.BoxGeometry(2.08, 0.22, 0.18), blackMat);
  rearBumper.position.set(0, 0.36, -2.42);
  group.add(rearDoorSeam, rearCrossV, rearCrossH, rearStripe, rearBumper);

  // Roof medical ventilation / AC pod
  const roofAc = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.22, 1.35), whiteMat);
  roofAc.position.set(0, 2.31, -0.75);
  const roofAcGrille = new THREE.Mesh(new THREE.BoxGeometry(1.02, 0.08, 1.15), blackMat);
  roofAcGrille.position.set(0, 2.39, -0.75);
  const roofCross = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.04, 0.24), redStripeMat);
  roofCross.position.set(0, 2.24, -1.78);
  const roofCrossB = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.04, 0.95), redStripeMat);
  roofCrossB.position.set(0, 2.255, -1.78);
  group.add(roofAc, roofAcGrille, roofCross, roofCrossB);

  // Cab Nose, Doors, Side Windows & Mirrors
  const cab = new THREE.Mesh(new THREE.BoxGeometry(1.98, 1.34, 1.56), whiteMat);
  cab.position.set(0, 1.13, 1.55);
  cab.castShadow = true;
  const cabHood = new THREE.Mesh(new THREE.BoxGeometry(1.92, 0.66, 0.74), whiteMat);
  cabHood.position.set(0, 0.79, 2.38);
  const cabStripe = new THREE.Mesh(new THREE.BoxGeometry(2.01, 0.2, 1.58), redStripeMat);
  cabStripe.position.set(0, 0.88, 1.55);
  const hoodStripe = new THREE.Mesh(new THREE.BoxGeometry(1.94, 0.18, 0.75), redStripeMat);
  hoodStripe.position.set(0, 0.98, 2.38);
  const windshield = new THREE.Mesh(new THREE.BoxGeometry(1.76, 0.58, 0.08), glassMat);
  windshield.position.set(0, 1.46, 2.28);
  windshield.rotation.x = -0.22;

  [-1.0, 1.0].forEach((cx) => {
    const cabWin = new THREE.Mesh(new THREE.PlaneGeometry(0.84, 0.54), glassMat);
    cabWin.position.set(cx, 1.45, 1.62);
    cabWin.rotation.y = cx > 0 ? Math.PI / 2 : -Math.PI / 2;
    const mirrorArm = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.05, 0.05), blackMat);
    mirrorArm.position.set(cx * 1.1, 1.35, 2.02);
    const mirrorHead = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.24, 0.12), blackMat);
    mirrorHead.position.set(cx * 1.2, 1.36, 2.02);
    const handle = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.06, 0.16), blackMat);
    handle.position.set(cx * 1.01, 1.0, 1.28);
    group.add(cabWin, mirrorArm, mirrorHead, handle);
  });

  const frontBumper = new THREE.Mesh(new THREE.BoxGeometry(2.04, 0.24, 0.22), blackMat);
  frontBumper.position.set(0, 0.36, 2.76);
  const radiatorGrille = new THREE.Mesh(new THREE.BoxGeometry(1.12, 0.34, 0.04), blackMat);
  radiatorGrille.position.set(0, 0.68, 2.742);
  const frontCrossV = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.32, 0.03), redStripeMat);
  frontCrossV.position.set(0, 0.96, 2.762);
  const frontRedCross = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.12, 0.03), redStripeMat);
  frontRedCross.position.set(0, 0.96, 2.768);
  group.add(cabStripe, hoodStripe, radiatorGrille, frontCrossV);

  [-0.72, 0.72].forEach((lx) => {
    const hl = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.18, 0.06), headGlow);
    hl.position.set(lx, 0.72, 2.74);
    group.add(hl);
  });

  // Lightbar Pod + Dual Rotating Red/Blue Beacons
  const lightBarBase = new THREE.Mesh(new THREE.BoxGeometry(1.36, 0.08, 0.3), blackMat);
  lightBarBase.position.set(0, 2.18, 1.55);
  const beaconBlue = new THREE.Mesh(
    new THREE.BoxGeometry(0.46, 0.16, 0.26),
    new THREE.MeshStandardMaterial({ color: 0x3b82f6, emissive: 0x2563eb, emissiveIntensity: 1.5 })
  );
  beaconBlue.position.set(-0.42, 2.28, 1.55);
  const beaconRed = new THREE.Mesh(
    new THREE.BoxGeometry(0.46, 0.16, 0.26),
    new THREE.MeshStandardMaterial({ color: 0xef4444, emissive: 0xdc2626, emissiveIntensity: 1.5 })
  );
  beaconRed.position.set(0.42, 2.28, 1.55);
  group.add(lightBarBase);

  const wheels: THREE.Mesh[] = [];
  const tireMat = new THREE.MeshStandardMaterial({ map: textures.tireTread, color: 0x18181b, roughness: 0.88 });
  [
    [-0.99, 0.37, 1.75],
    [0.99, 0.37, 1.75],
    [-0.99, 0.37, -1.5],
    [0.99, 0.37, -1.5],
  ].forEach(([wx, wy, wz]) => {
    const w = new THREE.Mesh(new THREE.CylinderGeometry(0.37, 0.37, 0.26, 16), tireMat);
    w.rotation.z = Math.PI / 2;
    w.position.set(wx, wy, wz);
    w.castShadow = true;
    const rim = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.28, 12), chromeMat);
    w.add(rim);
    wheels.push(w);
    group.add(w);
  });

  const headlightL = new THREE.SpotLight(0xfffbeb, 0, 28, Math.PI / 5, 0.45, 1.3);
  headlightL.position.set(-0.72, 0.72, 2.75);
  const tgtL = new THREE.Object3D();
  tgtL.position.set(-0.72, 0.1, 13);
  group.add(tgtL);
  headlightL.target = tgtL;

  const headlightR = new THREE.SpotLight(0xfffbeb, 0, 28, Math.PI / 5, 0.45, 1.3);
  headlightR.position.set(0.72, 0.72, 2.75);
  const tgtR = new THREE.Object3D();
  tgtR.position.set(0.72, 0.1, 13);
  group.add(tgtR);
  headlightR.target = tgtR;

  group.add(
    medicalBox,
    cab,
    cabHood,
    windshield,
    frontBumper,
    frontRedCross,
    beaconBlue,
    beaconRed,
    headlightL,
    headlightR
  );
  return { group, wheels, beaconBlue, beaconRed, headlightL, headlightR };
}

// Separate Repair Garage of Uncle Vasya («Гараж Дяди Васи · Ремкомплекты»)
export function createVasyaRepairGarage(textures: ProceduralTextures): {
  group: THREE.Group;
  npcRig: NpcRig;
} {
  const group = new THREE.Group();
  const brickMat = new THREE.MeshStandardMaterial({ map: textures.brickWall, roughness: 0.9 });
  const roofMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.55, metalness: 0.55 });
  const concreteMat = new THREE.MeshStandardMaterial({
    color: 0x57534e,
    roughness: 0.94,
    polygonOffset: true,
    polygonOffsetFactor: -1,
    polygonOffsetUnits: -1,
  });
  const steelMat = new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.45, metalness: 0.5 });

  const pad = new THREE.Mesh(new THREE.BoxGeometry(8.8, 0.14, 7.6), concreteMat);
  pad.position.set(0, 0.07, 0);
  pad.receiveShadow = true;

  const backWall = new THREE.Mesh(new THREE.BoxGeometry(7.8, 3.6, 0.28), brickMat);
  backWall.position.set(0, 1.87, -2.9);
  backWall.castShadow = true;
  const wallL = new THREE.Mesh(new THREE.BoxGeometry(0.28, 3.6, 6.0), brickMat);
  wallL.position.set(-3.76, 1.87, 0);
  const wallR = new THREE.Mesh(new THREE.BoxGeometry(0.28, 3.6, 6.0), brickMat);
  wallR.position.set(3.76, 1.87, 0);
  const frontHeader = new THREE.Mesh(new THREE.BoxGeometry(7.8, 0.85, 0.28), brickMat);
  frontHeader.position.set(0, 3.25, 2.86);

  const roof = new THREE.Mesh(new THREE.BoxGeometry(8.4, 0.22, 6.8), roofMat);
  roof.position.set(0, 3.78, 0);
  roof.castShadow = true;

  // Hydraulic yellow two-post car lift inside + red tool cabinet
  [-1.35, 1.35].forEach((lx) => {
    const post = new THREE.Mesh(new THREE.BoxGeometry(0.22, 2.7, 0.24), steelMat);
    post.position.set(lx, 1.42, -0.2);
    group.add(post);
  });
  const toolCabinet = new THREE.Mesh(
    new THREE.BoxGeometry(1.4, 1.1, 0.65),
    new THREE.MeshStandardMaterial({ color: 0xb91c1c, roughness: 0.5 })
  );
  toolCabinet.position.set(-2.6, 0.62, -2.2);

  const signFramed = makeFramedSign(
    6.2,
    1.55,
    0.18,
    new THREE.MeshStandardMaterial({ map: textures.vasyaGarageSign, roughness: 0.4 }),
    0x1e293b
  );
  signFramed.group.position.set(0, 4.45, 3.02);

  const npcRig = createNpcCharacter('vasya');
  npcRig.group.position.set(-2.6, 0.14, 3.45);

  group.add(pad, backWall, wallL, wallR, frontHeader, roof, toolCabinet, signFramed.group, npcRig.group);
  return { group, npcRig };
}

// Upgraded Gas Station («АЗС Нефть-Сельпо») with Fuel Hoses/Nozzles, Soffit LEDs, Iced Cooler & Cashier NPC
export function createAzsGasStation(textures: ProceduralTextures): {
  group: THREE.Group;
  cashierRig: NpcRig;
} {
  const group = new THREE.Group();
  const concreteMat = new THREE.MeshStandardMaterial({
    color: 0x44403c,
    roughness: 0.92,
    polygonOffset: true,
    polygonOffsetFactor: -1,
    polygonOffsetUnits: -1,
  });
  const redMat = new THREE.MeshStandardMaterial({ color: 0xb91c1c, roughness: 0.4 });
  const yellowMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.45 });
  const steelMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.35, metalness: 0.7 });
  const darkMat = new THREE.MeshStandardMaterial({ color: 0x18181b, roughness: 0.85 });
  const oilMat = new THREE.MeshStandardMaterial({ color: 0x0284c7, roughness: 0.35 });
  const soffitLedMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    emissive: 0xfef9c3,
    emissiveIntensity: 0.9,
    roughness: 0.2,
  });

  const islandPad = new THREE.Mesh(new THREE.BoxGeometry(11.6, 0.14, 8.4), concreteMat);
  islandPad.position.set(0, 0.07, 0);
  islandPad.receiveShadow = true;

  // Illuminated Price Totem beside M-4 Entrance
  const totemPost = new THREE.Mesh(new THREE.BoxGeometry(1.5, 4.4, 0.45), darkMat);
  totemPost.position.set(-5.1, 2.2, 2.9);
  totemPost.castShadow = true;
  const totemFace = new THREE.Mesh(
    new THREE.PlaneGeometry(1.36, 2.9),
    new THREE.MeshStandardMaterial({
      map: textures.azsPriceTotem,
      emissive: 0x14532d,
      emissiveMap: textures.azsPriceTotem,
      emissiveIntensity: 0.35,
      roughness: 0.3,
    })
  );
  totemFace.position.set(-5.1, 2.4, 3.14);

  // Canopy roof & pillars with safety warning collars & recessed LED soffits
  [-3.8, 3.8].forEach((px) => {
    const col = new THREE.Mesh(new THREE.BoxGeometry(0.45, 4.1, 0.45), steelMat);
    col.position.set(px, 2.12, 0.2);
    col.castShadow = true;
    const baseCollar = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.75, 0.5), yellowMat);
    baseCollar.position.set(px, 0.5, 0.2);
    const bollardL = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.85, 8), yellowMat);
    bollardL.position.set(px - 0.55, 0.48, 0.2);
    const bollardR = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.85, 8), yellowMat);
    bollardR.position.set(px + 0.55, 0.48, 0.2);
    group.add(col, baseCollar, bollardL, bollardR);
  });
  const canopy = new THREE.Mesh(new THREE.BoxGeometry(10.8, 0.65, 5.4), redMat);
  canopy.position.set(0, 4.35, 0.2);
  canopy.castShadow = true;
  const canopyTrim = new THREE.Mesh(new THREE.BoxGeometry(10.9, 0.18, 5.5), yellowMat);
  canopyTrim.position.set(0, 4.08, 0.2);
  [-2.6, 0, 2.6].forEach((lx) => {
    const soffitLamp = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.04, 1.1), soffitLedMat);
    soffitLamp.position.set(lx, 3.98, 0.2);
    group.add(soffitLamp);
  });

  const signFramed = makeFramedSign(
    6.8,
    1.5,
    0.16,
    new THREE.MeshStandardMaterial({ map: textures.azsSign, roughness: 0.35 }),
    0x7f1d1d
  );
  signFramed.group.position.set(0, 4.42, 2.98);

  // Two fuel pump dispensers with curved hoses, chrome nozzles & trash/squeegee buckets
  const pumpCurb = new THREE.Mesh(new THREE.BoxGeometry(6.4, 0.2, 1.15), concreteMat);
  pumpCurb.position.set(0, 0.2, 0.2);
  [-1.9, 1.9].forEach((fx) => {
    const pump = new THREE.Mesh(new THREE.BoxGeometry(0.85, 1.75, 0.55), steelMat);
    pump.position.set(fx, 1.15, 0.2);
    const pumpTop = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.32, 0.58), redMat);
    pumpTop.position.set(fx, 2.08, 0.2);
    const screen = new THREE.Mesh(
      new THREE.PlaneGeometry(0.54, 0.3),
      new THREE.MeshStandardMaterial({ color: 0x052e16, emissive: 0x22c55e, emissiveIntensity: 0.85 })
    );
    screen.position.set(fx, 1.5, 0.49);
    const hoseCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(fx + 0.46, 1.72, 0.22),
      new THREE.Vector3(fx + 0.68, 1.38, 0.26),
      new THREE.Vector3(fx + 0.58, 0.92, 0.28),
      new THREE.Vector3(fx + 0.46, 1.15, 0.24),
    ]);
    const hose = new THREE.Mesh(new THREE.TubeGeometry(hoseCurve, 10, 0.028, 6, false), darkMat);
    const nozzle = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.18, 0.16), oilMat);
    nozzle.position.set(fx + 0.46, 1.24, 0.24);
    const washBucket = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.15, 0.36, 8), darkMat);
    washBucket.position.set(fx - 0.72, 0.38, 0.42);
    group.add(pump, pumpTop, screen, hose, nozzle, washBucket);
  });

  // Tire Air Stand + Oil & Washer Fluid Rack + Drinks Ice Cooler Chest
  const airStand = new THREE.Mesh(new THREE.BoxGeometry(0.45, 1.45, 0.4), yellowMat);
  airStand.position.set(-4.6, 0.8, -1.6);
  const rackStand = new THREE.Mesh(new THREE.BoxGeometry(1.35, 1.3, 0.52), darkMat);
  rackStand.position.set(-2.9, 0.72, -2.5);
  for (let b = 0; b < 3; b++) {
    const jug = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.32, 0.18), b === 1 ? yellowMat : oilMat);
    jug.position.set(-3.28 + b * 0.38, 1.52, -2.5);
    group.add(jug);
  }
  const iceCooler = new THREE.Mesh(new THREE.BoxGeometry(1.05, 0.88, 0.65), oilMat);
  iceCooler.position.set(2.95, 0.56, -2.1);
  const coolerLid = new THREE.Mesh(new THREE.BoxGeometry(1.08, 0.1, 0.68), steelMat);
  coolerLid.position.set(2.95, 1.03, -2.1);

  // Enlarged Cashier Booth with Service Window, Counter, Register & Cashier NPC inside
  const boothBack = new THREE.Mesh(new THREE.BoxGeometry(4.0, 2.7, 0.22), steelMat);
  boothBack.position.set(0.3, 1.49, -3.55);
  boothBack.castShadow = true;
  const boothWallL = new THREE.Mesh(new THREE.BoxGeometry(0.22, 2.7, 2.6), steelMat);
  boothWallL.position.set(-1.6, 1.49, -2.35);
  const boothWallR = new THREE.Mesh(new THREE.BoxGeometry(0.22, 2.7, 2.6), steelMat);
  boothWallR.position.set(2.2, 1.49, -2.35);
  const boothFrontWallLow = new THREE.Mesh(new THREE.BoxGeometry(4.0, 1.15, 0.22), steelMat);
  boothFrontWallLow.position.set(0.3, 0.72, -1.12);
  const boothRoof = new THREE.Mesh(new THREE.BoxGeometry(4.3, 0.2, 2.9), redMat);
  boothRoof.position.set(0.3, 2.92, -2.35);
  const boothWindow = new THREE.Mesh(
    new THREE.BoxGeometry(3.45, 1.35, 0.06),
    makeRealisticGlassMat(0xbae6fd, 0.42)
  );
  boothWindow.position.set(0.3, 2.02, -1.12);
  const counterLedge = new THREE.Mesh(new THREE.BoxGeometry(3.5, 0.08, 0.42), darkMat);
  counterLedge.position.set(0.3, 1.3, -1.06);
  const registerBox = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.28, 0.35), darkMat);
  registerBox.position.set(1.0, 1.44, -1.15);

  const cashierRig = createNpcCharacter('vasya');
  cashierRig.group.position.set(0.3, 0.14, -2.25);

  for (let c = 0; c < 3; c++) {
    const can = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.44, 0.38), redMat);
    can.position.set(3.2 + c * 0.42, 0.36, -1.2);
    group.add(can);
  }

  group.add(
    islandPad,
    totemPost,
    totemFace,
    canopy,
    canopyTrim,
    signFramed.group,
    pumpCurb,
    airStand,
    rackStand,
    iceCooler,
    coolerLid,
    boothBack,
    boothWallL,
    boothWallR,
    boothFrontWallLow,
    boothRoof,
    boothWindow,
    counterLedge,
    registerBox,
    cashierRig.group
  );
  return { group, cashierRig };
}

// Village Concert Arena + Stage + Spectator Benches + Noggano NPC ("Застрахуй братуху")
export function createVillageArenaNoggano(textures: ProceduralTextures): {
  group: THREE.Group;
  spotlights: THREE.SpotLight[];
  nogganoRig: NpcRig;
} {
  const group = new THREE.Group();
  const stageWood = new THREE.MeshStandardMaterial({ map: textures.woodPlank, color: 0x3f3327, roughness: 0.85 });
  const benchWood = new THREE.MeshStandardMaterial({ map: textures.woodPlank, color: 0x7c5c3b, roughness: 0.88 });
  const trussMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.35, metalness: 0.8 });
  const speakerMat = new THREE.MeshStandardMaterial({ color: 0x111827, roughness: 0.78 });
  const barrierMat = new THREE.MeshStandardMaterial({ color: 0x71717a, roughness: 0.4, metalness: 0.75 });

  // Flush asphalt arena plaza matching village road height (polygonOffset prevents overlap flicker)
  const plaza = new THREE.Mesh(
    new THREE.BoxGeometry(18, 0.036, 16),
    new THREE.MeshStandardMaterial({
      color: 0x2b2b30,
      roughness: 0.88,
      polygonOffset: true,
      polygonOffsetFactor: -2,
      polygonOffsetUnits: -2,
    })
  );
  plaza.position.set(0, 0.018, 0);
  plaza.receiveShadow = true;

  // Stage deck + front monitor wedges
  const stage = new THREE.Mesh(new THREE.BoxGeometry(10.8, 0.95, 6.2), stageWood);
  stage.position.set(0, 0.48, -4.0);
  stage.castShadow = true;
  stage.receiveShadow = true;
  [-2.2, 0, 2.2].forEach((mx) => {
    const mon = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.28, 0.42), speakerMat);
    mon.position.set(mx, 1.06, -1.15);
    mon.rotation.x = 0.35;
    group.add(mon);
  });

  // Truss towers & top arch + spotlight lamp cans
  [-5.1, 5.1].forEach((tx) => {
    const pillarFront = new THREE.Mesh(new THREE.BoxGeometry(0.35, 5.2, 0.35), trussMat);
    pillarFront.position.set(tx, 3.0, -1.1);
    const pillarBack = new THREE.Mesh(new THREE.BoxGeometry(0.35, 5.2, 0.35), trussMat);
    pillarBack.position.set(tx, 3.0, -6.8);
    const spk = new THREE.Mesh(new THREE.BoxGeometry(1.3, 2.2, 1.1), speakerMat);
    spk.position.set(tx + (tx < 0 ? 0.9 : -0.9), 2.05, -1.6);
    group.add(pillarFront, pillarBack, spk);
  });
  const topBar = new THREE.Mesh(new THREE.BoxGeometry(10.6, 0.38, 0.4), trussMat);
  topBar.position.set(0, 5.5, -1.1);
  const stageRoof = new THREE.Mesh(
    new THREE.BoxGeometry(11.2, 0.16, 6.4),
    new THREE.MeshStandardMaterial({ color: 0x1e1b4b, roughness: 0.65 })
  );
  stageRoof.position.set(0, 5.65, -4.0);

  const arenaBanner = makeFramedSign(
    7.6,
    2.4,
    0.16,
    new THREE.MeshStandardMaterial({ map: textures.arenaSign, roughness: 0.35 }),
    0x3b0764
  );
  arenaBanner.group.position.set(0, 4.15, -6.85);

  // Crowd barriers
  [-2.8, 0, 2.8].forEach((bx) => {
    const bar = new THREE.Mesh(new THREE.BoxGeometry(2.5, 0.95, 0.12), barrierMat);
    bar.position.set(bx, 0.5, 0.4);
    group.add(bar);
  });

  // Wooden Spectator Benches in front of Concert Stage (Лавочки для зрителей)
  [
    [-3.1, 2.2],
    [3.1, 2.2],
    [-3.1, 4.6],
    [3.1, 4.6],
  ].forEach(([bx, bz]) => {
    const plank = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.1, 0.58), benchWood);
    plank.position.set(bx, 0.48, bz);
    plank.castShadow = true;
    plank.receiveShadow = true;
    const backRest = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.4, 0.08), benchWood);
    backRest.position.set(bx, 0.82, bz + 0.25);
    backRest.rotation.x = 0.14;
    [-1.4, 1.4].forEach((lx) => {
      const leg = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.48, 0.48), speakerMat);
      leg.position.set(bx + lx, 0.24, bz);
      group.add(leg);
    });
    group.add(plank, backRest);
  });

  // Stage colored spotlights & visible lamp cans
  const spotlights: THREE.SpotLight[] = [];
  [
    [-3.0, 0xfacc15],
    [0, 0xd946ef],
    [3.0, 0x38bdf8],
  ].forEach(([sx, col]) => {
    const can = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.18, 0.32, 10), speakerMat);
    can.position.set(sx as number, 5.26, -1.2);
    can.rotation.x = 0.55;
    const sl = new THREE.SpotLight(col as number, 16, 22, Math.PI / 4, 0.5, 1.2);
    sl.position.set(sx as number, 5.3, -1.2);
    const tgt = new THREE.Object3D();
    tgt.position.set((sx as number) * 0.4, 0.9, -4.0);
    group.add(can, tgt, sl);
    sl.target = tgt;
    spotlights.push(sl);
  });

  // Noggano NPC in Adidas jacket, cap & sunglasses holding microphone!
  const nogganoRig = createNpcCharacter('noggano');
  const mic = new THREE.Mesh(
    new THREE.CylinderGeometry(0.035, 0.025, 0.24, 8),
    new THREE.MeshStandardMaterial({ color: 0x111827, metalness: 0.8 })
  );
  mic.position.set(0, -0.52, 0.08);
  mic.rotation.x = Math.PI / 3;
  nogganoRig.rightArm.add(mic);
  nogganoRig.group.position.set(0, 0.95, -2.9);

  group.add(plaza, stage, topBar, stageRoof, arenaBanner.group, nogganoRig.group);
  return { group, spotlights, nogganoRig };
}

// Street Kiosk «Газява и Хрумки»
export function createSnackKiosk(textures: ProceduralTextures): THREE.Group {
  const group = new THREE.Group();
  const bodyMat = new THREE.MeshStandardMaterial({ color: 0x065f46, roughness: 0.65 });
  const yellowMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.45 });
  const glassMat = makeRealisticGlassMat(0xd1fae5, 0.52);

  const body = new THREE.Mesh(new THREE.BoxGeometry(3.2, 2.55, 2.4), bodyMat);
  body.position.set(0, 1.28, 0);
  body.castShadow = true;

  const awning = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.14, 0.85), yellowMat);
  awning.position.set(0, 2.15, 1.45);
  awning.rotation.x = 0.28;

  const windowGlass = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.95, 0.06), glassMat);
  windowGlass.position.set(0, 1.45, 1.21);
  const counterSill = new THREE.Mesh(new THREE.BoxGeometry(2.3, 0.1, 0.36), yellowMat);
  counterSill.position.set(0, 0.95, 1.32);

  // Colored Gazava soda cans & Khrumki bags visible on counter sill
  [0xef4444, 0x22c55e, 0x3b82f6, 0xf97316].forEach((c, idx) => {
    const can = new THREE.Mesh(
      new THREE.CylinderGeometry(0.065, 0.065, 0.22, 8),
      new THREE.MeshStandardMaterial({ color: c, roughness: 0.3, metalness: 0.4 })
    );
    can.position.set(-0.65 + idx * 0.26, 1.11, 1.32);
    group.add(can);
  });
  [0xfef08a, 0xfb7185].forEach((c, idx) => {
    const bag = new THREE.Mesh(
      new THREE.BoxGeometry(0.22, 0.28, 0.12),
      new THREE.MeshStandardMaterial({ color: c, roughness: 0.5 })
    );
    bag.position.set(0.45 + idx * 0.32, 1.14, 1.32);
    group.add(bag);
  });

  const signFramed = makeFramedSign(
    3.2,
    0.85,
    0.14,
    new THREE.MeshStandardMaterial({ map: textures.kioskSign, roughness: 0.4 }),
    0x064e3b
  );
  signFramed.group.position.set(0, 2.95, 1.24);

  group.add(body, awning, windowGlass, counterSill, signFramed.group);
  return group;
}

// Detailed Walkable Village Bank («Сельский Банк») with Columns, Pediment, ATM, Safe Vault & Teller Hall
export function createVillageBank(textures: ProceduralTextures): {
  group: THREE.Group;
  roofGroup: THREE.Group;
  doorPivot: THREE.Group;
} {
  const group = new THREE.Group();
  const wallMat = new THREE.MeshStandardMaterial({ color: 0xe7e5e4, roughness: 0.82 });
  const graniteMat = new THREE.MeshStandardMaterial({ color: 0x9ca3af, roughness: 0.75 });
  const trimMat = new THREE.MeshStandardMaterial({ color: 0x064e3b, roughness: 0.6 });
  const darkMetal = new THREE.MeshStandardMaterial({ color: 0x27272a, metalness: 0.78, roughness: 0.35 });
  const floorMat = new THREE.MeshStandardMaterial({
    map: textures.clinicTile,
    roughness: 0.8,
  });
  const glassMat = makeRealisticGlassMat(0xa7f3d0, 0.45);
  const goldMat = new THREE.MeshStandardMaterial({ color: 0xeab308, metalness: 0.85, roughness: 0.24 });

  // Foundation & Front Granite Entrance Steps
  const floor = new THREE.Mesh(new THREE.BoxGeometry(7.8, 0.18, 6.2), floorMat);
  floor.position.set(0, 0.09, 0);
  floor.receiveShadow = true;
  const porchBase = new THREE.Mesh(new THREE.BoxGeometry(4.2, 0.18, 1.55), graniteMat);
  porchBase.position.set(0, 0.09, 3.85);
  const porchStep = new THREE.Mesh(new THREE.BoxGeometry(3.6, 0.09, 0.6), graniteMat);
  porchStep.position.set(0, 0.045, 4.9);
  group.add(porchBase, porchStep);

  // Flush Perimeter Walls (no corner overlap)
  const backWall = new THREE.Mesh(new THREE.BoxGeometry(7.32, 3.25, 0.24), wallMat);
  backWall.position.set(0, 1.8, -2.98);
  backWall.castShadow = true;
  const wallL = new THREE.Mesh(new THREE.BoxGeometry(0.24, 3.25, 6.2), wallMat);
  wallL.position.set(-3.78, 1.8, 0);
  wallL.castShadow = true;
  const wallR = new THREE.Mesh(new THREE.BoxGeometry(0.24, 3.25, 6.2), wallMat);
  wallR.position.set(3.78, 1.8, 0);
  wallR.castShadow = true;

  const frontL = new THREE.Mesh(new THREE.BoxGeometry(2.71, 3.25, 0.24), wallMat);
  frontL.position.set(-2.305, 1.8, 2.98);
  const frontR = new THREE.Mesh(new THREE.BoxGeometry(2.71, 3.25, 0.24), wallMat);
  frontR.position.set(2.305, 1.8, 2.98);
  const doorHeader = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.82, 0.24), trimMat);
  doorHeader.position.set(0, 3.01, 2.98);

  // Exterior Emerald Plinth & Classical Fluted Portico Columns
  const plinthL = new THREE.Mesh(new THREE.BoxGeometry(2.74, 0.42, 0.28), trimMat);
  plinthL.position.set(-2.3, 0.3, 3.0);
  const plinthR = new THREE.Mesh(new THREE.BoxGeometry(2.74, 0.42, 0.28), trimMat);
  plinthR.position.set(2.3, 0.3, 3.0);
  group.add(plinthL, plinthR);

  [-1.55, 1.55].forEach((cx) => {
    const colBase = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.22, 0.46), graniteMat);
    colBase.position.set(cx, 0.29, 4.32);
    const colShaft = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.19, 2.86, 12), wallMat);
    colShaft.position.set(cx, 1.83, 4.32);
    colShaft.castShadow = true;
    const colCap = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.2, 0.46), graniteMat);
    colCap.position.set(cx, 3.36, 4.32);
    group.add(colBase, colShaft, colCap);
  });
  const porticoCanopy = new THREE.Mesh(new THREE.BoxGeometry(4.1, 0.22, 1.65), trimMat);
  porticoCanopy.position.set(0, 3.55, 3.85);
  group.add(porticoCanopy);

  // Exterior Barred Bank Windows + Outdoor ATM Alcove + CCTV Camera
  const winFL = makeRealisticWindow(1.25, 1.25, trimMat, new THREE.MeshStandardMaterial({ color: 0xfef3c7, emissive: 0xd97706, emissiveIntensity: 0.35 }), glassMat, 0xd1fae5);
  winFL.position.set(-2.45, 2.05, 3.12);
  const winFR = makeRealisticWindow(1.25, 1.25, trimMat, new THREE.MeshStandardMaterial({ color: 0xfef3c7, emissive: 0xd97706, emissiveIntensity: 0.35 }), glassMat, 0xd1fae5);
  winFR.position.set(2.45, 2.05, 3.12);
  [-2.45, 2.45].forEach((wx) => {
    [-0.32, 0, 0.32].forEach((ox) => {
      const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 1.18, 6), darkMetal);
      bar.position.set(wx + ox, 2.05, 3.18);
      group.add(bar);
    });
  });

  // Outdoor ATM Terminal built into right wall alcove
  const atmBody = new THREE.Mesh(new THREE.BoxGeometry(0.66, 1.48, 0.32), trimMat);
  atmBody.position.set(2.45, 0.96, 3.16);
  const atmScreen = new THREE.Mesh(
    new THREE.PlaneGeometry(0.46, 0.36),
    new THREE.MeshStandardMaterial({ map: textures.atmScreen, emissive: 0x10b981, emissiveMap: textures.atmScreen, emissiveIntensity: 0.5 })
  );
  atmScreen.position.set(2.45, 1.32, 3.325);
  const cctv = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.12, 0.28), wallMat);
  cctv.position.set(3.45, 3.05, 3.25);
  cctv.rotation.set(0.32, -0.35, 0);
  group.add(winFL, winFR, atmBody, atmScreen, cctv);

  // Entrance Glass Door
  const doorPivot = new THREE.Group();
  doorPivot.position.set(-0.95, 0.18, 2.98);
  const doorFrame = new THREE.Mesh(new THREE.BoxGeometry(1.86, 2.38, 0.08), glassMat);
  doorFrame.position.set(0.93, 1.19, 0);
  const doorBar = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.65, 0.14), goldMat);
  doorBar.position.set(1.66, 1.15, 0);
  doorPivot.add(doorFrame, doorBar);

  // Detailed Interior: Twin Teller Stations, Armored Vault Safe + Wheel + Gold Bars, Bench & Plant
  const tellerDesk = new THREE.Mesh(new THREE.BoxGeometry(4.4, 1.08, 0.9), trimMat);
  tellerDesk.position.set(-0.2, 0.72, -1.35);
  const tellerCounterTop = new THREE.Mesh(new THREE.BoxGeometry(4.52, 0.08, 1.05), graniteMat);
  tellerCounterTop.position.set(-0.2, 1.28, -1.35);
  const tellerGlass = new THREE.Mesh(new THREE.BoxGeometry(4.2, 0.9, 0.06), glassMat);
  tellerGlass.position.set(-0.2, 1.77, -0.96);
  const registerBox = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.38, 0.48), goldMat);
  registerBox.position.set(-1.1, 1.51, -1.35);
  const posMonitor = new THREE.Mesh(
    new THREE.BoxGeometry(0.56, 0.4, 0.08),
    new THREE.MeshStandardMaterial({ color: 0x0f172a, emissive: 0x10b981, emissiveIntensity: 0.45 })
  );
  posMonitor.position.set(0.75, 1.56, -1.42);
  group.add(tellerCounterTop, posMonitor);

  // Heavy Vault Safe with Turning Spokes Wheel & Gold Ingots on shelf
  const vaultSafe = new THREE.Mesh(
    new THREE.BoxGeometry(1.45, 2.15, 1.15),
    new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.8, roughness: 0.32 })
  );
  vaultSafe.position.set(2.55, 1.25, -2.18);
  const vaultWheel = new THREE.Mesh(new THREE.TorusGeometry(0.26, 0.04, 8, 16), goldMat);
  vaultWheel.position.set(2.55, 1.32, -1.58);
  for (let gi = 0; gi < 3; gi++) {
    const goldBar = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.1, 0.14), goldMat);
    goldBar.position.set(2.22 + gi * 0.28, 2.38, -2.18);
    group.add(goldBar);
  }
  // Customer Waiting Bench + Brass Stanchions + Potted Plant
  const waitBench = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.48, 0.56), new THREE.MeshStandardMaterial({ color: 0x3f2e21, roughness: 0.65 }));
  waitBench.position.set(-2.15, 0.42, 0.95);
  const plantPot = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.18, 0.42, 10), graniteMat);
  plantPot.position.set(2.9, 0.39, 1.85);
  const plantCrown = new THREE.Mesh(new THREE.DodecahedronGeometry(0.45, 0), trimMat);
  plantCrown.position.set(2.9, 0.92, 1.85);
  const interiorLight = new THREE.PointLight(0xfef3c7, 7.5, 13, 1.4);
  interiorLight.position.set(0, 3.05, 0);
  group.add(vaultWheel, waitBench, plantPot, plantCrown, interiorLight);

  // Removable Roof + Classical Triangular Pediment
  const roofGroup = new THREE.Group();
  const roof = new THREE.Mesh(new THREE.BoxGeometry(8.35, 0.28, 6.65), trimMat);
  roof.position.set(0, 3.55, 0);
  roof.castShadow = true;
  const pedimentShape = new THREE.Shape();
  pedimentShape.moveTo(-2.7, 0);
  pedimentShape.lineTo(2.7, 0);
  pedimentShape.lineTo(0, 1.15);
  pedimentShape.closePath();
  const pediment = new THREE.Mesh(
    new THREE.ExtrudeGeometry(pedimentShape, { depth: 0.24, bevelEnabled: false }),
    wallMat
  );
  pediment.position.set(0, 3.68, 2.95);
  const goldRoofTrim = new THREE.Mesh(new THREE.BoxGeometry(8.42, 0.1, 6.72), goldMat);
  goldRoofTrim.position.set(0, 3.69, 0);
  roofGroup.add(roof, goldRoofTrim, pediment);

  const signFramed = makeFramedSign(
    5.4,
    1.35,
    0.16,
    new THREE.MeshStandardMaterial({ map: textures.bankSign, roughness: 0.38 }),
    0x064e3b
  );
  signFramed.group.position.set(0, 4.18, 3.24);

  group.add(floor, backWall, wallL, wallR, frontL, frontR, doorHeader, doorPivot, tellerDesk, tellerGlass, registerBox, vaultSafe, roofGroup, signFramed.group);
  return { group, roofGroup, doorPivot };
}

// Pension Grandma NPC inside Small Bank
export function createBabushkaPensionerNpc(variant: 0 | 1): NpcRig {
  const rig = createNpcCharacter('babka');
  const coatHex = variant === 0 ? 0x6b21a8 : 0x0f766e;
  rig.group.traverse((obj) => {
    if ((obj as THREE.Mesh).isMesh) {
      const m = (obj as THREE.Mesh).material as THREE.MeshStandardMaterial;
      if (m && m.color && m.color.getHex() === 0x5c3a6e) {
        m.color.setHex(coatHex);
      }
    }
  });
  return rig;
}

// Striped Prison Convict / Zek NPC for Outskirt Abandoned Houses
export function createZekNpc(variant: 0 | 1): NpcRig {
  const group = new THREE.Group();
  const stripeDark = new THREE.MeshStandardMaterial({ color: variant === 0 ? 0x27272a : 0x1e293b, roughness: 0.9 });
  const stripeLight = new THREE.MeshStandardMaterial({ color: 0xd4d4d8, roughness: 0.88 });
  const skinMat = new THREE.MeshStandardMaterial({ color: 0xe6b89c, roughness: 0.72 });
  const bootMat = new THREE.MeshStandardMaterial({ color: 0x111827, roughness: 0.92 });

  const leftLeg = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.72, 0.2), stripeDark);
  leftLeg.position.set(-0.14, 0.36, 0);
  const rightLeg = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.72, 0.2), stripeDark);
  rightLeg.position.set(0.14, 0.36, 0);

  const torso = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.76, 0.3), stripeDark);
  torso.position.set(0, 1.1, 0);
  torso.castShadow = true;
  // Prison uniform horizontal stripes
  for (let sy = 0.84; sy <= 1.38; sy += 0.18) {
    const stripe = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.06, 0.32), stripeLight);
    stripe.position.set(0, sy, 0);
    group.add(stripe);
  }

  const head = new THREE.Mesh(new THREE.SphereGeometry(0.2, 12, 12), skinMat);
  head.position.set(0, 1.66, 0);
  const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.21, 0.22, 0.14, 12), bootMat);
  cap.position.set(0, 1.79, 0);

  const leftArm = new THREE.Group();
  leftArm.position.set(-0.35, 1.42, 0);
  const lA = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.62, 0.16), stripeDark);
  lA.position.y = -0.28;
  leftArm.add(lA);

  const rightArm = new THREE.Group();
  rightArm.position.set(0.35, 1.42, 0);
  const rA = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.62, 0.16), stripeDark);
  rA.position.y = -0.28;
  const pipe = new THREE.Mesh(
    new THREE.CylinderGeometry(0.025, 0.025, 0.55, 8),
    new THREE.MeshStandardMaterial({ color: 0x71717a, metalness: 0.75 })
  );
  pipe.position.set(0, -0.58, 0.2);
  pipe.rotation.x = Math.PI / 2;
  rightArm.add(rA, pipe);

  group.add(leftLeg, rightLeg, torso, head, cap, leftArm, rightArm);
  return { group, leftArm, rightArm, leftLeg, rightLeg };
}

// Far-South Outskirt Abandoned House (for Hostile Gypsies & Zeks)
export function createOutskirtDerelictHouse(textures: ProceduralTextures, roofHex = 0x3f2e21): THREE.Group {
  const group = new THREE.Group();
  const logMat = new THREE.MeshStandardMaterial({ map: textures.izbaLog, color: 0x78716c, roughness: 0.96 });
  const roofMat = new THREE.MeshStandardMaterial({ color: roofHex, roughness: 0.92 });
  const plankMat = new THREE.MeshStandardMaterial({ map: textures.woodPlank, color: 0x57534e, roughness: 0.95 });

  const body = new THREE.Mesh(new THREE.BoxGeometry(6.4, 2.8, 5.2), logMat);
  body.position.set(0, 1.4, 0);
  body.castShadow = true;
  body.receiveShadow = true;

  const roof = new THREE.Mesh(new THREE.ConeGeometry(4.9, 2.2, 4), roofMat);
  roof.position.set(0, 3.85, 0);
  roof.rotation.y = Math.PI / 4;
  roof.castShadow = true;

  // Boarded-up windows & dark doorway
  [-1.7, 1.7].forEach((wx) => {
    const board1 = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.16, 0.12), plankMat);
    board1.position.set(wx, 1.5, 2.64);
    board1.rotation.z = 0.25;
    const board2 = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.16, 0.12), plankMat);
    board2.position.set(wx, 1.5, 2.64);
    board2.rotation.z = -0.25;
    group.add(board1, board2);
  });
  const door = new THREE.Mesh(new THREE.BoxGeometry(1.1, 2.0, 0.12), plankMat);
  door.position.set(0, 1.0, 2.63);

  group.add(body, roof, door);
  return group;
}

// Underground Black-Market Ammo Garage («Подпольный гараж · БК» + Дилер Крот)
export function createUndergroundGarage(textures: ProceduralTextures): {
  group: THREE.Group;
  dealerRig: NpcRig;
} {
  const group = new THREE.Group();
  const concreteMat = new THREE.MeshStandardMaterial({
    color: 0x3f3f46,
    roughness: 0.94,
    polygonOffset: true,
    polygonOffsetFactor: -1,
    polygonOffsetUnits: -1,
  });
  const brickMat = new THREE.MeshStandardMaterial({ map: textures.brickWall, color: 0x71717a, roughness: 0.92 });
  const doorMat = new THREE.MeshStandardMaterial({ map: textures.garageDoor, color: 0x27272a, roughness: 0.6, metalness: 0.5 });
  const crateMat = new THREE.MeshStandardMaterial({ color: 0x365314, roughness: 0.85 });
  const steelMat = new THREE.MeshStandardMaterial({ color: 0x18181b, roughness: 0.45, metalness: 0.78 });
  const brassMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.22, metalness: 0.88 });

  // Reinforced Bunker Apron + Sunken Concrete Ramp Pad
  const apron = new THREE.Mesh(new THREE.BoxGeometry(8.2, 0.12, 7.6), concreteMat);
  apron.position.set(0, 0.06, 0);
  apron.receiveShadow = true;

  const backWall = new THREE.Mesh(new THREE.BoxGeometry(7.6, 3.1, 0.32), brickMat);
  backWall.position.set(0, 1.55, -3.2);
  backWall.castShadow = true;
  const wallL = new THREE.Mesh(new THREE.BoxGeometry(0.32, 3.1, 6.2), brickMat);
  wallL.position.set(-3.65, 1.55, -0.2);
  const wallR = new THREE.Mesh(new THREE.BoxGeometry(0.32, 3.1, 6.2), brickMat);
  wallR.position.set(3.65, 1.55, -0.2);
  const roof = new THREE.Mesh(new THREE.BoxGeometry(8.2, 0.36, 6.8), concreteMat);
  roof.position.set(0, 3.22, -0.2);
  roof.castShadow = true;

  // Heavy half-raised steel blast door revealing underground counter
  const blastDoor = new THREE.Mesh(new THREE.BoxGeometry(5.6, 1.25, 0.16), doorMat);
  blastDoor.position.set(0, 2.48, 2.75);

  // Reloading Workbench, Press & Ammo Crates with 9mm Brass Boxes inside
  const bench = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.9, 0.95), steelMat);
  bench.position.set(0, 0.52, -1.6);
  const pressFrame = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.55, 0.28), crateMat);
  pressFrame.position.set(-1.1, 1.24, -1.6);
  for (let b = 0; b < 4; b++) {
    const ammoBox = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.24, 0.28), b % 2 === 0 ? crateMat : brassMat);
    ammoBox.position.set(-0.35 + b * 0.52, 1.09, -1.55);
    group.add(ammoBox);
  }
  [
    [-2.5, 0.45, -2.2],
    [-2.5, 1.02, -2.2],
    [2.5, 0.45, -2.1],
  ].forEach(([cx, cy, cz]) => {
    const crate = new THREE.Mesh(new THREE.BoxGeometry(1.05, 0.58, 0.85), crateMat);
    crate.position.set(cx, cy, cz);
    crate.castShadow = true;
    group.add(crate);
  });

  // Cage Work Lamp + Warm Amber PointLight
  const lampBulb = new THREE.Mesh(
    new THREE.SphereGeometry(0.14, 8, 8),
    new THREE.MeshStandardMaterial({ color: 0xfef08a, emissive: 0xf59e0b, emissiveIntensity: 1.8 })
  );
  lampBulb.position.set(0, 2.72, -0.4);
  const bunkerLight = new THREE.PointLight(0xf59e0b, 6.5, 14, 1.5);
  bunkerLight.position.set(0, 2.45, 0.4);

  const signFramed = makeFramedSign(
    5.6,
    1.45,
    0.16,
    new THREE.MeshStandardMaterial({
      map: textures.undergroundSign,
      emissive: 0xd97706,
      emissiveMap: textures.undergroundSign,
      emissiveIntensity: 0.35,
    }),
    0x18181b
  );
  signFramed.group.position.set(0, 3.85, 2.95);

  const dealerRig = createNpcCharacter('vasya');
  dealerRig.group.position.set(0, 0.12, -0.5);

  group.add(
    apron,
    backWall,
    wallL,
    wallR,
    roof,
    blastDoor,
    bench,
    pressFrame,
    lampBulb,
    bunkerLight,
    signFramed.group,
    dealerRig.group
  );
  return { group, dealerRig };
}

// Detailed Car Wash Station («Автомойка Банши» — терминал оплаты, LED-арки, поворотная консоль, направляющие)
export function createCarWashStation(textures: ProceduralTextures): {
  group: THREE.Group;
  brushes: THREE.Group[];
} {
  const group = new THREE.Group();
  const concreteMat = new THREE.MeshStandardMaterial({
    color: 0x334155,
    roughness: 0.88,
    polygonOffset: true,
    polygonOffsetFactor: -1,
    polygonOffsetUnits: -1,
  });
  const frameBlue = new THREE.MeshStandardMaterial({ color: 0x0284c7, roughness: 0.35, metalness: 0.55 });
  const steelMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.3, metalness: 0.78 });
  const bristleMat = new THREE.MeshStandardMaterial({ color: 0x38bdf8, roughness: 0.85 });
  const ledCyanMat = new THREE.MeshStandardMaterial({
    color: 0x7dd3fc,
    emissive: 0x0ea5e9,
    emissiveIntensity: 1.25,
    roughness: 0.2,
  });
  const foamMat = new THREE.MeshStandardMaterial({
    color: 0xe0f2fe,
    roughness: 0.25,
    transparent: true,
    opacity: 0.62,
  });

  // Flush Wet Wash Pad + Steel Drain Grate + Wheel Guide Rails + Soapy Foam Puddle
  const pad = new THREE.Mesh(new THREE.BoxGeometry(7.2, 0.08, 9.2), concreteMat);
  pad.position.set(0, 0.04, 0);
  pad.receiveShadow = true;
  const drain = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.088, 6.2), steelMat);
  drain.position.set(0, 0.044, 0);
  [-1.18, 1.18].forEach((rx) => {
    const guideRail = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 5.4, 8), steelMat);
    guideRail.rotation.x = Math.PI / 2;
    guideRail.position.set(rx, 0.13, 0);
    group.add(guideRail);
  });
  const foamPatch = new THREE.Mesh(new THREE.CircleGeometry(1.8, 16), foamMat);
  foamPatch.rotation.x = -Math.PI / 2;
  foamPatch.position.set(0, 0.086, 0.4);

  // Overhead Steel Gantry Arch, LED Strip Lighting & Side Splash Walls
  [
    [-3.1, -2.8],
    [3.1, -2.8],
    [-3.1, 2.8],
    [3.1, 2.8],
  ].forEach(([px, pz]) => {
    const col = new THREE.Mesh(new THREE.BoxGeometry(0.28, 3.8, 0.28), frameBlue);
    col.position.set(px, 1.98, pz);
    col.castShadow = true;
    const ledStrip = new THREE.Mesh(new THREE.BoxGeometry(0.08, 2.6, 0.08), ledCyanMat);
    ledStrip.position.set(px + (px < 0 ? 0.15 : -0.15), 2.1, pz);
    group.add(col, ledStrip);
  });
  [-3.26, 3.26].forEach((wx) => {
    const splashWall = new THREE.Mesh(
      new THREE.BoxGeometry(0.08, 1.45, 5.4),
      makeRealisticGlassMat(0x7dd3fc, 0.38)
    );
    splashWall.position.set(wx, 1.28, 0);
    group.add(splashWall);
  });
  const roof = new THREE.Mesh(new THREE.BoxGeometry(7.0, 0.28, 6.8), frameBlue);
  roof.position.set(0, 3.98, 0);
  roof.castShadow = true;

  // Overhead Swivel Spray Boom Arm
  const swivelHub = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.28, 10), steelMat);
  swivelHub.position.set(0, 3.74, 1.4);
  const boomArm = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.08, 0.08), steelMat);
  boomArm.position.set(-0.9, 3.64, 1.4);

  // Self-Service Payment Terminal Kiosk + Towel Drying Rack on Right Wall
  const kioskBody = new THREE.Mesh(new THREE.BoxGeometry(0.42, 1.68, 0.56), frameBlue);
  kioskBody.position.set(-2.95, 0.92, 3.65);
  const kioskScreen = new THREE.Mesh(
    new THREE.PlaneGeometry(0.32, 0.36),
    new THREE.MeshStandardMaterial({ color: 0x082f49, emissive: 0x38bdf8, emissiveIntensity: 0.9 })
  );
  kioskScreen.position.set(-2.95, 1.28, 3.94);
  const dryingRack = new THREE.Mesh(new THREE.BoxGeometry(0.18, 1.35, 1.4), steelMat);
  dryingRack.position.set(2.8, 0.75, 1.6);

  // Signboard facing M-4 highway (+Z)
  const signFramed = makeFramedSign(
    6.2,
    1.5,
    0.16,
    new THREE.MeshStandardMaterial({ map: textures.carWashSign, roughness: 0.35 }),
    0x0c4a6e
  );
  signFramed.group.position.set(0, 4.18, 3.45);

  // Rotating Vertical Foam Brush Rollers + Horizontal Top Brush
  const brushes: THREE.Group[] = [];
  [-1.65, 1.65].forEach((bx) => {
    const brushGrp = new THREE.Group();
    brushGrp.position.set(bx, 1.55, 0);
    const core = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 2.4, 8), steelMat);
    const foamBristle = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.46, 2.15, 12), bristleMat);
    brushGrp.add(core, foamBristle);
    brushes.push(brushGrp);
    group.add(brushGrp);
  });
  const topBrushGrp = new THREE.Group();
  topBrushGrp.position.set(0, 2.62, 0);
  const topBristle = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.36, 2.9, 12), bristleMat);
  topBristle.rotation.z = Math.PI / 2;
  topBrushGrp.add(topBristle);
  brushes.push(topBrushGrp);

  // High-Pressure Karcher Cart + Soap Bucket + Vacuum Hose inside Left Bay
  const washerCart = new THREE.Mesh(
    new THREE.BoxGeometry(0.62, 0.92, 0.56),
    new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.45 })
  );
  washerCart.position.set(-2.55, 0.54, 1.8);
  const bucket = new THREE.Mesh(
    new THREE.CylinderGeometry(0.24, 0.2, 0.42, 10),
    new THREE.MeshStandardMaterial({ color: 0xef4444, roughness: 0.5 })
  );
  bucket.position.set(-2.55, 0.3, 2.6);

  group.add(
    pad,
    drain,
    foamPatch,
    roof,
    swivelHub,
    boomArm,
    kioskBody,
    kioskScreen,
    dryingRack,
    signFramed.group,
    topBrushGrp,
    washerCart,
    bucket
  );
  return { group, brushes };
}

// Employer Banshi in a Beige Cat Fursuit («Банши в костюме бежевого кота»)
export function createBanshiFursuitNpc(): FoxRig {
  const group = new THREE.Group();
  const beigeFur = new THREE.MeshStandardMaterial({ color: 0xe6d2b5, roughness: 0.86 });
  const creamFur = new THREE.MeshStandardMaterial({ color: 0xfdf8ee, roughness: 0.84 });
  const tabbyStripe = new THREE.MeshStandardMaterial({ color: 0xb08d63, roughness: 0.88 });
  const earPink = new THREE.MeshStandardMaterial({ color: 0xf9a8d4, roughness: 0.9 });
  const apronBlue = new THREE.MeshStandardMaterial({ color: 0x0284c7, roughness: 0.72 });
  const eyeWhite = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.2 });
  const eyeIris = new THREE.MeshStandardMaterial({
    color: 0x14b8a6,
    emissive: 0x0d9488,
    emissiveIntensity: 0.35,
    roughness: 0.2,
  });
  const noseMat = new THREE.MeshStandardMaterial({ color: 0xf472b6, roughness: 0.35 });
  const spongeMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.85 });

  // Digitigrade-style padded fursuit legs + big cream cat paws
  const leftLeg = new THREE.Group();
  leftLeg.position.set(-0.16, 0.62, 0);
  const lThigh = new THREE.Mesh(new THREE.CylinderGeometry(0.145, 0.125, 0.52, 10), beigeFur);
  lThigh.position.y = -0.24;
  const lPaw = new THREE.Mesh(new THREE.SphereGeometry(0.14, 10, 8), creamFur);
  lPaw.scale.set(0.95, 0.65, 1.35);
  lPaw.position.set(0, -0.53, 0.05);
  leftLeg.add(lThigh, lPaw);

  const rightLeg = new THREE.Group();
  rightLeg.position.set(0.16, 0.62, 0);
  const rThigh = new THREE.Mesh(new THREE.CylinderGeometry(0.145, 0.125, 0.52, 10), beigeFur);
  rThigh.position.y = -0.24;
  const rPaw = new THREE.Mesh(new THREE.SphereGeometry(0.14, 10, 8), creamFur);
  rPaw.scale.set(0.95, 0.65, 1.35);
  rPaw.position.set(0, -0.53, 0.05);
  rightLeg.add(rThigh, rPaw);

  // Plush Cat Fursuit Torso + Cream Belly + Blue Car-Wash Apron
  const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.33, 0.78, 12), beigeFur);
  torso.position.y = 0.98;
  torso.castShadow = true;
  const belly = new THREE.Mesh(new THREE.SphereGeometry(0.28, 10, 10), creamFur);
  belly.scale.set(0.85, 1.15, 0.65);
  belly.position.set(0, 1.0, 0.15);
  const apron = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.56, 0.08), apronBlue);
  apron.position.set(0, 0.88, 0.31);

  // Oversized Expressive Beige Cat Fursuit Head + Cheek Fluff + Ears + Whiskers
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.32, 14, 12), beigeFur);
  head.position.y = 1.62;
  head.castShadow = true;
  const muzzle = new THREE.Mesh(new THREE.SphereGeometry(0.16, 10, 10), creamFur);
  muzzle.scale.set(1.18, 0.8, 0.9);
  muzzle.position.set(0, 1.54, 0.27);
  const catNose = new THREE.Mesh(new THREE.ConeGeometry(0.052, 0.055, 3), noseMat);
  catNose.rotation.x = Math.PI / 2;
  catNose.rotation.z = Math.PI;
  catNose.position.set(0, 1.58, 0.41);

  [-1, 1].forEach((side) => {
    const cheek = new THREE.Mesh(new THREE.SphereGeometry(0.12, 8, 8), creamFur);
    cheek.position.set(side * 0.27, 1.54, 0.11);
    const ear = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.28, 4), beigeFur);
    ear.position.set(side * 0.2, 1.96, 0.02);
    ear.rotation.z = side * -0.28;
    const innerEar = new THREE.Mesh(new THREE.ConeGeometry(0.072, 0.19, 4), earPink);
    innerEar.position.set(side * 0.2, 1.95, 0.055);
    innerEar.rotation.z = side * -0.28;
    const eWhite = new THREE.Mesh(new THREE.SphereGeometry(0.068, 8, 8), eyeWhite);
    eWhite.scale.set(0.95, 1.2, 0.5);
    eWhite.position.set(side * 0.13, 1.67, 0.28);
    const eIris = new THREE.Mesh(new THREE.SphereGeometry(0.044, 8, 8), eyeIris);
    eIris.position.set(side * 0.13, 1.67, 0.305);
    const cheekStripe = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.025, 0.03), tabbyStripe);
    cheekStripe.position.set(side * 0.22, 1.59, 0.26);
    group.add(cheek, ear, innerEar, eWhite, eIris, cheekStripe);
  });

  // Tabby Forehead Stripes
  [-0.055, 0, 0.055].forEach((fx) => {
    const fStripe = new THREE.Mesh(new THREE.BoxGeometry(0.024, 0.11, 0.04), tabbyStripe);
    fStripe.position.set(fx, 1.79, 0.27);
    group.add(fStripe);
  });

  // Long Curved Striped Cat Tail
  const tailGroup = new THREE.Group();
  tailGroup.position.set(0, 0.68, -0.32);
  const tailBase = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.08, 0.56, 8), beigeFur);
  tailBase.rotation.x = -0.82;
  tailBase.position.set(0, 0.14, -0.22);
  const tailRing = new THREE.Mesh(new THREE.CylinderGeometry(0.072, 0.072, 0.12, 8), tabbyStripe);
  tailRing.rotation.x = -0.82;
  tailRing.position.set(0, 0.25, -0.32);
  const tailTip = new THREE.Mesh(new THREE.SphereGeometry(0.078, 8, 8), creamFur);
  tailTip.position.set(0, 0.36, -0.44);
  tailGroup.add(tailBase, tailRing, tailTip);

  // Articulated Fursuit Arms + Plush Cat Paws (holding yellow wash sponge!)
  const leftArm = new THREE.Group();
  leftArm.position.set(-0.36, 1.25, 0);
  const lA = new THREE.Mesh(new THREE.CylinderGeometry(0.095, 0.09, 0.44, 8), beigeFur);
  lA.position.y = -0.22;
  const lHand = new THREE.Mesh(new THREE.SphereGeometry(0.105, 8, 8), creamFur);
  lHand.position.y = -0.47;
  leftArm.add(lA, lHand);

  const rightArm = new THREE.Group();
  rightArm.position.set(0.36, 1.25, 0);
  const rA = new THREE.Mesh(new THREE.CylinderGeometry(0.095, 0.09, 0.44, 8), beigeFur);
  rA.position.y = -0.22;
  const rHand = new THREE.Mesh(new THREE.SphereGeometry(0.105, 8, 8), creamFur);
  rHand.position.y = -0.47;
  const sponge = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.09, 0.12), spongeMat);
  sponge.position.set(0, -0.5, 0.12);
  rightArm.add(rA, rHand, sponge);

  group.add(leftLeg, rightLeg, torso, belly, apron, head, muzzle, catNose, tailGroup, leftArm, rightArm);
  return { group, leftLeg, rightLeg, leftArm, rightArm, tailGroup };
}

// Enterable Trashed House («Обрыганный дом Сергея Скайлайна») with Desk, Chair, Glowing Gaming Laptop & Trash
export function createSergeySkylineHouse(textures: ProceduralTextures): {
  group: THREE.Group;
  roofGroup: THREE.Group;
  doorPivot: THREE.Group;
} {
  const group = new THREE.Group();
  const dirtyWallMat = new THREE.MeshStandardMaterial({ color: 0x7a705f, roughness: 0.94 });
  const stainedFloorMat = new THREE.MeshStandardMaterial({ map: textures.woodPlank, color: 0x5c4d3c, roughness: 0.96 });
  const vomitSplatterMat = new THREE.MeshStandardMaterial({ color: 0x6b7e2d, roughness: 0.75 });
  const deskMat = new THREE.MeshStandardMaterial({ map: textures.woodPlank, color: 0x6e4f34, roughness: 0.85 });
  const chairMat = new THREE.MeshStandardMaterial({ color: 0x27272a, roughness: 0.7 });
  const roofMat = new THREE.MeshStandardMaterial({ color: 0x3b352e, roughness: 0.9 });
  const ironMat = new THREE.MeshStandardMaterial({ color: 0x3f3f46, metalness: 0.7, roughness: 0.45 });
  const bottleGlassMat = new THREE.MeshStandardMaterial({ color: 0x15803d, roughness: 0.25, transparent: true, opacity: 0.85 });
  const canMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, metalness: 0.85, roughness: 0.25 });

  // Stained Concrete & Wood Floor (6.4m x 5.4m)
  const floor = new THREE.Mesh(new THREE.BoxGeometry(6.4, 0.16, 5.4), stainedFloorMat);
  floor.position.set(0, 0.08, 0);
  floor.receiveShadow = true;

  // Flush Perimeter Walls (door gap at front center x = -0.8 .. +0.8)
  const backWall = new THREE.Mesh(new THREE.BoxGeometry(5.96, 3.0, 0.22), dirtyWallMat);
  backWall.position.set(0, 1.66, -2.59);
  backWall.castShadow = true;
  const wallL = new THREE.Mesh(new THREE.BoxGeometry(0.22, 3.0, 5.4), dirtyWallMat);
  wallL.position.set(-3.09, 1.66, 0);
  wallL.castShadow = true;
  const wallR = new THREE.Mesh(new THREE.BoxGeometry(0.22, 3.0, 5.4), dirtyWallMat);
  wallR.position.set(3.09, 1.66, 0);
  wallR.castShadow = true;

  const frontL = new THREE.Mesh(new THREE.BoxGeometry(2.18, 3.0, 0.22), dirtyWallMat);
  frontL.position.set(-1.89, 1.66, 2.59);
  const frontR = new THREE.Mesh(new THREE.BoxGeometry(2.18, 3.0, 0.22), dirtyWallMat);
  frontR.position.set(1.89, 1.66, 2.59);
  const doorHeader = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.72, 0.22), dirtyWallMat);
  doorHeader.position.set(0, 2.8, 2.59);

  // Boarded Cracked Side Windows
  [-1.9, 1.9].forEach((wx) => {
    const winHole = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.92, 0.26), new THREE.MeshStandardMaterial({ color: 0x18181b, roughness: 0.9 }));
    winHole.position.set(wx, 1.65, 2.59);
    const board1 = new THREE.Mesh(new THREE.BoxGeometry(1.25, 0.14, 0.06), deskMat);
    board1.position.set(wx, 1.85, 2.74);
    board1.rotation.z = 0.14;
    const board2 = new THREE.Mesh(new THREE.BoxGeometry(1.25, 0.14, 0.06), deskMat);
    board2.position.set(wx, 1.48, 2.74);
    board2.rotation.z = -0.18;
    group.add(winHole, board1, board2);
  });

  // Creaky Front Door
  const doorPivot = new THREE.Group();
  doorPivot.position.set(-0.78, 0.16, 2.59);
  const doorLeaf = new THREE.Mesh(
    new THREE.BoxGeometry(1.52, 2.24, 0.1),
    new THREE.MeshStandardMaterial({ map: textures.woodPlank, color: 0x4b3d2b, roughness: 0.9 })
  );
  doorLeaf.position.set(0.76, 1.12, 0);
  const doorKnob = new THREE.Mesh(new THREE.SphereGeometry(0.06, 8, 8), ironMat);
  doorKnob.position.set(1.38, 1.05, 0.08);
  doorPivot.add(doorLeaf, doorKnob);

  // Splattered Filth, Crumpled Trash, Empty Bottles & Dirty Mattress inside
  [
    [-1.4, -0.4, 0.65],
    [0.8, 0.7, 0.52],
    [-0.5, 1.2, 0.44],
    [1.6, -1.5, 0.58],
  ].forEach(([sx, sz, sr]) => {
    const splat = new THREE.Mesh(new THREE.CylinderGeometry(sr, sr * 1.12, 0.02, 9), vomitSplatterMat);
    splat.position.set(sx, 0.172, sz);
    group.add(splat);
  });
  for (let b = 0; b < 8; b++) {
    const bottle = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.045, 0.24, 7), bottleGlassMat);
    bottle.position.set(-2.2 + (b * 0.62) % 4.4, 0.205, -1.9 + ((b * 1.1) % 3.2));
    bottle.rotation.z = Math.PI / 2;
    bottle.rotation.y = b * 0.85;
    group.add(bottle);
  }
  const stainedMattress = new THREE.Mesh(
    new THREE.BoxGeometry(1.25, 0.22, 2.05),
    new THREE.MeshStandardMaterial({ color: 0x9ca38c, roughness: 0.95 })
  );
  stainedMattress.position.set(-2.15, 0.27, -1.3);

  // Computer Desk, Swivel Gamer Chair & Glowing RGB Gaming Laptop (Sergey sits at chair!)
  const deskTop = new THREE.Mesh(new THREE.BoxGeometry(1.68, 0.08, 0.86), deskMat);
  deskTop.position.set(0.75, 0.88, -1.65);
  [-0.74, 0.74].forEach((dx) => {
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.76, 0.72), ironMat);
    leg.position.set(0.75 + dx, 0.5, -1.65);
    group.add(leg);
  });

  // Desk Mess: Beer Cans + Mug + Mousepad
  const beerCan1 = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.14, 8), canMat);
  beerCan1.position.set(0.15, 0.99, -1.55);
  const beerCan2 = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.14, 8), bottleGlassMat);
  beerCan2.position.set(1.38, 0.99, -1.48);

  // Gaming Laptop (open base + angled glowing RGB screen + keyboard strip)
  const laptopBase = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.035, 0.38), chairMat);
  laptopBase.position.set(0.75, 0.94, -1.52);
  const rgbKeys = new THREE.Mesh(
    new THREE.PlaneGeometry(0.46, 0.2),
    new THREE.MeshStandardMaterial({ color: 0x22d3ee, emissive: 0xa855f7, emissiveIntensity: 1.1 })
  );
  rgbKeys.rotation.x = -Math.PI / 2;
  rgbKeys.position.set(0.75, 0.96, -1.48);
  const laptopLidGroup = new THREE.Group();
  laptopLidGroup.position.set(0.75, 0.95, -1.7);
  laptopLidGroup.rotation.x = -0.22;
  const lidBack = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.38, 0.025), chairMat);
  lidBack.position.set(0, 0.19, 0);
  const lidScreen = new THREE.Mesh(
    new THREE.PlaneGeometry(0.52, 0.34),
    new THREE.MeshStandardMaterial({
      map: textures.laptopScreenTex,
      emissive: 0xffffff,
      emissiveMap: textures.laptopScreenTex,
      emissiveIntensity: 0.95,
    })
  );
  lidScreen.position.set(0, 0.19, 0.015);
  laptopLidGroup.add(lidBack, lidScreen);

  // Gamer Chair positioned right in front of desk (Sergey sits here!)
  const chairSeat = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.08, 0.56), chairMat);
  chairSeat.position.set(0.75, 0.56, -0.82);
  const chairStem = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.4, 8), ironMat);
  chairStem.position.set(0.75, 0.34, -0.82);
  const chairBase = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.34, 0.06, 8), ironMat);
  chairBase.position.set(0.75, 0.19, -0.82);
  const chairBack = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.72, 0.08), new THREE.MeshStandardMaterial({ color: 0x991b1b, roughness: 0.75 }));
  chairBack.position.set(0.75, 0.95, -0.54);

  const interiorLight = new THREE.PointLight(0x67e8f9, 5.5, 9, 1.5);
  interiorLight.position.set(0.75, 2.35, -1.2);

  // Closed side gables bridging wall top (3.16) to pitched roof ridge (4.26)
  const skylineGableGeo = makeGableRoofTriGeo(5.4, 1.1, 0.22);
  const gableL = new THREE.Mesh(skylineGableGeo, dirtyWallMat);
  gableL.position.set(-3.09, 3.16, 0);
  const gableR = new THREE.Mesh(skylineGableGeo, dirtyWallMat);
  gableR.position.set(3.09, 3.16, 0);

  // Signboard mounted cleanly below front eaves (no roof penetration!)
  const signFramed = makeFramedSign(
    4.3,
    0.86,
    0.14,
    new THREE.MeshStandardMaterial({ map: textures.sergeySkylineSign, roughness: 0.6 }),
    0x3f2e21
  );
  signFramed.group.position.set(0, 2.72, 2.77);

  const roofGroup = new THREE.Group();
  const roofL = new THREE.Mesh(new THREE.BoxGeometry(6.9, 0.18, 3.32), roofMat);
  roofL.position.set(0, 3.71, -1.44);
  roofL.rotation.x = -0.37;
  roofL.castShadow = true;
  const roofR = new THREE.Mesh(new THREE.BoxGeometry(6.9, 0.18, 3.32), roofMat);
  roofR.position.set(0, 3.71, 1.44);
  roofR.rotation.x = 0.37;
  roofR.castShadow = true;
  const ridgeBeam = new THREE.Mesh(new THREE.BoxGeometry(6.96, 0.18, 0.28), roofMat);
  ridgeBeam.position.set(0, 4.24, 0);
  roofGroup.add(roofL, roofR, ridgeBeam);

  group.add(
    floor,
    backWall,
    wallL,
    wallR,
    frontL,
    frontR,
    doorHeader,
    doorPivot,
    gableL,
    gableR,
    stainedMattress,
    deskTop,
    beerCan1,
    beerCan2,
    laptopBase,
    rgbKeys,
    laptopLidGroup,
    chairSeat,
    chairStem,
    chairBase,
    chairBack,
    interiorLight,
    signFramed.group,
    roofGroup
  );
  return { group, roofGroup, doorPivot };
}

// Sergey Skyline Seated NPC with a Green Bottle in his Mouth!
export function createSergeySkylineNpc(): {
  group: THREE.Group;
  head: THREE.Group;
  leftArm: THREE.Group;
  rightArm: THREE.Group;
} {
  const group = new THREE.Group();
  const hoodieMat = new THREE.MeshStandardMaterial({ color: 0x3b4252, roughness: 0.88 });
  const pantsMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.9 });
  const skinMat = new THREE.MeshStandardMaterial({ color: 0xe5be9e, roughness: 0.75 });
  const hairMat = new THREE.MeshStandardMaterial({ color: 0x292524, roughness: 0.9 });
  const bottleMat = new THREE.MeshStandardMaterial({ color: 0x16a34a, roughness: 0.22, transparent: true, opacity: 0.88 });

  // Seated Legs (thighs forward, shins down)
  [-0.14, 0.14].forEach((lx) => {
    const thigh = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.16, 0.42), pantsMat);
    thigh.position.set(lx, 0.46, 0.16);
    const shin = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.42, 0.15), pantsMat);
    shin.position.set(lx, 0.22, 0.33);
    group.add(thigh, shin);
  });

  // Slouched Torso in stained hoodie
  const torso = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.56, 0.28), hoodieMat);
  torso.position.set(0, 0.78, 0.04);
  torso.rotation.x = 0.14;
  torso.castShadow = true;

  // Head + Messy Hair + Green Bottle stuck in his mouth!
  const head = new THREE.Group();
  head.position.set(0, 1.18, 0.1);
  const skull = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.28, 0.28), skinMat);
  const hair = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.11, 0.3), hairMat);
  hair.position.set(0, 0.12, -0.01);
  const eyeL = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.03, 0.02), hairMat);
  eyeL.position.set(-0.07, 0.02, 0.145);
  const eyeR = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.03, 0.02), hairMat);
  eyeR.position.set(0.07, 0.02, 0.145);

  // Bottle sticking forward directly from mouth!
  const bottleGroup = new THREE.Group();
  bottleGroup.position.set(0.02, -0.07, 0.14);
  bottleGroup.rotation.x = Math.PI / 2 + 0.18;
  const bNeck = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.028, 0.14, 8), bottleMat);
  bNeck.position.y = 0.07;
  const bBody = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.048, 0.2, 10), bottleMat);
  bBody.position.y = 0.23;
  bottleGroup.add(bNeck, bBody);

  head.add(skull, hair, eyeL, eyeR, bottleGroup);

  // Arms reaching forward toward laptop keyboard
  const leftArm = new THREE.Group();
  leftArm.position.set(-0.28, 0.96, 0.08);
  leftArm.rotation.x = -0.95;
  const lMesh = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.44, 0.12), hoodieMat);
  lMesh.position.y = -0.22;
  leftArm.add(lMesh);

  const rightArm = new THREE.Group();
  rightArm.position.set(0.28, 0.96, 0.08);
  rightArm.rotation.x = -0.95;
  const rMesh = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.44, 0.12), hoodieMat);
  rMesh.position.y = -0.22;
  rightArm.add(rMesh);

  group.add(torso, head, leftArm, rightArm);
  return { group, head, leftArm, rightArm };
}

// 4 Brick/Corrugated-Metal Row Garages Outside/Behind the Village («ГСК Задворки · 4 бокса в ряд»)
export function createOutskirtRowGarages(textures: ProceduralTextures): {
  group: THREE.Group;
  doorPivot1: THREE.Group;
  doorPivot2: THREE.Group;
} {
  const group = new THREE.Group();
  const brickMat = new THREE.MeshStandardMaterial({ map: textures.brickWall, roughness: 0.9 });
  const gateMat = new THREE.MeshStandardMaterial({ map: textures.garageDoor, roughness: 0.6, metalness: 0.5 });
  const roofMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.72, metalness: 0.35 });
  const concreteMat = new THREE.MeshStandardMaterial({ color: 0x52525b, roughness: 0.94 });
  const woodMat = new THREE.MeshStandardMaterial({ map: textures.woodPlank, roughness: 0.88 });

  // Continuous Concrete Slab & Apron (14.8m wide across X bays -> centered, 5.2m deep)
  const slab = new THREE.Mesh(new THREE.BoxGeometry(15.2, 0.14, 6.0), concreteMat);
  slab.position.set(0, 0.07, 0.4);
  slab.receiveShadow = true;

  // Back Brick Wall
  const backWall = new THREE.Mesh(new THREE.BoxGeometry(15.0, 3.05, 0.24), brickMat);
  backWall.position.set(0, 1.6, -2.48);
  backWall.castShadow = true;

  // 5 Divider & Outer Walls forming 4 Garages (bay centers at x = -5.4, -1.8, +1.8, +5.4; each bay 3.6m wide)
  [-7.38, -3.6, 0, 3.6, 7.38].forEach((wx) => {
    const divWall = new THREE.Mesh(new THREE.BoxGeometry(0.24, 3.05, 5.2), brickMat);
    divWall.position.set(wx, 1.6, 0);
    divWall.castShadow = true;
    group.add(divWall);
  });

  // Top Front Header Beam across all 4 bays
  const frontHeader = new THREE.Mesh(new THREE.BoxGeometry(15.0, 0.62, 0.26), brickMat);
  frontHeader.position.set(0, 2.82, 2.48);
  frontHeader.castShadow = true;

  // Sloped Corrugated Roof across all 4 bays
  const roof = new THREE.Mesh(new THREE.BoxGeometry(15.5, 0.16, 5.8), roofMat);
  roof.position.set(0, 3.16, 0);
  roof.rotation.x = 0.06;
  roof.castShadow = true;

  // Bay 1 & Bay 4 Sealed Doors, Bay 2 & Bay 3 Openable Steel Gates!
  [-5.4, 5.4].forEach((bx) => {
    const sealedDoor = new THREE.Mesh(new THREE.BoxGeometry(3.26, 2.42, 0.12), gateMat);
    sealedDoor.position.set(bx, 1.35, 2.46);
    group.add(sealedDoor);
  });

  const doorPivot1 = new THREE.Group();
  doorPivot1.position.set(-3.45, 0.14, 2.46);
  const gDoor1 = new THREE.Mesh(new THREE.BoxGeometry(3.26, 2.42, 0.12), gateMat);
  gDoor1.position.set(1.63, 1.21, 0);
  doorPivot1.add(gDoor1);

  const doorPivot2 = new THREE.Group();
  doorPivot2.position.set(0.15, 0.14, 2.46);
  const gDoor2 = new THREE.Mesh(new THREE.BoxGeometry(3.26, 2.42, 0.12), gateMat);
  gDoor2.position.set(1.63, 1.21, 0);
  doorPivot2.add(gDoor2);

  // Inside Bay 2 & 3 Props: Workbench, Old Spare Tires, Oil Drums & Crate
  const bench = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.88, 0.72), woodMat);
  bench.position.set(-1.8, 0.58, -1.9);
  const crate = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.65, 0.75), woodMat);
  crate.position.set(2.4, 0.46, -1.8);
  const oilDrum = new THREE.Mesh(
    new THREE.CylinderGeometry(0.32, 0.32, 0.92, 10),
    new THREE.MeshStandardMaterial({ color: 0xb91c1c, roughness: 0.55, metalness: 0.4 })
  );
  oilDrum.position.set(1.1, 0.6, -1.9);

  // Cooperative Signboard
  const signFramed = makeFramedSign(
    5.4,
    1.1,
    0.16,
    new THREE.MeshStandardMaterial({ map: textures.outskirtGaragesSign, roughness: 0.5 }),
    0x1e293b
  );
  signFramed.group.position.set(0, 3.65, 2.55);

  group.add(slab, backWall, frontHeader, roof, doorPivot1, doorPivot2, bench, crate, oilDrum, signFramed.group);
  return { group, doorPivot1, doorPivot2 };
}

// ============================================================================
// PROLETARKA VILLAGE (ACROSS M-4 HIGHWAY) & NEW SELPO INFRASTRUCTURE
// ============================================================================

export function createProletarkaSquare(textures: ProceduralTextures): THREE.Group {
  const group = new THREE.Group();
  const stoneMat = new THREE.MeshStandardMaterial({ map: textures.walkwayTile, roughness: 0.88 });
  const curbMat = new THREE.MeshStandardMaterial({ color: 0x64748b, roughness: 0.85 });
  const woodMat = new THREE.MeshStandardMaterial({ map: textures.woodPlank, roughness: 0.85 });
  const ironMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.45, metalness: 0.72 });
  const grassMat = new THREE.MeshStandardMaterial({ color: 0x365314, roughness: 0.94 });
  const flowerRedMat = new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.75 });
  const flowerYellowMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.75 });

  // Central village park cobblestone pad
  const pad = new THREE.Mesh(new THREE.BoxGeometry(11.6, 0.1, 10.6), stoneMat);
  pad.position.set(0, 0.05, 0);
  pad.receiveShadow = true;

  // Raised concrete flowerbed ring in center
  const planterCurb = new THREE.Mesh(new THREE.CylinderGeometry(2.15, 2.25, 0.34, 14), curbMat);
  planterCurb.position.set(0, 0.22, 0);
  const planterSoil = new THREE.Mesh(new THREE.CylinderGeometry(1.9, 1.9, 0.36, 14), grassMat);
  planterSoil.position.set(0, 0.23, 0);
  group.add(pad, planterCurb, planterSoil);

  // Ornamental centerpiece monument / birch sapling + flowers
  const trunk = new THREE.Mesh(
    new THREE.CylinderGeometry(0.11, 0.16, 2.4, 8),
    new THREE.MeshStandardMaterial({ map: textures.birchBark, roughness: 0.85 })
  );
  trunk.position.set(0, 1.45, 0);
  trunk.castShadow = true;
  const crown = new THREE.Mesh(
    new THREE.DodecahedronGeometry(1.25, 1),
    new THREE.MeshStandardMaterial({ color: 0x4d7c0f, roughness: 0.88 })
  );
  crown.position.set(0, 2.95, 0);
  crown.castShadow = true;
  group.add(trunk, crown);

  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * Math.PI * 2;
    const fl = new THREE.Mesh(
      new THREE.SphereGeometry(0.16, 6, 6),
      i % 2 === 0 ? flowerRedMat : flowerYellowMat
    );
    fl.position.set(Math.cos(a) * 1.45, 0.44, Math.sin(a) * 1.45);
    group.add(fl);
  }

  // 2 Village Wooden Benches + Trash Bin
  [-3.8, 3.8].forEach((bx) => {
    const bench = new THREE.Group();
    const seat = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.08, 2.0), woodMat);
    seat.position.set(0, 0.48, 0);
    const back = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.48, 2.0), woodMat);
    back.position.set(bx > 0 ? 0.24 : -0.24, 0.72, 0);
    [-0.75, 0.75].forEach((lz) => {
      const leg = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.45, 0.08), ironMat);
      leg.position.set(0, 0.23, lz);
      bench.add(leg);
    });
    bench.add(seat, back);
    bench.position.set(bx, 0.08, 0.4);
    group.add(bench);
  });

  // Entrance Welcome Signboard ("ДЕРЕВНЯ ПРОЛЕТАРКА") facing the highway turnoff
  const poleL = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.09, 3.6, 8), ironMat);
  poleL.position.set(-2.4, 1.8, -4.6);
  const poleR = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.09, 3.6, 8), ironMat);
  poleR.position.set(2.4, 1.8, -4.6);
  const archSign = makeFramedSign(
    4.6,
    1.25,
    0.18,
    new THREE.MeshStandardMaterial({ map: textures.proletarkaSign, roughness: 0.48 }),
    0x7c2d12
  );
  archSign.group.position.set(0, 3.35, -4.6);
  archSign.group.rotation.y = Math.PI;
  const archBack = new THREE.Mesh(
    new THREE.PlaneGeometry(4.6, 1.25),
    new THREE.MeshStandardMaterial({ map: textures.proletarkaSign, roughness: 0.48 })
  );
  archBack.position.set(0, 3.35, -4.49);

  // Warm park lantern + trash bin + village notice board + perimeter bollards
  const lampPost = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.09, 3.8, 8), ironMat);
  lampPost.position.set(4.5, 1.9, -3.9);
  const bulb = new THREE.Mesh(
    new THREE.SphereGeometry(0.2, 8, 8),
    new THREE.MeshStandardMaterial({ color: 0xfef3c7, emissive: 0xfbbf24, emissiveIntensity: 1.1 })
  );
  bulb.position.set(4.5, 3.85, -3.9);

  const bin = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.19, 0.56, 8), ironMat);
  bin.position.set(-4.35, 0.34, 2.2);
  const noticePost = new THREE.Mesh(new THREE.BoxGeometry(0.12, 2.1, 0.12), woodMat);
  noticePost.position.set(-4.4, 1.05, -2.9);
  const noticeBoard = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.85, 0.08), woodMat);
  noticeBoard.position.set(-4.4, 1.65, -2.9);
  const flyerMat = new THREE.MeshStandardMaterial({ color: 0xfef9c3, roughness: 0.7 });
  const flyer1 = new THREE.Mesh(new THREE.PlaneGeometry(0.32, 0.42), flyerMat);
  flyer1.position.set(-4.62, 1.68, -2.84);
  const flyer2 = new THREE.Mesh(new THREE.PlaneGeometry(0.35, 0.36), new THREE.MeshStandardMaterial({ color: 0xfecaca, roughness: 0.7 }));
  flyer2.position.set(-4.18, 1.62, -2.84);

  [
    [-4.8, 4.9],
    [4.8, 4.9],
    [-4.8, -4.9],
    [4.8, -4.9],
  ].forEach(([bx, bz]) => {
    const bollard = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.1, 0.72, 8), curbMat);
    bollard.position.set(bx, 0.36, bz);
    group.add(bollard);
  });

  group.add(poleL, poleR, archSign.group, archBack, lampPost, bulb, bin, noticePost, noticeBoard, flyer1, flyer2);
  return group;
}

export function createShawarmaBooth(textures: ProceduralTextures): {
  group: THREE.Group;
  spitMesh: THREE.Group;
} {
  const group = new THREE.Group();
  const wallMat = new THREE.MeshStandardMaterial({ color: 0xfde68a, roughness: 0.78 });
  const trimMat = new THREE.MeshStandardMaterial({ color: 0xb91c1c, roughness: 0.55 });
  const steelMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.35, metalness: 0.75 });
  const woodMat = new THREE.MeshStandardMaterial({ map: textures.woodPlank, roughness: 0.86 });
  const roofMat = new THREE.MeshStandardMaterial({ color: 0x991b1b, roughness: 0.6 });
  const glassMat = makeRealisticGlassMat(0xbae6fd, 0.38);

  const floor = new THREE.Mesh(new THREE.BoxGeometry(5.0, 0.14, 3.6), new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.9 }));
  floor.position.set(0, 0.07, 0);
  floor.receiveShadow = true;

  // Back & side kiosk walls
  const backWall = new THREE.Mesh(new THREE.BoxGeometry(4.8, 2.75, 0.18), wallMat);
  backWall.position.set(0, 1.48, -1.65);
  backWall.castShadow = true;
  [-2.35, 2.35].forEach((sx) => {
    const sw = new THREE.Mesh(new THREE.BoxGeometry(0.18, 2.75, 3.3), wallMat);
    sw.position.set(sx, 1.48, -0.05);
    sw.castShadow = true;
    group.add(sw);
  });

  // Front service counter + glass sneeze guard + top header
  const counterBase = new THREE.Mesh(new THREE.BoxGeometry(4.6, 1.05, 0.65), trimMat);
  counterBase.position.set(0, 0.64, 1.38);
  const counterTop = new THREE.Mesh(new THREE.BoxGeometry(4.78, 0.08, 0.88), steelMat);
  counterTop.position.set(0, 1.2, 1.42);
  const glassShield = new THREE.Mesh(new THREE.BoxGeometry(2.8, 0.55, 0.04), glassMat);
  glassShield.position.set(-0.7, 1.5, 1.55);
  const header = new THREE.Mesh(new THREE.BoxGeometry(4.86, 0.58, 0.2), trimMat);
  header.position.set(0, 2.58, 1.52);

  // Sloped awning roof + overhanging canopy
  const roof = new THREE.Mesh(new THREE.BoxGeometry(5.3, 0.16, 4.3), roofMat);
  roof.position.set(0, 2.94, 0.15);
  roof.rotation.x = 0.07;
  roof.castShadow = true;

  // Rotating vertical shawarma meat spit inside!
  const spitMesh = new THREE.Group();
  spitMesh.position.set(1.1, 1.72, 0.2);
  const skewer = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.96, 8), steelMat);
  const meat = new THREE.Mesh(
    new THREE.CylinderGeometry(0.24, 0.16, 0.72, 12),
    new THREE.MeshStandardMaterial({ color: 0x7c2d12, roughness: 0.72 })
  );
  const fatTop = new THREE.Mesh(
    new THREE.CylinderGeometry(0.22, 0.24, 0.09, 12),
    new THREE.MeshStandardMaterial({ color: 0xfef3c7, roughness: 0.6 })
  );
  fatTop.position.y = 0.36;
  spitMesh.add(skewer, meat, fatTop);

  // Glow heater behind spit + prep bench
  const heater = new THREE.Mesh(
    new THREE.BoxGeometry(0.55, 0.8, 0.12),
    new THREE.MeshStandardMaterial({ color: 0xfb923c, emissive: 0xea580c, emissiveIntensity: 0.85 })
  );
  heater.position.set(1.1, 1.72, -0.32);
  const prepBench = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.85, 0.65), woodMat);
  prepBench.position.set(-0.7, 0.54, -1.1);

  const signFramed = makeFramedSign(
    4.3,
    0.95,
    0.16,
    new THREE.MeshStandardMaterial({ map: textures.shawarmaSign, roughness: 0.42 }),
    0x7c2d12
  );
  signFramed.group.position.set(0, 3.42, 1.66);

  group.add(
    floor,
    backWall,
    counterBase,
    counterTop,
    glassShield,
    header,
    roof,
    spitMesh,
    heater,
    prepBench,
    signFramed.group
  );
  return { group, spitMesh };
}

export function createUncleVityaNpc(): NpcRig {
  const group = new THREE.Group();
  const shirtMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.85 });
  const apronMat = new THREE.MeshStandardMaterial({ color: 0x991b1b, roughness: 0.8 });
  const pantsMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.9 });
  const skinMat = new THREE.MeshStandardMaterial({ color: 0xe2ae8c, roughness: 0.72 });
  const hairMat = new THREE.MeshStandardMaterial({ color: 0x292524, roughness: 0.88 });
  const steelMat = new THREE.MeshStandardMaterial({ color: 0xd4d4d8, metalness: 0.85, roughness: 0.25 });

  const leftLeg = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.7, 0.2), pantsMat);
  leftLeg.position.set(-0.14, 0.35, 0);
  const rightLeg = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.7, 0.2), pantsMat);
  rightLeg.position.set(0.14, 0.35, 0);

  const torso = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.76, 0.34), shirtMat);
  torso.position.set(0, 1.08, 0);
  torso.castShadow = true;
  const apron = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.88, 0.06), apronMat);
  apron.position.set(0, 0.96, 0.18);

  const head = new THREE.Mesh(new THREE.SphereGeometry(0.21, 12, 12), skinMat);
  head.position.set(0, 1.64, 0);
  const stache = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.05, 0.05), hairMat);
  stache.position.set(0, 1.58, 0.2);
  const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.12, 12), apronMat);
  cap.position.set(0, 1.81, 0);
  const visor = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.03, 0.16), apronMat);
  visor.position.set(0, 1.76, 0.18);

  const leftArm = new THREE.Group();
  leftArm.position.set(-0.37, 1.4, 0);
  const lA = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.58, 0.15), shirtMat);
  lA.position.y = -0.26;
  leftArm.add(lA);

  const rightArm = new THREE.Group();
  rightArm.position.set(0.37, 1.4, 0);
  const rA = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.58, 0.15), shirtMat);
  rA.position.y = -0.26;
  const knife = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.36, 0.07), steelMat);
  knife.position.set(0, -0.56, 0.15);
  knife.rotation.x = Math.PI / 2;
  rightArm.add(rA, knife);

  group.add(leftLeg, rightLeg, torso, apron, head, stache, cap, visor, leftArm, rightArm);
  return { group, leftArm, rightArm, leftLeg, rightLeg };
}

export function createArmenianNpc(variant: 0 | 1): NpcRig {
  const group = new THREE.Group();
  const jacketMat = new THREE.MeshStandardMaterial({
    color: variant === 0 ? 0x18181b : 0x3b2417,
    roughness: 0.45,
    metalness: 0.15,
  });
  const shirtMat = new THREE.MeshStandardMaterial({
    color: variant === 0 ? 0xf8fafc : 0x1e293b,
    roughness: 0.8,
  });
  const pantsMat = new THREE.MeshStandardMaterial({ color: 0x111827, roughness: 0.88 });
  const skinMat = new THREE.MeshStandardMaterial({ color: 0xd19a76, roughness: 0.72 });
  const hairMat = new THREE.MeshStandardMaterial({ color: 0x09090b, roughness: 0.85 });
  const goldMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, metalness: 0.9, roughness: 0.2 });

  const leftLeg = new THREE.Mesh(new THREE.BoxGeometry(0.17, 0.72, 0.19), pantsMat);
  leftLeg.position.set(-0.13, 0.36, 0);
  const rightLeg = new THREE.Mesh(new THREE.BoxGeometry(0.17, 0.72, 0.19), pantsMat);
  rightLeg.position.set(0.13, 0.36, 0);

  const torso = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.76, 0.31), jacketMat);
  torso.position.set(0, 1.1, 0);
  torso.castShadow = true;
  const shirtV = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.52, 0.04), shirtMat);
  shirtV.position.set(0, 1.18, 0.155);
  const chain = new THREE.Mesh(new THREE.TorusGeometry(0.1, 0.015, 6, 12, Math.PI), goldMat);
  chain.position.set(0, 1.38, 0.17);
  chain.rotation.z = Math.PI;

  const head = new THREE.Mesh(new THREE.SphereGeometry(0.2, 12, 12), skinMat);
  head.position.set(0, 1.66, 0);
  const hair = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.11, 0.3), hairMat);
  hair.position.set(0, 1.81, -0.01);
  const beard = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.13, 0.12), hairMat);
  beard.position.set(0, 1.56, 0.15);
  const shades = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.06, 0.04), hairMat);
  shades.position.set(0, 1.69, 0.19);

  const leftArm = new THREE.Group();
  leftArm.position.set(-0.35, 1.42, 0);
  const lA = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.6, 0.15), jacketMat);
  lA.position.y = -0.28;
  leftArm.add(lA);

  const rightArm = new THREE.Group();
  rightArm.position.set(0.35, 1.42, 0);
  const rA = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.6, 0.15), jacketMat);
  rA.position.y = -0.28;
  rightArm.add(rA);

  group.add(leftLeg, rightLeg, torso, shirtV, chain, head, hair, beard, shades, leftArm, rightArm);
  return { group, leftArm, rightArm, leftLeg, rightLeg };
}

export function createDirtyProletarkaHouse(textures: ProceduralTextures, roofHex = 0x3b2f2f): THREE.Group {
  const group = new THREE.Group();
  const wallMat = new THREE.MeshStandardMaterial({
    map: textures.izbaLog,
    color: 0x78716c,
    roughness: 0.96,
  });
  const dirtMat = new THREE.MeshStandardMaterial({ color: 0x3f2e1e, roughness: 0.98 });
  const plankMat = new THREE.MeshStandardMaterial({ map: textures.woodPlank, color: 0x57534e, roughness: 0.95 });
  const roofMat = new THREE.MeshStandardMaterial({ color: roofHex, roughness: 0.9 });
  const glassMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.55 });

  const base = new THREE.Mesh(new THREE.BoxGeometry(7.2, 0.28, 6.2), dirtMat);
  base.position.set(0, 0.14, 0);
  const body = new THREE.Mesh(new THREE.BoxGeometry(6.8, 2.85, 5.8), wallMat);
  body.position.set(0, 1.7, 0);
  body.castShadow = true;

  // Mud & soot blotches near foundation
  [-2.2, 0.8, 2.4].forEach((mx) => {
    const blotch = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.65, 0.04), dirtMat);
    blotch.position.set(mx, 0.62, 2.91);
    group.add(blotch);
  });

  // Door + boarded windows
  const door = new THREE.Mesh(new THREE.BoxGeometry(1.02, 2.05, 0.08), plankMat);
  door.position.set(-1.3, 1.3, 2.91);
  [-0.2, 1.8].forEach((wx) => {
    const win = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.98, 0.08), glassMat);
    win.position.set(wx, 1.78, 2.91);
    const board = new THREE.Mesh(new THREE.BoxGeometry(1.32, 0.14, 0.1), plankMat);
    board.position.set(wx, 1.75, 2.94);
    board.rotation.z = wx > 0 ? 0.24 : -0.18;
    group.add(win, board);
  });

  // Gable roof + trash bags outside
  const gableGeo = makeGableRoofTriGeo(6.0, 1.75, 6.84);
  const gables = new THREE.Mesh(gableGeo, wallMat);
  gables.position.set(0, 3.12, 0);
  const slopeF = new THREE.Mesh(new THREE.BoxGeometry(7.35, 0.14, 3.65), roofMat);
  slopeF.position.set(0, 4.02, 1.56);
  slopeF.rotation.x = 0.52;
  slopeF.castShadow = true;
  const slopeB = new THREE.Mesh(new THREE.BoxGeometry(7.35, 0.14, 3.65), roofMat);
  slopeB.position.set(0, 4.02, -1.56);
  slopeB.rotation.x = -0.52;
  slopeB.castShadow = true;

  // Rusty trash barrel & overflowing bags beside porch + crooked chimney & rickety side fence
  const bagMat = new THREE.MeshStandardMaterial({ color: 0x18181b, roughness: 0.78 });
  const ironMat = new THREE.MeshStandardMaterial({ color: 0x52525b, roughness: 0.75, metalness: 0.5 });
  const bag1 = new THREE.Mesh(new THREE.DodecahedronGeometry(0.36, 0), bagMat);
  bag1.position.set(2.8, 0.34, 3.25);
  const bag2 = new THREE.Mesh(new THREE.DodecahedronGeometry(0.29, 0), bagMat);
  bag2.position.set(3.25, 0.28, 3.05);
  const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.34, 0.92, 10), ironMat);
  barrel.position.set(-3.1, 0.46, 3.15);
  const chimney = new THREE.Mesh(new THREE.BoxGeometry(0.46, 1.15, 0.46), dirtMat);
  chimney.position.set(1.6, 4.75, -0.8);
  chimney.rotation.z = -0.06;
  const fenceRail = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.1, 0.06), plankMat);
  fenceRail.position.set(-4.3, 0.85, 2.7);
  [-5.35, -4.4, -3.5].forEach((px) => {
    const fp = new THREE.Mesh(new THREE.BoxGeometry(0.1, 1.18, 0.1), plankMat);
    fp.position.set(px, 0.59, 2.7);
    group.add(fp);
  });

  group.add(base, body, door, gables, slopeF, slopeB, bag1, bag2, barrel, chimney, fenceRail);
  return group;
}

export function createDaewooLanosBlack(): {
  group: THREE.Group;
  bodyGroup: THREE.Group;
  headlightL: THREE.SpotLight;
  headlightR: THREE.SpotLight;
  wheels: THREE.Group[];
  steerPivots: THREE.Group[];
} {
  const group = new THREE.Group();
  const blackMat = new THREE.MeshStandardMaterial({ color: 0x0b0d12, roughness: 0.24, metalness: 0.62 });
  const trimMat = new THREE.MeshStandardMaterial({ color: 0x18181b, roughness: 0.85 });
  const chromeMat = new THREE.MeshStandardMaterial({ color: 0xe4e4e7, roughness: 0.18, metalness: 0.9 });
  const glassMat = makeRealisticGlassMat(0x64748b, 0.45);
  const tireMat = new THREE.MeshStandardMaterial({ color: 0x111113, roughness: 0.92 });
  const alloyMat = new THREE.MeshStandardMaterial({ color: 0xa1a1aa, roughness: 0.35, metalness: 0.75 });
  const headGlow = new THREE.MeshStandardMaterial({ color: 0xfffbeb, emissive: 0xfef08a, emissiveIntensity: 1.0 });
  const tailGlow = new THREE.MeshStandardMaterial({ color: 0xdc2626, emissive: 0xb91c1c, emissiveIntensity: 0.9 });

  const chassis = new THREE.Mesh(new THREE.BoxGeometry(1.72, 0.52, 4.08), blackMat);
  chassis.position.set(0, 0.54, 0);
  chassis.castShadow = true;

  // Rounded Lanos sloping hood & short trunk
  const hood = new THREE.Mesh(new THREE.BoxGeometry(1.64, 0.14, 1.18), blackMat);
  hood.position.set(0, 0.84, 1.38);
  hood.rotation.x = 0.09;
  const trunk = new THREE.Mesh(new THREE.BoxGeometry(1.62, 0.16, 0.72), blackMat);
  trunk.position.set(0, 0.87, -1.65);

  // Characteristic 3-part Daewoo Lanos smile grille
  const grilleMid = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.2, 0.08), chromeMat);
  grilleMid.position.set(0, 0.68, 2.04);
  [-0.36, 0.36].forEach((gx) => {
    const sideGrille = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.16, 0.08), trimMat);
    sideGrille.position.set(gx, 0.68, 2.04);
    group.add(sideGrille);
  });

  // Rounded cabin roof & glasshouse
  const roof = new THREE.Mesh(new THREE.BoxGeometry(1.48, 0.09, 1.65), blackMat);
  roof.position.set(0, 1.44, -0.2);
  roof.castShadow = true;

  const windshield = new THREE.Mesh(new THREE.BoxGeometry(1.42, 0.54, 0.04), glassMat);
  windshield.position.set(0, 1.18, 0.74);
  windshield.rotation.x = -0.46;
  const rearGlass = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.52, 0.04), glassMat);
  rearGlass.position.set(0, 1.18, -1.16);
  rearGlass.rotation.x = 0.44;
  [-0.74, 0.74].forEach((sx) => {
    const sg = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.44, 1.68), glassMat);
    sg.position.set(sx, 1.18, -0.2);
    const bumpTrim = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.05, 2.8), trimMat);
    bumpTrim.position.set(sx > 0 ? 0.87 : -0.87, 0.58, 0);
    group.add(sg, bumpTrim);
  });

  const frontBumper = new THREE.Mesh(new THREE.BoxGeometry(1.76, 0.22, 0.24), blackMat);
  frontBumper.position.set(0, 0.4, 2.04);
  const rearBumper = new THREE.Mesh(new THREE.BoxGeometry(1.76, 0.22, 0.24), blackMat);
  rearBumper.position.set(0, 0.42, -2.04);

  [-0.6, 0.6].forEach((lx) => {
    const hl = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.16, 0.08), headGlow);
    hl.position.set(lx, 0.68, 2.04);
    const tl = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.2, 0.08), tailGlow);
    tl.position.set(lx, 0.7, -2.04);
    group.add(hl, tl);
  });

  const wheels: THREE.Group[] = [];
  const steerPivots: THREE.Group[] = [];
  const wCoords: [number, number, boolean][] = [
    [-0.84, 1.26, true],
    [0.84, 1.26, true],
    [-0.84, -1.26, false],
    [0.84, -1.26, false],
  ];
  wCoords.forEach(([wx, wz, isFront]) => {
    const sp = new THREE.Group();
    sp.position.set(wx, 0.31, wz);
    const wg = new THREE.Group();
    const tire = new THREE.Mesh(new THREE.CylinderGeometry(0.31, 0.31, 0.2, 16), tireMat);
    tire.rotation.z = Math.PI / 2;
    tire.castShadow = true;
    const rim = new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.19, 0.21, 12), alloyMat);
    rim.rotation.z = Math.PI / 2;
    wg.add(tire, rim);
    sp.add(wg);
    wheels.push(wg);
    if (isFront) steerPivots.push(sp);
    group.add(sp);
  });

  const headlightL = new THREE.SpotLight(0xfffbeb, 0, 26, Math.PI / 5, 0.4, 1.2);
  headlightL.position.set(-0.6, 0.68, 2.15);
  const tL = new THREE.Object3D();
  tL.position.set(-0.6, 0.2, 12);
  group.add(tL);
  headlightL.target = tL;

  const headlightR = new THREE.SpotLight(0xfffbeb, 0, 26, Math.PI / 5, 0.4, 1.2);
  headlightR.position.set(0.6, 0.68, 2.15);
  const tR = new THREE.Object3D();
  tR.position.set(0.6, 0.2, 12);
  group.add(tR);
  headlightR.target = tR;

  group.add(chassis, hood, trunk, grilleMid, roof, windshield, rearGlass, frontBumper, rearBumper, headlightL, headlightR);
  const bodyGroup = new THREE.Group();
  const wAnc = new Set(wheels.map((w) => w.parent));
  const statics = group.children.filter((c) => !wAnc.has(c) && c !== headlightL && c !== headlightR && c !== tL && c !== tR);
  statics.forEach((c) => bodyGroup.add(c));
  group.add(bodyGroup);
  return { group, bodyGroup, headlightL, headlightR, wheels, steerPivots };
}

export function createVaz2109Rotten(textures: ProceduralTextures): {
  group: THREE.Group;
  bodyGroup: THREE.Group;
  headlightL: THREE.SpotLight;
  headlightR: THREE.SpotLight;
  wheels: THREE.Group[];
  steerPivots: THREE.Group[];
} {
  const group = new THREE.Group();
  const bodyMat = new THREE.MeshStandardMaterial({ map: textures.rustyVazTex, roughness: 0.78, metalness: 0.22 });
  const rustMat = new THREE.MeshStandardMaterial({ color: 0x7c2d12, roughness: 0.94, metalness: 0.15 });
  const plasticMat = new THREE.MeshStandardMaterial({ color: 0x1c1917, roughness: 0.88 });
  const glassMat = makeRealisticGlassMat(0x94a3b8, 0.44);
  const tireMat = new THREE.MeshStandardMaterial({ color: 0x111113, roughness: 0.92 });
  const rimMat = new THREE.MeshStandardMaterial({ color: 0x78716c, roughness: 0.65, metalness: 0.45 });
  const headGlow = new THREE.MeshStandardMaterial({ color: 0xfef3c7, emissive: 0xfde047, emissiveIntensity: 0.85 });
  const tailGlow = new THREE.MeshStandardMaterial({ color: 0xdc2626, emissive: 0x991b1b, emissiveIntensity: 0.8 });

  // Angular wedge VAZ-2109 5-door hatchback body
  const chassis = new THREE.Mesh(new THREE.BoxGeometry(1.74, 0.54, 4.02), bodyMat);
  chassis.position.set(0, 0.55, 0);
  chassis.castShadow = true;
  const hood = new THREE.Mesh(new THREE.BoxGeometry(1.66, 0.11, 1.24), bodyMat);
  hood.position.set(0, 0.84, 1.32);
  hood.rotation.x = 0.06;

  // Hatchback roof + sloped tailgate
  const roof = new THREE.Mesh(new THREE.BoxGeometry(1.52, 0.08, 1.98), bodyMat);
  roof.position.set(0, 1.44, -0.34);
  roof.castShadow = true;

  const windshield = new THREE.Mesh(new THREE.BoxGeometry(1.44, 0.54, 0.04), glassMat);
  windshield.position.set(0, 1.18, 0.72);
  windshield.rotation.x = -0.4;
  const hatchGlass = new THREE.Mesh(new THREE.BoxGeometry(1.44, 0.62, 0.05), glassMat);
  hatchGlass.position.set(0, 1.16, -1.62);
  hatchGlass.rotation.x = 0.58;
  [-0.75, 0.75].forEach((sx) => {
    const sg = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.46, 2.02), glassMat);
    sg.position.set(sx, 1.18, -0.36);
    // Rusted out rocker panels (пороги) & wheel-arch rot patches!
    const rustSill = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.14, 2.2), rustMat);
    rustSill.position.set(sx > 0 ? 0.87 : -0.87, 0.32, 0);
    const rustPatch = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.24, 0.48), rustMat);
    rustPatch.position.set(sx > 0 ? 0.88 : -0.88, 0.54, -1.22);
    group.add(sg, rustSill, rustPatch);
  });

  // Classic 2109 unpainted dark plastic grille & sagging bumpers
  const grille = new THREE.Mesh(new THREE.BoxGeometry(0.96, 0.22, 0.08), plasticMat);
  grille.position.set(0, 0.69, 2.01);
  const frontBumper = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.18, 0.22), plasticMat);
  frontBumper.position.set(0, 0.39, 2.02);
  frontBumper.rotation.z = 0.03; // slightly crooked from age
  const rearBumper = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.18, 0.22), plasticMat);
  rearBumper.position.set(0, 0.41, -2.02);

  [-0.64, 0.64].forEach((lx) => {
    const hl = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.18, 0.07), headGlow);
    hl.position.set(lx, 0.69, 2.01);
    const tl = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.18, 0.07), tailGlow);
    tl.position.set(lx, 0.68, -2.01);
    group.add(hl, tl);
  });

  const wheels: THREE.Group[] = [];
  const steerPivots: THREE.Group[] = [];
  [
    [-0.84, 1.24, true],
    [0.84, 1.24, true],
    [-0.84, -1.24, false],
    [0.84, -1.24, false],
  ].forEach(([wx, wz, isFront]) => {
    const sp = new THREE.Group();
    sp.position.set(wx as number, 0.31, wz as number);
    const wg = new THREE.Group();
    const tire = new THREE.Mesh(new THREE.CylinderGeometry(0.31, 0.31, 0.2, 14), tireMat);
    tire.rotation.z = Math.PI / 2;
    tire.castShadow = true;
    const rim = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 0.21, 10), rimMat);
    rim.rotation.z = Math.PI / 2;
    wg.add(tire, rim);
    sp.add(wg);
    wheels.push(wg);
    if (isFront) steerPivots.push(sp);
    group.add(sp);
  });

  const headlightL = new THREE.SpotLight(0xfef3c7, 0, 22, Math.PI / 5, 0.4, 1.2);
  headlightL.position.set(-0.64, 0.69, 2.1);
  const tL = new THREE.Object3D();
  tL.position.set(-0.64, 0.2, 11);
  group.add(tL);
  headlightL.target = tL;

  const headlightR = new THREE.SpotLight(0xfef3c7, 0, 22, Math.PI / 5, 0.4, 1.2);
  headlightR.position.set(0.64, 0.69, 2.1);
  const tR = new THREE.Object3D();
  tR.position.set(0.64, 0.2, 11);
  group.add(tR);
  headlightR.target = tR;

  group.add(chassis, hood, roof, windshield, hatchGlass, grille, frontBumper, rearBumper, headlightL, headlightR);
  const bodyGroup = new THREE.Group();
  const wAnc = new Set(wheels.map((w) => w.parent));
  const statics = group.children.filter((c) => !wAnc.has(c) && c !== headlightL && c !== headlightR && c !== tL && c !== tR);
  statics.forEach((c) => bodyGroup.add(c));
  group.add(bodyGroup);
  return { group, bodyGroup, headlightL, headlightR, wheels, steerPivots };
}

export function createVaz2110FourK(textures: ProceduralTextures): {
  group: THREE.Group;
  bodyGroup: THREE.Group;
  headlightL: THREE.SpotLight;
  headlightR: THREE.SpotLight;
  wheels: THREE.Group[];
  steerPivots: THREE.Group[];
} {
  const group = new THREE.Group();
  const paintMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.28, metalness: 0.58 });
  const trimMat = new THREE.MeshStandardMaterial({ color: 0x18181b, roughness: 0.85 });
  const tintGlassMat = makeRealisticGlassMat(0x0f172a, 0.72);
  const tireMat = new THREE.MeshStandardMaterial({ color: 0x111113, roughness: 0.92 });
  const alloyMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.3, metalness: 0.82 });
  const headGlow = new THREE.MeshStandardMaterial({ color: 0xfffbeb, emissive: 0xe0f2fe, emissiveIntensity: 1.05 });
  const tailGlow = new THREE.MeshStandardMaterial({ color: 0xdc2626, emissive: 0xb91c1c, emissiveIntensity: 0.95 });

  // Streamlined 1990s/2000s VAZ-2110 ("Десятка") rounded sedan body
  const chassis = new THREE.Mesh(new THREE.BoxGeometry(1.76, 0.54, 4.24), paintMat);
  chassis.position.set(0, 0.56, 0);
  chassis.castShadow = true;
  const hood = new THREE.Mesh(new THREE.BoxGeometry(1.68, 0.14, 1.22), paintMat);
  hood.position.set(0, 0.84, 1.44);
  hood.rotation.x = 0.08;
  const trunk = new THREE.Mesh(new THREE.BoxGeometry(1.66, 0.18, 0.82), paintMat);
  trunk.position.set(0, 0.89, -1.66);

  const roof = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.09, 1.72), paintMat);
  roof.position.set(0, 1.45, -0.18);
  roof.castShadow = true;

  const windshield = new THREE.Mesh(new THREE.BoxGeometry(1.42, 0.54, 0.04), tintGlassMat);
  windshield.position.set(0, 1.19, 0.78);
  windshield.rotation.x = -0.48;
  const rearWindow = new THREE.Mesh(new THREE.BoxGeometry(1.42, 0.52, 0.04), tintGlassMat);
  rearWindow.position.set(0, 1.19, -1.16);
  rearWindow.rotation.x = 0.45;

  // Big crisp "4К" decal on rear windshield & side quarter!
  const decalMat = new THREE.MeshStandardMaterial({ map: textures.fourKSticker, roughness: 0.35 });
  const rearDecal = new THREE.Mesh(new THREE.PlaneGeometry(0.95, 0.34), decalMat);
  rearDecal.position.set(0, 1.24, -1.21);
  rearDecal.rotation.x = -0.45;
  rearDecal.rotation.y = Math.PI;
  const frontBanner = new THREE.Mesh(new THREE.PlaneGeometry(0.86, 0.24), decalMat);
  frontBanner.position.set(0, 1.38, 0.65);
  frontBanner.rotation.x = -0.48;

  // Visible subwoofer box behind rear glass
  const subBox = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.24, 0.32), trimMat);
  subBox.position.set(0, 0.96, -1.0);

  [-0.75, 0.75].forEach((sx) => {
    const sg = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.44, 1.7), tintGlassMat);
    sg.position.set(sx, 1.18, -0.18);
    group.add(sg);
  });

  const frontBumper = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.22, 0.24), paintMat);
  frontBumper.position.set(0, 0.4, 2.12);
  const rearBumper = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.22, 0.24), paintMat);
  rearBumper.position.set(0, 0.42, -2.12);

  [-0.62, 0.62].forEach((lx) => {
    const hl = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.15, 0.08), headGlow);
    hl.position.set(lx, 0.68, 2.12);
    const tl = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.18, 0.08), tailGlow);
    tl.position.set(lx, 0.72, -2.12);
    group.add(hl, tl);
  });

  const wheels: THREE.Group[] = [];
  const steerPivots: THREE.Group[] = [];
  [
    [-0.85, 1.3, true],
    [0.85, 1.3, true],
    [-0.85, -1.3, false],
    [0.85, -1.3, false],
  ].forEach(([wx, wz, isFront]) => {
    const sp = new THREE.Group();
    sp.position.set(wx as number, 0.31, wz as number);
    const wg = new THREE.Group();
    const tire = new THREE.Mesh(new THREE.CylinderGeometry(0.31, 0.31, 0.21, 16), tireMat);
    tire.rotation.z = Math.PI / 2;
    tire.castShadow = true;
    const rim = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.22, 12), alloyMat);
    rim.rotation.z = Math.PI / 2;
    wg.add(tire, rim);
    sp.add(wg);
    wheels.push(wg);
    if (isFront) steerPivots.push(sp);
    group.add(sp);
  });

  const headlightL = new THREE.SpotLight(0xe0f2fe, 0, 26, Math.PI / 5, 0.4, 1.2);
  headlightL.position.set(-0.62, 0.68, 2.22);
  const tL = new THREE.Object3D();
  tL.position.set(-0.62, 0.2, 12);
  group.add(tL);
  headlightL.target = tL;

  const headlightR = new THREE.SpotLight(0xe0f2fe, 0, 26, Math.PI / 5, 0.4, 1.2);
  headlightR.position.set(0.62, 0.68, 2.22);
  const tR = new THREE.Object3D();
  tR.position.set(0.62, 0.2, 12);
  group.add(tR);
  headlightR.target = tR;

  group.add(
    chassis,
    hood,
    trunk,
    roof,
    windshield,
    rearWindow,
    rearDecal,
    frontBanner,
    subBox,
    frontBumper,
    rearBumper,
    headlightL,
    headlightR
  );
  const bodyGroup = new THREE.Group();
  const wAnc = new Set(wheels.map((w) => w.parent));
  const statics = group.children.filter((c) => !wAnc.has(c) && c !== headlightL && c !== headlightR && c !== tL && c !== tR);
  statics.forEach((c) => bodyGroup.add(c));
  group.add(bodyGroup);
  return { group, bodyGroup, headlightL, headlightR, wheels, steerPivots };
}

// 2-Hectare Agricultural Crop Field (142m x 142m = 20,164 m² = 2.02 ha, rendered with a single InstancedMesh draw call!)
export function createProletarkaCropField(textures: ProceduralTextures): THREE.Group {
  const group = new THREE.Group();
  const size = 142;

  const soilMat = new THREE.MeshStandardMaterial({
    map: textures.fieldCropTex,
    roughness: 0.96,
  });
  const soilPlane = new THREE.Mesh(new THREE.PlaneGeometry(size, size), soilMat);
  soilPlane.rotation.x = -Math.PI / 2;
  soilPlane.position.y = 0.03;
  soilPlane.receiveShadow = true;

  // Perimeter wooden fence posts along north road edge + corner markers
  const postMat = new THREE.MeshStandardMaterial({ map: textures.woodPlank, roughness: 0.9 });
  const cropMat = new THREE.MeshStandardMaterial({ color: 0xca8a04, roughness: 0.85 });

  // Single instanced mesh of golden wheat sheaves distributed across the 2 hectares
  const count = 1350;
  const sheafGeo = new THREE.ConeGeometry(0.42, 1.05, 5);
  sheafGeo.translate(0, 0.52, 0);
  const inst = new THREE.InstancedMesh(sheafGeo, cropMat, count);
  inst.receiveShadow = true;

  const dummy = new THREE.Object3D();
  const cols = 38;
  const rows = Math.ceil(count / cols);
  let idx = 0;
  for (let r = 0; r < rows && idx < count; r++) {
    for (let c = 0; c < cols && idx < count; c++) {
      const jitterX = Math.sin(r * 13.7 + c * 7.1) * 0.95;
      const jitterZ = Math.cos(r * 9.3 + c * 17.5) * 0.95;
      const x = -size * 0.47 + (c / (cols - 1)) * (size * 0.94) + jitterX;
      const z = -size * 0.47 + (r / (rows - 1)) * (size * 0.94) + jitterZ;
      dummy.position.set(x, 0.02, z);
      dummy.rotation.y = (r * 0.7 + c * 1.1) % (Math.PI * 2);
      const sc = 0.8 + ((r * 3 + c * 5) % 5) * 0.11;
      dummy.scale.set(sc * 1.15, sc, sc * 1.15);
      dummy.updateMatrix();
      inst.setMatrixAt(idx++, dummy.matrix);
    }
  }
  inst.instanceMatrix.needsUpdate = true;

  // Wooden "ПОЛЕ 2 ГЕКТАРА" signboard + north rail fence + scarecrow + hay bales + water cistern & rusted plow
  const fenceZ = -size * 0.5 + 0.4;
  for (let fx = -size * 0.48; fx <= size * 0.48; fx += 9.5) {
    if (Math.abs(fx) < 4.5) continue;
    const fPost = new THREE.Mesh(new THREE.BoxGeometry(0.14, 1.15, 0.14), postMat);
    fPost.position.set(fx, 0.57, fenceZ);
    group.add(fPost);
  }
  const railW = size * 0.46 - 4.5;
  [-1, 1].forEach((side) => {
    const rTop = new THREE.Mesh(new THREE.BoxGeometry(railW, 0.08, 0.06), postMat);
    rTop.position.set(side * (4.5 + railW * 0.5), 0.92, fenceZ);
    const rLow = new THREE.Mesh(new THREE.BoxGeometry(railW, 0.08, 0.06), postMat);
    rLow.position.set(side * (4.5 + railW * 0.5), 0.48, fenceZ);
    group.add(rTop, rLow);
  });

  // Hay bales & rusted water cistern near field entrance
  const hayMat = new THREE.MeshStandardMaterial({ map: textures.hayStraw, roughness: 0.95 });
  const rustMat = new THREE.MeshStandardMaterial({ color: 0x7c2d12, roughness: 0.88, metalness: 0.35 });
  [
    [-8.5, 0.85, -size * 0.5 + 4.2],
    [-10.4, 0.85, -size * 0.5 + 4.4],
    [-9.4, 2.35, -size * 0.5 + 4.3],
  ].forEach(([hx, hy, hz]) => {
    const bale = new THREE.Mesh(new THREE.CylinderGeometry(0.85, 0.85, 1.3, 12), hayMat);
    bale.rotation.z = Math.PI / 2;
    bale.position.set(hx, hy, hz);
    group.add(bale);
  });
  const cistern = new THREE.Mesh(new THREE.CylinderGeometry(1.05, 1.05, 3.1, 12), rustMat);
  cistern.rotation.z = Math.PI / 2;
  cistern.position.set(8.5, 1.35, -size * 0.5 + 3.8);
  const cisternLegL = new THREE.Mesh(new THREE.BoxGeometry(0.35, 0.8, 1.4), postMat);
  cisternLegL.position.set(7.4, 0.4, -size * 0.5 + 3.8);
  const cisternLegR = new THREE.Mesh(new THREE.BoxGeometry(0.35, 0.8, 1.4), postMat);
  cisternLegR.position.set(9.6, 0.4, -size * 0.5 + 3.8);
  group.add(cistern, cisternLegL, cisternLegR);

  // Scarecrow standing out among the wheat sheaves
  const scPole = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.08, 2.35, 6), postMat);
  scPole.position.set(-14, 1.18, -size * 0.5 + 18);
  const scArms = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.09, 0.09), postMat);
  scArms.position.set(-14, 1.78, -size * 0.5 + 18);
  const scCoat = new THREE.Mesh(
    new THREE.BoxGeometry(0.65, 0.85, 0.24),
    new THREE.MeshStandardMaterial({ color: 0x3b82f6, roughness: 0.9 })
  );
  scCoat.position.set(-14, 1.55, -size * 0.5 + 18);
  const scHead = new THREE.Mesh(new THREE.SphereGeometry(0.24, 8, 8), hayMat);
  scHead.position.set(-14, 2.18, -size * 0.5 + 18);
  group.add(scPole, scArms, scCoat, scHead);

  const postL = new THREE.Mesh(new THREE.BoxGeometry(0.14, 2.2, 0.14), postMat);
  postL.position.set(-1.3, 1.1, -size * 0.5 + 0.6);
  const postR = new THREE.Mesh(new THREE.BoxGeometry(0.14, 2.2, 0.14), postMat);
  postR.position.set(1.3, 1.1, -size * 0.5 + 0.6);
  const fieldSign = makeFramedSign(
    2.9,
    0.85,
    0.12,
    new THREE.MeshStandardMaterial({ map: textures.proletarkaFieldSign, roughness: 0.55 }),
    0x451a03
  );
  fieldSign.group.position.set(0, 1.85, -size * 0.5 + 0.6);
  fieldSign.group.rotation.y = Math.PI;

  group.add(soilPlane, inst, postL, postR, fieldSign.group);
  return group;
}

// ============================================================================
// SELPO INFRASTRUCTURE: OUTSKIRTS HYDRO-TRANSFORMER, WALK-IN ELECTRICIAN BOOTH, VODOKANAL + STANDALONE BURST PIPE, PISKLYA HOUSE, PROLETARKA PRITON #2
// ============================================================================

export function createHydroTransformer(textures: ProceduralTextures): THREE.Group {
  const group = new THREE.Group();
  const concreteMat = new THREE.MeshStandardMaterial({ color: 0x64748b, roughness: 0.92 });
  const tankMat = new THREE.MeshStandardMaterial({ color: 0x1d4ed8, roughness: 0.42, metalness: 0.55 });
  const finMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.48, metalness: 0.68 });
  const steelMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.35, metalness: 0.78 });
  const ceramicMat = new THREE.MeshStandardMaterial({ color: 0xb45309, roughness: 0.24, metalness: 0.1 });
  const copperMat = new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.32, metalness: 0.85 });
  const fenceMat = new THREE.MeshStandardMaterial({ color: 0xeab308, roughness: 0.58, metalness: 0.42 });

  const pad = new THREE.Mesh(new THREE.BoxGeometry(5.6, 0.18, 4.8), concreteMat);
  pad.position.set(0, 0.09, 0);
  pad.receiveShadow = true;

  // Main hydro-cooled oil transformer tank + heavy steel ribs
  const tank = new THREE.Mesh(new THREE.BoxGeometry(2.7, 2.35, 1.95), tankMat);
  tank.position.set(0, 1.36, 0);
  tank.castShadow = true;

  // Cooling radiator fins along front/back & cooling fan cowls + conservator drum
  for (let fx = -1.05; fx <= 1.06; fx += 0.21) {
    const finF = new THREE.Mesh(new THREE.BoxGeometry(0.06, 1.9, 0.3), finMat);
    finF.position.set(fx, 1.32, 1.12);
    const finB = new THREE.Mesh(new THREE.BoxGeometry(0.06, 1.9, 0.3), finMat);
    finB.position.set(fx, 1.32, -1.12);
    group.add(finF, finB);
  }
  [-0.65, 0.65].forEach((fx) => {
    const fanCowl = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.16, 10), finMat);
    fanCowl.rotation.x = Math.PI / 2;
    fanCowl.position.set(fx, 1.32, 1.28);
    group.add(fanCowl);
  });

  const conservator = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.35, 2.05, 12), tankMat);
  conservator.rotation.z = Math.PI / 2;
  conservator.position.set(-0.2, 2.94, -0.36);

  // Oil pressure gauge box + indicator lamp
  const gaugeBox = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.48, 0.18), steelMat);
  gaugeBox.position.set(1.42, 1.55, 0.35);
  const gaugeLed = new THREE.Mesh(
    new THREE.SphereGeometry(0.06, 8, 8),
    new THREE.MeshStandardMaterial({ color: 0x22c55e, emissive: 0x16a34a, emissiveIntensity: 1.4 })
  );
  gaugeLed.position.set(1.42, 1.86, 0.35);

  // Tall HV Steel H-Frame Portal Gantry reaching y = 6.1m so overhead wires terminate directly into it!
  [-1.95, 1.95].forEach((gx) => {
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.18, 6.2, 0.18), steelMat);
    leg.position.set(gx, 3.1, 0.4);
    leg.castShadow = true;
    const brace = new THREE.Mesh(new THREE.BoxGeometry(0.1, 1.2, 0.1), steelMat);
    brace.position.set(gx > 0 ? gx - 0.35 : gx + 0.35, 5.55, 0.4);
    brace.rotation.z = gx > 0 ? 0.65 : -0.65;
    group.add(leg, brace);
  });
  const gantryCrossbar = new THREE.Mesh(new THREE.BoxGeometry(4.4, 0.18, 0.22), steelMat);
  gantryCrossbar.position.set(0, 6.1, 0.4);
  gantryCrossbar.castShadow = true;

  // Suspended HV ceramic insulator strings at x = -0.55 & +0.55 (exact match to utility pole wires!) + copper drops to transformer bushings
  [-0.55, 0.55].forEach((bx) => {
    const hangIns = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.13, 0.82, 10), ceramicMat);
    hangIns.position.set(bx, 5.65, 0.4);
    const dropper = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 2.25, 6), copperMat);
    dropper.position.set(bx, 4.18, 0.4);
    group.add(hangIns, dropper);
  });

  // High-voltage ceramic bushings on top of tank
  [-0.55, 0, 0.55].forEach((bx) => {
    const ins = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.15, 0.72, 10), ceramicMat);
    ins.position.set(bx, 2.86, 0.4);
    const tip = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.28, 8), copperMat);
    tip.position.set(bx, 3.3, 0.4);
    group.add(ins, tip);
  });

  // Armored underground power conduits running left toward Electrician Booth (-X)
  [-0.35, 0.35].forEach((cz) => {
    const conduit = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 4.2, 8), finMat);
    conduit.rotation.z = Math.PI / 2;
    conduit.position.set(-2.9, 0.12, cz);
    group.add(conduit);
  });

  // Yellow safety bollards & perimeter hazard rails
  const postCoords: [number, number][] = [
    [-2.45, 2.05],
    [2.45, 2.05],
    [-2.45, -2.05],
    [2.45, -2.05],
  ];
  postCoords.forEach(([px, pz]) => {
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.075, 1.15, 8), fenceMat);
    post.position.set(px, 0.66, pz);
    group.add(post);
  });
  const railBack = new THREE.Mesh(new THREE.BoxGeometry(4.9, 0.08, 0.06), fenceMat);
  railBack.position.set(0, 1.05, -2.05);
  [-2.45, 2.45].forEach((rx) => {
    const railSide = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.08, 4.1), fenceMat);
    railSide.position.set(rx, 1.05, 0);
    group.add(railSide);
  });

  const signFramed = makeFramedSign(
    2.05,
    0.88,
    0.1,
    new THREE.MeshStandardMaterial({ map: textures.transformerSign, roughness: 0.45 }),
    0x78350f
  );
  signFramed.group.position.set(0, 1.48, 1.38);

  group.add(pad, tank, conservator, gaugeBox, gaugeLed, gantryCrossbar, railBack, signFramed.group);
  return group;
}

export function createElectricianBooth(textures: ProceduralTextures): {
  group: THREE.Group;
  roofGroup: THREE.Group;
  doorPivot: THREE.Group;
} {
  const group = new THREE.Group();
  const roofGroup = new THREE.Group();
  const wallMat = new THREE.MeshStandardMaterial({ color: 0x3b82f6, roughness: 0.65, metalness: 0.24 });
  const trimMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.62, metalness: 0.42 });
  const concreteMat = new THREE.MeshStandardMaterial({ color: 0x64748b, roughness: 0.92 });
  const roofMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.62, metalness: 0.45 });
  const woodMat = new THREE.MeshStandardMaterial({ map: textures.woodPlank, roughness: 0.86 });
  const glassMat = makeRealisticGlassMat(0xbae6fd, 0.42);
  const bottleGreenMat = new THREE.MeshStandardMaterial({ color: 0x15803d, roughness: 0.22, transparent: true, opacity: 0.9 });
  const bottleClearMat = new THREE.MeshStandardMaterial({ color: 0xe0f2fe, roughness: 0.18, transparent: true, opacity: 0.74 });
  const jarMat = new THREE.MeshStandardMaterial({ color: 0x84cc16, roughness: 0.35, transparent: true, opacity: 0.86 });

  // Concrete plinth + walkable floor at y = 0.14
  const floor = new THREE.Mesh(new THREE.BoxGeometry(4.5, 0.14, 3.9), concreteMat);
  floor.position.set(0, 0.07, 0);
  floor.receiveShadow = true;

  // Back & side walls (local cabin interior x: -2.05..+2.05, z: -1.75..+1.75)
  const backWall = new THREE.Mesh(new THREE.BoxGeometry(4.4, 2.75, 0.16), wallMat);
  backWall.position.set(0, 1.5, -1.82);
  backWall.castShadow = true;
  [-2.12, 2.12].forEach((sx) => {
    const sw = new THREE.Mesh(new THREE.BoxGeometry(0.16, 2.75, 3.8), wallMat);
    sw.position.set(sx, 1.5, 0);
    sw.castShadow = true;
    group.add(sw);
  });

  // Split South front wall (+Z at z = 1.82) around openable doorway x = [-1.45 .. -0.25]
  const fLeft = new THREE.Mesh(new THREE.BoxGeometry(0.75, 2.75, 0.16), wallMat);
  fLeft.position.set(-1.825, 1.5, 1.82);
  const fDoorTop = new THREE.Mesh(new THREE.BoxGeometry(1.22, 0.62, 0.16), wallMat);
  fDoorTop.position.set(-0.85, 2.57, 1.82);
  const fRightLow = new THREE.Mesh(new THREE.BoxGeometry(2.45, 0.98, 0.16), wallMat);
  fRightLow.position.set(0.975, 0.62, 1.82);
  const fRightTop = new THREE.Mesh(new THREE.BoxGeometry(2.45, 0.56, 0.16), wallMat);
  fRightTop.position.set(0.975, 2.6, 1.82);
  const fPostR = new THREE.Mesh(new THREE.BoxGeometry(0.45, 2.75, 0.16), wallMat);
  fPostR.position.set(1.975, 1.5, 1.82);
  const frontWin = new THREE.Mesh(new THREE.BoxGeometry(2.0, 1.22, 0.04), glassMat);
  frontWin.position.set(0.75, 1.72, 1.82);

  // Hinged exterior metal door with porthole glass
  const doorPivot = new THREE.Group();
  doorPivot.position.set(-1.44, 0.14, 1.82);
  const doorPanel = new THREE.Mesh(new THREE.BoxGeometry(1.16, 2.1, 0.08), trimMat);
  doorPanel.position.set(0.58, 1.05, 0);
  const doorGlass = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.54, 0.09), glassMat);
  doorGlass.position.set(0.58, 1.48, 0);
  const doorHandle = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.16, 0.14), new THREE.MeshStandardMaterial({ color: 0xeab308, metalness: 0.7 }));
  doorHandle.position.set(1.04, 1.0, 0.04);
  doorPivot.add(doorPanel, doorGlass, doorHandle);

  // Exterior entrance awning + outdoor wall fuse meter box + AC vent louvers
  const awning = new THREE.Mesh(new THREE.BoxGeometry(1.65, 0.09, 0.75), roofMat);
  awning.position.set(-0.85, 2.48, 2.22);
  awning.rotation.x = 0.2;
  const meterBox = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.72, 0.22), trimMat);
  meterBox.position.set(-2.28, 1.45, 0.25);

  // Interior High-Voltage Breaker Panels & Knife-Switch Cabinets on back wall!
  const panel1 = new THREE.Mesh(new THREE.BoxGeometry(1.25, 1.75, 0.34), trimMat);
  panel1.position.set(-1.15, 1.02, -1.52);
  [-1.48, -1.15, -0.82].forEach((lx, idx) => {
    const dial = new THREE.Mesh(
      new THREE.CylinderGeometry(0.08, 0.08, 0.04, 10),
      new THREE.MeshStandardMaterial({ color: 0xfef9c3, roughness: 0.4 })
    );
    dial.rotation.x = Math.PI / 2;
    dial.position.set(lx, 1.48, -1.34);
    const led = new THREE.Mesh(
      new THREE.SphereGeometry(0.032, 6, 6),
      new THREE.MeshStandardMaterial({
        color: idx === 1 ? 0xef4444 : 0x22c55e,
        emissive: idx === 1 ? 0xdc2626 : 0x16a34a,
        emissiveIntensity: 1.5,
      })
    );
    led.position.set(lx, 1.24, -1.34);
    group.add(dial, led);
  });

  // Interior Warm Ceiling Work Bulb
  const indoorBulb = new THREE.PointLight(0xfde68a, 1.6, 8, 1.6);
  indoorBulb.position.set(0.2, 2.45, -0.2);

  // ELECTRICIAN'S WOODEN DESK INSIDE BOOTH packed with bottles, pickles & radio!
  const tableTop = new THREE.Mesh(new THREE.BoxGeometry(1.85, 0.08, 0.92), woodMat);
  tableTop.position.set(0.75, 0.92, -0.45);
  [0.0, 1.5].forEach((tx) => {
    [-0.82, -0.08].forEach((tz) => {
      const leg = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.78, 0.08), woodMat);
      leg.position.set(tx, 0.53, tz);
      group.add(leg);
    });
  });
  const stool = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.52, 10), woodMat);
  stool.position.set(0.75, 0.4, 0.28);

  const bottleSpecs: [number, number, boolean, boolean][] = [
    [0.05, -0.58, true, false],
    [0.24, -0.32, false, false],
    [0.44, -0.62, true, false],
    [0.64, -0.38, false, false],
    [0.86, -0.56, true, false],
    [1.06, -0.28, false, true],
    [1.24, -0.54, true, false],
    [1.42, -0.36, true, false],
  ];
  bottleSpecs.forEach(([bx, bz, isGreen, tipped]) => {
    const bGrp = new THREE.Group();
    const bBody = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.22, 8), isGreen ? bottleGreenMat : bottleClearMat);
    bBody.position.y = 0.11;
    const bNeck = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.03, 0.09, 8), isGreen ? bottleGreenMat : bottleClearMat);
    bNeck.position.y = 0.26;
    bGrp.add(bBody, bNeck);
    bGrp.position.set(bx, 0.96, bz);
    if (tipped) {
      bGrp.rotation.z = Math.PI / 2;
      bGrp.position.y = 1.0;
    }
    group.add(bGrp);
  });
  const indoorJar = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.22, 10), jarMat);
  indoorJar.position.set(0.55, 1.07, -0.18);
  const indoorRadio = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.22, 0.16), trimMat);
  indoorRadio.position.set(1.36, 1.07, -0.68);

  // Removable RoofGroup + Framed Sign
  const roof = new THREE.Mesh(new THREE.BoxGeometry(4.85, 0.18, 4.35), roofMat);
  roof.position.set(0, 2.95, 0);
  roof.rotation.x = 0.05;
  roof.castShadow = true;
  const roofVent = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.22, 0.35, 8), trimMat);
  roofVent.position.set(-1.3, 3.16, -0.9);
  const signFramed = makeFramedSign(
    3.0,
    0.74,
    0.12,
    new THREE.MeshStandardMaterial({ map: textures.electricianSign, roughness: 0.48 }),
    0x1e293b
  );
  signFramed.group.position.set(0.15, 3.34, 1.98);
  roofGroup.add(roof, roofVent, signFramed.group);

  group.add(
    floor,
    backWall,
    fLeft,
    fDoorTop,
    fRightLow,
    fRightTop,
    fPostR,
    frontWin,
    doorPivot,
    awning,
    meterBox,
    panel1,
    indoorBulb,
    tableTop,
    stool,
    indoorJar,
    indoorRadio,
    roofGroup
  );
  return { group, roofGroup, doorPivot };
}

export function createVodokanalBooth(textures: ProceduralTextures): THREE.Group {
  const group = new THREE.Group();
  const wallMat = new THREE.MeshStandardMaterial({ color: 0x0284c7, roughness: 0.68, metalness: 0.2 });
  const brickBaseMat = new THREE.MeshStandardMaterial({ color: 0x64748b, roughness: 0.92 });
  const roofMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.62, metalness: 0.42 });
  const tankMat = new THREE.MeshStandardMaterial({ color: 0x0369a1, roughness: 0.42, metalness: 0.55 });
  const steelMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.35, metalness: 0.72 });
  const valveRedMat = new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.45, metalness: 0.3 });
  const woodMat = new THREE.MeshStandardMaterial({ map: textures.woodPlank, roughness: 0.88 });
  const glassMat = makeRealisticGlassMat(0xbae6fd, 0.4);
  const bottleGreenMat = new THREE.MeshStandardMaterial({ color: 0x16a34a, roughness: 0.22, transparent: true, opacity: 0.88 });
  const jarMat = new THREE.MeshStandardMaterial({ color: 0x84cc16, roughness: 0.35, transparent: true, opacity: 0.84 });

  const apron = new THREE.Mesh(new THREE.BoxGeometry(8.2, 0.1, 5.8), brickBaseMat);
  apron.position.set(-0.7, 0.05, 0.55);
  apron.receiveShadow = true;

  const plinth = new THREE.Mesh(new THREE.BoxGeometry(5.2, 0.42, 3.9), brickBaseMat);
  plinth.position.set(0.3, 0.21, 0);
  plinth.receiveShadow = true;

  const body = new THREE.Mesh(new THREE.BoxGeometry(5.0, 2.55, 3.7), wallMat);
  body.position.set(0.3, 1.69, 0);
  body.castShadow = true;

  const frontDoor = new THREE.Mesh(new THREE.BoxGeometry(1.05, 2.05, 0.1), roofMat);
  frontDoor.position.set(-1.15, 1.38, 1.86);
  const serviceWin = new THREE.Mesh(new THREE.BoxGeometry(1.65, 1.02, 0.08), glassMat);
  serviceWin.position.set(1.05, 1.8, 1.86);

  const roof = new THREE.Mesh(new THREE.BoxGeometry(5.5, 0.18, 4.35), roofMat);
  roof.position.set(0.3, 3.04, 0.05);
  roof.rotation.x = 0.05;
  roof.castShadow = true;
  const roofVent = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.34, 0.45, 10), steelMat);
  roofVent.position.set(-0.8, 3.28, -0.6);
  const amberBeacon = new THREE.Mesh(
    new THREE.CylinderGeometry(0.12, 0.14, 0.22, 10),
    new THREE.MeshStandardMaterial({ color: 0xf59e0b, emissive: 0xd97706, emissiveIntensity: 1.0 })
  );
  amberBeacon.position.set(1.9, 3.22, 1.55);

  // Horizontal blue pressurized water-accumulator tank on cradles beside pump house!
  const waterTank = new THREE.Mesh(new THREE.CylinderGeometry(0.75, 0.75, 2.95, 14), tankMat);
  waterTank.rotation.x = Math.PI / 2;
  waterTank.position.set(-3.35, 1.25, -0.15);
  waterTank.castShadow = true;
  [-1.0, 0.7].forEach((cz) => {
    const cradle = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.65, 0.24), brickBaseMat);
    cradle.position.set(-3.35, 0.38, cz);
    group.add(cradle);
  });
  const manifold = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 1.65, 10), steelMat);
  manifold.rotation.z = Math.PI / 2;
  manifold.position.set(-2.55, 1.25, 0.4);
  [-0.1, 0.6].forEach((vz) => {
    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.45, 8), steelMat);
    stem.position.set(-2.4, 1.48, vz);
    const wheel = new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.035, 6, 12), valveRedMat);
    wheel.rotation.x = Math.PI / 2;
    wheel.position.set(-2.4, 1.72, vz);
    group.add(stem, wheel);
  });

  // Front sign ("ВОДОКАНАЛ")
  const signFramed = makeFramedSign(
    3.8,
    0.82,
    0.14,
    new THREE.MeshStandardMaterial({ map: textures.vodokanalSign, roughness: 0.45 }),
    0x0f172a
  );
  signFramed.group.position.set(0.3, 3.44, 1.98);

  // Outdoor table with vodka bottles, pickled cucumbers jar & dubstep boombox!
  const table = new THREE.Mesh(new THREE.BoxGeometry(2.05, 0.08, 0.95), woodMat);
  table.position.set(0.35, 0.86, 2.65);
  [-0.55, 1.25].forEach((lx) => {
    [-0.36, 0.36].forEach((lz) => {
      const leg = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.78, 0.08), woodMat);
      leg.position.set(lx, 0.43, 2.65 + lz);
      group.add(leg);
    });
  });
  const boombox = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.3, 0.24), roofMat);
  boombox.position.set(-0.28, 1.04, 2.62);
  [-0.48, -0.08].forEach((sx) => {
    const spk = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.04, 10), steelMat);
    spk.rotation.x = Math.PI / 2;
    spk.position.set(sx, 1.04, 2.75);
    group.add(spk);
  });
  const pickleJar = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.26, 10), jarMat);
  pickleJar.position.set(0.35, 1.03, 2.65);
  [0.64, 0.84, 1.02, 1.18].forEach((bx) => {
    const bot = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.24, 8), bottleGreenMat);
    bot.position.set(bx, 1.02, 2.64);
    group.add(bot);
  });

  group.add(
    apron,
    plinth,
    body,
    frontDoor,
    serviceWin,
    roof,
    roofVent,
    amberBeacon,
    waterTank,
    manifold,
    signFramed.group,
    table,
    boombox,
    pickleJar
  );
  return group;
}

// Standalone Burst Water Main Pipe with Leak, Barriers, Jets & Steam (placed on outer road near edge of Selpo)
export function createBurstWaterPipe(textures: ProceduralTextures): {
  group: THREE.Group;
  waterJets: THREE.Mesh[];
  steamPuffs: THREE.Mesh[];
} {
  const group = new THREE.Group();
  const pipeMat = new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.68, metalness: 0.58 });
  const rustMat = new THREE.MeshStandardMaterial({ color: 0x7c2d12, roughness: 0.88, metalness: 0.32 });
  const trenchMat = new THREE.MeshStandardMaterial({ map: textures.roadAsphalt, color: 0x262626, roughness: 0.96 });
  const barrierWhiteMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.6 });
  const barrierRedMat = new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.55 });
  const coneMat = new THREE.MeshStandardMaterial({ color: 0xf97316, roughness: 0.5 });

  // Broken asphalt trench collar + exposed water main + burst flange
  const trench = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.08, 3.6), trenchMat);
  trench.position.set(0, 0.04, 0);
  trench.receiveShadow = true;

  const rustPipe = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 3.4, 12), pipeMat);
  rustPipe.rotation.x = Math.PI / 2;
  rustPipe.position.set(0, 0.28, 0);
  const flange = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.34, 0.15, 12), rustMat);
  flange.rotation.x = Math.PI / 2;
  flange.position.set(0, 0.28, 0.15);

  // Expanding mud/water leak puddle on asphalt
  const puddle = new THREE.Mesh(
    new THREE.CircleGeometry(2.85, 18),
    new THREE.MeshStandardMaterial({ color: 0x0ea5e9, roughness: 0.16, metalness: 0.3, transparent: true, opacity: 0.72 })
  );
  puddle.rotation.x = -Math.PI / 2;
  puddle.position.set(0, 0.05, 0.15);

  // 2 Roadwork sawhorse barriers + 3 warning cones
  [-1.55, 1.55].forEach((bz) => {
    const bar = new THREE.Mesh(new THREE.BoxGeometry(1.85, 0.22, 0.08), barrierRedMat);
    bar.position.set(0, 0.85, bz);
    const stripe = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.23, 0.09), barrierWhiteMat);
    stripe.position.set(0, 0.85, bz);
    [-0.75, 0.75].forEach((lx) => {
      const leg = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.92, 0.08), pipeMat);
      leg.position.set(lx, 0.46, bz);
      group.add(leg);
    });
    group.add(bar, stripe);
  });
  [
    [-1.15, 1.85],
    [1.15, 1.85],
    [1.15, -1.85],
  ].forEach(([cx, cz]) => {
    const cone = new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.56, 8), coneMat);
    cone.position.set(cx, 0.28, cz);
    group.add(cone);
  });

  // Pressurized gushing water jets
  const waterMat = new THREE.MeshStandardMaterial({
    color: 0xe0f2fe,
    emissive: 0x38bdf8,
    emissiveIntensity: 0.38,
    transparent: true,
    opacity: 0.8,
  });
  const waterJets: THREE.Mesh[] = [];
  for (let i = 0; i < 5; i++) {
    const jet = new THREE.Mesh(new THREE.ConeGeometry(0.17, 1.95, 8), waterMat);
    jet.position.set((i - 2) * 0.11, 1.35, 0.15);
    jet.rotation.z = (i - 2) * 0.24;
    jet.rotation.x = 0.1;
    waterJets.push(jet);
    group.add(jet);
  }

  // Rising steam clouds
  const steamMat = new THREE.MeshStandardMaterial({
    color: 0xf8fafc,
    transparent: true,
    opacity: 0.54,
    depthWrite: false,
  });
  const steamPuffs: THREE.Mesh[] = [];
  for (let i = 0; i < 7; i++) {
    const puff = new THREE.Mesh(new THREE.SphereGeometry(0.36 + (i % 3) * 0.11, 8, 8), steamMat);
    puff.position.set(((i % 3) - 1) * 0.34, 1.1 + i * 0.34, 0.15 + ((i % 2) - 0.5) * 0.26);
    steamPuffs.push(puff);
    group.add(puff);
  }

  group.add(trench, rustPipe, flange, puddle);
  return { group, waterJets, steamPuffs };
}

// 2nd Walkable Drug Den in «Пролетарка» («Наркопритон Пролетарка-2»)
export function createProletarkaPriton(textures: ProceduralTextures): {
  group: THREE.Group;
  roofGroup: THREE.Group;
  doorPivot: THREE.Group;
} {
  const group = new THREE.Group();
  const roofGroup = new THREE.Group();
  const wallMat = new THREE.MeshStandardMaterial({ map: textures.brickWall, color: 0x57534e, roughness: 0.94 });
  const plankMat = new THREE.MeshStandardMaterial({ map: textures.woodPlank, color: 0x44403c, roughness: 0.95 });
  const grimeMat = new THREE.MeshStandardMaterial({ color: 0x292524, roughness: 0.98 });
  const roofMat = new THREE.MeshStandardMaterial({ color: 0x27272a, roughness: 0.88 });
  const tireMat = new THREE.MeshStandardMaterial({ color: 0x111827, roughness: 0.92 });
  const mattressMat = new THREE.MeshStandardMaterial({ color: 0x71717a, roughness: 0.92 });

  const floor = new THREE.Mesh(new THREE.BoxGeometry(6.8, 0.16, 5.6), grimeMat);
  floor.position.set(0, 0.08, 0);
  floor.receiveShadow = true;

  const backWall = new THREE.Mesh(new THREE.BoxGeometry(6.8, 2.8, 0.22), wallMat);
  backWall.position.set(0, 1.56, -2.69);
  backWall.castShadow = true;

  [-3.29, 3.29].forEach((sx) => {
    const sw = new THREE.Mesh(new THREE.BoxGeometry(0.22, 2.8, 5.6), wallMat);
    sw.position.set(sx, 1.56, 0);
    sw.castShadow = true;
    group.add(sw);
  });

  // Split South front wall (+Z at z = 2.69) around doorway x = [-0.62 .. +0.62]
  const fL = new THREE.Mesh(new THREE.BoxGeometry(2.78, 2.8, 0.22), wallMat);
  fL.position.set(-2.01, 1.56, 2.69);
  const fR = new THREE.Mesh(new THREE.BoxGeometry(2.78, 2.8, 0.22), wallMat);
  fR.position.set(2.01, 1.56, 2.69);
  const fTop = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.65, 0.22), wallMat);
  fTop.position.set(0, 2.64, 2.69);

  // Boarded dark windows + red creepy porch light
  [-2.0, 2.0].forEach((wx) => {
    const board = new THREE.Mesh(new THREE.BoxGeometry(1.25, 0.14, 0.08), plankMat);
    board.position.set(wx, 1.72, 2.84);
    board.rotation.z = wx > 0 ? -0.15 : 0.2;
    group.add(board);
  });
  const redBulb = new THREE.Mesh(
    new THREE.SphereGeometry(0.11, 8, 8),
    new THREE.MeshStandardMaterial({ color: 0xef4444, emissive: 0xdc2626, emissiveIntensity: 1.6 })
  );
  redBulb.position.set(0, 2.65, 2.88);
  const porchLight = new THREE.PointLight(0xef4444, 1.5, 9, 1.6);
  porchLight.position.set(0, 2.6, 3.1);

  const doorPivot = new THREE.Group();
  doorPivot.position.set(-0.62, 0.16, 2.69);
  const doorMesh = new THREE.Mesh(new THREE.BoxGeometry(1.22, 2.15, 0.08), plankMat);
  doorMesh.position.set(0.61, 1.07, 0);
  doorPivot.add(doorMesh);

  // Exterior junk: tire stack + trash bags + sign «ПРИТОН»
  const tire = new THREE.Mesh(new THREE.TorusGeometry(0.36, 0.14, 8, 14), tireMat);
  tire.rotation.x = Math.PI / 2;
  tire.position.set(-2.5, 0.16, 3.2);
  const bag = new THREE.Mesh(new THREE.DodecahedronGeometry(0.34, 0), tireMat);
  bag.position.set(2.4, 0.34, 3.25);

  const signFramed = makeFramedSign(
    2.6,
    0.68,
    0.1,
    new THREE.MeshStandardMaterial({ map: textures.pritonSign, roughness: 0.5 }),
    0x450a0a
  );
  signFramed.group.position.set(0, 3.16, 2.82);

  // Interior Props: Stash Table, Mattress, Flickering CRT TV & Lamp
  const stashTable = new THREE.Mesh(new THREE.BoxGeometry(1.65, 0.78, 0.8), plankMat);
  stashTable.position.set(1.4, 0.55, -1.65);
  const stashCrate = new THREE.Mesh(
    new THREE.BoxGeometry(0.54, 0.32, 0.38),
    new THREE.MeshStandardMaterial({ color: 0x365314, roughness: 0.75 })
  );
  stashCrate.position.set(1.4, 1.1, -1.65);
  const mattress = new THREE.Mesh(new THREE.BoxGeometry(1.85, 0.2, 1.15), mattressMat);
  mattress.position.set(-1.95, 0.26, -1.55);
  const crtTv = new THREE.Mesh(
    new THREE.BoxGeometry(0.58, 0.48, 0.45),
    new THREE.MeshStandardMaterial({ color: 0x1e293b, emissive: 0x38bdf8, emissiveIntensity: 0.35 })
  );
  crtTv.position.set(-2.45, 0.65, 1.35);

  // Roof Group (hides cleanly when player enters)
  const gableGeo = makeGableRoofTriGeo(5.8, 1.45, 6.84);
  const gables = new THREE.Mesh(gableGeo, wallMat);
  gables.position.set(0, 2.96, 0);
  const slopeF = new THREE.Mesh(new THREE.BoxGeometry(7.35, 0.14, 3.45), roofMat);
  slopeF.position.set(0, 3.68, 1.5);
  slopeF.rotation.x = 0.45;
  const slopeB = new THREE.Mesh(new THREE.BoxGeometry(7.35, 0.14, 3.45), roofMat);
  slopeB.position.set(0, 3.68, -1.5);
  slopeB.rotation.x = -0.45;
  roofGroup.add(gables, slopeF, slopeB, signFramed.group);

  group.add(
    floor,
    backWall,
    fL,
    fR,
    fTop,
    redBulb,
    porchLight,
    doorPivot,
    tire,
    bag,
    stashTable,
    stashCrate,
    mattress,
    crtTv,
    roofGroup
  );
  return { group, roofGroup, doorPivot };
}

export function createDrunkWorkerNpc(role: 'electrician' | 'vodokanal', variant: 0 | 1): NpcRig {
  const group = new THREE.Group();
  const suitMat = new THREE.MeshStandardMaterial({
    color: role === 'electrician' ? 0xea580c : 0x0284c7,
    roughness: 0.85,
  });
  const pantsMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.9 });
  const skinMat = new THREE.MeshStandardMaterial({ color: 0xe6b89c, roughness: 0.72 });
  const noseRedMat = new THREE.MeshStandardMaterial({ color: 0xef4444, roughness: 0.65 });
  const hatMat = new THREE.MeshStandardMaterial({
    color: role === 'electrician' ? 0xfacc15 : variant === 0 ? 0xf97316 : 0x334155,
    roughness: 0.5,
  });
  const bottleMat = new THREE.MeshStandardMaterial({ color: 0x16a34a, roughness: 0.22, transparent: true, opacity: 0.88 });

  const leftLeg = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.7, 0.2), pantsMat);
  leftLeg.position.set(-0.14, 0.35, 0);
  const rightLeg = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.7, 0.2), pantsMat);
  rightLeg.position.set(0.14, 0.35, 0);

  const torso = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.76, 0.32), suitMat);
  torso.position.set(0, 1.08, 0);
  torso.castShadow = true;

  const head = new THREE.Mesh(new THREE.SphereGeometry(0.2, 12, 12), skinMat);
  head.position.set(0, 1.65, 0);
  const redNose = new THREE.Mesh(new THREE.SphereGeometry(0.045, 8, 8), noseRedMat);
  redNose.position.set(0, 1.63, 0.2);
  const hat = new THREE.Mesh(new THREE.SphereGeometry(0.22, 10, 8, 0, Math.PI * 2, 0, Math.PI * 0.55), hatMat);
  hat.position.set(0, 1.72, 0);
  hat.rotation.z = variant === 0 ? 0.18 : -0.15;

  const leftArm = new THREE.Group();
  leftArm.position.set(-0.36, 1.4, 0);
  const lA = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.6, 0.15), suitMat);
  lA.position.y = -0.28;
  leftArm.add(lA);

  const rightArm = new THREE.Group();
  rightArm.position.set(0.36, 1.4, 0);
  const rA = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.6, 0.15), suitMat);
  rA.position.y = -0.28;
  const bottle = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.25, 8), bottleMat);
  bottle.position.set(0, -0.58, 0.12);
  bottle.rotation.x = Math.PI / 3;
  rightArm.add(rA, bottle);

  group.add(leftLeg, rightLeg, torso, head, redNose, hat, leftArm, rightArm);
  return { group, leftArm, rightArm, leftLeg, rightLeg };
}

// Хата Пискли (Обрыганная хата с ПК и рабочим столом)
export function createPisklyaHouse(textures: ProceduralTextures): {
  group: THREE.Group;
  roofGroup: THREE.Group;
  doorPivot: THREE.Group;
} {
  const group = new THREE.Group();
  const wallMat = new THREE.MeshStandardMaterial({
    map: textures.izbaLog,
    color: 0x6b6759,
    roughness: 0.96,
  });
  const vomitMat = new THREE.MeshStandardMaterial({ color: 0x65a30d, roughness: 0.68 });
  const stainMat = new THREE.MeshStandardMaterial({ color: 0x422006, roughness: 0.95 });
  const plankMat = new THREE.MeshStandardMaterial({ map: textures.woodPlank, color: 0x57534e, roughness: 0.95 });
  const roofMat = new THREE.MeshStandardMaterial({ color: 0x27272a, roughness: 0.88 });
  const pcCaseMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.5, metalness: 0.4 });
  const rgbMat = new THREE.MeshStandardMaterial({ color: 0x22d3ee, emissive: 0x06b6d4, emissiveIntensity: 1.0 });
  const screenMat = new THREE.MeshStandardMaterial({
    map: textures.laptopScreenTex,
    emissive: 0x1d4ed8,
    emissiveIntensity: 0.55,
  });

  // Interior floor + outer dirty walls (with open doorway on South +Z front)
  const floor = new THREE.Mesh(new THREE.BoxGeometry(6.4, 0.14, 5.4), new THREE.MeshStandardMaterial({ color: 0x3f2e21, roughness: 0.95 }));
  floor.position.set(0, 0.07, 0);
  floor.receiveShadow = true;

  const backWall = new THREE.Mesh(new THREE.BoxGeometry(6.4, 2.8, 0.22), wallMat);
  backWall.position.set(0, 1.54, -2.6);
  backWall.castShadow = true;

  [-3.1, 3.1].forEach((sx) => {
    const sw = new THREE.Mesh(new THREE.BoxGeometry(0.22, 2.8, 5.4), wallMat);
    sw.position.set(sx, 1.54, 0);
    sw.castShadow = true;
    group.add(sw);
  });

  // Front wall split around doorway x = [-0.62 .. +0.62]
  const fL = new THREE.Mesh(new THREE.BoxGeometry(2.58, 2.8, 0.22), wallMat);
  fL.position.set(-1.91, 1.54, 2.6);
  const fR = new THREE.Mesh(new THREE.BoxGeometry(2.58, 2.8, 0.22), wallMat);
  fR.position.set(1.91, 1.54, 2.6);
  const fTop = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.65, 0.24), wallMat);
  fTop.position.set(0, 2.62, 2.6);

  // Vomit / filth puddles & wall smears inside & outside ("обрыганная хата")
  [
    [0.2, 0.16, 0.9, 0.85],
    [-1.4, 0.16, 1.2, 0.55],
    [1.6, 0.08, 3.25, 0.72],
    [-0.9, 0.08, 3.1, 0.45],
  ].forEach(([vx, vy, vz, vr]) => {
    const puddle = new THREE.Mesh(new THREE.CircleGeometry(vr, 10), vomitMat);
    puddle.rotation.x = -Math.PI / 2;
    puddle.position.set(vx, vy, vz);
    group.add(puddle);
  });
  const wallStain = new THREE.Mesh(new THREE.BoxGeometry(1.5, 1.1, 0.04), stainMat);
  wallStain.position.set(1.9, 1.1, 2.72);

  // Openable door pivot
  const doorPivot = new THREE.Group();
  doorPivot.position.set(-0.62, 0.14, 2.6);
  const doorMesh = new THREE.Mesh(new THREE.BoxGeometry(1.22, 2.15, 0.09), plankMat);
  doorMesh.position.set(0.61, 1.07, 0);
  doorPivot.add(doorMesh);

  // Gaming/PC Desk Setup against back wall (monitor, RGB PC tower, keyboard, cans)
  const desk = new THREE.Mesh(new THREE.BoxGeometry(2.0, 0.08, 0.88), plankMat);
  desk.position.set(0, 0.78, -1.78);
  const monitor = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.54, 0.06), screenMat);
  monitor.position.set(0, 1.16, -2.02);
  const pcTower = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.56, 0.52), pcCaseMat);
  pcTower.position.set(0.75, 1.08, -1.82);
  const pcGlow = new THREE.Mesh(new THREE.CircleGeometry(0.09, 10), rgbMat);
  pcGlow.position.set(0.75, 1.1, -1.55);
  const keyboard = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.04, 0.2), pcCaseMat);
  keyboard.position.set(-0.08, 0.83, -1.58);
  const chairSeat = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.08, 0.54), pcCaseMat);
  chairSeat.position.set(0, 0.46, -0.82);

  // Gable roof group (auto-hides when inside)
  const roofGroup = new THREE.Group();
  const gables = new THREE.Mesh(makeGableRoofTriGeo(5.6, 1.65, 6.44), wallMat);
  gables.position.set(0, 2.94, 0);
  const slopeF = new THREE.Mesh(new THREE.BoxGeometry(6.95, 0.14, 3.45), roofMat);
  slopeF.position.set(0, 3.78, 1.48);
  slopeF.rotation.x = 0.52;
  slopeF.castShadow = true;
  const slopeB = new THREE.Mesh(new THREE.BoxGeometry(6.95, 0.14, 3.45), roofMat);
  slopeB.position.set(0, 3.78, -1.48);
  slopeB.rotation.x = -0.52;
  slopeB.castShadow = true;
  roofGroup.add(gables, slopeF, slopeB);

  const signFramed = makeFramedSign(
    2.6,
    0.72,
    0.12,
    new THREE.MeshStandardMaterial({ map: textures.pisklyaHouseSign, roughness: 0.48 }),
    0x3f6212
  );
  signFramed.group.position.set(1.85, 2.25, 2.75);

  group.add(
    floor,
    backWall,
    fL,
    fR,
    fTop,
    wallStain,
    doorPivot,
    desk,
    monitor,
    pcTower,
    pcGlow,
    keyboard,
    chairSeat,
    signFramed.group,
    roofGroup
  );
  return { group, roofGroup, doorPivot };
}

export function createPisklyaNpc(): {
  group: THREE.Group;
  head: THREE.Group;
  leftArm: THREE.Group;
  rightArm: THREE.Group;
  leftLeg: THREE.Mesh;
  rightLeg: THREE.Mesh;
  makarovMesh: THREE.Group;
  muzzleFlashMesh: THREE.Mesh;
} {
  const group = new THREE.Group();
  const hoodieMat = new THREE.MeshStandardMaterial({ color: 0x4b5563, roughness: 0.9 });
  const stainMat = new THREE.MeshStandardMaterial({ color: 0x84cc16, roughness: 0.72 });
  const pantsMat = new THREE.MeshStandardMaterial({ color: 0x18181b, roughness: 0.92 });
  const skinMat = new THREE.MeshStandardMaterial({ color: 0xe2c7b3, roughness: 0.75 });
  const hairMat = new THREE.MeshStandardMaterial({ color: 0x27272a, roughness: 0.88 });
  const gunSteel = new THREE.MeshStandardMaterial({ color: 0x1e2026, roughness: 0.25, metalness: 0.88 });
  const gunGrip = new THREE.MeshStandardMaterial({ color: 0x6b2f1b, roughness: 0.65 });

  const leftLeg = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.7, 0.18), pantsMat);
  leftLeg.position.set(-0.13, 0.35, 0);
  const rightLeg = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.7, 0.18), pantsMat);
  rightLeg.position.set(0.13, 0.35, 0);

  const torso = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.72, 0.26), hoodieMat);
  torso.position.set(0, 1.06, 0);
  torso.castShadow = true;
  const hoodieStain = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.22, 0.03), stainMat);
  hoodieStain.position.set(0.06, 1.0, 0.135);

  const head = new THREE.Group();
  head.position.set(0, 1.58, 0);
  const skull = new THREE.Mesh(new THREE.SphereGeometry(0.19, 12, 12), skinMat);
  const hair = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.12, 0.28), hairMat);
  hair.position.set(0, 0.13, -0.01);
  // Headphones on head!
  const band = new THREE.Mesh(new THREE.TorusGeometry(0.21, 0.025, 6, 12, Math.PI), gunSteel);
  band.position.y = 0.04;
  head.add(skull, hair, band);

  const leftArm = new THREE.Group();
  leftArm.position.set(-0.3, 1.36, 0);
  const lA = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.56, 0.14), hoodieMat);
  lA.position.y = -0.26;
  leftArm.add(lA);

  const rightArm = new THREE.Group();
  rightArm.position.set(0.3, 1.36, 0);
  const rA = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.56, 0.14), hoodieMat);
  rA.position.y = -0.26;

  // PM Makarov pistol hidden until Pisklya snaps ("МЕНЯ ЗАТУЛИЛИ")!
  const makarovMesh = new THREE.Group();
  const mFrame = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.055, 0.25), gunSteel);
  mFrame.position.set(0, 0.02, 0.12);
  const mGrip = new THREE.Mesh(new THREE.BoxGeometry(0.044, 0.12, 0.065), gunGrip);
  mGrip.position.set(0, -0.04, 0.02);
  mGrip.rotation.x = -0.22;
  const muzzleFlashMesh = new THREE.Mesh(
    new THREE.ConeGeometry(0.11, 0.28, 6),
    new THREE.MeshBasicMaterial({ color: 0xfef08a, transparent: true, opacity: 0.92 })
  );
  muzzleFlashMesh.rotation.x = Math.PI / 2;
  muzzleFlashMesh.position.set(0, 0.03, 0.36);
  muzzleFlashMesh.visible = false;
  makarovMesh.add(mFrame, mGrip, muzzleFlashMesh);
  makarovMesh.position.set(0, -0.54, 0.06);
  makarovMesh.rotation.x = Math.PI / 2;
  makarovMesh.visible = false;
  rightArm.add(rA, makarovMesh);

  group.add(leftLeg, rightLeg, torso, hoodieStain, head, leftArm, rightArm);
  return { group, head, leftArm, rightArm, leftLeg, rightLeg, makarovMesh, muzzleFlashMesh };
}




