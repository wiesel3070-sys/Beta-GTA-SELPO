import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';

export interface WindGrassSystem {
  mesh: THREE.InstancedMesh;
  maxCount: number;
  setDensity: (mode: 'off' | 'medium' | 'high') => void;
  update: (timeSec: number, playerX: number, playerZ: number) => void;
  dispose: () => void;
}

function createTuftGeometry(): THREE.BufferGeometry {
  const blades: THREE.BufferGeometry[] = [];
  const angles = [0, 1.05, 2.15];

  for (let i = 0; i < angles.length; i++) {
    const plane = new THREE.PlaneGeometry(0.14, 0.56, 1, 3);
    // Shift base to y = 0 so roots stay planted on the ground
    plane.translate(0, 0.28, 0);

    // Taper top vertices toward a pointed blade tip & curve gently outward
    const pos = plane.getAttribute('position');
    for (let v = 0; v < pos.count; v++) {
      const y = pos.getY(v);
      const t = Math.min(1, Math.max(0, y / 0.56));
      const x = pos.getX(v);
      pos.setX(v, x * (1.0 - t * 0.85));
      pos.setZ(v, t * t * 0.11);
    }
    pos.needsUpdate = true;

    plane.rotateY(angles[i]);
    plane.translate((i - 1) * 0.04, 0, ((i % 2) - 0.5) * 0.04);
    plane.computeVertexNormals();
    blades.push(plane);
  }

  const merged = mergeGeometries(blades, false)!;
  blades.forEach((b) => b.dispose());
  merged.computeBoundingSphere();
  return merged;
}

// Deterministic PRNG so grass layout never flickers between reloads
function mulberry32(seed: number) {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function isClearGrassSpot(x: number, z: number): boolean {
  // Avoid all main village roads, M-4 highway, driveways, plowed field, railway, lake & building footprints (with 1.4m verge buffer!)
  if (Math.abs(z - 2) < 4.5 && x >= -85 && x <= 85) return false; // road1
  if (Math.abs(z - 17) < 4.4 && x >= -85 && x <= 85) return false; // road2
  if (Math.abs(z - 64) < 9.2 && x >= -155 && x <= 255) return false; // Full M-4 Highway + ditches
  if (Math.abs(z + 52.8) < 5.4) return false; // Main Railway
  if (Math.abs(x + 7) < 4.6 && z >= 0 && z <= 66) return false; // road3
  if (Math.abs(x - 24) < 4.4 && z >= -44 && z <= 4) return false; // roadEast
  if (Math.abs(x - 52) < 4.6 && z >= 15 && z <= 66) return false; // East M-4 connector (incl. burst pipe zone)
  if (Math.abs(z + 38) < 4.3 && x >= -3 && x <= 122) return false; // roadNorth + Outskirts utility extension

  // Secondary village roads & driveways (Home, Cottages, Outskirts, Lake, Hideout Path)
  if (Math.abs(x + 14) < 3.8 && z >= -28 && z <= 4) return false; // roadHome (GG house driveway)
  if (Math.abs(z + 6) < 3.8 && x >= 22 && x <= 48) return false; // roadCottage4 (Galina road)
  if (x >= 38 && x <= 51 && z >= -16 && z <= -4) return false; // Galina house & yard
  if (Math.abs(x + 42) < 3.8 && z >= -26 && z <= 4) return false; // roadCottage2 & Aunt Valya yard
  if (x >= -64 && x <= -51 && z >= 18 && z <= 28) return false; // Fedor izba & driveway
  if (Math.abs(x + 56) < 3.6 && z >= 15 && z <= 24) return false; // Fedor spur
  if (Math.abs(x - 40) < 3.8 && z >= -48 && z <= -36) return false; // Uncle Vasya drive
  if (x >= 33 && x <= 47 && z >= -52 && z <= -39) return false; // Uncle Vasya garage pad
  if (Math.abs(x - 42) < 3.8 && z >= -41 && z <= -18) return false; // north alley
  if (Math.abs(x - 29) < 3.8 && z >= -17 && z <= -10) return false; // Cottage 3 drive
  if (x >= 18 && x <= 34 && z >= -22 && z <= -12) return false; // Cottage 3 yard
  if (x >= -55.5 && x <= -40 && z >= -14 && z <= -7) return false; // Hideout path branch south of Valya house
  if (x >= -55.8 && x <= -49.2 && z >= -49 && z <= -7) return false; // Hideout north forest spine
  if (x >= -72 && x <= -50 && z >= -49 && z <= -42) return false; // Hideout shed spur & yard
  if (x >= -74 && x <= -60 && z >= 1.5 && z <= 10.5) return false; // Hospital & Ambulance Depot driveways

  // Dump, Bomzh garages & courtyard, Junkie spur, Sergey Skyline house, Gypsy road, Outskirt lane & SW trail
  if (x >= -28 && x <= -5 && z >= 42 && z <= 55.5) return false; // Dump road spur & yard
  if (x >= -46 && x <= -20 && z >= 16 && z <= 44) return false; // Bomzh garages drive, apron & yard
  if (x >= -86 && x <= -37 && z >= 34.5 && z <= 42.5) return false; // roadOutskirtWest
  if (x >= -74 && x <= -62 && z >= 37 && z <= 54) return false; // Sergey Skyline house & spur (-68, 47)
  if (x >= -86 && x <= -78.5 && z >= 38 && z <= 85) return false; // SW forest trail to Priton
  if (x >= -98 && x <= -79 && z >= 78 && z <= 88) return false; // Priton spur & yard
  if (x >= -60 && x <= -48.5 && z >= 37 && z <= 53) return false; // Junkie house & spur
  if (x >= 11.5 && x <= 20.5 && z >= 62 && z <= 94) return false; // Gypsy road & Gypsy House
  if (x >= 8 && x <= 24 && z >= 77 && z <= 94) return false; // Gypsy House yard

  // Carp Lake turnoff + Lake + 2 Lake Cottages, connectors & driveways
  if (Math.abs(x - 64) < 4.5 && z >= 62 && z <= 89) return false; // Lake access road
  if (x >= 35 && x <= 93 && z >= 72 && z <= 80) return false; // Carp Lake cottages connector road
  if (x >= 44 && x <= 84 && z >= 82 && z <= 110) return false; // Carp Lake
  if (x >= 35 && x <= 48 && z >= 74 && z <= 97) return false; // Lake Cottage #1 & drive
  if (x >= 80 && x <= 93 && z >= 74 && z <= 97) return false; // Lake Cottage #2 & drive

  // Selpo, Semyon Izba, Home, Greenhouse, Police, Bank, Hospital, Ambulance Depot, Arena, School, Garages
  if (x > -6.5 && x < 8 && z > -16.5 && z < 1) return false; // Selpo forecourt & drive
  if (x > 39 && x < 49.5 && z > 18 && z < 28) return false; // Semyon's izba & apron
  if (x > -27.5 && x < -8 && z > -33 && z < -20) return false; // Home + Greenhouse
  if (x > -27.5 && x < -14 && z > 4 && z < 16.5) return false; // Police + walkway
  if (x > -37 && x < -25 && z > -10 && z < 2) return false; // Bank
  if (x > -81 && x < -57 && z > 1 && z < 17.5) return false; // Hospital + Ambulance Depot & apron
  if (x > 14 && x < 48 && z > 20 && z < 48) return false; // Plowed Field (with Tractor)
  if (x > 80.5 && x < 107.5 && z > 12 && z < 34) return false; // Arena + Concert Plaza & BMW Apron
  if (x > 60 && x < 76 && z > 36 && z < 50) return false; // School
  if (x >= 49.5 && x <= 74.5 && z >= 44.5 && z <= 52.8) return false; // Road spur & apron to School
  if (x > 76 && x < 102 && z > 47 && z < 65) return false; // AZS + Car Wash Banshi + M-4 driveway
  if (x > 18 && x < 30 && z > -50.5 && z < -36) return false; // Underground Ammo Garage & spur
  if (x > -31 && x < 22 && z > -70 && z < -37 && (z < -48 || Math.abs(x - 2) < 6.4)) return false; // Wagon Depot + Branch Spur + roadDepot
  if (x > 55 && x < 86 && z > -55 && z < -20) return false; // Garages & Auto Salon
  if (Math.abs(x - 58) < 3.8 && z >= -39 && z <= 19) return false; // Petya / east trail

  // Outskirt South road + Zeks + Gypsies + Outskirt Row Garages (4 bays in a row)
  if (Math.abs(x + 26) < 4.2 && z >= 62 && z <= 115) return false; // Outskirt South road
  if (x >= -48 && x <= -24 && z >= 75 && z <= 93) return false; // Outskirt 4-Bay Row Garages & spur (-42, 84)
  if (x >= -37 && x <= -24 && z >= 98 && z <= 107) return false; // Spur to Zeks house
  if (x >= -40 && x <= -28 && z >= 103 && z <= 114.5) return false; // Zeks house (-34, 108)
  if (x >= -28 && x <= -9 && z >= 104 && z <= 113) return false; // Spur to Outskirt Gypsies house
  if (x >= -18 && x <= -6 && z >= 109 && z <= 120) return false; // Outskirt Gypsies house (-12, 114)

  // Village cottages & driveways along sparse roads
  if (x >= 24 && x <= 40 && z >= -23 && z <= -13) return false; // Cottage along roadEast (34, -18)
  if (x >= 45 && x <= 56 && z >= -51 && z <= -38) return false; // Cottage along roadNorth (50, -45.5)
  if (x >= 68 && x <= 80 && z >= 4 && z <= 17) return false; // Cottage along road2 East (74, 9.5)

  // Outskirts Infrastructure (Electrician booth + Hydro-Transformer), Vodokanal + fixed spur, Pisklya house, and Proletarka + 2nd Priton + 2-ha field
  if (x >= 77 && x <= 120 && z >= -51 && z <= -34) return false; // Outskirts utility road, Electrician Booth & Hydro-Transformer
  if (x >= 55 && x <= 68 && z >= 17 && z <= 35) return false; // Vodokanal pump station, yard & road spur
  if (x >= 47 && x <= 56 && z >= 49 && z <= 58) return false; // Outer Selpo burst pipe repair site
  if (x >= -62 && x <= -50 && z >= -13 && z <= 1) return false; // Pisklya dirty house & path

  // Proletarka Village streets, square, shawarma apron, houses, 2nd Priton & 2-hectare crop field
  if (Math.abs(x - 128) < 4.6 && z >= 62 && z <= 108) return false; // M-4 turnoff into Proletarka
  if (Math.abs(z - 104) < 4.6 && x >= 109 && x <= 200) return false; // Proletarka Main Street
  if (x >= 108 && x <= 125 && z >= 83 && z <= 102) return false; // Proletarka Park Square & spur
  if (x >= 112 && x <= 124 && z >= 104 && z <= 116) return false; // Uncle Vitya's Shawarma booth & forecourt
  if (x >= 134 && x <= 152 && z >= 88 && z <= 104) return false; // Vitya's house, fence & Lanos pad
  if (x >= 150 && x <= 183 && z >= 104 && z <= 117) return false; // Dirty houses + VAZ-2109/2110 pads
  if (x >= 186 && x <= 199 && z >= 87 && z <= 105) return false; // Proletarka 2nd Priton & spur
  if (Math.abs(x - 138) < 4.4 && z >= 102 && z <= 132) return false; // Proletarka 2-ha field access road
  if (x >= 95 && x <= 242 && z >= 125 && z <= 272) return false; // 2-hectare crop field

  return true;
}

export function createInstancedWindGrass(): WindGrassSystem {
  const maxCount = 1750;
  const geo = createTuftGeometry();

  const uTime = { value: 0 };
  const uPlayerPos = { value: new THREE.Vector3(0, 0, 0) };

  const mat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    roughness: 0.88,
    metalness: 0.02,
    side: THREE.DoubleSide,
  });

  mat.onBeforeCompile = (shader) => {
    shader.uniforms.uTime = uTime;
    shader.uniforms.uPlayerPos = uPlayerPos;
    shader.vertexShader =
      `
      uniform float uTime;
      uniform vec3 uPlayerPos;
      ` +
      shader.vertexShader.replace(
        '#include <begin_vertex>',
        `
        #include <begin_vertex>
        vec4 wInst = instanceMatrix * vec4(transformed, 1.0);
        float tipWeight = clamp(position.y / 0.56, 0.0, 1.0);
        tipWeight = tipWeight * tipWeight;
        float swayX = sin(uTime * 2.15 + wInst.x * 0.42 + wInst.z * 0.36) * 0.14
                    + sin(uTime * 3.8 + wInst.x * 0.85) * 0.045;
        float swayZ = cos(uTime * 1.8 + wInst.z * 0.48) * 0.06;
        vec2 worldDispXZ = vec2(swayX, swayZ) * tipWeight;

        // Interactive push-aside when player walks or drives through grass
        vec2 pDelta = wInst.xz - uPlayerPos.xz;
        float pDistSq = dot(pDelta, pDelta);
        if (pDistSq < 1.96 && pDistSq > 0.001) {
          float push = (1.0 - sqrt(pDistSq) / 1.4) * 0.42 * tipWeight;
          worldDispXZ += normalize(pDelta) * push;
          transformed.y -= push * 0.35;
        }

        vec2 rightXZ = instanceMatrix[0].xz;
        vec2 fwdXZ = instanceMatrix[2].xz;
        float invSX = 1.0 / max(0.01, dot(rightXZ, rightXZ));
        float invSZ = 1.0 / max(0.01, dot(fwdXZ, fwdXZ));
        transformed.x += dot(worldDispXZ, rightXZ) * invSX;
        transformed.z += dot(worldDispXZ, fwdXZ) * invSZ;
        `
      );
  };

  const mesh = new THREE.InstancedMesh(geo, mat, maxCount);
  mesh.castShadow = false;
  mesh.receiveShadow = true;
  mesh.frustumCulled = false;

  const rng = mulberry32(20260812);
  const dummy = new THREE.Object3D();
  const color = new THREE.Color();
  const palette = [0x3b5c22, 0x4b6e29, 0x5c7a2e, 0x6b7733, 0x4f6426];

  let placed = 0;
  let attempts = 0;
  while (placed < maxCount && attempts < maxCount * 8) {
    attempts++;
    // Spread placement across Selpo, forest edges & Proletarka outskirts (-110..215, -66..140)
    const x = -110 + rng() * 325;
    const z = -66 + rng() * 206;
    if (!isClearGrassSpot(x, z)) continue;

    dummy.position.set(x, 0, z);
    dummy.rotation.set(0, rng() * Math.PI * 2, 0);
    const sXZ = 0.8 + rng() * 0.7;
    const sY = 0.65 + rng() * 0.85;
    dummy.scale.set(sXZ, sY, sXZ);
    dummy.updateMatrix();
    mesh.setMatrixAt(placed, dummy.matrix);

    const baseHex = palette[Math.floor(rng() * palette.length)];
    color.setHex(baseHex).offsetHSL((rng() - 0.5) * 0.03, 0, (rng() - 0.5) * 0.08);
    mesh.setColorAt(placed, color);
    placed++;
  }

  mesh.count = placed;
  mesh.instanceMatrix.needsUpdate = true;
  if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
  mesh.matrixAutoUpdate = false;
  mesh.updateMatrix();

  const effectiveMax = placed;

  return {
    mesh,
    maxCount: effectiveMax,
    setDensity: (mode) => {
      if (mode === 'off') {
        mesh.visible = false;
        mesh.count = 0;
      } else if (mode === 'medium') {
        mesh.visible = true;
        mesh.count = Math.min(effectiveMax, 750);
      } else {
        mesh.visible = true;
        mesh.count = effectiveMax;
      }
    },
    update: (timeSec, playerX, playerZ) => {
      if (!mesh.visible) return;
      uTime.value = timeSec;
      uPlayerPos.value.set(playerX, 0, playerZ);
    },
    dispose: () => {
      geo.dispose();
      mat.dispose();
    },
  };
}
