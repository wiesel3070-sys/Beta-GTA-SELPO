import React, { useEffect, useRef, useState, useCallback } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import {
  Radio,
  Wrench,
  Home,
  Cloud,
  CloudLightning,
  CloudRain,
  Sparkles,
  BookOpen,
  Compass,
  Volume2,
  VolumeX,
  Star,
  ChevronDown,
  ChevronUp,
  Camera,
  Layers,
  Sun,
  Moon,
  Shield,
  ShieldAlert,
  X,
  Backpack,
  Crosshair,
  Skull,
  Flame,
  TrainFront,
  Car,
  Utensils,
  Store,
  Heart,
  Landmark,
  BedDouble,
  Wallet,
  Sprout,
  Smartphone,
  Lock,
  Bus,
  MapPin,
  Droplets,
  Wind,
  Fuel,
  Music,
  SlidersHorizontal,
  Upload,
  Trash2,
  ArrowUp,
  RefreshCw,
  Fish,
  Coffee,
  SprayCan,
  Save,
  Map as MapIcon,
} from 'lucide-react';
import {
  BABKA_QUOTES,
  FENCE_NOTES,
  FISH_CATALOG,
  MAX_MAKAROV_MAG,
  MAX_SMG_MAG,
  STONE_USES,
  WEATHER_ACCUSATIVE,
  WEATHER_CYCLE,
  WEAPON_CATALOG,
} from '../game/data';
import { audio } from '../game/audio';
import { createProceduralTextures } from '../game3d/textures';
import {
  createAbandonedJunkieHouse,
  createAbandonedSchool,
  createAbandonedTruck,
  createAmbulanceModel,
  createAngrySellerNpc,
  createArmenianNpc,
  createAtmTerminal,
  createAutoSalonDanil,
  createAzsGasStation,
  createBabushkaPensionerNpc,
  createBanshiFursuitNpc,
  createBarrelAndCrates,
  createBatteredHyundaiSolaris,
  createBikeWheelPickup,
  createBirchTree,
  createBlacksmithAnvilProps,
  createBogdanBus,
  createBomzhGarage,
  createBomzhNpc,
  createBurstWaterPipe,
  createBusStop,
  createCarWashStation,
  createCashBundlePickup,
  createCasualVillagerNpc,
  createCatBarsik,
  createCrocodileModel,
  createDaewooLanosBlack,
  createDanilBasaevNpc,
  createDenDealerSyava,
  createDetailedDumpster,
  createDirtyProletarkaHouse,
  createDrunkWorkerNpc,
  createDumpScavengerNpc,
  createElectricianBooth,
  createExtraDumpYard,
  createFenceWithNotes,
  createForestBush,
  createForestCrocodileDen,
  createFoxFursuitNpc,
  createGaragesWithPetya,
  createGoldBmwM5E60,
  createGreenhousePlot,
  createGrishaRig,
  createGypsyHouse,
  createGypsyNpc,
  createHideoutShed,
  createHighwayDecorProp,
  createHighwayGirlNpc,
  createHighwaySignGantry,
  createHumanPlayer,
  createHydroTransformer,
  createJunkieNpc,
  createLada2107Black,
  createLadaGrantaNoMirrors,
  createLadaNiva4x4,
  createLakeZone,
  createLongRailway,
  createNpcCharacter,
  createNurseNpc,
  createOneWheelAist,
  createOtterChaseNpc,
  createOutskirtDerelictHouse,
  createOutskirtRowGarages,
  createPineTree,
  createPisklyaHouse,
  createPisklyaNpc,
  createPitBike,
  createPlayerHome,
  createPoliceSergeantNpc,
  createPoliceStationWithSizo,
  createPowerWire,
  createProletarkaCropField,
  createProletarkaPriton,
  createProletarkaSquare,
  createPuddleMesh,
  createQueueVillagerNpc,
  createSaltyJunkieNpc,
  createScavengePileMesh,
  createSchoolboyNpc,
  createSelpoBench,
  createSelpoStore,
  createSergeySkylineHouse,
  createSergeySkylineNpc,
  createShahedDrone,
  createShawarmaBooth,
  createSizoDetaineeNpc,
  createSnackKiosk,
  createSportikNpc,
  createStashParcel,
  createStreetLamp,
  createTractorWheel,
  createTractorWithCart,
  createTrailerWheel,
  createUncleArmenNpc,
  createUnclePetyaNpc,
  createUncleVityaNpc,
  createUndergroundGarage,
  createUtilityPole,
  createVasyaRepairGarage,
  createVaz2109Rotten,
  createVaz2110FourK,
  createVillageArenaNoggano,
  createVillageBank,
  createVillageHospital,
  createVillageHouse,
  createVillageStreetDecor,
  createVillageTrashCluster,
  createVodokanalBooth,
  createWagonDepot,
  createWeaponPickup,
  createZekNpc,
} from '../game3d/models';
import type {
  ActiveMiniGame,
  ModConfig,
  PlayerStats,
  TransportMode,
  WeaponId,
  WeatherState,
} from '../game/types';
import { MiniGamesModal } from './MiniGamesModal';
import {
  getDrawDistanceMeters,
  getUpscalerScale,
  type GraphicsSettings,
} from '../game/graphicsSettings';
import { mergeStaticGroup } from '../game3d/meshOptimizer';
import { createAtmosphericSkyDome } from '../game3d/skyDome';
import { createInstancedWindGrass } from '../game3d/foliageInstancer';
import { saveGameToStorage, type SaveGameSnapshot } from '../game/saveGame';

interface SelpoWorld3DProps {
  stats: PlayerStats;
  setStats: React.Dispatch<React.SetStateAction<PlayerStats>>;
  initialSaveSnapshot?: SaveGameSnapshot | null;
  mods: ModConfig;
  muted: boolean;
  gfxSettings: GraphicsSettings;
  onOpenSettings: () => void;
  onToggleMute: () => void;
  onOpenMods: () => void;
  onReturnTitle: () => void;
  onLaunchDLC: () => void;
  onLaunchFinale: () => void;
  onSwitchTo2D: () => void;
}

const _camTargetPos = new THREE.Vector3();
const _camLookTarget = new THREE.Vector3();
const _tmpVec = new THREE.Vector3();
const _tmpVec2 = new THREE.Vector3();
const _tmpVec3 = new THREE.Vector3();
const _aimRaycaster = new THREE.Raycaster();
const _aimNdcZero = new THREE.Vector2(0, 0);
const _aimDir = new THREE.Vector3();
const _aimTargetPt = new THREE.Vector3();
const _muzzleOrigin = new THREE.Vector3();
const _skyDay = new THREE.Color(0x6c7a86);
const _skyDusk = new THREE.Color(0x423531);
const _skyNight = new THREE.Color(0x0c1018);
const _currSky = new THREE.Color();
const _chaseDir = new THREE.Vector3();
const _avoidVec = new THREE.Vector3();
const _shDir = new THREE.Vector3();
const _nivaDir = new THREE.Vector3();
const _lightWorldPos = new THREE.Vector3();
const _instDummy = new THREE.Object3D();
const _frustum = new THREE.Frustum();
const _projScreenMatrix = new THREE.Matrix4();
const _cullTmpBox = new THREE.Box3();
const _cullTmpSphere = new THREE.Sphere();
const _lodWorldPos = new THREE.Vector3();
const _steerBestPos = new THREE.Vector3();
const _steerTryPos = new THREE.Vector3();
const _ambForward = new THREE.Vector3();
const _nearAimTargets: THREE.Object3D[] = [];

const CAM_WALL_BOXES: readonly [number, number, number, number, number][] = [
  [-5.1, 5.1, -13.6, -6.4, 3.8],
  [-18.1, -9.9, -31.35, -24.7, 3.6],
  [-25.5, -19.5, -30.35, -25.75, 3.2],
  [-25.7, -16.3, 6.7, 12.9, 3.6],
  [-77.7, -70.3, 4.8, 15.2, 4.0],
  [-35.1, -26.9, -8.4, -2.0, 3.6],
  [-71.3, -64.7, 44.1, 49.9, 3.6],
  [-57.7, -50.3, 44.1, 49.9, 3.6],
  [-59.4, -52.6, -9.3, -3.7, 3.5],
  [-70.5, -65.5, -48.5, -43.5, 3.3],
  [60.4, 75.6, -30.8, -25.2, 3.6],
  [35.8, 44.2, -48.6, -42.4, 3.6],
  [20.1, 27.9, -49.2, -42.4, 3.6],
  [-36.2, -24.2, 28.7, 35.5, 3.6],
  [-44.7, -39.4, 76.4, 91.6, 3.6],
  [62.1, 73.9, 38.2, 45.8, 4.2],
  [10.8, 20.4, 82.4, 89.6, 3.8],
  [99.2, 103.8, -46.8, -42.8, 3.4],
  [106.9, 112.1, -47.7, -43.3, 4.2],
  [57.2, 64.0, 27.4, 31.6, 3.4],
  [115.3, 120.7, 109.4, 113.6, 3.4],
  [137.9, 144.1, 91.1, 96.9, 3.8],
  [155.7, 162.3, 108.7, 114.3, 3.8],
  [172.7, 179.3, 108.7, 114.3, 3.8],
  [188.6, 195.4, 90.2, 95.8, 3.8],
];

function resolveCameraWallClip(lookAt: THREE.Vector3, camPos: THREE.Vector3) {
  const dx = camPos.x - lookAt.x;
  const dy = camPos.y - lookAt.y;
  const dz = camPos.z - lookAt.z;
  const lenSq = dx * dx + dy * dy + dz * dz;
  if (lenSq < 0.04) return;
  let bestT = 1.0;
  for (let i = 0; i < CAM_WALL_BOXES.length; i++) {
    const [minX, maxX, minZ, maxZ, maxY] = CAM_WALL_BOXES[i];
    if (
      lookAt.x >= minX - 0.1 &&
      lookAt.x <= maxX + 0.1 &&
      lookAt.z >= minZ - 0.1 &&
      lookAt.z <= maxZ + 0.1 &&
      lookAt.y <= maxY
    ) {
      continue;
    }
    let tmin = 0.0;
    let tmax = bestT;
    if (Math.abs(dx) < 1e-6) {
      if (lookAt.x < minX || lookAt.x > maxX) continue;
    } else {
      const invX = 1 / dx;
      let t1 = (minX - lookAt.x) * invX;
      let t2 = (maxX - lookAt.x) * invX;
      if (t1 > t2) {
        const tmp = t1;
        t1 = t2;
        t2 = tmp;
      }
      tmin = Math.max(tmin, t1);
      tmax = Math.min(tmax, t2);
      if (tmin > tmax) continue;
    }
    if (Math.abs(dy) < 1e-6) {
      if (lookAt.y < 0 || lookAt.y > maxY) continue;
    } else {
      const invY = 1 / dy;
      let t1 = (0 - lookAt.y) * invY;
      let t2 = (maxY - lookAt.y) * invY;
      if (t1 > t2) {
        const tmp = t1;
        t1 = t2;
        t2 = tmp;
      }
      tmin = Math.max(tmin, t1);
      tmax = Math.min(tmax, t2);
      if (tmin > tmax) continue;
    }
    if (Math.abs(dz) < 1e-6) {
      if (lookAt.z < minZ || lookAt.z > maxZ) continue;
    } else {
      const invZ = 1 / dz;
      let t1 = (minZ - lookAt.z) * invZ;
      let t2 = (maxZ - lookAt.z) * invZ;
      if (t1 > t2) {
        const tmp = t1;
        t1 = t2;
        t2 = tmp;
      }
      tmin = Math.max(tmin, t1);
      tmax = Math.min(tmax, t2);
      if (tmin > tmax) continue;
    }
    if (tmin > 0.04 && tmin < bestT) {
      bestT = tmin;
    }
  }
  if (bestT < 0.999) {
    const safeT = Math.max(0.18, bestT - 0.06);
    camPos.set(
      lookAt.x + dx * safeT,
      Math.max(0.45, lookAt.y + dy * safeT),
      lookAt.z + dz * safeT
    );
  }
}

function isClearOfAllRoads(x: number, z: number): boolean {
  if (Math.abs(z - 64) < 7.2 && x >= -145 && x <= 245) return false;
  if (Math.abs(z - 2) < 4.0 && x >= -83 && x <= 83) return false;
  if (Math.abs(z - 17) < 3.9 && x >= -83 && x <= 88) return false;
  if (Math.abs(x + 7) < 3.9 && z >= 1 && z <= 64) return false;
  if (Math.abs(x + 67.5) < 3.8 && z >= 3 && z <= 13) return false;
  if (Math.abs(x + 62.0) < 3.6 && z >= 3 && z <= 10.5) return false;
  if (Math.abs(x + 14) < 3.4 && z >= -26 && z <= 2.5) return false;
  if (Math.abs(x - 24) < 3.6 && z >= -42 && z <= 2.5) return false;
  if (Math.abs(x - 14) < 3.3 && z >= -23 && z <= 2.5) return false;
  if (Math.abs(x + 42) < 3.3 && z >= -19 && z <= 2.5) return false;
  if (Math.abs(z + 38) < 3.6 && x >= -2 && x <= 122) return false;
  if (x >= 96 && x <= 116 && z >= -48 && z <= -37) return false;
  if (Math.abs(x - 2) < 3.5 && z >= -60 && z <= -37) return false;
  if (Math.abs(x - 56) < 3.4 && z >= -39 && z <= -20) return false;
  if (Math.abs(z + 21.5) < 3.5 && x >= 56 && x <= 77) return false;
  if (Math.abs(x + 40) < 3.4 && z >= 16 && z <= 42) return false;
  if (Math.abs(z - 38.5) < 3.1 && x >= -85 && x <= -39) return false;
  if (Math.abs(x + 26) < 3.3 && z >= 68 && z <= 113) return false;
  if (Math.abs(x - 61) < 5.3 && z >= 16 && z <= 33) return false;
  if (Math.abs(x - 52) < 3.6 && z >= 16 && z <= 64) return false;
  if (Math.abs(z - 49.2) < 3.4 && x >= 49 && x <= 69) return false;
  if (Math.abs(x - 64) < 3.6 && z >= 63 && z <= 86) return false;
  if (Math.abs(z - 76) < 3.1 && x >= 38 && x <= 90) return false;
  if (Math.abs(z + 10.5) < 2.8 && x >= -54 && x <= -42) return false;
  if (Math.abs(x + 52.5) < 2.8 && z >= -49 && z <= -9) return false;
  if (Math.abs(z + 46) < 2.8 && x >= -67 && x <= -51) return false;
  if (Math.abs(x - 128) < 4.0 && z >= 63 && z <= 107) return false;
  if (Math.abs(z - 104) < 4.3 && x >= 110 && x <= 199) return false;
  if (Math.abs(x - 138) < 3.6 && z >= 103 && z <= 132) return false;
  if (Math.abs(x - 192) < 4.2 && z >= 90 && z <= 106) return false;
  if (Math.abs(x - 116) < 5.2 && z >= 90 && z <= 105) return false;
  return true;
}

function freezeStaticObj(root: THREE.Object3D, disableCastShadow = false) {
  root.updateMatrixWorld(true);
  root.traverse((obj) => {
    obj.matrixAutoUpdate = false;
    obj.updateMatrix();
    if (disableCastShadow && obj instanceof THREE.Mesh) {
      obj.castShadow = false;
    }
  });
}

type VehicleKey = 'granta' | 'lada2107' | 'solaris' | 'niva' | 'bmw' | 'lanos' | 'vaz2109' | 'vaz2110';

function getVehicleKeyFromTransport(tr: TransportMode): VehicleKey | null {
  if (tr === 'Лада Гранта (без зеркал)') return 'granta';
  if (tr === 'Лада 2107 (чёрная)') return 'lada2107';
  if (tr === 'Хюндай Солярис (США, битый)') return 'solaris';
  if (tr === 'Лада Нива 4x4') return 'niva';
  if (tr === 'BMW M5 E60 (золотая)') return 'bmw';
  if (tr === 'Чёрный Daewoo Lanos') return 'lanos';
  if (tr === 'Гнилой ВАЗ-2109') return 'vaz2109';
  if (tr === 'ВАЗ-2110 «4К»') return 'vaz2110';
  return null;
}

function resolveNpcWorldCollisions(pos: THREE.Vector3, radius: number) {
  resolveBoxCollision(pos, radius, -5.05, 5.05, -13.6, -6.45);
  resolveBoxCollision(pos, radius, -18.1, -9.9, -31.35, -24.7);
  resolveBoxCollision(pos, radius, -25.5, -19.5, -30.35, -25.75);
  // Police Station walls & SIZO (open doorway x=-23.35..-21.65 at z=12.68 so cops walk cleanly out/in)
  resolveBoxCollision(pos, radius, -25.6, -16.4, 6.75, 7.08);
  resolveBoxCollision(pos, radius, -25.65, -25.32, 6.8, 12.8);
  resolveBoxCollision(pos, radius, -16.68, -16.35, 6.8, 12.8);
  resolveBoxCollision(pos, radius, -25.6, -23.35, 12.52, 12.84);
  resolveBoxCollision(pos, radius, -21.65, -16.4, 12.52, 12.84);
  resolveBoxCollision(pos, radius, -25.0, -22.6, 8.15, 9.05);
  resolveBoxCollision(pos, radius, -20.7, -20.5, 7.0, 11.6);
  resolveBoxCollision(pos, radius, 11.1, 16.9, -28.7, -23.3);
  resolveBoxCollision(pos, radius, -44.9, -39.1, -22.7, -17.3);
  resolveBoxCollision(pos, radius, 41.1, 46.9, 21.3, 26.7);
  resolveBoxCollision(pos, radius, 41.1, 46.9, -12.7, -7.3);
  resolveBoxCollision(pos, radius, -58.9, -53.1, 21.3, 26.7);
  resolveBoxCollision(pos, radius, 60.4, 75.6, -30.8, -25.2);
  resolveBoxCollision(pos, radius, -36.2, -24.2, 28.7, 35.5);
  resolveBoxCollision(pos, radius, -77.7, -70.3, 4.8, 15.2);
  resolveBoxCollision(pos, radius, 10.8, 20.4, 82.4, 89.6);
  resolveBoxCollision(pos, radius, 62.1, 73.9, 38.2, 45.8);
  resolveBoxCollision(pos, radius, -35.6, -26.4, -8.4, -2.0);
  resolveBoxCollision(pos, radius, 35.8, 44.2, -48.6, -42.4);
  resolveBoxCollision(pos, radius, 20.1, 27.9, -49.2, -42.4);
  resolveBoxCollision(pos, radius, 78.4, 89.6, 50.8, 56.2);
  resolveBoxCollision(pos, radius, 90.2, 96.8, 49.4, 55.6);
  resolveBoxCollision(pos, radius, 18.6, 22.4, 11.1, 14.1);
  resolveBoxCollision(pos, radius, -3.8, 7.8, -66.4, -59.8);
  resolveBoxCollision(pos, radius, 37.7, 43.3, 88.9, 94.1);
  resolveBoxCollision(pos, radius, 84.7, 90.3, 88.9, 94.1);
  resolveBoxCollision(pos, radius, 31.3, 36.7, -20.9, -15.1);
  resolveBoxCollision(pos, radius, 47.1, 52.9, -48.2, -42.8);
  resolveBoxCollision(pos, radius, 71.1, 76.9, 6.8, 12.2);
  resolveBoxCollision(pos, radius, -71.3, -64.7, 44.2, 49.8); // Sergey Skyline house
  resolveBoxCollision(pos, radius, -44.7, -39.4, 76.4, 91.6); // Outskirt 4-bay garages
  // Outskirts Hydro-Transformer (109.5, -45.5), Walk-in Electrician Booth (101.5, -44.8), Vodokanal (61, 29.5), Burst Pipe (50.6, 53.5) & Pisklya House (-56, -6.5)
  resolveBoxCollision(pos, radius, 106.9, 112.1, -47.7, -43.3);
  resolveBoxCollision(pos, radius, 99.3, 103.7, -46.8, -42.8);
  resolveBoxCollision(pos, radius, 57.2, 65.1, 27.4, 31.6);
  resolveBoxCollision(pos, radius, 59.4, 62.0, 26.2, 27.4);
  resolveBoxCollision(pos, radius, 49.4, 51.8, 51.6, 55.4);
  resolveBoxCollision(pos, radius, -59.3, -52.7, -9.5, -9.2);
  resolveBoxCollision(pos, radius, -59.3, -59.0, -9.5, -3.8);
  resolveBoxCollision(pos, radius, -53.0, -52.7, -9.5, -3.8);
  resolveBoxCollision(pos, radius, -59.3, -56.8, -4.1, -3.8);
  resolveBoxCollision(pos, radius, -55.2, -52.7, -4.1, -3.8);
  // Proletarka Village footprints + 2nd Drug Den («Наркопритон Пролетарка-2» at 192, 93)
  resolveCircleCollision(pos, radius, 116, 91, 2.35);
  resolveBoxCollision(pos, radius, 114.5, 121.5, 109.2, 113.8);
  resolveBoxCollision(pos, radius, 136.0, 146.0, 90.2, 97.8);
  resolveBoxCollision(pos, radius, 155.3, 162.7, 108.4, 114.6);
  resolveBoxCollision(pos, radius, 172.3, 179.7, 108.4, 114.6);
  resolveBoxCollision(pos, radius, 188.6, 195.4, 90.2, 95.8);
}

const STEER_FAN_ANGLES = [0, 0.45, -0.45, 0.9, -0.9, 1.35, -1.35, 1.85, -1.85, 2.35, -2.35];

function steerMoveAvoidObstacles(pos: THREE.Vector3, tx: number, tz: number, stepDist: number, radius = 0.45): boolean {
  const dx = tx - pos.x;
  const dz = tz - pos.z;
  const dist = Math.hypot(dx, dz);
  if (dist < 0.01) return false;
  const baseAngle = Math.atan2(dx, dz);
  const oldX = pos.x;
  const oldZ = pos.z;

  let bestScore = -Infinity;
  _steerBestPos.set(oldX, pos.y, oldZ);

  for (let i = 0; i < STEER_FAN_ANGLES.length; i++) {
    const a = baseAngle + STEER_FAN_ANGLES[i];
    _steerTryPos.set(oldX + Math.sin(a) * stepDist, pos.y, oldZ + Math.cos(a) * stepDist);
    resolveNpcWorldCollisions(_steerTryPos, radius);
    const moved = Math.hypot(_steerTryPos.x - oldX, _steerTryPos.z - oldZ);
    const newDist = Math.hypot(tx - _steerTryPos.x, tz - _steerTryPos.z);
    const progress = dist - newDist;
    const score = progress + moved * 0.48 - Math.abs(STEER_FAN_ANGLES[i]) * 0.06 * stepDist;
    if (moved > stepDist * 0.18 && score > bestScore) {
      bestScore = score;
      _steerBestPos.copy(_steerTryPos);
    }
  }

  if (bestScore > -Infinity) {
    pos.x = _steerBestPos.x;
    pos.z = _steerBestPos.z;
  } else {
    // Fallback corner slide so NPCs never snag permanently on wall edges
    const perpA = baseAngle + Math.PI / 2;
    pos.x = oldX + Math.sin(perpA) * stepDist;
    pos.z = oldZ + Math.cos(perpA) * stepDist;
    resolveNpcWorldCollisions(pos, radius);
    if (Math.hypot(pos.x - oldX, pos.z - oldZ) < stepDist * 0.12) {
      pos.x = oldX + (dx / dist) * stepDist;
      pos.z = oldZ + (dz / dist) * stepDist;
      resolveNpcWorldCollisions(pos, radius);
    }
  }
  return true;
}

const BUSH_STASH_SPOTS: [number, number, number][] = [
  [-21, -14.5, 0.95],
  [-18.5, -16, 0.9],
  [8.2, -10.5, 1.0],
  [-35, 12, 1.0],
  [-48, 31, 1.05],
  [-85, 87, 1.1],
  [-98, 86, 0.95],
  [10.2, -27.2, 0.85],
  [37.5, -30.5, 0.9],
  [68.0, -32.8, 0.9],
  [34.0, 11.2, 0.9],
  [-11.8, 55.5, 0.95],
  [39, -15, 1.05],
  [-64, -48, 1.0],
  [9.5, -18.5, 1.15],
  [33.5, -23.0, 1.15],
  [55.5, -9.5, 1.25],
  [-52.0, 26.0, 1.25],
  [45.0, -29.0, 1.25],
  [-48.0, -33.0, 1.25],
  [20.5, -24.8, 1.0],
  [-33.5, 29.8, 1.0],
  [-69.5, -48.5, 1.0],
  [77.5, 99.0, 1.25],
  [-44.8, 29.8, 1.15],
  [-23.0, -19.5, 1.15],
  [84.0, -33.5, 1.2],
];

function resolveBoxCollision(
  pos: THREE.Vector3,
  r: number,
  minX: number,
  maxX: number,
  minZ: number,
  maxZ: number
) {
  const x0 = minX - r;
  const x1 = maxX + r;
  const z0 = minZ - r;
  const z1 = maxZ + r;
  if (pos.x > x0 && pos.x < x1 && pos.z > z0 && pos.z < z1) {
    const dxL = pos.x - x0;
    const dxR = x1 - pos.x;
    const dzT = pos.z - z0;
    const dzB = z1 - pos.z;
    const minPen = Math.min(dxL, dxR, dzT, dzB);
    if (minPen === dxL) pos.x = x0;
    else if (minPen === dxR) pos.x = x1;
    else if (minPen === dzT) pos.z = z0;
    else pos.z = z1;
  }
}

function resolveCircleCollision(
  pos: THREE.Vector3,
  r: number,
  cx: number,
  cz: number,
  objR: number
) {
  const dx = pos.x - cx;
  const dz = pos.z - cz;
  const minDist = r + objR;
  const dSq = dx * dx + dz * dz;
  if (dSq > 0.00001 && dSq < minDist * minDist) {
    const d = Math.sqrt(dSq);
    pos.x = cx + (dx / d) * minDist;
    pos.z = cz + (dz / d) * minDist;
  }
}

function resolveRotatedLocalBox(
  pos: THREE.Vector3,
  r: number,
  cx: number,
  cz: number,
  rotY: number,
  minLX: number,
  maxLX: number,
  minLZ: number,
  maxLZ: number
) {
  const cos = Math.cos(rotY);
  const sin = Math.sin(rotY);
  const dx = pos.x - cx;
  const dz = pos.z - cz;
  let lx = dx * cos - dz * sin;
  let lz = dx * sin + dz * cos;
  const x0 = minLX - r;
  const x1 = maxLX + r;
  const z0 = minLZ - r;
  const z1 = maxLZ + r;
  if (lx > x0 && lx < x1 && lz > z0 && lz < z1) {
    const dxL = lx - x0;
    const dxR = x1 - lx;
    const dzT = lz - z0;
    const dzB = z1 - lz;
    const minPen = Math.min(dxL, dxR, dzT, dzB);
    if (minPen === dxL) lx = x0;
    else if (minPen === dxR) lx = x1;
    else if (minPen === dzT) lz = z0;
    else lz = z1;
    pos.x = cx + lx * cos + lz * sin;
    pos.z = cz - lx * sin + lz * cos;
  }
}

export const SelpoWorld3D: React.FC<SelpoWorld3DProps> = ({
  stats,
  setStats,
  initialSaveSnapshot,
  mods,
  muted,
  gfxSettings,
  onOpenSettings,
  onToggleMute,
  onOpenMods,
  onReturnTitle,
  onLaunchDLC,
  onLaunchFinale,
  onSwitchTo2D,
}) => {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const [weather, setWeather] = useState<WeatherState>(() => initialSaveSnapshot?.weather ?? 'Облачная');
  const [radioOn, setRadioOn] = useState(false);
  const [selectedStoneUseId, setSelectedStoneUseId] = useState<number>(1);
  const [activeMiniGame, setActiveMiniGame] = useState<ActiveMiniGame>(null);
  const [fenceOpen, setFenceOpen] = useState(false);
  const [inventoryOpen, setInventoryOpen] = useState(false);
  const [grishaModalOpen, setGrishaModalOpen] = useState(false);
  const [sellerModalOpen, setSellerModalOpen] = useState(false);
  const [petyaModalOpen, setPetyaModalOpen] = useState(false);
  const [bomzhModalOpen, setBomzhModalOpen] = useState(false);
  const [busModalOpen, setBusModalOpen] = useState(false);
  const [phoneOpen, setPhoneOpen] = useState(false);
  const [lockpickOpen, setLockpickOpen] = useState(false);
  const [lockTargetType, setLockTargetType] = useState<'lada' | 'garageL' | 'garageR' | 'sizo'>('lada');
  const [lockPins, setLockPins] = useState<number[]>([1, 1, 1]);
  const [lockTarget, setLockTarget] = useState<number[]>([2, 4, 1]);
  const [lockHint, setLockHint] = useState<string>('Подбери 3 штифта замка Лады Гранты (выстави цифры и проверь!).');
  const [queueBarOpen, setQueueBarOpen] = useState(false);
  const [queuePosUI, setQueuePosUI] = useState(4);
  const [queueScatteredUI, setQueueScatteredUI] = useState(false);
  const [bomzhReply, setBomzhReply] = useState<string>(
    'Михалыч: «Заходи, браток, грейся у бочки! Мы мирные, пока нас не трогают. Можем махорки отсыпать или по делу подсказать.»'
  );
  const [stashStatesUI, setStashStatesUI] = useState<{ id: number; label: string; planted: boolean }[]>([
    { id: 1, label: 'За Сельпо у ящиков', planted: false },
    { id: 2, label: 'В кустах у забора', planted: false },
    { id: 3, label: 'За кирпичными гаражами', planted: false },
    { id: 4, label: 'Возле домика деда Макара', planted: false },
    { id: 5, label: 'За новой остановкой «Сельпо»', planted: false },
    { id: 6, label: 'У съезда на трассу М-4', planted: false },
  ]);
  const [busEtaUI, setBusEtaUI] = useState<string>('В пути по деревне');
  const [auctionModalOpen, setAuctionModalOpen] = useState(false);
  const [atmModalOpen, setAtmModalOpen] = useState(false);
  const [hospitalModalOpen, setHospitalModalOpen] = useState(false);
  const [homeModalOpen, setHomeModalOpen] = useState(false);
  const [gardenModalOpen, setGardenModalOpen] = useState(false);
  const [armenModalOpen, setArmenModalOpen] = useState(false);
  const [pritonModalOpen, setPritonModalOpen] = useState(false);
  const [sizoModalOpen, setSizoModalOpen] = useState(false);
  const [sizoDetaineeReply, setSizoDetaineeReply] = useState<string>(
    'Бомж Валера: «Сидим тут в СИЗО за самогонный аппарат... Хочешь выйти — внеси залог 50 ₽, вскрой замок или отсиди 10 секунд!»'
  );
  const [sizoServeSecUI, setSizoServeSecUI] = useState<number>(0);
  const [highwayGirlModalOpen, setHighwayGirlModalOpen] = useState(false);
  const [highwayGirlReply, setHighwayGirlReply] = useState<string>(
    '«Привет, красавчик! Стою тут у старого грузовика на М-4... В кабине водилы, кажется, ещё осталась заначка!»'
  );
  const [grishaHpUI, setGrishaHpUI] = useState(150);
  const [sellerHpUI, setSellerHpUI] = useState(120);
  const [crocHpUI, setCrocHpUI] = useState(140);
  const [gardenPlotsUI, setGardenPlotsUI] = useState<{ stage: number; progress: number; water: number; care: number }[]>([
    { stage: 0, progress: 0, water: 55, care: 60 },
    { stage: 0, progress: 0, water: 55, care: 60 },
    { stage: 0, progress: 0, water: 55, care: 60 },
    { stage: 0, progress: 0, water: 55, care: 60 },
  ]);
  const [armenReply, setArmenReply] = useState<string>(
    'Дядя Армен: «Салам, племянник! Вагонное депо за Сельпо тихое. Приноси готовый гашиш — беру по 350 ₽ за штуку!»'
  );
  const [syavaReply, setSyavaReply] = useState<string>(
    'Сява: «Тише, не разбуди крокодила в болоте! Хочешь пройти спокойно — покорми зверя гречкой или бери лесной товар.»'
  );
  const [auctionBid, setAuctionBid] = useState(210);
  const [auctionLog, setAuctionLog] = useState<string>(
    'Данил Басаев: «Свежепригнанный из США Hyundai Solaris! Битый в морду, зато родной пробег! Стартуем с 210 ₽!»'
  );
  const [sellerAnger, setSellerAnger] = useState(0);
  const [grishaReply, setGrishaReply] = useState<string>(
    '«Гражданин! Чё шатаешься по району? Гречку до пятницы не трогать!»'
  );
  const [dockCollapsed, setDockCollapsed] = useState(true);
  const [firstPerson, setFirstPerson] = useState(false);
  const [pointerLocked, setPointerLocked] = useState(false);
  const [crouched, setCrouched] = useState(false);
  const damageOverlayRef = useRef<HTMLDivElement | null>(null);
  const [foxRewardModalOpen, setFoxRewardModalOpen] = useState(false);
  const [chaseModalOpen, setChaseModalOpen] = useState(false);
  const [chaseLineIdx, setChaseLineIdx] = useState(0);
  const [gypsyModalOpen, setGypsyModalOpen] = useState(false);
  const [gypsyReply, setGypsyReply] = useState(
    'Барон Янко: «Ай, дорогой, заходи на чай с коврами! Есть свежий товар, а можем и твою гречку забрать!»'
  );
  const [vasyaModalOpen, setVasyaModalOpen] = useState(false);
  const [vasyaReply, setVasyaReply] = useState(
    'Автомеханик Дядя Вася: «Заезжай на яму! Продам авто-ремкомплект в багажник или переберу движок прямо тут за 80 ₽!»'
  );
  const [azsModalOpen, setAzsModalOpen] = useState(false);
  const [azsReply, setAzsReply] = useState(
    'Оператор АЗС: «Топливо в дефиците — резервуар понемногу подкачивается, а раз в минуту приезжает бензовоз (+55 л)!»'
  );
  const [azsFuelStockUI, setAzsFuelStockUI] = useState(120);
  const [azsDeliveryEtaUI, setAzsDeliveryEtaUI] = useState(60);
  const [bankModalOpen, setBankModalOpen] = useState(false);
  const [bankReply, setBankReply] = useState(
    'Кассирша Зина: «Отделение «Села-дала Банк»! Бабушки пенсию получают — соблюдайте тишину.»'
  );
  const [kioskModalOpen, setKioskModalOpen] = useState(false);
  const [kioskReply, setKioskReply] = useState(
    'Продавщица киоска: «Свежая газява и хрустящие хрумки! Бери пока не разобрали!»'
  );
  const [undergroundModalOpen, setUndergroundModalOpen] = useState(false);
  const [undergroundReply, setUndergroundReply] = useState(
    'Крот: «Заходи тихо, без хвоста. Патроны 9мм, полные обоймы, бронебойки и стволы без номеров!»'
  );
  const [carWashModalOpen, setCarWashModalOpen] = useState(false);
  const [carWashReply, setCarWashReply] = useState(
    'Банши (поправляет ушки бежевого кота): «Мяу! Добро пожаловать на автомойку! Помоем тачку или хочешь подработать +120 ₽ за смену?»'
  );
  const [carWashShiftStep, setCarWashShiftStep] = useState(0);
  const [dumpModalOpen, setDumpModalOpen] = useState(false);
  const [dumpReply, setDumpReply] = useState(
    'Старьёвщик Палыч: «Тащи на свалку всё, что под ногами валяется! Бутылки по 12 ₽, макулатуру по 18 ₽, а ржавый металлолом аж по 28 ₽ за кучу!»'
  );
  const [vityaModalOpen, setVityaModalOpen] = useState(false);
  const [vityaReply, setVityaReply] = useState(
    'Дядя Витя: «Заходи в Пролетарку, братишка! Крутим свежую шаурму на углях, да и шайба снюса под прилавком припрятана!»'
  );
  const [snusActiveSecUI, setSnusActiveSecUI] = useState(0);
  const [inventoryTab, setInventoryTab] = useState<'weapons' | 'supplies' | 'assets'>('weapons');
  const [phoneTab, setPhoneTab] = useState<'kladmen' | 'map' | 'underground' | 'work'>('kladmen');
  const [fishingModalOpen, setFishingModalOpen] = useState(false);
  const [fishingStage, setFishingStage] = useState<'IDLE' | 'WAITING' | 'BITING' | 'CAUGHT'>('IDLE');
  const [fishingCatch, setFishingCatch] = useState<(typeof FISH_CATALOG)[number] | 'BOOT' | null>(null);
  const [arrestProgressUI, setArrestProgressUI] = useState(0);
  const [arrestByName, setArrestByName] = useState('');
  const [phoneLivePos, setPhoneLivePos] = useState({ x: -14, z: -22 });
  const [arenaModalOpen, setArenaModalOpen] = useState(false);
  const [nogganoPlayingUI, setNogganoPlayingUI] = useState(false);
  const [nogganoLyricUI, setNogganoLyricUI] = useState('«Застрахуй братуху, застрахуй!»');
  const [nogganoTrackNameUI, setNogganoTrackNameUI] = useState<string | null>(audio.customNogganoTrackName);
  const [carHudUI, setCarHudUI] = useState<{ name: string; hp: number; fuel: number; kmh: number } | null>(null);
  const [stoneEquipped, setStoneEquipped] = useState(false);
  const [greenhouseVentUI, setGreenhouseVentUI] = useState(false);
  const [greenhouseLampsUI, setGreenhouseLampsUI] = useState(true);
  const [greenhouseDripUI, setGreenhouseDripUI] = useState(false);
  const [webglError, setWebglError] = useState<string | null>(null);
  const [hourLabel, setHourLabel] = useState('15:30 · День');
  const [isNightUI, setIsNightUI] = useState(false);
  const [isDead, setIsDead] = useState(false);
  const [fpsReadout, setFpsReadout] = useState<{ fps: number; scalePct: number } | null>(null);

  const [nearestTargetId, setNearestTargetId] = useState<string | null>(null);
  const [nearestPrompt, setNearestPrompt] = useState<string | null>(null);
  const [statusToast, setStatusToast] = useState<string>(
    'Ты у своего дома! Рядом банк, гараж Дяди Васи, АЗС, киоск, будка водоканала и деревня «Пролетарка» за трассой М-4!'
  );

  const modalOpen =
    activeMiniGame !== null ||
    fenceOpen ||
    inventoryOpen ||
    grishaModalOpen ||
    sellerModalOpen ||
    petyaModalOpen ||
    bomzhModalOpen ||
    busModalOpen ||
    phoneOpen ||
    lockpickOpen ||
    queueBarOpen ||
    auctionModalOpen ||
    atmModalOpen ||
    hospitalModalOpen ||
    homeModalOpen ||
    gardenModalOpen ||
    armenModalOpen ||
    pritonModalOpen ||
    sizoModalOpen ||
    highwayGirlModalOpen ||
    foxRewardModalOpen ||
    chaseModalOpen ||
    gypsyModalOpen ||
    vasyaModalOpen ||
    azsModalOpen ||
    bankModalOpen ||
    kioskModalOpen ||
    undergroundModalOpen ||
    carWashModalOpen ||
    dumpModalOpen ||
    vityaModalOpen ||
    fishingModalOpen ||
    arenaModalOpen ||
    isDead;

  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const aimTargetsRef = useRef<THREE.Object3D[]>([]);
  const applyQualityRef = useRef<((cfg: GraphicsSettings) => void) | null>(null);
  const mirrorRef = useRef({
    stats,
    weather,
    mods,
    firstPerson,
    crouched,
    isDead,
    modalOpen,
    stoneEquipped,
    gfxSettings,
    gardenModalOpen,
    azsModalOpen,
    busModalOpen,
    sizoModalOpen,
  });
  useEffect(() => {
    mirrorRef.current = {
      stats,
      weather,
      mods,
      firstPerson,
      crouched,
      isDead,
      modalOpen,
      stoneEquipped,
      gfxSettings,
      gardenModalOpen,
      azsModalOpen,
      busModalOpen,
      sizoModalOpen,
    };
  }, [
    stats,
    weather,
    mods,
    firstPerson,
    crouched,
    isDead,
    modalOpen,
    stoneEquipped,
    gfxSettings,
    gardenModalOpen,
    azsModalOpen,
    busModalOpen,
    sizoModalOpen,
  ]);

  useEffect(() => {
    if (modalOpen && document.pointerLockElement) {
      document.exitPointerLock?.();
    }
  }, [modalOpen]);

  useEffect(() => {
    void audio.initCustomNogganoFromStorage().then((name) => {
      setNogganoTrackNameUI(name);
    });
    const unsubLyric = audio.subscribeNogganoLyric((line) => setNogganoLyricUI(line));
    const unsubTrack = audio.subscribeNogganoTrack((name) => setNogganoTrackNameUI(name));
    return () => {
      unsubLyric();
      unsubTrack();
    };
  }, []);

  useEffect(() => {
    applyQualityRef.current?.(gfxSettings);
    if (!gfxSettings.showFps) {
      setFpsReadout(null);
    }
  }, [gfxSettings]);

  useEffect(() => {
    if (stats.hp <= 0 && !isDead) {
      setIsDead(true);
      audio.playWasted();
    }
  }, [stats.hp, isDead]);

  // Fishing Minigame Bite Timer
  useEffect(() => {
    if (!fishingModalOpen) return;
    if (fishingStage === 'WAITING') {
      const waitMs = 1700 + Math.random() * 1900;
      const tId = window.setTimeout(() => {
        audio.playSplash(0.75);
        setFishingStage('BITING');
      }, waitMs);
      return () => window.clearTimeout(tId);
    }
    if (fishingStage === 'BITING') {
      const missId = window.setTimeout(() => {
        setFishingStage('IDLE');
        setStatusToast('Рыба сорвалась с крючка! Закинь удочку снова.');
      }, 2400);
      return () => window.clearTimeout(missId);
    }
  }, [fishingModalOpen, fishingStage]);

  // Live Player GPS Coordinate Polling for Phone Map Tab
  useEffect(() => {
    if (!phoneOpen || phoneTab !== 'map') return;
    const syncPos = () => {
      const p = gameStateRef.current.playerPos;
      setPhoneLivePos({ x: Math.round(p.x), z: Math.round(p.z) });
    };
    syncPos();
    const id = window.setInterval(syncPos, 250);
    return () => window.clearInterval(id);
  }, [phoneOpen, phoneTab]);

  const gameStateRef = useRef({
    keys: {} as Record<string, boolean>,
    camYaw: 0,
    camPitch: 0.28,
    camDist: 7.4,
    isDragging: false,
    pointerDownOnCanvas: false,
    pointerDragDistSq: 0,
    lastMouseX: 0,
    lastMouseY: 0,
    lastMouseLookAt: -10000,
    timeHours: 15.5,
    playerPos: new THREE.Vector3(-14, 0, -22.2),
    playerVelY: 0,
    playerGrounded: true,
    jumpCooldown: 0,
    playerYaw: 0,
    swingTimer: 0,
    meleeComboStep: 0,
    reloadTimer: 0,
    reloadDuration: 0.72,
    reloadWeapon: null as 'makarov' | 'furry_smg' | null,
    carWashAnimTimer: 0,
    arrestProgress: 0,
    arrestCooldown: 0,
    arrestingOfficerName: '',
    vehicleHitLastTime: -10,
    carDirtAccum: 0,
    muzzleFlashTimer: 0,
    recoilKick: 0,
    smokeTimer: 0,
    snusTimer: 0,
    waterSprayTimer: 0,
    smgCooldown: 0,
    knockdownTimer: 0,
    damageFlashVal: 0,
    lastBusHit: -10,
    lastSplashTime: -10,
    lastCarCrashTime: -10,
    carSpeed: 0,
    carSteer: 0,
    carPitch: 0,
    carRoll: 0,
    vehicles: {
      granta: { hp: 100, maxHp: 100, fuel: 85, maxFuel: 100 },
      lada2107: { hp: 100, maxHp: 100, fuel: 90, maxFuel: 100 },
      solaris: { hp: 85, maxHp: 100, fuel: 80, maxFuel: 100 },
      niva: { hp: 100, maxHp: 100, fuel: 95, maxFuel: 100 },
      bmw: { hp: 100, maxHp: 100, fuel: 100, maxFuel: 100 },
      lanos: { hp: 100, maxHp: 100, fuel: 92, maxFuel: 100 },
      vaz2109: { hp: 68, maxHp: 100, fuel: 65, maxFuel: 100 },
      vaz2110: { hp: 94, maxHp: 100, fuel: 88, maxFuel: 100 },
    } as Record<VehicleKey, { hp: number; maxHp: number; fuel: number; maxFuel: number }>,
    busHp: 220,
    busMaxHp: 220,
    tractorHp: 180,
    tractorMaxHp: 180,
    carSmokePuffs: [] as { pos: THREE.Vector3; life: number }[],
    azsFuelStock: 120,
    azsDeliveryTimer: 60,
    bankDoorOpen: false,
    bankRobbedTimer: 0,
    nogganoAutoMuted: false,
    ambulance: {
      pos: new THREE.Vector3(-62.0, 0, 9.5),
      yaw: Math.PI,
      hp: 150,
      maxHp: 150,
      state: 'AT_DEPOT' as 'AT_DEPOT' | 'RESPONDING' | 'HEALING' | 'TRANSPORTING' | 'RETURNING',
      stopTimer: 0,
      sirenTimer: 0,
      healPulse: 0,
      stuckTimer: 0,
      carryingRiderId: null as number | null,
    },
    tractorPos: new THREE.Vector3(24.5, 0, 31.5),
    landingSquash: 0,
    smokePuffs: [] as { pos: THREE.Vector3; life: number }[],
    shells: [] as { pos: THREE.Vector3; vel: THREE.Vector3; rot: THREE.Vector3; life: number; bounced: boolean }[],
    hitParticles: [] as { pos: THREE.Vector3; vel: THREE.Vector3; life: number }[],
    grishaPos: new THREE.Vector3(14, 0, -3),
    grishaPatrolDir: 1,
    grishaDistractedTimer: 0,
    grishaStunTimer: 0,
    grishaSwingTimer: 0,
    grishaHp: 150,
    grishaReviveTimer: 0,
    selpoDoorOpen: false,
    homeDoorOpen: false,
    hospitalDoorOpen: false,
    hideoutGatesOpen: false,
    greenhouseDoorOpen: false,
    garageLDoorOpen: false,
    garageRDoorOpen: false,
    policeDoorOpen: false,
    sizoDoorOpen: false,
    inSizo: false,
    sizoServeTimer: 0,
    truckLooted: false,
    hideoutLooted: false,
    garageLLooted: false,
    garageRLooted: false,
    junkieHouseLooted: false,
    lakeFished: false,
    queueShiftTimer: 0,
    queuePlayerSlot: 4,
    queueScatteredTimer: 0,
    queueVillagers: [
      { id: 0, name: 'Пётр Петрович', basePos: new THREE.Vector3(1.1, 0, -3.7), pos: new THREE.Vector3(1.1, 0, -3.7), yaw: Math.PI, hp: 70, maxHp: 70, defeated: false, reviveTimer: 0, lastCarHit: -10 },
      { id: 1, name: 'Тётка Клава', basePos: new THREE.Vector3(1.2, 0, -2.8), pos: new THREE.Vector3(1.2, 0, -2.8), yaw: Math.PI, hp: 70, maxHp: 70, defeated: false, reviveTimer: 0, lastCarHit: -10 },
      { id: 2, name: 'Дед Егор', basePos: new THREE.Vector3(1.3, 0, -1.9), pos: new THREE.Vector3(1.3, 0, -1.9), yaw: Math.PI, hp: 70, maxHp: 70, defeated: false, reviveTimer: 0, lastCarHit: -10 },
      { id: 3, name: 'Студент Лёха', basePos: new THREE.Vector3(1.4, 0, -1.0), pos: new THREE.Vector3(1.4, 0, -1.0), yaw: Math.PI, hp: 70, maxHp: 70, defeated: false, reviveTimer: 0, lastCarHit: -10 },
    ],
    pitBikeRiders: [
      {
        id: 0,
        name: 'Школьник Вадик',
        color: 0xef4444,
        pos: new THREE.Vector3(-4, 0, 2),
        yaw: Math.PI / 2,
        speed: 9.6,
        wpIdx: 1,
        waypoints: [
          new THREE.Vector3(-7, 0, 2),
          new THREE.Vector3(24, 0, 2),
          new THREE.Vector3(24, 0, -38),
          new THREE.Vector3(76, 0, -38),
          new THREE.Vector3(76, 0, -44),
          new THREE.Vector3(76, 0, -38),
          new THREE.Vector3(56, 0, -38),
          new THREE.Vector3(56, 0, -21.5),
          new THREE.Vector3(72, 0, -21.5),
          new THREE.Vector3(56, 0, -21.5),
          new THREE.Vector3(56, 0, -38),
          new THREE.Vector3(24, 0, -38),
          new THREE.Vector3(24, 0, 2),
          new THREE.Vector3(52, 0, 2),
          new THREE.Vector3(52, 0, 17),
          new THREE.Vector3(-7, 0, 17),
        ],
        state: 'RIDING' as 'RIDING' | 'FLYING' | 'DOWN' | 'IN_AMBULANCE' | 'IN_HOSPITAL',
        riderPos: new THREE.Vector3(-4, 0, 2),
        riderVel: new THREE.Vector3(),
        downTimer: 0,
        hospitalTimer: 0,
        permanentlyDown: false,
        ditchCrash: false,
        fartCooldown: 0.4,
        poleCooldown: 6,
        crashCooldown: 8,
        looted: false,
        hp: 40,
        maxHp: 40,
      },
      {
        id: 1,
        name: 'Школьник Толик',
        color: 0x22c55e,
        pos: new THREE.Vector3(-52, 0, 2),
        yaw: Math.PI / 2,
        speed: 10.2,
        wpIdx: 1,
        waypoints: [
          new THREE.Vector3(-67, 0, 2),
          new THREE.Vector3(-7, 0, 2),
          new THREE.Vector3(-7, 0, 17),
          new THREE.Vector3(52, 0, 17),
          new THREE.Vector3(52, 0, 64),
          new THREE.Vector3(102, 0, 64),
          new THREE.Vector3(-7, 0, 64),
          new THREE.Vector3(-7, 0, 17),
          new THREE.Vector3(-67, 0, 17),
        ],
        state: 'RIDING' as 'RIDING' | 'FLYING' | 'DOWN' | 'IN_AMBULANCE' | 'IN_HOSPITAL',
        riderPos: new THREE.Vector3(-52, 0, 2),
        riderVel: new THREE.Vector3(),
        downTimer: 0,
        hospitalTimer: 0,
        permanentlyDown: false,
        ditchCrash: false,
        fartCooldown: 0.8,
        poleCooldown: 9,
        crashCooldown: 10,
        looted: false,
        hp: 40,
        maxHp: 40,
      },
      {
        id: 2,
        name: 'Школьник Димон',
        color: 0xf97316,
        pos: new THREE.Vector3(-7, 0, 48),
        yaw: Math.PI,
        speed: 9.8,
        wpIdx: 1,
        waypoints: [
          new THREE.Vector3(-7, 0, 48),
          new THREE.Vector3(-7, 0, 2),
          new THREE.Vector3(-42, 0, 2),
          new THREE.Vector3(-42, 0, -14),
          new THREE.Vector3(-42, 0, 2),
          new THREE.Vector3(-14, 0, 2),
          new THREE.Vector3(-14, 0, -22),
          new THREE.Vector3(-14, 0, 2),
          new THREE.Vector3(-7, 0, 2),
          new THREE.Vector3(-7, 0, 17),
          new THREE.Vector3(-40, 0, 17),
          new THREE.Vector3(-40, 0, 38.5),
          new THREE.Vector3(-82, 0, 38.5),
          new THREE.Vector3(-82, 0, 78),
          new THREE.Vector3(-82, 0, 38.5),
          new THREE.Vector3(-40, 0, 38.5),
          new THREE.Vector3(-40, 0, 17),
          new THREE.Vector3(-7, 0, 17),
        ],
        state: 'RIDING' as 'RIDING' | 'FLYING' | 'DOWN' | 'IN_AMBULANCE' | 'IN_HOSPITAL',
        riderPos: new THREE.Vector3(-7, 0, 48),
        riderVel: new THREE.Vector3(),
        downTimer: 0,
        hospitalTimer: 0,
        permanentlyDown: false,
        ditchCrash: false,
        fartCooldown: 1.2,
        poleCooldown: 8,
        crashCooldown: 9,
        looted: false,
        hp: 40,
        maxHp: 40,
      },
    ],
    sellerPos: new THREE.Vector3(-2.1, 0.2, -12.4),
    sellerHp: 120,
    sellerReviveTimer: 0,
    sellerAngryTimer: 0,
    sellerSurrenderTimer: 0,
    sellerRobbed: false,
    sellerLastHit: 0,
    barsikPos: new THREE.Vector3(4.5, 0, 4.5),
    barsikHasStone: false,
    barsikHissTimer: 0,
    barsikLastAutoHiss: -10,
    crocPos: new THREE.Vector3(-92, 0, 89),
    crocHp: 140,
    crocCalmTimer: 0,
    crocLastBite: -10,
    crocSnapTimer: 0,
    denStashLooted: false,
    foxPos: new THREE.Vector3(-94, 0, -28),
    ladaPos: new THREE.Vector3(18.2, 0, -23.2),
    ladaYaw: 0,
    lada2107Pos: new THREE.Vector3(-7.2, 0, -26.5),
    lada2107Yaw: 0,
    solarisPos: new THREE.Vector3(77.2, 0, -48),
    solarisYaw: 0,
    nivaPos: new THREE.Vector3(26.2, 0, 17),
    nivaYaw: Math.PI / 2,
    nivaWpIdx: 1,
    nivaPauseTimer: 0,
    nivaDriverActive: true,
    bmwPos: new THREE.Vector3(86.5, 0, 27.5),
    bmwYaw: -0.35,
    lanosPos: new THREE.Vector3(148.5, 0, 96.5),
    lanosYaw: -0.25,
    vaz2109Pos: new THREE.Vector3(153.5, 0, 108.5),
    vaz2109Yaw: 0,
    vaz2110Pos: new THREE.Vector3(170.0, 0, 108.5),
    vaz2110Yaw: 0,
    busPos: new THREE.Vector3(-5, 0, 18.0),
    busYaw: Math.PI / 2,
    busWpIdx: 0,
    busState: 'APPROACHING' as 'APPROACHING' | 'STOPPED' | 'HIGHWAY',
    busStopTimer: 0,
    stoneGroundPos: null as THREE.Vector3 | null,
    stoneFlashTimer: 0,
    stoneFlying: null as null | {
      start: THREE.Vector3;
      end: THREE.Vector3;
      t: number;
      useId: number;
    },
    bullets: [] as { pos: THREE.Vector3; vel: THREE.Vector3; yaw: number; life: number; dmg: number }[],
    enemyBullets: [] as { pos: THREE.Vector3; vel: THREE.Vector3; life: number; dmg: number }[],
    cashDrops: [
      // Combat boss drops (IDs 101..103 looked up by ID)
      { id: 101, pos: new THREE.Vector3(0, 0, 0), amount: 250, ammo: 16, mayo: 1, grechka: 0, hashish: 0, taken: true },
      { id: 102, pos: new THREE.Vector3(-2.1, 0.2, -12.4), amount: 220, ammo: 0, mayo: 2, grechka: 3, hashish: 0, taken: true },
      { id: 103, pos: new THREE.Vector3(-92, 0, 89), amount: 180, ammo: 0, mayo: 0, grechka: 0, hashish: 1, taken: true },
      // Open-world cash bundles ONLY in bushes/stashes, each with 5% spawn chance!
      ...BUSH_STASH_SPOTS.map(([bx, bz], idx) => ({
        id: idx + 1,
        pos: new THREE.Vector3(bx + (idx % 2 === 0 ? 0.22 : -0.22), 0, bz + 0.18),
        amount: 60 + ((idx * 15) % 85),
        ammo: 0,
        mayo: 0,
        grechka: 0,
        hashish: 0,
        taken: Math.random() >= 0.05,
      })),
    ],
    cottages: [
      { id: 1, name: 'Домик деда Макара', pos: new THREE.Vector3(14, 0, -26), rotY: 0, sold: false, looted: false },
      { id: 2, name: 'Хата тёти Вали', pos: new THREE.Vector3(-42, 0, -20), rotY: 0, sold: false, looted: false },
      { id: 3, name: 'Изба кузнеца Семёна', pos: new THREE.Vector3(44, 0, 24), rotY: Math.PI, sold: false, looted: false },
      { id: 4, name: 'Дом тёщи Галины', pos: new THREE.Vector3(44, 0, -10), rotY: 0, sold: false, looted: false },
      { id: 5, name: 'Изба лесника Фёдора', pos: new THREE.Vector3(-56, 0, 24), rotY: Math.PI, sold: false, looted: false },
      { id: 6, name: 'Рыбацкая дача №1', pos: new THREE.Vector3(40.5, 0, 91.5), rotY: Math.PI / 2, sold: false, looted: false },
      { id: 7, name: 'Коттедж у озера №2', pos: new THREE.Vector3(87.5, 0, 91.5), rotY: -Math.PI / 2, sold: false, looted: false },
      { id: 8, name: 'Хата бабы Люси', pos: new THREE.Vector3(34, 0, -18), rotY: -Math.PI / 2, sold: false, looted: false },
      { id: 9, name: 'Изба сторожа Кузьмы', pos: new THREE.Vector3(50, 0, -45.5), rotY: 0, sold: false, looted: false },
      { id: 10, name: 'Хутор пасечника Егора', pos: new THREE.Vector3(74, 0, 9.5), rotY: 0, sold: false, looted: false },
    ],
    gardenPlots: [
      { stage: 0, progress: 0, water: 55, care: 60 },
      { stage: 0, progress: 0, water: 55, care: 60 },
      { stage: 0, progress: 0, water: 55, care: 60 },
      { stage: 0, progress: 0, water: 55, care: 60 },
    ],
    greenhouseVentOpen: false,
    greenhouseLampsOn: true,
    greenhouseAutoDrip: false,
    greenhouseFertTimer: 0,
    wheels: [
      { id: 1, kind: 'tractor' as const, pos: new THREE.Vector3(55.5, 0, -9.5), isRear: true, found: false, hint: 'В кустах в восточном берёзовом лесу' },
      { id: 2, kind: 'tractor' as const, pos: new THREE.Vector3(-52.0, 0, 26.0), isRear: true, found: false, hint: 'В кустах в западном лесу за участком' },
      { id: 3, kind: 'tractor' as const, pos: new THREE.Vector3(45.0, 0, -29.0), isRear: false, found: false, hint: 'В кустах севернее дороги к гаражам' },
      { id: 4, kind: 'tractor' as const, pos: new THREE.Vector3(-48.0, 0, -33.0), isRear: false, found: false, hint: 'В кустах за хатой тёти Вали' },
      { id: 5, kind: 'trailer' as const, pos: new THREE.Vector3(77.5, 0, 99.0), isRear: false, found: false, hint: 'В кустах у восточного берега Карпового озера' },
      { id: 6, kind: 'trailer' as const, pos: new THREE.Vector3(-44.8, 0, 29.8), isRear: false, found: false, hint: 'В кустах на обочине западнее гаражей бомжей' },
      { id: 7, kind: 'trailer' as const, pos: new THREE.Vector3(-23.0, 0, -19.5), isRear: false, found: false, hint: 'В кустах за огородом у дома ГГ' },
      { id: 8, kind: 'trailer' as const, pos: new THREE.Vector3(84.0, 0, -33.5), isRear: false, found: false, hint: 'В кустах за автосалоном Данила' },
    ],
    scavengePiles: [
      { id: 1, kind: 'bottles' as const, pos: new THREE.Vector3(-17.8, 0, 50.8), collected: false, respawnTimer: 0 },
      { id: 2, kind: 'scrap' as const, pos: new THREE.Vector3(-20.4, 0, 53.2), collected: false, respawnTimer: 0 },
      { id: 3, kind: 'paper' as const, pos: new THREE.Vector3(-16.2, 0, 48.2), collected: false, respawnTimer: 0 },
      { id: 4, kind: 'bottles' as const, pos: new THREE.Vector3(8.2, 0, -3.6), collected: false, respawnTimer: 0 },
      { id: 5, kind: 'paper' as const, pos: new THREE.Vector3(-6.2, 0, -13.0), collected: false, respawnTimer: 0 },
      { id: 6, kind: 'scrap' as const, pos: new THREE.Vector3(-37.2, 0, 34.8), collected: false, respawnTimer: 0 },
      { id: 7, kind: 'bottles' as const, pos: new THREE.Vector3(37.4, 0, 12.8), collected: false, respawnTimer: 0 },
      { id: 8, kind: 'paper' as const, pos: new THREE.Vector3(-26.5, 0, -3.5), collected: false, respawnTimer: 0 },
      { id: 9, kind: 'scrap' as const, pos: new THREE.Vector3(-4.6, 0, -55.2), collected: false, respawnTimer: 0 },
      { id: 10, kind: 'bottles' as const, pos: new THREE.Vector3(62.2, 0, -29.8), collected: false, respawnTimer: 0 },
      { id: 11, kind: 'paper' as const, pos: new THREE.Vector3(70.5, 0, 44.5), collected: false, respawnTimer: 0 },
      { id: 12, kind: 'scrap' as const, pos: new THREE.Vector3(106.5, 0, 54.4), collected: false, respawnTimer: 0 },
    ],
    bikeWheelPos: new THREE.Vector3(-34, 0, -12),
    weaponPickups: [
      { id: 'knuckles' as const, pos: new THREE.Vector3(9.5, 0.08, -18.5), taken: false },
      { id: 'dildo' as const, pos: new THREE.Vector3(33.5, 0.08, -23.0), taken: false },
      { id: 'makarov' as const, pos: new THREE.Vector3(-64.5, 0, -44.2), taken: false },
    ],
    hayBales: [
      { id: 1, pos: new THREE.Vector3(32, 0, 28), taken: false },
      { id: 2, pos: new THREE.Vector3(38, 0, 35), taken: false },
      { id: 3, pos: new THREE.Vector3(25, 0, 38), taken: false },
    ],
    bomzhes: [
      { id: 0, name: 'Бомж Михалыч', pos: new THREE.Vector3(-34.2, 0, 35.4), home: new THREE.Vector3(-34.2, 0, 35.4), hp: 90, maxHp: 90, hostile: false, defeated: false, reviveTimer: 0, lastHit: -10, lastCarHit: -10 },
      { id: 1, name: 'Бомж Сифон', pos: new THREE.Vector3(-30.5, 0, 34.0), home: new THREE.Vector3(-30.5, 0, 34.0), hp: 90, maxHp: 90, hostile: false, defeated: false, reviveTimer: 0, lastHit: -10, lastCarHit: -10 },
      { id: 2, name: 'Бомж Борода', pos: new THREE.Vector3(-31.8, 0, 30.8), home: new THREE.Vector3(-31.8, 0, 30.8), hp: 90, maxHp: 90, hostile: false, defeated: false, reviveTimer: 0, lastHit: -10, lastCarHit: -10 },
    ],
    sergeants: [
      { id: 0, name: 'Сержант Петров', home: new THREE.Vector3(-23.8, 0.18, 10.2), pos: new THREE.Vector3(-23.8, 0.18, 10.2), rotY: 0.12, hp: 110, maxHp: 110, defeated: false, reviveTimer: 0, lastHit: -10, lastCarHit: -10 },
      { id: 1, name: 'Сержант Васильев', home: new THREE.Vector3(-21.6, 0.18, 9.2), pos: new THREE.Vector3(-21.6, 0.18, 9.2), rotY: -0.35, hp: 110, maxHp: 110, defeated: false, reviveTimer: 0, lastHit: -10, lastCarHit: -10 },
      { id: 2, name: 'Сержант Семёнов', home: new THREE.Vector3(-24.2, 0, 13.8), pos: new THREE.Vector3(-24.2, 0, 13.8), rotY: 0.25, hp: 110, maxHp: 110, defeated: false, reviveTimer: 0, lastHit: -10, lastCarHit: -10 },
    ],
    gypsies: [
      { id: 0, name: 'Барон Янко', pos: new THREE.Vector3(13.6, 0, 79.2), home: new THREE.Vector3(13.6, 0, 79.2), hp: 85, maxHp: 85, hostile: false, defeated: false, reviveTimer: 0, lastHit: -10, lastCarHit: -10 },
      { id: 1, name: 'Цыган Рамир', pos: new THREE.Vector3(17.8, 0, 78.6), home: new THREE.Vector3(17.8, 0, 78.6), hp: 85, maxHp: 85, hostile: false, defeated: false, reviveTimer: 0, lastHit: -10, lastCarHit: -10 },
      { id: 2, name: 'Цыганка Зара', pos: new THREE.Vector3(15.6, 0, 80.5), home: new THREE.Vector3(15.6, 0, 80.5), hp: 80, maxHp: 80, hostile: false, defeated: false, reviveTimer: 0, lastHit: -10, lastCarHit: -10 },
    ],
    trapJunkies: [
      { id: 0, name: 'Наркоман Коля-Винт', pos: new THREE.Vector3(-55.4, 0.2, 46.8), home: new THREE.Vector3(-55.4, 0.2, 46.8), hp: 70, maxHp: 70, hostile: false, defeated: false, reviveTimer: 0, lastHit: -10, lastCarHit: -10 },
      { id: 1, name: 'Наркоман Паша-Фен', pos: new THREE.Vector3(-52.4, 0.2, 47.3), home: new THREE.Vector3(-52.4, 0.2, 47.3), hp: 70, maxHp: 70, hostile: false, defeated: false, reviveTimer: 0, lastHit: -10, lastCarHit: -10 },
    ],
    bankGrandmas: [
      { id: 0, name: 'Бабушка Нина (пенсия)', pos: new THREE.Vector3(-32.2, 0.18, -5.6), home: new THREE.Vector3(-32.2, 0.18, -5.6), hp: 65, maxHp: 65, defeated: false, reviveTimer: 0, reward: 55, lastCarHit: -10 },
      { id: 1, name: 'Бабушка Тамара (пенсия)', pos: new THREE.Vector3(-29.7, 0.18, -5.3), home: new THREE.Vector3(-29.7, 0.18, -5.3), hp: 65, maxHp: 65, defeated: false, reviveTimer: 0, reward: 55, lastCarHit: -10 },
    ],
    outskirtZeks: [
      { id: 0, name: 'Зек Хмурый', pos: new THREE.Vector3(-35.2, 0, 104.0), home: new THREE.Vector3(-35.2, 0, 104.0), hp: 95, maxHp: 95, hostile: false, defeated: false, reviveTimer: 0, lastHit: -10, lastCarHit: -10 },
      { id: 1, name: 'Зек Сиплый', pos: new THREE.Vector3(-32.6, 0, 103.5), home: new THREE.Vector3(-32.6, 0, 103.5), hp: 95, maxHp: 95, hostile: false, defeated: false, reviveTimer: 0, lastHit: -10, lastCarHit: -10 },
    ],
    outskirtGypsies: [
      { id: 0, name: 'Бродячий цыган Карло', pos: new THREE.Vector3(-13.2, 0, 110.0), home: new THREE.Vector3(-13.2, 0, 110.0), hp: 85, maxHp: 85, hostile: true, defeated: false, reviveTimer: 0, lastHit: -10, lastCarHit: -10 },
      { id: 1, name: 'Бродячий цыган Мирча', pos: new THREE.Vector3(-10.8, 0, 109.5), home: new THREE.Vector3(-10.8, 0, 109.5), hp: 85, maxHp: 85, hostile: true, defeated: false, reviveTimer: 0, lastHit: -10, lastCarHit: -10 },
    ],
    chaseNpc: {
      name: 'Выдра Чейз',
      pos: new THREE.Vector3(68, 0.2, 43.2),
      hp: 130,
      maxHp: 130,
      defeated: false,
      reviveTimer: 0,
      lastCarHit: -10,
    },
    namedNpcs: {
      babka: { name: 'Бабка Зинаида', pos: new THREE.Vector3(-3.2, 0, -3.75), hp: 75, maxHp: 75, defeated: false, reviveTimer: 0, reward: 65, lastCarHit: -10 },
      vasya: { name: 'Тракторист Вася', pos: new THREE.Vector3(41.8, 0, 20.6), hp: 95, maxHp: 95, defeated: false, reviveTimer: 0, reward: 80, lastCarHit: -10 },
      nurse: { name: 'Медсестра Галина', pos: new THREE.Vector3(-74.8, 0.2, 10), hp: 80, maxHp: 80, defeated: false, reviveTimer: 0, reward: 70, lastCarHit: -10 },
      petya: { name: 'Дядя Петя', pos: new THREE.Vector3(68.0, 0, -28.9), hp: 90, maxHp: 90, defeated: false, reviveTimer: 0, reward: 95, lastCarHit: -10 },
      danil: { name: 'Данил Басаев', pos: new THREE.Vector3(72.8, 0, -46.2), hp: 95, maxHp: 95, defeated: false, reviveTimer: 0, reward: 110, lastCarHit: -10 },
      armen: { name: 'Дядя Армен', pos: new THREE.Vector3(6.1, 0, -61.5), hp: 100, maxHp: 100, defeated: false, reviveTimer: 0, reward: 120, lastCarHit: -10 },
      syava: { name: 'Барыга Сява', pos: new THREE.Vector3(-93.5, 0, 83.2), hp: 90, maxHp: 90, defeated: false, reviveTimer: 0, reward: 100, lastCarHit: -10 },
      salty: { name: 'Солевой наркоман', pos: new THREE.Vector3(37.4, 0, 14.0), hp: 65, maxHp: 65, defeated: false, reviveTimer: 0, reward: 35, lastCarHit: -10 },
      highwayGirl: { name: 'Девочка на трассе', pos: new THREE.Vector3(100.5, 0, 57.2), hp: 70, maxHp: 70, defeated: false, reviveTimer: 0, reward: 85, lastCarHit: -10 },
      vasyaMech: { name: 'Дядя Вася-механик', pos: new THREE.Vector3(42.6, 0, -43.8), hp: 95, maxHp: 95, defeated: false, reviveTimer: 0, reward: 90, lastCarHit: -10 },
      banshi: { name: 'Банши (Автомойка)', pos: new THREE.Vector3(89.0, 0, 55.6), hp: 90, maxHp: 90, defeated: false, reviveTimer: 0, reward: 95, lastCarHit: -10 },
      dumpScavenger: { name: 'Старьёвщик Палыч', pos: new THREE.Vector3(-17.6, 0, 45.2), hp: 90, maxHp: 90, defeated: false, reviveTimer: 0, reward: 75, lastCarHit: -10 },
    },
    busStopNpcs: [
      { id: 0, name: 'Пассажир Толик', pos: new THREE.Vector3(32.5, 0, 13.6), hp: 70, maxHp: 70, defeated: false, reviveTimer: 0, lastCarHit: -10 },
      { id: 1, name: 'Тётка Нина', pos: new THREE.Vector3(35.3, 0, 13.9), hp: 70, maxHp: 70, defeated: false, reviveTimer: 0, lastCarHit: -10 },
    ],
    sportikiSpawned: false,
    sportiki: [
      { id: 0, active: false, pos: new THREE.Vector3(0, 0, 0), hp: 85, lastHit: -10 },
      { id: 1, active: false, pos: new THREE.Vector3(0, 0, 0), hp: 85, lastHit: -10 },
      { id: 2, active: false, pos: new THREE.Vector3(0, 0, 0), hp: 85, lastHit: -10 },
    ],
    strollingVillagers: [
      { id: 0, name: 'Селянин Игорь', pos: new THREE.Vector3(-12, 0, 5.2), pA: new THREE.Vector3(-12, 0, 5.2), pB: new THREE.Vector3(16, 0, 5.2), dir: 1, speed: 1.55, hp: 70, maxHp: 70, defeated: false, reviveTimer: 0, lastCarHit: -10 },
      { id: 1, name: 'Селянка Оля', pos: new THREE.Vector3(-28, 0, 14.0), pA: new THREE.Vector3(-28, 0, 14.0), pB: new THREE.Vector3(-6, 0, 14.0), dir: 1, speed: 1.4, hp: 70, maxHp: 70, defeated: false, reviveTimer: 0, lastCarHit: -10 },
      { id: 2, name: 'Мужик Степан', pos: new THREE.Vector3(27.5, 0, -2), pA: new THREE.Vector3(27.5, 0, -2), pB: new THREE.Vector3(27.5, 0, -24), dir: 1, speed: 1.6, hp: 70, maxHp: 70, defeated: false, reviveTimer: 0, lastCarHit: -10 },
      { id: 3, name: 'Пацан Костя', pos: new THREE.Vector3(-64, 0, 13.6), pA: new THREE.Vector3(-64, 0, 13.6), pB: new THREE.Vector3(-44, 0, 13.6), dir: 1, speed: 1.45, hp: 70, maxHp: 70, defeated: false, reviveTimer: 0, lastCarHit: -10 },
    ],
    shahed: {
      active: false,
      pos: new THREE.Vector3(45, 16, 45),
      respawnTimer: 0,
      buzzTimer: 0,
    },
    saltyJunkieLineIdx: 0,
    stashSpots: [
      { id: 1, label: 'За Сельпо у ящиков', pos: new THREE.Vector3(-5.6, 0, -13.8), planted: false },
      { id: 2, label: 'В кустах у забора', pos: new THREE.Vector3(37.5, 0, -30.5), planted: false },
      { id: 3, label: 'За кирпичными гаражами', pos: new THREE.Vector3(68.0, 0, -32.8), planted: false },
      { id: 4, label: 'Возле домика деда Макара', pos: new THREE.Vector3(10.2, 0, -27.2), planted: false },
      { id: 5, label: 'За новой остановкой «Сельпо»', pos: new THREE.Vector3(34.0, 0, 11.2), planted: false },
      { id: 6, label: 'У съезда на трассу М-4', pos: new THREE.Vector3(-11.8, 0, 55.5), planted: false },
    ],
    junkies: [
      { id: 0, active: false, pos: new THREE.Vector3(-32, 0, 42), targetStashId: null as number | null, leaving: false, knockedTimer: 0, hp: 60 },
      { id: 1, active: false, pos: new THREE.Vector3(18, 0, 52), targetStashId: null as number | null, leaving: false, knockedTimer: 0, hp: 60 },
      { id: 2, active: false, pos: new THREE.Vector3(-48, 0, -6), targetStashId: null as number | null, leaving: false, knockedTimer: 0, hp: 60 },
    ],
    birdStrikes: [] as { x: number; z: number; timer: number }[],
    lastHitTime: 0,
    lastArrestTime: -20,
    bomzhLooted: false,
    outskirtGarage1Open: false,
    outskirtGarage2Open: false,
    outskirtGaragesLooted: false,
    sergeyNpc: {
      name: 'Сергей Скайлайн',
      pos: new THREE.Vector3(-68.75, 0.16, 47.82),
      hp: 100,
      maxHp: 100,
      defeated: false,
      reviveTimer: 0,
      lastCarHit: -10,
      doorOpen: false,
    },
    pisklya: {
      name: 'Пискля',
      pos: new THREE.Vector3(-56.0, 0.16, -7.85),
      home: new THREE.Vector3(-56.0, 0.16, -7.85),
      hp: 130,
      maxHp: 130,
      talkCount: 0,
      hostile: false,
      defeated: false,
      reviveTimer: 0,
      doorOpen: false,
      shootCooldown: 0.4,
      muzzleFlashTimer: 0,
      lastCarHit: -10,
    },
    uncleVitya: {
      name: 'Дядя Витя',
      pos: new THREE.Vector3(118.0, 0.15, 111.6),
      home: new THREE.Vector3(118.0, 0.15, 111.6),
      hp: 100,
      maxHp: 100,
      defeated: false,
      reviveTimer: 0,
      reward: 110,
      lastCarHit: -10,
    },
    armenians: [
      { id: 0, name: 'Армянин Ашот', pos: new THREE.Vector3(156.5, 0, 106.5), home: new THREE.Vector3(156.5, 0, 106.5), hp: 90, maxHp: 90, defeated: false, reviveTimer: 0, reward: 95, lastCarHit: -10 },
      { id: 1, name: 'Армянин Карен', pos: new THREE.Vector3(172.5, 0, 106.5), home: new THREE.Vector3(172.5, 0, 106.5), hp: 90, maxHp: 90, defeated: false, reviveTimer: 0, reward: 95, lastCarHit: -10 },
    ],
    electrician: {
      name: 'Электрик Михалыч',
      pos: new THREE.Vector3(102.25, 0.14, -44.32),
      home: new THREE.Vector3(102.25, 0.14, -44.32),
      hp: 85,
      maxHp: 85,
      defeated: false,
      reviveTimer: 0,
      reward: 60,
      lastCarHit: -10,
    },
    electricianDoorOpen: false,
    vodokanalWorkers: [
      { id: 0, name: 'Васёк (Водоканал)', pos: new THREE.Vector3(59.3, 0, 26.1), home: new THREE.Vector3(59.3, 0, 26.1), hp: 85, maxHp: 85, defeated: false, reviveTimer: 0, reward: 65, lastCarHit: -10 },
      { id: 1, name: 'Петрович (Водоканал)', pos: new THREE.Vector3(62.1, 0, 26.2), home: new THREE.Vector3(62.1, 0, 26.2), hp: 85, maxHp: 85, defeated: false, reviveTimer: 0, reward: 65, lastCarHit: -10 },
    ],
    proletarkaPritonDoorOpen: false,
    proletarkaPritonLooted: false,
    proletarkaJunkies: [
      { id: 0, name: 'Жора-Фен', pos: new THREE.Vector3(190.4, 0.16, 92.4), home: new THREE.Vector3(190.4, 0.16, 92.4), hp: 85, maxHp: 85, hostile: false, defeated: false, reviveTimer: 0, lastHit: -10, lastCarHit: -10 },
      { id: 1, name: 'Сява-Южный', pos: new THREE.Vector3(193.2, 0, 96.8), home: new THREE.Vector3(193.2, 0, 96.8), hp: 90, maxHp: 90, hostile: false, defeated: false, reviveTimer: 0, lastHit: -10, lastCarHit: -10 },
    ],
    lastSteamSoundTime: -10,
  });

  const saveAppliedRef = useRef(false);
  useEffect(() => {
    if (!initialSaveSnapshot || saveAppliedRef.current) return;
    saveAppliedRef.current = true;
    const g = gameStateRef.current;
    g.timeHours = initialSaveSnapshot.timeHours ?? g.timeHours;
    if (Array.isArray(initialSaveSnapshot.playerPos)) {
      g.playerPos.set(...initialSaveSnapshot.playerPos);
    }
    if (typeof initialSaveSnapshot.playerYaw === 'number') {
      g.playerYaw = initialSaveSnapshot.playerYaw;
    }
    if (initialSaveSnapshot.vehicles) {
      const vMap = initialSaveSnapshot.vehicles;
      if (vMap.granta) {
        g.ladaPos.set(...vMap.granta.pos);
        g.ladaYaw = vMap.granta.yaw;
        g.vehicles.granta.hp = vMap.granta.hp;
        g.vehicles.granta.fuel = vMap.granta.fuel;
      }
      if (vMap.lada2107) {
        g.lada2107Pos.set(...vMap.lada2107.pos);
        g.lada2107Yaw = vMap.lada2107.yaw;
        g.vehicles.lada2107.hp = vMap.lada2107.hp;
        g.vehicles.lada2107.fuel = vMap.lada2107.fuel;
      }
      if (vMap.solaris) {
        g.solarisPos.set(...vMap.solaris.pos);
        g.solarisYaw = vMap.solaris.yaw;
        g.vehicles.solaris.hp = vMap.solaris.hp;
        g.vehicles.solaris.fuel = vMap.solaris.fuel;
      }
      if (vMap.niva) {
        g.nivaPos.set(...vMap.niva.pos);
        g.nivaYaw = vMap.niva.yaw;
        g.vehicles.niva.hp = vMap.niva.hp;
        g.vehicles.niva.fuel = vMap.niva.fuel;
      }
      if (vMap.bmw) {
        g.bmwPos.set(...vMap.bmw.pos);
        g.bmwYaw = vMap.bmw.yaw;
        g.vehicles.bmw.hp = vMap.bmw.hp;
        g.vehicles.bmw.fuel = vMap.bmw.fuel;
      }
      if (vMap.lanos) {
        g.lanosPos.set(...vMap.lanos.pos);
        g.lanosYaw = vMap.lanos.yaw;
        g.vehicles.lanos.hp = vMap.lanos.hp;
        g.vehicles.lanos.fuel = vMap.lanos.fuel;
      }
      if (vMap.vaz2109) {
        g.vaz2109Pos.set(...vMap.vaz2109.pos);
        g.vaz2109Yaw = vMap.vaz2109.yaw;
        g.vehicles.vaz2109.hp = vMap.vaz2109.hp;
        g.vehicles.vaz2109.fuel = vMap.vaz2109.fuel;
      }
      if (vMap.vaz2110) {
        g.vaz2110Pos.set(...vMap.vaz2110.pos);
        g.vaz2110Yaw = vMap.vaz2110.yaw;
        g.vehicles.vaz2110.hp = vMap.vaz2110.hp;
        g.vehicles.vaz2110.fuel = vMap.vaz2110.fuel;
      }
    }
    if (initialSaveSnapshot.cottagesSold) {
      initialSaveSnapshot.cottagesSold.forEach((v, i) => {
        if (g.cottages[i]) g.cottages[i].sold = v;
      });
    }
    if (initialSaveSnapshot.cottagesLooted) {
      initialSaveSnapshot.cottagesLooted.forEach((v, i) => {
        if (g.cottages[i]) g.cottages[i].looted = v;
      });
    }
    if (initialSaveSnapshot.gardenPlots) {
      initialSaveSnapshot.gardenPlots.forEach((p, i) => {
        if (g.gardenPlots[i] && typeof p.stage === 'number') {
          g.gardenPlots[i] = { ...p };
        }
      });
      setGardenPlotsUI(g.gardenPlots.map((p) => ({ ...p })));
    }
    if (initialSaveSnapshot.wheelsFound) {
      initialSaveSnapshot.wheelsFound.forEach((f, i) => {
        if (g.wheels[i]) g.wheels[i].found = f;
      });
    }
    if (Array.isArray(initialSaveSnapshot.bikeWheelPos)) {
      g.bikeWheelPos.set(...initialSaveSnapshot.bikeWheelPos);
    }
    if (initialSaveSnapshot.weaponPickupsTaken) {
      initialSaveSnapshot.weaponPickupsTaken.forEach((t, i) => {
        if (g.weaponPickups[i]) g.weaponPickups[i].taken = t;
      });
    }
    if (initialSaveSnapshot.flags) {
      const f = initialSaveSnapshot.flags;
      g.garageLLooted = Boolean(f.garageLLooted);
      g.garageRLooted = Boolean(f.garageRLooted);
      g.bomzhLooted = Boolean(f.bomzhLooted);
      g.truckLooted = Boolean(f.truckLooted);
      g.hideoutLooted = Boolean(f.hideoutLooted);
      g.junkieHouseLooted = Boolean(f.junkieHouseLooted);
      g.outskirtGaragesLooted = Boolean(f.outskirtGaragesLooted);
    }
    setStatusToast('Сохранение успешно загружено!');
  }, [initialSaveSnapshot]);

  const cycleWeather = useCallback(() => {
    setWeather((w) => {
      const next = WEATHER_CYCLE[(WEATHER_CYCLE.indexOf(w) + 1) % WEATHER_CYCLE.length];
      setStatusToast(`Погода изменилась на ${WEATHER_ACCUSATIVE[next]}.`);
      return next;
    });
  }, []);

  // Dynamic 4-State Weather Cycle
  useEffect(() => {
    const interval = window.setInterval(() => {
      setWeather((w) => {
        const next = WEATHER_CYCLE[(WEATHER_CYCLE.indexOf(w) + 1) % WEATHER_CYCLE.length];
        setStatusToast(`Погода изменилась на ${WEATHER_ACCUSATIVE[next]}.`);
        return next;
      });
    }, 44000);
    return () => window.clearInterval(interval);
  }, []);

  // Babka 200% Mod Auto-Chatter
  useEffect(() => {
    if (!mods.babka200) return;
    const interval = window.setInterval(() => {
      const q = BABKA_QUOTES[Math.floor(Math.random() * BABKA_QUOTES.length)];
      setStatusToast(`Бабка Зинаида (200%): «${q}»`);
      audio.playBabkaHeadsetVoice(q);
    }, 12000);
    return () => window.clearInterval(interval);
  }, [mods.babka200]);

  const speakBabka = useCallback(() => {
    const q = BABKA_QUOTES[Math.floor(Math.random() * BABKA_QUOTES.length)];
    audio.playBabkaHeadsetVoice(q);
    setStatusToast(`Бабка Зинаида: «${q}»`);
  }, []);

  const toggleDayNight = () => {
    const g = gameStateRef.current;
    const currentlyNight = g.timeHours >= 20.5 || g.timeHours < 5.5;
    g.timeHours = currentlyNight ? 13.0 : 22.5;
    setStatusToast(
      currentlyNight
        ? 'Наступил день.'
        : 'Наступила ночь (22:30)! Участковый включил фонарь — самое время спасать Лиса в фурсьюте!'
    );
  };

  const handleSmokeCigarette = useCallback(() => {
    if (mirrorRef.current.isDead) return;
    const curStats = mirrorRef.current.stats;
    if (curStats.cigarettes <= 0) {
      setStatusToast('Сигареты кончились! Купи у Дяди Пети в гаражах или у Тёти Любы в Сельпо.');
      return;
    }
    audio.playCigaretteLight();
    gameStateRef.current.smokeTimer = 6.5;
    setStats((s) => ({
      ...s,
      cigarettes: s.cigarettes - 1,
      hp: Math.min(s.maxHp, s.hp + 10),
      luck: s.luck + 1,
    }));
    setStatusToast('Затянулся сигареткой у забора: +10 HP, +1 Удача. Дым пошёл.');
  }, [setStats]);

  const handleEatMivina = useCallback(() => {
    if (mirrorRef.current.isDead) return;
    const curStats = mirrorRef.current.stats;
    if (curStats.mivina <= 0) {
      setStatusToast('Мивины нет! Сходи к Дяде Пете в гаражи.');
      return;
    }
    audio.playSquelch();
    setStats((s) => ({
      ...s,
      mivina: s.mivina - 1,
      hp: Math.min(s.maxHp, s.hp + 35),
    }));
    setStatusToast('Заварил горячую лапшу «Мивина»! +35 HP и тепло на душе.');
  }, [setStats]);

  const handleCraftNasvai = useCallback(() => {
    const curStats = mirrorRef.current.stats;
    if (curStats.tobacco < 1 || curStats.lime < 1) {
      setStatusToast('Для насвая нужен Табак (1) и Известь/зола (1). Купи у Дяди Пети в гаражах!');
      return;
    }
    audio.playClayKnead(true);
    setStats((s) => ({
      ...s,
      tobacco: s.tobacco - 1,
      lime: s.lime - 1,
      nasvai: s.nasvai + 2,
    }));
    setStatusToast('Смешал табак с гашёной известью: получилось 2 порции насвая! Продай Грише!');
  }, [setStats]);

  const handleUseMedkit = useCallback(() => {
    if (mirrorRef.current.isDead) return;
    const curStats = mirrorRef.current.stats;
    if (curStats.medkits <= 0) {
      setStatusToast('Аптечки кончились! Зайди в Больницу (ФАП) на западе деревни.');
      return;
    }
    audio.playHeal();
    setStats((s) => ({
      ...s,
      medkits: s.medkits - 1,
      hp: Math.min(s.maxHp, s.hp + 60),
    }));
    setStatusToast('Использована аптечка: +60 HP!');
  }, [setStats]);

  const handleUseSnus = useCallback(() => {
    if (mirrorRef.current.isDead) return;
    const curStats = mirrorRef.current.stats;
    if (curStats.snus <= 0) {
      setStatusToast('Снюс кончился! Купи шайбу у Тёти Любы в Сельпо.');
      return;
    }
    audio.playSnusBuzz();
    gameStateRef.current.snusTimer = 18;
    setStats((s) => ({
      ...s,
      snus: s.snus - 1,
      hp: Math.min(s.maxHp, s.hp + 25),
      luck: s.luck + 2,
    }));
    setStatusToast('Вкинул снюс под губу! Голова закружилась, зато бодрость на 18с (+25 HP, +2 Удача)!');
  }, [setStats]);

  const handleDrinkGazava = useCallback(() => {
    if (mirrorRef.current.isDead) return;
    if (mirrorRef.current.stats.gazava <= 0) {
      setStatusToast('Газява кончилась! Загляни в киоск «Газява и Хрумки» у дороги.');
      return;
    }
    audio.playSodaFizz();
    setStats((s) => ({ ...s, gazava: s.gazava - 1, hp: Math.min(s.maxHp, s.hp + 18) }));
    setStatusToast('Выпил холодной газявы из киоска! +18 HP!');
  }, [setStats]);

  const handleEatKhrumki = useCallback(() => {
    if (mirrorRef.current.isDead) return;
    if (mirrorRef.current.stats.khrumki <= 0) {
      setStatusToast('Хрумки кончились! Купи пачку в киоске «Газява и Хрумки».');
      return;
    }
    audio.playSquelch();
    setStats((s) => ({ ...s, khrumki: s.khrumki - 1, hp: Math.min(s.maxHp, s.hp + 25) }));
    setStatusToast('Схрумкал пачку хрумок! +25 HP!');
  }, [setStats]);

  const handleCycleWeapon = useCallback(() => {
    if (mirrorRef.current.isDead) return;
    const owned = mirrorRef.current.stats.ownedWeapons;
    if (owned.length <= 1) {
      setStatusToast('Другого оружия пока нет — купи кастет или ПМ в рюкзаке [I]!');
      return;
    }
    const order: WeaponId[] = ['none', 'knuckles', 'dildo', 'makarov', 'furry_smg'];
    const available = order.filter((w) => owned.includes(w));
    const idx = available.indexOf(mirrorRef.current.stats.equippedWeapon);
    const next = available[(idx + 1) % available.length] || 'none';
    audio.playSquelch();
    setStats((s) => ({ ...s, equippedWeapon: next }));
    setStatusToast(`Взял в руку: ${WEAPON_CATALOG[next].name}`);
  }, [setStats]);

  const handleRepairActiveCar = useCallback(() => {
    const g = gameStateRef.current;
    const curStats = mirrorRef.current.stats;
    if (curStats.repairKits <= 0) {
      setStatusToast('Нет авто-ремкомплекта! Купи в гараже Дяди Васи (40, -45.5)!');
      return;
    }
    const isTractorMode =
      curStats.transport === 'Трактор на колёсах + телега' ||
      curStats.transport === 'Телега в тракторе без колёс' ||
      g.playerPos.distanceTo(g.tractorPos) < 4.5;
    if (isTractorMode && g.tractorHp < g.tractorMaxHp) {
      g.tractorHp = g.tractorMaxHp;
      audio.playRepairWrench();
      setStats((s) => ({ ...s, repairKits: s.repairKits - 1 }));
      setStatusToast('Трактор подлатан авто-ремкомплектом! Снова 100% прочности!');
      return;
    }
    let key: VehicleKey | null = getVehicleKeyFromTransport(curStats.transport);
    if (!key) {
      const checks: [VehicleKey, THREE.Vector3][] = [
        ['lada2107', g.lada2107Pos],
        ['granta', g.ladaPos],
        ['solaris', g.solarisPos],
        ['niva', g.nivaPos],
        ['bmw', g.bmwPos],
        ['lanos', g.lanosPos],
        ['vaz2109', g.vaz2109Pos],
        ['vaz2110', g.vaz2110Pos],
      ];
      let best = 4.6;
      checks.forEach(([k, pos]) => {
        const d = g.playerPos.distanceTo(pos);
        if (d < best) {
          best = d;
          key = k;
        }
      });
    }
    if (!key) {
      setStatusToast('Сядь в машину/трактор или подойди к капоту, чтобы применить ремкомплект [X]!');
      return;
    }
    if (g.vehicles[key].hp >= 100) {
      setStatusToast('Машина полностью целая (100% HP) — ремкомплект не нужен.');
      return;
    }
    g.vehicles[key].hp = 100;
    audio.playRepairWrench();
    setStats((s) => ({ ...s, repairKits: s.repairKits - 1 }));
    setStatusToast('Двигатель перебран авто-ремкомплектом! Машина снова 100% HP и на ходу!');
  }, [setStats]);

  const handlePressHashish = useCallback(() => {
    const curStats = mirrorRef.current.stats;
    if (curStats.hempBuds < 2) {
      setStatusToast('Для гашиша нужно 2 порции сырья конопли. Вырасти на огороде у дома!');
      return;
    }
    audio.playClayKnead(true);
    setStats((s) => ({
      ...s,
      hempBuds: s.hempBuds - 2,
      hashish: s.hashish + 1,
    }));
    setStatusToast('Спрессовал 1 кусок гашиша! Продай Дяде Армену на вагонном депо за 350 ₽!');
  }, [setStats]);

  const defeatSellerPermanently = useCallback(
    (sourceLabel: string) => {
      const g = gameStateRef.current;
      g.sellerHp = 0;
      g.sellerReviveTimer = 38;
      g.sellerAngryTimer = 0;
      g.sellerSurrenderTimer = 0;
      setSellerHpUI(0);
      setSellerAnger(0);
      setSellerModalOpen(false);
      const sellerDrop = g.cashDrops.find((d) => d.id === 102);
      if (sellerDrop) {
        sellerDrop.pos.set(g.sellerPos.x, 0.2, g.sellerPos.z);
        sellerDrop.taken = false;
      }
      audio.playCash();
      setStats((s) => ({
        ...s,
        sellerDefeated: true,
        wantedStars: Math.min(5, Math.max(s.wantedStars + 1, 2)) as 0 | 1 | 2 | 3 | 4 | 5,
      }));
      setStatusToast(
        `Тётя Люба повержена (${sourceLabel})! Подбери выручку из кассы (+220 ₽, +2 Майонез, +3 Гречка) [E]!`
      );
    },
    [setStats]
  );

  const handleRobSeller = useCallback(() => {
    const g = gameStateRef.current;
    const curStats = mirrorRef.current.stats;
    if (curStats.equippedWeapon !== 'makarov' && curStats.equippedWeapon !== 'furry_smg') {
      setStatusToast('Возьми в руку ПМ Макаров или Фурри-СМГ [I], чтобы ограбить кассу!');
      return;
    }
    if (curStats.sellerDefeated) {
      setStatusToast('Тётя Люба уже без сознания.');
      return;
    }
    if (g.sellerRobbed) {
      setStatusToast('Касса Сельпо уже ограблена!');
      return;
    }
    g.sellerRobbed = true;
    g.sellerAngryTimer = 0;
    g.sellerSurrenderTimer = 25;
    setSellerModalOpen(false);
    audio.playCash();
    setStats((s) => ({
      ...s,
      rubles: s.rubles + 280,
      mayo: s.mayo + 2,
      grechka: s.grechka + 3,
      wantedStars: Math.min(5, Math.max(s.wantedStars, 2)) as 0 | 1 | 2 | 3 | 4 | 5,
    }));
    setStatusToast(
      'ОГРАБЛЕНИЕ СЕЛЬПО! Тётя Люба подняла руки перед стволом: «Забирай 280 ₽, майонез и гречку, только не стреляй!»'
    );
  }, [setStats]);

  const defeatGrishaPermanently = useCallback(
    (sourceLabel: string) => {
      const g = gameStateRef.current;
      g.grishaHp = 0;
      g.grishaReviveTimer = 38;
      g.grishaStunTimer = 0;
      g.birdStrikes = [];
      setGrishaHpUI(0);
      const lootDrop = g.cashDrops.find((d) => d.id === 101);
      if (lootDrop) {
        lootDrop.pos.set(g.grishaPos.x, 0, g.grishaPos.z);
        lootDrop.taken = false;
      }
      audio.playCash();
      audio.playWhistle();
      setStats((s) => ({
        ...s,
        grishaDefeated: true,
        wantedStars: Math.min(5, Math.max(s.wantedStars, 3)) as 0 | 1 | 2 | 3 | 4 | 5,
      }));
      setStatusToast(
        `Участковый Гриша ЗАГАШЕН (${sourceLabel})! Звёзды не снимаются — сержанты полиции начали погоню! Подбери трофей [E]!`
      );
    },
    [setStats]
  );

  const defeatCrocPermanently = useCallback(
    (sourceLabel: string) => {
      const g = gameStateRef.current;
      g.crocHp = 0;
      setCrocHpUI(0);
      const crocDrop = g.cashDrops.find((d) => d.id === 103);
      if (crocDrop) {
        crocDrop.pos.set(g.crocPos.x, 0, g.crocPos.z);
        crocDrop.taken = false;
      }
      audio.playCrocSnap();
      setStats((s) => ({
        ...s,
        crocDefeated: true,
        reputation: s.reputation + 25,
      }));
      setStatusToast(
        `Лесной Крокодил повержен (${sourceLabel})! Подбери добычу из болота (+180 ₽, +1 Гашиш) [E]!`
      );
    },
    [setStats]
  );

  const handleRespawn = () => {
    const g = gameStateRef.current;
    g.playerPos.set(-69.2, 0, 10);
    g.sellerAngryTimer = 0;
    g.sellerPos.set(-2.1, 0.2, -12.4);
    g.birdStrikes = [];
    g.sportikiSpawned = false;
    g.sportiki.forEach((sp) => {
      sp.active = false;
    });
    setSellerAnger(0);
    audio.playHeal();
    setStats((s) => ({
      ...s,
      hp: 100,
      wantedStars: 0,
      transport: 'Пешком',
      rubles: Math.max(0, s.rubles - 40),
    }));
    setIsDead(false);
    setStatusToast('Скорая доставила вас в далёкую Больницу (ФАП). Медсестра Галина заштопала раны (-40 ₽).');
  };

  const handleReload = useCallback(() => {
    if (mirrorRef.current.isDead) return;
    const g = gameStateRef.current;
    if (g.reloadTimer > 0) return;
    const curStats = mirrorRef.current.stats;
    const wId = curStats.equippedWeapon;
    if (wId !== 'makarov' && wId !== 'furry_smg') {
      setStatusToast('Перезаряжать можно только ПМ Макаров или Фурри-СМГ!');
      return;
    }
    const isSmg = wId === 'furry_smg';
    const maxMag = isSmg ? MAX_SMG_MAG : MAX_MAKAROV_MAG;
    const curMag = isSmg ? curStats.smgMag : curStats.makarovMag;
    const reserve = isSmg ? curStats.smgAmmo : curStats.makarovAmmo;
    if (curMag >= maxMag) {
      setStatusToast('Обойма и так полная!');
      return;
    }
    if (reserve <= 0) {
      audio.playDryFire();
      setStatusToast('Патронов в запасе 0! Загляни в Подпольный гараж «БК» (24, -46)!');
      return;
    }
    const need = maxMag - curMag;
    const load = Math.min(need, reserve);
    g.reloadDuration = isSmg ? 0.85 : 0.68;
    g.reloadTimer = g.reloadDuration;
    g.reloadWeapon = wId;
    audio.playReload();
    setStats((s) => ({
      ...s,
      makarovMag: isSmg ? s.makarovMag : s.makarovMag + load,
      makarovAmmo: isSmg ? s.makarovAmmo : s.makarovAmmo - load,
      smgMag: isSmg ? s.smgMag + load : s.smgMag,
      smgAmmo: isSmg ? s.smgAmmo - load : s.smgAmmo,
    }));
    setStatusToast(`Перезарядка: вставлена свежая обойма (+${load} патр.)!`);
  }, [setStats]);

  const handleAttack = useCallback(() => {
    if (mirrorRef.current.isDead) return;
    const g = gameStateRef.current;
    if (g.knockdownTimer > 0) return;
    const curStats = mirrorRef.current.stats;
    const wId = curStats.equippedWeapon;
    const wInfo = WEAPON_CATALOG[wId];

    if (wId === 'makarov' || wId === 'furry_smg') {
      if (g.reloadTimer > 0) return;
      const isSmg = wId === 'furry_smg';
      const curMag = isSmg ? curStats.smgMag : curStats.makarovMag;
      const reserve = isSmg ? curStats.smgAmmo : curStats.makarovAmmo;
      if (curMag <= 0) {
        if (reserve > 0) {
          handleReload();
        } else {
          if (!isSmg || g.smgCooldown <= 0) {
            g.smgCooldown = 0.25;
            audio.playDryFire();
            setStatusToast('Обойма и запас пусты! Купи нелегальные патроны в Подпольном гараже (24, -46)!');
          }
        }
        return;
      }
      if (isSmg) {
        if (g.smgCooldown > 0) return;
        g.smgCooldown = 0.095;
        audio.playSmgShot();
        g.muzzleFlashTimer = 0.045;
        g.recoilKick = 0.16;
      } else {
        audio.playGunshot();
        g.muzzleFlashTimer = 0.065;
        g.recoilKick = 0.26;
      }
      g.swingTimer = 0.2;

      const cam = cameraRef.current;
      const aimYaw = g.camYaw + Math.PI;
      const crouchOffset = mirrorRef.current.crouched ? 0.38 : 0;
      if (cam) {
        _aimRaycaster.setFromCamera(_aimNdcZero, cam);
        cam.getWorldDirection(_aimDir);
        _aimTargetPt.copy(cam.position).addScaledVector(_aimDir, 65);
        const minHitDist = mirrorRef.current.firstPerson ? 0.6 : 2.5;
        _nearAimTargets.length = 0;
        const targetsAll = aimTargetsRef.current;
        for (let ti = 0; ti < targetsAll.length; ti++) {
          const obj = targetsAll[ti];
          if (ti === 0) {
            _nearAimTargets.push(obj);
            continue;
          }
          const dx = obj.position.x - g.playerPos.x;
          const dz = obj.position.z - g.playerPos.z;
          if (dx * dx + dz * dz < 6400) {
            _nearAimTargets.push(obj);
          }
        }
        const hits = _aimRaycaster.intersectObjects(_nearAimTargets, true);
        for (let hi = 0; hi < hits.length; hi++) {
          if (hits[hi].distance > minHitDist) {
            _aimTargetPt.copy(hits[hi].point);
            break;
          }
        }
        _muzzleOrigin.set(
          g.playerPos.x + Math.sin(aimYaw) * 0.65 + Math.cos(aimYaw) * 0.18,
          g.playerPos.y + 1.38 - crouchOffset,
          g.playerPos.z + Math.cos(aimYaw) * 0.65 - Math.sin(aimYaw) * 0.18
        );
        _aimDir.copy(_aimTargetPt).sub(_muzzleOrigin).normalize();
      } else {
        _aimDir.set(Math.sin(aimYaw), 0, Math.cos(aimYaw));
        _muzzleOrigin.set(
          g.playerPos.x + _aimDir.x * 0.72,
          g.playerPos.y + 1.36 - crouchOffset,
          g.playerPos.z + _aimDir.z * 0.72
        );
      }

      g.playerYaw = Math.atan2(_aimDir.x, _aimDir.z);

      const rightDirX = Math.cos(g.playerYaw);
      const rightDirZ = -Math.sin(g.playerYaw);
      g.shells.push({
        pos: new THREE.Vector3(
          g.playerPos.x + rightDirX * 0.35,
          g.playerPos.y + 1.38 - crouchOffset,
          g.playerPos.z + rightDirZ * 0.35
        ),
        vel: new THREE.Vector3(
          rightDirX * (2.2 + Math.random() * 1.1),
          2.6 + Math.random() * 0.9,
          rightDirZ * (2.2 + Math.random() * 1.1)
        ),
        rot: new THREE.Vector3(Math.random() * 6, Math.random() * 6, Math.random() * 6),
        life: 2.5,
        bounced: false,
      });

      const nextWanted = (curStats.wantedStars < 2
        ? 2
        : Math.min(5, curStats.wantedStars + (Math.random() < (isSmg ? 0.14 : 0.4) ? 1 : 0))) as 0 | 1 | 2 | 3 | 4 | 5;
      const dmgMult = curStats.apRoundsUnlocked ? 1.25 : 1.0;
      setStats((s) => ({
        ...s,
        makarovMag: isSmg ? s.makarovMag : Math.max(0, s.makarovMag - 1),
        smgMag: isSmg ? Math.max(0, s.smgMag - 1) : s.smgMag,
        wantedStars: (s.wantedStars < 2
          ? 2
          : Math.max(s.wantedStars, nextWanted)) as 0 | 1 | 2 | 3 | 4 | 5,
      }));
      g.bullets.push({
        pos: _muzzleOrigin.clone(),
        vel: _aimDir.clone().multiplyScalar(isSmg ? 54 : 48),
        yaw: g.playerYaw,
        life: 1.15,
        dmg: Math.round(wInfo.damage * dmgMult),
      });
      if (!isSmg) {
        setStatusToast(
          nextWanted >= 5
            ? '5★ РОЗЫСК! В небе появился ШАХЕД!'
            : nextWanted >= 4
              ? 'Выстрел из ПМ! 4★ — вызваны спортики в Stone Island!'
              : 'Выстрел из ПМ Макаров! Полиция на ушах.'
        );
      }
      return;
    }

    g.meleeComboStep = (g.meleeComboStep + 1) % 3;
    g.swingTimer = 0.28;

    // Melee Attack (Fists / Brass Knuckles / Dildo)
    audio.playMeleeHit();
    const insideSelpo =
      g.playerPos.x >= -5.2 && g.playerPos.x <= 5.2 && g.playerPos.z >= -13.7 && g.playerPos.z <= -6.3;

    const distToSeller = g.playerPos.distanceTo(g.sellerPos);
    if (distToSeller <= wInfo.range + 0.9 && !curStats.sellerDefeated) {
      g.sellerHp = Math.max(0, g.sellerHp - wInfo.damage);
      setSellerHpUI(g.sellerHp);
      for (let p = 0; p < 6; p++) {
        g.hitParticles.push({
          pos: g.sellerPos.clone().add(new THREE.Vector3(0, 1.25, 0)),
          vel: new THREE.Vector3((Math.random() - 0.5) * 4, 1.5 + Math.random() * 2.5, (Math.random() - 0.5) * 4),
          life: 0.45,
        });
      }
      if (g.sellerHp <= 0) {
        defeatSellerPermanently(wInfo.name);
      } else {
        g.sellerAngryTimer = 16;
        g.sellerSurrenderTimer = 0;
        setSellerAnger(100);
        audio.playMopHit();
        setStatusToast(`Удар «${wInfo.name}» по Тёте Любе! Осталось ${g.sellerHp}/120 HP. Берегись швабры!`);
      }
      return;
    } else if (insideSelpo && !curStats.sellerDefeated) {
      g.sellerAngryTimer = 16;
      g.sellerSurrenderTimer = 0;
      setSellerAnger(100);
      audio.playMopHit();
      setStatusToast('Тётя Люба в бешенстве: «ТЫ ЧЁ В МАГАЗИНЕ МАШЕШЬ?! ПОЛУЧАЙ ШВАБРОЙ!»');
    }

    const distToCroc = g.playerPos.distanceTo(g.crocPos);
    if (distToCroc <= wInfo.range + 1.25 && !curStats.crocDefeated) {
      g.crocHp = Math.max(0, g.crocHp - wInfo.damage);
      g.crocCalmTimer = 0;
      setCrocHpUI(g.crocHp);
      for (let p = 0; p < 6; p++) {
        g.hitParticles.push({
          pos: g.crocPos.clone().add(new THREE.Vector3(0, 0.4, 0)),
          vel: new THREE.Vector3((Math.random() - 0.5) * 4, 1.5 + Math.random() * 2.5, (Math.random() - 0.5) * 4),
          life: 0.45,
        });
      }
      if (g.crocHp <= 0) {
        defeatCrocPermanently(wInfo.name);
      } else {
        g.crocSnapTimer = 0.55;
        audio.playCrocSnap();
        setStatusToast(`Удар «${wInfo.name}» по крокодилу! Осталось ${g.crocHp}/140 HP!`);
      }
      return;
    }

    if (g.playerPos.distanceTo(g.barsikPos) < 3.4) {
      g.barsikHissTimer = 1.8;
      audio.playCatHiss();
      setStatusToast('Барсик выгнул спину и злобно зашипел: «ШШШШХ!»');
      return;
    }

    // Check hitting Stone Island Sportiki (4★)
    for (let spi = 0; spi < g.sportiki.length; spi++) {
      const sp = g.sportiki[spi];
      if (sp.active && g.playerPos.distanceTo(sp.pos) <= wInfo.range + 0.9) {
        sp.hp = Math.max(0, sp.hp - wInfo.damage);
        for (let p = 0; p < 5; p++) {
          g.hitParticles.push({
            pos: sp.pos.clone().add(new THREE.Vector3(0, 1.2, 0)),
            vel: new THREE.Vector3((Math.random() - 0.5) * 4, 1.4 + Math.random() * 2.2, (Math.random() - 0.5) * 4),
            life: 0.45,
          });
        }
        if (sp.hp <= 0) {
          sp.active = false;
          audio.playCash();
          setStats((s) => ({ ...s, rubles: s.rubles + 65, reputation: s.reputation + 10 }));
          setStatusToast(`Уложил спортика в Stone Island! Трофей: +65 ₽ и +10 Репутации.`);
        } else {
          setStatusToast(`Удар «${wInfo.name}» по спортику (${sp.hp}/85 HP)!`);
        }
        return;
      }
    }

    const distToGrisha = g.playerPos.distanceTo(g.grishaPos);
    if (distToGrisha <= wInfo.range + 0.7 && !curStats.grishaDefeated) {
      g.grishaHp = Math.max(0, g.grishaHp - wInfo.damage);
      setGrishaHpUI(g.grishaHp);
      for (let p = 0; p < 6; p++) {
        g.hitParticles.push({
          pos: g.grishaPos.clone().add(new THREE.Vector3(0, 1.25, 0)),
          vel: new THREE.Vector3((Math.random() - 0.5) * 4, 1.5 + Math.random() * 2.5, (Math.random() - 0.5) * 4),
          life: 0.45,
        });
      }
      if (g.grishaHp <= 0) {
        defeatGrishaPermanently(wInfo.name);
      } else {
        setStats((s) => ({
          ...s,
          wantedStars: Math.min(5, Math.max(s.wantedStars + 1, 2)) as 0 | 1 | 2 | 3 | 4 | 5,
        }));
        setStatusToast(`Удар «${wInfo.name}» по участковому! У Гриши осталось ${g.grishaHp}/150 HP.`);
      }
      return;
    }

    // Check hitting Police Sergeants
    for (let sgi = 0; sgi < g.sergeants.length; sgi++) {
      const sg = g.sergeants[sgi];
      if (!sg.defeated && g.playerPos.distanceTo(sg.pos) <= wInfo.range + 0.9) {
        sg.hp = Math.max(0, sg.hp - wInfo.damage);
        for (let p = 0; p < 5; p++) {
          g.hitParticles.push({
            pos: sg.pos.clone().add(new THREE.Vector3(0, 1.2, 0)),
            vel: new THREE.Vector3((Math.random() - 0.5) * 4, 1.4 + Math.random() * 2.2, (Math.random() - 0.5) * 4),
            life: 0.45,
          });
        }
        if (sg.hp <= 0) {
          sg.defeated = true;
          sg.reviveTimer = 32;
          audio.playCash();
          setStats((s) => ({
            ...s,
            rubles: s.rubles + 75,
            makarovAmmo: s.makarovAmmo + 4,
            wantedStars: Math.min(5, Math.max(s.wantedStars + 1, 4)) as 0 | 1 | 2 | 3 | 4 | 5,
          }));
          setStatusToast(`${sg.name} вырублен! (+75 ₽, +4 патрона ПМ, розыск повышен!)`);
        } else {
          setStats((s) => ({
            ...s,
            wantedStars: Math.min(5, Math.max(s.wantedStars + 1, 3)) as 0 | 1 | 2 | 3 | 4 | 5,
          }));
          setStatusToast(`Нападение на полицию (${sg.name}: ${sg.hp}/${sg.maxHp} HP)!`);
        }
        return;
      }
    }

    // Check hitting Gypsies (Цыгане + Бродячие цыгане)
    const allGypsies = [...g.gypsies, ...g.outskirtGypsies];
    for (let gi = 0; gi < allGypsies.length; gi++) {
      const gp = allGypsies[gi];
      if (!gp.defeated && g.playerPos.distanceTo(gp.pos) <= wInfo.range + 0.9) {
        gp.hp = Math.max(0, gp.hp - wInfo.damage);
        g.gypsies.forEach((other) => {
          if (!other.defeated) other.hostile = true;
        });
        for (let p = 0; p < 5; p++) {
          g.hitParticles.push({
            pos: gp.pos.clone().add(new THREE.Vector3(0, 1.2, 0)),
            vel: new THREE.Vector3((Math.random() - 0.5) * 4, 1.4 + Math.random() * 2.2, (Math.random() - 0.5) * 4),
            life: 0.45,
          });
        }
        if (gp.hp <= 0) {
          gp.defeated = true;
          gp.reviveTimer = 32;
          audio.playCash();
          setStats((s) => ({
            ...s,
            rubles: s.rubles + 90,
            wantedStars: Math.min(5, Math.max(s.wantedStars + 1, 1)) as 0 | 1 | 2 | 3 | 4 | 5,
          }));
          setStatusToast(`${gp.name} грохнут! Найдено золотишка на +90 ₽!`);
        } else {
          setStatusToast(`Удар по ${gp.name} (${gp.hp}/${gp.maxHp} HP)!`);
        }
        return;
      }
    }

    // Check hitting Outskirt Zeks (Зеки — нейтральны, но отвечают при ударе!)
    for (let zi = 0; zi < g.outskirtZeks.length; zi++) {
      const zk = g.outskirtZeks[zi];
      if (!zk.defeated && g.playerPos.distanceTo(zk.pos) <= wInfo.range + 0.9) {
        zk.hp = Math.max(0, zk.hp - wInfo.damage);
        g.outskirtZeks.forEach((other) => {
          if (!other.defeated) other.hostile = true;
        });
        for (let p = 0; p < 5; p++) {
          g.hitParticles.push({
            pos: zk.pos.clone().add(new THREE.Vector3(0, 1.2, 0)),
            vel: new THREE.Vector3((Math.random() - 0.5) * 4, 1.4 + Math.random() * 2.2, (Math.random() - 0.5) * 4),
            life: 0.45,
          });
        }
        if (zk.hp <= 0) {
          zk.defeated = true;
          zk.reviveTimer = 34;
          audio.playCash();
          setStats((s) => ({ ...s, rubles: s.rubles + 95 }));
          setStatusToast(`${zk.name} вырублен! Отобрано +95 ₽.`);
        } else {
          setStatusToast(`Удар по ${zk.name} (${zk.hp}/${zk.maxHp} HP)! Зеки разозлились и полезли с заточкой!`);
        }
        return;
      }
    }

    // Check hitting Pisklya
    if (!g.pisklya.defeated && g.playerPos.distanceTo(g.pisklya.pos) <= wInfo.range + 1.05) {
      g.pisklya.hp = Math.max(0, g.pisklya.hp - wInfo.damage);
      if (!g.pisklya.hostile) {
        g.pisklya.hostile = true;
        audio.playReload();
      }
      for (let p = 0; p < 5; p++) {
        g.hitParticles.push({
          pos: g.pisklya.pos.clone().add(new THREE.Vector3(0, 1.1, 0)),
          vel: new THREE.Vector3((Math.random() - 0.5) * 4, 1.4 + Math.random() * 2, (Math.random() - 0.5) * 4),
          life: 0.45,
        });
      }
      if (g.pisklya.hp <= 0) {
        g.pisklya.defeated = true;
        g.pisklya.hostile = false;
        g.pisklya.reviveTimer = 36;
        audio.playCash();
        setStats((s) => ({ ...s, rubles: s.rubles + 110, makarovAmmo: s.makarovAmmo + 6 }));
        setStatusToast('Пискля повержен (+110 ₽, +6 патр. ПМ)! Больше не орет за компом.');
      } else {
        setStatusToast(`Пискля (${g.pisklya.hp}/${g.pisklya.maxHp} HP): «МЕНЯ ЗАТУЛИЛИ!!» — схватил ПМ Макаров!`);
      }
      return;
    }

    // Check hitting Proletarka & Selpo Workers + Proletarka Priton #2 Junkies
    const extraPunchNpcs = [g.uncleVitya, ...g.armenians, g.electrician, ...g.vodokanalWorkers];
    for (let ei = 0; ei < extraPunchNpcs.length; ei++) {
      const en = extraPunchNpcs[ei];
      if (!en.defeated && g.playerPos.distanceTo(en.pos) <= wInfo.range + 0.95) {
        en.hp = Math.max(0, en.hp - wInfo.damage);
        for (let p = 0; p < 5; p++) {
          g.hitParticles.push({
            pos: en.pos.clone().add(new THREE.Vector3(0, 1.15, 0)),
            vel: new THREE.Vector3((Math.random() - 0.5) * 4, 1.4 + Math.random() * 2, (Math.random() - 0.5) * 4),
            life: 0.45,
          });
        }
        if (en.hp <= 0) {
          en.defeated = true;
          en.reviveTimer = 32;
          audio.playCash();
          setStats((s) => ({ ...s, rubles: s.rubles + en.reward, wantedStars: Math.min(5, Math.max(s.wantedStars + 1, 1)) as 0 | 1 | 2 | 3 | 4 | 5 }));
          setStatusToast(`${en.name} вырублен (+${en.reward} ₽)!`);
        } else {
          setStatusToast(`Удар по ${en.name} (${en.hp}/${en.maxHp} HP)!`);
        }
        return;
      }
    }

    for (let pji = 0; pji < g.proletarkaJunkies.length; pji++) {
      const pj = g.proletarkaJunkies[pji];
      if (!pj.defeated && g.playerPos.distanceTo(pj.pos) <= wInfo.range + 0.9) {
        pj.hp = Math.max(0, pj.hp - wInfo.damage);
        for (let oi = 0; oi < g.proletarkaJunkies.length; oi++) {
          if (!g.proletarkaJunkies[oi].defeated) g.proletarkaJunkies[oi].hostile = true;
        }
        for (let p = 0; p < 5; p++) {
          g.hitParticles.push({
            pos: pj.pos.clone().add(new THREE.Vector3(0, 1.15, 0)),
            vel: new THREE.Vector3((Math.random() - 0.5) * 4, 1.4 + Math.random() * 2, (Math.random() - 0.5) * 4),
            life: 0.45,
          });
        }
        if (pj.hp <= 0) {
          pj.defeated = true;
          pj.reviveTimer = 32;
          audio.playCash();
          setStats((s) => ({ ...s, rubles: s.rubles + 75 }));
          setStatusToast(`${pj.name} вырублен в притоне Пролетарки (+75 ₽)!`);
        } else {
          setStatusToast(`Удар по ${pj.name} (${pj.hp}/${pj.maxHp} HP)! Нарки озверели!`);
        }
        return;
      }
    }

    // Check hitting Trap-House Junkies
    for (let tji = 0; tji < g.trapJunkies.length; tji++) {
      const tj = g.trapJunkies[tji];
      if (!tj.defeated && g.playerPos.distanceTo(tj.pos) <= wInfo.range + 0.9) {
        tj.hp = Math.max(0, tj.hp - wInfo.damage);
        g.trapJunkies.forEach((other) => {
          if (!other.defeated) other.hostile = true;
        });
        for (let p = 0; p < 5; p++) {
          g.hitParticles.push({
            pos: tj.pos.clone().add(new THREE.Vector3(0, 1.15, 0)),
            vel: new THREE.Vector3((Math.random() - 0.5) * 4, 1.4 + Math.random() * 2, (Math.random() - 0.5) * 4),
            life: 0.45,
          });
        }
        if (tj.hp <= 0) {
          tj.defeated = true;
          tj.reviveTimer = 30;
          audio.playCash();
          setStats((s) => ({ ...s, rubles: s.rubles + 55 }));
          setStatusToast(`${tj.name} вырублен в притоне (+55 ₽)!`);
        } else {
          setStatusToast(`Удар по ${tj.name} (${tj.hp}/${tj.maxHp} HP)!`);
        }
        return;
      }
    }

    // Check hitting Otter Chase in Abandoned School
    if (!g.chaseNpc.defeated && g.playerPos.distanceTo(g.chaseNpc.pos) <= wInfo.range + 0.95) {
      g.chaseNpc.hp = Math.max(0, g.chaseNpc.hp - wInfo.damage);
      for (let p = 0; p < 5; p++) {
        g.hitParticles.push({
          pos: g.chaseNpc.pos.clone().add(new THREE.Vector3(0, 1.1, 0)),
          vel: new THREE.Vector3((Math.random() - 0.5) * 4, 1.4 + Math.random() * 2, (Math.random() - 0.5) * 4),
          life: 0.45,
        });
      }
      if (g.chaseNpc.hp <= 0) {
        g.chaseNpc.defeated = true;
        g.chaseNpc.reviveTimer = 34;
        audio.playCash();
        setStats((s) => ({
          ...s,
          rubles: s.rubles + 120,
          wantedStars: Math.min(5, Math.max(s.wantedStars + 1, 2)) as 0 | 1 | 2 | 3 | 4 | 5,
        }));
        setStatusToast('Выдра Чейз вырублен в заброшенной школе! (+120 ₽)');
      } else {
        setStatusToast(`Выдра Чейз (${g.chaseNpc.hp}/${g.chaseNpc.maxHp} HP): «Ди нахуй!»`);
      }
      return;
    }

    // Check hitting Sergey Skyline at his gaming laptop
    if (!g.sergeyNpc.defeated && g.playerPos.distanceTo(g.sergeyNpc.pos) <= wInfo.range + 1.05) {
      g.sergeyNpc.hp = Math.max(0, g.sergeyNpc.hp - wInfo.damage);
      for (let p = 0; p < 5; p++) {
        g.hitParticles.push({
          pos: g.sergeyNpc.pos.clone().add(new THREE.Vector3(0, 1.0, 0)),
          vel: new THREE.Vector3((Math.random() - 0.5) * 4, 1.4 + Math.random() * 2, (Math.random() - 0.5) * 4),
          life: 0.45,
        });
      }
      if (g.sergeyNpc.hp <= 0) {
        g.sergeyNpc.defeated = true;
        g.sergeyNpc.reviveTimer = 40;
        audio.playCash();
        setStats((s) => ({
          ...s,
          rubles: s.rubles + 85,
          wantedStars: Math.min(5, Math.max(s.wantedStars + 1, 1)) as 0 | 1 | 2 | 3 | 4 | 5,
        }));
        setStatusToast('Сергей Скайлайн вырублен прямо у ноутбука! (+85 ₽)');
      } else {
        setStatusToast(`Сергей Скайлайн (${g.sergeyNpc.hp}/${g.sergeyNpc.maxHp} HP): «ЭЭЭ я аутист»`);
      }
      return;
    }

    // Check hitting schoolboys on pit bikes
    for (let si = 0; si < g.pitBikeRiders.length; si++) {
      const sb = g.pitBikeRiders[si];
      if ((sb.state === 'RIDING' || sb.state === 'FLYING') && g.playerPos.distanceTo(sb.pos) <= wInfo.range + 1.2) {
        sb.hp = Math.max(0, sb.hp - wInfo.damage);
        for (let p = 0; p < 5; p++) {
          g.hitParticles.push({
            pos: sb.pos.clone().add(new THREE.Vector3(0, 0.8, 0)),
            vel: new THREE.Vector3((Math.random() - 0.5) * 4, 1.4 + Math.random() * 2.2, (Math.random() - 0.5) * 4),
            life: 0.45,
          });
        }
        if (sb.hp <= 0 && sb.state === 'RIDING') {
          const intoDitch = Math.random() < 0.1;
          sb.state = 'FLYING';
          sb.ditchCrash = intoDitch;
          sb.permanentlyDown = intoDitch;
          sb.downTimer = intoDitch ? 999999 : 14.5;
          sb.looted = false;
          sb.riderPos.set(sb.pos.x, 0.9, sb.pos.z);
          if (intoDitch) {
            const sideDir = Math.random() < 0.5 ? 1 : -1;
            const perpX = Math.cos(sb.yaw) * sideDir;
            const perpZ = -Math.sin(sb.yaw) * sideDir;
            sb.riderVel.set(perpX * 7.2 + Math.sin(sb.yaw) * 2.4, 6.8, perpZ * 7.2 + Math.cos(sb.yaw) * 2.4);
            setStatusToast(`Удар «${wInfo.name}» по ${sb.name}! Он улетел в канаву за обочиной и больше не встанет!`);
          } else {
            sb.riderVel.set(
              Math.sin(sb.yaw) * 6.2 + (Math.random() - 0.5) * 1.5,
              5.8,
              Math.cos(sb.yaw) * 6.2 + (Math.random() - 0.5) * 1.5
            );
            setStatusToast(`Удар «${wInfo.name}» по ${sb.name}! Питбайк разбился, школьник в грязи!`);
          }
          audio.playBikeCrash();
        } else {
          setStatusToast(`Удар по ${sb.name} (${sb.hp}/40 HP)!`);
        }
        return;
      }
    }

    // Check hitting Homeless Residents (Бомжи) — peaceful until attacked!
    for (let bi = 0; bi < g.bomzhes.length; bi++) {
      const bz = g.bomzhes[bi];
      if (!bz.defeated && g.playerPos.distanceTo(bz.pos) <= wInfo.range + 0.85) {
        bz.hp = Math.max(0, bz.hp - wInfo.damage);
        g.bomzhes.forEach((other) => {
          if (!other.defeated) other.hostile = true;
        });
        for (let p = 0; p < 5; p++) {
          g.hitParticles.push({
            pos: bz.pos.clone().add(new THREE.Vector3(0, 1.2, 0)),
            vel: new THREE.Vector3((Math.random() - 0.5) * 4, 1.4 + Math.random() * 2.2, (Math.random() - 0.5) * 4),
            life: 0.45,
          });
        }
        if (bz.hp <= 0) {
          bz.defeated = true;
          bz.reviveTimer = 32;
          audio.playCash();
          setStats((s) => ({ ...s, rubles: s.rubles + 35, cigarettes: s.cigarettes + 1 }));
          setStatusToast(`${bz.name} загашен! Нашёл в кармане +35 ₽ и +1 сигарету.`);
        } else {
          setStatusToast(`Удар по ${bz.name} (${bz.hp}/90 HP)! Бомжи схватились за трубы!`);
        }
        return;
      }
    }

    // Check hitting Active Junkies
    for (let ji = 0; ji < g.junkies.length; ji++) {
      const jk = g.junkies[ji];
      if (jk.active && jk.knockedTimer <= 0 && g.playerPos.distanceTo(jk.pos) <= wInfo.range + 0.85) {
        jk.hp -= wInfo.damage;
        for (let p = 0; p < 4; p++) {
          g.hitParticles.push({
            pos: jk.pos.clone().add(new THREE.Vector3(0, 1.1, 0)),
            vel: new THREE.Vector3((Math.random() - 0.5) * 4, 1.2 + Math.random() * 2, (Math.random() - 0.5) * 4),
            life: 0.4,
          });
        }
        if (jk.hp <= 0) {
          jk.knockedTimer = 5.0;
          jk.leaving = true;
          setStatusToast('Наркоман вырублен!');
        } else {
          setStatusToast(`Удар по наркоману (${jk.hp}/60 HP)!`);
        }
        return;
      }
    }

    // Check hitting Named Village NPCs & Bank Pension Grandmas
    const namedList = [...Object.values(g.namedNpcs), ...g.bankGrandmas];
    for (let ni = 0; ni < namedList.length; ni++) {
      const npc = namedList[ni];
      if (!npc.defeated && g.playerPos.distanceTo(npc.pos) <= wInfo.range + 0.85) {
        npc.hp = Math.max(0, npc.hp - wInfo.damage);
        for (let p = 0; p < 5; p++) {
          g.hitParticles.push({
            pos: npc.pos.clone().add(new THREE.Vector3(0, 1.15, 0)),
            vel: new THREE.Vector3((Math.random() - 0.5) * 4, 1.3 + Math.random() * 2, (Math.random() - 0.5) * 4),
            life: 0.45,
          });
        }
        if (npc.hp <= 0) {
          npc.defeated = true;
          npc.reviveTimer = 32;
          audio.playCash();
          setStats((s) => ({
            ...s,
            rubles: s.rubles + npc.reward,
            wantedStars: Math.min(5, Math.max(s.wantedStars + 1, 1)) as 0 | 1 | 2 | 3 | 4 | 5,
          }));
          setStatusToast(`${npc.name} вырублен(а)! Подобрано +${npc.reward} ₽ (+1 звезда розыска).`);
        } else {
          setStats((s) => ({
            ...s,
            wantedStars: Math.min(5, Math.max(s.wantedStars + 1, 1)) as 0 | 1 | 2 | 3 | 4 | 5,
          }));
          setStatusToast(`Удар по гражданскому ${npc.name} (${npc.hp}/${npc.maxHp} HP)! (+★ розыска)`);
        }
        return;
      }
    }

    // Check hitting Bus Stop, Strolling & Queue Villagers
    const genericVillagers = [...g.busStopNpcs, ...g.strollingVillagers, ...g.queueVillagers];
    for (let vi = 0; vi < genericVillagers.length; vi++) {
      const v = genericVillagers[vi];
      if (!v.defeated && g.playerPos.distanceTo(v.pos) <= wInfo.range + 0.85) {
        v.hp = Math.max(0, v.hp - wInfo.damage);
        for (let p = 0; p < 4; p++) {
          g.hitParticles.push({
            pos: v.pos.clone().add(new THREE.Vector3(0, 1.1, 0)),
            vel: new THREE.Vector3((Math.random() - 0.5) * 4, 1.3 + Math.random() * 2, (Math.random() - 0.5) * 4),
            life: 0.4,
          });
        }
        if (v.hp <= 0) {
          v.defeated = true;
          v.reviveTimer = 30;
          audio.playCash();
          setStats((s) => ({
            ...s,
            rubles: s.rubles + 40,
            wantedStars: Math.min(5, Math.max(s.wantedStars + 1, 1)) as 0 | 1 | 2 | 3 | 4 | 5,
          }));
          setStatusToast(`${v.name} в нокауте! (+40 ₽, +1 звезда розыска!)`);
        } else {
          setStats((s) => ({
            ...s,
            wantedStars: Math.min(5, Math.max(s.wantedStars + 1, 1)) as 0 | 1 | 2 | 3 | 4 | 5,
          }));
          setStatusToast(`Удар по гражданскому ${v.name} (${v.hp}/${v.maxHp} HP)! (+★ розыска)`);
        }
        return;
      }
    }

    if (!insideSelpo) {
      setStatusToast(`Размах оружием «${wInfo.name}» по воздуху.`);
    }
  }, [defeatCrocPermanently, defeatGrishaPermanently, defeatSellerPermanently, handleReload, setStats]);

  const handleAttackRef = useRef(handleAttack);
  handleAttackRef.current = handleAttack;

  const handleUseStone = useCallback(() => {
    if (mirrorRef.current.isDead) return;
    const g = gameStateRef.current;
    const curStats = mirrorRef.current.stats;
    const curMods = mirrorRef.current.mods;
    const use = STONE_USES.find((u) => u.id === selectedStoneUseId) ?? STONE_USES[0];

    if (g.barsikHasStone) {
      setStatusToast('Камень на Оби у кота Барсика! Догони кота и забери [E]!');
      return;
    }
    if (!curStats.hasStone && !curMods.infiniteStone) {
      setStatusToast('Камень лежит в грязи! Подойди и подбери [E].');
      return;
    }

    g.stoneFlashTimer = 0.45;
    if (!use.isThrow) {
      audio.playSquelch();
      setStats((s) => ({
        ...s,
        luck: s.luck + 3,
        selfEsteem: s.selfEsteem - 100,
      }));
      setStatusToast('Ты достал и посмотрел на Камень на Оби. Удача +3, самооценка -100.');
      return;
    }

    const start = g.playerPos.clone().add(new THREE.Vector3(0, 1.35, 0));
    let end = g.playerPos
      .clone()
      .add(new THREE.Vector3(Math.sin(g.playerYaw) * 9, 0.16, Math.cos(g.playerYaw) * 9));

    if (use.id === 1) end = g.grishaPos.clone().setY(0.16);
    else if (use.id === 3) end = g.barsikPos.clone().setY(0.16);
    else if (use.id === 4) end = g.tractorPos.clone().setY(0.16);

    audio.playStoneThrow();
    g.stoneFlying = { start, end, t: 0, useId: use.id };
    if (!curMods.infiniteStone) {
      setStats((s) => ({ ...s, hasStone: false }));
    }
  }, [selectedStoneUseId, setStats]);

  const handleInteract = useCallback(() => {
    if (mirrorRef.current.isDead) return;
    const id = nearestTargetId;
    const g = gameStateRef.current;
    const curStats = mirrorRef.current.stats;
    if (!id) return;

    if (id === 'atm') {
      audio.playCash();
      setAtmModalOpen(true);
      return;
    }

    if (id === 'hospital') {
      setHospitalModalOpen(true);
      return;
    }

    if (id === 'player_home') {
      setHomeModalOpen(true);
      return;
    }

    if (id === 'selpo_door') {
      g.selpoDoorOpen = !g.selpoDoorOpen;
      audio.playSquelch();
      setStatusToast(
        g.selpoDoorOpen
          ? 'Дверь Сельпо открыта. Осторожно: полки твёрдые, а Тётя Люба не в духе!'
          : 'Дверь Сельпо закрыта.'
      );
      return;
    }

    if (id === 'home_door') {
      g.homeDoorOpen = !g.homeDoorOpen;
      audio.playSquelch();
      setStatusToast(g.homeDoorOpen ? 'Дверь хаты ГГ открыта.' : 'Дверь хаты ГГ закрыта.');
      return;
    }

    if (id === 'hospital_door') {
      g.hospitalDoorOpen = !g.hospitalDoorOpen;
      audio.playSquelch();
      setStatusToast(g.hospitalDoorOpen ? 'Дверь в Больницу (ФАП) открыта.' : 'Дверь в Больницу закрыта.');
      return;
    }

    if (id === 'hideout_gates') {
      g.hideoutGatesOpen = !g.hideoutGatesOpen;
      audio.playLockpick();
      setStatusToast(
        g.hideoutGatesOpen
          ? 'Ворота укрытия распахнуты! Заходи внутрь на нары или за заначкой.'
          : 'Ворота укрытия закрыты на засов.'
      );
      return;
    }

    if (id === 'greenhouse_door') {
      g.greenhouseDoorOpen = !g.greenhouseDoorOpen;
      audio.playSquelch();
      setStatusToast(
        g.greenhouseDoorOpen
          ? 'Дверь теплицы открыта! Заходи ухаживать за кустами.'
          : 'Дверь теплицы прикрыта (держит тепло).'
      );
      return;
    }

    if (id === 'garage_door_L') {
      if (!curStats.garageLUnlocked) {
        audio.playLockpick();
        setLockTargetType('garageL');
        setLockPins([1, 1, 1]);
        setLockTarget([
          1 + Math.floor(Math.random() * 5),
          1 + Math.floor(Math.random() * 5),
          1 + Math.floor(Math.random() * 5),
        ]);
        setLockHint('Подбери 3 штифта навесного замка Левого гаража (1–5) или сорви монтировкой!');
        setLockpickOpen(true);
        return;
      }
      g.garageLDoorOpen = !g.garageLDoorOpen;
      audio.playLockpick();
      setStatusToast(g.garageLDoorOpen ? 'Ворота левого гаража открыты!' : 'Левый гараж закрыт.');
      return;
    }

    if (id === 'garage_door_R') {
      if (!curStats.garageRUnlocked) {
        audio.playLockpick();
        setLockTargetType('garageR');
        setLockPins([1, 1, 1]);
        setLockTarget([
          1 + Math.floor(Math.random() * 5),
          1 + Math.floor(Math.random() * 5),
          1 + Math.floor(Math.random() * 5),
        ]);
        setLockHint('Подбери 3 штифта навесного замка Правого гаража (1–5) или сорви монтировкой!');
        setLockpickOpen(true);
        return;
      }
      g.garageRDoorOpen = !g.garageRDoorOpen;
      audio.playLockpick();
      setStatusToast(g.garageRDoorOpen ? 'Ворота правого гаража открыты!' : 'Правый гараж закрыт.');
      return;
    }

    if (id === 'garage_loot_L') {
      if (g.garageLLooted) {
        setStatusToast('В левом гараже ящик уже обчищен.');
        return;
      }
      g.garageLLooted = true;
      audio.playCash();
      setStats((s) => ({
        ...s,
        rubles: s.rubles + 160,
        makarovAmmo: s.makarovAmmo + 4,
        tobacco: s.tobacco + 2,
      }));
      setStatusToast('Взломал ящик в левом гараже: +160 ₽, +4 патрона ПМ и +2 табака!');
      return;
    }

    if (id === 'garage_loot_R') {
      if (g.garageRLooted) {
        setStatusToast('В правом гараже тайник уже пуст.');
        return;
      }
      g.garageRLooted = true;
      audio.playCash();
      setStats((s) => ({
        ...s,
        rubles: s.rubles + 185,
        medkits: s.medkits + 1,
        snus: s.snus + 2,
        cigarettes: s.cigarettes + 2,
      }));
      setStatusToast('Нашёл тайник в правом гараже: +185 ₽, +1 аптечка, +2 снюса и +2 сигареты!');
      return;
    }

    if (id === 'police_door') {
      g.policeDoorOpen = !g.policeDoorOpen;
      audio.playSquelch();
      setStatusToast(g.policeDoorOpen ? 'Дверь в Полицейский участок открыта.' : 'Дверь в участок закрыта.');
      return;
    }

    if (id === 'sizo_door') {
      if (g.sizoDoorOpen) {
        g.sizoDoorOpen = false;
        g.inSizo = false;
        audio.playLockpick();
        setStatusToast('Решётка камеры СИЗО закрыта.');
      } else {
        setSizoServeSecUI(Math.ceil(g.sizoServeTimer));
        setSizoModalOpen(true);
      }
      return;
    }

    if (id === 'sizo_bomzhes') {
      setSizoDetaineeReply(
        'Бомж Валера: «Браток, тут решётка держится на старом штифтовом замке. Жми на дверь камеры [E] — можешь залог кинуть, взломать или 10 сек переждать!»'
      );
      setSizoServeSecUI(Math.ceil(g.sizoServeTimer));
      setSizoModalOpen(true);
      return;
    }

    if (id === 'highway_girl') {
      setHighwayGirlModalOpen(true);
      return;
    }

    if (id === 'abandoned_truck') {
      if (g.truckLooted) {
        setStatusToast('Заброшенный ЗИЛ на трассе уже полностью обшарен — остались только ржавые гайки.');
        return;
      }
      g.truckLooted = true;
      audio.playCash();
      setStats((s) => ({
        ...s,
        rubles: s.rubles + 95,
        medkits: s.medkits + 1,
        makarovAmmo: s.makarovAmmo + 3,
      }));
      setStatusToast('Порылся в кабине заброшенного грузовика на трассе: +95 ₽, +1 аптечка и +3 патрона ПМ!');
      return;
    }

    if (id.startsWith('schoolboy_hospital_')) {
      const sbId = Number(id.split('_')[2]);
      const rider = g.pitBikeRiders.find((r) => r.id === sbId);
      if (rider && rider.state === 'IN_HOSPITAL') {
        const secs = Math.max(1, Math.ceil(rider.hospitalTimer));
        setStatusToast(`${rider.name} под капельницей в Больнице: осталось лежать ~${secs}с!`);
      }
      return;
    }

    if (id.startsWith('schoolboy_down_')) {
      const sbId = Number(id.split('_')[2]);
      const rider = g.pitBikeRiders.find((r) => r.id === sbId);
      if (rider && rider.state === 'DOWN') {
        if (rider.looted) {
          setStatusToast(
            rider.permanentlyDown
              ? `${rider.name} в канаве — скоро приедет Скорая 103 и заберёт в больницу!`
              : `${rider.name} охает в грязи: «Ай, руль погнул, мама убьёт! Скорая уже едет!»`
          );
          return;
        }
        rider.looted = true;
        audio.playCash();
        setStats((s) => ({
          ...s,
          rubles: s.rubles + 50,
          snus: s.snus + 1,
          reputation: s.reputation + 8,
        }));
        setStatusToast(
          rider.permanentlyDown
            ? `Осмотрел ${rider.name} в канаве: +50 ₽, +1 снюс и +8 Репутации! Скорая 103 уже выехала.`
            : `Помог сбитому ${rider.name}: +50 ₽, +1 снюс и +8 Репутации! Скорая 103 заберёт его в Больницу.`
        );
      }
      return;
    }

    if (id === 'garden') {
      setGardenPlotsUI(g.gardenPlots.map((p) => ({ ...p })));
      setGardenModalOpen(true);
      return;
    }

    if (id === 'armen') {
      setArmenModalOpen(true);
      return;
    }

    if (id === 'priton_syava' || id === 'croc') {
      setPritonModalOpen(true);
      return;
    }

    if (id.startsWith('cash_')) {
      const cId = Number(id.split('_')[1]);
      const drop = g.cashDrops.find((d) => d.id === cId);
      if (drop && !drop.taken) {
        drop.taken = true;
        audio.playCash();
        setStats((s) => ({
          ...s,
          rubles: s.rubles + drop.amount,
          makarovAmmo: s.makarovAmmo + drop.ammo,
          mayo: s.mayo + drop.mayo,
          grechka: s.grechka + drop.grechka,
          hashish: s.hashish + drop.hashish,
        }));
        setStatusToast(
          drop.hashish > 0
            ? `Забрана добыча из болота крокодила: +${drop.amount} ₽ и +${drop.hashish} Гашиш!`
            : drop.grechka > 0
              ? `Забрана выручка Сельпо: +${drop.amount} ₽, +${drop.mayo} Майонез, +${drop.grechka} Гречка!`
              : drop.ammo > 0
                ? `Подобран трофей Гриши: +${drop.amount} ₽, +${drop.ammo} патронов 9мм и +${drop.mayo} Майонез!`
                : `Подобрана пачка наличных: +${drop.amount} ₽!`
        );
      }
      return;
    }

    if (id.startsWith('cottage_')) {
      const hId = Number(id.split('_')[1]);
      const house = g.cottages.find((c) => c.id === hId);
      if (house) {
        if (curStats.grechka > 0 && !house.sold) {
          house.sold = true;
          audio.playCash();
          setStats((s) => ({
            ...s,
            grechka: s.grechka - 1,
            grechkaSold: s.grechkaSold + 1,
            rubles: s.rubles + 105,
            reputation: s.reputation + 10,
          }));
          setStatusToast(`${house.name}: жильцы с радостью купили пачку гречки за 105 ₽!`);
        } else if (!house.looted) {
          house.looted = true;
          audio.playCash();
          setStats((s) => ({ ...s, rubles: s.rubles + 65, cigarettes: s.cigarettes + 2 }));
          setStatusToast(`${house.name}: нашёл заначку на крыльце (+65 ₽ и +2 сигареты)!`);
        } else {
          setStatusToast(`${house.name}: жильцы спят, заначка уже пуста.`);
        }
      }
      return;
    }

    if (id === 'seller') {
      if (curStats.sellerDefeated) {
        setStatusToast('Тётя Люба без сознания.');
        return;
      }
      if (g.sellerAngryTimer > 0) {
        setStatusToast('Тётя Люба в ярости гонится за тобой со шваброй! Выбегай на улицу!');
        return;
      }
      setSellerModalOpen(true);
      return;
    }

    if (id === 'bomzh_garage') {
      const anyHostile = g.bomzhes.some((b) => b.hostile && !b.defeated);
      const anyAlive = g.bomzhes.some((b) => !b.defeated);
      if (!anyAlive) {
        setStatusToast('В гараже с хламом никого не осталось — только старые покрышки и стиралка.');
        return;
      }
      if (anyHostile) {
        setStatusToast('Бомжи злы и гонятся за тобой с трубами! Отбивайся [G] или убегай!');
        return;
      }
      setBomzhModalOpen(true);
      return;
    }

    if (id === 'bogdan_bus') {
      audio.playBusHorn();
      setBusModalOpen(true);
      return;
    }

    if (id.startsWith('stash_')) {
      const sId = Number(id.split('_')[1]);
      const spot = g.stashSpots.find((st) => st.id === sId);
      if (!spot) return;
      if (spot.planted) {
        setStatusToast(`Закладка «${spot.label}» уже лежит! Жди клиента или следи за участковым Гришей.`);
        return;
      }
      if (curStats.stashPacks <= 0) {
        setStatusToast('Закладки кончились! Открой телефон [T] и возьми новую партию (4 шт.).');
        return;
      }
      spot.planted = true;
      audio.playClayKnead(false);
      audio.playPhoneNotify();
      setStashStatesUI(g.stashSpots.map((sp) => ({ id: sp.id, label: sp.label, planted: sp.planted })));
      setStats((s) => ({
        ...s,
        stashPacks: s.stashPacks - 1,
        stashesPlanted: s.stashesPlanted + 1,
      }));
      setStatusToast(`Кладмен: закладка спрятана (${spot.label})! Скоро придут наркоманы — береги их от Гриши!`);
      return;
    }

    if (id === 'petya') {
      setPetyaModalOpen(true);
      return;
    }

    if (id === 'danil' || (id === 'solaris' && !curStats.ownsSolaris)) {
      audio.playGavel();
      setAuctionModalOpen(true);
      return;
    }

    if (id === 'solaris' && curStats.ownsSolaris) {
      const next: TransportMode =
        curStats.transport === 'Хюндай Солярис (США, битый)'
          ? 'Пешком'
          : 'Хюндай Солярис (США, битый)';
      setStats((s) => ({ ...s, transport: next }));
      audio.playEngineStart();
      setStatusToast(
        next === 'Хюндай Солярис (США, битый)'
          ? 'Завёл битый Hyundai Solaris из США! Одна фара светит, но едет бодро!'
          : 'Ты вышел из Хюндай Соляриса.'
      );
      return;
    }

    if (id === 'barsik_stone') {
      g.barsikHasStone = false;
      g.barsikHissTimer = 2.0;
      setStats((s) => ({ ...s, hasStone: true }));
      audio.playCatHiss();
      setStatusToast('Барсик зашипел: «ШШШХ!» — но ты успел выхватить Камень на Оби!');
      return;
    }

    if (id === 'barsik') {
      g.barsikHissTimer = 2.0;
      audio.playCatHiss();
      setStatusToast('Кот Барсик выгнул спину, прижал уши и зашипел: «ШШШШХ!»');
      return;
    }

    if (id === 'ground_stone') {
      g.stoneGroundPos = null;
      setStats((s) => ({ ...s, hasStone: true }));
      audio.playSquelch();
      setStatusToast('Камень на Оби снова в руке.');
      return;
    }

    if (id.startsWith('weapon_')) {
      const wId = id.replace('weapon_', '') as 'knuckles' | 'dildo' | 'makarov';
      const wp = g.weaponPickups.find((w) => w.id === wId);
      if (wp && !wp.taken) {
        wp.taken = true;
        audio.playCash();
        setStats((s) => ({
          ...s,
          ownedWeapons: s.ownedWeapons.includes(wId) ? s.ownedWeapons : [...s.ownedWeapons, wId],
          equippedWeapon: wId,
        }));
        setStatusToast(`Подобрано оружие: ${WEAPON_CATALOG[wId].name}! Атака — [G].`);
      }
      return;
    }

    if (id === 'bike_wheel') {
      audio.playCash();
      setStats((s) => ({ ...s, bikeWheelFound: true }));
      setStatusToast('Найдено переднее колесо для велосипеда «Аист»! Неси к велосипеду [E].');
      return;
    }

    if (id === 'hideout') {
      audio.playSquelch();
      g.birdStrikes = [];
      g.shahed.active = false;
      if (curStats.foxQuestState === 'RESCUING') {
        g.hideoutGatesOpen = true;
        g.foxPos.set(-68.35, 0.42, -46.38);
        audio.playCash();
        setStats((s) => ({
          ...s,
          foxQuestState: 'SAVED',
          wantedStars: 0,
          hp: Math.min(100, s.hp + 20),
        }));
        if (!curStats.foxRewardClaimed) {
          setFoxRewardModalOpen(true);
        }
        setStatusToast('Лис укрыт в убежище и сел на кресло! Выбери награду от Лиса!');
        return;
      }
      if (!g.hideoutLooted) {
        g.hideoutLooted = true;
        audio.playCash();
        setStats((s) => ({
          ...s,
          wantedStars: 0,
          hp: Math.min(100, s.hp + 20),
          rubles: s.rubles + 120,
          medkits: s.medkits + 1,
          makarovAmmo: s.makarovAmmo + 4,
        }));
        setStatusToast('Зашёл в укрытие: розыск сброшен (0★), +20 HP и нашёл заначку в ящике (+120 ₽, аптечка, 4 патрона)!');
      } else {
        setStats((s) => ({
          ...s,
          wantedStars: 0,
          hp: Math.min(100, s.hp + 20),
        }));
        setStatusToast('Пересидел облаву в укрытии на нарах! Розыск сброшен (0★), +20 HP.');
      }
      return;
    }

    if (id === 'chase') {
      audio.playSquelch();
      setChaseModalOpen(true);
      return;
    }

    if (id === 'gypsy_chat') {
      if (g.gypsies.some((gp) => gp.hostile && !gp.defeated)) {
        setStatusToast('Цыгане разозлились и гонятся за тобой!');
        return;
      }
      setGypsyModalOpen(true);
      return;
    }

    if (id === 'junkie_house_stash') {
      if (g.junkieHouseLooted) {
        setStatusToast('Заброшенный дом наркоманов уже обшарен — пустые шприцы и банки.');
        return;
      }
      g.junkieHouseLooted = true;
      audio.playCash();
      setStats((s) => ({
        ...s,
        rubles: s.rubles + 110,
        hempSeeds: s.hempSeeds + 2,
        stashPacks: s.stashPacks + 1,
      }));
      setStatusToast('Нашёл заначку в заброшенном доме наркоманов: +110 ₽, +2 семени конопли и +1 закладка!');
      return;
    }

    if (id === 'sergey_door') {
      g.sergeyNpc.doorOpen = !g.sergeyNpc.doorOpen;
      audio.playSquelch();
      setStatusToast(g.sergeyNpc.doorOpen ? 'Скрипучая дверь в хату Сергея Скайлайна открыта.' : 'Дверь в хату Сергея закрыта.');
      return;
    }

    if (id === 'sergey_talk') {
      if (g.sergeyNpc.defeated) {
        setStatusToast('Сергей Скайлайн без сознания возле стола.');
        return;
      }
      audio.playSquelch();
      setStatusToast('Сергей Скайлайн: «ЭЭЭ я аутист»');
      return;
    }

    if (id === 'zeks_talk') {
      audio.playSquelch();
      const lines = [
        'Зек Хмурый: «Здарова, бродяга. Мы тут спокойно чифир варим, к нормальным пацанам претензий нет.»',
        'Зек Сиплый: «Не суй нос к цыганам дальше по улице — они дерзкие, а мы нейтралитет держим!»',
      ];
      setStatusToast(lines[Math.floor(Math.random() * lines.length)]);
      return;
    }

    if (id === 'electrician_door') {
      g.electricianDoorOpen = !g.electricianDoorOpen;
      audio.playSquelch();
      setStatusToast(
        g.electricianDoorOpen ? 'Дверь в будку электрика открыта — заходи!' : 'Дверь в будку электрика закрыта.'
      );
      return;
    }

    if (id === 'electrician_talk') {
      audio.playSquelch();
      const lines = [
        'Электрик Михалыч (икая за столом с бутылками): «Ик... провода заведены на гидро-Т... стабильно 220 вольт водки...»',
        'Электрик Михалыч: «За городом тишина, никто не трогает! Наливай или не мешай дежурству!»',
      ];
      setStatusToast(lines[Math.floor(Math.random() * lines.length)]);
      return;
    }

    if (id === 'vodokanal_work') {
      audio.playDubstepPotion();
      setStatusToast('Работник Водоканала: «ди нахуй не мешай мы делаем зелье с водкой и маринованными огурцами под дабстеп!»');
      return;
    }

    if (id === 'proletarka_priton_door') {
      g.proletarkaPritonDoorOpen = !g.proletarkaPritonDoorOpen;
      audio.playSquelch();
      setStatusToast(
        g.proletarkaPritonDoorOpen ? 'Дверь в притон Пролетарки открыта.' : 'Дверь притона Пролетарки закрыта.'
      );
      return;
    }

    if (id === 'proletarka_priton_stash') {
      if (g.proletarkaPritonLooted) {
        setStatusToast('Тайник притона Пролетарки-2 уже обшарен — пустые ящики и матрас.');
        return;
      }
      g.proletarkaPritonLooted = true;
      audio.playCash();
      setStats((s) => ({
        ...s,
        rubles: s.rubles + 140,
        hempSeeds: s.hempSeeds + 3,
        stashPacks: s.stashPacks + 1,
        snus: s.snus + 1,
      }));
      setStatusToast('Обшарил притон Пролетарки-2: +140 ₽, +3 семени конопли, +1 закладка и +1 снюс!');
      return;
    }

    if (id === 'proletarka_priton_talk') {
      if (g.proletarkaJunkies.some((pj) => pj.hostile && !pj.defeated)) {
        setStatusToast('Наркоманы в притоне Пролетарки злятся и кидаются с кулаками!');
        return;
      }
      audio.playSquelch();
      const lines = [
        'Жора-Фен: «Тише, брат, с трассы не свети... В углу на столе заначка припрятана, бери если надо!»',
        'Сява-Южный: «Мы тут с района переехали, у Дяди Вити шаурму берём и под Пыялу залипаем.»',
      ];
      setStatusToast(lines[Math.floor(Math.random() * lines.length)]);
      return;
    }

    if (id === 'pisklya_door') {
      g.pisklya.doorOpen = !g.pisklya.doorOpen;
      audio.playSquelch();
      setStatusToast(g.pisklya.doorOpen ? 'Дверь в обрыганную хату Пискли открыта.' : 'Дверь хаты Пискли закрыта.');
      return;
    }

    if (id === 'pisklya_talk') {
      if (g.pisklya.defeated) {
        setStatusToast('Пискля валяется в отключке возле компа.');
        return;
      }
      if (g.pisklya.hostile) {
        setStatusToast('Пискля орёт: «МЕНЯ ЗАТУЛИЛИ!!» и палит по тебе из ПМ Макаров!');
        return;
      }
      g.pisklya.talkCount += 1;
      if (g.pisklya.talkCount < 3) {
        audio.playWhistle();
        setStatusToast(`Пискля (${g.pisklya.talkCount}/3): «Тулево тулево ультраписька помоги»`);
      } else {
        g.pisklya.hostile = true;
        g.pisklya.shootCooldown = 0.25;
        audio.playReload();
        setStatusToast('Пискля: «МЕНЯ ЗАТУЛИЛИ» — выхватил ПМ «Макаров» и начал стрелять!');
      }
      return;
    }

    if (id === 'vitya_shawarma') {
      audio.playSquelch();
      setVityaModalOpen(true);
      return;
    }

    if (id === 'armenians_talk') {
      audio.playSquelch();
      const lines = [
        'Ашот (у ВАЗ-2109): «Вах, брат, заходи в Пролетарку! Моя девятка хоть и гнилая, зато с пол-оборота заводится!»',
        'Карен (у ВАЗ-2110 «4К»): «Слышишь «Пыяла» качает? Это наша десятка на районе басы раздаёт, садись прокатись!»',
      ];
      setStatusToast(lines[Math.floor(Math.random() * lines.length)]);
      return;
    }

    if (id === 'lanos') {
      const next: TransportMode =
        curStats.transport === 'Чёрный Daewoo Lanos' ? 'Пешком' : 'Чёрный Daewoo Lanos';
      setStats((s) => ({ ...s, transport: next }));
      audio.playEngineStart();
      setStatusToast(
        next === 'Чёрный Daewoo Lanos'
          ? 'Сел в чёрный Daewoo Lanos Дяди Вити у дома в Пролетарке!'
          : 'Ты вышел из чёрного Daewoo Lanos.'
      );
      return;
    }

    if (id === 'vaz2109') {
      const next: TransportMode =
        curStats.transport === 'Гнилой ВАЗ-2109' ? 'Пешком' : 'Гнилой ВАЗ-2109';
      setStats((s) => ({ ...s, transport: next }));
      audio.playEngineStart();
      setStatusToast(
        next === 'Гнилой ВАЗ-2109'
          ? 'Сел в гнилой ВАЗ-2109! Пороги хрустят, но валит бодро!'
          : 'Ты вышел из гнилого ВАЗ-2109.'
      );
      return;
    }

    if (id === 'vaz2110') {
      const next: TransportMode =
        curStats.transport === 'ВАЗ-2110 «4К»' ? 'Пешком' : 'ВАЗ-2110 «4К»';
      setStats((s) => ({ ...s, transport: next }));
      audio.playEngineStart();
      setStatusToast(
        next === 'ВАЗ-2110 «4К»'
          ? 'Сел в ВАЗ-2110 с наклейкой 4К! В салоне качает «Пыяла»!'
          : 'Ты вышел из ВАЗ-2110 «4К».'
      );
      return;
    }

    if (id === 'outskirt_garage_1') {
      g.outskirtGarage1Open = !g.outskirtGarage1Open;
      audio.playRepairWrench();
      setStatusToast(g.outskirtGarage1Open ? 'Ворота бокса №2 (ГСК Задворки) открыты.' : 'Ворота бокса №2 закрыты.');
      return;
    }

    if (id === 'outskirt_garage_2') {
      g.outskirtGarage2Open = !g.outskirtGarage2Open;
      audio.playRepairWrench();
      setStatusToast(g.outskirtGarage2Open ? 'Ворота бокса №3 (ГСК Задворки) открыты.' : 'Ворота бокса №3 закрыты.');
      return;
    }

    if (id === 'outskirt_garages_loot') {
      if (g.outskirtGaragesLooted) {
        setStatusToast('Тайник в крайних гаражах уже обшарен.');
        return;
      }
      g.outskirtGaragesLooted = true;
      audio.playCash();
      setStats((s) => ({
        ...s,
        rubles: s.rubles + 180,
        makarovAmmo: s.makarovAmmo + 6,
        repairKits: s.repairKits + 1,
      }));
      setStatusToast('Обыскал гаражи за деревней: +180 ₽, +6 патронов ПМ и +1 ремкомплект!');
      return;
    }

    if (id === 'lake_pier') {
      audio.playSplash(0.5);
      setFishingStage('IDLE');
      setFishingCatch(null);
      setFishingModalOpen(true);
      return;
    }

    if (id === 'niva') {
      const next: TransportMode =
        curStats.transport === 'Лада Нива 4x4' ? 'Пешком' : 'Лада Нива 4x4';
      g.nivaDriverActive = false;
      setStats((s) => ({ ...s, transport: next }));
      audio.playEngineStart();
      setStatusToast(
        next === 'Лада Нива 4x4'
          ? 'Сел за руль Лады Нивы 4x4! Полный привод прёт по грязи и к озеру!'
          : 'Ты вышел из Лады Нивы 4x4.'
      );
      return;
    }

    if (id.startsWith('wheel_')) {
      const wId = Number(id.split('_')[1]);
      const wheel = g.wheels.find((w) => w.id === wId);
      if (wheel && !wheel.found) {
        wheel.found = true;
        audio.playCash();
        if (wheel.kind === 'trailer') {
          const count = (curStats.trailerWheelsFound || 0) + 1;
          setStats((s) => ({ ...s, trailerWheelsFound: count }));
          setStatusToast(
            count >= 4
              ? 'Все 4 колеса от прицепа найдены! Неси их к прицепу трактора [E]!'
              : `Найдено колесо от прицепа трактора (${count}/4)!`
          );
        } else {
          const count = curStats.tractorWheelsFound + 1;
          setStats((s) => ({ ...s, tractorWheelsFound: count }));
          setStatusToast(
            count >= 4
              ? 'Все 4 колеса от трактора найдены! Неси их к трактору [E]!'
              : `Найдено колесо от трактора (${count}/4)!`
          );
        }
      }
      return;
    }

    if (id === 'dump_scavenger') {
      audio.playSquelch();
      setDumpModalOpen(true);
      return;
    }

    if (id.startsWith('scavenge_')) {
      const spId = Number(id.split('_')[1]);
      const pile = g.scavengePiles.find((p) => p.id === spId);
      if (pile && !pile.collected) {
        pile.collected = true;
        pile.respawnTimer = 75;
        audio.playSquelch();
        if (pile.kind === 'bottles') {
          setStats((s) => ({ ...s, bottles: (s.bottles || 0) + 2 }));
          setStatusToast('Собрал +2 стеклянные бутылки! Сдай Старьёвщику Палычу на свалке (-21, 48)!');
        } else if (pile.kind === 'scrap') {
          setStats((s) => ({ ...s, scrapMetal: (s.scrapMetal || 0) + 1 }));
          setStatusToast('Подобрал кучу металлолома (+1)! Неси на свалку к Палычу за 28 ₽!');
        } else {
          setStats((s) => ({ ...s, wastePaper: (s.wastePaper || 0) + 1 }));
          setStatusToast('Собрал стопку макулатуры (+1)! Примут на свалке (-21, 48) за 18 ₽!');
        }
      }
      return;
    }

    if (id === 'grisha') {
      if (curStats.grishaDefeated) {
        setStatusToast('Участковый Гриша полностью загашен и лежит без сознания. Можешь выписать его в Больнице.');
        return;
      }
      audio.playWhistle();
      setGrishaModalOpen(true);
      return;
    }

    if (id === 'fox') {
      const isNight = g.timeHours >= 20.5 || g.timeHours < 5.5;
      if (curStats.foxQuestState === 'SAVED') {
        if (!curStats.foxRewardClaimed) {
          setFoxRewardModalOpen(true);
        } else {
          setStatusToast('Лис из Леониды (сидя в кресле): «Спасибо, человек! В укрытии тепло, а с оружием не пропадёшь!»');
        }
        return;
      }
      if (!isNight) {
        setStats((s) => ({ ...s, foxQuestState: 'WAITING_NIGHT' }));
        setStatusToast(
          'Лис в фурсьюте (шёпотом): «Я сбежал из Леониды! Ночью Гриша ищет меня с фонарём. Поспи дома до ночи (21:30) и выведи меня к УКРЫТИЮ в лесу!»'
        );
      } else if (curStats.foxQuestState !== 'RESCUING') {
        audio.playMeow();
        g.hideoutGatesOpen = true;
        setStats((s) => ({ ...s, foxQuestState: 'RESCUING' }));
        setStatusToast('Лис побежал за тобой! Веди его к УКРЫТИЮ (-68, -46) в северо-западном лесу!');
      }
      return;
    }

    if (id === 'babka') {
      speakBabka();
      if (curStats.grechka > 0) {
        audio.playCash();
        setStats((s) => ({
          ...s,
          grechka: s.grechka - 1,
          grechkaSold: s.grechkaSold + 1,
          rubles: s.rubles + 85,
          reputation: s.reputation + 15,
          seeds: s.seeds + 1,
        }));
        setStatusToast('Бабка Зинаида купила гречку за 85 ₽ и дала семечек.');
      }
      return;
    }

    if (id === 'vasya') {
      if (!curStats.hayQuestActive && !curStats.hayQuestDone) {
        setStats((s) => ({ ...s, hayQuestActive: true }));
        setStatusToast('Тракторист Вася: «Пригони 3 тюка сена из поля! И найди 4 колеса для трактора!»');
      } else if (curStats.hayQuestActive && curStats.hayBales >= 3) {
        audio.playCash();
        setStats((s) => ({
          ...s,
          hayQuestActive: false,
          hayQuestDone: true,
          hayBales: 0,
          rubles: s.rubles + 240,
        }));
        setStatusToast('Вася принял сено (+240 ₽)!');
      } else if (curStats.hayQuestActive) {
        setStatusToast(`Вася: «Собрано ${curStats.hayBales}/3 тюка сена. Колёс: ${curStats.tractorWheelsFound}/4.»`);
      } else {
        setStatusToast('Вася: «За гаражами Данил Басаев пригнал битый Солярис из США, а к озеру мужик на Ниве катается!»');
      }
      return;
    }

    if (id.startsWith('hay_')) {
      const hayId = Number(id.split('_')[1]);
      const bale = g.hayBales.find((b) => b.id === hayId);
      if (bale && !bale.taken) {
        bale.taken = true;
        audio.playSquelch();
        setStats((s) => ({
          ...s,
          hayBales: s.hayBales + 1,
          wantedStars: Math.min(5, Math.max(s.wantedStars, 1)) as 0 | 1 | 2 | 3 | 4 | 5,
        }));
        setStatusToast('Тюк сена угнан!');
      }
      return;
    }

    if (id === 'selpo') {
      setQueuePosUI(g.queuePlayerSlot);
      setQueueScatteredUI(g.queueScatteredTimer > 0);
      setQueueBarOpen(true);
      return;
    }

    if (id === 'fence') {
      setFenceOpen(true);
      return;
    }

    if (id === 'bus_stop') {
      if (curStats.grechka <= 0) {
        setStatusToast('Гречка кончилась! Загляни в очередь Сельпо.');
      } else {
        audio.playCash();
        const batch = Math.min(2, curStats.grechka);
        const earned = batch * (95 + curStats.luck * 3);
        const beaten = curStats.reputation >= 60 && Math.random() < 0.35;
        setStats((s) => ({
          ...s,
          grechka: s.grechka - batch,
          grechkaSold: s.grechkaSold + batch,
          rubles: s.rubles + earned,
          reputation: s.reputation + batch * 15,
          hp: beaten ? Math.max(0, s.hp - 22) : s.hp,
          wantedStars: s.reputation + batch * 15 >= 50 ? Math.max(s.wantedStars, 2) as 0 | 1 | 2 | 3 | 4 | 5 : s.wantedStars,
        }));
        setStatusToast(
          beaten
            ? `Продал ${batch} гречки (+${earned} ₽), но мужики побили (-22 HP)!`
            : `Продал ${batch} гречки на остановке за ${earned} ₽!`
        );
      }
      return;
    }

    if (id === 'aist') {
      if (!curStats.bikeFixed && curStats.bikeWheelFound) {
        audio.playCash();
        setStats((s) => ({
          ...s,
          bikeFixed: true,
          transport: 'Велосипед «Аист» (починен)',
        }));
        setStatusToast('Ты установил переднее колесо на «Аист»! Теперь он едет ровно и быстро!');
        return;
      }
      const bikeMode: TransportMode = curStats.bikeFixed
        ? 'Велосипед «Аист» (починен)'
        : 'Велосипед «Аист» (1 колесо)';
      const next: TransportMode = curStats.transport === bikeMode ? 'Пешком' : bikeMode;
      setStats((s) => ({ ...s, transport: next }));
      audio.playSquelch();
      setStatusToast(`Транспорт: ${next}`);
      return;
    }

    if (id === 'lada') {
      if (!curStats.ladaUnlocked) {
        audio.playLockpick();
        setLockTargetType('lada');
        setLockPins([1, 1, 1]);
        setLockTarget([
          1 + Math.floor(Math.random() * 5),
          1 + Math.floor(Math.random() * 5),
          1 + Math.floor(Math.random() * 5),
        ]);
        setLockHint('Подбери 3 штифта замка Лады Гранты (1–5) или разбей стекло!');
        setLockpickOpen(true);
        return;
      }
      const next: TransportMode =
        curStats.transport === 'Лада Гранта (без зеркал)'
          ? 'Пешком'
          : 'Лада Гранта (без зеркал)';
      setStats((s) => ({ ...s, transport: next }));
      audio.playEngineStart();
      setStatusToast(
        next === 'Лада Гранта (без зеркал)'
          ? 'Ты сел в Ладу Гранту без зеркал! Поворачивай по интуиции.'
          : 'Ты вышел из Лады Гранты.'
      );
      return;
    }

    if (id === 'lada2107') {
      const next: TransportMode =
        curStats.transport === 'Лада 2107 (чёрная)'
          ? 'Пешком'
          : 'Лада 2107 (чёрная)';
      setStats((s) => ({ ...s, transport: next }));
      audio.playEngineStart();
      setStatusToast(
        next === 'Лада 2107 (чёрная)'
          ? 'Сел за руль чёрной классики ВАЗ-2107! Карбюратор урчит как зверь!'
          : 'Ты вышел из чёрной Лады 2107.'
      );
      return;
    }

    if (id === 'salty_junkie') {
      const lines = [
        'Солевой: «закрывай окна шахед летит я ПВО»',
        'Солевой: «Шшш... тихо... спутник прямо над остановкой пролетал, я его глазами держал!»',
        'Солевой: «Видишь облако? Оно мне подмигнуло... закрой окна, я ПВО!!»',
      ];
      const msg = lines[g.saltyJunkieLineIdx % lines.length];
      g.saltyJunkieLineIdx = (g.saltyJunkieLineIdx + 1) % lines.length;
      audio.playSquelch();
      setStatusToast(msg);
      return;
    }

    if (id === 'police_sergeant') {
      const sgtLines = [
        'Сержант Петров: «Без происшествий в Камне на Оби! Если буянить будешь — мы и без Гриши в СИЗО закроем!»',
        'Сержант Васильев: «В СИЗО всё по уставу, бомжи тихие, только решётка иногда заедает.»',
        'Дежурный сержант: «При 5★ розыске вообще шахед вылетает — не наглей в деревне!»',
      ];
      setStatusToast(sgtLines[Math.floor(Math.random() * sgtLines.length)]);
      return;
    }

    if (id === 'vasya_garage') {
      setVasyaModalOpen(true);
      return;
    }

    if (id === 'underground_garage') {
      setUndergroundModalOpen(true);
      return;
    }

    if (id === 'car_wash') {
      setCarWashModalOpen(true);
      return;
    }

    if (id === 'azs_station') {
      setAzsFuelStockUI(Math.floor(g.azsFuelStock));
      setAzsModalOpen(true);
      return;
    }

    if (id === 'bank_door') {
      g.bankDoorOpen = !g.bankDoorOpen;
      audio.playSquelch();
      setStatusToast(g.bankDoorOpen ? 'Дверь в отделение «Села-дала Банк» открыта.' : 'Дверь банка закрыта.');
      return;
    }

    if (id === 'bank_grandmas') {
      audio.playSquelch();
      setStatusToast('Бабушка Нина: «Очередь на пенсию длинная, зато касса полная! Не балуй тут!»');
      return;
    }

    if (id === 'bank_vault') {
      setBankModalOpen(true);
      return;
    }

    if (id === 'snack_kiosk') {
      setKioskModalOpen(true);
      return;
    }

    if (id === 'noggano_arena') {
      setNogganoPlayingUI(audio.nogganoPlaying);
      setArenaModalOpen(true);
      return;
    }

    if (id === 'gold_bmw') {
      const next: TransportMode =
        curStats.transport === 'BMW M5 E60 (золотая)' ? 'Пешком' : 'BMW M5 E60 (золотая)';
      setStats((s) => ({ ...s, ownsBmw: true, transport: next }));
      audio.playEngineStart();
      setStatusToast(
        next === 'BMW M5 E60 (золотая)'
          ? 'Сел в золотую BMW M5 E60 у сцены Ноггано! V10 рвёт асфальт!'
          : 'Ты вышел из золотой BMW M5 E60.'
      );
      return;
    }

    if (id === 'ambulance_medic') {
      if (curStats.rubles < 30) {
        setStatusToast('Фельдшер скорой: «Укол и бинты — 30 ₽, бедняга!»');
        return;
      }
      audio.playHeal();
      setStats((s) => ({ ...s, rubles: s.rubles - 30, hp: Math.min(s.maxHp, s.hp + 55) }));
      setStatusToast('Бригада скорой поставила укол на месте: +55 HP (-30 ₽)!');
      return;
    }

    if (id === 'trap_junkies') {
      if (g.trapJunkies.some((tj) => tj.hostile && !tj.defeated)) {
        setStatusToast('Наркоманы в притоне в бешенстве и кидаются с кулаками!');
        return;
      }
      audio.playSquelch();
      setStatusToast('Коля-Винт: «Тсс... Тихо будь, тут точка. Ищи заначку на столе [E] или не мешай.»');
      return;
    }

    if (id === 'tractor') {
      if (!curStats.tractorWheelsInstalled && curStats.tractorWheelsFound >= 4) {
        audio.playEngineStart();
        setStats((s) => ({
          ...s,
          tractorWheelsInstalled: true,
          transport: 'Трактор на колёсах + телега',
        }));
        setStatusToast('Все 4 колеса прикручены к трактору! Поехали!');
        return;
      }
      if (!curStats.trailerWheelsInstalled && (curStats.trailerWheelsFound || 0) >= 4) {
        audio.playEngineStart();
        setStats((s) => ({
          ...s,
          trailerWheelsInstalled: true,
        }));
        setStatusToast('Все 4 колеса прикручены к прицепу трактора! Телега больше не скребёт по земле!');
        return;
      }
      const targetMode: TransportMode =
        curStats.tractorWheelsInstalled || mirrorRef.current.mods.wheelTractor
          ? 'Трактор на колёсах + телега'
          : 'Телега в тракторе без колёс';
      const next: TransportMode = curStats.transport === targetMode ? 'Пешком' : targetMode;
      setStats((s) => ({ ...s, transport: next }));
      audio.playSquelch();
      setStatusToast(`Транспорт: ${next}`);
    }
  }, [nearestTargetId, setStats, speakBabka]);

  // Keyboard bindings & window blur safety
  useEffect(() => {
    const closeAllModals = () => {
      setActiveMiniGame(null);
      setFenceOpen(false);
      setInventoryOpen(false);
      setGrishaModalOpen(false);
      setSellerModalOpen(false);
      setPetyaModalOpen(false);
      setBomzhModalOpen(false);
      setBusModalOpen(false);
      setPhoneOpen(false);
      setLockpickOpen(false);
      setQueueBarOpen(false);
      setAuctionModalOpen(false);
      setAtmModalOpen(false);
      setHospitalModalOpen(false);
      setHomeModalOpen(false);
      setGardenModalOpen(false);
      setArmenModalOpen(false);
      setPritonModalOpen(false);
      setSizoModalOpen(false);
      setHighwayGirlModalOpen(false);
      setFoxRewardModalOpen(false);
      setChaseModalOpen(false);
      setGypsyModalOpen(false);
      setVasyaModalOpen(false);
      setAzsModalOpen(false);
      setBankModalOpen(false);
      setKioskModalOpen(false);
      setUndergroundModalOpen(false);
      setCarWashModalOpen(false);
      setDumpModalOpen(false);
      setVityaModalOpen(false);
      setFishingModalOpen(false);
      setArenaModalOpen(false);
    };

    const onDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (!mirrorRef.current.isDead && mirrorRef.current.modalOpen) {
          closeAllModals();
        }
        return;
      }

      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.tagName === 'SELECT')) {
        return;
      }

      const k = e.key.toLowerCase();
      if (mirrorRef.current.modalOpen) {
        if (k === 'i' || k === 'ш') setInventoryOpen((v) => (v ? false : v));
        if (k === 't' || k === 'е') setPhoneOpen((v) => (v ? false : v));
        return;
      }

      if ((e.code === 'Space' || e.key === ' ') && !mirrorRef.current.modalOpen) {
        e.preventDefault();
        const g = gameStateRef.current;
        if (g.arrestProgress > 0 && !mirrorRef.current.isDead) {
          g.arrestProgress = Math.max(0, g.arrestProgress - 22);
          if (g.arrestProgress <= 0) {
            g.arrestCooldown = 2.6;
            g.grishaStunTimer = Math.max(g.grishaStunTimer, 2.2);
            setArrestProgressUI(0);
            audio.playJump();
            setStatusToast('Вырвался из захвата полиции! Беги!');
          } else {
            audio.playSquelch();
          }
          return;
        }
        const tr = mirrorRef.current.stats.transport;
        const canJump = tr === 'Пешком' || tr.includes('Аист');
        if (canJump && g.playerGrounded && g.jumpCooldown <= 0 && !mirrorRef.current.isDead && g.knockdownTimer <= 0) {
          if (mirrorRef.current.crouched) setCrouched(false);
          g.playerVelY = tr.includes('Аист') ? 7.6 : 8.4;
          g.playerGrounded = false;
          g.jumpCooldown = 0.25;
          audio.playJump();
        }
        return;
      }

      gameStateRef.current.keys[k] = true;
      if (k === 'e' || k === 'у') handleInteract();
      if (k === 'f' || k === 'а') handleUseStone();
      if (k === 'k' || k === 'л') {
        setStoneEquipped((v) => {
          const next = !v;
          setStatusToast(next ? 'Достал Камень на Оби в руку.' : 'Убрал Камень на Оби в карман.');
          return next;
        });
      }
      if (k === 'g' || k === 'п') handleAttack();
      if (k === 'u' || k === 'г') handleReload();
      if (k === 'v' || k === 'м') handleSmokeCigarette();
      if (k === 'n' || k === 'т') handleUseSnus();
      if (k === 'b' || k === 'и') handleUseMedkit();
      if (k === 'x' || k === 'ч') handleRepairActiveCar();
      if (k === 'i' || k === 'ш') setInventoryOpen((v) => !v);
      if (k === 't' || k === 'е') {
        setStashStatesUI(
          gameStateRef.current.stashSpots.map((sp) => ({ id: sp.id, label: sp.label, planted: sp.planted }))
        );
        setPhoneOpen((v) => !v);
      }
      if (k === 'h' || k === 'р') setDockCollapsed((c) => !c);
      if (k === 'c' || k === 'с') {
        setCrouched((c) => {
          const next = !c;
          setStatusToast(next ? 'Присел [C] — тише шаг и меньше силуэт.' : 'Встал в полный рост [C].');
          return next;
        });
      }
      if (k === 'z' || k === 'я') {
        setFirstPerson((fp) => {
          const next = !fp;
          gameStateRef.current.camPitch = next ? 0.0 : 0.28;
          return next;
        });
      }
      if (k === 'p' || k === 'з') {
        const canvasEl = mountRef.current?.querySelector('canvas');
        if (canvasEl) {
          if (document.pointerLockElement === canvasEl) {
            document.exitPointerLock();
          } else {
            canvasEl.requestPointerLock?.();
          }
        }
      }
      if (k === 'o' || k === 'щ') onOpenSettings();
      if (k === 'q' || k === 'й') handleCycleWeapon();
      const weaponKeys: WeaponId[] = ['none', 'knuckles', 'dildo', 'makarov', 'furry_smg'];
      if (/^Digit[1-5]$/.test(e.code)) {
        const wId = weaponKeys[Number(e.code.slice(5)) - 1];
        if (wId && mirrorRef.current.stats.ownedWeapons.includes(wId)) {
          audio.playSquelch();
          setStats((s) => ({ ...s, equippedWeapon: wId }));
          setStatusToast(`Взял: ${WEAPON_CATALOG[wId].name}`);
        }
      }
    };
    const onUp = (e: KeyboardEvent) => {
      gameStateRef.current.keys[e.key.toLowerCase()] = false;
    };
    const onBlur = () => {
      gameStateRef.current.keys = {};
      gameStateRef.current.isDragging = false;
    };
    window.addEventListener('keydown', onDown);
    window.addEventListener('keyup', onUp);
    window.addEventListener('blur', onBlur);
    return () => {
      window.removeEventListener('keydown', onDown);
      window.removeEventListener('keyup', onUp);
      window.removeEventListener('blur', onBlur);
    };
  }, [handleInteract, handleUseStone, handleAttack, handleReload, handleSmokeCigarette, handleUseSnus, handleUseMedkit, handleRepairActiveCar, handleCycleWeapon, onOpenSettings, setStats]);

  // Main Three.js Scene Lifecycle
  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    let gpuString = '';
    const isSoftwareGl = (() => {
      try {
        const probe = document.createElement('canvas').getContext('webgl2');
        if (!probe) return true;
        const ext = probe.getExtension('WEBGL_debug_renderer_info');
        const param = ext ? ext.UNMASKED_RENDERER_WEBGL : probe.RENDERER;
        gpuString = String(probe.getParameter(param));
        probe.getExtension('WEBGL_lose_context')?.loseContext();
        return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpuString);
      } catch {
        return true;
      }
    })();

    const initialSettings = mirrorRef.current.gfxSettings;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl && initialSettings.preset === 'high' && initialSettings.upscaler === 'native',
        powerPreference: 'high-performance',
      });
    } catch {
      setWebglError('WebGL недоступен. Используй 2D режим.');
      return;
    }

    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.1;
    renderer.shadowMap.autoUpdate = false;
    renderer.shadowMap.type = THREE.PCFShadowMap;
    renderer.setSize(container.clientWidth, Math.max(1, container.clientHeight));
    container.appendChild(renderer.domElement);

    const cullEntries: { obj: THREE.Object3D; x: number; z: number; padSq: number; sphere: THREE.Sphere }[] = [];
    const registerCull = (obj: THREE.Object3D, x: number, z: number, extraRadius = 8, disableCastShadow = false) => {
      freezeStaticObj(obj, disableCastShadow);
      _cullTmpBox.setFromObject(obj);
      const sphere = new THREE.Sphere();
      if (_cullTmpBox.isEmpty()) {
        sphere.set(new THREE.Vector3(x, 1, z), extraRadius);
      } else {
        _cullTmpBox.getBoundingSphere(sphere);
      }
      cullEntries.push({ obj, x: sphere.center.x, z: sphere.center.z, padSq: Math.max(extraRadius, sphere.radius), sphere });
    };

    // Single-pass FSR-style Spatial Upscaler + FXAA + RCAS Sharpening + HDR Bloom Glow + Vignette
    const supportsHalfFloatRT = Boolean(
      renderer.extensions.get('EXT_color_buffer_half_float') ||
      renderer.extensions.get('EXT_color_buffer_float')
    );
    const upscalerRT = new THREE.WebGLRenderTarget(1, 1, {
      minFilter: THREE.LinearFilter,
      magFilter: THREE.LinearFilter,
      type: supportsHalfFloatRT ? THREE.HalfFloatType : THREE.UnsignedByteType,
      depthBuffer: true,
      stencilBuffer: false,
    });
    const upscaleCamera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    const upscaleScene = new THREE.Scene();
    const upscaleMat = new THREE.ShaderMaterial({
      uniforms: {
        tDiffuse: { value: upscalerRT.texture },
        uTexelSize: { value: new THREE.Vector2(1 / 1280, 1 / 720) },
        uSharpness: { value: initialSettings.sharpness / 100 },
        uBloom: { value: initialSettings.bloom ? 1.0 : 0.0 },
        uFxaa: { value: initialSettings.fxaa ? 1.0 : 0.0 },
        uVignette: { value: initialSettings.bloom ? 1.0 : 0.0 },
        uColorGrade: { value: initialSettings.colorGrade ? 1.0 : 0.0 },
      },
      vertexShader: /* glsl */ `
        varying vec2 vUv;
        void main() {
          vUv = uv;
          gl_Position = vec4(position.xy, 0.0, 1.0);
        }
      `,
      fragmentShader: /* glsl */ `
        uniform sampler2D tDiffuse;
        uniform vec2 uTexelSize;
        uniform float uSharpness;
        uniform float uBloom;
        uniform float uFxaa;
        uniform float uVignette;
        uniform float uColorGrade;
        varying vec2 vUv;

        float luma(vec3 rgb) {
          return dot(rgb, vec3(0.299, 0.587, 0.114));
        }

        vec3 mapColor(vec3 raw) {
          #ifdef TONE_MAPPING
            return toneMapping(raw);
          #else
            return raw;
          #endif
        }

        void main() {
          vec3 rawC = texture2D(tDiffuse, vUv).rgb;
          vec3 rawN = texture2D(tDiffuse, vUv + vec2(0.0, uTexelSize.y)).rgb;
          vec3 rawS = texture2D(tDiffuse, vUv - vec2(0.0, uTexelSize.y)).rgb;
          vec3 rawE = texture2D(tDiffuse, vUv + vec2(uTexelSize.x, 0.0)).rgb;
          vec3 rawW = texture2D(tDiffuse, vUv - vec2(uTexelSize.x, 0.0)).rgb;

          vec3 c = mapColor(rawC);
          vec3 n = mapColor(rawN);
          vec3 s = mapColor(rawS);
          vec3 e = mapColor(rawE);
          vec3 w = mapColor(rawW);

          // Lightweight edge-aware FXAA pass
          if (uFxaa > 0.5) {
            float lC = luma(c);
            float lN = luma(n);
            float lS = luma(s);
            float lE = luma(e);
            float lW = luma(w);
            float lMin = min(lC, min(min(lN, lS), min(lE, lW)));
            float lMax = max(lC, max(max(lN, lS), max(lE, lW)));
            float lRange = lMax - lMin;
            if (lRange > max(0.055, lMax * 0.12)) {
              vec3 nw = mapColor(texture2D(tDiffuse, vUv + vec2(-uTexelSize.x, uTexelSize.y)).rgb);
              vec3 se = mapColor(texture2D(tDiffuse, vUv + vec2(uTexelSize.x, -uTexelSize.y)).rgb);
              vec2 grad = vec2(-((lN + lS) - 2.0 * lC), ((lE + lW) - 2.0 * lC));
              float dirLen = max(abs(grad.x), abs(grad.y)) + 1e-4;
              vec2 dir = clamp(grad / dirLen, -1.0, 1.0) * uTexelSize * 0.65;
              vec3 avgEdge = 0.5 * (mapColor(texture2D(tDiffuse, vUv + dir).rgb) + mapColor(texture2D(tDiffuse, vUv - dir).rgb));
              vec3 boxAvg = (n + s + e + w + nw + se) * (1.0 / 6.0);
              float edgeBlend = clamp((lRange - 0.055) * 2.2, 0.0, 0.55);
              c = mix(c, mix(avgEdge, boxAvg, 0.25), edgeBlend);
            }
          }

          // RCAS Contrast Adaptive Sharpening
          if (uSharpness > 0.01) {
            vec3 mn = min(c, min(min(n, s), min(e, w)));
            vec3 mx = max(c, max(max(n, s), max(e, w)));
            vec3 amp = clamp(min(mn, 1.0 - mx) / max(mx, vec3(1e-4)), 0.0, 1.0);
            float peak = mix(0.0, -0.19, uSharpness);
            vec3 weight = sqrt(amp) * peak;
            float wAvg = clamp((weight.r + weight.g + weight.b) / 3.0, -0.22, 0.0);
            c = clamp((c + (n + s + e + w) * wAvg) / (1.0 + 4.0 * wAvg), 0.0, 1.0);
          }

          // Filmic Vibrance, Split-Tone & Contrast Micro-Grade (0 extra texture reads)
          if (uColorGrade > 0.5) {
            float lum = luma(c);
            float maxC = max(c.r, max(c.g, c.b));
            float minC = min(c.r, min(c.g, c.b));
            float sat = maxC - minC;
            float vibGain = (1.0 - clamp(sat * 1.45, 0.0, 0.85)) * 0.28;
            c = clamp(mix(vec3(lum), c, 1.0 + vibGain), 0.0, 1.0);
            vec3 coolShadows = vec3(0.96, 0.985, 1.045);
            vec3 warmHighlights = vec3(1.04, 1.01, 0.955);
            c = clamp(c * mix(coolShadows, warmHighlights, smoothstep(0.18, 0.8, lum)), 0.0, 1.0);
            c = mix(c, c * c * (3.0 - 2.0 * c), 0.2);
          }

          // Single-pass HDR Radial Bloom (glows headlights, street lamps, beacons, signs & sun)
          if (uBloom > 0.01) {
            vec2 b1 = uTexelSize * 2.4;
            vec2 b2 = uTexelSize * 5.2;
            vec3 g1 = max(texture2D(tDiffuse, vUv + vec2( b1.x,  b1.y)).rgb - vec3(0.78), vec3(0.0))
                    + max(texture2D(tDiffuse, vUv + vec2(-b1.x,  b1.y)).rgb - vec3(0.78), vec3(0.0))
                    + max(texture2D(tDiffuse, vUv + vec2( b1.x, -b1.y)).rgb - vec3(0.78), vec3(0.0))
                    + max(texture2D(tDiffuse, vUv + vec2(-b1.x, -b1.y)).rgb - vec3(0.78), vec3(0.0));
            vec3 g2 = max(texture2D(tDiffuse, vUv + vec2( b2.x,  0.0)).rgb - vec3(0.84), vec3(0.0))
                    + max(texture2D(tDiffuse, vUv + vec2(-b2.x,  0.0)).rgb - vec3(0.84), vec3(0.0))
                    + max(texture2D(tDiffuse, vUv + vec2( 0.0,  b2.y)).rgb - vec3(0.84), vec3(0.0))
                    + max(texture2D(tDiffuse, vUv + vec2( 0.0, -b2.y)).rgb - vec3(0.84), vec3(0.0));
            vec3 bloom = (g1 * 0.17 + g2 * 0.12);
            bloom = bloom / (vec3(1.0) + bloom * 0.65);
            c = clamp(c + bloom * (0.52 * uBloom), 0.0, 1.0);
          }

          // Subtle cinematic edge vignette
          if (uVignette > 0.01) {
            float d = length(vUv - 0.5) * 1.35;
            c *= 1.0 - smoothstep(0.55, 1.28, d) * (0.13 * uVignette);
          }

          gl_FragColor = vec4(c, 1.0);
          #include <colorspace_fragment>
        }
      `,
      toneMapped: true,
      depthTest: false,
      depthWrite: false,
    });
    const upscaleQuad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), upscaleMat);
    upscaleScene.add(upscaleQuad);

    const onContextLost = (e: Event) => {
      e.preventDefault();
      setWebglError('Контекст WebGL потерян.');
    };
    renderer.domElement.addEventListener('webglcontextlost', onContextLost);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x525c64);
    const sceneFog = new THREE.FogExp2(0x525c64, 0.0088);
    scene.fog = sceneFog;

    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const envTexture = pmremGenerator.fromScene(new RoomEnvironment(), 0.04).texture;
    pmremGenerator.dispose();

    const camera = new THREE.PerspectiveCamera(
      62,
      container.clientWidth / Math.max(1, container.clientHeight),
      0.1,
      210
    );
    cameraRef.current = camera;

    const hemiLight = new THREE.HemisphereLight(0xa4cceb, 0x433223, 0.92);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xffe8c2, 2.02);
    keyLight.position.set(22, 34, 18);
    if (!isSoftwareGl) {
      keyLight.castShadow = true;
      keyLight.shadow.mapSize.set(512, 512);
      keyLight.shadow.camera.left = -28;
      keyLight.shadow.camera.right = 28;
      keyLight.shadow.camera.top = 28;
      keyLight.shadow.camera.bottom = -28;
      keyLight.shadow.camera.near = 2;
      keyLight.shadow.camera.far = 96;
      keyLight.shadow.bias = -0.0004;
      keyLight.shadow.normalBias = 0.025;
    }
    scene.add(keyLight);
    scene.add(keyLight.target);

    const rimLight = new THREE.DirectionalLight(0x8bb6db, 0.66);
    rimLight.position.set(-20, 14, -22);
    scene.add(rimLight);

    const porchLight = new THREE.PointLight(0xffb347, 5.5, 18, 1.4);
    porchLight.position.set(0, 3.3, -4.5);
    scene.add(porchLight);

    const textures = createProceduralTextures(renderer.capabilities.getMaxAnisotropy());

    const groundMat = new THREE.MeshStandardMaterial({
      map: textures.mudGround,
      bumpMap: textures.mudBump,
      bumpScale: 0.16,
      roughness: 0.9,
      metalness: 0.04,
    });
    const ground = new THREE.Mesh(new THREE.PlaneGeometry(680, 680), groundMat);
    ground.rotation.x = -Math.PI / 2;
    ground.position.set(45, 0, 60);
    ground.receiveShadow = true;
    scene.add(ground);

    const roadMat = new THREE.MeshStandardMaterial({
      map: textures.roadAsphalt,
      roughness: 0.78,
      metalness: 0.06,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
    });
    const highwayMat = new THREE.MeshStandardMaterial({
      map: textures.highwayAsphalt,
      roughness: 0.7,
      metalness: 0.08,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
    });

    const staticRoadGroup = new THREE.Group();
    scene.add(staticRoadGroup);
    const addRoad = (w: number, h: number, x: number, z: number, rotZ = 0, mat: THREE.Material = roadMat) => {
      const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat);
      m.rotation.x = -Math.PI / 2;
      m.rotation.z = rotZ;
      m.position.set(x, 0.022, z);
      m.receiveShadow = true;
      staticRoadGroup.add(m);
      return m;
    };

    // Main Village Streets + Bus Route + Highway Exit + Cottage Driveways + Clean Non-Overlapping Spurs
    addRoad(164, 5.6, 0, 2); // road1 (West Hospital spur <-> Village Center <-> East)
    addRoad(164, 5.4, 0, 17); // road2 (Bus "Bogdan" route)
    addRoad(5.4, 9.5, -7, 9.55); // road3 segment between road1 & road2 (no overlap!)
    addRoad(5.4, 39.05, -7, 39.225); // road3 segment from road2 cleanly to Highway M-4!
    addRoad(5.4, 7.8, -67.5, 8.7); // roadHospital clean spur from road1 to Hospital entrance
    addRoad(5.6, 4.7, -62.0, 7.15); // Ambulance Depot clean exit drive directly onto road1 (z=2)
    addRoad(4.6, 23.7, -14, -12.65); // roadHome cleanly meeting road1
    addRoad(5.2, 34.8, 24, -18.2); // roadEast (road1 -> North Road)
    addRoad(4.4, 20.8, 14, -11.2); // roadCottage1 driveway
    addRoad(4.4, 16.6, -42, -9.1); // roadCottage2 driveway all the way to Хата тёти Вали porch
    addRoad(4.6, 1.5, 44.5, 20.45); // roadCottage3 clean apron (Изба кузнеца Семёна)
    addRoad(17.4, 4.4, 35.3, -6.0); // roadCottage4 driveway (Дом тёщи Галины)
    addRoad(5.4, 1.6, -55.4, 20.5); // roadCottage5 clean apron (Изба лесника Фёдора)
    addRoad(4.0, 4.4, 28.6, -18.0); // roadCottage8 driveway (Хата бабы Люси)
    addRoad(4.4, 2.1, 50.0, -41.45); // roadCottage9 driveway (Изба сторожа Кузьмы)
    addRoad(4.4, 1.8, 74.0, 13.4); // roadCottage10 driveway (Хутор пасечника Егора)
    addRoad(79.1, 4.8, 39.05, -38); // roadNorth connecting Depot, Petya Garages & Auto Salon
    addRoad(42.0, 4.6, 99.6, -38); // Outskirts east extension of roadNorth to Utility Yard
    addRoad(17.5, 7.6, 105.5, -42.5); // Gravel/asphalt pad for Electrician Booth & Hydro-Transformer
    addRoad(4.8, 10.6, 2, -45.7); // roadDepot south approach cleanly from roadNorth (-40.4) to railway crossing (-51.0)
    addRoad(4.8, 3.8, 2, -56.5); // roadDepot north crossing exit clear of freight wagon
    addRoad(6.5, 3.8, 7.65, -56.5); // Depot yard apron flush east of wagon crossing (zero overlap!)
    addRoad(4.8, 16.6, 56, -27.3); // roadPetyaDrive down from roadNorth to Uncle Petya's Garages
    addRoad(17.1, 5.0, 66.95, -21.5); // roadPetyaApron cleanly serving all 3 garage bays
    addRoad(5.2, 4.4, 76, -42.6); // roadAuctionV cleanly connecting Auto Salon to roadNorth
    addRoad(4.8, 1.3, -31, -1.45); // roadBank flush driveway from road1 (-0.8) to Small Town Bank (-2.1)
    addRoad(6.8, 1.3, 40, -41.05); // roadVasyaGarage flush driveway from roadNorth (-40.4) to Vasya Garage pad (-41.7)
    addRoad(4.8, 1.3, 24, -41.05); // Flush spur from roadNorth (-40.4) to Underground Garage («БК» · Крот)
    addRoad(11.4, 1.05, 84.0, 58.225); // AZS Gas Station flush entry off M-4 (no overlap with pad or M-4!)
    addRoad(7.0, 1.65, 93.5, 57.925); // Dedicated Car Wash («Кот-Блеск») flush driveway off M-4
    addRoad(5.0, 5.4, 84.5, 17); // road2 clean join into Noggano Concert Plaza (x=82..87)
    addRoad(4.8, 10.3, 84.6, 24.85); // VIP parking apron for Golden BMW M5 E60 (flush south of road2!)
    addRoad(4.4, 42.75, -26, 90.625); // Outskirt South road cleanly south of M-4 (z=69.25..112)
    addRoad(5.8, 4.2, -31.1, 102); // Flush spur to Outskirt House 1 (Zeks at -34, 108)
    addRoad(11.8, 4.2, -17.9, 108); // Flush spur to Outskirt House 2 (Gypsies at -12, 114)
    addRoad(4.8, 21.2, -40, 30.3); // roadBomzhDrive from road2 past Junkyard Garage
    addRoad(14.0, 5.4, -30.6, 38.2); // roadBomzhApron serving both Bomzh Garage bays
    addRoad(41.6, 4.0, -63.2, 38.5); // roadOutskirtWest trail west from Junkyard to woods
    addRoad(4.8, 3.7, -54, 42.35); // Clean spur to Abandoned Junkie House entrance (-54, 47)
    addRoad(4.4, 4.0, -68, 42.45); // Clean spur to Sergey Skyline house (-68, 47)
    addRoad(11.3, 15.0, -33.85, 84.0); // Clean asphalt apron for 4 Outskirt Row Garages (-42, 84)
    addRoad(5.4, 4.6, -12.4, 48.0); // clean non-overlapping spur from road3 west to Extra Dump Yard (-21, 48)
    addRoad(4.0, 18.25, -82, 49.625); // forest trail south cleanly to Highway M-4
    addRoad(4.0, 10.5, -82, 74.5); // south side of M-4 to Priton
    addRoad(8.5, 4.4, -84.25, 81.7); // clean spur into Priton (-92, 82)
    addRoad(5.2, 39.05, 52, 39.225); // East highway connector (road2 -> M-4)
    addRoad(13.4, 4.4, 61.3, 49.2); // Flush East spur (x=54.6..68.0) to Abandoned School
    addRoad(4.8, 13.15, 15.6, 75.825); // Highway M-4 south turnoff to Gypsy House (15.6, 86)
    addRoad(5.0, 14.25, 64, 76.375); // Highway M-4 south turnoff to Carp Lake (64, 96)
    addRoad(8.3, 3.6, -48.35, -10.5); // Hideout bypass West off roadCottage2 cleanly south of Aunt Valya's house
    addRoad(3.6, 35.5, -52.5, -30.05); // Hideout North forest lane well clear of all cottages
    addRoad(11.8, 3.6, -60.2, -46.0); // Hideout West spur straight to Hideout Shed gates (-66, -46)
    addRoad(23.0, 4.0, 50.0, 76.0); // Carp Lake Cottage #1 connector road west of lake turnoff
    addRoad(23.0, 4.0, 78.0, 76.0); // Carp Lake Cottage #2 connector road east of lake turnoff
    addRoad(4.4, 8.5, 40.5, 82.25); // Clean parking driveway north of Carp Lake Cottage #1 (40.5, 91.5)
    addRoad(4.4, 8.5, 87.5, 82.25); // Clean parking driveway north of Carp Lake Cottage #2 (87.5, 91.5)
    addRoad(8.6, 8.2, 61.0, 23.8); // Clean wide Vodokanal spur off road2 (z=19.7..27.9)
    addRoad(5.2, 34.75, 128, 86.625); // M-4 Highway turnoff to village «Пролетарка»
    addRoad(86.0, 5.2, 154.0, 104); // «Пролетарка» Main Street extended East (x=111..197)
    addRoad(8.0, 5.6, 116.0, 98.6); // «Пролетарка» Square plaza connector
    addRoad(6.0, 3.0, 118.0, 108.1); // Uncle Vitya Shawarma forecourt
    addRoad(4.6, 6.2, 148.5, 98.3); // Uncle Vitya Lanos gravel/asphalt pad
    addRoad(7.6, 2.8, 159.0, 108.0); // Proletarka Dirty House #1 + VAZ-2109 apron
    addRoad(7.6, 2.8, 176.0, 108.0); // Proletarka Dirty House #2 + VAZ-2110 «4К» apron
    addRoad(5.2, 5.6, 192.0, 98.6); // Spur to 2nd Drug Den («Наркопритон Пролетарка-2»)
    addRoad(4.6, 19.4, 138, 116.3); // «Пролетарка» 2-hectare crop field access road
    const highwayMesh = addRoad(390, 10.5, 50, 64, 0, highwayMat); // Extended M-4 Highway East past Пролетарка
    highwayMesh.position.y = 0.026;
    mergeStaticGroup(staticRoadGroup);

    // Muddy Roadside Ditches («Канавы») cleanly split around driveways, Hospital/Ambulance, Car Wash & M-4 turnoffs
    const ditchMat = new THREE.MeshStandardMaterial({
      color: 0x261d13,
      roughness: 0.98,
      polygonOffset: true,
      polygonOffsetFactor: -1,
    });
    const staticDitchGroup = new THREE.Group();
    scene.add(staticDitchGroup);
    const addDitch = (w: number, h: number, x: number, z: number) => {
      const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), ditchMat);
      m.rotation.x = -Math.PI / 2;
      m.position.set(x, 0.014, z);
      m.receiveShadow = true;
      staticDitchGroup.add(m);
    };
    addDitch(20, 1.45, -69, -1.6);
    addDitch(7, 1.45, -48.5, -1.6);
    addDitch(5.5, 1.45, -36.25, -1.6);
    addDitch(10.5, 1.45, -23.25, -1.6);
    addDitch(54, 1.45, 54, -1.6);
    addDitch(10.5, 1.45, -75.75, 5.6);
    addDitch(10.5, 1.45, -53.25, 5.6);
    addDitch(2.5, 1.45, -40.75, 5.6);
    addDitch(22.8, 1.45, -28.1, 5.6);
    addDitch(2.5, 1.45, -10.25, 5.6);
    addDitch(72, 1.45, 45, 5.6);
    addDitch(34, 1.45, -41.5, 13.4);
    addDitch(10, 1.45, -15.0, 13.4);
    addDitch(28.0, 1.45, 67.5, 13.4);
    addDitch(18, 1.45, -69.8, 20.5);
    addDitch(31, 1.45, -35.5, 20.5);
    addDitch(3.2, 1.45, 55.1, 20.5);
    addDitch(14.0, 1.45, 72.5, 20.5);
    addDitch(1.5, 22, -10.55, 32);
    addDitch(1.5, 6, -10.55, 54);
    addDitch(1.5, 36, -3.45, 39);
    addDitch(125, 1.8, -72.5, 57.5);
    addDitch(53, 1.8, 22.5, 57.5);
    addDitch(22, 1.8, 66.0, 57.5);
    addDitch(84, 1.8, 143.0, 57.5);
    addDitch(60, 1.8, -59, 70.5);
    addDitch(29, 1.8, -8, 70.5);
    addDitch(40, 1.8, 39.8, 70.5);
    addDitch(57, 1.8, 96.5, 70.5);
    addDitch(53, 1.8, 157.5, 70.5);
    mergeStaticGroup(staticDitchGroup);

    // Paved Walkway Tile Paths (Selpo, Police, Aunt Valya, Fedor, Semyon, Galina, School, Lake Cottages & Junkie House)
    const walkwayMat = new THREE.MeshStandardMaterial({
      map: textures.walkwayTile,
      roughness: 0.85,
      polygonOffset: true,
      polygonOffsetFactor: -2,
    });
    const staticWalkwayGroup = new THREE.Group();
    const selpoWalkway = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 3.3), walkwayMat);
    selpoWalkway.rotation.x = -Math.PI / 2;
    selpoWalkway.position.set(0, 0.025, -2.45);
    selpoWalkway.receiveShadow = true;

    const policeWalkway = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 1.8), walkwayMat);
    policeWalkway.rotation.x = -Math.PI / 2;
    policeWalkway.position.set(-22.5, 0.025, 13.55);
    policeWalkway.receiveShadow = true;

    const valyaWalkway = new THREE.Mesh(new THREE.PlaneGeometry(2.8, 2.2), walkwayMat);
    valyaWalkway.rotation.x = -Math.PI / 2;
    valyaWalkway.position.set(-42.0, 0.026, -16.9);
    valyaWalkway.receiveShadow = true;

    const fedorWalkway = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 1.3), walkwayMat);
    fedorWalkway.rotation.x = -Math.PI / 2;
    fedorWalkway.position.set(-54.7, 0.026, 20.35);
    fedorWalkway.receiveShadow = true;

    const semyonWalkway = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 1.2), walkwayMat);
    semyonWalkway.rotation.x = -Math.PI / 2;
    semyonWalkway.position.set(45.3, 0.026, 20.4);
    semyonWalkway.receiveShadow = true;

    const galinaWalkway = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 2.2), walkwayMat);
    galinaWalkway.rotation.x = -Math.PI / 2;
    galinaWalkway.position.set(44.0, 0.026, -6.9);
    galinaWalkway.receiveShadow = true;

    const schoolWalkway = new THREE.Mesh(new THREE.PlaneGeometry(3.6, 1.3), walkwayMat);
    schoolWalkway.rotation.x = -Math.PI / 2;
    schoolWalkway.position.set(68.0, 0.025, 46.35);
    schoolWalkway.receiveShadow = true;

    const lakeCottage1Walkway = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 6.2), walkwayMat);
    lakeCottage1Walkway.rotation.x = -Math.PI / 2;
    lakeCottage1Walkway.position.set(44.0, 0.026, 89.2);
    lakeCottage1Walkway.receiveShadow = true;

    const lakeCottage2Walkway = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 5.2), walkwayMat);
    lakeCottage2Walkway.rotation.x = -Math.PI / 2;
    lakeCottage2Walkway.position.set(84.2, 0.026, 88.2);
    lakeCottage2Walkway.receiveShadow = true;

    const junkieWalkway = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 1.1), walkwayMat);
    junkieWalkway.rotation.x = -Math.PI / 2;
    junkieWalkway.position.set(-54.0, 0.026, 43.95);
    junkieWalkway.receiveShadow = true;

    const cottage8Walkway = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 2.6), walkwayMat);
    cottage8Walkway.rotation.x = -Math.PI / 2;
    cottage8Walkway.position.set(31.0, 0.026, -18.0);
    cottage8Walkway.receiveShadow = true;

    const cottage9Walkway = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 1.4), walkwayMat);
    cottage9Walkway.rotation.x = -Math.PI / 2;
    cottage9Walkway.position.set(50.0, 0.026, -42.7);
    cottage9Walkway.receiveShadow = true;

    const cottage10Walkway = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 1.4), walkwayMat);
    cottage10Walkway.rotation.x = -Math.PI / 2;
    cottage10Walkway.position.set(74.0, 0.026, 12.2);
    cottage10Walkway.receiveShadow = true;

    const pisklyaWalkway = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 3.8), walkwayMat);
    pisklyaWalkway.rotation.x = -Math.PI / 2;
    pisklyaWalkway.position.set(-56.0, 0.026, -2.0);
    pisklyaWalkway.receiveShadow = true;

    staticWalkwayGroup.add(
      selpoWalkway,
      policeWalkway,
      valyaWalkway,
      fedorWalkway,
      semyonWalkway,
      galinaWalkway,
      schoolWalkway,
      lakeCottage1Walkway,
      lakeCottage2Walkway,
      junkieWalkway,
      cottage8Walkway,
      cottage9Walkway,
      cottage10Walkway,
      pisklyaWalkway
    );
    scene.add(staticWalkwayGroup);
    mergeStaticGroup(staticWalkwayGroup);

    // Detailed Road Markings batched via InstancedMesh (3 draw calls total instead of 82)
    const lineMat = new THREE.MeshBasicMaterial({ color: 0xfef08a });
    const whiteMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
    const dashGeo = new THREE.PlaneGeometry(1.8, 0.22);
    const dashCoords: [number, number][] = [];
    for (let x = -75; x <= 75; x += 4) dashCoords.push([x, 2]);
    for (let x = -75; x <= 75; x += 4) dashCoords.push([x, 17]);
    const dashInst = new THREE.InstancedMesh(dashGeo, lineMat, dashCoords.length);
    dashCoords.forEach(([dx, dz], idx) => {
      _instDummy.position.set(dx, 0.026, dz);
      _instDummy.rotation.set(-Math.PI / 2, 0, 0);
      _instDummy.scale.set(1, 1, 1);
      _instDummy.updateMatrix();
      dashInst.setMatrixAt(idx, _instDummy.matrix);
    });
    dashInst.instanceMatrix.needsUpdate = true;
    freezeStaticObj(dashInst);
    scene.add(dashInst);

    const zebraGeo = new THREE.PlaneGeometry(0.36, 4.4);
    const zebraXs: number[] = [];
    for (let x = -1.6; x <= 1.65; x += 0.65) zebraXs.push(x);
    const zebraInst = new THREE.InstancedMesh(zebraGeo, whiteMat, zebraXs.length);
    zebraXs.forEach((zx, idx) => {
      _instDummy.position.set(zx, 0.027, 2);
      _instDummy.rotation.set(-Math.PI / 2, 0, 0);
      _instDummy.scale.set(1, 1, 1);
      _instDummy.updateMatrix();
      zebraInst.setMatrixAt(idx, _instDummy.matrix);
    });
    zebraInst.instanceMatrix.needsUpdate = true;
    freezeStaticObj(zebraInst);
    scene.add(zebraInst);

    // Gravel parking pads + Ambulance Depot bay + Hideout gate pad merged into 1 draw call
    const gravelMat = new THREE.MeshStandardMaterial({ color: 0x57534e, roughness: 0.94 });
    const staticPadGroup = new THREE.Group();
    const lada2107Pad = new THREE.Mesh(new THREE.BoxGeometry(3.8, 0.05, 5.8), gravelMat);
    lada2107Pad.position.set(-7.2, 0.025, -26.5);
    lada2107Pad.receiveShadow = true;
    const ladaPad = new THREE.Mesh(new THREE.BoxGeometry(3.6, 0.05, 5.6), gravelMat);
    ladaPad.position.set(18.2, 0.025, -23.2);
    ladaPad.receiveShadow = true;
    const ambDepotPad = new THREE.Mesh(new THREE.BoxGeometry(5.8, 0.028, 5.2), gravelMat);
    ambDepotPad.position.set(-62.0, 0.014, 9.5);
    ambDepotPad.receiveShadow = true;
    const hideoutGatePad = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.032, 4.2), gravelMat);
    hideoutGatePad.position.set(-64.9, 0.016, -46.0);
    hideoutGatePad.receiveShadow = true;
    staticPadGroup.add(lada2107Pad, ladaPad, ambDepotPad, hideoutGatePad);
    scene.add(staticPadGroup);
    mergeStaticGroup(staticPadGroup);

    // Ambulance Depot Open Carport beside ФАП «Сельпо-Мед» (-62.0, 0, 9.5) facing South toward road1
    const ambDepotGroup = new THREE.Group();
    ambDepotGroup.position.set(-62.0, 0, 9.5);
    const depotPostMat = new THREE.MeshStandardMaterial({ color: 0xdbeafe, roughness: 0.55, metalness: 0.3 });
    const depotRoofMat = new THREE.MeshStandardMaterial({ color: 0xb91c1c, roughness: 0.5, metalness: 0.25 });
    [[-2.5, -2.2], [2.5, -2.2], [-2.5, 2.2], [2.5, 2.2]].forEach(([px, pz]) => {
      const post = new THREE.Mesh(new THREE.BoxGeometry(0.16, 3.05, 0.16), depotPostMat);
      post.position.set(px, 1.525, pz);
      post.castShadow = true;
      ambDepotGroup.add(post);
    });
    const depotRoof = new THREE.Mesh(new THREE.BoxGeometry(5.5, 0.16, 4.9), depotRoofMat);
    depotRoof.position.set(0, 3.1, 0);
    depotRoof.castShadow = true;
    depotRoof.receiveShadow = true;
    const depotBand = new THREE.Mesh(
      new THREE.BoxGeometry(5.54, 0.12, 4.94),
      new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.45 })
    );
    depotBand.position.set(0, 3.0, 0);
    ambDepotGroup.add(depotRoof, depotBand);
    scene.add(ambDepotGroup);
    mergeStaticGroup(ambDepotGroup);

    // Spatial 44m x 44m static scenery sectors so trees, bushes, poles, wires, lamps, guardrails & clutter merge cleanly
    const SECTOR_SIZE = 44;
    const staticSectors = new Map<string, THREE.Group>();
    const addToStaticSector = (obj: THREE.Object3D, x: number, z: number, disableCastShadow = false) => {
      if (disableCastShadow) {
        obj.traverse((c) => {
          if ((c as THREE.Mesh).isMesh) c.castShadow = false;
        });
      }
      const key = `${Math.floor(x / SECTOR_SIZE)},${Math.floor(z / SECTOR_SIZE)}`;
      let sector = staticSectors.get(key);
      if (!sector) {
        sector = new THREE.Group();
        staticSectors.set(key, sector);
      }
      sector.add(obj);
    };

    // Highway M-4 Steel Guardrails (clean turnoff gaps for Gypsy House at x=15.6 and Carp Lake at x=64!)
    const railSteel = new THREE.MeshStandardMaterial({ color: 0x94a3b8, metalness: 0.78, roughness: 0.35 });
    const guardrailSegments: [number, number, number][] = [
      [-108, 69.5, 42],
      [-53.5, 69.5, 48],
      [-10.5, 69.5, 24],
      [8.5, 69.5, 7.6],
      [39.8, 69.5, 42.4],
      [96.5, 69.5, 57],
      [153, 69.5, 44],
      [-108, 58.5, 42],
      [-45, 58.5, 64],
      [22.5, 58.5, 51],
      [67, 58.5, 22],
      [137.5, 58.5, 78],
    ];
    const postPositions: [number, number][] = [];
    guardrailSegments.forEach(([gx, gz, gw]) => {
      const bar = new THREE.Mesh(new THREE.BoxGeometry(gw, 0.22, 0.12), railSteel);
      bar.position.set(gx, 0.65, gz);
      addToStaticSector(bar, gx, gz, true);
      for (let px = gx - gw / 2 + 2; px <= gx + gw / 2 - 2; px += 8) {
        postPositions.push([px, gz]);
      }
    });
    const postInst = new THREE.InstancedMesh(new THREE.BoxGeometry(0.12, 0.8, 0.12), railSteel, postPositions.length);
    postPositions.forEach(([px, pz], idx) => {
      _instDummy.position.set(px, 0.4, pz);
      _instDummy.rotation.set(0, 0, 0);
      _instDummy.scale.set(1, 1, 1);
      _instDummy.updateMatrix();
      postInst.setMatrixAt(idx, _instDummy.matrix);
    });
    postInst.instanceMatrix.needsUpdate = true;
    freezeStaticObj(postInst);
    scene.add(postInst);

    const highwayGantry = createHighwaySignGantry(textures);
    highwayGantry.position.set(-7, 0, 58);
    scene.add(highwayGantry);
    mergeStaticGroup(highwayGantry);
    registerCull(highwayGantry, -7, 58, 12);

    // East M-4 Highway Extension Decor Props (Billboard, Km Posts, Tire Stacks, Barrier Cones)
    const hwyBillboard = createHighwayDecorProp('billboard', textures);
    hwyBillboard.position.set(126, 0, 56.6);
    hwyBillboard.rotation.y = -0.35;
    addToStaticSector(hwyBillboard, 126, 56.6, true);

    [
      [70, 57.6],
      [96, 57.6],
      [122, 57.6],
      [150, 57.6],
      [88, 70.3],
      [134, 70.3],
    ].forEach(([kx, kz]) => {
      const km = createHighwayDecorProp('km_post', textures);
      km.position.set(kx, 0, kz);
      addToStaticSector(km, kx, kz, true);
    });
    [
      [109.5, 56.4],
      [132, 57.2],
    ].forEach(([tx, tz]) => {
      const ts = createHighwayDecorProp('tire_stack', textures);
      ts.position.set(tx, 0, tz);
      addToStaticSector(ts, tx, tz, true);
    });
    [
      [99.5, 58.6],
      [101.2, 58.6],
      [111.5, 58.2],
      [139, 58.4],
    ].forEach(([cx, cz]) => {
      const cone = createHighwayDecorProp('cone_barrier', textures);
      cone.position.set(cx, 0, cz);
      addToStaticSector(cone, cx, cz, true);
    });

    // Plowed Agricultural Field (Поле) — furrows batched into 1 InstancedMesh
    const fieldMat = new THREE.MeshStandardMaterial({
      color: 0x5c4726,
      roughness: 0.96,
    });
    const fieldPatch = new THREE.Mesh(new THREE.PlaneGeometry(32, 26), fieldMat);
    fieldPatch.rotation.x = -Math.PI / 2;
    fieldPatch.position.set(31, 0.012, 34);
    fieldPatch.receiveShadow = true;
    const furrowMat = new THREE.MeshStandardMaterial({ color: 0x3b2c16, roughness: 0.98 });
    const furrowZs: number[] = [];
    for (let fz = 22.5; fz <= 44.5; fz += 2.4) furrowZs.push(fz);
    const furrowInst = new THREE.InstancedMesh(new THREE.BoxGeometry(29.5, 0.04, 0.45), furrowMat, furrowZs.length);
    furrowInst.receiveShadow = true;
    furrowZs.forEach((fz, idx) => {
      _instDummy.position.set(31, 0.02, fz);
      _instDummy.rotation.set(0, 0, 0);
      _instDummy.scale.set(1, 1, 1);
      _instDummy.updateMatrix();
      furrowInst.setMatrixAt(idx, _instDummy.matrix);
    });
    furrowInst.instanceMatrix.needsUpdate = true;
    freezeStaticObj(furrowInst);
    scene.add(furrowInst);
    scene.add(fieldPatch);

    // Upgraded Glossy Mud Puddles positioned neatly along muddy road shoulders (no road center overlap)
    const puddleRigs = [
      [6.5, 8.2, 2.0],
      [-13.0, 10.6, 2.2],
      [14.5, 23.0, 2.0],
      [20.0, 8.2, 2.3],
      [-48.5, 8.2, 2.1],
      [42.0, 8.8, 2.2],
      [58.0, 74.5, 2.0],
      [-28.0, 23.5, 2.0],
    ].map(([px, pz, r], idx) => {
      const pr = createPuddleMesh(textures, r, idx + 1.3);
      pr.group.position.set(px, 0.024, pz);
      scene.add(pr.group);
      return { ...pr, x: px, z: pz, splashBoost: 0 };
    });

    // Landmarks & Walkable Buildings (static geometry merged per building, excluding doors/roofs/beacons/mutable materials)
    const selpo = createSelpoStore(textures);
    selpo.group.position.set(0, 0, -10);
    scene.add(selpo.group);
    mergeStaticGroup(selpo.roofGroup);
    mergeStaticGroup(selpo.group, {
      excludeObjects: new Set([selpo.roofGroup, selpo.doorPivot, selpo.signMesh]),
      excludeMaterials: new Set([selpo.signMesh.material as THREE.Material]),
    });

    // Wooden Bench outside Selpo Store for Babka Zinaida
    const selpoBench = createSelpoBench(textures);
    selpoBench.position.set(-3.2, 0, -4.6);
    scene.add(selpoBench);
    mergeStaticGroup(selpoBench);

    // Moved ATM («Села-дала Банк») clear of Selpo walls/porch
    const atmTerminal = createAtmTerminal(textures);
    atmTerminal.position.set(-6.2, 0, -4.4);
    scene.add(atmTerminal);
    mergeStaticGroup(atmTerminal);

    // Distant Village Hospital (ФАП «Сельпо-Мед») far on the West Road
    const hospital = createVillageHospital(textures);
    hospital.group.position.set(-74, 0, 10);
    hospital.group.rotation.y = Math.PI / 2;
    scene.add(hospital.group);
    mergeStaticGroup(hospital.roofGroup);
    mergeStaticGroup(hospital.group, {
      excludeObjects: new Set([hospital.roofGroup, hospital.doorPivot]),
    });

    // Protagonist's Walkable Home + Arched Polycarbonate Greenhouse (Теплица для конопли)
    const playerHome = createPlayerHome(textures);
    playerHome.group.position.set(-14, 0, -28);
    scene.add(playerHome.group);
    mergeStaticGroup(playerHome.roofGroup);
    mergeStaticGroup(playerHome.group, {
      excludeObjects: new Set([playerHome.roofGroup, playerHome.doorPivot]),
    });

    const greenhouse = createGreenhousePlot(textures);
    greenhouse.group.position.set(-22.5, 0, -28);
    scene.add(greenhouse.group);
    mergeStaticGroup(greenhouse.roofGroup, {
      excludeObjects: new Set([greenhouse.ventPivot]),
      excludeMaterials: new Set([greenhouse.polyMat]),
    });
    {
      const ghExcludeObjs = new Set<THREE.Object3D>([
        greenhouse.roofGroup,
        greenhouse.doorPivot,
        greenhouse.waterSprayGroup,
      ]);
      greenhouse.plants.forEach((p) => {
        ghExcludeObjs.add(p.sprout);
        ghExcludeObjs.add(p.growing);
        ghExcludeObjs.add(p.mature);
      });
      const ghExcludeMats = new Set<THREE.Material>([
        greenhouse.polyMat,
        greenhouse.growLampMat,
        ...greenhouse.soilMats,
      ]);
      mergeStaticGroup(greenhouse.group, {
        excludeObjects: ghExcludeObjs,
        excludeMaterials: ghExcludeMats,
      });
    }

    // Extended Long Railway + Wagon Depot far behind Selpo Village
    const longRailway = createLongRailway(textures, 125);
    longRailway.position.set(0, 0.01, -52.8);
    scene.add(longRailway);
    mergeStaticGroup(longRailway);

    const wagonDepot = createWagonDepot(textures);
    wagonDepot.position.set(2, 0, -63.0);
    scene.add(wagonDepot);
    mergeStaticGroup(wagonDepot);

    // 5 Traditional Villager Cottages + 2 Carp Lake Cottages + 3 New Cottages along East/North Streets
    const cottageConfigs: { pos: [number, number, number]; rotY: number; roofColor: number }[] = [
      { pos: [14, 0, -26], rotY: 0, roofColor: 0x5b342e },
      { pos: [-42, 0, -20], rotY: 0, roofColor: 0x2f4f4f },
      { pos: [44, 0, 24], rotY: Math.PI, roofColor: 0x7c2d12 },
      { pos: [44, 0, -10], rotY: 0, roofColor: 0x3b4d2b },
      { pos: [-56, 0, 24], rotY: Math.PI, roofColor: 0x6b4423 },
      { pos: [40.5, 0, 91.5], rotY: Math.PI / 2, roofColor: 0x1e3a5f },
      { pos: [87.5, 0, 91.5], rotY: -Math.PI / 2, roofColor: 0x78350f },
      { pos: [34, 0, -18], rotY: -Math.PI / 2, roofColor: 0x166534 },
      { pos: [50, 0, -45.5], rotY: 0, roofColor: 0x9a3412 },
      { pos: [74, 0, 9.5], rotY: 0, roofColor: 0x4c1d95 },
    ];
    const cottageHouses = cottageConfigs.map((cfg) => {
      const h = createVillageHouse(textures, cfg.roofColor);
      h.group.position.set(...cfg.pos);
      h.group.rotation.y = cfg.rotY;
      scene.add(h.group);
      mergeStaticGroup(h.group, { excludeMaterials: new Set([h.winMat]) });
      return h;
    });
    const blacksmithProps = createBlacksmithAnvilProps();
    blacksmithProps.position.set(38.4, 0, 23.2);
    scene.add(blacksmithProps);
    mergeStaticGroup(blacksmithProps);

    // Carp Lake («Озеро Карповое») across M-4 Highway + Gypsy House («Дом цыган»)
    const lakeZone = createLakeZone(textures);
    lakeZone.group.position.set(64, 0, 96);
    scene.add(lakeZone.group);
    mergeStaticGroup(lakeZone.group, {
      excludeObjects: new Set([lakeZone.boatGroup]),
      excludeMaterials: new Set([lakeZone.waterMat]),
    });

    const gypsyHouse = createGypsyHouse(textures);
    gypsyHouse.group.position.set(15.6, 0, 86);
    gypsyHouse.group.rotation.y = Math.PI;
    scene.add(gypsyHouse.group);
    mergeStaticGroup(gypsyHouse.roofGroup);
    mergeStaticGroup(gypsyHouse.group, {
      excludeObjects: new Set([gypsyHouse.roofGroup, gypsyHouse.doorPivot]),
    });

    // Abandoned School («Заброшенная школа») + Abandoned Junkie House + Extra Dump Yard
    const abandonedSchool = createAbandonedSchool(textures);
    abandonedSchool.group.position.set(68, 0, 42);
    scene.add(abandonedSchool.group);
    mergeStaticGroup(abandonedSchool.roofGroup);
    mergeStaticGroup(abandonedSchool.group, {
      excludeObjects: new Set([abandonedSchool.roofGroup, abandonedSchool.doorPivot]),
    });

    const junkieHouse = createAbandonedJunkieHouse(textures);
    junkieHouse.group.position.set(-54, 0, 47);
    junkieHouse.group.rotation.y = Math.PI;
    scene.add(junkieHouse.group);
    mergeStaticGroup(junkieHouse.roofGroup);
    mergeStaticGroup(junkieHouse.group, {
      excludeObjects: new Set([junkieHouse.roofGroup, junkieHouse.doorPivot]),
    });

    const extraDumpYard = createExtraDumpYard(textures);
    extraDumpYard.position.set(-21, 0, 48);
    extraDumpYard.rotation.y = Math.PI / 2;
    scene.add(extraDumpYard);
    mergeStaticGroup(extraDumpYard);

    // Sergey Skyline's Enterable Trashed House (-68, 0, 47) facing North toward roadOutskirtWest + 4 Outskirt Row Garages (-42, 0, 84)
    const sergeyHouse = createSergeySkylineHouse(textures);
    sergeyHouse.group.position.set(-68, 0, 47);
    sergeyHouse.group.rotation.y = Math.PI;
    scene.add(sergeyHouse.group);
    mergeStaticGroup(sergeyHouse.roofGroup);
    mergeStaticGroup(sergeyHouse.group, {
      excludeObjects: new Set([sergeyHouse.roofGroup, sergeyHouse.doorPivot]),
    });

    const sergeyNpcRig = createSergeySkylineNpc();
    sergeyNpcRig.group.position.copy(gameStateRef.current.sergeyNpc.pos);
    sergeyNpcRig.group.rotation.y = 0;
    scene.add(sergeyNpcRig.group);

    const outskirtGarages = createOutskirtRowGarages(textures);
    outskirtGarages.group.position.set(-42, 0, 84);
    outskirtGarages.group.rotation.y = Math.PI / 2;
    scene.add(outskirtGarages.group);
    mergeStaticGroup(outskirtGarages.group, {
      excludeObjects: new Set([outskirtGarages.doorPivot1, outskirtGarages.doorPivot2]),
    });

    // Uncle Vasya's Separate Car Repair Garage (40, 0, -45.5)
    const vasyaGarage = createVasyaRepairGarage(textures);
    vasyaGarage.group.position.set(40, 0, -45.5);
    scene.add(vasyaGarage.group);
    const vasyaMechRig = vasyaGarage.npcRig;
    vasyaMechRig.group.position.copy(gameStateRef.current.namedNpcs.vasyaMech.pos);
    scene.add(vasyaMechRig.group);
    mergeStaticGroup(vasyaGarage.group, { excludeObjects: new Set([vasyaMechRig.group]) });

    // Scarce-Fuel Gas Station («АЗС Нефть-Сельпо») + Cashier + Underground Garage + Car Wash + Banshi
    const azsStation = createAzsGasStation(textures);
    azsStation.group.position.set(84, 0, 53.5);
    scene.add(azsStation.group);
    mergeStaticGroup(azsStation.group, { excludeObjects: new Set([azsStation.cashierRig.group]) });

    const undergroundGarage = createUndergroundGarage(textures);
    undergroundGarage.group.position.set(24, 0, -45.5);
    scene.add(undergroundGarage.group);
    mergeStaticGroup(undergroundGarage.group, { excludeObjects: new Set([undergroundGarage.dealerRig.group]) });

    const carWashStation = createCarWashStation(textures);
    carWashStation.group.position.set(93.5, 0, 52.5);
    scene.add(carWashStation.group);
    mergeStaticGroup(carWashStation.group, { excludeObjects: new Set(carWashStation.brushes) });

    const banshiRig = createBanshiFursuitNpc();
    banshiRig.group.position.copy(gameStateRef.current.namedNpcs.banshi.pos);
    banshiRig.group.rotation.y = -0.25;
    scene.add(banshiRig.group);

    // Village Concert Arena + Noggano Stage (96, 0, 22)
    const villageArena = createVillageArenaNoggano(textures);
    villageArena.group.position.set(96, 0, 22);
    scene.add(villageArena.group);
    mergeStaticGroup(villageArena.group, { excludeObjects: new Set([villageArena.nogganoRig.group]) });

    // Street Snack Kiosk «Газява и Хрумки» (20.5, 0, 12.6)
    const snackKiosk = createSnackKiosk(textures);
    snackKiosk.position.set(20.5, 0, 12.6);
    scene.add(snackKiosk);
    mergeStaticGroup(snackKiosk);

    // Small Walkable Town Bank («Села-дала Банк») with Cash Register & Pension Grandmas (-31, 0, -5.2)
    const villageBank = createVillageBank(textures);
    villageBank.group.position.set(-31, 0, -5.2);
    scene.add(villageBank.group);
    mergeStaticGroup(villageBank.roofGroup);
    mergeStaticGroup(villageBank.group, {
      excludeObjects: new Set([villageBank.roofGroup, villageBank.doorPivot]),
    });

    // Two Far-South Outskirt Abandoned Houses across M-4 Highway (Hostile Zeks & Gypsies)
    const outskirtHouse1 = createOutskirtDerelictHouse(textures, 0x3b2f26);
    outskirtHouse1.position.set(-34, 0, 108);
    outskirtHouse1.rotation.y = Math.PI;
    scene.add(outskirtHouse1);
    mergeStaticGroup(outskirtHouse1);

    const outskirtHouse2 = createOutskirtDerelictHouse(textures, 0x452222);
    outskirtHouse2.position.set(-12, 0, 114);
    outskirtHouse2.rotation.y = Math.PI;
    scene.add(outskirtHouse2);
    mergeStaticGroup(outskirtHouse2);

    // Junkyard Garage with Homeless Residents (replaced Metro Pizdovka!)
    const bomzhGarage = createBomzhGarage(textures);
    bomzhGarage.position.set(-32, 0, 32);
    scene.add(bomzhGarage);
    mergeStaticGroup(bomzhGarage);

    const garages = createGaragesWithPetya(textures);
    garages.group.position.set(68, 0, -28);
    scene.add(garages.group);
    mergeStaticGroup(garages.group, { excludeObjects: new Set([garages.doorPivotL, garages.doorPivotR]) });

    // Distant Auto Salon Danil Basaev
    const autoSalon = createAutoSalonDanil(textures);
    autoSalon.position.set(76, 0, -48);
    scene.add(autoSalon);
    mergeStaticGroup(autoSalon);

    const solaris = createBatteredHyundaiSolaris();
    solaris.group.position.copy(gameStateRef.current.solarisPos);
    solaris.group.rotation.y = gameStateRef.current.solarisYaw;
    scene.add(solaris.group);

    const fence = createFenceWithNotes(textures);
    fence.position.set(34, 0, -32);
    scene.add(fence);
    mergeStaticGroup(fence);

    // Police Station with Walkable Interior & SIZO Holding Cell (-21, 0, 9.8)
    const policeStation = createPoliceStationWithSizo(textures);
    policeStation.group.position.set(-21, 0, 9.8);
    scene.add(policeStation.group);
    mergeStaticGroup(policeStation.roofGroup, {
      excludeObjects: new Set([
        policeStation.beaconRed,
        policeStation.beaconBlue,
        policeStation.beaconRedLight,
        policeStation.beaconBlueLight,
      ]),
    });
    mergeStaticGroup(policeStation.group, {
      excludeObjects: new Set([policeStation.roofGroup, policeStation.doorPivot, policeStation.cellDoorPivot]),
    });

    const sizoDetaineeRigs = [createSizoDetaineeNpc(0), createSizoDetaineeNpc(1)];
    sizoDetaineeRigs[0].group.position.set(-19.5, 0.18, 8.0);
    sizoDetaineeRigs[0].group.rotation.y = 0.25;
    sizoDetaineeRigs[1].group.position.set(-18.2, 0.18, 10.8);
    sizoDetaineeRigs[1].group.rotation.y = -0.45;
    sizoDetaineeRigs.forEach((r) => scene.add(r.group));

    // Bus Stop moved to right (East) side facing South cleanly onto road2
    const busStop = createBusStop(textures);
    busStop.position.set(34, 0, 13.3);
    busStop.rotation.y = 0;
    scene.add(busStop);
    mergeStaticGroup(busStop);

    // Bogdan Bus driving loop across village road2 + M-4 highway
    const bogdanBus = createBogdanBus(textures);
    bogdanBus.group.position.copy(gameStateRef.current.busPos);
    bogdanBus.group.rotation.y = gameStateRef.current.busYaw;
    scene.add(bogdanBus.group);

    // Abandoned Truck + Highway Girl on the East end of M-4 Highway
    const abandonedTruck = createAbandonedTruck(textures);
    abandonedTruck.position.set(104, 0, 55.6);
    abandonedTruck.rotation.y = -0.35;
    scene.add(abandonedTruck);
    mergeStaticGroup(abandonedTruck);

    const highwayGirlRig = createHighwayGirlNpc();
    highwayGirlRig.group.position.set(100.5, 0, 57.2);
    highwayGirlRig.group.rotation.y = 0.2;
    scene.add(highwayGirlRig.group);

    // Distant Police Hideout Shed deep in North-West woods (openable gates + interior)
    const hideoutShed = createHideoutShed(textures);
    hideoutShed.group.position.set(-68, 0, -46);
    hideoutShed.group.rotation.y = Math.PI / 2;
    scene.add(hideoutShed.group);
    mergeStaticGroup(hideoutShed.roofGroup);
    mergeStaticGroup(hideoutShed.group, {
      excludeObjects: new Set([hideoutShed.roofGroup, hideoutShed.gatePivotL, hideoutShed.gatePivotR]),
    });

    // Tractor parked clearly inside the plowed agricultural field (24.5, 0, 31.5) — 4 independent wheel states
    const tractor00 = createTractorWithCart(textures, false, false);
    const tractor10 = createTractorWithCart(textures, true, false);
    const tractor01 = createTractorWithCart(textures, false, true);
    const tractor11 = createTractorWithCart(textures, true, true);
    const tractorVariants = [tractor00, tractor10, tractor01, tractor11];
    tractorVariants.forEach((tv) => {
      tv.position.set(24.5, 0, 31.5);
      tv.rotation.y = Math.PI * 0.5;
      tv.visible = false;
      scene.add(tv);
    });
    tractor00.visible = true;

    // Glossy Black Lada 2107 («ВАЗ-2107») parked beside Protagonist's Home!
    const lada2107 = createLada2107Black();
    lada2107.group.position.copy(gameStateRef.current.lada2107Pos);
    lada2107.group.rotation.y = gameStateRef.current.lada2107Yaw;
    scene.add(lada2107.group);

    // Upgraded Detailed Aist Bike parked beside Хата тёти Вали
    const aistBike = createOneWheelAist();
    aistBike.group.position.set(-37.8, 0, -18.8);
    aistBike.group.rotation.y = 0.55;
    scene.add(aistBike.group);

    // Lada Niva 4x4 (AI driver patrolling village <-> Carp Lake, drivable with [E])
    const ladaNiva = createLadaNiva4x4();
    ladaNiva.group.position.copy(gameStateRef.current.nivaPos);
    ladaNiva.group.rotation.y = gameStateRef.current.nivaYaw;
    scene.add(ladaNiva.group);

    // Golden BMW M5 E60 parked by Noggano Concert Stage (86.5, 0, 27.5)
    const goldBmw = createGoldBmwM5E60();
    goldBmw.group.position.copy(gameStateRef.current.bmwPos);
    goldBmw.group.rotation.y = gameStateRef.current.bmwYaw;
    scene.add(goldBmw.group);

    // Patrolling Village Ambulance («Скорая помощь 103»)
    const ambulanceModel = createAmbulanceModel(textures);
    ambulanceModel.group.position.copy(gameStateRef.current.ambulance.pos);
    ambulanceModel.group.rotation.y = gameStateRef.current.ambulance.yaw;
    scene.add(ambulanceModel.group);

    // 5★ Shahed Drone (hidden until 5 wanted stars!)
    const shahedDrone = createShahedDrone();
    shahedDrone.group.visible = false;
    scene.add(shahedDrone.group);

    // Lada Granta parked beside Cottage 1 (locked — must lockpick!)
    const ladaGranta = createLadaGrantaNoMirrors();
    ladaGranta.group.position.copy(gameStateRef.current.ladaPos);
    ladaGranta.group.rotation.y = gameStateRef.current.ladaYaw;
    scene.add(ladaGranta.group);

    // Detailed Ribbed Steel Dumpster with Wheels, Lids & Trash Bags near road
    const dumpster = createDetailedDumpster(textures);
    dumpster.position.set(6.2, 0, -3.2);
    scene.add(dumpster);
    mergeStaticGroup(dumpster);

    // Village Street Trash Clusters (near Dumpster, Junkyard Garage, Bus Stop, Wagon Depot, Alleyways)
    const trashCoords: [number, number][] = [
      [7.7, -3.1],
      [-36.8, 34.4],
      [36.8, 12.6],
      [-4.8, -53.2],
      [-5.8, -12.6],
      [61.2, -29.6],
      [-18.8, 13.0],
    ];
    trashCoords.forEach(([tx, tz], ti) => {
      const tr = createVillageTrashCluster(ti);
      tr.position.set(tx, 0, tz);
      tr.rotation.y = ti * 0.9;
      addToStaticSector(tr, tx, tz, true);
    });

    // Village Street Decor (Mailboxes, Relocated Bug-free Tire Planters, Milk Cans near cottages & porch)
    const streetDecorSpecs: { kind: 'mailbox' | 'tire_planter' | 'milk_cans'; x: number; z: number; rotY?: number }[] = [
      { kind: 'mailbox', x: -10.8, z: -24.2, rotY: 0 },
      { kind: 'tire_planter', x: -17.4, z: -23.0 },
      { kind: 'milk_cans', x: 11.2, z: -23.0 },
      { kind: 'mailbox', x: 17.2, z: -22.2, rotY: 0 },
      { kind: 'tire_planter', x: -45.5, z: -18.2 },
      { kind: 'milk_cans', x: 46.8, z: 20.6 },
      { kind: 'tire_planter', x: -7.6, z: -5.8 },
      { kind: 'mailbox', x: 30.8, z: -15.4, rotY: -Math.PI / 2 },
      { kind: 'milk_cans', x: 52.8, z: -42.4 },
      { kind: 'tire_planter', x: 71.0, z: 12.6 },
    ];
    streetDecorSpecs.forEach((sd) => {
      const prop = createVillageStreetDecor(sd.kind);
      prop.position.set(sd.x, 0, sd.z);
      if (sd.rotY !== undefined) prop.rotation.y = sd.rotY;
      addToStaticSector(prop, sd.x, sd.z, true);
    });

    // Forest Crocodile Den MUCH FARTHER from the village deep in SW forest (-92, 82)
    const forestDen = createForestCrocodileDen(textures);
    forestDen.position.set(-92, 0, 82);
    scene.add(forestDen);
    mergeStaticGroup(forestDen);
    registerCull(forestDen, -92, 82, 16);

    const lampCoords: [number, number][] = [
      [-9, -1],
      [9, -1],
      [-9, 14],
      [-28, 5],
      [-12, -23],
      [-48, 5],
      [-64, 5],
      [24, 5],
      [44, 14],
      [-9, 42],
      [48, -35],
      [30, -18],
      [74, 14],
      [92, -35.2],
      [108, -35.2],
      [125.5, 100.8],
      [145, 100.8],
      [166, 100.8],
      [187, 100.8],
      [122, 85],
    ];
    const lampBulbMats = new Set<THREE.Material>();
    const streetLamps = lampCoords.map(([lx, lz]) => {
      const lamp = createStreetLamp();
      lamp.group.position.set(lx, 0, lz);
      lampBulbMats.add(lamp.bulbMat);
      addToStaticSector(lamp.group, lx, lz, true);
      const pt = new THREE.PointLight(0xffcb77, 0, 18, 1.5);
      pt.position.set(lx + 1.0, 5.2, lz);
      scene.add(pt);
      return { bulbMat: lamp.bulbMat, pt };
    });

    // Village Wooden Utility Poles + Overhead Wires (including line to Outskirts Hydro-Transformer & Proletarka)
    const poleCoords: [number, number][] = [
      [-60, 5.4], [-38, 5.4], [-11, 5.4], [11, 5.4], [32, 5.4],
      [-17.2, -11], [-17.2, -22],
      [-11, 20.4], [-29, 20.4], [-11, 38], [-11, 54],
      [32, -16], [32, -35.2], [56, -35.2], [78, -35.2], [94, -35.2], [109.5, -35.2],
      [128, 100.8], [152, 100.8], [174, 100.8], [192, 100.8],
    ];
    poleCoords.forEach(([px, pz]) => {
      const pole = createUtilityPole();
      pole.position.set(px, 0, pz);
      addToStaticSector(pole, px, pz, true);
    });
    const wireSpans: [number, number][] = [
      [0, 1], [1, 2], [2, 3], [3, 4],
      [2, 5], [5, 6],
      [2, 7], [7, 8], [7, 9], [9, 10],
      [4, 11], [11, 12], [12, 13], [13, 14], [14, 15], [15, 16],
      [17, 18], [18, 19], [19, 20],
    ];
    wireSpans.forEach(([a, b]) => {
      const [ax, az] = poleCoords[a];
      const [bx, bz] = poleCoords[b];
      const w1 = createPowerWire(new THREE.Vector3(ax - 0.55, 6.1, az), new THREE.Vector3(bx - 0.55, 6.1, bz));
      const w2 = createPowerWire(new THREE.Vector3(ax + 0.55, 6.1, az), new THREE.Vector3(bx + 0.55, 6.1, bz));
      const mx = (ax + bx) * 0.5;
      const mz = (az + bz) * 0.5;
      addToStaticSector(w1, mx, mz, true);
      addToStaticSector(w2, mx, mz, true);
    });
    // High-Voltage Feed Drops from final pole [109.5, 6.1, -35.2] directly onto Hydro-Transformer HV gantry (109.5, 6.1, -45.1)
    [-0.55, 0.55].forEach((ox) => {
      const feeder = createPowerWire(
        new THREE.Vector3(109.5 + ox, 6.1, -35.2),
        new THREE.Vector3(109.5 + ox, 6.1, -45.1)
      );
      addToStaticSector(feeder, 109.5 + ox, -40.15, true);
    });

    const rawBirchCoords: [number, number, number][] = [
      [-18, -12, 1.05], [-26, -10, 0.9], [-29, 10, 1.15], [-27, 23, 1.0],
      [-12, 28, 1.1], [4, 29, 0.95], [12.5, 36, 1.2],
      [48, 8, 1.1], [50.5, -13.5, 0.95], [35, -24, 1.15], [8, -32, 1.0],
      [-21, -17, 1.12], [-56, -2.5, 1.05], [-49.2, 22.8, 1.05], [-36, -12, 1.05],
      [49.5, -12, 1.1], [58, -6, 1.0], [-46, 11.5, 1.08], [-44, 26, 0.92],
      [46, -28, 1.1], [51, -33, 1.0], [-46.5, -33, 1.15], [-47.5, -37, 0.95],
      [20, -47, 1.05], [-16, -47, 1.0], [-62, 33, 1.1], [-64, 48, 1.05],
      [-48, 52, 1.0], [-62, -40, 1.15], [-74, -42, 1.05], [-66, -53, 1.1],
      [68, -42, 1.0], [84, -45, 1.1], [72, -58, 1.05], [-86, 22, 1.1],
      [-80, -4, 1.0], [64, 34, 1.15], [24, 52, 1.0], [-28, 52, 1.05],
      // Deep SW forest around moved Priton (-92, 82)
      [-76, 74, 1.15], [-102, 76, 1.2], [-104, 90, 1.1], [-80, 96, 1.15], [-96, 100, 1.05], [-70, 86, 1.0],
      // Sparse roadside birch trees along East & North streets + Proletarka outskirts
      [30, -33, 1.05], [64, -35, 1.1], [66, 7, 1.0], [78, 22, 1.05], [-18, 43, 1.0], [-28, 6, 1.05],
      [112, 82, 1.1], [134, 84, 1.05], [154, 88, 1.15], [182, 88, 1.08], [166, 118, 1.1], [198, 112, 1.05],
    ];

    // Dense Carp Lake Perimeter Birch & Pine Forest (around 64, 96, avoiding water, roads, pier & cottages)
    const lakeBirches: [number, number, number][] = [];
    const lakePines: [number, number, number][] = [];
    const lakeBushes: [number, number, number][] = [];
    for (let lx = 28; lx <= 102; lx += 7.4) {
      for (let lz = 74; lz <= 122; lz += 7.6) {
        const jx = lx + Math.sin(lx * 0.7 + lz * 0.3) * 2.1;
        const jz = lz + Math.cos(lz * 0.6 - lx * 0.4) * 2.1;
        const inLake = ((jx - 64) / 24.5) ** 2 + ((jz - 96) / 16.5) ** 2 < 1.0;
        const onRoad =
          (Math.abs(jx - 64) < 4.5 && jz < 86) ||
          (jz >= 72.5 && jz <= 79.5 && jx >= 37 && jx <= 91) ||
          (Math.abs(jx - 40.5) < 4 && jz < 88) ||
          (Math.abs(jx - 87.5) < 4 && jz < 88);
        const nearCottage =
          Math.hypot(jx - 40.5, jz - 91.5) < 6.4 || Math.hypot(jx - 87.5, jz - 91.5) < 6.4;
        if (inLake || onRoad || nearCottage) continue;
        const hash = Math.abs(Math.sin(jx * 12.9898 + jz * 78.233));
        const sc = 0.94 + (hash % 0.28);
        if (hash < 0.46) lakeBirches.push([jx, jz, sc]);
        else if (hash < 0.78) lakePines.push([jx, jz, sc]);
        else lakeBushes.push([jx, jz, sc * 1.05]);
      }
    }
    rawBirchCoords.push(...lakeBirches);
    const birchCoords = rawBirchCoords.filter(([bx, bz]) => isClearOfAllRoads(bx, bz));

    birchCoords.forEach(([bx, bz, s]) => {
      const birch = createBirchTree(textures, s);
      birch.position.set(bx, 0, bz);
      addToStaticSector(birch, bx, bz, false);
    });

    // Dense NW/W Pine Forest Biome (around moved Fox at -94, -28) + Carp Lake Pines
    const rawPineCoords: [number, number, number][] = [
      [-80, -34, 1.05], [-84, -24, 1.15], [-86, -42, 0.95], [-89, -15, 1.1],
      [-91, -35, 1.2], [-96, -21, 1.0], [-98, -32, 1.15], [-92, -46, 1.05],
      [-103, -27, 1.25], [-105, -18, 1.0], [-108, -38, 1.15], [-100, -44, 1.1],
      [-112, -26, 1.2], [-114, -48, 1.05], [-82, -12, 0.95], [-95, -9, 1.1],
      [-104, -8, 1.0], [-110, -14, 1.15], [-88, -53, 1.1], [-97, -54, 1.2],
      [-106, -52, 1.05], [-116, -34, 1.15], [-79, -49, 0.95], [-85, -7, 1.0],
      [-92, -23, 0.9], [-99, -39, 1.05],
      ...lakePines,
    ];
    const pineCoords = rawPineCoords.filter(([px, pz]) => isClearOfAllRoads(px, pz));
    pineCoords.forEach(([px, pz, s]) => {
      const pine = createPineTree(s);
      pine.position.set(px, 0, pz);
      addToStaticSector(pine, px, pz, false);
    });

    const bushCoords: [number, number, number][] = [
      [-21, -14.5, 0.95], [-18.5, -16, 0.9], [8.2, -10.5, 1.0],
      [-35, 12, 1.0], [-48, 31, 1.05], [-85, 87, 1.1],
      [-98, 86, 0.95], [10.2, -27.2, 0.85], [37.5, -30.5, 0.9],
      [68.0, -32.8, 0.9], [34.0, 11.2, 0.9], [-11.8, 55.5, 0.95],
      [39, -15, 1.05], [-64, -48, 1.0],
      // Bushes hiding knuckles, dildo, 4 tractor wheels & 4 trailer wheels
      [9.5, -18.5, 1.15], [33.5, -23.0, 1.15],
      [55.5, -9.5, 1.25], [-52.0, 26.0, 1.25], [45.0, -29.0, 1.25], [-48.0, -33.0, 1.25],
      [77.5, 99.0, 1.25], [-41.0, 31.0, 1.2], [-23.0, -19.5, 1.15], [84.0, -33.5, 1.2],
      ...lakeBushes,
    ];
    bushCoords.forEach(([bx, bz, s]) => {
      const bush = createForestBush(s);
      bush.position.set(bx, 0, bz);
      addToStaticSector(bush, bx, bz, true);
    });

    const clutterCoords: [number, number][] = [
      [-5.6, -13.8], [-3.8, -54.5], [-36.9, 27.6], [68.5, -45.5],
    ];
    clutterCoords.forEach(([cx, cz]) => {
      const c = createBarrelAndCrates(textures);
      c.position.set(cx, 0, cz);
      addToStaticSector(c, cx, cz, true);
    });

    // Finalize & merge every spatial scenery sector into minimal draw-call meshes
    const _sectorBox = new THREE.Box3();
    staticSectors.forEach((sectorGroup) => {
      scene.add(sectorGroup);
      mergeStaticGroup(sectorGroup, { excludeMaterials: lampBulbMats });
      _sectorBox.setFromObject(sectorGroup);
      const sphere = new THREE.Sphere();
      _sectorBox.getBoundingSphere(sphere);
      cullEntries.push({
        obj: sectorGroup,
        x: sphere.center.x,
        z: sphere.center.z,
        padSq: Math.max(12, sphere.radius),
        sphere,
      });
    });

    // Register static landmarks & outskirt buildings for active frustum + distance culling
    const registerBuildingCull = (obj: THREE.Object3D, minRadius = 10) => {
      const box = new THREE.Box3().setFromObject(obj);
      const sphere = new THREE.Sphere();
      box.getBoundingSphere(sphere);
      cullEntries.push({
        obj,
        x: sphere.center.x,
        z: sphere.center.z,
        padSq: Math.max(minRadius, sphere.radius),
        sphere,
      });
    };
    // Outskirts Utility Zone (за городом): Hydro-Transformer & Walk-In Electrician Booth + Vodokanal + Outer Burst Water Pipe + Pisklya's House
    const hydroTransformer = createHydroTransformer(textures);
    hydroTransformer.position.set(109.5, 0, -45.5);
    scene.add(hydroTransformer);
    mergeStaticGroup(hydroTransformer);

    const electricianBooth = createElectricianBooth(textures);
    electricianBooth.group.position.set(101.5, 0, -44.8);
    scene.add(electricianBooth.group);
    mergeStaticGroup(electricianBooth.roofGroup);
    mergeStaticGroup(electricianBooth.group, {
      excludeObjects: new Set([electricianBooth.roofGroup, electricianBooth.doorPivot]),
    });

    const vodokanalBooth = createVodokanalBooth(textures);
    vodokanalBooth.position.set(61.0, 0, 29.5);
    vodokanalBooth.rotation.y = Math.PI;
    scene.add(vodokanalBooth);
    mergeStaticGroup(vodokanalBooth);

    const burstWaterPipe = createBurstWaterPipe(textures);
    burstWaterPipe.group.position.set(50.6, 0, 53.5);
    burstWaterPipe.group.rotation.y = Math.PI / 2;
    scene.add(burstWaterPipe.group);
    mergeStaticGroup(burstWaterPipe.group, {
      excludeObjects: new Set([...burstWaterPipe.waterJets, ...burstWaterPipe.steamPuffs]),
    });

    const pisklyaHouse = createPisklyaHouse(textures);
    pisklyaHouse.group.position.set(-56.0, 0, -6.5);
    scene.add(pisklyaHouse.group);
    mergeStaticGroup(pisklyaHouse.roofGroup);
    mergeStaticGroup(pisklyaHouse.group, {
      excludeObjects: new Set([pisklyaHouse.roofGroup, pisklyaHouse.doorPivot]),
    });

    // Across M-4 Highway: Village «Пролетарка» (Park Square, Uncle Vitya's Shawarma & House + Black Lanos, 2 Armenians, 2 Dirty Houses, VAZ-2109 & VAZ-2110 «4К», 2nd Drug Den, 2-hectare Field)
    const proletarkaSquare = createProletarkaSquare(textures);
    proletarkaSquare.position.set(116, 0, 91);
    scene.add(proletarkaSquare);
    mergeStaticGroup(proletarkaSquare);

    const shawarmaBooth = createShawarmaBooth(textures);
    shawarmaBooth.group.position.set(118, 0, 111.5);
    shawarmaBooth.group.rotation.y = Math.PI;
    scene.add(shawarmaBooth.group);
    mergeStaticGroup(shawarmaBooth.group, { excludeObjects: new Set([shawarmaBooth.spitMesh]) });

    const vityaHouse = createVillageHouse(textures, 0x3b82f6);
    vityaHouse.group.position.set(141, 0, 94);
    vityaHouse.group.rotation.y = 0;
    scene.add(vityaHouse.group);
    mergeStaticGroup(vityaHouse.group);

    const proletarkaDirtyHouse1 = createDirtyProletarkaHouse(textures, 0x4b5563);
    proletarkaDirtyHouse1.position.set(159, 0, 111.5);
    proletarkaDirtyHouse1.rotation.y = Math.PI;
    scene.add(proletarkaDirtyHouse1);
    mergeStaticGroup(proletarkaDirtyHouse1);

    const proletarkaDirtyHouse2 = createDirtyProletarkaHouse(textures, 0x7c2d12);
    proletarkaDirtyHouse2.position.set(176, 0, 111.5);
    proletarkaDirtyHouse2.rotation.y = Math.PI;
    scene.add(proletarkaDirtyHouse2);
    mergeStaticGroup(proletarkaDirtyHouse2);

    const proletarkaPriton = createProletarkaPriton(textures);
    proletarkaPriton.group.position.set(192.0, 0, 93.0);
    scene.add(proletarkaPriton.group);
    mergeStaticGroup(proletarkaPriton.roofGroup);
    mergeStaticGroup(proletarkaPriton.group, {
      excludeObjects: new Set([proletarkaPriton.roofGroup, proletarkaPriton.doorPivot]),
    });

    const proletarkaField = createProletarkaCropField(textures);
    proletarkaField.position.set(168, 0, 198);
    scene.add(proletarkaField);

    [
      selpo.group,
      playerHome.group,
      greenhouse.group,
      policeStation.group,
      villageBank.group,
      busStop,
      snackKiosk,
      bomzhGarage,
      fence,
      extraDumpYard,
      wagonDepot,
      hideoutShed.group,
      vasyaGarage.group,
      garages.group,
      autoSalon,
      villageArena.group,
      azsStation.group,
      undergroundGarage.group,
      carWashStation.group,
      abandonedTruck,
      abandonedSchool.group,
      lakeZone.group,
      gypsyHouse.group,
      junkieHouse.group,
      outskirtHouse1,
      outskirtHouse2,
      sergeyHouse.group,
      outskirtGarages.group,
      hospital.group,
      hydroTransformer,
      electricianBooth.group,
      vodokanalBooth,
      burstWaterPipe.group,
      pisklyaHouse.group,
      proletarkaSquare,
      shawarmaBooth.group,
      vityaHouse.group,
      proletarkaDirtyHouse1,
      proletarkaDirtyHouse2,
      proletarkaPriton.group,
      ...cottageHouses.map((c) => c.group),
    ].forEach((b) => registerBuildingCull(b, 12));
    registerBuildingCull(proletarkaField, 80);

    // Pickups: Tractor & Trailer Wheels, Bike Wheel, Weapons, Cash Bundles, Scavenge Piles, Hay & Stashes
    const wheelMeshes = gameStateRef.current.wheels.map((w) => {
      const mesh = w.kind === 'trailer' ? createTrailerWheel(textures) : createTractorWheel(textures, w.isRear);
      mesh.position.copy(w.pos);
      if (w.kind === 'trailer') {
        mesh.position.y = 0.02;
        mesh.rotation.x = 0.04;
      } else {
        mesh.rotation.x = 0.25;
      }
      mesh.rotation.y = (w.id * 0.87) % Math.PI;
      scene.add(mesh);
      return mesh;
    });

    const scavengePileMeshes = gameStateRef.current.scavengePiles.map((sp) => {
      const mesh = createScavengePileMesh(sp.kind);
      mesh.position.copy(sp.pos);
      mesh.rotation.y = (sp.id * 1.17) % (Math.PI * 2);
      scene.add(mesh);
      return mesh;
    });

    const bikeWheelPickupMesh = createBikeWheelPickup();
    bikeWheelPickupMesh.position.copy(gameStateRef.current.bikeWheelPos);
    bikeWheelPickupMesh.rotation.z = 0.4;
    scene.add(bikeWheelPickupMesh);

    const weaponPickupMeshes = gameStateRef.current.weaponPickups.map((wp) => {
      const m = createWeaponPickup(wp.id);
      m.position.copy(wp.pos);
      scene.add(m);
      return m;
    });

    const cashPickupMeshes = gameStateRef.current.cashDrops.map((cd) => {
      const m = createCashBundlePickup(textures);
      m.position.copy(cd.pos);
      m.visible = !cd.taken;
      scene.add(m);
      return m;
    });

    const stashMeshes = gameStateRef.current.stashSpots.map((sp) => {
      const m = createStashParcel();
      m.position.copy(sp.pos);
      m.visible = sp.planted;
      scene.add(m);
      return m;
    });

    const hayMat = new THREE.MeshStandardMaterial({ map: textures.hayStraw, roughness: 0.95 });
    const hayMeshes = gameStateRef.current.hayBales.map((b) => {
      const mesh = new THREE.Mesh(new THREE.CylinderGeometry(0.9, 0.9, 1.3, 14), hayMat);
      mesh.rotation.z = Math.PI / 2;
      mesh.position.set(b.pos.x, 0.9, b.pos.z);
      mesh.castShadow = true;
      scene.add(mesh);
      return mesh;
    });

    // Actors
    const playerRig = createHumanPlayer();
    scene.add(playerRig.group);

    const muzzleFlashLight = new THREE.PointLight(0xfef08a, 0, 12, 1.6);
    muzzleFlashLight.position.set(0.33, 1.4, 0.85);
    playerRig.group.add(muzzleFlashLight);

    const grishaRig = createGrishaRig();
    grishaRig.group.position.copy(gameStateRef.current.grishaPos);
    scene.add(grishaRig.group);

    const babkaRig = createNpcCharacter('babka');
    babkaRig.group.position.set(-3.2, 0, -3.75);
    babkaRig.group.rotation.y = 0.25;
    scene.add(babkaRig.group);

    const vasyaRig = createNpcCharacter('vasya');
    vasyaRig.group.position.set(41.8, 0, 20.6);
    vasyaRig.group.rotation.y = 0.25;
    scene.add(vasyaRig.group);

    const nurseRig = createNurseNpc();
    nurseRig.group.position.set(-74.8, 0.2, 10);
    nurseRig.group.rotation.y = Math.PI / 2;
    scene.add(nurseRig.group);

    const barsikRig = createCatBarsik();
    barsikRig.group.position.copy(gameStateRef.current.barsikPos);
    scene.add(barsikRig.group);

    const foxRig = createFoxFursuitNpc();
    foxRig.group.position.copy(gameStateRef.current.foxPos);
    foxRig.group.rotation.y = 0.6;
    scene.add(foxRig.group);

    const sellerRig = createAngrySellerNpc();
    sellerRig.group.position.copy(gameStateRef.current.sellerPos);
    scene.add(sellerRig.group);

    const petyaRig = createUnclePetyaNpc();
    petyaRig.position.set(68.0, 0, -28.9);
    scene.add(petyaRig);

    const danilRig = createDanilBasaevNpc();
    danilRig.position.set(72.8, 0, -46.2);
    danilRig.rotation.y = 0.4;
    scene.add(danilRig);

    const armenRig = createUncleArmenNpc();
    armenRig.position.set(6.1, 0, -61.5);
    armenRig.rotation.y = -0.25;
    scene.add(armenRig);

    const syavaRig = createDenDealerSyava();
    syavaRig.position.set(-93.5, 0, 83.2);
    syavaRig.rotation.y = 0.35;
    scene.add(syavaRig);

    const dumpScavengerRig = createDumpScavengerNpc();
    dumpScavengerRig.group.position.copy(gameStateRef.current.namedNpcs.dumpScavenger.pos);
    dumpScavengerRig.group.rotation.y = -Math.PI / 2;
    scene.add(dumpScavengerRig.group);

    const crocRig = createCrocodileModel(textures);
    crocRig.group.position.copy(gameStateRef.current.crocPos);
    scene.add(crocRig.group);

    // 3 Police Sergeants inside & outside Police Station (-21, 0, 9.8)
    const sergeantRigs = [
      { rig: createPoliceSergeantNpc(0), pos: [-23.8, 0.18, 7.6] as [number, number, number], rotY: 0 },
      { rig: createPoliceSergeantNpc(1), pos: [-21.6, 0.18, 10.1] as [number, number, number], rotY: Math.PI * 0.4 },
      { rig: createPoliceSergeantNpc(2), pos: [-24.2, 0, 13.8] as [number, number, number], rotY: 0.25 },
    ];
    sergeantRigs.forEach(({ rig, pos, rotY }) => {
      rig.group.position.set(...pos);
      rig.group.rotation.y = rotY;
      scene.add(rig.group);
    });

    // 2 Waiting Villagers at the Bus Stop (34, 13.3)
    const busStopNpcRigs = [createCasualVillagerNpc(0), createCasualVillagerNpc(1)];
    busStopNpcRigs[0].group.position.set(32.5, 0, 13.6);
    busStopNpcRigs[0].group.rotation.y = 0.2;
    busStopNpcRigs[1].group.position.set(35.3, 0, 13.9);
    busStopNpcRigs[1].group.rotation.y = -0.25;
    busStopNpcRigs.forEach((r) => scene.add(r.group));

    // 4 Strolling Village Pedestrians
    const strollerRigs = gameStateRef.current.strollingVillagers.map((sv, idx) => {
      const rig = createCasualVillagerNpc(idx + 2);
      rig.group.position.copy(sv.pos);
      scene.add(rig.group);
      return rig;
    });

    // Twitching Salty Junkie moved right next to Bus Stop («Солевой наркоман»)
    const saltyJunkieRig = createSaltyJunkieNpc();
    saltyJunkieRig.group.position.copy(gameStateRef.current.namedNpcs.salty.pos);
    saltyJunkieRig.group.rotation.y = -0.35;
    scene.add(saltyJunkieRig.group);

    // 3 Gypsies outside Gypsy House (15.6, 0, 86)
    const gypsyRigs = gameStateRef.current.gypsies.map((gp, idx) => {
      const rig = createGypsyNpc((idx % 3) as 0 | 1 | 2);
      rig.group.position.copy(gp.pos);
      rig.group.rotation.y = Math.PI;
      scene.add(rig.group);
      return rig;
    });

    // Furry Otter «Чейз» inside Abandoned School (68, 0.2, 43.2)
    const chaseRig = createOtterChaseNpc();
    chaseRig.group.position.copy(gameStateRef.current.chaseNpc.pos);
    chaseRig.group.rotation.y = 0;
    scene.add(chaseRig.group);

    // 3 Pooled Stone Island «Спортики» (4★ Wanted Level Enforcers with pink dildos)
    const sportikRigs = gameStateRef.current.sportiki.map((sp, idx) => {
      const rig = createSportikNpc(textures, (idx % 3) as 0 | 1 | 2);
      rig.group.position.copy(sp.pos);
      rig.group.visible = false;
      scene.add(rig.group);
      return rig;
    });

    // 4 Real 3D Selpo Queue Villagers standing outside Selpo entrance
    const queueRigs = gameStateRef.current.queueVillagers.map((qv, idx) => {
      const rig = createQueueVillagerNpc((idx % 4) as 0 | 1 | 2 | 3);
      rig.group.position.copy(qv.pos);
      rig.group.rotation.y = qv.yaw;
      scene.add(rig.group);
      return rig;
    });

    // 3 Schoolboys on Farting 125cc Pit Bikes
    const pitBikeRigs = gameStateRef.current.pitBikeRiders.map((rider, idx) => {
      const bikeRig = createPitBike(rider.color);
      bikeRig.group.position.copy(rider.pos);
      bikeRig.group.rotation.y = rider.yaw;
      scene.add(bikeRig.group);

      const boyRig = createSchoolboyNpc((idx % 3) as 0 | 1 | 2);
      boyRig.group.position.set(rider.pos.x, 0.48, rider.pos.z);
      boyRig.group.rotation.y = rider.yaw;
      scene.add(boyRig.group);
      return { bikeRig, boyRig };
    });

    // 3 Homeless NPCs at Bomzh Garage
    const bomzhRigs = gameStateRef.current.bomzhes.map((bz, idx) => {
      const rig = createBomzhNpc((idx % 3) as 0 | 1 | 2);
      rig.group.position.copy(bz.pos);
      scene.add(rig.group);
      return rig;
    });

    // 3 Pooled Junkie NPCs for Kladmen stashes
    const junkieRigs = gameStateRef.current.junkies.map((jk, idx) => {
      const rig = createJunkieNpc(idx);
      rig.group.position.copy(jk.pos);
      rig.group.visible = jk.active;
      scene.add(rig.group);
      return rig;
    });

    // Active Junkies living inside Abandoned Junkie House (-54, 47)
    const trapJunkieRigs = gameStateRef.current.trapJunkies.map((tj, idx) => {
      const rig = createJunkieNpc(idx);
      rig.group.position.copy(tj.pos);
      scene.add(rig.group);
      return rig;
    });

    // 2 Pension Grandmas queuing inside Small Town Bank (-31, -5.2)
    const bankGrandmaRigs = gameStateRef.current.bankGrandmas.map((bg, idx) => {
      const rig = createBabushkaPensionerNpc((idx % 2) as 0 | 1);
      rig.group.position.copy(bg.pos);
      rig.group.rotation.y = Math.PI;
      scene.add(rig.group);
      return rig;
    });

    // Hostile Zeks & Gypsies at Far-South Outskirt Abandoned Houses
    const outskirtZekRigs = gameStateRef.current.outskirtZeks.map((zk, idx) => {
      const rig = createZekNpc((idx % 2) as 0 | 1);
      rig.group.position.copy(zk.pos);
      rig.group.rotation.y = Math.PI;
      scene.add(rig.group);
      return rig;
    });
    const outskirtGypsyRigs = gameStateRef.current.outskirtGypsies.map((og, idx) => {
      const rig = createGypsyNpc((idx % 3) as 0 | 1 | 2);
      rig.group.position.copy(og.pos);
      rig.group.rotation.y = Math.PI;
      scene.add(rig.group);
      return rig;
    });

    // New Selpo & Proletarka NPCs and Vehicles
    const electricianRig = createDrunkWorkerNpc('electrician', 0);
    electricianRig.group.position.copy(gameStateRef.current.electrician.pos);
    electricianRig.group.rotation.y = Math.PI;
    scene.add(electricianRig.group);

    const vodokanalWorkerRigs = gameStateRef.current.vodokanalWorkers.map((vw, idx) => {
      const rig = createDrunkWorkerNpc('vodokanal', (idx % 2) as 0 | 1);
      rig.group.position.copy(vw.pos);
      scene.add(rig.group);
      return rig;
    });

    const pisklyaRig = createPisklyaNpc();
    pisklyaRig.group.position.copy(gameStateRef.current.pisklya.pos);
    pisklyaRig.group.rotation.y = Math.PI;
    scene.add(pisklyaRig.group);

    const uncleVityaRig = createUncleVityaNpc();
    uncleVityaRig.group.position.copy(gameStateRef.current.uncleVitya.pos);
    uncleVityaRig.group.rotation.y = Math.PI;
    scene.add(uncleVityaRig.group);

    const armenianRigs = gameStateRef.current.armenians.map((ar, idx) => {
      const rig = createArmenianNpc((idx % 2) as 0 | 1);
      rig.group.position.copy(ar.pos);
      rig.group.rotation.y = Math.PI;
      scene.add(rig.group);
      return rig;
    });

    const proletarkaJunkieRigs = gameStateRef.current.proletarkaJunkies.map((pj, idx) => {
      const rig = createJunkieNpc(idx + 3);
      rig.group.position.copy(pj.pos);
      scene.add(rig.group);
      return rig;
    });

    const daewooLanos = createDaewooLanosBlack();
    daewooLanos.group.position.copy(gameStateRef.current.lanosPos);
    daewooLanos.group.rotation.y = gameStateRef.current.lanosYaw;
    scene.add(daewooLanos.group);

    const vaz2109 = createVaz2109Rotten(textures);
    vaz2109.group.position.copy(gameStateRef.current.vaz2109Pos);
    vaz2109.group.rotation.y = gameStateRef.current.vaz2109Yaw;
    scene.add(vaz2109.group);

    const vaz2110 = createVaz2110FourK(textures);
    vaz2110.group.position.copy(gameStateRef.current.vaz2110Pos);
    vaz2110.group.rotation.y = gameStateRef.current.vaz2110Yaw;
    scene.add(vaz2110.group);

    // Register 3D raycast targets for accurate center-screen Makarov & Furry-SMG aiming
    aimTargetsRef.current = [
      ground,
      selpo.group,
      hospital.group,
      playerHome.group,
      greenhouse.group,
      wagonDepot,
      bomzhGarage,
      garages.group,
      autoSalon,
      policeStation.group,
      hideoutShed.group,
      forestDen,
      gypsyHouse.group,
      abandonedSchool.group,
      junkieHouse.group,
      extraDumpYard,
      vasyaGarage.group,
      azsStation.group,
      undergroundGarage.group,
      carWashStation.group,
      villageArena.group,
      snackKiosk,
      villageBank.group,
      outskirtHouse1,
      outskirtHouse2,
      sergeyHouse.group,
      outskirtGarages.group,
      hydroTransformer,
      electricianBooth.group,
      vodokanalBooth,
      burstWaterPipe.group,
      pisklyaHouse.group,
      proletarkaSquare,
      shawarmaBooth.group,
      vityaHouse.group,
      proletarkaDirtyHouse1,
      proletarkaDirtyHouse2,
      proletarkaPriton.group,
      sergeyNpcRig.group,
      pisklyaRig.group,
      electricianRig.group,
      uncleVityaRig.group,
      grishaRig.group,
      sellerRig.group,
      crocRig.group,
      bogdanBus.group,
      ladaGranta.group,
      lada2107.group,
      solaris.group,
      ladaNiva.group,
      goldBmw.group,
      daewooLanos.group,
      vaz2109.group,
      vaz2110.group,
      ambulanceModel.group,
      shahedDrone.group,
      chaseRig.group,
      babkaRig.group,
      vasyaRig.group,
      nurseRig.group,
      petyaRig,
      danilRig,
      armenRig,
      syavaRig,
      dumpScavengerRig.group,
      vasyaMechRig.group,
      banshiRig.group,
      azsStation.cashierRig.group,
      undergroundGarage.dealerRig.group,
      saltyJunkieRig.group,
      highwayGirlRig.group,
      ...cottageHouses.map((c) => c.group),
      ...vodokanalWorkerRigs.map((r) => r.group),
      ...armenianRigs.map((r) => r.group),
      ...proletarkaJunkieRigs.map((r) => r.group),
      ...gypsyRigs.map((r) => r.group),
      ...trapJunkieRigs.map((r) => r.group),
      ...bankGrandmaRigs.map((r) => r.group),
      ...outskirtZekRigs.map((r) => r.group),
      ...outskirtGypsyRigs.map((r) => r.group),
      ...sergeantRigs.map((s) => s.rig.group),
      ...busStopNpcRigs.map((r) => r.group),
      ...strollerRigs.map((r) => r.group),
      ...queueRigs.map((r) => r.group),
      ...bomzhRigs.map((r) => r.group),
      ...junkieRigs.map((r) => r.group),
      ...sportikRigs.map((r) => r.group),
      ...pitBikeRigs.map((p) => p.boyRig.group),
    ];

    const worldStoneMat = new THREE.MeshStandardMaterial({
      color: 0x94a3b8,
      emissive: 0xe5a93c,
      emissiveIntensity: 0.45,
      roughness: 0.65,
    });
    const worldStone = new THREE.Mesh(new THREE.DodecahedronGeometry(0.22, 1), worldStoneMat);
    worldStone.visible = false;
    scene.add(worldStone);

    // Tracer Bullets, Ejected Brass Shell Casings, Hit Sparks & Smoke Puffs pools
    const bulletGeo = new THREE.CylinderGeometry(0.03, 0.03, 0.55, 6);
    bulletGeo.rotateX(Math.PI / 2);
    const bulletMat = new THREE.MeshBasicMaterial({ color: 0xfef08a });
    const bulletPool: THREE.Mesh[] = [];
    const enemyBulletMat = new THREE.MeshBasicMaterial({ color: 0xf97316 });
    const enemyBulletPool: THREE.Mesh[] = [];

    const shellGeo = new THREE.CylinderGeometry(0.018, 0.018, 0.065, 6);
    const shellMat = new THREE.MeshStandardMaterial({ color: 0xeab308, metalness: 0.9, roughness: 0.25 });
    const shellPool: THREE.Mesh[] = [];

    const hitGeo = new THREE.SphereGeometry(0.07, 6, 6);
    const hitMat = new THREE.MeshBasicMaterial({ color: 0xdc2626 });
    const hitPool: THREE.Mesh[] = [];

    const smokeGeo = new THREE.SphereGeometry(0.11, 8, 8);
    const smokeMat = new THREE.MeshBasicMaterial({ color: 0xd4d4d8, transparent: true, opacity: 0.45 });
    const smokePool: THREE.Mesh[] = [];

    const carSmokeGeo = new THREE.SphereGeometry(0.22, 8, 8);
    const carSmokeMat = new THREE.MeshBasicMaterial({ color: 0x27272a, transparent: true, opacity: 0.68 });
    const carSmokePool: THREE.Mesh[] = [];

    const strikeRingGeo = new THREE.RingGeometry(1.7, 2.1, 24);
    const strikeRingMat = new THREE.MeshBasicMaterial({
      color: 0xef4444,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.8,
    });
    const strikeMeshes: THREE.Mesh[] = [];

    const rainCount = 480;
    const rainPositions = new Float32Array(rainCount * 3);
    for (let i = 0; i < rainCount; i++) {
      rainPositions[i * 3] = (Math.random() - 0.5) * 60;
      rainPositions[i * 3 + 1] = Math.random() * 18;
      rainPositions[i * 3 + 2] = (Math.random() - 0.5) * 60;
    }
    const rainGeo = new THREE.BufferGeometry();
    rainGeo.setAttribute('position', new THREE.BufferAttribute(rainPositions, 3));
    const rainMat = new THREE.PointsMaterial({
      color: 0xb0c4de,
      size: 0.14,
      transparent: true,
      opacity: 0.5,
    });
    const rainPoints = new THREE.Points(rainGeo, rainMat);
    scene.add(rainPoints);

    const skyRig = createAtmosphericSkyDome();
    scene.add(skyRig.mesh);

    const windGrass = createInstancedWindGrass();
    scene.add(windGrass.mesh);

    // Pre-cache shadow-casting meshes for every dynamic NPC/vehicle actor for zero-traverse LOD updates
    const lodActors: {
      group: THREE.Object3D;
      shadowMeshes: THREE.Mesh[];
      shadowsOn: boolean;
      canHideWhenFar: boolean;
    }[] = [];
    const registerLodActor = (group: THREE.Object3D, canHideWhenFar: boolean) => {
      const shadowMeshes: THREE.Mesh[] = [];
      group.traverse((ch) => {
        if ((ch as THREE.Mesh).isMesh && ch.castShadow) {
          shadowMeshes.push(ch as THREE.Mesh);
        }
      });
      lodActors.push({ group, shadowMeshes, shadowsOn: true, canHideWhenFar });
    };
    [
      grishaRig.group,
      babkaRig.group,
      vasyaRig.group,
      nurseRig.group,
      barsikRig.group,
      foxRig.group,
      sellerRig.group,
      petyaRig,
      danilRig,
      armenRig,
      syavaRig,
      dumpScavengerRig.group,
      vasyaMechRig.group,
      banshiRig.group,
      azsStation.cashierRig.group,
      undergroundGarage.dealerRig.group,
      crocRig.group,
      chaseRig.group,
      sergeyNpcRig.group,
      pisklyaRig.group,
      electricianRig.group,
      uncleVityaRig.group,
      saltyJunkieRig.group,
      highwayGirlRig.group,
      ...vodokanalWorkerRigs.map((r) => r.group),
      ...armenianRigs.map((r) => r.group),
      ...proletarkaJunkieRigs.map((r) => r.group),
      ...sergeantRigs.map((s) => s.rig.group),
      ...busStopNpcRigs.map((r) => r.group),
      ...strollerRigs.map((r) => r.group),
      ...queueRigs.map((r) => r.group),
      ...gypsyRigs.map((r) => r.group),
      ...trapJunkieRigs.map((r) => r.group),
      ...bankGrandmaRigs.map((r) => r.group),
      ...outskirtZekRigs.map((r) => r.group),
      ...outskirtGypsyRigs.map((r) => r.group),
      ...bomzhRigs.map((r) => r.group),
      ...sizoDetaineeRigs.map((r) => r.group),
    ].forEach((gObj) => registerLodActor(gObj, true));
    [
      ladaGranta.group,
      lada2107.group,
      solaris.group,
      ladaNiva.group,
      goldBmw.group,
      daewooLanos.group,
      vaz2109.group,
      vaz2110.group,
      ambulanceModel.group,
      bogdanBus.group,
      aistBike.group,
      ...tractorVariants,
      ...junkieRigs.map((r) => r.group),
      ...sportikRigs.map((r) => r.group),
      ...pitBikeRigs.map((p) => p.boyRig.group),
      ...pitBikeRigs.map((p) => p.bikeRig.group),
    ].forEach((gObj) => registerLodActor(gObj, false));

    // Pre-allocated static frame caches (zero per-frame heap churn inside tick())
    const gInit = gameStateRef.current;
    const cachedNamedNpcs = Object.values(gInit.namedNpcs);
    const cachedReviveAll = [
      ...cachedNamedNpcs,
      ...gInit.bankGrandmas,
      ...gInit.busStopNpcs,
      ...gInit.strollingVillagers,
      ...gInit.queueVillagers,
      ...gInit.sergeants,
      ...gInit.gypsies,
      ...gInit.outskirtGypsies,
      ...gInit.outskirtZeks,
      ...gInit.trapJunkies,
      ...gInit.bomzhes,
      ...gInit.armenians,
      ...gInit.vodokanalWorkers,
      ...gInit.proletarkaJunkies,
      gInit.chaseNpc,
      gInit.sergeyNpc,
      gInit.pisklya,
      gInit.electrician,
      gInit.uncleVitya,
    ];
    const cachedAmbulancePatients = [
      ...gInit.sergeants,
      ...cachedNamedNpcs,
      ...gInit.busStopNpcs,
      ...gInit.strollingVillagers,
      ...gInit.queueVillagers,
      ...gInit.gypsies,
      ...gInit.bomzhes,
      ...gInit.trapJunkies,
      ...gInit.bankGrandmas,
      ...gInit.outskirtZeks,
      ...gInit.outskirtGypsies,
      ...gInit.armenians,
      ...gInit.vodokanalWorkers,
      ...gInit.proletarkaJunkies,
      gInit.pisklya,
      gInit.electrician,
      gInit.uncleVitya,
    ];
    const cachedCarHitList = [
      ...gInit.sergeants.map((n) => ({ n, police: true, civ: false, reward: 95 })),
      ...cachedNamedNpcs.map((n) => ({ n, police: false, civ: true, reward: n.reward })),
      ...gInit.bankGrandmas.map((n) => ({ n, police: false, civ: true, reward: n.reward })),
      ...gInit.busStopNpcs.map((n) => ({ n, police: false, civ: true, reward: 40 })),
      ...gInit.strollingVillagers.map((n) => ({ n, police: false, civ: true, reward: 40 })),
      ...gInit.queueVillagers.map((n) => ({ n, police: false, civ: true, reward: 40 })),
      ...gInit.gypsies.map((n) => ({ n, police: false, civ: false, reward: 90 })),
      ...gInit.outskirtGypsies.map((n) => ({ n, police: false, civ: false, reward: 85 })),
      ...gInit.outskirtZeks.map((n) => ({ n, police: false, civ: false, reward: 95 })),
      ...gInit.trapJunkies.map((n) => ({ n, police: false, civ: false, reward: 55 })),
      ...gInit.bomzhes.map((n) => ({ n, police: false, civ: false, reward: 35 })),
      ...gInit.vodokanalWorkers.map((n) => ({ n, police: false, civ: false, reward: 65 })),
      ...gInit.armenians.map((n) => ({ n, police: false, civ: true, reward: n.reward })),
      ...gInit.proletarkaJunkies.map((n) => ({ n, police: false, civ: false, reward: 75 })),
      { n: gInit.electrician, police: false, civ: false, reward: 60 },
      { n: gInit.uncleVitya, police: false, civ: true, reward: 110 },
      { n: gInit.pisklya, police: false, civ: false, reward: 110 },
    ];
    const cachedSmokeCars: [VehicleKey, THREE.Vector3, number][] = [
      ['granta', gInit.ladaPos, gInit.ladaYaw],
      ['lada2107', gInit.lada2107Pos, gInit.lada2107Yaw],
      ['solaris', gInit.solarisPos, gInit.solarisYaw],
      ['niva', gInit.nivaPos, gInit.nivaYaw],
      ['bmw', gInit.bmwPos, gInit.bmwYaw],
      ['lanos', gInit.lanosPos, gInit.lanosYaw],
      ['vaz2109', gInit.vaz2109Pos, gInit.vaz2109Yaw],
      ['vaz2110', gInit.vaz2110Pos, gInit.vaz2110Yaw],
    ];

    // Collect all local PointLight / SpotLight instances for dynamic proximity culling
    const localLightEntries: { light: THREE.PointLight | THREE.SpotLight; distSq: number }[] = [];
    scene.traverse((obj) => {
      if (obj instanceof THREE.PointLight || obj instanceof THREE.SpotLight) {
        localLightEntries.push({ light: obj, distSq: 0 });
        obj.visible = false;
      }
    });

    let activeMaxLights = 4;
    let activeRainCount = 220;
    let currentDrawDistM = 108;
    let currentShadowRadius = 28;
    let currentShadowSize = 512;
    let currentShadowCadence = 2;
    let prevShadowType: THREE.ShadowMapType = renderer.shadowMap.type;
    let prevTextureAniso = -1;
    let activeRenderScale = getUpscalerScale(initialSettings.upscaler);
    let upscalerEnabled =
      initialSettings.upscaler !== 'native' ||
      (!isSoftwareGl && (initialSettings.fxaa || initialSettings.bloom || initialSettings.colorGrade));
    let lastRtW = 0;
    let lastRtH = 0;

    const syncRenderTargetSize = (scale: number) => {
      if (!container) return;
      const dpr = renderer.getPixelRatio();
      const targetW = Math.max(160, Math.round(container.clientWidth * dpr * scale));
      const targetH = Math.max(120, Math.round(container.clientHeight * dpr * scale));
      if (targetW !== lastRtW || targetH !== lastRtH) {
        lastRtW = targetW;
        lastRtH = targetH;
        upscalerRT.setSize(targetW, targetH);
        upscaleMat.uniforms.uTexelSize.value.set(1 / targetW, 1 / targetH);
      }
    };

    const applyGraphicsSettings = (cfg: GraphicsSettings) => {
      if (cfg.preset === 'low' || isSoftwareGl) {
        renderer.setPixelRatio(1);
        scene.environment = null;
        groundMat.bumpMap = null;
        groundMat.needsUpdate = true;
        activeMaxLights = 2;
        activeRainCount = 100;
      } else if (cfg.preset === 'ultra') {
        renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
        scene.environment = envTexture;
        groundMat.bumpMap = textures.mudBump;
        groundMat.needsUpdate = true;
        activeMaxLights = 8;
        activeRainCount = rainCount;
      } else if (cfg.preset === 'high') {
        renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
        scene.environment = envTexture;
        groundMat.bumpMap = textures.mudBump;
        groundMat.needsUpdate = true;
        activeMaxLights = 6;
        activeRainCount = rainCount;
      } else {
        renderer.setPixelRatio(1);
        scene.environment = envTexture;
        groundMat.bumpMap = textures.mudBump;
        groundMat.needsUpdate = true;
        activeMaxLights = 4;
        activeRainCount = 220;
      }

      const targetAniso = isSoftwareGl
        ? 1
        : cfg.textureQuality === 'high'
          ? Math.min(8, renderer.capabilities.getMaxAnisotropy())
          : 1;
      if (targetAniso !== prevTextureAniso) {
        prevTextureAniso = targetAniso;
        Object.values(textures).forEach((val) => {
          if (val && typeof val === 'object' && 'isTexture' in val) {
            const tex = val as THREE.Texture;
            if (tex.anisotropy !== targetAniso) {
              tex.anisotropy = targetAniso;
              tex.needsUpdate = true;
            }
          }
        });
      }

      const wantShadows = !isSoftwareGl && cfg.shadows !== 'off';
      renderer.shadowMap.enabled = wantShadows;
      keyLight.castShadow = wantShadows;
      const targetShadowType = THREE.PCFShadowMap;
      keyLight.shadow.radius = cfg.softShadows ? 2.4 : 1.0;
      if (prevShadowType !== targetShadowType) {
        prevShadowType = targetShadowType;
        renderer.shadowMap.type = targetShadowType;
        scene.traverse((obj) => {
          if ((obj as THREE.Mesh).isMesh) {
            const mat = (obj as THREE.Mesh).material;
            if (Array.isArray(mat)) mat.forEach((m) => (m.needsUpdate = true));
            else if (mat) mat.needsUpdate = true;
          }
        });
      }
      if (wantShadows) {
        const sz = cfg.shadows === 'ultra' ? 2048 : cfg.shadows === 'high' ? 1024 : 512;
        const rad = cfg.shadows === 'ultra' ? 34 : cfg.shadows === 'high' ? 28 : 24;
        currentShadowSize = sz;
        currentShadowRadius = rad;
        currentShadowCadence = cfg.shadows === 'low' ? 3 : 2;
        if (
          keyLight.shadow.mapSize.x !== sz ||
          keyLight.shadow.camera.right !== rad
        ) {
          keyLight.shadow.mapSize.set(sz, sz);
          keyLight.shadow.camera.left = -rad;
          keyLight.shadow.camera.right = rad;
          keyLight.shadow.camera.top = rad;
          keyLight.shadow.camera.bottom = -rad;
          keyLight.shadow.camera.updateProjectionMatrix();
          keyLight.shadow.map?.dispose();
          keyLight.shadow.map = null;
        }
      }

      currentDrawDistM = getDrawDistanceMeters(cfg.drawDistance);
      camera.fov = Math.max(52, Math.min(82, cfg.fov || 62));
      camera.far = Math.min(360, currentDrawDistM + 115);
      sceneFog.density =
        currentDrawDistM <= 80 ? 0.012 : currentDrawDistM <= 115 ? 0.0088 : 0.0072;

      skyRig.mesh.visible = cfg.skyDome;
      windGrass.setDensity(isSoftwareGl ? 'off' : cfg.grassDensity);

      const postFxRequested = !isSoftwareGl && (cfg.fxaa || cfg.bloom || cfg.colorGrade);
      upscalerEnabled = cfg.upscaler !== 'native' || postFxRequested;
      if (cfg.upscaler !== 'auto') {
        activeRenderScale = getUpscalerScale(cfg.upscaler);
      }
      upscaleMat.uniforms.uSharpness.value = cfg.sharpness / 100;
      upscaleMat.uniforms.uBloom.value = !isSoftwareGl && cfg.bloom ? 1.0 : 0.0;
      upscaleMat.uniforms.uFxaa.value = !isSoftwareGl && cfg.fxaa ? 1.0 : 0.0;
      upscaleMat.uniforms.uVignette.value = !isSoftwareGl && cfg.bloom ? 1.0 : 0.0;
      upscaleMat.uniforms.uColorGrade.value = !isSoftwareGl && cfg.colorGrade ? 1.0 : 0.0;
      const expBase =
        cfg.exposureLevel === 'bright' ? 1.24 : cfg.exposureLevel === 'moody' ? 0.96 : 1.12;
      renderer.toneMappingExposure = expBase + (cfg.bloom ? 0.05 : 0);

      camera.updateProjectionMatrix();
      renderer.setSize(container.clientWidth, Math.max(1, container.clientHeight));
      if (upscalerEnabled) {
        syncRenderTargetSize(activeRenderScale);
      }
      rainGeo.setDrawRange(0, cfg.weatherParticles ? activeRainCount : 0);
      renderer.shadowMap.needsUpdate = true;
    };

    applyQualityRef.current = applyGraphicsSettings;
    applyGraphicsSettings(initialSettings);

    if (!isSoftwareGl) {
      const prevTractorVis = tractor11.visible;
      const prevShahedVis = shahedDrone.group.visible;
      const prevStoneVis = worldStone.visible;
      tractor11.visible = true;
      shahedDrone.group.visible = true;
      worldStone.visible = true;
      renderer.compile(scene, camera);
      renderer.compile(upscaleScene, upscaleCamera);
      tractor11.visible = prevTractorVis;
      shahedDrone.group.visible = prevShahedVis;
      worldStone.visible = prevStoneVis;
    }

    const dom = renderer.domElement;
    const onPointerDown = (e: PointerEvent) => {
      if (e.button === 0 && document.pointerLockElement === dom) {
        if (!mirrorRef.current.modalOpen && !mirrorRef.current.isDead) {
          handleAttackRef.current();
        }
        return;
      }
      gameStateRef.current.isDragging = true;
      gameStateRef.current.pointerDownOnCanvas = true;
      gameStateRef.current.pointerDragDistSq = 0;
      gameStateRef.current.lastMouseX = e.clientX;
      gameStateRef.current.lastMouseY = e.clientY;
    };
    const onPointerMove = (e: PointerEvent) => {
      const locked = document.pointerLockElement === dom;
      if (!locked && !gameStateRef.current.isDragging) return;
      const dx = locked ? e.movementX : e.clientX - gameStateRef.current.lastMouseX;
      const dy = locked ? e.movementY : e.clientY - gameStateRef.current.lastMouseY;
      if (!locked) {
        gameStateRef.current.lastMouseX = e.clientX;
        gameStateRef.current.lastMouseY = e.clientY;
        gameStateRef.current.pointerDragDistSq += dx * dx + dy * dy;
      }
      const sens = locked ? 0.0028 : 0.0056;
      gameStateRef.current.camYaw -= dx * sens;
      const minPitch = mirrorRef.current.firstPerson ? -0.95 : -0.18;
      gameStateRef.current.camPitch = THREE.MathUtils.clamp(
        gameStateRef.current.camPitch + dy * (locked ? 0.0025 : 0.0045),
        minPitch,
        1.1
      );
      gameStateRef.current.lastMouseLookAt = performance.now();
    };
    const onPointerUp = (e: PointerEvent) => {
      const wasQuickClick =
        gameStateRef.current.pointerDownOnCanvas &&
        e.button === 0 &&
        gameStateRef.current.pointerDragDistSq < 36 &&
        document.pointerLockElement !== dom;
      gameStateRef.current.isDragging = false;
      gameStateRef.current.pointerDownOnCanvas = false;
      if (wasQuickClick && !mirrorRef.current.modalOpen && !mirrorRef.current.isDead) {
        handleAttackRef.current();
      }
    };
    const onPointerLockChange = () => {
      const isLocked = document.pointerLockElement === dom;
      setPointerLocked(isLocked);
      if (isLocked) {
        gameStateRef.current.isDragging = false;
        gameStateRef.current.pointerDownOnCanvas = false;
      }
    };
    const onWheel = (e: WheelEvent) => {
      gameStateRef.current.camDist = THREE.MathUtils.clamp(
        gameStateRef.current.camDist + e.deltaY * 0.007,
        2.6,
        18.5
      );
    };
    dom.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);
    document.addEventListener('pointerlockchange', onPointerLockChange);
    dom.addEventListener('wheel', onWheel, { passive: true });

    const onResize = () => {
      if (!container) return;
      const w = container.clientWidth;
      const h = Math.max(1, container.clientHeight);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
      if (upscalerEnabled) {
        syncRenderTargetSize(activeRenderScale);
      }
    };
    window.addEventListener('resize', onResize);

    const timer = new THREE.Timer();
    timer.connect(document);
    let frameId = 0;
    let disposed = false;

    let elapsedAccum = 0;
    let uiClockThrottle = 0;
    let frameCounter = 0;
    let lastRenderTimestamp = 0;
    let fpsWindowStart = performance.now();
    let fpsWindowFrames = 0;
    let slowFpsStreak = 0;
    let fastFpsStreak = 0;
    let lastScaleAdjustTime = 0;
    let lastShownFps = -1;
    let lastShownScalePct = -1;
    let lastHourStr = '';
    let lastNightFlag: boolean | null = null;
    let lastLampPhase = -1;
    let lastCarHudKey = '';
    let lastBusEtaStr = '';
    let lastAzsFuel = -1;
    let lastAzsEta = -1;
    let lastSizoSec = -1;
    let lastSnusSec = -1;
    let smCloudCover = 0.65;
    let smOvercast = 0.25;
    let smRain = 0.0;

    function tick(now = performance.now()) {
      if (disposed) return;

      const curGfx = mirrorRef.current.gfxSettings;
      if (curGfx.fpsLimit > 0) {
        const minInterval = 1000 / curGfx.fpsLimit;
        const slack = curGfx.fpsLimit === 60 ? 0.72 : 0.82;
        if (now - lastRenderTimestamp < minInterval * slack) {
          frameId = requestAnimationFrame(tick);
          return;
        }
      }
      lastRenderTimestamp = now;
      frameCounter++;
      fpsWindowFrames++;

      if (now - fpsWindowStart >= 550) {
        const measuredFps = Math.round((fpsWindowFrames * 1000) / Math.max(1, now - fpsWindowStart));
        fpsWindowStart = now;
        fpsWindowFrames = 0;
        if (curGfx.upscaler === 'auto') {
          if (measuredFps < 46) {
            slowFpsStreak++;
            fastFpsStreak = 0;
          } else if (measuredFps > 57) {
            fastFpsStreak++;
            slowFpsStreak = 0;
          } else {
            slowFpsStreak = 0;
            fastFpsStreak = 0;
          }
          if (now - lastScaleAdjustTime > 2600) {
            if (slowFpsStreak >= 2 && activeRenderScale > 0.55) {
              activeRenderScale = Math.max(0.55, Number((activeRenderScale - 0.08).toFixed(2)));
              syncRenderTargetSize(activeRenderScale);
              lastScaleAdjustTime = now;
              slowFpsStreak = 0;
            } else if (fastFpsStreak >= 3 && activeRenderScale < 0.95) {
              activeRenderScale = Math.min(0.95, Number((activeRenderScale + 0.05).toFixed(2)));
              syncRenderTargetSize(activeRenderScale);
              lastScaleAdjustTime = now;
              fastFpsStreak = 0;
            }
          }
        }
        if (curGfx.showFps) {
          const nextScalePct = upscalerEnabled ? Math.round(activeRenderScale * 100) : 100;
          if (measuredFps !== lastShownFps || nextScalePct !== lastShownScalePct) {
            lastShownFps = measuredFps;
            lastShownScalePct = nextScalePct;
            setFpsReadout({
              fps: measuredFps,
              scalePct: nextScalePct,
            });
          }
        }
      }

      timer.update(now);
      const delta = Math.min(0.1, timer.getDelta());
      elapsedAccum += delta;
      uiClockThrottle += delta;

      const g = gameStateRef.current;
      const {
        stats: curStats,
        weather: curWeather,
        mods: curMods,
        firstPerson: fp,
        isDead: dead,
        modalOpen: isModalOpen,
        stoneEquipped: curStoneEquipped,
        gardenModalOpen: isGardenOpen,
        azsModalOpen: isAzsOpen,
        busModalOpen: isBusOpen,
        sizoModalOpen: isSizoOpen,
      } = mirrorRef.current;

      // Day/Night Clock
      g.timeHours = (g.timeHours + delta * 0.085) % 24;
      const isNight = g.timeHours >= 20.5 || g.timeHours < 5.5;
      const isDusk = (g.timeHours >= 18 && g.timeHours < 20.5) || (g.timeHours >= 5.5 && g.timeHours < 7.5);

      if (g.sizoServeTimer > 0 && g.inSizo && !g.sizoDoorOpen) {
        g.sizoServeTimer = Math.max(0, g.sizoServeTimer - delta);
        if (g.sizoServeTimer <= 0) {
          g.sizoDoorOpen = true;
          g.inSizo = false;
          audio.playLockpick();
          setSizoModalOpen(false);
          setStatusToast('Срок в СИЗО отсижен! Решётка открылась — выходи из участка!');
        }
      }

      // AZS Fuel Replenishment: steady pump trickle + 60s tanker delivery (+55 L)
      g.azsFuelStock = Math.min(120, g.azsFuelStock + delta * 0.45);
      g.azsDeliveryTimer -= delta;
      if (g.azsDeliveryTimer <= 0) {
        g.azsDeliveryTimer = 60;
        const prevStock = g.azsFuelStock;
        g.azsFuelStock = Math.min(120, g.azsFuelStock + 55);
        if (prevStock < 118 && isAzsOpen) {
          audio.playFuelPump();
          setAzsReply('Оператор АЗС: «Только что заехал бензовоз! В подземный резервуар залили +55 л АИ-92!»');
        }
      }
      if (g.bankRobbedTimer > 0) g.bankRobbedTimer = Math.max(0, g.bankRobbedTimer - delta);

      const activeVehKeyHud = getVehicleKeyFromTransport(curStats.transport);

      if (g.arrestCooldown > 0) g.arrestCooldown = Math.max(0, g.arrestCooldown - delta);
      if (uiClockThrottle > 0.25) {
        uiClockThrottle = 0;
        const nextSnusSec = Math.ceil(g.snusTimer);
        if (nextSnusSec !== lastSnusSec) {
          lastSnusSec = nextSnusSec;
          setSnusActiveSecUI(nextSnusSec);
        }
        const apRounded = Math.round(g.arrestProgress);
        if (apRounded > 0) {
          setArrestProgressUI(apRounded);
          setArrestByName(g.arrestingOfficerName);
        } else {
          setArrestProgressUI((prev) => (prev !== 0 ? 0 : prev));
        }
        if (g.carDirtAccum >= 1) {
          const addDirt = Math.floor(g.carDirtAccum);
          g.carDirtAccum -= addDirt;
          setStats((s) => ({ ...s, carDirt: Math.min(100, s.carDirt + addDirt) }));
        }
        const hh = Math.floor(g.timeHours).toString().padStart(2, '0');
        const mm = Math.floor((g.timeHours % 1) * 60)
          .toString()
          .padStart(2, '0');
        const nextHourStr = `${hh}:${mm} · ${isNight ? 'Ночь' : isDusk ? 'Сумерки' : 'День'}`;
        if (nextHourStr !== lastHourStr) {
          lastHourStr = nextHourStr;
          setHourLabel(nextHourStr);
        }
        if (isNight !== lastNightFlag) {
          lastNightFlag = isNight;
          setIsNightUI(isNight);
        }
        if (isGardenOpen) {
          setGardenPlotsUI(g.gardenPlots.map((p) => ({ ...p })));
        }
        if (isSizoOpen) {
          const nextSizo = Math.ceil(g.sizoServeTimer);
          if (nextSizo !== lastSizoSec) {
            lastSizoSec = nextSizo;
            setSizoServeSecUI(nextSizo);
          }
        }
        if (isAzsOpen) {
          const nextAzs = Math.floor(g.azsFuelStock);
          const nextEta = Math.ceil(g.azsDeliveryTimer);
          if (nextAzs !== lastAzsFuel) {
            lastAzsFuel = nextAzs;
            setAzsFuelStockUI(nextAzs);
          }
          if (nextEta !== lastAzsEta) {
            lastAzsEta = nextEta;
            setAzsDeliveryEtaUI(nextEta);
          }
        }
        if (activeVehKeyHud) {
          const veh = g.vehicles[activeVehKeyHud];
          const rHp = Math.round(veh.hp);
          const rFuel = Math.round(veh.fuel);
          const rKmh = Math.round(Math.abs(g.carSpeed) * 4.2);
          const nextKey = `${curStats.transport}|${rHp}|${rFuel}|${rKmh}`;
          if (nextKey !== lastCarHudKey) {
            lastCarHudKey = nextKey;
            setCarHudUI({
              name: curStats.transport,
              hp: rHp,
              fuel: rFuel,
              kmh: rKmh,
            });
          }
        } else if (lastCarHudKey !== '') {
          lastCarHudKey = '';
          setCarHudUI(null);
        }
        if (isBusOpen) {
          const eta =
            g.busState === 'STOPPED'
              ? `На остановке (${Math.ceil(g.busStopTimer)}с)`
              : g.busState === 'APPROACHING'
                ? `К остановке (~${Math.max(1, Math.ceil((34 - g.busPos.x) / 9.5))}с)`
                : 'На трассе М-4 (маршрутный круг)';
          if (eta !== lastBusEtaStr) {
            lastBusEtaStr = eta;
            setBusEtaUI(eta);
          }
        }
      }

      const targetCloud =
        curWeather === 'Ясная'
          ? 0.22
          : curWeather === 'Облачная'
            ? 0.65
            : curWeather === 'Пасмурная'
              ? 0.9
              : 0.98;
      const targetOvercast =
        curWeather === 'Ясная'
          ? 0.0
          : curWeather === 'Облачная'
            ? 0.25
            : curWeather === 'Пасмурная'
              ? 0.68
              : 0.94;
      const targetRain =
        curWeather === 'Ясная'
          ? 0.0
          : curWeather === 'Облачная'
            ? 0.0
            : curWeather === 'Пасмурная'
              ? 0.45
              : 1.0;
      const targetFogMult =
        curWeather === 'Ясная'
          ? 0.72
          : curWeather === 'Облачная'
            ? 0.9
            : curWeather === 'Пасмурная'
              ? 1.16
              : 1.42;
      const sunWeatherMult =
        curWeather === 'Ясная'
          ? 1.12
          : curWeather === 'Облачная'
            ? 0.96
            : curWeather === 'Пасмурная'
              ? 0.66
              : 0.48;
      smCloudCover = THREE.MathUtils.damp(smCloudCover, targetCloud, 2.2, delta);
      smOvercast = THREE.MathUtils.damp(smOvercast, targetOvercast, 2.2, delta);
      smRain = THREE.MathUtils.damp(smRain, targetRain, 2.5, delta);

      const baseFogDensity = currentDrawDistM <= 80 ? 0.012 : currentDrawDistM <= 115 ? 0.0088 : 0.0072;
      sceneFog.density = THREE.MathUtils.damp(sceneFog.density, baseFogDensity * targetFogMult, 2.0, delta);

      if (curGfx.skyDome) {
        skyRig.update(
          g.timeHours,
          camera.position.x,
          camera.position.y,
          camera.position.z,
          _currSky,
          elapsedAccum,
          smCloudCover,
          smOvercast
        );
        scene.background = _currSky;
        keyLight.color.lerp(skyRig.sunColor, Math.min(1, delta * 3));
        hemiLight.color.lerp(skyRig.hemiSkyColor, Math.min(1, delta * 3));
        hemiLight.groundColor.lerp(skyRig.hemiGroundColor, Math.min(1, delta * 3));
      } else {
        if (isNight) {
          _currSky.lerp(_skyNight, delta * 2);
        } else if (isDusk) {
          _currSky.lerp(_skyDusk, delta * 2);
        } else {
          _currSky.lerp(_skyDay, delta * 2);
        }
        scene.background = _currSky;
      }

      if (isNight) {
        keyLight.intensity = THREE.MathUtils.damp(keyLight.intensity, 0.36 * (0.85 + 0.15 * sunWeatherMult), 2, delta);
        hemiLight.intensity = THREE.MathUtils.damp(hemiLight.intensity, 0.3, 2, delta);
      } else if (isDusk) {
        keyLight.intensity = THREE.MathUtils.damp(keyLight.intensity, 1.18 * sunWeatherMult, 2, delta);
        hemiLight.intensity = THREE.MathUtils.damp(hemiLight.intensity, 0.58 * (0.78 + 0.22 * sunWeatherMult), 2, delta);
      } else {
        keyLight.intensity = THREE.MathUtils.damp(keyLight.intensity, 2.05 * sunWeatherMult, 2, delta);
        hemiLight.intensity = THREE.MathUtils.damp(hemiLight.intensity, 0.92 * (0.76 + 0.24 * sunWeatherMult), 2, delta);
      }
      (scene.fog as THREE.FogExp2).color.copy(_currSky);

      const lampPhase = isNight ? 2 : isDusk ? 1 : 0;
      if (lampPhase !== lastLampPhase) {
        lastLampPhase = lampPhase;
        const ptInt = isNight ? 12 : isDusk ? 4 : 0;
        const bulbEm = isNight ? 1.5 : isDusk ? 0.6 : 0;
        const winEm = isNight ? 0.95 : isDusk ? 0.55 : 0.15;
        for (let i = 0; i < streetLamps.length; i++) {
          streetLamps[i].pt.intensity = ptInt;
          streetLamps[i].bulbMat.emissiveIntensity = bulbEm;
        }
        for (let i = 0; i < cottageHouses.length; i++) {
          cottageHouses[i].winMat.emissiveIntensity = winEm;
        }
      }

      // Headlights optimization: headlights turn ON only while a vehicle is actually moving!
      const drivingLada = curStats.transport === 'Лада Гранта (без зеркал)';
      const drivingLada2107 = curStats.transport === 'Лада 2107 (чёрная)';
      const drivingSolaris = curStats.transport === 'Хюндай Солярис (США, битый)';
      const drivingNiva = curStats.transport === 'Лада Нива 4x4';
      const drivingBmw = curStats.transport === 'BMW M5 E60 (золотая)';
      const drivingLanos = curStats.transport === 'Чёрный Daewoo Lanos';
      const drivingVaz2109 = curStats.transport === 'Гнилой ВАЗ-2109';
      const drivingVaz2110 = curStats.transport === 'ВАЗ-2110 «4К»';
      const drivingCar =
        drivingLada ||
        drivingLada2107 ||
        drivingSolaris ||
        drivingNiva ||
        drivingBmw ||
        drivingLanos ||
        drivingVaz2109 ||
        drivingVaz2110;
      const activeVehKey = activeVehKeyHud;
      const carMoving = Math.abs(g.carSpeed) > 0.35;

      const ladaLightsOn = drivingLada && carMoving ? 14 : 0;
      ladaGranta.headlightL.intensity = ladaLightsOn;
      ladaGranta.headlightR.intensity = ladaLightsOn;

      const lada2107LightsOn = drivingLada2107 && carMoving ? 15 : 0;
      lada2107.headlightL.intensity = lada2107LightsOn;
      lada2107.headlightR.intensity = lada2107LightsOn;

      solaris.headlightL.intensity = 0; // Left headlight is broken from USA crash!
      solaris.headlightR.intensity = drivingSolaris && carMoving ? 15 : 0;

      const nivaMoving = (drivingNiva && carMoving) || (!drivingNiva && g.nivaDriverActive && g.nivaPauseTimer <= 0);
      const nivaLightsOn = nivaMoving && (isNight || isDusk || drivingNiva) ? 15 : 0;
      ladaNiva.headlightL.intensity = nivaLightsOn;
      ladaNiva.headlightR.intensity = nivaLightsOn;

      const bmwLightsOn = drivingBmw && carMoving ? 16 : 0;
      goldBmw.headlightL.intensity = bmwLightsOn;
      goldBmw.headlightR.intensity = bmwLightsOn;

      const lanosLightsOn = drivingLanos && carMoving ? 15 : 0;
      daewooLanos.headlightL.intensity = lanosLightsOn;
      daewooLanos.headlightR.intensity = lanosLightsOn;

      const vaz09LightsOn = drivingVaz2109 && carMoving ? 13 : 0;
      vaz2109.headlightL.intensity = vaz09LightsOn;
      vaz2109.headlightR.intensity = vaz09LightsOn;

      const vaz10LightsOn = drivingVaz2110 && carMoving ? 15 : 0;
      vaz2110.headlightL.intensity = vaz10LightsOn;
      vaz2110.headlightR.intensity = vaz10LightsOn;

      // Spatial «Пыяла» (АИГЕЛ / Слово пацана) playing from ВАЗ-2110 «4К» cabin!
      const dist2110 = Math.hypot(g.playerPos.x - g.vaz2110Pos.x, g.playerPos.z - g.vaz2110Pos.z);
      if (drivingVaz2110 || dist2110 < 26) {
        if (!audio.piyalaPlaying) audio.togglePiyalaMusic(true);
        const vol2110 = drivingVaz2110 ? 0.92 : Math.max(0.08, 1 - dist2110 / 26);
        audio.setPiyalaVolume(vol2110);
      } else if (audio.piyalaPlaying) {
        audio.togglePiyalaMusic(false);
      }

      // Animated Water Bump & Organic Dual Puddle Ripples + Weather Gloss
      textures.waterBump.offset.x = (textures.waterBump.offset.x + delta * (0.04 + smRain * 0.05)) % 1;
      textures.waterBump.offset.y = (textures.waterBump.offset.y + delta * (0.03 + smRain * 0.04)) % 1;
      const puddleWeatherScale =
        curWeather === 'Ясная'
          ? 0.84
          : curWeather === 'Облачная'
            ? 0.94
            : curWeather === 'Пасмурная'
              ? 1.04
              : 1.14;
      const rippleSpeed = 0.52 + smRain * 0.68;
      for (let idx = 0; idx < puddleRigs.length; idx++) {
        const pr = puddleRigs[idx];
        if (pr.splashBoost > 0) pr.splashBoost = Math.max(0, pr.splashBoost - delta * 1.4);
        const curScale = THREE.MathUtils.damp(pr.group.scale.x, puddleWeatherScale, 1.5, delta);
        pr.group.scale.set(curScale, 1, curScale);
        pr.waterMat.roughness = 0.14 - smRain * 0.08;
        pr.waterMat.opacity = 0.72 + smRain * 0.2;

        const rip1 = (elapsedAccum * rippleSpeed + idx * 0.27) % 1;
        const rip2 = (elapsedAccum * rippleSpeed + idx * 0.27 + 0.5) % 1;
        const splashMult = 1 + pr.splashBoost * 0.45;
        const maxRipScale = (pr.radius * 0.85) / 0.31;
        pr.rippleMesh.scale.setScalar(Math.min(maxRipScale, (0.35 + rip1 * (pr.radius * 1.1)) * splashMult));
        (pr.rippleMesh.material as THREE.MeshBasicMaterial).opacity =
          (1 - rip1) * (0.16 + smRain * 0.32 + pr.splashBoost * 0.42);
        pr.rippleMesh2.scale.setScalar(Math.min(maxRipScale, (0.35 + rip2 * (pr.radius * 1.1)) * splashMult));
        (pr.rippleMesh2.material as THREE.MeshBasicMaterial).opacity =
          (1 - rip2) * (0.14 + smRain * 0.28 + pr.splashBoost * 0.35);
      }

      // Lake Boat Bobbing, Car Wash Brush Rotation & New Merchants Animation
      if (Math.hypot(g.playerPos.x - 64, g.playerPos.z - 96) < 62) {
        lakeZone.boatGroup.position.y = 0.04 + Math.sin(elapsedAccum * 1.9) * 0.045;
        lakeZone.boatGroup.rotation.z = Math.sin(elapsedAccum * 1.5) * 0.035;
      }
      if (g.carWashAnimTimer > 0) g.carWashAnimTimer = Math.max(0, g.carWashAnimTimer - delta);
      if (Math.hypot(g.playerPos.x - 93.5, g.playerPos.z - 52.5) < 55) {
        const brushSpin = g.carWashAnimTimer > 0 ? delta * 14 : delta * 0.45;
        for (let bi = 0; bi < carWashStation.brushes.length; bi++) {
          carWashStation.brushes[bi].rotation.y += brushSpin;
        }
        if (g.namedNpcs.banshi.defeated) {
          banshiRig.group.rotation.x = Math.PI / 2;
          banshiRig.group.position.set(g.namedNpcs.banshi.pos.x, 0.2, g.namedNpcs.banshi.pos.z);
        } else {
          banshiRig.group.rotation.x = 0;
          banshiRig.group.position.set(g.namedNpcs.banshi.pos.x, 0, g.namedNpcs.banshi.pos.z);
          banshiRig.leftArm.rotation.x = -0.25 + Math.sin(elapsedAccum * 2.4) * 0.14;
          banshiRig.rightArm.rotation.x = -0.32 + Math.cos(elapsedAccum * 2.2) * 0.14;
          banshiRig.tailGroup.rotation.y = Math.sin(elapsedAccum * 3.1) * 0.22;
        }
      }
      if (Math.hypot(g.playerPos.x - 84, g.playerPos.z - 53.5) < 42) {
        azsStation.cashierRig.leftArm.rotation.x = -0.2 + Math.sin(elapsedAccum * 1.8) * 0.1;
        azsStation.cashierRig.rightArm.rotation.x = -0.2 + Math.cos(elapsedAccum * 2.0) * 0.1;
      }
      if (Math.hypot(g.playerPos.x - 24, g.playerPos.z - -45.5) < 42) {
        undergroundGarage.dealerRig.leftArm.rotation.x = -0.35 + Math.sin(elapsedAccum * 2.1) * 0.12;
        undergroundGarage.dealerRig.rightArm.rotation.x = -0.35 + Math.cos(elapsedAccum * 2.3) * 0.12;
      }
      if (Math.hypot(g.playerPos.x - 118, g.playerPos.z - 111.5) < 42) {
        shawarmaBooth.spitMesh.rotation.y += delta * 1.4;
      }
      const distBurstPipe = Math.hypot(g.playerPos.x - 50.6, g.playerPos.z - 53.5);
      if (distBurstPipe < 48) {
        for (let ji = 0; ji < burstWaterPipe.waterJets.length; ji++) {
          const jet = burstWaterPipe.waterJets[ji];
          const pulse = 0.8 + Math.sin(elapsedAccum * 18 + ji * 1.7) * 0.28;
          jet.scale.set(1, pulse, 1);
          jet.position.y = 0.72 + pulse * 0.62;
        }
        for (let pi = 0; pi < burstWaterPipe.steamPuffs.length; pi++) {
          const puff = burstWaterPipe.steamPuffs[pi];
          const cycle = (elapsedAccum * 0.72 + pi * 0.17) % 1;
          puff.position.y = 0.85 + cycle * 2.4;
          puff.position.x = ((pi % 3) - 1) * 0.28 + Math.sin(elapsedAccum * 2.4 + pi) * 0.22;
          puff.scale.setScalar(0.55 + cycle * 1.35);
        }
        if (distBurstPipe < 16 && elapsedAccum - g.lastSteamSoundTime > 1.8) {
          g.lastSteamSoundTime = elapsedAccum;
          audio.playSteamLeak();
        }
      }

      // Tractor & Trailer Wheels (4 states), Bike Front Wheel, Scavenge Piles & Pickups Visibility
      const hasTractorWheels = curStats.tractorWheelsInstalled || curMods.wheelTractor;
      const hasTrailerWheels = curStats.trailerWheelsInstalled || curMods.wheelTractor;
      tractor00.visible = !hasTractorWheels && !hasTrailerWheels;
      tractor10.visible = hasTractorWheels && !hasTrailerWheels;
      tractor01.visible = !hasTractorWheels && hasTrailerWheels;
      tractor11.visible = hasTractorWheels && hasTrailerWheels;
      aistBike.frontWheel.visible = curStats.bikeFixed;

      wheelMeshes.forEach((m, idx) => {
        m.visible = !g.wheels[idx].found;
      });
      g.scavengePiles.forEach((sp, idx) => {
        if (sp.collected) {
          sp.respawnTimer -= delta;
          if (sp.respawnTimer <= 0) sp.collected = false;
        }
        scavengePileMeshes[idx].visible = !sp.collected;
      });
      bikeWheelPickupMesh.visible = !curStats.bikeWheelFound;
      weaponPickupMeshes.forEach((m, idx) => {
        m.visible = !g.weaponPickups[idx].taken;
        m.rotation.y += delta * 1.4;
      });
      cashPickupMeshes.forEach((m, idx) => {
        const drop = g.cashDrops[idx];
        m.visible = !drop.taken;
        if (!drop.taken) {
          m.position.copy(drop.pos);
          m.rotation.y += delta * 1.8;
        }
      });
      stashMeshes.forEach((m, idx) => {
        const planted = g.stashSpots[idx].planted;
        m.visible = planted;
        if (planted) {
          m.rotation.y += delta * 1.6;
          m.position.y = 0.06 + Math.sin(elapsedAccum * 4 + idx) * 0.035;
        }
      });

      // Flickering Selpo Sign
      const flicker = Math.sin(elapsedAccum * 17) > 0.88 ? 0.25 : 0.95;
      (selpo.signMesh.material as THREE.MeshStandardMaterial).emissiveIntensity = flicker;

      if (g.smgCooldown > 0) g.smgCooldown = Math.max(0, g.smgCooldown - delta);
      if (g.knockdownTimer > 0) g.knockdownTimer = Math.max(0, g.knockdownTimer - delta);
      if (g.damageFlashVal > 0) {
        g.damageFlashVal = Math.max(0, g.damageFlashVal - delta * 2.1);
        if (damageOverlayRef.current) {
          damageOverlayRef.current.style.opacity =
            g.damageFlashVal > 0.01 ? String(Math.min(1, g.damageFlashVal)) : '0';
        }
      }

      // Automatic fire for Furry SMG while holding [G]
      if (!dead && !isModalOpen && curStats.equippedWeapon === 'furry_smg' && g.keys['g'] && g.smgCooldown <= 0) {
        g.smgCooldown = 0.1;
        handleAttackRef.current();
      }

      // Player Movement & Realistic Car Driving Physics (Q stays dedicated to Weapon Cycle!)
      let inX = 0;
      let inZ = 0;
      if (!dead && !isModalOpen && g.knockdownTimer <= 0) {
        if (g.keys['w'] || g.keys['arrowup'] || g.keys['ц']) inZ -= 1;
        if (g.keys['s'] || g.keys['arrowdown'] || g.keys['ы']) inZ += 1;
        if (g.keys['a'] || g.keys['arrowleft'] || g.keys['ф']) inX -= 1;
        if (g.keys['d'] || g.keys['arrowright'] || g.keys['в']) inX += 1;
      }

      if (g.snusTimer > 0) g.snusTimer = Math.max(0, g.snusTimer - delta);
      if (g.waterSprayTimer > 0) g.waterSprayTimer = Math.max(0, g.waterSprayTimer - delta);
      if (g.stoneFlashTimer > 0) g.stoneFlashTimer = Math.max(0, g.stoneFlashTimer - delta);

      const isCrouching = Boolean(mirrorRef.current.crouched && !drivingCar && curStats.transport === 'Пешком');
      let speed = isCrouching ? 2.9 : 5.4;
      if (curStats.transport === 'Велосипед «Аист» (1 колесо)') speed = 8.4;
      else if (curStats.transport === 'Велосипед «Аист» (починен)') speed = 11.6;
      else if (curStats.transport === 'Телега в тракторе без колёс') speed = 3.2;
      else if (curStats.transport === 'Трактор на колёсах + телега') {
        speed = hasTrailerWheels ? 12.6 : 10.5;
      }
      else if (g.snusTimer > 0 && !drivingCar) speed += 1.8;

      if (curWeather === 'Очень грязная' && !curStats.hasRubberBoots && !drivingCar) {
        speed *= 0.78;
      }
      if (g.arrestProgress > 0 && !drivingCar) {
        speed *= 0.36;
      }
      const isSprinting = Boolean(g.keys['shift'] && !dead && !isCrouching && curStats.transport === 'Пешком' && g.arrestProgress <= 0);
      if (g.keys['shift'] && !dead && !isCrouching && !drivingCar && g.arrestProgress <= 0) speed *= 1.32;

      if (drivingCar && Math.abs(g.carSpeed) > 1.5) {
        g.carDirtAccum += delta * (curWeather === 'Очень грязная' ? 2.4 : curWeather === 'Пасмурная' ? 1.1 : 0.35);
      }

      const moving = drivingCar ? Math.abs(g.carSpeed) > 0.25 : inX !== 0 || inZ !== 0;
      const strideFreq = isSprinting ? 15.2 : isCrouching ? 7.8 : 10.6;
      const strideAmp = isSprinting ? 0.84 : isCrouching ? 0.36 : 0.58;

      if (drivingCar && activeVehKey) {
        const veh = g.vehicles[activeVehKey];
        const stalled = veh.hp <= 0 || veh.fuel <= 0;
        const maxFwd = drivingBmw
          ? 26.5
          : drivingSolaris
            ? 21.5
            : drivingVaz2110
              ? 21.0
              : drivingLanos
                ? 20.5
                : drivingLada2107
                  ? 20.0
                  : drivingNiva
                    ? 19.0
                    : drivingVaz2109
                      ? 17.5
                      : 18.8;
        if (stalled) {
          g.carSpeed = THREE.MathUtils.damp(g.carSpeed, 0, 5, delta);
          if (inZ !== 0 && elapsedAccum - g.lastCarCrashTime > 2.2) {
            g.lastCarCrashTime = elapsedAccum;
            setStatusToast(
              veh.hp <= 0
                ? 'Машина сломана (0% HP) и дымит! Примени ремкомплект [X] или обратись к Дяде Васе!'
                : 'Бензин на нуле (0 л)! Заправься на АЗС у трассы М-4 (84, 53.5)!'
            );
          }
        } else {
          const accel = inZ < 0 ? (drivingBmw ? 19.5 : 15.5) : inZ > 0 ? (g.carSpeed > 0.5 ? -28.0 : -11.5) : 0;
          if (accel !== 0) {
            g.carSpeed = THREE.MathUtils.clamp(g.carSpeed + accel * delta, -8.5, maxFwd);
          } else {
            g.carSpeed = THREE.MathUtils.damp(g.carSpeed, 0, 2.4, delta);
          }
          if (Math.abs(g.carSpeed) > 0.35) {
            veh.fuel = Math.max(0, veh.fuel - delta * 0.65);
          }
        }
        const targetSteer = -inX * 0.44;
        g.carSteer = THREE.MathUtils.damp(g.carSteer, targetSteer, 11, delta);
        const turnFactor = Math.abs(g.carSpeed) > 0.35 ? (g.carSpeed >= 0 ? 1 : -1) * Math.min(1, Math.abs(g.carSpeed) / 5.5) : 0;
        g.playerYaw += g.carSteer * 3.1 * turnFactor * delta;
        g.playerPos.x = THREE.MathUtils.clamp(g.playerPos.x + Math.sin(g.playerYaw) * g.carSpeed * delta, -145, 265);
        g.playerPos.z = THREE.MathUtils.clamp(g.playerPos.z + Math.cos(g.playerYaw) * g.carSpeed * delta, -115, 280);
        g.carPitch = THREE.MathUtils.damp(g.carPitch, (!stalled && inZ < 0 ? -0.028 : !stalled && inZ > 0 ? 0.032 : 0), 10, delta);
        g.carRoll = THREE.MathUtils.damp(g.carRoll, -g.carSteer * (g.carSpeed / maxFwd) * 0.085, 10, delta);
      } else {
        g.carSpeed = 0;
        g.carSteer = 0;
        g.carPitch = 0;
        g.carRoll = 0;
        if (g.landingSquash > 0) {
          g.landingSquash = Math.max(0, g.landingSquash - delta * 4.5);
        }
        const gunReady = curStats.equippedWeapon === 'makarov' || curStats.equippedWeapon === 'furry_smg';
        if (moving) {
          const angle = Math.atan2(inX, inZ) + g.camYaw;
          g.playerPos.x = THREE.MathUtils.clamp(g.playerPos.x + Math.sin(angle) * speed * delta, -145, 265);
          g.playerPos.z = THREE.MathUtils.clamp(g.playerPos.z + Math.cos(angle) * speed * delta, -115, 280);
          g.playerYaw = angle;

          const phase = elapsedAccum * strideFreq;
          const swing = Math.sin(phase) * strideAmp;
          playerRig.leftLeg.rotation.x = swing;
          playerRig.rightLeg.rotation.x = -swing;
          // Articulated trailing knees flex naturally on lift phase
          const lKneeTarget = (isCrouching ? 0.95 : 0.08) + Math.max(0, -Math.sin(phase)) * (isSprinting ? 1.12 : 0.74);
          const rKneeTarget = (isCrouching ? 0.95 : 0.08) + Math.max(0, Math.sin(phase)) * (isSprinting ? 1.12 : 0.74);
          playerRig.leftKnee.rotation.x = THREE.MathUtils.damp(playerRig.leftKnee.rotation.x, lKneeTarget, 16, delta);
          playerRig.rightKnee.rotation.x = THREE.MathUtils.damp(playerRig.rightKnee.rotation.x, rKneeTarget, 16, delta);

          if (!gunReady) {
            playerRig.leftArm.rotation.x = -swing * 0.85;
            playerRig.leftArm.rotation.z = THREE.MathUtils.damp(playerRig.leftArm.rotation.z, 0.06, 12, delta);
            playerRig.leftElbow.rotation.x = THREE.MathUtils.damp(
              playerRig.leftElbow.rotation.x,
              isSprinting ? -0.95 : -0.36 - Math.max(0, Math.sin(phase)) * 0.28,
              14,
              delta
            );
            playerRig.rightArm.rotation.x = swing * 0.85;
            playerRig.rightElbow.rotation.x = THREE.MathUtils.damp(
              playerRig.rightElbow.rotation.x,
              isSprinting ? -0.95 : -0.36 - Math.max(0, -Math.sin(phase)) * 0.28,
              14,
              delta
            );
          }

          playerRig.upperBody.rotation.x = THREE.MathUtils.damp(
            playerRig.upperBody.rotation.x,
            (isCrouching ? 0.42 : isSprinting ? 0.28 : 0.09) + g.landingSquash * 0.24,
            12,
            delta
          );
          playerRig.upperBody.rotation.y = THREE.MathUtils.damp(
            playerRig.upperBody.rotation.y,
            Math.sin(phase) * (isSprinting ? 0.16 : 0.08),
            12,
            delta
          );
          playerRig.upperBody.rotation.z = THREE.MathUtils.damp(
            playerRig.upperBody.rotation.z,
            Math.cos(phase) * 0.045,
            12,
            delta
          );
          playerRig.upperBody.position.y =
            (isCrouching ? 0.46 : 0.74) +
            Math.abs(Math.sin(phase)) * (isSprinting ? 0.075 : 0.045) -
            g.landingSquash * 0.12;
          playerRig.headGroup.rotation.x = THREE.MathUtils.damp(playerRig.headGroup.rotation.x, isSprinting ? -0.14 : -0.04, 10, delta);
          playerRig.headGroup.rotation.y = THREE.MathUtils.damp(playerRig.headGroup.rotation.y, -Math.sin(phase) * 0.05, 10, delta);
        } else {
          if (gunReady && !fp && !dead) {
            g.playerYaw = g.camYaw + Math.PI;
          }
          playerRig.leftLeg.rotation.x = THREE.MathUtils.damp(playerRig.leftLeg.rotation.x, isCrouching ? -0.62 : 0, 10, delta);
          playerRig.rightLeg.rotation.x = THREE.MathUtils.damp(playerRig.rightLeg.rotation.x, isCrouching ? -0.62 : 0, 10, delta);
          playerRig.leftKnee.rotation.x = THREE.MathUtils.damp(
            playerRig.leftKnee.rotation.x,
            isCrouching ? 1.08 : g.landingSquash * 0.6,
            12,
            delta
          );
          playerRig.rightKnee.rotation.x = THREE.MathUtils.damp(
            playerRig.rightKnee.rotation.x,
            isCrouching ? 1.08 : g.landingSquash * 0.6,
            12,
            delta
          );
          if (!gunReady) {
            playerRig.leftArm.rotation.x = THREE.MathUtils.damp(
              playerRig.leftArm.rotation.x,
              Math.sin(elapsedAccum * 1.8) * 0.03,
              10,
              delta
            );
            playerRig.leftArm.rotation.z = THREE.MathUtils.damp(playerRig.leftArm.rotation.z, 0.05, 10, delta);
            playerRig.leftElbow.rotation.x = THREE.MathUtils.damp(playerRig.leftElbow.rotation.x, -0.18, 10, delta);
          }
          playerRig.upperBody.rotation.x = THREE.MathUtils.damp(
            playerRig.upperBody.rotation.x,
            (isCrouching ? 0.34 : 0) + g.landingSquash * 0.25,
            10,
            delta
          );
          playerRig.upperBody.rotation.y = THREE.MathUtils.damp(
            playerRig.upperBody.rotation.y,
            Math.sin(elapsedAccum * 1.3) * 0.03,
            10,
            delta
          );
          playerRig.upperBody.rotation.z = THREE.MathUtils.damp(playerRig.upperBody.rotation.z, 0, 10, delta);
          playerRig.upperBody.position.y = THREE.MathUtils.damp(
            playerRig.upperBody.position.y,
            (isCrouching ? 0.46 : 0.74) + Math.sin(elapsedAccum * 2.4) * 0.015 - g.landingSquash * 0.14,
            12,
            delta
          );
          playerRig.headGroup.rotation.x = THREE.MathUtils.damp(
            playerRig.headGroup.rotation.x,
            gunReady ? (g.camPitch - 0.38) * 0.35 : Math.sin(elapsedAccum * 1.4) * 0.03,
            8,
            delta
          );
          playerRig.headGroup.rotation.y = THREE.MathUtils.damp(
            playerRig.headGroup.rotation.y,
            gunReady ? 0 : Math.sin(elapsedAccum * 0.7) * 0.12,
            6,
            delta
          );
        }
        if (!g.playerGrounded) {
          playerRig.leftLeg.rotation.x = -0.52;
          playerRig.rightLeg.rotation.x = 0.24;
          playerRig.leftKnee.rotation.x = 0.85;
          playerRig.rightKnee.rotation.x = 0.45;
          if (!gunReady) {
            playerRig.leftArm.rotation.x = -0.82;
            playerRig.leftElbow.rotation.x = -0.55;
            playerRig.rightArm.rotation.x = -0.7;
            playerRig.rightElbow.rotation.x = -0.55;
          }
        }
      }

      // Puddle splash feedback when stepping or driving through mud puddles
      if (moving && elapsedAccum - g.lastSplashTime > 0.55) {
        for (let pi = 0; pi < puddleRigs.length; pi++) {
          const pr = puddleRigs[pi];
          if (Math.hypot(g.playerPos.x - pr.x, g.playerPos.z - pr.z) < pr.radius * puddleWeatherScale) {
            g.lastSplashTime = elapsedAccum;
            pr.splashBoost = 0.95;
            audio.playSplash(drivingCar ? 0.9 : 0.55);
            break;
          }
        }
      }

      // Full Physical World Collisions (buildings, closed doors/gates, interiors, greenhouse, garages, school, gypsy house, junkie house)
      const isPlayerOnFoot =
        !drivingCar &&
        curStats.transport !== 'Трактор на колёсах + телега' &&
        curStats.transport !== 'Телега в тракторе без колёс';
      const isOnBike =
        curStats.transport === 'Велосипед «Аист» (1 колесо)' ||
        curStats.transport === 'Велосипед «Аист» (починен)';
      const colR = !isPlayerOnFoot ? 1.12 : isOnBike ? 0.62 : 0.44;
      const preColX = g.playerPos.x;
      const preColZ = g.playerPos.z;

      if (isPlayerOnFoot) {
        // Selpo interior & walls
        resolveBoxCollision(g.playerPos, colR, -5.0, 5.0, -13.53, -13.27);
        resolveBoxCollision(g.playerPos, colR, -5.03, -4.77, -13.5, -6.5);
        resolveBoxCollision(g.playerPos, colR, 4.77, 5.03, -13.5, -6.5);
        resolveBoxCollision(g.playerPos, colR, -5.0, -1.2, -6.73, -6.47);
        resolveBoxCollision(g.playerPos, colR, 1.2, 5.0, -6.73, -6.47);
        if (!g.selpoDoorOpen && g.sellerAngryTimer <= 0 && curStats.foxQuestState !== 'RESCUING') {
          resolveBoxCollision(g.playerPos, colR, -1.2, 1.2, -6.68, -6.52);
        }
        resolveBoxCollision(g.playerPos, colR, -4.1, -0.5, -12.15, -11.25);
        resolveBoxCollision(g.playerPos, colR, 1.0, 4.0, -12.18, -11.42);
        resolveBoxCollision(g.playerPos, colR, 1.0, 4.0, -9.78, -9.02);
        resolveBoxCollision(g.playerPos, colR, -4.8, -3.4, -9.25, -8.35);

        // Distant Hospital walls, closed hinged door & beds
        resolveRotatedLocalBox(g.playerPos, colR, -74, 10, Math.PI / 2, -5.0, 5.0, -3.53, -3.27);
        resolveRotatedLocalBox(g.playerPos, colR, -74, 10, Math.PI / 2, -5.03, -4.77, -3.5, 3.5);
        resolveRotatedLocalBox(g.playerPos, colR, -74, 10, Math.PI / 2, 4.77, 5.03, -3.5, 3.5);
        resolveRotatedLocalBox(g.playerPos, colR, -74, 10, Math.PI / 2, -5.0, -1.3, 3.27, 3.53);
        resolveRotatedLocalBox(g.playerPos, colR, -74, 10, Math.PI / 2, 1.3, 5.0, 3.27, 3.53);
        if (!g.hospitalDoorOpen) {
          resolveRotatedLocalBox(g.playerPos, colR, -74, 10, Math.PI / 2, -1.3, 1.3, 3.27, 3.53);
        }
        resolveRotatedLocalBox(g.playerPos, colR, -74, 10, Math.PI / 2, -3.55, -2.05, -2.9, -0.7);
        resolveRotatedLocalBox(g.playerPos, colR, -74, 10, Math.PI / 2, 2.05, 3.55, -2.9, -0.7);
        resolveRotatedLocalBox(g.playerPos, colR, -74, 10, Math.PI / 2, -0.8, 0.8, -3.18, -2.52);

        // Protagonist Home walls, closed hinged door & furniture
        resolveBoxCollision(g.playerPos, colR, -18.0, -10.0, -31.28, -31.02);
        resolveBoxCollision(g.playerPos, colR, -18.03, -17.77, -31.25, -24.75);
        resolveBoxCollision(g.playerPos, colR, -10.23, -9.97, -31.25, -24.75);
        resolveBoxCollision(g.playerPos, colR, -18.0, -15.2, -24.98, -24.72);
        resolveBoxCollision(g.playerPos, colR, -12.8, -10.0, -24.98, -24.72);
        if (!g.homeDoorOpen) {
          resolveBoxCollision(g.playerPos, colR, -15.2, -12.8, -24.95, -24.75);
        }
        resolveBoxCollision(g.playerPos, colR, -17.45, -15.75, -30.85, -28.55);
        resolveBoxCollision(g.playerPos, colR, -11.58, -10.62, -30.83, -29.97);
        resolveBoxCollision(g.playerPos, colR, -14.45, -12.95, -30.6, -29.6);
        resolveBoxCollision(g.playerPos, colR, -11.33, -10.37, -27.63, -26.77);

        // Arched Greenhouse walls, closed door, 4 raised beds, rainwater barrel & press table
        resolveBoxCollision(g.playerPos, colR, -25.4, -19.6, -30.28, -30.08);
        resolveBoxCollision(g.playerPos, colR, -25.48, -25.28, -30.2, -25.8);
        resolveBoxCollision(g.playerPos, colR, -19.72, -19.52, -30.2, -25.8);
        resolveBoxCollision(g.playerPos, colR, -25.4, -23.25, -25.92, -25.72);
        resolveBoxCollision(g.playerPos, colR, -21.75, -19.6, -25.92, -25.72);
        if (!g.greenhouseDoorOpen) {
          resolveBoxCollision(g.playerPos, colR, -23.25, -21.75, -25.9, -25.74);
        }
        resolveBoxCollision(g.playerPos, colR, -24.82, -23.08, -29.68, -28.22);
        resolveBoxCollision(g.playerPos, colR, -21.92, -20.18, -29.68, -28.22);
        resolveBoxCollision(g.playerPos, colR, -24.82, -23.08, -27.78, -26.32);
        resolveBoxCollision(g.playerPos, colR, -21.92, -20.18, -27.78, -26.32);
        resolveBoxCollision(g.playerPos, colR, -26.5, -25.4, -28.2, -26.0);

        // Garages at (68, 0, -28)
        resolveBoxCollision(g.playerPos, colR, 60.5, 75.5, -30.78, -30.42);
        resolveBoxCollision(g.playerPos, colR, 60.47, 60.83, -30.75, -25.25);
        resolveBoxCollision(g.playerPos, colR, 75.17, 75.53, -30.75, -25.25);
        resolveBoxCollision(g.playerPos, colR, 65.37, 65.63, -30.6, -25.4);
        resolveBoxCollision(g.playerPos, colR, 70.37, 70.63, -30.6, -25.4);
        if (!g.garageLDoorOpen) {
          resolveBoxCollision(g.playerPos, colR, 60.8, 65.4, -25.45, -25.25);
        }
        if (!g.garageRDoorOpen) {
          resolveBoxCollision(g.playerPos, colR, 70.6, 75.2, -25.45, -25.25);
        }
        resolveBoxCollision(g.playerPos, colR, 61.6, 64.4, -30.2, -29.5);
        resolveBoxCollision(g.playerPos, colR, 71.4, 74.5, -30.3, -29.45);
        resolveBoxCollision(g.playerPos, colR, 66.7, 69.3, -27.95, -27.05);

        // Junkyard Garage (2 Bays) with Homeless Residents
        resolveBoxCollision(g.playerPos, colR, -36.1, -24.2, 28.69, 29.01);
        resolveBoxCollision(g.playerPos, colR, -36.11, -35.79, 28.8, 35.2);
        resolveBoxCollision(g.playerPos, colR, -28.21, -27.89, 28.8, 35.2);
        resolveBoxCollision(g.playerPos, colR, -24.51, -24.19, 28.8, 35.2);
        resolveBoxCollision(g.playerPos, colR, -29.6, -28.6, 29.3, 30.3);
        resolveCircleCollision(g.playerPos, colR, -34.5, 34.85, 0.48);

        // Underground Garage («БК» · Крот at 24, -45.5) — walkable entrance!
        resolveBoxCollision(g.playerPos, colR, 20.2, 27.8, -48.9, -48.55);
        resolveBoxCollision(g.playerPos, colR, 20.2, 20.52, -48.8, -42.5);
        resolveBoxCollision(g.playerPos, colR, 27.48, 27.8, -48.8, -42.5);
        resolveBoxCollision(g.playerPos, colR, 22.3, 25.7, -47.6, -46.6);

        // Distant Police Hideout Shed walls, closed double gates & interior cot/crates
        resolveRotatedLocalBox(g.playerPos, colR, -68, -46, Math.PI / 2, -2.2, 2.2, -2.0, -1.8);
        resolveRotatedLocalBox(g.playerPos, colR, -68, -46, Math.PI / 2, -2.2, -2.0, -2.0, 2.0);
        resolveRotatedLocalBox(g.playerPos, colR, -68, -46, Math.PI / 2, 2.0, 2.2, -2.0, 2.0);
        if (!g.hideoutGatesOpen) {
          resolveRotatedLocalBox(g.playerPos, colR, -68, -46, Math.PI / 2, -1.8, 1.8, 1.88, 2.12);
        }
        resolveRotatedLocalBox(g.playerPos, colR, -68, -46, Math.PI / 2, -1.95, -0.75, -1.8, -0.1);
        resolveRotatedLocalBox(g.playerPos, colR, -68, -46, Math.PI / 2, 0.75, 1.95, -1.8, -0.2);

        // Police Station & SIZO holding cell (-21, 0, 9.8)
        resolveBoxCollision(g.playerPos, colR, -25.6, -16.4, 6.75, 7.08);
        resolveBoxCollision(g.playerPos, colR, -25.65, -25.32, 6.8, 12.8);
        resolveBoxCollision(g.playerPos, colR, -16.68, -16.35, 6.8, 12.8);
        resolveBoxCollision(g.playerPos, colR, -25.6, -23.35, 12.52, 12.84);
        resolveBoxCollision(g.playerPos, colR, -21.65, -16.4, 12.52, 12.84);
        if (!g.policeDoorOpen) {
          resolveBoxCollision(g.playerPos, colR, -23.35, -21.65, 12.56, 12.8);
        }
        resolveBoxCollision(g.playerPos, colR, -25.0, -22.6, 8.15, 9.05);
        resolveBoxCollision(g.playerPos, colR, -20.7, -20.5, 7.0, 11.6);
        resolveBoxCollision(g.playerPos, colR, -18.95, -16.6, 11.5, 11.7);
        if (!g.sizoDoorOpen) {
          resolveBoxCollision(g.playerPos, colR, -20.52, -18.94, 11.5, 11.7);
        }
        resolveBoxCollision(g.playerPos, colR, -18.85, -16.75, 7.12, 7.98);
        resolveBoxCollision(g.playerPos, colR, -18.85, -16.75, 8.97, 9.83);
        resolveCircleCollision(g.playerPos, colR, -17.05, 11.05, 0.24);

        // Forest Crocodile Den far SW (-92, 82)
        resolveBoxCollision(g.playerPos, colR, -95.2, -88.8, 79.25, 79.55);
        resolveBoxCollision(g.playerPos, colR, -95.25, -94.95, 79.4, 84.6);
        resolveBoxCollision(g.playerPos, colR, -89.05, -88.75, 79.4, 84.6);
        resolveBoxCollision(g.playerPos, colR, -94.35, -92.25, 80.32, 81.28);
        resolveCircleCollision(g.playerPos, colR, -89.8, 80.2, 0.44);

        // Abandoned School (68, 0, 42) — walkable interior!
        resolveBoxCollision(g.playerPos, colR, 62.2, 73.8, 38.3, 38.58);
        resolveBoxCollision(g.playerPos, colR, 62.2, 62.48, 38.4, 45.7);
        resolveBoxCollision(g.playerPos, colR, 73.52, 73.8, 38.4, 45.7);
        resolveBoxCollision(g.playerPos, colR, 62.2, 66.85, 45.42, 45.7);
        resolveBoxCollision(g.playerPos, colR, 69.15, 73.8, 45.42, 45.7);

        // Gypsy House (15.6, 0, 86, rotY = PI)
        resolveBoxCollision(g.playerPos, colR, 10.9, 20.3, 89.15, 89.42);
        resolveBoxCollision(g.playerPos, colR, 10.9, 11.16, 82.6, 89.4);
        resolveBoxCollision(g.playerPos, colR, 20.04, 20.3, 82.6, 89.4);
        resolveBoxCollision(g.playerPos, colR, 10.9, 14.65, 82.58, 82.86);
        resolveBoxCollision(g.playerPos, colR, 16.55, 20.3, 82.58, 82.86);

        // Abandoned Junkie House (-54, 0, 47, rotY = PI)
        resolveBoxCollision(g.playerPos, colR, -57.6, -50.4, 49.58, 49.82);
        resolveBoxCollision(g.playerPos, colR, -57.6, -57.38, 44.2, 49.8);
        resolveBoxCollision(g.playerPos, colR, -50.62, -50.4, 44.2, 49.8);
        resolveBoxCollision(g.playerPos, colR, -57.6, -54.9, 44.2, 44.42);
        resolveBoxCollision(g.playerPos, colR, -53.1, -50.4, 44.2, 44.42);

        // Small Walkable Town Bank (-31, 0, -5.2)
        resolveBoxCollision(g.playerPos, colR, -35.0, -27.0, -8.38, -8.1);
        resolveBoxCollision(g.playerPos, colR, -35.0, -34.72, -8.3, -2.1);
        resolveBoxCollision(g.playerPos, colR, -27.28, -27.0, -8.3, -2.1);
        resolveBoxCollision(g.playerPos, colR, -35.0, -32.0, -2.36, -2.08);
        resolveBoxCollision(g.playerPos, colR, -30.0, -27.0, -2.36, -2.08);
        if (!g.bankDoorOpen) {
          resolveBoxCollision(g.playerPos, colR, -32.0, -30.0, -2.34, -2.1);
        }
        resolveBoxCollision(g.playerPos, colR, -33.1, -28.9, -7.1, -6.2);

        // Uncle Vasya's Separate Repair Garage (40, 0, -45.5)
        resolveBoxCollision(g.playerPos, colR, 36.1, 43.9, -48.6, -48.25);
        resolveBoxCollision(g.playerPos, colR, 36.1, 36.4, -48.5, -42.5);
        resolveBoxCollision(g.playerPos, colR, 43.6, 43.9, -48.5, -42.5);
        resolveCircleCollision(g.playerPos, colR, 38.65, -45.7, 0.25);
        resolveCircleCollision(g.playerPos, colR, 41.35, -45.7, 0.25);

        // Far-South Outskirt Derelict Houses (-34, 108) & (-12, 114)
        resolveBoxCollision(g.playerPos, colR, -37.2, -30.8, 105.4, 110.6);
        resolveBoxCollision(g.playerPos, colR, -15.2, -8.8, 111.4, 116.6);

        // Sergey Skyline Trashed House (-68, 0, 47, rotY = PI) — walkable interior!
        resolveBoxCollision(g.playerPos, colR, -71.2, -64.8, 49.48, 49.72);
        resolveBoxCollision(g.playerPos, colR, -71.2, -70.98, 44.3, 49.7);
        resolveBoxCollision(g.playerPos, colR, -65.02, -64.8, 44.3, 49.7);
        resolveBoxCollision(g.playerPos, colR, -71.2, -68.8, 44.3, 44.52);
        resolveBoxCollision(g.playerPos, colR, -67.2, -64.8, 44.3, 44.52);
        if (!g.sergeyNpc.doorOpen) {
          resolveBoxCollision(g.playerPos, colR, -68.8, -67.2, 44.3, 44.52);
        }
        resolveBoxCollision(g.playerPos, colR, -69.6, -67.9, 48.2, 49.1);
        resolveBoxCollision(g.playerPos, colR, -69.05, -68.45, 47.55, 48.1);
        resolveBoxCollision(g.playerPos, colR, -66.5, -65.2, 47.25, 49.35);

        // 4 Outskirt Row Garages (-42, 0, 84, rotY = PI / 2) — bays 2 & 3 openable!
        resolveRotatedLocalBox(g.playerPos, colR, -42, 84, Math.PI / 2, -7.5, 7.5, -2.6, -2.35);
        resolveRotatedLocalBox(g.playerPos, colR, -42, 84, Math.PI / 2, -7.5, -7.25, -2.6, 2.6);
        resolveRotatedLocalBox(g.playerPos, colR, -42, 84, Math.PI / 2, -3.72, -3.48, -2.6, 2.6);
        resolveRotatedLocalBox(g.playerPos, colR, -42, 84, Math.PI / 2, -0.12, 0.12, -2.6, 2.6);
        resolveRotatedLocalBox(g.playerPos, colR, -42, 84, Math.PI / 2, 3.48, 3.72, -2.6, 2.6);
        resolveRotatedLocalBox(g.playerPos, colR, -42, 84, Math.PI / 2, 7.25, 7.5, -2.6, 2.6);
        resolveRotatedLocalBox(g.playerPos, colR, -42, 84, Math.PI / 2, -7.4, -3.6, 2.38, 2.6);
        resolveRotatedLocalBox(g.playerPos, colR, -42, 84, Math.PI / 2, 3.6, 7.4, 2.38, 2.6);
        if (!g.outskirtGarage1Open) {
          resolveRotatedLocalBox(g.playerPos, colR, -42, 84, Math.PI / 2, -3.55, -0.1, 2.38, 2.6);
        }
        if (!g.outskirtGarage2Open) {
          resolveRotatedLocalBox(g.playerPos, colR, -42, 84, Math.PI / 2, 0.1, 3.55, 2.38, 2.6);
        }
        resolveRotatedLocalBox(g.playerPos, colR, -42, 84, Math.PI / 2, -2.9, -0.7, -2.3, -1.5);
        resolveRotatedLocalBox(g.playerPos, colR, -42, 84, Math.PI / 2, 0.75, 2.85, -2.3, -1.4);

        // Pisklya's Puked-Up House (-56.0, 0, -6.5) — walkable interior!
        resolveBoxCollision(g.playerPos, colR, -59.3, -52.7, -9.25, -8.95);
        resolveBoxCollision(g.playerPos, colR, -59.3, -58.95, -9.2, -3.8);
        resolveBoxCollision(g.playerPos, colR, -53.05, -52.7, -9.2, -3.8);
        resolveBoxCollision(g.playerPos, colR, -59.3, -56.62, -4.05, -3.75);
        resolveBoxCollision(g.playerPos, colR, -55.38, -52.7, -4.05, -3.75);
        if (!g.pisklya.doorOpen) {
          resolveBoxCollision(g.playerPos, colR, -56.62, -55.38, -4.02, -3.78);
        }
        resolveBoxCollision(g.playerPos, colR, -57.05, -54.95, -8.75, -7.8);

        // Outskirts Walk-In Electrician Booth (101.5, 0, -44.8), Hydro-Transformer (109.5, 0, -45.5), Vodokanal (61, 0, 29.5), Burst Pipe (50.6, 0, 53.5) & Proletarka Buildings
        resolveBoxCollision(g.playerPos, colR, 99.3, 103.7, -46.75, -46.45);
        resolveBoxCollision(g.playerPos, colR, 99.3, 99.55, -46.7, -42.9);
        resolveBoxCollision(g.playerPos, colR, 103.45, 103.7, -46.7, -42.9);
        resolveBoxCollision(g.playerPos, colR, 99.3, 100.05, -43.1, -42.85);
        resolveBoxCollision(g.playerPos, colR, 101.25, 103.7, -43.1, -42.85);
        if (!g.electricianDoorOpen) {
          resolveBoxCollision(g.playerPos, colR, 100.05, 101.25, -43.08, -42.88);
        }
        resolveBoxCollision(g.playerPos, colR, 101.32, 103.18, -45.71, -44.79);
        resolveBoxCollision(g.playerPos, colR, 99.7, 101.0, -46.55, -46.1);

        resolveBoxCollision(g.playerPos, colR, 106.9, 112.1, -47.7, -43.3);
        resolveBoxCollision(g.playerPos, colR, 58.1, 63.4, 27.55, 31.45);
        resolveBoxCollision(g.playerPos, colR, 63.5, 65.15, 28.0, 31.4);
        resolveBoxCollision(g.playerPos, colR, 59.5, 61.8, 26.35, 27.45);
        resolveBoxCollision(g.playerPos, colR, 49.4, 51.8, 51.6, 55.4);
        resolveCircleCollision(g.playerPos, colR, 116, 91, 2.2);
        resolveBoxCollision(g.playerPos, colR, 115.4, 120.6, 109.5, 113.5);
        resolveBoxCollision(g.playerPos, colR, 138.0, 144.0, 91.2, 96.8);
        resolveBoxCollision(g.playerPos, colR, 155.8, 162.2, 108.8, 114.2);
        resolveBoxCollision(g.playerPos, colR, 172.8, 179.2, 108.8, 114.2);

        // 2nd Drug Den («Наркопритон Пролетарка-2» at 192, 0, 93) — walkable interior!
        resolveBoxCollision(g.playerPos, colR, 188.6, 195.4, 90.2, 90.45);
        resolveBoxCollision(g.playerPos, colR, 188.6, 188.85, 90.2, 95.8);
        resolveBoxCollision(g.playerPos, colR, 195.15, 195.4, 90.2, 95.8);
        resolveBoxCollision(g.playerPos, colR, 188.6, 191.38, 95.55, 95.8);
        resolveBoxCollision(g.playerPos, colR, 192.62, 195.4, 95.55, 95.8);
        if (!g.proletarkaPritonDoorOpen) {
          resolveBoxCollision(g.playerPos, colR, 191.38, 192.62, 95.58, 95.8);
        }
        resolveBoxCollision(g.playerPos, colR, 192.5, 194.3, 90.9, 91.8);
      } else {
        // Driving cars/tractor: keep out of building footprints
        resolveBoxCollision(g.playerPos, colR, -5.2, 5.2, -13.7, -6.3);
        resolveBoxCollision(g.playerPos, colR, -77.7, -70.3, 4.8, 15.2);
        resolveBoxCollision(g.playerPos, colR, -18.2, -9.8, -31.4, -24.6);
        resolveBoxCollision(g.playerPos, colR, -25.6, -19.4, -30.3, -25.7);
        resolveBoxCollision(g.playerPos, colR, 60.4, 75.6, -30.8, -25.2);
        resolveBoxCollision(g.playerPos, colR, -36.2, -24.2, 28.7, 35.5);
        resolveBoxCollision(g.playerPos, colR, -25.7, -16.3, 6.7, 12.9);
        resolveRotatedLocalBox(g.playerPos, colR, -68, -46, Math.PI / 2, -2.25, 2.25, -2.05, 2.05);
        resolveBoxCollision(g.playerPos, colR, -95.3, -88.7, 79.2, 84.8);
        resolveBoxCollision(g.playerPos, colR, 62.1, 73.9, 38.2, 45.8);
        resolveBoxCollision(g.playerPos, colR, 10.8, 20.4, 82.4, 89.6);
        resolveBoxCollision(g.playerPos, colR, -57.7, -50.3, 44.1, 49.9);
        resolveBoxCollision(g.playerPos, colR, -71.3, -64.7, 44.1, 49.9);
        resolveBoxCollision(g.playerPos, colR, -35.1, -26.9, -8.4, -2.0);
        resolveBoxCollision(g.playerPos, colR, 36.0, 44.0, -48.6, -44.0);
        resolveBoxCollision(g.playerPos, colR, 20.1, 27.9, -49.2, -43.5);
        resolveBoxCollision(g.playerPos, colR, -37.3, -30.7, 105.3, 110.7);
        resolveBoxCollision(g.playerPos, colR, -15.3, -8.7, 111.3, 116.7);
        resolveBoxCollision(g.playerPos, colR, -44.7, -39.4, 76.4, 91.6);
        resolveBoxCollision(g.playerPos, colR, -59.4, -52.6, -9.3, -3.7);
        resolveBoxCollision(g.playerPos, colR, 106.8, 112.2, -47.8, -43.2);
        resolveBoxCollision(g.playerPos, colR, 99.2, 103.8, -46.8, -42.8);
        resolveBoxCollision(g.playerPos, colR, 57.2, 65.2, 26.2, 31.6);
        resolveBoxCollision(g.playerPos, colR, 49.4, 51.8, 51.6, 55.4);
        resolveCircleCollision(g.playerPos, colR, 116, 91, 2.3);
        resolveBoxCollision(g.playerPos, colR, 115.3, 120.7, 109.4, 113.6);
        resolveBoxCollision(g.playerPos, colR, 137.9, 144.1, 91.1, 96.9);
        resolveBoxCollision(g.playerPos, colR, 155.7, 162.3, 108.7, 114.3);
        resolveBoxCollision(g.playerPos, colR, 172.7, 179.3, 108.7, 114.3);
        resolveBoxCollision(g.playerPos, colR, 188.5, 195.5, 90.1, 95.9);
      }

      // Car Wash gantry posts (open center bay 91..96 for driving inside!)
      resolveCircleCollision(g.playerPos, colR, 90.4, 49.7, 0.25);
      resolveCircleCollision(g.playerPos, colR, 96.6, 49.7, 0.25);
      resolveCircleCollision(g.playerPos, colR, 90.4, 55.3, 0.25);
      resolveCircleCollision(g.playerPos, colR, 96.6, 55.3, 0.25);

      // Keep cars/players out of deep Carp Lake center (allow pier at x=62.5..65.5, z=82.5..90.2)
      const onLakePier = g.playerPos.x >= 62.5 && g.playerPos.x <= 65.5 && g.playerPos.z >= 82.0 && g.playerPos.z <= 90.2;
      if (!onLakePier) {
        const ldx = (g.playerPos.x - 64) / 16.5;
        const ldz = (g.playerPos.z - 96) / 10.8;
        const lDist = Math.hypot(ldx, ldz);
        if (lDist > 0.001 && lDist < 1.0) {
          g.playerPos.x = 64 + (ldx / lDist) * 16.6;
          g.playerPos.z = 96 + (ldz / lDist) * 10.9;
        }
      }

      // Extra Dump Yard rusted car hulls (-21, 0, 48, rotY = PI/2)
      resolveBoxCollision(g.playerPos, colR, -23.9, -21.5, 42.5, 46.5);
      resolveBoxCollision(g.playerPos, colR, -24.7, -22.2, 49.5, 53.5);

      // Wagon Depot walls & freight wagon (moved north onto branch rail spur at z=-63)
      resolveBoxCollision(g.playerPos, colR, -3.75, 7.75, -66.38, -66.02);
      resolveBoxCollision(g.playerPos, colR, -3.78, -3.42, -66.2, -59.8);
      resolveBoxCollision(g.playerPos, colR, 7.42, 7.78, -66.2, -59.8);
      resolveBoxCollision(g.playerPos, colR, -3.1, 4.1, -61.1, -58.5);

      // Villager Cottages (all 5) + Blacksmith Forge/Anvil
      for (let i = 0; i < cottageConfigs.length; i++) {
        const cfg = cottageConfigs[i];
        resolveRotatedLocalBox(g.playerPos, colR, cfg.pos[0], cfg.pos[2], cfg.rotY, -2.8, 2.8, -2.6, 2.6);
      }
      resolveBoxCollision(g.playerPos, colR, 37.7, 40.4, 22.5, 24.0);

      // Distant Auto Salon posts & booth
      resolveCircleCollision(g.playerPos, colR, 71.8, -50.8, 0.16);
      resolveCircleCollision(g.playerPos, colR, 80.2, -50.8, 0.16);
      resolveCircleCollision(g.playerPos, colR, 71.8, -45.2, 0.16);
      resolveCircleCollision(g.playerPos, colR, 80.2, -45.2, 0.16);
      resolveBoxCollision(g.playerPos, colR, 72.0, 73.8, -46.9, -45.9);

      // Bus Stop walls & bench (East side 34, 13.3)
      resolveRotatedLocalBox(g.playerPos, colR, 34, 13.3, 0, -2.4, 2.4, -1.2, -1.0);
      resolveRotatedLocalBox(g.playerPos, colR, 34, 13.3, 0, -2.4, -2.2, -1.1, 1.1);
      resolveRotatedLocalBox(g.playerPos, colR, 34, 13.3, 0, 2.2, 2.4, -1.1, 1.1);
      resolveRotatedLocalBox(g.playerPos, colR, 34, 13.3, 0, -1.8, 1.8, -0.95, -0.35);

      // Abandoned ZIL-130 Truck on M-4 Highway East shoulder
      resolveRotatedLocalBox(g.playerPos, colR, 104, 55.6, -0.35, -1.25, 1.25, -3.35, 3.25);

      // M-4 Highway Guardrails
      for (let i = 0; i < guardrailSegments.length; i++) {
        const [gx, gz, gw] = guardrailSegments[i];
        resolveBoxCollision(g.playerPos, colR, gx - gw / 2, gx + gw / 2, gz - 0.14, gz + 0.14);
      }

      // Bogdan Bus solid collision + knockdown if moving fast into player!
      const prevPlayerX = g.playerPos.x;
      const prevPlayerZ = g.playerPos.z;
      resolveRotatedLocalBox(g.playerPos, colR, g.busPos.x, g.busPos.z, g.busYaw, -1.25, 1.25, -3.95, 3.95);
      if (
        !dead &&
        g.busState !== 'STOPPED' &&
        isPlayerOnFoot &&
        (g.playerPos.x !== prevPlayerX || g.playerPos.z !== prevPlayerZ) &&
        elapsedAccum - g.lastBusHit > 2.2
      ) {
        g.lastBusHit = elapsedAccum;
        g.knockdownTimer = 0.75;
        g.damageFlashVal = 0.85;
        if (damageOverlayRef.current) damageOverlayRef.current.style.opacity = '0.85';
        audio.playBusHorn();
        audio.playStoneHit();
        setStats((s) => ({ ...s, hp: Math.max(0, s.hp - 20) }));
        setStatusToast('Тебя сбил автобус «Богдан» #404 (-20 HP)! Смотри по сторонам!');
      }

      // ATM («Села-дала Банк»), Selpo Bench, Fence (34, -32) & Dumpster (6.2, -3.2)
      resolveBoxCollision(g.playerPos, colR, -6.68, -5.72, -4.78, -4.02);
      resolveBoxCollision(g.playerPos, colR, -4.18, -2.22, -4.98, -4.22);
      resolveBoxCollision(g.playerPos, colR, 30.7, 37.3, -32.2, -31.8);
      resolveBoxCollision(g.playerPos, colR, 4.82, 7.58, -4.1, -2.3);

      // Solid Hay Bales Collision
      for (let hb = 0; hb < g.hayBales.length; hb++) {
        if (!g.hayBales[hb].taken) {
          resolveCircleCollision(g.playerPos, colR, g.hayBales[hb].pos.x, g.hayBales[hb].pos.z, 0.95);
        }
      }

      // Street Lamps, Utility Poles, Birch Trees, Forest Bushes, Barrels/Crates
      for (let i = 0; i < lampCoords.length; i++) {
        resolveCircleCollision(g.playerPos, colR, lampCoords[i][0], lampCoords[i][1], 0.18);
      }
      for (let i = 0; i < poleCoords.length; i++) {
        resolveCircleCollision(g.playerPos, colR, poleCoords[i][0], poleCoords[i][1], 0.2);
      }
      for (let i = 0; i < birchCoords.length; i++) {
        resolveCircleCollision(g.playerPos, colR, birchCoords[i][0], birchCoords[i][1], 0.28 * birchCoords[i][2]);
      }
      for (let i = 0; i < bushCoords.length; i++) {
        resolveCircleCollision(g.playerPos, colR, bushCoords[i][0], bushCoords[i][1], 0.55 * bushCoords[i][2]);
      }
      for (let i = 0; i < clutterCoords.length; i++) {
        resolveBoxCollision(
          g.playerPos,
          colR,
          clutterCoords[i][0] - 0.42,
          clutterCoords[i][0] + 1.42,
          clutterCoords[i][1] - 0.42,
          clutterCoords[i][1] + 0.62
        );
      }

      // AZS Gas Station Pumps, Booth & Pillars (84, 53.5)
      resolveBoxCollision(g.playerPos, colR, 80.7, 87.3, 53.1, 54.4);
      resolveBoxCollision(g.playerPos, colR, 82.2, 85.8, 49.6, 52.3);
      resolveCircleCollision(g.playerPos, colR, 80.2, 53.7, 0.22);
      resolveCircleCollision(g.playerPos, colR, 87.8, 53.7, 0.22);

      // Street Snack Kiosk «Газява и Хрумки» (20.5, 12.6)
      resolveBoxCollision(g.playerPos, colR, 18.8, 22.2, 11.3, 13.9);

      // Village Concert Arena Stage & Crowd Barrier (96, 22)
      resolveBoxCollision(g.playerPos, colR, 90.5, 101.5, 14.8, 21.2);
      resolveBoxCollision(g.playerPos, colR, 91.8, 100.2, 22.1, 22.7);

      // Pine Forest Tree Trunks
      for (let i = 0; i < pineCoords.length; i++) {
        resolveCircleCollision(g.playerPos, colR, pineCoords[i][0], pineCoords[i][1], 0.3 * pineCoords[i][2]);
      }

      // Patrolling Ambulance Solid Collision
      resolveRotatedLocalBox(g.playerPos, colR, g.ambulance.pos.x, g.ambulance.pos.z, g.ambulance.yaw, -1.05, 1.05, -2.45, 2.85);

      // Parked Vehicles Collision (skip whichever vehicle the player is driving)
      if (!drivingLada) {
        resolveRotatedLocalBox(g.playerPos, colR, g.ladaPos.x, g.ladaPos.z, g.ladaYaw, -0.95, 0.95, -2.18, 2.18);
      }
      if (!drivingLada2107) {
        resolveRotatedLocalBox(g.playerPos, colR, g.lada2107Pos.x, g.lada2107Pos.z, g.lada2107Yaw, -0.94, 0.94, -2.14, 2.14);
      }
      if (!drivingSolaris) {
        resolveRotatedLocalBox(g.playerPos, colR, g.solarisPos.x, g.solarisPos.z, g.solarisYaw, -0.94, 0.94, -2.16, 2.16);
      }
      if (!drivingNiva) {
        resolveRotatedLocalBox(g.playerPos, colR, g.nivaPos.x, g.nivaPos.z, g.nivaYaw, -0.92, 0.92, -1.9, 1.9);
      }
      if (!drivingBmw) {
        resolveRotatedLocalBox(g.playerPos, colR, g.bmwPos.x, g.bmwPos.z, g.bmwYaw, -0.95, 0.95, -2.25, 2.25);
      }
      if (!drivingLanos) {
        resolveRotatedLocalBox(g.playerPos, colR, g.lanosPos.x, g.lanosPos.z, g.lanosYaw, -0.94, 0.94, -2.14, 2.14);
      }
      if (!drivingVaz2109) {
        resolveRotatedLocalBox(g.playerPos, colR, g.vaz2109Pos.x, g.vaz2109Pos.z, g.vaz2109Yaw, -0.92, 0.92, -2.06, 2.06);
      }
      if (!drivingVaz2110) {
        resolveRotatedLocalBox(g.playerPos, colR, g.vaz2110Pos.x, g.vaz2110Pos.z, g.vaz2110Yaw, -0.94, 0.94, -2.14, 2.14);
      }
      if (
        curStats.transport !== 'Трактор на колёсах + телега' &&
        curStats.transport !== 'Телега в тракторе без колёс'
      ) {
        resolveRotatedLocalBox(g.playerPos, colR, tractor00.position.x, tractor00.position.z, tractor00.rotation.y, -1.05, 1.05, -2.1, 1.85);
        resolveRotatedLocalBox(g.playerPos, colR, tractor00.position.x, tractor00.position.z, tractor00.rotation.y, -1.02, 1.02, -5.4, -2.8);
      }
      if (!isOnBike) {
        resolveRotatedLocalBox(
          g.playerPos,
          colR,
          aistBike.group.position.x,
          aistBike.group.position.z,
          aistBike.group.rotation.y,
          -0.25,
          0.25,
          -0.75,
          0.75
        );
      }

      // Vehicle-to-Obstacle Crash Damage + Vehicle-to-NPC Damage & Wanted Stars
      if (drivingCar && activeVehKey) {
        const colDelta = Math.hypot(g.playerPos.x - preColX, g.playerPos.z - preColZ);
        if (colDelta > 0.08 && Math.abs(g.carSpeed) > 8.5 && elapsedAccum - g.lastCarCrashTime > 0.7) {
          g.lastCarCrashTime = elapsedAccum;
          const crashDmg = Math.round(Math.min(28, Math.abs(g.carSpeed) * 1.15));
          const veh = g.vehicles[activeVehKey];
          veh.hp = Math.max(0, veh.hp - crashDmg);
          g.carSpeed *= 0.25;
          audio.playBikeCrash();
          setStatusToast(
            veh.hp <= 0
              ? `КРАШ (-${crashDmg} HP авто)! Двигатель задымился и заглох! Чини ремкомплектом [X] или у Дяди Васи!`
              : `ДТП (-${crashDmg}% прочности авто, осталось ${veh.hp}% HP)!`
          );
        }
      }
      if ((drivingCar || curStats.transport === 'Трактор на колёсах + телега') && Math.abs(g.carSpeed) > 4.2 && !dead) {
        const carHitDmg = Math.round(Math.abs(g.carSpeed) * 4.2);
        // Player Car hitting Schoolboys on PitBikes
        for (let pi = 0; pi < g.pitBikeRiders.length; pi++) {
          const rider = g.pitBikeRiders[pi];
          if (rider.state === 'RIDING' && Math.hypot(g.playerPos.x - rider.pos.x, g.playerPos.z - rider.pos.z) < 1.85) {
            const pDmg = Math.max(20, Math.round(Math.abs(g.carSpeed) * 3.6));
            rider.hp = Math.max(0, rider.hp - pDmg);
            rider.state = 'FLYING';
            rider.ditchCrash = false;
            rider.permanentlyDown = false;
            rider.downTimer = 14.5;
            rider.looted = false;
            rider.riderPos.set(rider.pos.x, 0.9, rider.pos.z);
            rider.riderVel.set(Math.sin(g.playerYaw) * 6.5, 6.2, Math.cos(g.playerYaw) * 6.5);
            if (activeVehKey) {
              g.vehicles[activeVehKey].hp = Math.max(0, g.vehicles[activeVehKey].hp - 6);
            }
            audio.playBikeCrash();
            setStatusToast(`Снес ${rider.name} на питбайке (-6% HP авто)!`);
          }
        }
        const pushFromCar = (p: THREE.Vector3) => {
          const dx = p.x - g.playerPos.x;
          const dz = p.z - g.playerPos.z;
          const d = Math.max(0.1, Math.hypot(dx, dz));
          p.x += (dx / d) * 1.3;
          p.z += (dz / d) * 1.3;
        };
        const spawnHitFx = (p: THREE.Vector3) => {
          audio.playMeleeHit();
          for (let pk = 0; pk < 5; pk++) {
            g.hitParticles.push({
              pos: new THREE.Vector3(p.x, 1.1, p.z),
              vel: new THREE.Vector3((Math.random() - 0.5) * 6, 2 + Math.random() * 2.5, (Math.random() - 0.5) * 6),
              life: 0.45,
            });
          }
        };

        if (!curStats.grishaDefeated && Math.hypot(g.playerPos.x - g.grishaPos.x, g.playerPos.z - g.grishaPos.z) < 2.05) {
          g.grishaHp = Math.max(0, g.grishaHp - carHitDmg);
          setGrishaHpUI(g.grishaHp);
          pushFromCar(g.grishaPos);
          spawnHitFx(g.grishaPos);
          if (g.grishaHp <= 0) {
            defeatGrishaPermanently('Наезд авто');
          } else {
            setStats((s) => ({ ...s, wantedStars: Math.min(5, Math.max(s.wantedStars + 1, 3)) as 0 | 1 | 2 | 3 | 4 | 5 }));
            setStatusToast(`Сбил участкового Гришу (${g.grishaHp}/150 HP)!`);
          }
        }
        if (!curStats.sellerDefeated && Math.hypot(g.playerPos.x - g.sellerPos.x, g.playerPos.z - g.sellerPos.z) < 1.95) {
          g.sellerHp = Math.max(0, g.sellerHp - carHitDmg);
          setSellerHpUI(g.sellerHp);
          pushFromCar(g.sellerPos);
          spawnHitFx(g.sellerPos);
          if (g.sellerHp <= 0) defeatSellerPermanently('Наезд авто');
          else {
            setStats((s) => ({ ...s, wantedStars: Math.min(5, Math.max(s.wantedStars + 1, 2)) as 0 | 1 | 2 | 3 | 4 | 5 }));
            setStatusToast(`Сбил Тётю Любу (${g.sellerHp}/120 HP)!`);
          }
        }

        for (let hi = 0; hi < cachedCarHitList.length; hi++) {
          const { n, police, civ, reward } = cachedCarHitList[hi];
          if (!n.defeated && elapsedAccum - n.lastCarHit > 0.75 && Math.hypot(g.playerPos.x - n.pos.x, g.playerPos.z - n.pos.z) < 1.95) {
            n.lastCarHit = elapsedAccum;
            n.hp = Math.max(0, n.hp - carHitDmg);
            pushFromCar(n.pos);
            spawnHitFx(n.pos);
            if ('hostile' in n) (n as { hostile: boolean }).hostile = true;
            if (n.hp <= 0) {
              n.defeated = true;
              n.reviveTimer = 32;
              audio.playCash();
              setStats((s) => ({
                ...s,
                rubles: s.rubles + reward,
                wantedStars: (civ || police
                  ? Math.min(5, Math.max(s.wantedStars + 1, police ? 4 : 1))
                  : s.wantedStars) as 0 | 1 | 2 | 3 | 4 | 5,
              }));
              setStatusToast(
                civ || police
                  ? `Сбил насмерть: ${n.name} (+${reward} ₽)! Розыск вырос!`
                  : `Переехал ${n.name} (+${reward} ₽)!`
              );
            } else if (civ || police) {
              setStats((s) => ({
                ...s,
                wantedStars: Math.min(5, Math.max(s.wantedStars + 1, police ? 3 : 1)) as 0 | 1 | 2 | 3 | 4 | 5,
              }));
              setStatusToast(`ДТП: сбил ${n.name} (${n.hp}/${n.maxHp} HP)! Полиция выдала розыск!`);
            } else {
              setStatusToast(`Сбил ${n.name} (${n.hp}/${n.maxHp} HP)!`);
            }
          }
        }
      }

      if (g.sellerAngryTimer > 0) g.selpoDoorOpen = true;
      selpo.doorPivot.rotation.y = THREE.MathUtils.damp(
        selpo.doorPivot.rotation.y,
        g.selpoDoorOpen ? -Math.PI * 0.52 : 0,
        10,
        delta
      );
      playerHome.doorPivot.rotation.y = THREE.MathUtils.damp(
        playerHome.doorPivot.rotation.y,
        g.homeDoorOpen ? -Math.PI * 0.55 : 0,
        10,
        delta
      );
      hospital.doorPivot.rotation.y = THREE.MathUtils.damp(
        hospital.doorPivot.rotation.y,
        g.hospitalDoorOpen ? -Math.PI * 0.55 : 0,
        10,
        delta
      );
      hideoutShed.gatePivotL.rotation.y = THREE.MathUtils.damp(
        hideoutShed.gatePivotL.rotation.y,
        g.hideoutGatesOpen ? -Math.PI * 0.62 : 0,
        8,
        delta
      );
      hideoutShed.gatePivotR.rotation.y = THREE.MathUtils.damp(
        hideoutShed.gatePivotR.rotation.y,
        g.hideoutGatesOpen ? Math.PI * 0.62 : 0,
        8,
        delta
      );
      greenhouse.doorPivot.rotation.y = THREE.MathUtils.damp(
        greenhouse.doorPivot.rotation.y,
        g.greenhouseDoorOpen ? -Math.PI * 0.58 : 0,
        10,
        delta
      );
      garages.doorPivotL.rotation.y = THREE.MathUtils.damp(
        garages.doorPivotL.rotation.y,
        g.garageLDoorOpen ? -Math.PI * 0.62 : 0,
        8,
        delta
      );
      garages.doorPivotR.rotation.y = THREE.MathUtils.damp(
        garages.doorPivotR.rotation.y,
        g.garageRDoorOpen ? -Math.PI * 0.62 : 0,
        8,
        delta
      );
      policeStation.doorPivot.rotation.y = THREE.MathUtils.damp(
        policeStation.doorPivot.rotation.y,
        g.policeDoorOpen ? -Math.PI * 0.56 : 0,
        10,
        delta
      );
      policeStation.cellDoorPivot.rotation.y = THREE.MathUtils.damp(
        policeStation.cellDoorPivot.rotation.y,
        g.sizoDoorOpen ? Math.PI * 0.62 : 0,
        9,
        delta
      );
      abandonedSchool.doorPivot.rotation.y = -Math.PI * 0.55;
      gypsyHouse.doorPivot.rotation.y = -Math.PI * 0.55;
      junkieHouse.doorPivot.rotation.y = -Math.PI * 0.55;
      villageBank.doorPivot.rotation.y = THREE.MathUtils.damp(
        villageBank.doorPivot.rotation.y,
        g.bankDoorOpen ? -Math.PI * 0.56 : 0,
        10,
        delta
      );
      sergeyHouse.doorPivot.rotation.y = THREE.MathUtils.damp(
        sergeyHouse.doorPivot.rotation.y,
        g.sergeyNpc.doorOpen ? -Math.PI * 0.56 : 0,
        10,
        delta
      );
      outskirtGarages.doorPivot1.rotation.y = THREE.MathUtils.damp(
        outskirtGarages.doorPivot1.rotation.y,
        g.outskirtGarage1Open ? -Math.PI * 0.62 : 0,
        8,
        delta
      );
      outskirtGarages.doorPivot2.rotation.y = THREE.MathUtils.damp(
        outskirtGarages.doorPivot2.rotation.y,
        g.outskirtGarage2Open ? -Math.PI * 0.62 : 0,
        8,
        delta
      );

      // Blinking Police Station beacons + PointLights at night or when wanted
      const beaconOn = curStats.wantedStars > 0 || isNight;
      const blinkRed = beaconOn && Math.sin(elapsedAccum * 12) > 0;
      (policeStation.beaconRed.material as THREE.MeshStandardMaterial).emissiveIntensity = blinkRed ? 2.2 : 0.25;
      (policeStation.beaconBlue.material as THREE.MeshStandardMaterial).emissiveIntensity =
        beaconOn && !blinkRed ? 2.2 : 0.25;
      policeStation.beaconRedLight.intensity = blinkRed ? 14 : 0;
      policeStation.beaconBlueLight.intensity = beaconOn && !blinkRed ? 14 : 0;

      // Walkable Interiors
      const insideSelpo =
        g.playerPos.x >= -5.1 && g.playerPos.x <= 5.1 && g.playerPos.z >= -13.6 && g.playerPos.z <= -6.4;
      selpo.roofGroup.visible = !insideSelpo;

      const insideHospital =
        g.playerPos.x >= -77.6 && g.playerPos.x <= -70.4 && g.playerPos.z >= 4.8 && g.playerPos.z <= 15.2;
      hospital.roofGroup.visible = !insideHospital;

      const insideHome =
        g.playerPos.x >= -18.1 && g.playerPos.x <= -9.9 && g.playerPos.z >= -31.3 && g.playerPos.z <= -24.7;
      playerHome.roofGroup.visible = !insideHome;

      const insidePolice =
        g.playerPos.x >= -25.7 && g.playerPos.x <= -16.3 && g.playerPos.z >= 6.7 && g.playerPos.z <= 12.9;
      policeStation.roofGroup.visible = !insidePolice;

      const insideHideout =
        g.playerPos.x >= -70.1 && g.playerPos.x <= -65.9 && g.playerPos.z >= -48.2 && g.playerPos.z <= -43.8;
      hideoutShed.roofGroup.visible = !insideHideout;

      const insideGreenhouse =
        g.playerPos.x >= -25.4 && g.playerPos.x <= -19.6 && g.playerPos.z >= -30.2 && g.playerPos.z <= -25.8;
      greenhouse.roofGroup.visible = !insideGreenhouse;

      const insideSchool =
        g.playerPos.x >= 62.2 && g.playerPos.x <= 73.8 && g.playerPos.z >= 38.3 && g.playerPos.z <= 45.7;
      abandonedSchool.roofGroup.visible = !insideSchool;

      const insideGypsy =
        g.playerPos.x >= 10.9 && g.playerPos.x <= 20.3 && g.playerPos.z >= 82.6 && g.playerPos.z <= 89.4;
      gypsyHouse.roofGroup.visible = !insideGypsy;

      const insideJunkieHouse =
        g.playerPos.x >= -57.6 && g.playerPos.x <= -50.4 && g.playerPos.z >= 44.2 && g.playerPos.z <= 49.8;
      junkieHouse.roofGroup.visible = !insideJunkieHouse;

      const insideSergey =
        g.playerPos.x >= -71.1 && g.playerPos.x <= -64.9 && g.playerPos.z >= 44.3 && g.playerPos.z <= 49.7;
      sergeyHouse.roofGroup.visible = !insideSergey;

      const insideBank =
        g.playerPos.x >= -35.0 && g.playerPos.x <= -27.0 && g.playerPos.z >= -8.35 && g.playerPos.z <= -2.05;
      villageBank.roofGroup.visible = !insideBank;

      const insideOutskirtGarages =
        g.playerPos.x >= -44.6 && g.playerPos.x <= -39.5 && g.playerPos.z >= 76.6 && g.playerPos.z <= 91.4;

      const insidePisklya =
        g.playerPos.x >= -59.2 && g.playerPos.x <= -52.8 && g.playerPos.z >= -9.2 && g.playerPos.z <= -3.8;
      pisklyaHouse.roofGroup.visible = !insidePisklya;
      pisklyaHouse.doorPivot.rotation.y = THREE.MathUtils.damp(
        pisklyaHouse.doorPivot.rotation.y,
        g.pisklya.doorOpen ? -Math.PI * 0.56 : 0,
        10,
        delta
      );

      const insideElectrician =
        g.playerPos.x >= 99.4 && g.playerPos.x <= 103.6 && g.playerPos.z >= -46.6 && g.playerPos.z <= -43.0;
      electricianBooth.roofGroup.visible = !insideElectrician;
      electricianBooth.doorPivot.rotation.y = THREE.MathUtils.damp(
        electricianBooth.doorPivot.rotation.y,
        g.electricianDoorOpen ? -Math.PI * 0.56 : 0,
        10,
        delta
      );

      const insideProletarkaPriton =
        g.playerPos.x >= 188.8 && g.playerPos.x <= 195.2 && g.playerPos.z >= 90.4 && g.playerPos.z <= 95.6;
      proletarkaPriton.roofGroup.visible = !insideProletarkaPriton;
      proletarkaPriton.doorPivot.rotation.y = THREE.MathUtils.damp(
        proletarkaPriton.doorPivot.rotation.y,
        g.proletarkaPritonDoorOpen ? -Math.PI * 0.56 : 0,
        10,
        delta
      );

      const targetPlayerY =
        insideSelpo || insideHospital || insideHome || insideSchool || insideGypsy || insideJunkieHouse
          ? 0.2
          : insidePolice || insideBank
            ? 0.18
            : insideHideout || insideSergey || insidePisklya || insideProletarkaPriton
              ? 0.16
              : insideGreenhouse || insideOutskirtGarages || insideElectrician
                ? 0.14
                : 0;
      if (g.jumpCooldown > 0) g.jumpCooldown = Math.max(0, g.jumpCooldown - delta);
      if (!g.playerGrounded || g.playerVelY > 0) {
        g.playerVelY -= 21.5 * delta;
        g.playerPos.y += g.playerVelY * delta;
        if (g.playerPos.y <= targetPlayerY) {
          g.playerPos.y = targetPlayerY;
          if (g.playerVelY < -3.5) {
            g.landingSquash = Math.min(1, Math.abs(g.playerVelY) / 10);
            audio.playLand();
          }
          g.playerVelY = 0;
          g.playerGrounded = true;
        }
      } else {
        g.playerPos.y = THREE.MathUtils.damp(g.playerPos.y, targetPlayerY, 14, delta);
      }

      // Cigarette Smoking Animation & Rising Smoke Puffs
      if (g.smokeTimer > 0) {
        g.smokeTimer -= delta;
        if (Math.random() < delta * 5.5) {
          g.smokePuffs.push({
            pos: new THREE.Vector3(g.playerPos.x, g.playerPos.y + 1.66, g.playerPos.z),
            life: 1.4,
          });
        }
      }
      for (let i = g.smokePuffs.length - 1; i >= 0; i--) {
        const sp = g.smokePuffs[i];
        sp.pos.y += delta * 1.15;
        sp.pos.x += Math.sin(elapsedAccum * 3 + i) * delta * 0.35;
        sp.life -= delta;
        if (sp.life <= 0) g.smokePuffs.splice(i, 1);
      }
      while (smokePool.length < g.smokePuffs.length) {
        const sm = new THREE.Mesh(smokeGeo, smokeMat);
        scene.add(sm);
        smokePool.push(sm);
      }
      for (let idx = 0; idx < smokePool.length; idx++) {
        const m = smokePool[idx];
        if (idx < g.smokePuffs.length) {
          m.visible = true;
          m.position.copy(g.smokePuffs[idx].pos);
          const sc = 1 + (1.4 - g.smokePuffs[idx].life) * 1.4;
          m.scale.setScalar(sc);
        } else {
          m.visible = false;
        }
      }

      // Broken Car Engine Hood Dark Smoke Puffs (hp <= 0)
      for (let ci = 0; ci < cachedSmokeCars.length; ci++) {
        const [key, pos, yaw] = cachedSmokeCars[ci];
        if (g.vehicles[key].hp <= 0 && g.carSmokePuffs.length < 36 && Math.random() < delta * 8.5) {
          g.carSmokePuffs.push({
            pos: new THREE.Vector3(pos.x + Math.sin(yaw) * 1.35, 1.02, pos.z + Math.cos(yaw) * 1.35),
            life: 1.5,
          });
        }
      }
      for (let i = g.carSmokePuffs.length - 1; i >= 0; i--) {
        const sp = g.carSmokePuffs[i];
        sp.pos.y += delta * 1.55;
        sp.pos.x += Math.sin(elapsedAccum * 4 + i) * delta * 0.4;
        sp.life -= delta;
        if (sp.life <= 0) g.carSmokePuffs.splice(i, 1);
      }
      while (carSmokePool.length < g.carSmokePuffs.length) {
        const cm = new THREE.Mesh(carSmokeGeo, carSmokeMat);
        scene.add(cm);
        carSmokePool.push(cm);
      }
      for (let idx = 0; idx < carSmokePool.length; idx++) {
        const m = carSmokePool[idx];
        if (idx < g.carSmokePuffs.length) {
          m.visible = true;
          m.position.copy(g.carSmokePuffs[idx].pos);
          m.scale.setScalar(1 + (1.5 - g.carSmokePuffs[idx].life) * 1.6);
        } else {
          m.visible = false;
        }
      }

      // Realistic Pistol / Furry SMG Aiming Stance, Muzzle Flash & Attack Recoil/Swing
      if (g.muzzleFlashTimer > 0) {
        g.muzzleFlashTimer -= delta;
        const isSmgEquipped = curStats.equippedWeapon === 'furry_smg';
        playerRig.muzzleFlashMesh.visible = !isSmgEquipped;
        playerRig.smgMuzzleFlashMesh.visible = isSmgEquipped;
        playerRig.muzzleFlashMesh.rotation.z = Math.random() * Math.PI * 2;
        playerRig.smgMuzzleFlashMesh.rotation.z = Math.random() * Math.PI * 2;
        muzzleFlashLight.color.setHex(isSmgEquipped ? 0x67e8f9 : 0xfacc15);
        muzzleFlashLight.intensity = 16;
      } else {
        playerRig.muzzleFlashMesh.visible = false;
        playerRig.smgMuzzleFlashMesh.visible = false;
        muzzleFlashLight.intensity = 0;
      }
      g.recoilKick = THREE.MathUtils.damp(g.recoilKick, 0, 14, delta);

      if (g.reloadTimer > 0) {
        g.reloadTimer = Math.max(0, g.reloadTimer - delta);
        const p = 1 - g.reloadTimer / Math.max(0.1, g.reloadDuration);
        const magDrop = Math.sin(p * Math.PI);
        if (g.reloadWeapon === 'furry_smg') {
          playerRig.smgMag.position.y = -magDrop * 0.24;
          playerRig.smgBolt.position.z = p > 0.65 ? 0.19 - Math.sin(((p - 0.65) / 0.35) * Math.PI) * 0.08 : 0.19;
          playerRig.makarovMesh.rotation.set(Math.PI / 2, 0.05, 0);
        } else {
          // Two-stage realistic Makarov reload: mag ejects in stage 1-2, slide locks/racks crisply in stage 3
          const dropCurve = p < 0.7 ? Math.sin((p / 0.7) * Math.PI) : 0;
          playerRig.makarovMag.position.y = -dropCurve * 0.22;
          playerRig.makarovSlide.position.z = p > 0.72 ? -Math.sin(((p - 0.72) / 0.28) * Math.PI) * 0.058 : 0;
          playerRig.makarovMesh.rotation.set(Math.PI / 2 - dropCurve * 0.18, 0.05 + dropCurve * 0.32, -dropCurve * 0.22);
        }
        playerRig.rightArm.rotation.x = THREE.MathUtils.damp(playerRig.rightArm.rotation.x, -1.16 - magDrop * 0.22, 16, delta);
        playerRig.rightArm.rotation.z = THREE.MathUtils.damp(playerRig.rightArm.rotation.z, -0.1, 14, delta);
        playerRig.rightElbow.rotation.x = THREE.MathUtils.damp(playerRig.rightElbow.rotation.x, -0.34, 16, delta);
        playerRig.leftArm.rotation.x = THREE.MathUtils.damp(playerRig.leftArm.rotation.x, -1.06 + magDrop * 0.38, 16, delta);
        playerRig.leftArm.rotation.z = THREE.MathUtils.damp(playerRig.leftArm.rotation.z, -0.24, 16, delta);
        playerRig.leftElbow.rotation.x = THREE.MathUtils.damp(playerRig.leftElbow.rotation.x, -0.58, 16, delta);
      } else {
        playerRig.makarovMag.position.y = 0;
        playerRig.smgMag.position.y = 0;
        const makarovSlideTarget =
          curStats.equippedWeapon === 'makarov' && curStats.makarovMag === 0
            ? -0.052
            : g.recoilKick > 0.02
              ? -Math.min(0.055, g.recoilKick * 0.16)
              : 0;
        playerRig.makarovSlide.position.z = THREE.MathUtils.damp(playerRig.makarovSlide.position.z, makarovSlideTarget, 34, delta);
        playerRig.smgBolt.position.z = g.recoilKick > 0.05 ? 0.19 - g.recoilKick * 0.24 : 0.19;
        playerRig.makarovMesh.rotation.x = THREE.MathUtils.damp(
          playerRig.makarovMesh.rotation.x,
          Math.PI / 2 - g.recoilKick * 0.35,
          24,
          delta
        );
        playerRig.makarovMesh.rotation.y = THREE.MathUtils.damp(playerRig.makarovMesh.rotation.y, 0.05, 16, delta);
        playerRig.makarovMesh.rotation.z = THREE.MathUtils.damp(
          playerRig.makarovMesh.rotation.z,
          g.recoilKick * 0.14,
          22,
          delta
        );
        if (curStats.equippedWeapon === 'makarov' || curStats.equippedWeapon === 'furry_smg') {
          const isSmg = curStats.equippedWeapon === 'furry_smg';
          const pitchOffset = fp ? g.camPitch * 0.95 : (g.camPitch - 0.28) * 1.05;
          const idleBreath = Math.sin(elapsedAccum * 2.2) * (isSmg ? 0.025 : 0.016);
          const walkBob = moving ? Math.sin(elapsedAccum * strideFreq * 2) * (isSprinting ? 0.065 : 0.032) : 0;
          const walkSway = moving ? Math.cos(elapsedAccum * strideFreq) * (isSprinting ? 0.08 : 0.04) : 0;
          const targetRightX = (isSmg ? -1.24 : -1.36) + pitchOffset - g.recoilKick * (isSmg ? 2.15 : 1.75) + idleBreath + walkBob;
          const targetLeftX = (isSmg ? -1.12 : -1.24) + pitchOffset * 0.9 - g.recoilKick * 1.3 + idleBreath * 0.8 + walkBob;
          playerRig.rightArm.rotation.x = THREE.MathUtils.damp(playerRig.rightArm.rotation.x, targetRightX, 20, delta);
          playerRig.rightArm.rotation.z = THREE.MathUtils.damp(playerRig.rightArm.rotation.z, isSmg ? walkSway * 0.5 : -0.06 + walkSway * 0.4, 14, delta);
          playerRig.rightElbow.rotation.x = THREE.MathUtils.damp(playerRig.rightElbow.rotation.x, isSmg ? -0.34 : -0.18, 16, delta);
          playerRig.leftArm.rotation.x = THREE.MathUtils.damp(playerRig.leftArm.rotation.x, targetLeftX, 20, delta);
          playerRig.leftArm.rotation.z = THREE.MathUtils.damp(playerRig.leftArm.rotation.z, isSmg ? -0.28 : -0.44, 16, delta);
          playerRig.leftElbow.rotation.x = THREE.MathUtils.damp(playerRig.leftElbow.rotation.x, isSmg ? -0.56 : -0.48, 16, delta);
        } else if (g.swingTimer > 0) {
          g.swingTimer -= delta;
          const swingPhase = 1 - Math.max(0, g.swingTimer) / 0.28;
          if (g.meleeComboStep === 1) {
            playerRig.leftArm.rotation.x = -1.92 + Math.sin(swingPhase * Math.PI) * 1.24;
            playerRig.leftArm.rotation.z = -0.14;
            playerRig.leftElbow.rotation.x = -0.58;
            playerRig.upperBody.rotation.y -= (0.5 - swingPhase) * 0.34;
          } else if (g.meleeComboStep === 2) {
            playerRig.rightArm.rotation.x = -2.32 + Math.sin(swingPhase * Math.PI) * 1.52;
            playerRig.rightArm.rotation.z = -0.26;
            playerRig.rightElbow.rotation.x = -0.46;
            playerRig.upperBody.rotation.y += (0.5 - swingPhase) * 0.22;
          } else {
            playerRig.rightArm.rotation.x = -2.04 + Math.sin(swingPhase * Math.PI) * 1.15;
            playerRig.rightArm.rotation.z = 0.16;
            playerRig.rightElbow.rotation.x = -0.62;
            playerRig.upperBody.rotation.y += (0.5 - swingPhase) * 0.3;
          }
        } else if (curStats.equippedWeapon === 'knuckles' || curStats.equippedWeapon === 'dildo') {
          const guardPulse = Math.sin(elapsedAccum * (moving ? 10 : 2.6)) * (moving ? 0.08 : 0.03);
          playerRig.rightArm.rotation.x = THREE.MathUtils.damp(playerRig.rightArm.rotation.x, -0.78 + guardPulse, 12, delta);
          playerRig.rightArm.rotation.z = THREE.MathUtils.damp(playerRig.rightArm.rotation.z, 0.14, 12, delta);
          playerRig.rightElbow.rotation.x = THREE.MathUtils.damp(playerRig.rightElbow.rotation.x, -0.95, 12, delta);
          if (!moving) {
            playerRig.leftArm.rotation.x = THREE.MathUtils.damp(playerRig.leftArm.rotation.x, -0.64 - guardPulse, 12, delta);
            playerRig.leftArm.rotation.z = THREE.MathUtils.damp(playerRig.leftArm.rotation.z, -0.14, 12, delta);
            playerRig.leftElbow.rotation.x = THREE.MathUtils.damp(playerRig.leftElbow.rotation.x, -0.92, 12, delta);
          }
        } else if (!moving) {
          playerRig.rightArm.rotation.x = THREE.MathUtils.damp(playerRig.rightArm.rotation.x, 0, 10, delta);
          playerRig.rightArm.rotation.z = THREE.MathUtils.damp(playerRig.rightArm.rotation.z, 0, 10, delta);
          playerRig.rightElbow.rotation.x = THREE.MathUtils.damp(playerRig.rightElbow.rotation.x, -0.18, 10, delta);
        }
      }

      // Sync Human Player visibility & equipped weapon meshes
      const inVehicle =
        drivingCar ||
        curStats.transport === 'Трактор на колёсах + телега' ||
        curStats.transport === 'Телега в тракторе без колёс';
      playerRig.group.position.copy(g.playerPos);
      playerRig.group.rotation.y = g.playerYaw;
      playerRig.group.rotation.x = g.knockdownTimer > 0 ? -Math.PI * 0.48 : 0;
      playerRig.heldStone.visible = (curStats.hasStone || curMods.infiniteStone) && (curStoneEquipped || g.stoneFlashTimer > 0);
      playerRig.knucklesMesh.visible = curStats.equippedWeapon === 'knuckles';
      playerRig.dildoMesh.visible = curStats.equippedWeapon === 'dildo';
      playerRig.makarovMesh.visible = curStats.equippedWeapon === 'makarov';
      playerRig.furrySmgMesh.visible = curStats.equippedWeapon === 'furry_smg';
      playerRig.cigaretteMesh.visible = g.smokeTimer > 0;
      playerRig.group.visible = !fp && !inVehicle;

      // Sync Vehicles, Wheel Spin, Front Steering Pivots & Suspension Roll/Pitch
      if (
        curStats.transport === 'Велосипед «Аист» (1 колесо)' ||
        curStats.transport === 'Велосипед «Аист» (починен)'
      ) {
        aistBike.group.position.set(g.playerPos.x, g.playerPos.y, g.playerPos.z);
        aistBike.group.rotation.y = g.playerYaw;
        aistBike.group.rotation.x = g.playerGrounded ? 0 : Math.min(0.28, Math.max(-0.22, g.playerVelY * 0.035));
        aistBike.group.rotation.z = curStats.bikeFixed ? 0 : Math.sin(elapsedAccum * 9) * 0.14;
      } else {
        aistBike.group.rotation.x = 0;
        aistBike.group.rotation.z = 0;
      }

      if (drivingLada) {
        g.ladaPos.copy(g.playerPos);
        g.ladaYaw = g.playerYaw;
        ladaGranta.bodyGroup.rotation.set(g.carPitch, 0, g.carRoll);
        ladaGranta.steerPivots.forEach((sp) => { sp.rotation.y = g.carSteer; });
        if (Math.abs(g.carSpeed) > 0.1) {
          ladaGranta.wheels.forEach((w) => { w.rotation.x += g.carSpeed * delta * 3.0; });
        }
      } else {
        ladaGranta.bodyGroup.rotation.set(0, 0, 0);
      }
      ladaGranta.group.position.copy(g.ladaPos);
      ladaGranta.group.rotation.y = g.ladaYaw;

      if (drivingLada2107) {
        g.lada2107Pos.copy(g.playerPos);
        g.lada2107Yaw = g.playerYaw;
        lada2107.bodyGroup.rotation.set(g.carPitch, 0, g.carRoll);
        lada2107.steerPivots.forEach((sp) => { sp.rotation.y = g.carSteer; });
        if (Math.abs(g.carSpeed) > 0.1) {
          lada2107.wheels.forEach((w) => { w.rotation.x += g.carSpeed * delta * 3.0; });
        }
      } else {
        lada2107.bodyGroup.rotation.set(0, 0, 0);
      }
      lada2107.group.position.copy(g.lada2107Pos);
      lada2107.group.rotation.y = g.lada2107Yaw;

      if (drivingSolaris) {
        g.solarisPos.copy(g.playerPos);
        g.solarisYaw = g.playerYaw;
        solaris.bodyGroup.rotation.set(g.carPitch, 0, g.carRoll);
        solaris.steerPivots.forEach((sp) => { sp.rotation.y = g.carSteer; });
        if (Math.abs(g.carSpeed) > 0.1) {
          solaris.wheels.forEach((w) => { w.rotation.x += g.carSpeed * delta * 3.0; });
        }
      } else {
        solaris.bodyGroup.rotation.set(0, 0, 0);
      }
      solaris.group.position.copy(g.solarisPos);
      solaris.group.rotation.y = g.solarisYaw;

      // Lada Niva 4x4 (Player driving OR AI route between Village & Carp Lake!)
      if (drivingNiva) {
        g.nivaPos.copy(g.playerPos);
        g.nivaYaw = g.playerYaw;
        ladaNiva.bodyGroup.rotation.set(g.carPitch, 0, g.carRoll);
        ladaNiva.steerPivots.forEach((sp) => { sp.rotation.y = g.carSteer; });
        if (Math.abs(g.carSpeed) > 0.1) {
          ladaNiva.wheels.forEach((w) => { w.rotation.x += g.carSpeed * delta * 2.8; });
        }
      } else {
        ladaNiva.bodyGroup.rotation.set(0, 0, 0);
        if (g.nivaDriverActive) {
          const NIVA_ROUTE: [number, number][] = [
            [26.2, 16.0],
            [51.0, 16.0],
            [51.0, 62.2],
            [63.2, 62.2],
            [63.2, 80.5],
            [64.8, 66.0],
            [-6.0, 66.0],
            [-6.0, 16.0],
          ];
          if (g.nivaPauseTimer > 0) {
            g.nivaPauseTimer -= delta;
          } else {
            const [nx, nz] = NIVA_ROUTE[g.nivaWpIdx];
            _nivaDir.set(nx - g.nivaPos.x, 0, nz - g.nivaPos.z);
            const nd = _nivaDir.length();
            if (nd < 1.2) {
              if (g.nivaWpIdx === 4) g.nivaPauseTimer = 7.5;
              g.nivaWpIdx = (g.nivaWpIdx + 1) % NIVA_ROUTE.length;
            } else {
              _nivaDir.normalize();
              let nivaSpeedMult = 1.0;
              // Forward proximity brake so Niva never crashes into Bogdan Bus, Ambulance or Player Car!
              const fwdX = _nivaDir.x;
              const fwdZ = _nivaDir.z;
              const checkObstacleAhead = (ox: number, oz: number, stopDist: number, slowDist: number) => {
                const odx = ox - g.nivaPos.x;
                const odz = oz - g.nivaPos.z;
                const fwdProj = odx * fwdX + odz * fwdZ;
                const latProj = Math.abs(-odx * fwdZ + odz * fwdX);
                if (fwdProj > 0 && latProj < 2.6) {
                  if (fwdProj < stopDist) nivaSpeedMult = 0;
                  else if (fwdProj < slowDist) nivaSpeedMult = Math.min(nivaSpeedMult, 0.32);
                }
              };
              checkObstacleAhead(g.busPos.x, g.busPos.z, 7.6, 12.5);
              checkObstacleAhead(g.ambulance.pos.x, g.ambulance.pos.z, 5.5, 9.5);
              if (drivingCar) checkObstacleAhead(g.playerPos.x, g.playerPos.z, 5.2, 8.8);

              g.nivaYaw = Math.atan2(_nivaDir.x, _nivaDir.z);
              if (nivaSpeedMult > 0) {
                g.nivaPos.addScaledVector(_nivaDir, 8.6 * nivaSpeedMult * delta);
                resolveRotatedLocalBox(g.nivaPos, 1.0, g.busPos.x, g.busPos.z, g.busYaw, -1.25, 1.25, -3.95, 3.95);
                ladaNiva.wheels.forEach((w) => { w.rotation.x += delta * 18 * nivaSpeedMult; });
              }
            }
          }
        }
      }
      ladaNiva.group.position.copy(g.nivaPos);
      ladaNiva.group.rotation.y = g.nivaYaw;

      if (drivingBmw) {
        g.bmwPos.copy(g.playerPos);
        g.bmwYaw = g.playerYaw;
        goldBmw.bodyGroup.rotation.set(g.carPitch, 0, g.carRoll);
        goldBmw.steerPivots.forEach((sp) => { sp.rotation.y = g.carSteer; });
        if (Math.abs(g.carSpeed) > 0.1) {
          goldBmw.wheels.forEach((w) => { w.rotation.x += g.carSpeed * delta * 3.0; });
        }
      } else {
        goldBmw.bodyGroup.rotation.set(0, 0, 0);
      }
      goldBmw.group.position.copy(g.bmwPos);
      goldBmw.group.rotation.y = g.bmwYaw;

      if (drivingLanos) {
        g.lanosPos.copy(g.playerPos);
        g.lanosYaw = g.playerYaw;
        daewooLanos.bodyGroup.rotation.set(g.carPitch, 0, g.carRoll);
        daewooLanos.steerPivots.forEach((sp) => { sp.rotation.y = g.carSteer; });
        if (Math.abs(g.carSpeed) > 0.1) {
          daewooLanos.wheels.forEach((w) => { w.rotation.x += g.carSpeed * delta * 3.0; });
        }
      } else {
        daewooLanos.bodyGroup.rotation.set(0, 0, 0);
      }
      daewooLanos.group.position.copy(g.lanosPos);
      daewooLanos.group.rotation.y = g.lanosYaw;

      if (drivingVaz2109) {
        g.vaz2109Pos.copy(g.playerPos);
        g.vaz2109Yaw = g.playerYaw;
        vaz2109.bodyGroup.rotation.set(g.carPitch, 0, g.carRoll);
        vaz2109.steerPivots.forEach((sp) => { sp.rotation.y = g.carSteer; });
        if (Math.abs(g.carSpeed) > 0.1) {
          vaz2109.wheels.forEach((w) => { w.rotation.x += g.carSpeed * delta * 3.0; });
        }
      } else {
        vaz2109.bodyGroup.rotation.set(0, 0, 0);
      }
      vaz2109.group.position.copy(g.vaz2109Pos);
      vaz2109.group.rotation.y = g.vaz2109Yaw;

      if (drivingVaz2110) {
        g.vaz2110Pos.copy(g.playerPos);
        g.vaz2110Yaw = g.playerYaw;
        vaz2110.bodyGroup.rotation.set(g.carPitch, 0, g.carRoll);
        vaz2110.steerPivots.forEach((sp) => { sp.rotation.y = g.carSteer; });
        if (Math.abs(g.carSpeed) > 0.1) {
          vaz2110.wheels.forEach((w) => { w.rotation.x += g.carSpeed * delta * 3.0; });
        }
      } else {
        vaz2110.bodyGroup.rotation.set(0, 0, 0);
      }
      vaz2110.group.position.copy(g.vaz2110Pos);
      vaz2110.group.rotation.y = g.vaz2110Yaw;

      if (
        curStats.transport === 'Трактор на колёсах + телега' ||
        curStats.transport === 'Телега в тракторе без колёс'
      ) {
        g.tractorPos.set(g.playerPos.x, 0, g.playerPos.z);
        tractorVariants.forEach((tv) => {
          tv.position.set(g.playerPos.x, 0, g.playerPos.z);
          tv.rotation.y = g.playerYaw;
        });
      }

      // Periodic Bogdan Bus #404 Schedule along road2 -> Bus Stop (34, 18) -> East connector -> M-4 Highway loop!
      const BUS_ROUTE: [number, number][] = [
        [34, 18.0],   // 0: Bus Stop on East village side
        [52, 18.0],   // 1: Turn south onto East highway connector
        [52, 66.2],   // 2: Merge eastbound onto M-4 Highway
        [114, 66.2],  // 3: Cruise past Abandoned Truck & Highway Girl
        [114, 61.6],  // 4: Highway East turnaround lane
        [-7, 61.6],   // 5: Westbound M-4 Highway back to Village exit
        [-7, 18.0],   // 6: Northbound road3 back onto road2
      ];
      if (g.busState === 'STOPPED') {
        g.busStopTimer -= delta;
        if (g.busStopTimer <= 0) {
          g.busState = 'HIGHWAY';
          g.busWpIdx = 1;
          setBusModalOpen(false);
          audio.playBusHorn();
        }
      } else {
        const [tx, tz] = BUS_ROUTE[g.busWpIdx];
        const dx = tx - g.busPos.x;
        const dz = tz - g.busPos.z;
        const dist = Math.hypot(dx, dz);
        const busSpeed = g.busWpIdx === 0 ? 9.5 : 12.2;
        if (dist < 1.1) {
          g.busPos.set(tx, 0, tz);
          if (g.busWpIdx === 0) {
            g.busState = 'STOPPED';
            g.busStopTimer = 14;
            audio.playBusHorn();
            setStatusToast('Автобус «Богдан» #404 подъехал на остановку! Продай гречку или сядь на трассу за 20 ₽!');
          } else {
            g.busWpIdx = (g.busWpIdx + 1) % BUS_ROUTE.length;
            g.busState = g.busWpIdx === 0 ? 'APPROACHING' : 'HIGHWAY';
          }
        } else {
          g.busYaw = Math.atan2(dx, dz);
          g.busPos.x += (dx / dist) * busSpeed * delta;
          g.busPos.z += (dz / dist) * busSpeed * delta;
          bogdanBus.wheels.forEach((w) => {
            w.rotation.x += delta * 6.8;
          });
        }
      }
      bogdanBus.group.position.copy(g.busPos);
      bogdanBus.group.rotation.y = g.busYaw;
      const busMoving = g.busState !== 'STOPPED';
      bogdanBus.headlightL.intensity = busMoving && (isNight || isDusk) ? 14 : 0;
      bogdanBus.headlightR.intensity = busMoving && (isNight || isDusk) ? 14 : 0;

      // Ejected Brass Shell Casings Physics
      for (let i = g.shells.length - 1; i >= 0; i--) {
        const sh = g.shells[i];
        sh.vel.y -= 11.5 * delta;
        sh.pos.addScaledVector(sh.vel, delta);
        sh.rot.x += delta * 14;
        sh.rot.z += delta * 11;
        if (sh.pos.y <= 0.05) {
          sh.pos.y = 0.05;
          if (!sh.bounced) {
            sh.bounced = true;
            sh.vel.y = 1.4;
            sh.vel.x *= 0.45;
            sh.vel.z *= 0.45;
            audio.playShellClink();
          } else {
            sh.vel.set(0, 0, 0);
          }
        }
        sh.life -= delta;
        if (sh.life <= 0) g.shells.splice(i, 1);
      }
      while (shellPool.length < g.shells.length) {
        const shm = new THREE.Mesh(shellGeo, shellMat);
        scene.add(shm);
        shellPool.push(shm);
      }
      for (let idx = 0; idx < shellPool.length; idx++) {
        const m = shellPool[idx];
        if (idx < g.shells.length) {
          m.visible = true;
          m.position.copy(g.shells[idx].pos);
          m.rotation.set(g.shells[idx].rot.x, g.shells[idx].rot.y, g.shells[idx].rot.z);
        } else {
          m.visible = false;
        }
      }

      // Hit Particle Bursts (capped cleanly at 64 meshes)
      for (let i = g.hitParticles.length - 1; i >= 0; i--) {
        const hp = g.hitParticles[i];
        hp.vel.y -= 9.8 * delta;
        hp.pos.addScaledVector(hp.vel, delta);
        hp.life -= delta;
        if (hp.life <= 0) g.hitParticles.splice(i, 1);
      }
      if (g.hitParticles.length > 64) {
        g.hitParticles.splice(0, g.hitParticles.length - 64);
      }
      while (hitPool.length < g.hitParticles.length) {
        const hm = new THREE.Mesh(hitGeo, hitMat);
        scene.add(hm);
        hitPool.push(hm);
      }
      for (let idx = 0; idx < hitPool.length; idx++) {
        const m = hitPool[idx];
        if (idx < g.hitParticles.length) {
          m.visible = true;
          m.position.copy(g.hitParticles[idx].pos);
        } else {
          m.visible = false;
        }
      }

      // Bullets Simulation (Makarov & Furry SMG Tracer + All NPCs, Police, Gypsies, Chase, & 5★ Shahed Drone)
      for (let i = g.bullets.length - 1; i >= 0; i--) {
        const b = g.bullets[i];
        const bDmg = b.dmg || WEAPON_CATALOG.makarov.damage;
        b.pos.addScaledVector(b.vel, delta);
        b.life -= delta;

        if (b.pos.y <= 0.04) {
          b.life = 0;
          g.hitParticles.push({
            pos: _tmpVec.set(b.pos.x, 0.08, b.pos.z).clone(),
            vel: new THREE.Vector3((Math.random() - 0.5) * 3, 1.5, (Math.random() - 0.5) * 3),
            life: 0.3,
          });
          g.bullets.splice(i, 1);
          continue;
        }

        // Check 5★ Shahed Drone in mid-air
        if (g.shahed.active && b.pos.distanceTo(g.shahed.pos) < 1.85) {
          g.shahed.active = false;
          g.shahed.respawnTimer = 12;
          b.life = 0;
          audio.playExplosion();
          audio.playCash();
          for (let p = 0; p < 14; p++) {
            g.hitParticles.push({
              pos: g.shahed.pos.clone(),
              vel: new THREE.Vector3((Math.random() - 0.5) * 9, 2 + Math.random() * 5, (Math.random() - 0.5) * 9),
              life: 0.7,
            });
          }
          setStats((s) => ({ ...s, rubles: s.rubles + 200 }));
          setStatusToast('СБИЛ ШАХЕД В ВОЗДУХЕ! (+200 ₽ премия ПВО!)');
          g.bullets.splice(i, 1);
          continue;
        }

        if (
          !curStats.grishaDefeated &&
          b.pos.distanceTo(_tmpVec.set(g.grishaPos.x, 1.15, g.grishaPos.z)) < 1.15
        ) {
          g.grishaHp = Math.max(0, g.grishaHp - bDmg);
          setGrishaHpUI(g.grishaHp);
          b.life = 0;
          for (let p = 0; p < 7; p++) {
            g.hitParticles.push({
              pos: b.pos.clone(),
              vel: new THREE.Vector3((Math.random() - 0.5) * 5, 1.5 + Math.random() * 2.5, (Math.random() - 0.5) * 5),
              life: 0.45,
            });
          }
          if (g.grishaHp <= 0) {
            defeatGrishaPermanently(curStats.equippedWeapon === 'furry_smg' ? 'Фурри ПП-90' : 'ПМ Макаров');
          } else {
            setStats((s) => ({
              ...s,
              wantedStars: Math.min(5, Math.max(s.wantedStars + 1, 2)) as 0 | 1 | 2 | 3 | 4 | 5,
            }));
            setStatusToast(`Точное попадание в Гришу! У него ${g.grishaHp}/150 HP.`);
          }
        } else if (
          !curStats.sellerDefeated &&
          b.pos.distanceTo(_tmpVec.set(g.sellerPos.x, 1.1, g.sellerPos.z)) < 1.05
        ) {
          g.sellerHp = Math.max(0, g.sellerHp - bDmg);
          setSellerHpUI(g.sellerHp);
          b.life = 0;
          for (let p = 0; p < 7; p++) {
            g.hitParticles.push({
              pos: b.pos.clone(),
              vel: new THREE.Vector3((Math.random() - 0.5) * 5, 1.5 + Math.random() * 2.5, (Math.random() - 0.5) * 5),
              life: 0.45,
            });
          }
          if (g.sellerHp <= 0) {
            defeatSellerPermanently(curStats.equippedWeapon === 'furry_smg' ? 'Фурри ПП-90' : 'ПМ Макаров');
          } else {
            g.sellerAngryTimer = 18;
            g.sellerSurrenderTimer = 0;
            setSellerAnger(100);
            setStatusToast(`Выстрел в Тётю Любу! У неё ${g.sellerHp}/120 HP!`);
          }
        } else if (
          !curStats.crocDefeated &&
          b.pos.distanceTo(_tmpVec.set(g.crocPos.x, 0.38, g.crocPos.z)) < 1.25
        ) {
          g.crocHp = Math.max(0, g.crocHp - bDmg);
          g.crocCalmTimer = 0;
          setCrocHpUI(g.crocHp);
          b.life = 0;
          for (let p = 0; p < 7; p++) {
            g.hitParticles.push({
              pos: b.pos.clone(),
              vel: new THREE.Vector3((Math.random() - 0.5) * 5, 1.5 + Math.random() * 2.5, (Math.random() - 0.5) * 5),
              life: 0.45,
            });
          }
          if (g.crocHp <= 0) {
            defeatCrocPermanently(curStats.equippedWeapon === 'furry_smg' ? 'Фурри ПП-90' : 'ПМ Макаров');
          } else {
            g.crocSnapTimer = 0.55;
            audio.playCrocSnap();
            setStatusToast(`Выстрел в крокодила! У него ${g.crocHp}/140 HP!`);
          }
        } else {
          let bulletUsed = false;

          // Check Stone Island Sportiki (4★/5★)
          for (let si = 0; si < g.sportiki.length; si++) {
            const sp = g.sportiki[si];
            if (sp.active && b.pos.distanceTo(_tmpVec.set(sp.pos.x, 1.05, sp.pos.z)) < 1.0) {
              sp.hp = Math.max(0, sp.hp - bDmg);
              b.life = 0;
              bulletUsed = true;
              for (let p = 0; p < 6; p++) {
                g.hitParticles.push({
                  pos: b.pos.clone(),
                  vel: new THREE.Vector3((Math.random() - 0.5) * 5, 1.4 + Math.random() * 2.2, (Math.random() - 0.5) * 5),
                  life: 0.42,
                });
              }
              if (sp.hp <= 0) {
                sp.active = false;
                audio.playCash();
                setStats((s) => ({ ...s, rubles: s.rubles + 65 }));
                setStatusToast(`Вырубил спортика Stone Island (+65 ₽ с карманов)!`);
              } else {
                setStatusToast(`Попадание в спортика (${sp.hp}/85 HP)!`);
              }
              break;
            }
          }

          // Check Police Sergeants (HP + active pursuit + 4★/5★ escalation even if Grisha is dead)
          if (!bulletUsed) {
            for (let si = 0; si < g.sergeants.length; si++) {
              const sg = g.sergeants[si];
              if (!sg.defeated && b.pos.distanceTo(_tmpVec.set(sg.pos.x, 1.05, sg.pos.z)) < 1.0) {
                sg.hp = Math.max(0, sg.hp - bDmg);
                b.life = 0;
                bulletUsed = true;
                for (let p = 0; p < 5; p++) {
                  g.hitParticles.push({
                    pos: b.pos.clone(),
                    vel: new THREE.Vector3((Math.random() - 0.5) * 4, 1.4 + Math.random() * 2, (Math.random() - 0.5) * 4),
                    life: 0.4,
                  });
                }
                audio.playWhistle();
                if (sg.hp <= 0) {
                  sg.defeated = true;
                  audio.playCash();
                  setStats((s) => ({
                    ...s,
                    rubles: s.rubles + 95,
                    wantedStars: Math.min(5, Math.max(s.wantedStars + 1, 4)) as 0 | 1 | 2 | 3 | 4 | 5,
                  }));
                  setStatusToast(`${sg.name} загашен (+95 ₽)! Полиция в бешенстве!`);
                } else {
                  setStats((s) => ({
                    ...s,
                    wantedStars: Math.min(5, Math.max(s.wantedStars + 1, 3)) as 0 | 1 | 2 | 3 | 4 | 5,
                  }));
                  setStatusToast(`Стрельба по сержанту (${sg.hp}/${sg.maxHp} HP)! Полиция открыла погоню!`);
                }
                break;
              }
            }
          }

          // Check Gypsies
          if (!bulletUsed) {
            for (let gi = 0; gi < g.gypsies.length; gi++) {
              const gp = g.gypsies[gi];
              if (!gp.defeated && b.pos.distanceTo(_tmpVec.set(gp.pos.x, 1.05, gp.pos.z)) < 1.0) {
                gp.hp = Math.max(0, gp.hp - bDmg);
                g.gypsies.forEach((other) => {
                  if (!other.defeated) other.hostile = true;
                });
                b.life = 0;
                bulletUsed = true;
                for (let p = 0; p < 6; p++) {
                  g.hitParticles.push({
                    pos: b.pos.clone(),
                    vel: new THREE.Vector3((Math.random() - 0.5) * 5, 1.4 + Math.random() * 2, (Math.random() - 0.5) * 5),
                    life: 0.42,
                  });
                }
                if (gp.hp <= 0) {
                  gp.defeated = true;
                  audio.playCash();
                  setStats((s) => ({ ...s, rubles: s.rubles + 90 }));
                  setStatusToast(`${gp.name} повержен! Найдено +90 ₽.`);
                } else {
                  setStatusToast(`Попадание в ${gp.name} (${gp.hp}/${gp.maxHp} HP)! Табор в ярости!`);
                }
                break;
              }
            }
          }

          // Check Furry Otter Chase
          if (!bulletUsed && !g.chaseNpc.defeated && b.pos.distanceTo(_tmpVec.set(g.chaseNpc.pos.x, 1.05, g.chaseNpc.pos.z)) < 1.0) {
            g.chaseNpc.hp = Math.max(0, g.chaseNpc.hp - bDmg);
            b.life = 0;
            bulletUsed = true;
            for (let p = 0; p < 6; p++) {
              g.hitParticles.push({
                pos: b.pos.clone(),
                vel: new THREE.Vector3((Math.random() - 0.5) * 5, 1.4 + Math.random() * 2, (Math.random() - 0.5) * 5),
                life: 0.42,
              });
            }
            if (g.chaseNpc.hp <= 0) {
              g.chaseNpc.defeated = true;
              audio.playCash();
              setStats((s) => ({ ...s, rubles: s.rubles + 160 }));
              setStatusToast('Выдра Чейз повержен (+160 ₽)! «Да идите вы...»');
            } else {
              setStatusToast(`Попадание в выдру Чейза (${g.chaseNpc.hp}/${g.chaseNpc.maxHp} HP)!`);
            }
          }

          // Check Sergey Skyline at his gaming laptop
          if (!bulletUsed && !g.sergeyNpc.defeated && b.pos.distanceTo(_tmpVec.set(g.sergeyNpc.pos.x, 1.0, g.sergeyNpc.pos.z)) < 1.05) {
            g.sergeyNpc.hp = Math.max(0, g.sergeyNpc.hp - bDmg);
            b.life = 0;
            bulletUsed = true;
            for (let p = 0; p < 6; p++) {
              g.hitParticles.push({
                pos: b.pos.clone(),
                vel: new THREE.Vector3((Math.random() - 0.5) * 5, 1.4 + Math.random() * 2, (Math.random() - 0.5) * 5),
                life: 0.42,
              });
            }
            if (g.sergeyNpc.hp <= 0) {
              g.sergeyNpc.defeated = true;
              g.sergeyNpc.reviveTimer = 40;
              audio.playCash();
              setStats((s) => ({ ...s, rubles: s.rubles + 85, wantedStars: Math.min(5, Math.max(s.wantedStars + 1, 1)) as 0 | 1 | 2 | 3 | 4 | 5 }));
              setStatusToast('Сергей Скайлайн повержен (+85 ₽)!');
            } else {
              setStatusToast(`Сергей Скайлайн (${g.sergeyNpc.hp}/${g.sergeyNpc.maxHp} HP): «ЭЭЭ я аутист»`);
            }
          }

          // Check Bomzhes
          if (!bulletUsed) {
            for (let bi = 0; bi < g.bomzhes.length; bi++) {
              const bz = g.bomzhes[bi];
              if (!bz.defeated && b.pos.distanceTo(_tmpVec.set(bz.pos.x, 1.1, bz.pos.z)) < 1.0) {
                bz.hp = Math.max(0, bz.hp - bDmg);
                g.bomzhes.forEach((other) => {
                  if (!other.defeated) other.hostile = true;
                });
                b.life = 0;
                bulletUsed = true;
                for (let p = 0; p < 6; p++) {
                  g.hitParticles.push({
                    pos: b.pos.clone(),
                    vel: new THREE.Vector3((Math.random() - 0.5) * 5, 1.4 + Math.random() * 2.2, (Math.random() - 0.5) * 5),
                    life: 0.45,
                  });
                }
                if (bz.hp <= 0) {
                  bz.defeated = true;
                  audio.playCash();
                  setStats((s) => ({ ...s, rubles: s.rubles + 35, cigarettes: s.cigarettes + 1 }));
                  setStatusToast(`${bz.name} загашен! Нашёл +35 ₽ и +1 сигарету.`);
                } else {
                  setStatusToast(`Попадание в ${bz.name} (${bz.hp}/90 HP)! Бомжи перешли в атаку!`);
                }
                break;
              }
            }
          }

          if (!bulletUsed) {
            for (let sbId = 0; sbId < g.pitBikeRiders.length; sbId++) {
              const sb = g.pitBikeRiders[sbId];
              if ((sb.state === 'RIDING' || sb.state === 'FLYING') && b.pos.distanceTo(_tmpVec.set(sb.pos.x, 0.8, sb.pos.z)) < 1.35) {
                sb.hp = Math.max(0, sb.hp - bDmg);
                b.life = 0;
                bulletUsed = true;
                for (let p = 0; p < 5; p++) {
                  g.hitParticles.push({
                    pos: b.pos.clone(),
                    vel: new THREE.Vector3((Math.random() - 0.5) * 5, 1.4 + Math.random() * 2, (Math.random() - 0.5) * 5),
                    life: 0.45,
                  });
                }
                if (sb.hp <= 0 && sb.state === 'RIDING') {
                  const intoDitch = Math.random() < 0.1;
                  sb.state = 'FLYING';
                  sb.ditchCrash = intoDitch;
                  sb.permanentlyDown = intoDitch;
                  sb.downTimer = intoDitch ? 999999 : 14.5;
                  sb.looted = false;
                  const sideDir = Math.random() < 0.5 ? 1 : -1;
                  const perpX = Math.cos(sb.yaw) * sideDir;
                  const perpZ = -Math.sin(sb.yaw) * sideDir;
                  if (intoDitch) {
                    sb.pos.x += perpX * 3.8;
                    sb.pos.z += perpZ * 3.8;
                    sb.riderPos.set(sb.pos.x, 0.9, sb.pos.z);
                    sb.riderVel.set(perpX * 3.8 + Math.sin(sb.yaw) * 2.0, 6.8, perpZ * 3.8 + Math.cos(sb.yaw) * 2.0);
                    setStatusToast(`Выстрел в ${sb.name}! Он улетел прямо в канаву и больше не встанет!`);
                  } else {
                    sb.riderPos.set(sb.pos.x, 0.9, sb.pos.z);
                    sb.riderVel.set(Math.sin(sb.yaw) * 7.2, 6.2, Math.cos(sb.yaw) * 7.2);
                    setStatusToast(`Попадание в ${sb.name}! Питбайк разбился, школьник в грязи!`);
                  }
                  audio.playBikeCrash();
                } else {
                  setStatusToast(`Попадание в ${sb.name} (${sb.hp}/40 HP)!`);
                }
                break;
              }
            }
          }

          if (!bulletUsed) {
            for (let ji = 0; ji < g.junkies.length; ji++) {
              const jk = g.junkies[ji];
              if (jk.active && jk.knockedTimer <= 0 && b.pos.distanceTo(_tmpVec.set(jk.pos.x, 1.05, jk.pos.z)) < 0.95) {
                jk.hp = Math.max(0, jk.hp - bDmg);
                b.life = 0;
                bulletUsed = true;
                for (let p = 0; p < 5; p++) {
                  g.hitParticles.push({
                    pos: b.pos.clone(),
                    vel: new THREE.Vector3((Math.random() - 0.5) * 5, 1.3 + Math.random() * 2, (Math.random() - 0.5) * 5),
                    life: 0.4,
                  });
                }
                if (jk.hp <= 0) {
                  jk.knockedTimer = 5.0;
                  jk.leaving = true;
                  setStatusToast('Наркоман вырублен!');
                } else {
                  setStatusToast(`Выстрел в наркомана (${jk.hp}/60 HP)!`);
                }
                break;
              }
            }
          }

          // Check Named Village NPCs & Bank Pension Grandmas
          if (!bulletUsed) {
            const totalNamed = cachedNamedNpcs.length + g.bankGrandmas.length;
            for (let ni = 0; ni < totalNamed; ni++) {
              const npc = ni < cachedNamedNpcs.length ? cachedNamedNpcs[ni] : g.bankGrandmas[ni - cachedNamedNpcs.length];
              if (!npc.defeated && b.pos.distanceTo(_tmpVec.set(npc.pos.x, 1.05, npc.pos.z)) < 1.0) {
                npc.hp = Math.max(0, npc.hp - bDmg);
                b.life = 0;
                bulletUsed = true;
                for (let p = 0; p < 6; p++) {
                  g.hitParticles.push({
                    pos: b.pos.clone(),
                    vel: new THREE.Vector3((Math.random() - 0.5) * 4, 1.4 + Math.random() * 2, (Math.random() - 0.5) * 4),
                    life: 0.42,
                  });
                }
                if (npc.hp <= 0) {
                  npc.defeated = true;
                  npc.reviveTimer = 32;
                  audio.playCash();
                  setStats((s) => ({
                    ...s,
                    rubles: s.rubles + npc.reward,
                    wantedStars: Math.min(5, Math.max(s.wantedStars + 1, 2)) as 0 | 1 | 2 | 3 | 4 | 5,
                  }));
                  setStatusToast(`${npc.name} повержен(а)! Забрано +${npc.reward} ₽. Розыск вырос!`);
                } else {
                  setStats((s) => ({
                    ...s,
                    wantedStars: Math.min(5, Math.max(s.wantedStars + 1, 1)) as 0 | 1 | 2 | 3 | 4 | 5,
                  }));
                  setStatusToast(`Попадание в ${npc.name} (${npc.hp}/${npc.maxHp} HP)!`);
                }
                break;
              }
            }
          }

          // Check Trap-House Junkies, Outskirt Zeks, Outskirt Gypsies & Proletarka Priton #2 Junkies
          if (!bulletUsed) {
            const nTrap = g.trapJunkies.length;
            const nZek = g.outskirtZeks.length;
            const nGyp = g.outskirtGypsies.length;
            const nPro = g.proletarkaJunkies.length;
            const totalHostile = nTrap + nZek + nGyp + nPro;
            for (let hi = 0; hi < totalHostile; hi++) {
              let h: (typeof g.trapJunkies)[number];
              let reward: number;
              if (hi < nTrap) {
                h = g.trapJunkies[hi];
                reward = 55;
              } else if (hi < nTrap + nZek) {
                h = g.outskirtZeks[hi - nTrap];
                reward = 95;
              } else if (hi < nTrap + nZek + nGyp) {
                h = g.outskirtGypsies[hi - nTrap - nZek];
                reward = 85;
              } else {
                h = g.proletarkaJunkies[hi - nTrap - nZek - nGyp];
                reward = 75;
              }
              if (!h.defeated && b.pos.distanceTo(_tmpVec.set(h.pos.x, 1.05, h.pos.z)) < 1.0) {
                h.hp = Math.max(0, h.hp - bDmg);
                h.hostile = true;
                b.life = 0;
                bulletUsed = true;
                for (let p = 0; p < 5; p++) {
                  g.hitParticles.push({
                    pos: b.pos.clone(),
                    vel: new THREE.Vector3((Math.random() - 0.5) * 4, 1.4 + Math.random() * 2, (Math.random() - 0.5) * 4),
                    life: 0.4,
                  });
                }
                if (h.hp <= 0) {
                  h.defeated = true;
                  h.reviveTimer = 32;
                  audio.playCash();
                  setStats((s) => ({ ...s, rubles: s.rubles + reward }));
                  setStatusToast(`${h.name} повержен (+${reward} ₽)!`);
                } else {
                  setStatusToast(`Попадание в ${h.name} (${h.hp}/${h.maxHp} HP)!`);
                }
                break;
              }
            }
          }

          // Check Bus Stop NPCs, Strolling Villagers & Queue Villagers
          if (!bulletUsed) {
            const nBus = g.busStopNpcs.length;
            const nStr = g.strollingVillagers.length;
            const totalCiv = nBus + nStr + g.queueVillagers.length;
            for (let ci = 0; ci < totalCiv; ci++) {
              const civ =
                ci < nBus
                  ? g.busStopNpcs[ci]
                  : ci < nBus + nStr
                    ? g.strollingVillagers[ci - nBus]
                    : g.queueVillagers[ci - nBus - nStr];
              if (!civ.defeated && b.pos.distanceTo(_tmpVec.set(civ.pos.x, 1.05, civ.pos.z)) < 1.0) {
                civ.hp = Math.max(0, civ.hp - bDmg);
                b.life = 0;
                bulletUsed = true;
                for (let p = 0; p < 5; p++) {
                  g.hitParticles.push({
                    pos: b.pos.clone(),
                    vel: new THREE.Vector3((Math.random() - 0.5) * 4, 1.4 + Math.random() * 2, (Math.random() - 0.5) * 4),
                    life: 0.4,
                  });
                }
                if (civ.hp <= 0) {
                  civ.defeated = true;
                  civ.reviveTimer = 30;
                  audio.playCash();
                  setStats((s) => ({
                    ...s,
                    rubles: s.rubles + 40,
                    wantedStars: Math.min(5, Math.max(s.wantedStars + 1, 1)) as 0 | 1 | 2 | 3 | 4 | 5,
                  }));
                  setStatusToast(`${civ.name} вырублен (+40 ₽)!`);
                } else {
                  setStats((s) => ({
                    ...s,
                    wantedStars: Math.min(5, Math.max(s.wantedStars + 1, 1)) as 0 | 1 | 2 | 3 | 4 | 5,
                  }));
                  setStatusToast(`Попадание в ${civ.name} (${civ.hp}/${civ.maxHp} HP)!`);
                }
                break;
              }
            }
          }

          // Check Pisklya («Пискля») inside/outside his house
          if (!bulletUsed && !g.pisklya.defeated && b.pos.distanceTo(_tmpVec.set(g.pisklya.pos.x, 0.95, g.pisklya.pos.z)) < 1.05) {
            g.pisklya.hp = Math.max(0, g.pisklya.hp - bDmg);
            b.life = 0;
            bulletUsed = true;
            for (let p = 0; p < 6; p++) {
              g.hitParticles.push({
                pos: b.pos.clone(),
                vel: new THREE.Vector3((Math.random() - 0.5) * 5, 1.4 + Math.random() * 2, (Math.random() - 0.5) * 5),
                life: 0.42,
              });
            }
            if (g.pisklya.hp <= 0) {
              g.pisklya.defeated = true;
              g.pisklya.hostile = false;
              g.pisklya.reviveTimer = 36;
              audio.playCash();
              setStats((s) => ({ ...s, rubles: s.rubles + 110, makarovAmmo: s.makarovAmmo + 6 }));
              setStatusToast('Пискля повержен (+110 ₽, +6 патр. ПМ)!');
            } else {
              if (!g.pisklya.hostile) {
                g.pisklya.hostile = true;
                g.pisklya.shootCooldown = 0.25;
                g.pisklya.doorOpen = true;
              }
              setStatusToast(`Пискля (${g.pisklya.hp}/${g.pisklya.maxHp} HP): «МЕНЯ ЗАТУЛИЛИ!!» — палит с ПМ!`);
            }
          }

          // Check Electrician, Vodokanal Workers, Uncle Vitya & Armenians
          if (!bulletUsed) {
            const nVw = g.vodokanalWorkers.length;
            const nAr = g.armenians.length;
            const totalExtra = 2 + nVw + nAr;
            for (let ei = 0; ei < totalExtra; ei++) {
              let npc: { name: string; pos: THREE.Vector3; hp: number; maxHp: number; defeated: boolean; reviveTimer: number };
              let reward: number;
              let civ: boolean;
              if (ei === 0) {
                npc = g.electrician;
                reward = 60;
                civ = false;
              } else if (ei === 1) {
                npc = g.uncleVitya;
                reward = 110;
                civ = true;
              } else if (ei < 2 + nVw) {
                npc = g.vodokanalWorkers[ei - 2];
                reward = 65;
                civ = false;
              } else {
                npc = g.armenians[ei - 2 - nVw];
                reward = 95;
                civ = true;
              }
              if (!npc.defeated && b.pos.distanceTo(_tmpVec.set(npc.pos.x, 1.05, npc.pos.z)) < 1.0) {
                npc.hp = Math.max(0, npc.hp - bDmg);
                b.life = 0;
                bulletUsed = true;
                for (let p = 0; p < 5; p++) {
                  g.hitParticles.push({
                    pos: b.pos.clone(),
                    vel: new THREE.Vector3((Math.random() - 0.5) * 4, 1.4 + Math.random() * 2, (Math.random() - 0.5) * 4),
                    life: 0.4,
                  });
                }
                if (npc.hp <= 0) {
                  npc.defeated = true;
                  npc.reviveTimer = 34;
                  audio.playCash();
                  setStats((s) => ({
                    ...s,
                    rubles: s.rubles + reward,
                    wantedStars: civ ? (Math.min(5, Math.max(s.wantedStars + 1, 1)) as 0 | 1 | 2 | 3 | 4 | 5) : s.wantedStars,
                  }));
                  setStatusToast(`${npc.name} повержен (+${reward} ₽)!`);
                } else {
                  setStatusToast(`Попадание в ${npc.name} (${npc.hp}/${npc.maxHp} HP)!`);
                }
                break;
              }
            }
          }

          // Bullets hitting parked cars damage vehicle HP
          if (!bulletUsed) {
            for (let ci = 0; ci < cachedSmokeCars.length; ci++) {
              const [ckey, cpos] = cachedSmokeCars[ci];
              const isDrivingThis =
                (ckey === 'granta' && drivingLada) ||
                (ckey === 'lada2107' && drivingLada2107) ||
                (ckey === 'solaris' && drivingSolaris) ||
                (ckey === 'niva' && drivingNiva) ||
                (ckey === 'bmw' && drivingBmw) ||
                (ckey === 'lanos' && drivingLanos) ||
                (ckey === 'vaz2109' && drivingVaz2109) ||
                (ckey === 'vaz2110' && drivingVaz2110);
              if (!isDrivingThis && b.pos.distanceTo(_tmpVec.set(cpos.x, 0.8, cpos.z)) < 1.85) {
                g.vehicles[ckey].hp = Math.max(0, g.vehicles[ckey].hp - 12);
                b.life = 0;
                bulletUsed = true;
                for (let p = 0; p < 4; p++) {
                  g.hitParticles.push({
                    pos: b.pos.clone(),
                    vel: new THREE.Vector3((Math.random() - 0.5) * 4, 1.5, (Math.random() - 0.5) * 4),
                    life: 0.35,
                  });
                }
                break;
              }
            }
          }
        }
        if (b.life <= 0) g.bullets.splice(i, 1);
      }
      while (bulletPool.length < g.bullets.length) {
        const m = new THREE.Mesh(bulletGeo, bulletMat);
        scene.add(m);
        bulletPool.push(m);
      }
      for (let idx = 0; idx < bulletPool.length; idx++) {
        const m = bulletPool[idx];
        if (idx < g.bullets.length) {
          m.visible = true;
          m.position.copy(g.bullets[idx].pos);
          _tmpVec.copy(g.bullets[idx].pos).add(g.bullets[idx].vel);
          m.lookAt(_tmpVec);
        } else {
          m.visible = false;
        }
      }

      // Enemy Bullets Simulation (from Pisklya's PM Makarov)
      for (let i = g.enemyBullets.length - 1; i >= 0; i--) {
        const eb = g.enemyBullets[i];
        eb.pos.addScaledVector(eb.vel, delta);
        eb.life -= delta;
        if (eb.pos.y <= 0.04) {
          g.enemyBullets.splice(i, 1);
          continue;
        }
        if (!dead && eb.pos.distanceTo(_tmpVec.set(g.playerPos.x, g.playerPos.y + 1.15, g.playerPos.z)) < 0.88) {
          g.enemyBullets.splice(i, 1);
          g.damageFlashVal = 0.65;
          if (damageOverlayRef.current) damageOverlayRef.current.style.opacity = '0.65';
          audio.playMeleeHit();
          const dmg = eb.dmg || 14;
          setStats((s) => ({ ...s, hp: Math.max(0, s.hp - dmg) }));
          setStatusToast(`Пискля прошил с ПМ Макарова (-${dmg} HP)! «МЕНЯ ЗАТУЛИЛИ!!»`);
          continue;
        }
        if (eb.life <= 0) g.enemyBullets.splice(i, 1);
      }
      while (enemyBulletPool.length < g.enemyBullets.length) {
        const em = new THREE.Mesh(bulletGeo, enemyBulletMat);
        scene.add(em);
        enemyBulletPool.push(em);
      }
      for (let idx = 0; idx < enemyBulletPool.length; idx++) {
        const m = enemyBulletPool[idx];
        if (idx < g.enemyBullets.length) {
          m.visible = true;
          m.position.copy(g.enemyBullets[idx].pos);
          _tmpVec.copy(g.enemyBullets[idx].pos).add(g.enemyBullets[idx].vel);
          m.lookAt(_tmpVec);
        } else {
          m.visible = false;
        }
      }

      // Fox Fursuit AI + Sitting in Hideout Armchair + Arm/Hand/Leg/Tail Animation!
      let foxMoving = false;
      if (curStats.foxQuestState === 'SAVED') {
        g.foxPos.set(-68.35, 0.36, -46.38);
        foxRig.group.position.copy(g.foxPos);
        foxRig.group.rotation.y = Math.PI / 2 + 0.22;
        foxRig.leftLeg.rotation.x = -Math.PI / 2.2;
        foxRig.rightLeg.rotation.x = -Math.PI / 2.2;
        foxRig.leftArm.rotation.x = -0.35;
        foxRig.rightArm.rotation.x = -0.35;
        foxRig.tailGroup.rotation.y = Math.sin(elapsedAccum * 2.5) * 0.16;
      } else {
        if (curStats.foxQuestState === 'RESCUING') {
          _tmpVec.set(
            g.playerPos.x - Math.sin(g.playerYaw) * 1.9,
            0,
            g.playerPos.z - Math.cos(g.playerYaw) * 1.9
          );
          _tmpVec2.subVectors(_tmpVec, g.foxPos);
          if (_tmpVec2.length() > 0.6) {
            _tmpVec2.normalize();
            steerMoveAvoidObstacles(g.foxPos, g.foxPos.x + _tmpVec2.x, g.foxPos.z + _tmpVec2.z, 5.5 * delta, 0.4);
            foxRig.group.rotation.y = Math.atan2(_tmpVec2.x, _tmpVec2.z);
            foxMoving = true;
          }
        }
        foxRig.group.position.copy(g.foxPos);
        if (foxMoving) {
          const fSwing = Math.sin(elapsedAccum * 12) * 0.65;
          foxRig.leftLeg.rotation.x = fSwing;
          foxRig.rightLeg.rotation.x = -fSwing;
          foxRig.leftArm.rotation.x = -fSwing * 0.85;
          foxRig.rightArm.rotation.x = fSwing * 0.85;
          foxRig.tailGroup.rotation.y = Math.sin(elapsedAccum * 9) * 0.35;
        } else {
          foxRig.leftLeg.rotation.x = THREE.MathUtils.damp(foxRig.leftLeg.rotation.x, 0, 8, delta);
          foxRig.rightLeg.rotation.x = THREE.MathUtils.damp(foxRig.rightLeg.rotation.x, 0, 8, delta);
          foxRig.leftArm.rotation.x = THREE.MathUtils.damp(foxRig.leftArm.rotation.x, 0, 8, delta);
          foxRig.rightArm.rotation.x = -1.1 + Math.sin(elapsedAccum * 4) * 0.25;
          foxRig.tailGroup.rotation.y = Math.sin(elapsedAccum * 3.5) * 0.22;
        }
      }

      // Angry Saleswoman (Тётя Люба) AI — Defeated / Surrendered to PM / Chases with Mop (Швабра)!
      if (curStats.sellerDefeated) {
        sellerRig.group.rotation.x = Math.PI / 2;
        sellerRig.group.position.set(g.sellerPos.x, 0.25, g.sellerPos.z);
      } else if (g.sellerSurrenderTimer > 0) {
        g.sellerSurrenderTimer -= delta;
        sellerRig.group.rotation.x = 0;
        sellerRig.leftArm.rotation.x = -2.8;
        sellerRig.rightArm.rotation.x = -2.8;
        sellerRig.leftLeg.rotation.x = THREE.MathUtils.damp(sellerRig.leftLeg.rotation.x, 0, 8, delta);
        sellerRig.rightLeg.rotation.x = THREE.MathUtils.damp(sellerRig.rightLeg.rotation.x, 0, 8, delta);
        sellerRig.group.position.copy(g.sellerPos);
      } else {
        sellerRig.group.rotation.x = 0;
        if (g.sellerAngryTimer > 0 && !dead) {
          g.sellerAngryTimer -= delta;
          const sDir = g.playerPos.clone().sub(g.sellerPos);
          sDir.y = 0;
          const sDist = sDir.length();
          if (sDist > 1.35) {
            sDir.normalize();
            g.sellerPos.addScaledVector(sDir, 4.9 * delta);
            if (g.sellerPos.x > -5.5 && g.sellerPos.x < 5.5 && g.sellerPos.z > -14 && g.sellerPos.z < -6) {
              resolveBoxCollision(g.sellerPos, 0.4, -4.1, -0.5, -12.15, -11.25);
              resolveBoxCollision(g.sellerPos, 0.4, 1.0, 4.0, -12.18, -11.42);
              resolveBoxCollision(g.sellerPos, 0.4, 1.0, 4.0, -9.78, -9.02);
            }
            sellerRig.group.rotation.y = Math.atan2(sDir.x, sDir.z);
            const legSw = Math.sin(elapsedAccum * 14) * 0.6;
            sellerRig.leftLeg.rotation.x = legSw;
            sellerRig.rightLeg.rotation.x = -legSw;
            sellerRig.leftArm.rotation.x = -legSw * 0.5;
            sellerRig.rightArm.rotation.x = -0.8 + Math.sin(elapsedAccum * 16) * 0.7;
          } else if (elapsedAccum - g.sellerLastHit > 1.35) {
            g.sellerLastHit = elapsedAccum;
            audio.playMopHit();
            sellerRig.rightArm.rotation.x = -1.6;
            setStats((s) => ({ ...s, hp: Math.max(0, s.hp - 18) }));
            setStatusToast('Тётя Люба огрела тебя шваброй! (-18 HP) Беги из Сельпо!');
          }
          if (g.sellerAngryTimer <= 0) {
            setSellerAnger(0);
            setStatusToast('Тётя Люба вернулась за прилавок, бурча про спекулянтов.');
          }
        } else {
          const home = new THREE.Vector3(-2.1, 0.2, -12.4);
          const hDir = home.clone().sub(g.sellerPos);
          if (hDir.length() > 0.2) {
            hDir.normalize();
            g.sellerPos.addScaledVector(hDir, 3.2 * delta);
            sellerRig.group.rotation.y = Math.atan2(hDir.x, hDir.z);
          } else {
            sellerRig.group.rotation.y = 0.2;
          }
          sellerRig.leftLeg.rotation.x = THREE.MathUtils.damp(sellerRig.leftLeg.rotation.x, 0, 8, delta);
          sellerRig.rightLeg.rotation.x = THREE.MathUtils.damp(sellerRig.rightLeg.rotation.x, 0, 8, delta);
          sellerRig.leftArm.rotation.x = THREE.MathUtils.damp(sellerRig.leftArm.rotation.x, 0, 8, delta);
          sellerRig.rightArm.rotation.x = THREE.MathUtils.damp(sellerRig.rightArm.rotation.x, 0, 8, delta);
        }
        sellerRig.group.position.copy(g.sellerPos);
      }

      // Arched Greenhouse Moisture, Plant Care, Auto-Drip, Phytolamps, Vent & Fertilizer Growth (Теплица у дома ГГ)
      if (g.greenhouseFertTimer > 0) g.greenhouseFertTimer = Math.max(0, g.greenhouseFertTimer - delta);
      greenhouse.ventPivot.rotation.x = THREE.MathUtils.damp(
        greenhouse.ventPivot.rotation.x,
        g.greenhouseVentOpen ? -0.58 : 0,
        8,
        delta
      );
      greenhouse.growLight.intensity = g.greenhouseLampsOn ? (isNight ? 11 : 6.5) : 0;
      greenhouse.growLampMat.emissiveIntensity = g.greenhouseLampsOn ? 1.8 : 0.1;

      g.gardenPlots.forEach((slot, idx) => {
        if (g.greenhouseAutoDrip) {
          slot.water = Math.min(100, slot.water + delta * 3.8);
        } else {
          const evap = g.greenhouseVentOpen ? 0.8 : 1.15;
          slot.water = Math.max(0, slot.water - delta * evap);
        }
        slot.care = Math.max(0, slot.care - delta * (g.greenhouseVentOpen ? 0.45 : 0.72));
        if (slot.stage === 1 || slot.stage === 2) {
          if (slot.water > 4) {
            const lampBonus = g.greenhouseLampsOn ? 1.35 : 0.85;
            const fertBonus = g.greenhouseFertTimer > 0 ? 2.1 : 1.0;
            const rate = (0.035 + (slot.water / 100) * 0.048 + (slot.care / 100) * 0.042) * lampBonus * fertBonus;
            slot.progress += delta * rate;
            if (slot.progress >= 1) {
              slot.stage += 1;
              slot.progress = 0;
            }
          }
        }
        const soilMat = greenhouse.soilMats[idx];
        if (soilMat) {
          const wet = slot.water / 100;
          soilMat.color.setRGB(
            THREE.MathUtils.lerp(0.42, 0.16, wet),
            THREE.MathUtils.lerp(0.32, 0.11, wet),
            THREE.MathUtils.lerp(0.22, 0.07, wet)
          );
        }
        const plant = greenhouse.plants[idx];
        plant.sprout.visible = slot.stage === 1;
        plant.growing.visible = slot.stage === 2;
        plant.mature.visible = slot.stage === 3;
      });
      greenhouse.waterSprayGroup.visible = g.waterSprayTimer > 0 || g.greenhouseAutoDrip;
      if (g.waterSprayTimer > 0 || g.greenhouseAutoDrip) {
        greenhouse.waterSprayGroup.children.forEach((drop, di) => {
          drop.position.y = 0.45 + (1.8 - ((elapsedAccum * 2.2 + di * 0.17) % 1.45));
        });
      }

      // Flying Stone Physics
      if (g.stoneFlying) {
        g.stoneFlying.t += delta * 2.4;
        if (g.stoneFlying.t >= 1) {
          const hitPos = g.stoneFlying.end.clone();
          const useId = g.stoneFlying.useId;
          g.stoneFlying = null;
          audio.playStoneHit();

          if (!curMods.infiniteStone) g.stoneGroundPos = hitPos;
          if (useId === 1 && !curStats.grishaDefeated) {
            g.grishaHp = Math.max(0, g.grishaHp - 35);
            setGrishaHpUI(g.grishaHp);
            audio.playWhistle();
            if (g.grishaHp <= 0) {
              defeatGrishaPermanently('Камень на Оби');
            } else {
              setStats((s) => ({ ...s, wantedStars: Math.min(5, s.wantedStars + 1) as 0 | 1 | 2 | 3 | 4 | 5 }));
              setStatusToast(`Камнем в Гришу (-35 HP, осталось ${g.grishaHp}/150)! +1 звезда розыска!`);
            }
          } else if (useId === 3) {
            g.barsikHasStone = true;
            g.stoneGroundPos = null;
            audio.playMeow();
            setStatusToast('Кот Барсик обиделся и утащил Камень на Оби!');
          } else if (useId === 2) {
            g.queueScatteredTimer = 14;
            g.queuePlayerSlot = 0;
            setQueueScatteredUI(true);
            setQueuePosUI(0);
            audio.playSquelch();
            setStatusToast('Камень угодил в живую очередь у Сельпо — народ разбежался! Касса свободна 14с!');
          } else if (useId === 6) {
            setActiveMiniGame('TAX_EVASION');
          } else {
            const useObj = STONE_USES.find((u) => u.id === useId);
            setStatusToast(`${useObj?.name}: ${useObj?.description}`);
          }
        } else {
          worldStone.visible = true;
          worldStone.position.lerpVectors(g.stoneFlying.start, g.stoneFlying.end, g.stoneFlying.t);
          worldStone.position.y += Math.sin(g.stoneFlying.t * Math.PI) * 2.8;
        }
      } else if (g.stoneGroundPos) {
        worldStone.visible = true;
        worldStone.position.copy(g.stoneGroundPos);
        worldStone.rotation.y += delta * 2;
      } else {
        worldStone.visible = false;
      }

      // Real 3D Selpo Queue Villagers AI (stand in line, shuffle, complain or scatter from Stone)
      if (g.queueScatteredTimer > 0) {
        g.queueScatteredTimer = Math.max(0, g.queueScatteredTimer - delta);
        if (g.queueScatteredTimer <= 0) {
          setQueueScatteredUI(false);
        }
      }
      g.queueShiftTimer += delta;
      g.queueVillagers.forEach((qv, qi) => {
        const rig = queueRigs[qi];
        if (qv.defeated) {
          rig.group.rotation.x = Math.PI / 2;
          rig.group.position.set(qv.pos.x, 0.22, qv.pos.z);
          return;
        }
        rig.group.rotation.x = 0;
        let tx = qv.basePos.x;
        let tz = qv.basePos.z;
        let targetYaw = qv.yaw;
        if (g.queueScatteredTimer > 0) {
          tx = qv.basePos.x + (qi % 2 === 0 ? 1.8 : 2.8);
          tz = qv.basePos.z + 1.4 + qi * 0.2;
          targetYaw = Math.PI / 2;
        } else {
          if (qi >= g.queuePlayerSlot) tz += 0.7;
          tx += Math.sin(elapsedAccum * 1.1 + qi * 1.7) * 0.08;
        }
        const dx = tx - qv.pos.x;
        const dz = tz - qv.pos.z;
        const dist = Math.hypot(dx, dz);
        if (dist > 0.08) {
          qv.pos.x += dx * Math.min(1, delta * 3.8);
          qv.pos.z += dz * Math.min(1, delta * 3.8);
          rig.group.rotation.y = Math.atan2(dx, dz);
          const sw = Math.sin(elapsedAccum * 11 + qi) * 0.52;
          rig.leftLeg.rotation.x = sw;
          rig.rightLeg.rotation.x = -sw;
          rig.leftArm.rotation.x = g.queueScatteredTimer > 0 ? -2.3 + Math.sin(elapsedAccum * 16 + qi) * 0.4 : -sw * 0.6;
          rig.rightArm.rotation.x = g.queueScatteredTimer > 0 ? -2.3 + Math.cos(elapsedAccum * 16 + qi) * 0.4 : sw * 0.6;
        } else {
          rig.group.rotation.y = targetYaw;
          rig.leftLeg.rotation.x = THREE.MathUtils.damp(rig.leftLeg.rotation.x, 0, 8, delta);
          rig.rightLeg.rotation.x = THREE.MathUtils.damp(rig.rightLeg.rotation.x, 0, 8, delta);
          rig.leftArm.rotation.x = -0.2 + Math.sin(elapsedAccum * 2.4 + qi) * 0.14;
          rig.rightArm.rotation.x = -0.35 + Math.cos(elapsedAccum * 2.1 + qi) * 0.12;
        }
        rig.group.position.copy(qv.pos);
      });

      // Named Village NPCs & Defeated States (Babka, Vasya, Nurse, Petya, Danil, Armen, Syava, Highway Girl)
      const syncDefeatedGroup = (npcObj: { pos: THREE.Vector3; defeated: boolean }, obj3d: THREE.Object3D) => {
        if (npcObj.defeated) {
          obj3d.rotation.x = Math.PI / 2;
          obj3d.position.set(npcObj.pos.x, 0.22, npcObj.pos.z);
          return true;
        }
        obj3d.rotation.x = 0;
        return false;
      };
      if (!syncDefeatedGroup(g.namedNpcs.babka, babkaRig.group)) {
        const bDist = Math.hypot(g.playerPos.x - g.namedNpcs.babka.pos.x, g.playerPos.z - g.namedNpcs.babka.pos.z);
        if (bDist < 42) {
          const targetBabkaYaw =
            bDist < 11
              ? Math.atan2(g.playerPos.x - g.namedNpcs.babka.pos.x, g.playerPos.z - g.namedNpcs.babka.pos.z)
              : 0.25;
          let yawDiff = targetBabkaYaw - babkaRig.group.rotation.y;
          while (yawDiff > Math.PI) yawDiff -= Math.PI * 2;
          while (yawDiff < -Math.PI) yawDiff += Math.PI * 2;
          babkaRig.group.rotation.y += yawDiff * Math.min(1, delta * 3.5);
          babkaRig.rightArm.rotation.x = -0.32 + Math.sin(elapsedAccum * 2.1) * 0.1;
          babkaRig.leftArm.rotation.x = -0.45 + Math.sin(elapsedAccum * 3.2) * 0.08;
        }
      }
      if (!syncDefeatedGroup(g.namedNpcs.vasya, vasyaRig.group)) {
        if (Math.hypot(g.playerPos.x - g.namedNpcs.vasya.pos.x, g.playerPos.z - g.namedNpcs.vasya.pos.z) < 42) {
          vasyaRig.rightArm.rotation.x = -0.2 + Math.sin(elapsedAccum * 3.1) * 0.2;
        }
      }
      if (!syncDefeatedGroup(g.namedNpcs.nurse, nurseRig.group)) {
        if (Math.hypot(g.playerPos.x - g.namedNpcs.nurse.pos.x, g.playerPos.z - g.namedNpcs.nurse.pos.z) < 42) {
          nurseRig.leftArm.rotation.x = Math.sin(elapsedAccum * 2.0) * 0.1;
          nurseRig.rightArm.rotation.x = -0.3 + Math.cos(elapsedAccum * 2.2) * 0.15;
        }
      }
      if (!syncDefeatedGroup(g.namedNpcs.highwayGirl, highwayGirlRig.group)) {
        if (Math.hypot(g.playerPos.x - g.namedNpcs.highwayGirl.pos.x, g.playerPos.z - g.namedNpcs.highwayGirl.pos.z) < 44) {
          highwayGirlRig.rightArm.rotation.x = -0.8 + Math.sin(elapsedAccum * 3.6) * 0.3;
          highwayGirlRig.leftArm.rotation.x = Math.sin(elapsedAccum * 1.8) * 0.1;
        }
      }
      syncDefeatedGroup(g.namedNpcs.petya, petyaRig);
      syncDefeatedGroup(g.namedNpcs.danil, danilRig);
      syncDefeatedGroup(g.namedNpcs.armen, armenRig);
      syncDefeatedGroup(g.namedNpcs.syava, syavaRig);
      if (!syncDefeatedGroup(g.namedNpcs.vasyaMech, vasyaMechRig.group)) {
        if (Math.hypot(g.playerPos.x - g.namedNpcs.vasyaMech.pos.x, g.playerPos.z - g.namedNpcs.vasyaMech.pos.z) < 42) {
          vasyaMechRig.rightArm.rotation.x = -0.35 + Math.sin(elapsedAccum * 3.0) * 0.18;
        }
      }
      if (!syncDefeatedGroup(g.namedNpcs.dumpScavenger, dumpScavengerRig.group)) {
        if (Math.hypot(g.playerPos.x - g.namedNpcs.dumpScavenger.pos.x, g.playerPos.z - g.namedNpcs.dumpScavenger.pos.z) < 42) {
          dumpScavengerRig.group.position.copy(g.namedNpcs.dumpScavenger.pos);
          dumpScavengerRig.rightArm.rotation.x = -0.28 + Math.sin(elapsedAccum * 2.3) * 0.14;
          dumpScavengerRig.leftArm.rotation.x = -0.22 + Math.cos(elapsedAccum * 2.1) * 0.1;
        }
      }

      // 2 Bank Pension Grandmas inside Village Bank (-31, -5.2)
      const nearBank = Math.hypot(g.playerPos.x + 31, g.playerPos.z + 5.2) < 40;
      g.bankGrandmas.forEach((bg, bi) => {
        const rig = bankGrandmaRigs[bi];
        if (bg.defeated) {
          rig.group.rotation.x = Math.PI / 2;
          rig.group.position.set(bg.pos.x, 0.22, bg.pos.z);
          return;
        }
        rig.group.rotation.x = 0;
        rig.group.position.copy(bg.pos);
        if (nearBank) {
          rig.leftArm.rotation.x = -0.25 + Math.sin(elapsedAccum * 2.2 + bi) * 0.1;
          rig.rightArm.rotation.x = -0.3 + Math.cos(elapsedAccum * 2.4 + bi) * 0.1;
        }
      });

      // Trap-House Junkies inside Abandoned Junkie House (-54, 47)
      g.trapJunkies.forEach((tj, ti) => {
        const rig = trapJunkieRigs[ti];
        if (tj.defeated) {
          rig.group.rotation.x = Math.PI / 2;
          rig.group.rotation.z = 0;
          rig.group.position.set(tj.pos.x, 0.24, tj.pos.z);
          return;
        }
        rig.group.rotation.x = 0;
        if (tj.hostile && !dead) {
          rig.group.rotation.z = 0;
          const dist = Math.hypot(g.playerPos.x - tj.pos.x, g.playerPos.z - tj.pos.z);
          if (dist > 1.25 && dist < 20) {
            steerMoveAvoidObstacles(tj.pos, g.playerPos.x, g.playerPos.z, 4.4 * delta, 0.38);
            rig.group.rotation.y = Math.atan2(g.playerPos.x - tj.pos.x, g.playerPos.z - tj.pos.z);
            const sw = Math.sin(elapsedAccum * 13 + ti) * 0.58;
            rig.leftLeg.rotation.x = sw;
            rig.rightLeg.rotation.x = -sw;
            rig.rightArm.rotation.x = -0.8 + Math.sin(elapsedAccum * 15) * 0.55;
          } else if (dist <= 1.25 && elapsedAccum - tj.lastHit > 1.5) {
            tj.lastHit = elapsedAccum;
            g.damageFlashVal = 0.42;
            audio.playMeleeHit();
            rig.rightArm.rotation.x = -1.7;
            setStats((s) => ({ ...s, hp: Math.max(0, s.hp - 12) }));
            setStatusToast(`${tj.name} врезал из угла (-12 HP)!`);
          }
        } else {
          rig.leftLeg.rotation.x = 0;
          rig.rightLeg.rotation.x = 0;
          rig.group.rotation.z = Math.sin(elapsedAccum * 8 + ti) * 0.08;
          rig.leftArm.rotation.x = -0.4 + Math.sin(elapsedAccum * 6 + ti) * 0.2;
          rig.rightArm.rotation.x = -0.4 + Math.cos(elapsedAccum * 6 + ti) * 0.2;
        }
        rig.group.position.copy(tj.pos);
      });

      // 2nd Drug Den Junkies at Proletarka Priton #2 (192, 0, 93)
      for (let pi = 0; pi < g.proletarkaJunkies.length; pi++) {
        const pj = g.proletarkaJunkies[pi];
        const rig = proletarkaJunkieRigs[pi];
        if (pj.defeated) {
          rig.group.rotation.x = Math.PI / 2;
          rig.group.rotation.z = 0;
          rig.group.position.set(pj.pos.x, 0.24, pj.pos.z);
          continue;
        }
        rig.group.rotation.x = 0;
        if (pj.hostile && !dead) {
          rig.group.rotation.z = 0;
          const dist = Math.hypot(g.playerPos.x - pj.pos.x, g.playerPos.z - pj.pos.z);
          if (dist > 1.25 && dist < 24) {
            steerMoveAvoidObstacles(pj.pos, g.playerPos.x, g.playerPos.z, 4.5 * delta, 0.38);
            rig.group.rotation.y = Math.atan2(g.playerPos.x - pj.pos.x, g.playerPos.z - pj.pos.z);
            const sw = Math.sin(elapsedAccum * 13 + pi) * 0.58;
            rig.leftLeg.rotation.x = sw;
            rig.rightLeg.rotation.x = -sw;
            rig.rightArm.rotation.x = -0.8 + Math.sin(elapsedAccum * 15) * 0.55;
          } else if (dist <= 1.25 && elapsedAccum - pj.lastHit > 1.5) {
            pj.lastHit = elapsedAccum;
            g.damageFlashVal = 0.42;
            audio.playMeleeHit();
            rig.rightArm.rotation.x = -1.7;
            setStats((s) => ({ ...s, hp: Math.max(0, s.hp - 12) }));
            setStatusToast(`${pj.name} врезал из притона Пролетарки (-12 HP)!`);
          }
        } else {
          rig.leftLeg.rotation.x = 0;
          rig.rightLeg.rotation.x = 0;
          rig.group.rotation.z = Math.sin(elapsedAccum * 7.5 + pi * 1.4) * 0.08;
          rig.leftArm.rotation.x = -0.38 + Math.sin(elapsedAccum * 5.6 + pi) * 0.2;
          rig.rightArm.rotation.x = -0.38 + Math.cos(elapsedAccum * 5.6 + pi) * 0.2;
        }
        rig.group.position.copy(pj.pos);
      }

      // Outskirt Zeks (Neutral until provoked!) & Hostile Gypsies near South Abandoned Houses (-34, 108) & (-12, 114)
      const updateHostileBand = (
        arr: typeof g.outskirtZeks,
        rigs: typeof outskirtZekRigs,
        hitMsg: string,
        dmg: number,
        onlyWhenHostile: boolean
      ) => {
        arr.forEach((npc, idx) => {
          const rig = rigs[idx];
          if (npc.defeated) {
            rig.group.rotation.x = Math.PI / 2;
            rig.group.position.set(npc.pos.x, 0.22, npc.pos.z);
            return;
          }
          rig.group.rotation.x = 0;
          const dist = Math.hypot(g.playerPos.x - npc.pos.x, g.playerPos.z - npc.pos.z);
          const isAggro = !onlyWhenHostile || npc.hostile;
          if (!dead && isAggro && dist < 24 && dist > 1.35) {
            steerMoveAvoidObstacles(npc.pos, g.playerPos.x, g.playerPos.z, 4.6 * delta, 0.42);
            rig.group.rotation.y = Math.atan2(g.playerPos.x - npc.pos.x, g.playerPos.z - npc.pos.z);
            const sw = Math.sin(elapsedAccum * 13 + idx) * 0.6;
            rig.leftLeg.rotation.x = sw;
            rig.rightLeg.rotation.x = -sw;
            rig.leftArm.rotation.x = -sw * 0.6;
            rig.rightArm.rotation.x = -0.85 + Math.sin(elapsedAccum * 15) * 0.55;
          } else if (!dead && isAggro && dist <= 1.35 && elapsedAccum - npc.lastHit > 1.45) {
            npc.lastHit = elapsedAccum;
            g.damageFlashVal = 0.45;
            audio.playMeleeHit();
            rig.rightArm.rotation.x = -1.75;
            setStats((s) => ({ ...s, hp: Math.max(0, s.hp - dmg) }));
            setStatusToast(`${npc.name} ${hitMsg} (-${dmg} HP)!`);
          } else {
            const hd = Math.hypot(npc.home.x - npc.pos.x, npc.home.z - npc.pos.z);
            if (hd > 0.35) {
              steerMoveAvoidObstacles(npc.pos, npc.home.x, npc.home.z, 2.5 * delta, 0.42);
              rig.group.rotation.y = Math.atan2(npc.home.x - npc.pos.x, npc.home.z - npc.pos.z);
            } else {
              rig.group.rotation.y = Math.PI;
            }
            rig.leftLeg.rotation.x = THREE.MathUtils.damp(rig.leftLeg.rotation.x, 0, 8, delta);
            rig.rightLeg.rotation.x = THREE.MathUtils.damp(rig.rightLeg.rotation.x, 0, 8, delta);
            rig.leftArm.rotation.x = Math.sin(elapsedAccum * 2 + idx) * 0.12;
            rig.rightArm.rotation.x = -0.25 + Math.cos(elapsedAccum * 2 + idx) * 0.12;
          }
          rig.group.position.copy(npc.pos);
        });
      };
      updateHostileBand(g.outskirtZeks, outskirtZekRigs, 'пырнул заточкой', 16, true);
      updateHostileBand(g.outskirtGypsies, outskirtGypsyRigs, 'вмазал кастетом', 14, false);

      // Pisklya («Пискля») AI — at PC until pestered, then yells «МЕНЯ ЗАТУЛИЛИ» and shoots PM Makarov!
      const pk = g.pisklya;
      if (pk.muzzleFlashTimer > 0) pk.muzzleFlashTimer = Math.max(0, pk.muzzleFlashTimer - delta);
      pisklyaRig.muzzleFlashMesh.visible = pk.muzzleFlashTimer > 0;
      if (pk.defeated) {
        pisklyaRig.group.rotation.x = Math.PI / 2;
        pisklyaRig.group.position.set(pk.pos.x, 0.22, pk.pos.z);
        pisklyaRig.makarovMesh.visible = false;
      } else if (pk.hostile && !dead) {
        pisklyaRig.group.rotation.x = 0;
        pisklyaRig.makarovMesh.visible = true;
        const pDist = Math.hypot(g.playerPos.x - pk.pos.x, g.playerPos.z - pk.pos.z);
        const insidePisklyaRoom = pk.pos.x >= -59.2 && pk.pos.x <= -52.8 && pk.pos.z >= -9.2 && pk.pos.z <= -3.8;
        if (insidePisklyaRoom && !insidePisklya) {
          pk.doorOpen = true;
          steerMoveAvoidObstacles(pk.pos, -56.0, -3.1, 4.2 * delta, 0.4);
          pisklyaRig.group.rotation.y = Math.atan2(-56.0 - pk.pos.x, -3.1 - pk.pos.z);
        } else if (pDist > 5.5 && pDist < 34) {
          steerMoveAvoidObstacles(pk.pos, g.playerPos.x, g.playerPos.z, 4.0 * delta, 0.42);
          pisklyaRig.group.rotation.y = Math.atan2(g.playerPos.x - pk.pos.x, g.playerPos.z - pk.pos.z);
        } else {
          pisklyaRig.group.rotation.y = Math.atan2(g.playerPos.x - pk.pos.x, g.playerPos.z - pk.pos.z);
        }
        pisklyaRig.leftLeg.rotation.x = pDist > 5.5 && pDist < 34 ? Math.sin(elapsedAccum * 12) * 0.55 : 0;
        pisklyaRig.rightLeg.rotation.x = pDist > 5.5 && pDist < 34 ? -Math.sin(elapsedAccum * 12) * 0.55 : 0;
        pisklyaRig.rightArm.rotation.x = -1.42;
        pisklyaRig.leftArm.rotation.x = -1.2;
        if (pDist < 28 && !g.inSizo && (insidePisklya || !insidePisklyaRoom)) {
          pk.shootCooldown -= delta;
          if (pk.shootCooldown <= 0) {
            pk.shootCooldown = 1.25;
            pk.muzzleFlashTimer = 0.08;
            audio.playGunshot();
            const gunOrigin = new THREE.Vector3(pk.pos.x, pk.pos.y + 1.38, pk.pos.z);
            const aimTarget = new THREE.Vector3(
              g.playerPos.x + (Math.random() - 0.5) * 0.4,
              g.playerPos.y + 1.15,
              g.playerPos.z + (Math.random() - 0.5) * 0.4
            );
            const shootDir = aimTarget.sub(gunOrigin).normalize();
            g.enemyBullets.push({
              pos: gunOrigin.addScaledVector(shootDir, 0.55),
              vel: shootDir.multiplyScalar(42),
              life: 1.4,
              dmg: 14,
            });
          }
        }
        pisklyaRig.group.position.copy(pk.pos);
      } else {
        pisklyaRig.group.rotation.x = 0;
        pisklyaRig.makarovMesh.visible = false;
        pk.pos.copy(pk.home);
        pisklyaRig.group.position.set(pk.pos.x, 0.16, pk.pos.z);
        pisklyaRig.group.rotation.y = Math.PI;
        pisklyaRig.leftLeg.rotation.x = -Math.PI / 2.25;
        pisklyaRig.rightLeg.rotation.x = -Math.PI / 2.25;
        pisklyaRig.leftArm.rotation.x = -1.05 + Math.sin(elapsedAccum * 14) * 0.06;
        pisklyaRig.rightArm.rotation.x = -1.05 + Math.cos(elapsedAccum * 15) * 0.06;
      }

      // Drunk Electrician, Drunk Vodokanal Workers, Uncle Vitya & Armenians Idle / Sway / Defeated Sync
      if (g.electrician.defeated) {
        electricianRig.group.rotation.set(Math.PI / 2, 0, 0);
        electricianRig.group.position.set(g.electrician.pos.x, 0.22, g.electrician.pos.z);
      } else {
        electricianRig.group.rotation.set(0, 0, Math.sin(elapsedAccum * 1.9) * 0.08);
        electricianRig.group.position.copy(g.electrician.pos);
        electricianRig.rightArm.rotation.x = -0.85 - Math.abs(Math.sin(elapsedAccum * 1.6)) * 0.45;
        electricianRig.leftArm.rotation.x = Math.sin(elapsedAccum * 2.1) * 0.12;
      }
      g.vodokanalWorkers.forEach((vw, idx) => {
        const rig = vodokanalWorkerRigs[idx];
        if (vw.defeated) {
          rig.group.rotation.set(Math.PI / 2, 0, 0);
          rig.group.position.set(vw.pos.x, 0.22, vw.pos.z);
        } else {
          rig.group.rotation.set(0, idx === 0 ? 0.35 : -0.4, Math.sin(elapsedAccum * 2.2 + idx * 1.4) * 0.09);
          rig.group.position.copy(vw.pos);
          rig.rightArm.rotation.x = -0.82 - Math.abs(Math.sin(elapsedAccum * 1.8 + idx)) * 0.48;
          rig.leftArm.rotation.x = Math.cos(elapsedAccum * 2.0 + idx) * 0.14;
        }
      });
      if (g.uncleVitya.defeated) {
        uncleVityaRig.group.rotation.x = Math.PI / 2;
        uncleVityaRig.group.position.set(g.uncleVitya.pos.x, 0.22, g.uncleVitya.pos.z);
      } else {
        uncleVityaRig.group.rotation.x = 0;
        uncleVityaRig.group.position.copy(g.uncleVitya.pos);
        uncleVityaRig.leftArm.rotation.x = -0.25 + Math.sin(elapsedAccum * 2.2) * 0.1;
        uncleVityaRig.rightArm.rotation.x = -0.35 + Math.cos(elapsedAccum * 2.0) * 0.12;
      }
      g.armenians.forEach((ar, idx) => {
        const rig = armenianRigs[idx];
        if (ar.defeated) {
          rig.group.rotation.x = Math.PI / 2;
          rig.group.position.set(ar.pos.x, 0.22, ar.pos.z);
        } else {
          rig.group.rotation.x = 0;
          rig.group.position.copy(ar.pos);
          rig.leftArm.rotation.x = -0.2 + Math.sin(elapsedAccum * 2.4 + idx) * 0.14;
          rig.rightArm.rotation.x = -0.28 + Math.cos(elapsedAccum * 2.2 + idx) * 0.16;
        }
      });

      // Automatic NPC & Police Recovery Timers (all villagers & cops eventually stand back up!)
      if (curStats.grishaDefeated && g.grishaReviveTimer > 0) {
        g.grishaReviveTimer -= delta;
        if (g.grishaReviveTimer <= 0) {
          g.grishaHp = 150;
          setGrishaHpUI(150);
          setStats((s) => ({ ...s, grishaDefeated: false }));
          setStatusToast('Участковый Гриша очухался и снова заступил на дежурство!');
        }
      }
      if (curStats.sellerDefeated && g.sellerReviveTimer > 0) {
        g.sellerReviveTimer -= delta;
        if (g.sellerReviveTimer <= 0) {
          g.sellerHp = 120;
          setSellerHpUI(120);
          setStats((s) => ({ ...s, sellerDefeated: false }));
          setStatusToast('Тётя Люба встала на ноги и вернулась за прилавок Сельпо!');
        }
      }
      const tickRevivePool = (
        list: { defeated: boolean; reviveTimer: number; hp: number; maxHp: number; hostile?: boolean }[]
      ) => {
        for (let i = 0; i < list.length; i++) {
          const item = list[i];
          if (item.defeated) {
            item.reviveTimer = (item.reviveTimer || 30) - delta;
            if (item.reviveTimer <= 0) {
              item.defeated = false;
              item.hp = item.maxHp;
              item.reviveTimer = 0;
              if ('hostile' in item) item.hostile = false;
            }
          }
        }
      };
      tickRevivePool(cachedReviveAll);
      if (!g.pisklya.defeated && !g.pisklya.hostile) g.pisklya.talkCount = Math.min(g.pisklya.talkCount, 2);

      // Village Ambulance («Скорая 103») — parked at Hospital Depot (-62.2, 9.5) until someone needs help!
      const amb = g.ambulance;
      if (amb.sirenTimer > 0) amb.sirenTimer -= delta;
      if (amb.healPulse > 0) amb.healPulse -= delta;
      const ambMoving =
        (amb.state === 'RESPONDING' || amb.state === 'TRANSPORTING' || amb.state === 'RETURNING') && amb.stopTimer <= 0;
      const ambLights = ambMoving && (isNight || isDusk || amb.state === 'RESPONDING' || amb.state === 'TRANSPORTING');
      ambulanceModel.headlightL.intensity = ambLights ? 15 : 0;
      ambulanceModel.headlightR.intensity = ambLights ? 15 : 0;
      const ambBlink = Math.sin(elapsedAccum * 14) > 0;
      const ambBeaconActive =
        amb.state === 'RESPONDING' || amb.state === 'TRANSPORTING' || amb.stopTimer > 0 || amb.healPulse > 0;
      (ambulanceModel.beaconBlue.material as THREE.MeshStandardMaterial).emissiveIntensity =
        ambBeaconActive ? (ambBlink ? 2.4 : 0.25) : 0.12;
      (ambulanceModel.beaconRed.material as THREE.MeshStandardMaterial).emissiveIntensity =
        ambBeaconActive ? (!ambBlink ? 2.4 : 0.25) : 0.12;

      const findNearestPatient = (): { pos: THREE.Vector3; dist: number; riderId?: number } | null => {
        let bestPos: THREE.Vector3 | null = null;
        let bestDist = 240;
        let bestRiderId: number | undefined = undefined;
        for (let ri = 0; ri < g.pitBikeRiders.length; ri++) {
          const r = g.pitBikeRiders[ri];
          if (r.state === 'DOWN') {
            const rd = Math.hypot(r.riderPos.x - amb.pos.x, r.riderPos.z - amb.pos.z);
            if (rd < bestDist) {
              bestDist = rd;
              bestPos = r.riderPos;
              bestRiderId = r.id;
            }
          }
        }
        if (curStats.grishaDefeated) {
          const gd = Math.hypot(g.grishaPos.x - amb.pos.x, g.grishaPos.z - amb.pos.z);
          if (gd < bestDist) {
            bestDist = gd;
            bestPos = g.grishaPos;
            bestRiderId = undefined;
          }
        }
        for (let pi = 0; pi < cachedAmbulancePatients.length; pi++) {
          const pc = cachedAmbulancePatients[pi];
          if (pc.defeated) {
            const pd = Math.hypot(pc.pos.x - amb.pos.x, pc.pos.z - amb.pos.z);
            if (pd < bestDist) {
              bestDist = pd;
              bestPos = pc.pos;
              bestRiderId = undefined;
            }
          }
        }
        return bestPos ? { pos: bestPos, dist: bestDist, riderId: bestRiderId } : null;
      };

      const smoothAmbYaw = (tx: number, tz: number) => {
        const want = Math.atan2(tx - amb.pos.x, tz - amb.pos.z);
        const diff = Math.atan2(Math.sin(want - amb.yaw), Math.cos(want - amb.yaw));
        amb.yaw += diff * Math.min(1, delta * 7.5);
      };

      const nextPatient = amb.state === 'TRANSPORTING' ? null : findNearestPatient();

      if (amb.state === 'TRANSPORTING') {
        if (amb.stopTimer > 0) {
          amb.stopTimer -= delta;
        } else {
          const distDepot = Math.hypot(-62.0 - amb.pos.x, 9.5 - amb.pos.z);
          if (distDepot < 1.3) {
            const carried =
              amb.carryingRiderId !== null
                ? g.pitBikeRiders.find((r) => r.id === amb.carryingRiderId)
                : undefined;
            if (carried) {
              carried.state = 'IN_HOSPITAL';
              carried.hospitalTimer = 120;
              carried.permanentlyDown = false;
              carried.ditchCrash = false;
              carried.looted = false;
              g.hospitalDoorOpen = true;
              amb.healPulse = 2.8;
              audio.playHeal();
              setStatusToast(`Скорая доставила ${carried.name} в Больницу — будет лежать ~2 мин!`);
            }
            amb.carryingRiderId = null;
            amb.stuckTimer = 0;
            const more = findNearestPatient();
            if (more) {
              amb.state = 'RESPONDING';
            } else {
              amb.pos.set(-62.0, 0, 9.5);
              amb.yaw = Math.PI;
              amb.state = 'AT_DEPOT';
            }
          } else {
            const preAmbX = amb.pos.x;
            const preAmbZ = amb.pos.z;
            const distEntry = Math.hypot(-62.0 - amb.pos.x, 2.0 - amb.pos.z);
            const atRoadEntrance = amb.pos.z > 2.8 && Math.abs(amb.pos.x + 62.0) < 2.6;
            const tx = -62.0;
            const tz = atRoadEntrance || distEntry < 2.6 ? 9.5 : 2.0;
            steerMoveAvoidObstacles(amb.pos, tx, tz, 9.8 * delta, 1.05);
            smoothAmbYaw(tx, tz);
            if (Math.hypot(amb.pos.x - preAmbX, amb.pos.z - preAmbZ) < 0.015) {
              amb.stuckTimer += delta;
              if (amb.stuckTimer > 2.5) {
                amb.pos.set(-62.0, 0, 2.0);
                amb.stuckTimer = 0;
              }
            } else {
              amb.stuckTimer = 0;
            }
            ambulanceModel.wheels.forEach((w) => {
              w.rotation.x += delta * 18;
            });
          }
        }
      } else if (amb.state === 'HEALING') {
        amb.stopTimer -= delta;
        if (amb.stopTimer <= 0) {
          let healedCount = 0;
          if (curStats.grishaDefeated && Math.hypot(g.grishaPos.x - amb.pos.x, g.grishaPos.z - amb.pos.z) < 8.5) {
            g.grishaHp = 150;
            g.grishaReviveTimer = 0;
            setGrishaHpUI(150);
            setStats((s) => ({ ...s, grishaDefeated: false }));
            healedCount++;
          }
          for (let pi = 0; pi < cachedAmbulancePatients.length; pi++) {
            const p = cachedAmbulancePatients[pi];
            if (p.defeated && Math.hypot(p.pos.x - amb.pos.x, p.pos.z - amb.pos.z) < 8.5) {
              p.defeated = false;
              p.hp = p.maxHp;
              p.reviveTimer = 0;
              if ('hostile' in p) (p as { hostile: boolean }).hostile = false;
              healedCount++;
            }
          }
          if (healedCount > 0) {
            amb.healPulse = 2.5;
            audio.playHeal();
            setStatusToast(`Карета скорой подняла на ноги ${healedCount} чел. и возвращается в депо!`);
          }
          amb.stuckTimer = 0;
          amb.state = findNearestPatient() ? 'RESPONDING' : 'RETURNING';
        }
      } else if (nextPatient) {
        if (amb.state === 'AT_DEPOT' && Math.hypot(g.playerPos.x - amb.pos.x, g.playerPos.z - amb.pos.z) < 65) {
          amb.sirenTimer = 4.0;
          audio.playAmbulanceSiren();
        }
        amb.state = 'RESPONDING';
        if (nextPatient.riderId !== undefined && nextPatient.dist < 5.8) {
          const picked = g.pitBikeRiders.find((r) => r.id === nextPatient.riderId);
          if (picked && picked.state === 'DOWN') {
            picked.state = 'IN_AMBULANCE';
            amb.carryingRiderId = picked.id;
            amb.state = 'TRANSPORTING';
            amb.stopTimer = 1.1;
            amb.sirenTimer = 5.0;
            amb.stuckTimer = 0;
            audio.playAmbulanceSiren();
            setStatusToast(`Скорая погрузила ${picked.name} и везёт в Больницу!`);
          }
        } else if (nextPatient.dist < 5.5) {
          amb.state = 'HEALING';
          amb.stopTimer = 2.2;
          amb.stuckTimer = 0;
          if (amb.sirenTimer <= 0 && Math.hypot(g.playerPos.x - amb.pos.x, g.playerPos.z - amb.pos.z) < 55) {
            amb.sirenTimer = 4.0;
            audio.playAmbulanceSiren();
          }
        } else {
          // Pull cleanly south onto road1 (-62, 2) before steering across village if leaving Depot bay
          const preAmbX = amb.pos.x;
          const preAmbZ = amb.pos.z;
          const leavingDepot = amb.pos.z > 3.6 && Math.abs(amb.pos.x + 62.0) < 3.0;
          const targetX = leavingDepot ? -62.0 : nextPatient.pos.x;
          const targetZ = leavingDepot ? 2.0 : nextPatient.pos.z;
          steerMoveAvoidObstacles(amb.pos, targetX, targetZ, 9.6 * delta, 1.05);
          smoothAmbYaw(targetX, targetZ);
          if (Math.hypot(amb.pos.x - preAmbX, amb.pos.z - preAmbZ) < 0.015) {
            amb.stuckTimer += delta;
            if (amb.stuckTimer > 2.5) {
              amb.pos.x += (Math.random() - 0.5) * 2.5;
              amb.pos.z = Math.abs(amb.pos.z - 2) < 12 ? 2.0 : amb.pos.z + (Math.random() - 0.5) * 2.5;
              amb.stuckTimer = 0;
            }
          } else {
            amb.stuckTimer = 0;
          }
          ambulanceModel.wheels.forEach((w) => {
            w.rotation.x += delta * 18;
          });
        }
      } else if (amb.state === 'RETURNING') {
        const distDepot = Math.hypot(-62.0 - amb.pos.x, 9.5 - amb.pos.z);
        if (distDepot < 0.85) {
          amb.pos.set(-62.0, 0, 9.5);
          amb.yaw = Math.PI;
          amb.state = 'AT_DEPOT';
          amb.stuckTimer = 0;
        } else {
          const preAmbX = amb.pos.x;
          const preAmbZ = amb.pos.z;
          const distEntry = Math.hypot(-62.0 - amb.pos.x, 2.0 - amb.pos.z);
          const atRoadEntrance = amb.pos.z > 2.8 && Math.abs(amb.pos.x + 62.0) < 2.6;
          const tx = -62.0;
          const tz = atRoadEntrance || distEntry < 2.6 ? 9.5 : 2.0;
          steerMoveAvoidObstacles(amb.pos, tx, tz, 7.6 * delta, 1.05);
          smoothAmbYaw(tx, tz);
          if (Math.hypot(amb.pos.x - preAmbX, amb.pos.z - preAmbZ) < 0.015) {
            amb.stuckTimer += delta;
            if (amb.stuckTimer > 2.5) {
              amb.pos.set(-62.0, 0, 9.5);
              amb.yaw = Math.PI;
              amb.state = 'AT_DEPOT';
              amb.stuckTimer = 0;
            }
          } else {
            amb.stuckTimer = 0;
          }
          ambulanceModel.wheels.forEach((w) => {
            w.rotation.x += delta * 14;
          });
        }
      } else {
        amb.pos.set(-62.0, 0, 9.5);
        amb.yaw = Math.PI;
        amb.stuckTimer = 0;
      }
      ambulanceModel.group.position.copy(amb.pos);
      ambulanceModel.group.rotation.y = amb.yaw;

      // Village Concert Arena + Noggano («Застрахуй братуху») stage animation & spatial proximity music
      const distArena = Math.hypot(g.playerPos.x - 96, g.playerPos.z - 22);
      if (distArena < 20 && !g.nogganoAutoMuted && !audio.nogganoPlaying) {
        audio.toggleNogganoConcert(true);
        setNogganoPlayingUI(true);
        setStatusToast('Ноггано на сцене: «Застрахуй братуху, застрахуй!»');
      } else if (distArena > 32 && audio.nogganoPlaying) {
        audio.toggleNogganoConcert(false);
        setNogganoPlayingUI(false);
      }
      if (audio.nogganoPlaying) {
        const vol = Math.max(0.12, Math.min(1.0, 1.0 - Math.max(0, distArena - 8) / 24));
        audio.setNogganoVolume(vol);
      }
      const nggActive = audio.nogganoPlaying || distArena < 25;
      villageArena.spotlights.forEach((sp, si) => {
        sp.intensity = nggActive ? 8 + Math.sin(elapsedAccum * 7 + si * 2.1) * 6 : isNight && distArena < 65 ? 5 : 0;
      });
      if (distArena < 52) {
        villageArena.nogganoRig.group.position.y = 1.05 + (audio.nogganoPlaying ? Math.abs(Math.sin(elapsedAccum * 7.6)) * 0.14 : 0);
        villageArena.nogganoRig.rightArm.rotation.x = -1.25 + Math.sin(elapsedAccum * 8) * 0.25;
        villageArena.nogganoRig.leftArm.rotation.x = -0.6 + Math.cos(elapsedAccum * 7) * 0.35;
      }

      if (Math.hypot(g.playerPos.x + 21, g.playerPos.z - 9.8) < 36) {
        sizoDetaineeRigs.forEach((sr, sIdx) => {
          sr.leftArm.rotation.x = -0.3 + Math.sin(elapsedAccum * 2.2 + sIdx) * 0.14;
          sr.rightArm.rotation.x = -0.3 + Math.cos(elapsedAccum * 2.4 + sIdx) * 0.14;
        });
      }

      // Police Sergeants AI (Multi-Stage Grapple Arrest, no buggy flashlight cones)
      let anyCopGrabbing = false;
      g.sergeants.forEach((sg, idx) => {
        const rig = sergeantRigs[idx].rig;
        if (sg.defeated) {
          rig.group.rotation.x = Math.PI / 2;
          rig.group.position.set(sg.pos.x, 0.22, sg.pos.z);
          return;
        }
        rig.group.rotation.x = 0;
        const shouldChase =
          !dead &&
          !g.inSizo &&
          (curStats.wantedStars >= 3 || (curStats.grishaDefeated && curStats.wantedStars > 0));

        if (shouldChase) {
          const isInsideStation = sg.pos.z < 12.6 && sg.pos.x > -25.6 && sg.pos.x < -20.6;
          if (isInsideStation && g.playerPos.z > 12.5) {
            g.policeDoorOpen = true;
            steerMoveAvoidObstacles(sg.pos, -22.5, 13.7, 5.2 * delta, 0.42);
            sg.pos.y = sg.pos.z < 12.8 ? 0.18 : 0;
            rig.group.rotation.y = Math.atan2(-22.5 - sg.pos.x, 13.7 - sg.pos.z);
            const sw = Math.sin(elapsedAccum * 12 + idx) * 0.62;
            rig.leftLeg.rotation.x = sw;
            rig.rightLeg.rotation.x = -sw;
            rig.leftArm.rotation.x = -sw * 0.65;
            rig.rightArm.rotation.x = -0.75 + Math.cos(elapsedAccum * 14 + idx) * 0.45;
          } else {
            const d = Math.hypot(g.playerPos.x - sg.pos.x, g.playerPos.z - sg.pos.z);
            if (d > 2.15) {
              const moved = steerMoveAvoidObstacles(sg.pos, g.playerPos.x, g.playerPos.z, 5.2 * delta, 0.45);
              sg.pos.y = sg.pos.z < 12.8 && sg.pos.x > -25.6 && sg.pos.x < -16.4 ? 0.18 : 0;
              if (moved) {
                rig.group.rotation.y = Math.atan2(g.playerPos.x - sg.pos.x, g.playerPos.z - sg.pos.z);
                const sw = Math.sin(elapsedAccum * 12 + idx) * 0.62;
                rig.leftLeg.rotation.x = sw;
                rig.rightLeg.rotation.x = -sw;
                rig.leftArm.rotation.x = -sw * 0.65;
                rig.rightArm.rotation.x = -0.75 + Math.cos(elapsedAccum * 14 + idx) * 0.45;
              }
            } else {
              rig.group.rotation.y = Math.atan2(g.playerPos.x - sg.pos.x, g.playerPos.z - sg.pos.z);
              if (elapsedAccum - g.lastArrestTime > 12 && g.arrestCooldown <= 0) {
                anyCopGrabbing = true;
                g.arrestingOfficerName = sg.name;
                rig.leftArm.rotation.x = -1.45;
                rig.rightArm.rotation.x = -1.45;
                g.arrestProgress = Math.min(100, g.arrestProgress + delta * (d < 1.35 ? 34 : 21));
                if (g.arrestProgress >= 100) {
                  g.arrestProgress = 0;
                  setArrestProgressUI(0);
                  g.lastArrestTime = elapsedAccum;
                  audio.playWhistle();
                  g.playerPos.set(-19.6, 0.18, 10.1);
                  g.sizoDoorOpen = false;
                  g.policeDoorOpen = true;
                  g.inSizo = true;
                  g.sizoServeTimer = 10;
                  setSizoServeSecUI(10);
                  setStats((s) => ({ ...s, wantedStars: 0, transport: 'Пешком' }));
                  setStatusToast(`${sg.name} скрутил тебя и закрыл в СИЗО!`);
                }
              } else if (d <= 1.55 && elapsedAccum - sg.lastHit > 1.65) {
                sg.lastHit = elapsedAccum;
                g.damageFlashVal = 0.55;
                audio.playMeleeHit();
                rig.rightArm.rotation.x = -1.85;
                setStats((s) => ({ ...s, hp: Math.max(0, s.hp - 18) }));
                setStatusToast(`${sg.name} огрел дубинкой (-18 HP)!`);
              }
            }
          }
        } else {
          const hd = Math.hypot(sg.home.x - sg.pos.x, sg.home.z - sg.pos.z);
          if (hd > 0.35) {
            const needEnterDoor = sg.home.z < 12.6 && sg.pos.z > 12.75;
            if (needEnterDoor) g.policeDoorOpen = true;
            const navX = needEnterDoor ? -22.5 : sg.home.x;
            const navZ = needEnterDoor ? 12.0 : sg.home.z;
            steerMoveAvoidObstacles(sg.pos, navX, navZ, 3.0 * delta, 0.42);
            sg.pos.y = sg.pos.z < 12.8 && sg.pos.x > -25.6 && sg.pos.x < -16.4 ? 0.18 : 0;
            rig.group.rotation.y = Math.atan2(navX - sg.pos.x, navZ - sg.pos.z);
            const sw = Math.sin(elapsedAccum * 9 + idx) * 0.45;
            rig.leftLeg.rotation.x = sw;
            rig.rightLeg.rotation.x = -sw;
          } else {
            sg.pos.y = sg.home.y;
            rig.group.rotation.y = sg.rotY;
            rig.leftLeg.rotation.x = THREE.MathUtils.damp(rig.leftLeg.rotation.x, 0, 8, delta);
            rig.rightLeg.rotation.x = THREE.MathUtils.damp(rig.rightLeg.rotation.x, 0, 8, delta);
          }
          rig.leftArm.rotation.x = Math.sin(elapsedAccum * 1.8 + idx) * 0.08;
          rig.rightArm.rotation.x = -0.15 + Math.cos(elapsedAccum * 2.1 + idx) * 0.08;
        }
        rig.group.position.copy(sg.pos);
      });

      if (Math.hypot(g.playerPos.x - 34, g.playerPos.z - 13.5) < 42) {
        g.busStopNpcs.forEach((bn, idx) => {
          const br = busStopNpcRigs[idx];
          if (bn.defeated) {
            br.group.rotation.x = Math.PI / 2;
            br.group.position.set(bn.pos.x, 0.22, bn.pos.z);
            return;
          }
          br.group.rotation.x = 0;
          br.leftArm.rotation.x = Math.sin(elapsedAccum * 1.7 + idx * 1.2) * 0.12;
          br.rightArm.rotation.x = -0.25 + Math.cos(elapsedAccum * 1.9 + idx) * 0.12;
        });
      }

      // Salty Junkie («Солевой наркоман») at Bus Stop staring at sky
      if (!syncDefeatedGroup(g.namedNpcs.salty, saltyJunkieRig.group)) {
        if (Math.hypot(g.playerPos.x - g.namedNpcs.salty.pos.x, g.playerPos.z - g.namedNpcs.salty.pos.z) < 42) {
          saltyJunkieRig.headGroup.rotation.x = -1.08 + Math.sin(elapsedAccum * 9.5) * 0.09;
          saltyJunkieRig.headGroup.rotation.z = Math.sin(elapsedAccum * 13.0) * 0.14;
          saltyJunkieRig.leftArm.rotation.x = -0.45 + Math.sin(elapsedAccum * 11) * 0.18;
          saltyJunkieRig.rightArm.rotation.x = -0.45 + Math.cos(elapsedAccum * 12) * 0.18;
        }
      }

      // Furry Otter «Чейз» inside Abandoned School (68, 0.2, 43.2)
      if (g.chaseNpc.defeated) {
        chaseRig.group.rotation.x = Math.PI / 2;
        chaseRig.group.position.set(g.chaseNpc.pos.x, 0.24, g.chaseNpc.pos.z);
      } else {
        chaseRig.group.rotation.x = 0;
        chaseRig.group.position.copy(g.chaseNpc.pos);
        if (Math.hypot(g.playerPos.x - g.chaseNpc.pos.x, g.playerPos.z - g.chaseNpc.pos.z) < 42) {
          chaseRig.tailGroup.rotation.y = Math.sin(elapsedAccum * 3.2) * 0.25;
          chaseRig.leftArm.rotation.x = -0.25 + Math.sin(elapsedAccum * 2.2) * 0.1;
          chaseRig.rightArm.rotation.x = -0.35 + Math.cos(elapsedAccum * 2.4) * 0.12;
        }
      }

      // Sergey Skyline seated with bottle in mouth at gaming laptop (-68.75, 0.16, 47.82)
      if (g.sergeyNpc.defeated) {
        sergeyNpcRig.group.rotation.x = Math.PI / 2;
        sergeyNpcRig.group.position.set(g.sergeyNpc.pos.x, 0.28, g.sergeyNpc.pos.z);
      } else {
        sergeyNpcRig.group.rotation.x = 0;
        sergeyNpcRig.group.position.copy(g.sergeyNpc.pos);
        if (Math.hypot(g.playerPos.x - g.sergeyNpc.pos.x, g.playerPos.z - g.sergeyNpc.pos.z) < 35) {
          sergeyNpcRig.head.rotation.x = 0.08 + Math.sin(elapsedAccum * 3.8) * 0.06;
          sergeyNpcRig.leftArm.rotation.x = -0.95 + Math.sin(elapsedAccum * 11) * 0.08;
          sergeyNpcRig.rightArm.rotation.x = -0.95 + Math.cos(elapsedAccum * 12) * 0.08;
        }
      }

      // 3 Gypsies at Gypsy House (15.6, 0, 86) — Idle or Hostile Attack
      g.gypsies.forEach((gp, gi) => {
        const rig = gypsyRigs[gi];
        if (gp.defeated) {
          rig.group.rotation.x = Math.PI / 2;
          rig.group.position.set(gp.pos.x, 0.22, gp.pos.z);
          return;
        }
        rig.group.rotation.x = 0;
        if (gp.hostile && !dead) {
          const dist = Math.hypot(g.playerPos.x - gp.pos.x, g.playerPos.z - gp.pos.z);
          if (dist > 1.35 && dist < 26) {
            steerMoveAvoidObstacles(gp.pos, g.playerPos.x, g.playerPos.z, 4.7 * delta, 0.42);
            rig.group.rotation.y = Math.atan2(g.playerPos.x - gp.pos.x, g.playerPos.z - gp.pos.z);
            const sw = Math.sin(elapsedAccum * 13 + gi) * 0.62;
            rig.leftLeg.rotation.x = sw;
            rig.rightLeg.rotation.x = -sw;
            rig.leftArm.rotation.x = -sw * 0.65;
            rig.rightArm.rotation.x = -0.85 + Math.sin(elapsedAccum * 15) * 0.6;
          } else if (dist <= 1.35 && elapsedAccum - gp.lastHit > 1.45) {
            gp.lastHit = elapsedAccum;
            g.damageFlashVal = 0.48;
            audio.playMeleeHit();
            rig.rightArm.rotation.x = -1.7;
            setStats((s) => ({ ...s, hp: Math.max(0, s.hp - 14) }));
            setStatusToast(`${gp.name} вмазал нагайкой (-14 HP)!`);
          }
        } else {
          const hd = Math.hypot(gp.home.x - gp.pos.x, gp.home.z - gp.pos.z);
          if (hd > 0.25) {
            steerMoveAvoidObstacles(gp.pos, gp.home.x, gp.home.z, 2.5 * delta, 0.42);
            rig.group.rotation.y = Math.atan2(gp.home.x - gp.pos.x, gp.home.z - gp.pos.z);
          } else {
            rig.group.rotation.y = Math.PI;
          }
          if (Math.hypot(g.playerPos.x - gp.pos.x, g.playerPos.z - gp.pos.z) < 42) {
            rig.leftLeg.rotation.x = THREE.MathUtils.damp(rig.leftLeg.rotation.x, 0, 8, delta);
            rig.rightLeg.rotation.x = THREE.MathUtils.damp(rig.rightLeg.rotation.x, 0, 8, delta);
            rig.leftArm.rotation.x = Math.sin(elapsedAccum * 2.1 + gi) * 0.14;
            rig.rightArm.rotation.x = -0.25 + Math.cos(elapsedAccum * 2.3 + gi) * 0.14;
          }
        }
        rig.group.position.copy(gp.pos);
      });

      // 4 Strolling Village Pedestrians patrolling sidewalks
      g.strollingVillagers.forEach((sv, si) => {
        const rig = strollerRigs[si];
        if (sv.defeated) {
          rig.group.rotation.x = Math.PI / 2;
          rig.group.position.set(sv.pos.x, 0.22, sv.pos.z);
          return;
        }
        rig.group.rotation.x = 0;
        const target = sv.dir > 0 ? sv.pB : sv.pA;
        const dx = target.x - sv.pos.x;
        const dz = target.z - sv.pos.z;
        const dist = Math.hypot(dx, dz);
        if (dist < 0.45) {
          sv.dir *= -1;
        } else {
          const vx = (dx / dist) * sv.speed;
          const vz = (dz / dist) * sv.speed;
          sv.pos.x += vx * delta;
          sv.pos.z += vz * delta;
          rig.group.position.copy(sv.pos);
          rig.group.rotation.y = Math.atan2(dx, dz);
          if (Math.hypot(g.playerPos.x - sv.pos.x, g.playerPos.z - sv.pos.z) < 48) {
            const sw = Math.sin(elapsedAccum * 8.5 + si * 1.3) * 0.52;
            rig.leftLeg.rotation.x = sw;
            rig.rightLeg.rotation.x = -sw;
            rig.leftArm.rotation.x = -sw * 0.65;
            rig.rightArm.rotation.x = sw * 0.65;
          }
        }
      });

      // Cat Barsik AI + Hissing Defense Animation (flattened ears, fangs, arched back)
      let barsikMoving = false;
      const distPlayerBarsik = Math.hypot(g.playerPos.x - g.barsikPos.x, g.playerPos.z - g.barsikPos.z);
      if (!dead && distPlayerBarsik < 2.15 && elapsedAccum - g.barsikLastAutoHiss > 6.5) {
        g.barsikLastAutoHiss = elapsedAccum;
        g.barsikHissTimer = 1.65;
        audio.playCatHiss();
        setStatusToast('Барсик зашипел: «ШШШХ!» — не подходи близко!');
      }

      if (g.barsikHasStone) {
        const dir = _tmpVec.set(6.2 - g.barsikPos.x, 0, -1.8 - g.barsikPos.z);
        if (dir.length() > 0.6) {
          dir.normalize();
          g.barsikPos.addScaledVector(dir, 4.4 * delta);
          barsikRig.group.rotation.y = Math.atan2(dir.x, dir.z);
          barsikMoving = true;
        }
      } else if (g.stoneGroundPos) {
        const dir = _tmpVec.copy(g.stoneGroundPos).sub(g.barsikPos);
        if (dir.length() > 0.5) {
          dir.normalize();
          g.barsikPos.addScaledVector(dir, 3.8 * delta);
          barsikRig.group.rotation.y = Math.atan2(dir.x, dir.z);
          barsikMoving = true;
        } else {
          g.barsikHasStone = true;
          g.stoneGroundPos = null;
          g.barsikHissTimer = 1.6;
          audio.playCatHiss();
          setStatusToast('Кот Барсик зашипел и утащил Камень на Оби! Догони кота!');
        }
      } else if (g.barsikHissTimer > 0) {
        barsikRig.group.rotation.y = Math.atan2(g.playerPos.x - g.barsikPos.x, g.playerPos.z - g.barsikPos.z);
      } else {
        g.barsikPos.x = 4.5 + Math.sin(elapsedAccum * 0.7) * 2.2;
        g.barsikPos.z = 4.5 + Math.cos(elapsedAccum * 0.5) * 2.2;
        barsikRig.group.rotation.y = Math.atan2(Math.cos(elapsedAccum * 0.7) * 0.7, -Math.sin(elapsedAccum * 0.5) * 0.5);
        barsikMoving = true;
        barsikRig.group.position.y = curMods.breakGame ? 0.8 + Math.sin(elapsedAccum * 6) * 0.6 : 0;
      }

      barsikRig.group.position.x = g.barsikPos.x;
      barsikRig.group.position.z = g.barsikPos.z;
      if (g.barsikHissTimer > 0) {
        g.barsikHissTimer -= delta;
        barsikRig.earL.rotation.z = THREE.MathUtils.damp(barsikRig.earL.rotation.z, 0.72, 16, delta);
        barsikRig.earR.rotation.z = THREE.MathUtils.damp(barsikRig.earR.rotation.z, -0.72, 16, delta);
        barsikRig.jaw.rotation.x = THREE.MathUtils.damp(barsikRig.jaw.rotation.x, 0.52, 18, delta);
        barsikRig.body.position.y = THREE.MathUtils.damp(barsikRig.body.position.y, 0.3, 12, delta);
        barsikRig.tail.rotation.x = THREE.MathUtils.damp(barsikRig.tail.rotation.x, 0.5, 14, delta);
        barsikRig.tail.rotation.z = Math.sin(elapsedAccum * 18) * 0.45;
      } else {
        barsikRig.earL.rotation.z = THREE.MathUtils.damp(barsikRig.earL.rotation.z, 0, 10, delta);
        barsikRig.earR.rotation.z = THREE.MathUtils.damp(barsikRig.earR.rotation.z, 0, 10, delta);
        barsikRig.jaw.rotation.x = THREE.MathUtils.damp(barsikRig.jaw.rotation.x, 0, 12, delta);
        barsikRig.body.position.y = THREE.MathUtils.damp(barsikRig.body.position.y, 0.25, 10, delta);
        barsikRig.tail.rotation.x = THREE.MathUtils.damp(barsikRig.tail.rotation.x, 0, 10, delta);
        barsikRig.tail.rotation.z = Math.sin(elapsedAccum * 6.5) * 0.35;
      }
      if (barsikMoving) {
        const catSwing = Math.sin(elapsedAccum * 14) * 0.45;
        barsikRig.legs[0].rotation.x = catSwing;
        barsikRig.legs[1].rotation.x = -catSwing;
        barsikRig.legs[2].rotation.x = -catSwing;
        barsikRig.legs[3].rotation.x = catSwing;
      }

      // Forest Swamp Crocodile AI (Patrols swamp, lunges/snaps jaws, or lies defeated)
      if (g.crocCalmTimer > 0) g.crocCalmTimer = Math.max(0, g.crocCalmTimer - delta);
      if (g.crocSnapTimer > 0) g.crocSnapTimer = Math.max(0, g.crocSnapTimer - delta);
      if (curStats.crocDefeated) {
        crocRig.group.rotation.z = Math.PI;
        crocRig.group.position.set(g.crocPos.x, 0.36, g.crocPos.z);
        crocRig.lowerJaw.rotation.x = 0.2;
      } else {
        crocRig.group.rotation.z = 0;
        const distPlayerCroc = Math.hypot(g.playerPos.x - g.crocPos.x, g.playerPos.z - g.crocPos.z);
        const playerNearSwamp = Math.hypot(g.playerPos.x - -92, g.playerPos.z - 89) < 7.5;
        if (!dead && g.crocCalmTimer <= 0 && playerNearSwamp) {
          const cDir = _tmpVec.set(g.playerPos.x - g.crocPos.x, 0, g.playerPos.z - g.crocPos.z);
          const cDist = cDir.length();
          if (cDist > 1.75) {
            cDir.normalize();
            g.crocPos.addScaledVector(cDir, 3.3 * delta);
            crocRig.group.rotation.y = Math.atan2(cDir.x, cDir.z);
          } else {
            crocRig.group.rotation.y = Math.atan2(cDir.x, cDir.z);
            if (elapsedAccum - g.crocLastBite > 1.65) {
              g.crocLastBite = elapsedAccum;
              g.crocSnapTimer = 0.5;
              audio.playCrocSnap();
              setStats((s) => ({ ...s, hp: Math.max(0, s.hp - 20) }));
              setStatusToast('Лесной крокодил укусил тебя за сапог (-20 HP)! Отбейся или покорми его!');
            }
          }
        } else {
          const targetX = -92 + Math.cos(elapsedAccum * 0.55) * 2.2;
          const targetZ = 89 + Math.sin(elapsedAccum * 0.55) * 2.2;
          const dx = targetX - g.crocPos.x;
          const dz = targetZ - g.crocPos.z;
          g.crocPos.x += dx * Math.min(1, delta * 2.2);
          g.crocPos.z += dz * Math.min(1, delta * 2.2);
          crocRig.group.rotation.y = Math.atan2(dx, dz);
        }
        crocRig.group.position.copy(g.crocPos);
        crocRig.tailSeg1.rotation.y = Math.sin(elapsedAccum * 4.5) * 0.28;
        crocRig.tailSeg2.rotation.y = Math.sin(elapsedAccum * 4.5 - 0.8) * 0.32;
        const cWalk = Math.sin(elapsedAccum * 9) * 0.35;
        crocRig.legs[0].rotation.x = cWalk;
        crocRig.legs[1].rotation.x = -cWalk;
        crocRig.legs[2].rotation.x = -cWalk;
        crocRig.legs[3].rotation.x = cWalk;
        crocRig.lowerJaw.rotation.x =
          g.crocSnapTimer > 0
            ? 0.58 * Math.abs(Math.sin(elapsedAccum * 22))
            : distPlayerCroc < 5.5 && g.crocCalmTimer <= 0
              ? 0.25 + Math.sin(elapsedAccum * 6) * 0.12
              : 0.06;
      }

      // Schoolboys on Farting 125cc Pit Bikes (Patrol roads, 2-stroke fart & smoke, crash cleanly without flicker!)
      for (let idx = 0; idx < g.pitBikeRiders.length; idx++) {
        const rider = g.pitBikeRiders[idx];
        const { bikeRig, boyRig } = pitBikeRigs[idx];
        if (rider.state === 'RIDING') {
          boyRig.group.visible = true;
          bikeRig.group.visible = true;
          boyRig.group.rotation.order = 'YXZ';
          bikeRig.group.rotation.order = 'YXZ';
          rider.crashCooldown = Math.max(0, rider.crashCooldown - delta);
          rider.poleCooldown = Math.max(0, rider.poleCooldown - delta);
          rider.fartCooldown -= delta;
          if (rider.fartCooldown <= 0) {
            rider.fartCooldown = 0.28 + Math.random() * 0.32;
            const dPlayer = Math.hypot(g.playerPos.x - rider.pos.x, g.playerPos.z - rider.pos.z);
            if (dPlayer < 34) {
              audio.playPitBikeFart(Math.max(0.18, 1 - dPlayer / 34));
            }
            if (g.smokePuffs.length < 36) {
              g.smokePuffs.push({
                pos: new THREE.Vector3(
                  rider.pos.x - Math.sin(rider.yaw) * 0.72,
                  0.62,
                  rider.pos.z - Math.cos(rider.yaw) * 0.72
                ),
                life: 0.85,
              });
            }
          }

          const wp = rider.waypoints[rider.wpIdx];
          const dir = _tmpVec.set(wp.x - rider.pos.x, 0, wp.z - rider.pos.z);
          const distWp = dir.length();
          if (distWp < 1.35) {
            rider.wpIdx = (rider.wpIdx + 1) % rider.waypoints.length;
          } else {
            dir.normalize();
            const targetYaw = Math.atan2(dir.x, dir.z);

            let crashedObj = false;
            if (rider.crashCooldown <= 0) {
              for (let pi = 0; pi < poleCoords.length; pi++) {
                const px = poleCoords[pi][0];
                const pz = poleCoords[pi][1];
                if (Math.hypot(px - rider.pos.x, pz - rider.pos.z) < 0.95) {
                  crashedObj = true;
                  break;
                }
              }
              if (!crashedObj) {
                for (let li = 0; li < lampCoords.length; li++) {
                  const lx = lampCoords[li][0];
                  const lz = lampCoords[li][1];
                  if (Math.hypot(lx - rider.pos.x, lz - rider.pos.z) < 0.9) {
                    crashedObj = true;
                    break;
                  }
                }
              }
            }

            if (crashedObj) {
              const intoDitch = Math.random() < 0.1;
              rider.state = 'FLYING';
              rider.ditchCrash = intoDitch;
              rider.permanentlyDown = intoDitch;
              rider.downTimer = intoDitch ? 999999 : 14.5;
              rider.looted = false;
              rider.crashCooldown = 26;
              rider.poleCooldown = 14;
              const sideDir = Math.random() < 0.5 ? 1 : -1;
              const perpX = Math.cos(rider.yaw) * sideDir;
              const perpZ = -Math.sin(rider.yaw) * sideDir;
              if (intoDitch) {
                rider.pos.x += perpX * 3.8;
                rider.pos.z += perpZ * 3.8;
                rider.riderPos.set(rider.pos.x, 0.9, rider.pos.z);
                rider.riderVel.set(perpX * 3.6 + Math.sin(rider.yaw) * 1.8, 6.8, perpZ * 3.6 + Math.cos(rider.yaw) * 1.8);
              } else {
                rider.riderPos.set(rider.pos.x, 0.9, rider.pos.z);
                rider.riderVel.set(
                  Math.sin(rider.yaw) * 7.8 + (Math.random() - 0.5) * 1.5,
                  6.2,
                  Math.cos(rider.yaw) * 7.8 + (Math.random() - 0.5) * 1.5
                );
              }
              if (Math.hypot(g.playerPos.x - rider.pos.x, g.playerPos.z - rider.pos.z) < 55) {
                audio.playBikeCrash();
                setStatusToast(
                  intoDitch
                    ? `${rider.name} на питбайке улетел в придорожную канаву и больше не встанет!`
                    : `${rider.name} на пердящем питбайке врезался в столб и вылетел в грязь!`
                );
              }
              for (let p = 0; p < 7; p++) {
                g.hitParticles.push({
                  pos: new THREE.Vector3(rider.pos.x, 0.85, rider.pos.z),
                  vel: new THREE.Vector3((Math.random() - 0.5) * 5, 1.5 + Math.random() * 2.5, (Math.random() - 0.5) * 5),
                  life: 0.5,
                });
              }
            } else {
              const hitBus = Math.hypot(g.busPos.x - rider.pos.x, g.busPos.z - rider.pos.z) < 2.6;
              const hitNiva = Math.hypot(g.nivaPos.x - rider.pos.x, g.nivaPos.z - rider.pos.z) < 2.1;
              if (hitBus || hitNiva) {
                rider.hp = Math.max(0, rider.hp - 25);
                if (hitNiva) g.vehicles.niva.hp = Math.max(0, g.vehicles.niva.hp - 5);
                if (rider.hp <= 0) {
                  rider.state = 'FLYING';
                  rider.ditchCrash = false;
                  rider.permanentlyDown = false;
                  rider.downTimer = 14.5;
                  rider.riderPos.set(rider.pos.x, 0.9, rider.pos.z);
                  rider.riderVel.set(Math.sin(rider.yaw) * 4.5, 6.0, Math.cos(rider.yaw) * 4.5);
                  audio.playBikeCrash();
                } else {
                  rider.yaw += 0.9;
                  rider.pos.x += Math.sin(rider.yaw) * 1.4;
                  rider.pos.z += Math.cos(rider.yaw) * 1.4;
                }
              } else {
                if (
                  !dead &&
                  isPlayerOnFoot &&
                  elapsedAccum - g.vehicleHitLastTime > 2.0 &&
                  Math.hypot(g.playerPos.x - rider.pos.x, g.playerPos.z - rider.pos.z) < 1.15
                ) {
                  g.vehicleHitLastTime = elapsedAccum;
                  g.damageFlashVal = 0.45;
                  audio.playBikeCrash();
                  setStats((s) => ({ ...s, hp: Math.max(0, s.hp - 10) }));
                  setStatusToast(`${rider.name} задел тебя питбайком (-10 HP)!`);
                }
                const yawDiff = Math.atan2(Math.sin(targetYaw - rider.yaw), Math.cos(targetYaw - rider.yaw));
                rider.yaw += yawDiff * Math.min(1, delta * 9.0);
                rider.pos.x += Math.sin(rider.yaw) * rider.speed * delta;
                rider.pos.z += Math.cos(rider.yaw) * rider.speed * delta;
                resolveNpcWorldCollisions(rider.pos, 0.55);
              }
              bikeRig.frontWheel.rotation.x += delta * 18;
              bikeRig.rearWheel.rotation.x += delta * 18;
              bikeRig.group.position.copy(rider.pos);
              bikeRig.group.rotation.set(0, rider.yaw, Math.sin(elapsedAccum * 4 + idx) * 0.04);

              boyRig.group.position.set(rider.pos.x, 0.44, rider.pos.z);
              boyRig.group.rotation.set(0.2, rider.yaw, 0);
              boyRig.leftArm.rotation.x = -1.15;
              boyRig.rightArm.rotation.x = -1.15;
              boyRig.leftLeg.rotation.x = -0.55;
              boyRig.rightLeg.rotation.x = -0.55;
            }
          }
        } else if (rider.state === 'FLYING') {
          boyRig.group.visible = true;
          bikeRig.group.visible = true;
          rider.riderVel.y -= 14.5 * delta;
          rider.riderPos.addScaledVector(rider.riderVel, delta);
          bikeRig.group.rotation.order = 'YXZ';
          bikeRig.group.position.set(rider.pos.x, 0.34, rider.pos.z);
          bikeRig.group.rotation.set(0, rider.yaw, Math.PI * 0.43);
          boyRig.group.rotation.order = 'YXZ';
          boyRig.group.position.copy(rider.riderPos);
          boyRig.group.rotation.set(
            Math.min(Math.PI / 2, boyRig.group.rotation.x + delta * 5.2),
            rider.yaw + 0.25,
            0.15
          );
          boyRig.leftArm.rotation.x = -2.1;
          boyRig.rightArm.rotation.x = -2.1;
          const landY = rider.ditchCrash ? 0.08 : 0.24;
          if (rider.riderPos.y <= landY) {
            rider.riderPos.y = landY;
            if (rider.permanentlyDown) {
              const pushOffRoad = (pt: THREE.Vector3) => {
                if (Math.abs(pt.z - 2) < 3.4) pt.z = pt.z >= 2 ? 5.6 : -1.6;
                if (Math.abs(pt.z - 17) < 3.4) pt.z = pt.z >= 17 ? 20.6 : 13.4;
                if (Math.abs(pt.z - 64) < 6.0) pt.z = pt.z >= 64 ? 70.5 : 57.5;
                if (Math.abs(pt.x + 7) < 3.4) pt.x = pt.x >= -7 ? -3.4 : -10.6;
                if (Math.abs(pt.x - 24) < 3.4) pt.x = pt.x >= 24 ? 27.6 : 20.4;
                if (Math.abs(pt.x - 52) < 3.4) pt.x = pt.x >= 52 ? 55.6 : 48.4;
              };
              pushOffRoad(rider.pos);
              pushOffRoad(rider.riderPos);
            }
            rider.state = 'DOWN';
            boyRig.group.position.copy(rider.riderPos);
            boyRig.group.rotation.set(Math.PI / 2, rider.yaw + 0.5, 0.35);
          }
        } else if (rider.state === 'IN_AMBULANCE') {
          bikeRig.group.visible = true;
          bikeRig.group.rotation.order = 'YXZ';
          bikeRig.group.position.set(rider.pos.x, 0.34, rider.pos.z);
          bikeRig.group.rotation.set(0, rider.yaw, Math.PI * 0.43);
          boyRig.group.visible = false;
        } else if (rider.state === 'IN_HOSPITAL') {
          bikeRig.group.visible = false;
          boyRig.group.visible = true;
          let hospIdx = 0;
          for (let ri = 0; ri < idx; ri++) {
            if (g.pitBikeRiders[ri].state === 'IN_HOSPITAL') hospIdx++;
          }
          const bedZ = hospIdx % 2 === 0 ? 12.8 : 7.2;
          const bedX = hospIdx >= 2 ? -74.0 : -75.8;
          boyRig.group.position.set(bedX, 0.96, bedZ);
          boyRig.group.rotation.order = 'YXZ';
          boyRig.group.rotation.set(-Math.PI / 2, Math.PI / 2, 0);
          boyRig.leftArm.rotation.x = 0.08;
          boyRig.rightArm.rotation.x = 0.08;
          boyRig.leftLeg.rotation.x = 0;
          boyRig.rightLeg.rotation.x = 0;
          rider.hospitalTimer -= delta;
          if (rider.hospitalTimer <= 0) {
            rider.state = 'RIDING';
            rider.hp = rider.maxHp;
            rider.looted = false;
            rider.crashCooldown = 16;
            rider.poleCooldown = 12;
            rider.wpIdx = 1;
            rider.pos.copy(rider.waypoints[0]);
            rider.pos.x += (idx - 1) * 0.65;
            rider.riderPos.copy(rider.pos);
            boyRig.group.rotation.order = 'YXZ';
            boyRig.group.rotation.set(0, rider.yaw, 0);
            bikeRig.group.visible = true;
            bikeRig.group.rotation.order = 'YXZ';
            bikeRig.group.rotation.set(0, rider.yaw, 0);
            if (Math.hypot(g.playerPos.x + 74, g.playerPos.z - 10) < 60) {
              setStatusToast(`${rider.name} выписался из Больницы и снова гоняет на питбайке!`);
            }
          }
        } else {
          // DOWN — waiting in mud/ditch for Ambulance 103 pickup without Z-fighting
          bikeRig.group.visible = true;
          boyRig.group.visible = true;
          bikeRig.group.rotation.order = 'YXZ';
          bikeRig.group.position.set(rider.pos.x, 0.34, rider.pos.z);
          bikeRig.group.rotation.set(0, rider.yaw, Math.PI * 0.43);
          boyRig.group.rotation.order = 'YXZ';
          boyRig.group.position.set(rider.riderPos.x, Math.max(0.24, rider.riderPos.y), rider.riderPos.z);
          boyRig.group.rotation.set(Math.PI / 2, rider.yaw + 0.5, 0.35);
          if (amb.state !== 'RESPONDING' && amb.carryingRiderId !== rider.id) {
            rider.downTimer = Math.min(95, rider.downTimer || 95) - delta;
            if (rider.downTimer <= 0 && !rider.permanentlyDown) {
              rider.state = 'RIDING';
              rider.hp = rider.maxHp;
              rider.looted = false;
              rider.crashCooldown = 10;
              rider.pos.x += Math.cos(rider.yaw) * 1.4;
              rider.pos.z -= Math.sin(rider.yaw) * 1.4;
              bikeRig.group.rotation.set(0, rider.yaw, 0);
              boyRig.group.rotation.set(0, rider.yaw, 0);
            }
          }
        }
      }

      // Homeless Residents AI at Junkyard Garage (Peaceful until attacked!)
      g.bomzhes.forEach((bz, bi) => {
        const rig = bomzhRigs[bi];
        if (bz.defeated) {
          rig.group.rotation.x = Math.PI / 2;
          rig.group.position.set(bz.pos.x, 0.25, bz.pos.z);
          return;
        }
        rig.group.rotation.x = 0;
        if (bz.hostile && !dead) {
          const dir = _tmpVec2.subVectors(g.playerPos, bz.pos);
          dir.y = 0;
          const dist = dir.length();
          if (dist > 1.35 && dist < 24) {
            dir.normalize();
            bz.pos.addScaledVector(dir, 4.3 * delta);
            rig.group.rotation.y = Math.atan2(dir.x, dir.z);
            const sw = Math.sin(elapsedAccum * 12 + bi) * 0.6;
            rig.leftLeg.rotation.x = sw;
            rig.rightLeg.rotation.x = -sw;
            rig.leftArm.rotation.x = -sw * 0.6;
            rig.rightArm.rotation.x = -0.9 + Math.sin(elapsedAccum * 15) * 0.65;
          } else if (dist <= 1.35 && elapsedAccum - bz.lastHit > 1.55) {
            bz.lastHit = elapsedAccum;
            audio.playMeleeHit();
            rig.rightArm.rotation.x = -1.75;
            setStats((s) => ({ ...s, hp: Math.max(0, s.hp - 12) }));
            setStatusToast(`${bz.name} огрел ржавой трубой (-12 HP)!`);
          }
        } else {
          // Gently stand near barrel & warm hands
          const hDir = _tmpVec2.subVectors(bz.home, bz.pos);
          hDir.y = 0;
          if (hDir.length() > 0.25) {
            hDir.normalize();
            bz.pos.addScaledVector(hDir, 2.4 * delta);
            rig.group.rotation.y = Math.atan2(hDir.x, hDir.z);
          } else {
            rig.group.rotation.y = Math.atan2(-34.5 - bz.pos.x, 34.85 - bz.pos.z);
          }
          rig.leftLeg.rotation.x = THREE.MathUtils.damp(rig.leftLeg.rotation.x, 0, 8, delta);
          rig.rightLeg.rotation.x = THREE.MathUtils.damp(rig.rightLeg.rotation.x, 0, 8, delta);
          rig.leftArm.rotation.x = -0.55 + Math.sin(elapsedAccum * 2.5 + bi) * 0.12;
          rig.rightArm.rotation.x = -0.55 + Math.cos(elapsedAccum * 2.5 + bi) * 0.12;
        }
        rig.group.position.copy(bz.pos);
      });

      // Kladmen Stashes & Junkies AI
      for (let si = 0; si < g.stashSpots.length; si++) {
        const sp = g.stashSpots[si];
        if (!sp.planted) continue;
        const alreadyClaimed = g.junkies.some((j) => j.active && !j.leaving && j.targetStashId === sp.id);
        if (!alreadyClaimed) {
          const freeJunkie = g.junkies.find((j) => !j.active);
          if (freeJunkie) {
            freeJunkie.active = true;
            freeJunkie.leaving = false;
            freeJunkie.knockedTimer = 0;
            freeJunkie.hp = 60;
            freeJunkie.targetStashId = sp.id;
            const spawnPts: [number, number][] = [
              [-36, 44],
              [24, 50],
              [-54, -8],
            ];
            const pt = spawnPts[freeJunkie.id % spawnPts.length];
            freeJunkie.pos.set(pt[0], 0, pt[1]);
          }
        }
      }

      g.junkies.forEach((jk, ji) => {
        const rig = junkieRigs[ji];
        rig.group.visible = jk.active;
        if (!jk.active) return;

        if (jk.knockedTimer > 0) {
          jk.knockedTimer -= delta;
          rig.group.rotation.x = Math.PI / 2;
          rig.group.position.set(jk.pos.x, 0.22, jk.pos.z);
          if (jk.knockedTimer <= 0) {
            jk.leaving = true;
          }
          return;
        }

        rig.group.rotation.x = 0;
        let tgtX = 0;
        let tgtZ = 66;
        if (!jk.leaving && jk.targetStashId !== null) {
          const spot = g.stashSpots.find((s) => s.id === jk.targetStashId);
          if (spot && spot.planted) {
            tgtX = spot.pos.x;
            tgtZ = spot.pos.z;
          } else {
            jk.leaving = true;
          }
        }

        const dir = _tmpVec2.set(tgtX - jk.pos.x, 0, tgtZ - jk.pos.z);
        const dist = dir.length();
        if (dist > 0.85) {
          dir.normalize();
          jk.pos.addScaledVector(dir, (jk.leaving ? 4.4 : 3.5) * delta);
          rig.group.rotation.y = Math.atan2(dir.x, dir.z);
          const sw = Math.sin(elapsedAccum * 13 + ji) * 0.62;
          rig.leftLeg.rotation.x = sw;
          rig.rightLeg.rotation.x = -sw;
          rig.leftArm.rotation.x = -sw * 0.65;
          rig.rightArm.rotation.x = sw * 0.65;
        } else if (!jk.leaving && jk.targetStashId !== null) {
          const spot = g.stashSpots.find((s) => s.id === jk.targetStashId);
          if (spot && spot.planted) {
            spot.planted = false;
            jk.leaving = true;
            jk.targetStashId = null;
            audio.playPhoneNotify();
            setStashStatesUI(g.stashSpots.map((s) => ({ id: s.id, label: s.label, planted: s.planted })));
            setStats((s) => ({ ...s, rubles: s.rubles + 75, stashesSold: s.stashesSold + 1 }));
            setStatusToast(`SMS Кладмену: закладка «${spot.label}» забрана! +75 ₽`);
          } else {
            jk.leaving = true;
          }
        } else if (jk.leaving) {
          jk.active = false;
        }
        rig.group.position.copy(jk.pos);
      });

      // Officer Grisha AI (Defeated / Distracted / Fox Hunt / Junkie Busting / Wanted Chase)
      let grishaMoving = false;
      if (curStats.grishaDefeated) {
        grishaRig.group.rotation.x = Math.PI / 2;
        grishaRig.group.position.y = 0.25;
      } else if (g.grishaStunTimer > 0) {
        g.grishaStunTimer -= delta;
        grishaRig.group.rotation.x = Math.PI / 2;
      } else {
        grishaRig.group.rotation.x = 0;
        grishaRig.group.position.y = 0;

        // Find nearest active non-knocked junkie looking for a stash
        let targetJunkie: (typeof g.junkies)[number] | null = null;
        let minJunkieDist = 26;
        for (let ji = 0; ji < g.junkies.length; ji++) {
          const jk = g.junkies[ji];
          if (jk.active && !jk.leaving && jk.knockedTimer <= 0) {
            const jd = Math.hypot(jk.pos.x - g.grishaPos.x, jk.pos.z - g.grishaPos.z);
            if (jd < minJunkieDist) {
              minJunkieDist = jd;
              targetJunkie = jk;
            }
          }
        }

        if (g.grishaDistractedTimer > 0) {
          g.grishaDistractedTimer -= delta;
          grishaRig.group.rotation.y = Math.PI;
        } else if (!dead && curStats.wantedStars === 0 && curStats.foxQuestState === 'RESCUING') {
          const dir = _tmpVec3.copy(g.foxPos).sub(g.grishaPos);
          if (dir.length() > 1.5) {
            steerMoveAvoidObstacles(g.grishaPos, g.foxPos.x, g.foxPos.z, 3.8 * delta, 0.45);
            grishaRig.group.rotation.y = Math.atan2(g.foxPos.x - g.grishaPos.x, g.foxPos.z - g.grishaPos.z);
            grishaMoving = true;
          } else if (elapsedAccum - g.lastHitTime > 2.5) {
            g.lastHitTime = elapsedAccum;
            g.grishaSwingTimer = 0.35;
            audio.playWhistle();
            setStats((s) => ({ ...s, foxQuestState: 'WAITING_NIGHT', hp: Math.max(0, s.hp - 15) }));
            g.foxPos.set(-94, 0, -28);
            setStatusToast('Гриша перехватил Лиса! Лис убежал обратно в сосновый лес! Отвлеки или загаси участкового!');
          }
        } else if (curStats.wantedStars === 0 && targetJunkie) {
          const dir = _tmpVec3.set(targetJunkie.pos.x - g.grishaPos.x, 0, targetJunkie.pos.z - g.grishaPos.z);
          const jDist = dir.length();
          if (jDist > 1.35) {
            steerMoveAvoidObstacles(g.grishaPos, targetJunkie.pos.x, targetJunkie.pos.z, 5.4 * delta, 0.45);
            grishaRig.group.rotation.y = Math.atan2(targetJunkie.pos.x - g.grishaPos.x, targetJunkie.pos.z - g.grishaPos.z);
            grishaMoving = true;
          } else {
            g.grishaSwingTimer = 0.42;
            audio.playWhistle();
            audio.playMeleeHit();
            targetJunkie.knockedTimer = 5.0;
            targetJunkie.leaving = true;
            for (let p = 0; p < 6; p++) {
              g.hitParticles.push({
                pos: _tmpVec2.set(targetJunkie.pos.x, 1.1, targetJunkie.pos.z).clone(),
                vel: new THREE.Vector3((Math.random() - 0.5) * 4, 1.4 + Math.random() * 2, (Math.random() - 0.5) * 4),
                life: 0.45,
              });
            }
            setStatusToast('Дядя Гриша догнал и отмудохал наркомана дубинкой!');
          }
        } else if (curStats.wantedStars === 0 || dead) {
          grishaMoving = true;
          const minX = -16;
          const maxX = isNight && curStats.foxQuestState !== 'SAVED' ? 6 : 22;
          const pSpeed = isNight && curStats.foxQuestState !== 'SAVED' ? 2.5 : 2.1;
          const destX = g.grishaPatrolDir > 0 ? maxX : minX;
          steerMoveAvoidObstacles(g.grishaPos, destX, -3.0, pSpeed * delta, 0.45);
          if (g.grishaPos.x >= maxX - 0.35) g.grishaPatrolDir = -1;
          else if (g.grishaPos.x <= minX + 0.35) g.grishaPatrolDir = 1;
          grishaRig.group.rotation.y = g.grishaPatrolDir > 0 ? Math.PI / 2 : -Math.PI / 2;
        } else {
          const dir = _tmpVec3.copy(g.playerPos).sub(g.grishaPos);
          const dist = dir.length();
          const gSpeed =
            curStats.wantedStars === 1
              ? 2.8
              : curStats.wantedStars === 2
                ? 5.2
                : curStats.wantedStars === 3
                  ? 6.0
                  : 6.4;
          if (dist > 2.15) {
            steerMoveAvoidObstacles(g.grishaPos, g.playerPos.x, g.playerPos.z, gSpeed * delta, 0.45);
            grishaRig.group.rotation.y = Math.atan2(g.playerPos.x - g.grishaPos.x, g.playerPos.z - g.grishaPos.z);
            grishaMoving = true;
          } else if (!dead && !g.inSizo && elapsedAccum - g.lastArrestTime > 8 && g.arrestCooldown <= 0) {
            anyCopGrabbing = true;
            g.arrestingOfficerName = 'Участковый Гриша';
            grishaRig.group.rotation.y = Math.atan2(g.playerPos.x - g.grishaPos.x, g.playerPos.z - g.grishaPos.z);
            g.arrestProgress = Math.min(100, g.arrestProgress + delta * (dist < 1.4 ? 36 : 22));
            if (g.arrestProgress >= 100) {
              g.arrestProgress = 0;
              setArrestProgressUI(0);
              g.lastArrestTime = elapsedAccum;
              g.grishaSwingTimer = 0.45;
              audio.playWhistle();
              g.playerPos.set(-19.6, 0.18, 10.1);
              g.sizoDoorOpen = false;
              g.policeDoorOpen = true;
              g.inSizo = true;
              g.sizoServeTimer = 10;
              setSizoServeSecUI(10);
              setStats((s) => ({
                ...s,
                wantedStars: 0,
                transport: 'Пешком',
              }));
              setStatusToast('Участковый Гриша повязал тебя и закрыл в СИЗО! Выйди через [E]: залог, отмычка или 10 сек!');
            }
          } else if (dist <= 1.55 && elapsedAccum - g.lastHitTime > 1.8) {
            g.lastHitTime = elapsedAccum;
            g.grishaSwingTimer = 0.35;
            audio.playWhistle();
            setStats((s) => ({
              ...s,
              hp: Math.max(0, s.hp - 25),
              rubles: Math.max(0, s.rubles - 15),
            }));
            setStatusToast('Дядя Гриша огрел дубинкой (-25 HP)! Стреляй или прячься в укрытии!');
          }

          if (curStats.wantedStars >= 3 && Math.floor(elapsedAccum * 10) % 24 === 0 && g.birdStrikes.length < 2) {
            g.birdStrikes.push({
              x: g.playerPos.x + (Math.random() - 0.5) * 4,
              z: g.playerPos.z + (Math.random() - 0.5) * 4,
              timer: 1.4,
            });
          }
        }
      }
      if (!anyCopGrabbing && g.arrestProgress > 0) {
        g.arrestProgress = Math.max(0, g.arrestProgress - delta * 28);
      }
      grishaRig.group.position.x = g.grishaPos.x;
      grishaRig.group.position.z = g.grishaPos.z;
      if (anyCopGrabbing && g.arrestingOfficerName === 'Участковый Гриша') {
        grishaRig.leftArm.rotation.x = -1.45;
        grishaRig.rightArm.rotation.x = -1.45;
      } else if (g.grishaSwingTimer > 0) {
        g.grishaSwingTimer -= delta;
        grishaRig.rightArm.rotation.x = -1.9;
      } else if (grishaMoving) {
        const gSwing = Math.sin(elapsedAccum * 11) * 0.6;
        grishaRig.leftLeg.rotation.x = gSwing;
        grishaRig.rightLeg.rotation.x = -gSwing;
        grishaRig.leftArm.rotation.x = -gSwing * 0.65;
        grishaRig.rightArm.rotation.x = gSwing * 0.65;
      } else {
        grishaRig.leftLeg.rotation.x = THREE.MathUtils.damp(grishaRig.leftLeg.rotation.x, 0, 8, delta);
        grishaRig.rightLeg.rotation.x = THREE.MathUtils.damp(grishaRig.rightLeg.rotation.x, 0, 8, delta);
        grishaRig.rightArm.rotation.x = THREE.MathUtils.damp(grishaRig.rightArm.rotation.x, 0, 8, delta);
      }

      // 4★ & 5★ Wanted Level: 3 Stone Island «Спортики» armed with pink dildos (active even if Grisha is dead!)
      if (curStats.wantedStars >= 4) {
        if (!g.sportikiSpawned) {
          g.sportikiSpawned = true;
          g.sportiki.forEach((sp, si) => {
            const ang = (si * Math.PI * 2) / 3 + 0.4;
            sp.active = true;
            sp.hp = 85;
            sp.lastHit = elapsedAccum;
            sp.pos.set(
              THREE.MathUtils.clamp(g.playerPos.x + Math.cos(ang) * 18, -110, 110),
              0,
              THREE.MathUtils.clamp(g.playerPos.z + Math.sin(ang) * 18, -105, 105)
            );
          });
          setStatusToast('4★+ РОЗЫСК! Полиция вызвала 3 спортиков Stone Island с дилдаками!');
        }
      } else if (g.sportikiSpawned) {
        g.sportikiSpawned = false;
        g.sportiki.forEach((sp) => {
          sp.active = false;
        });
      }

      g.sportiki.forEach((sp, si) => {
        const rig = sportikRigs[si];
        rig.group.visible = sp.active;
        if (!sp.active) return;

        if (!dead) {
          const dist = Math.hypot(g.playerPos.x - sp.pos.x, g.playerPos.z - sp.pos.z);
          if (dist > 1.3) {
            steerMoveAvoidObstacles(sp.pos, g.playerPos.x, g.playerPos.z, 5.9 * delta, 0.42);
            rig.group.rotation.y = Math.atan2(g.playerPos.x - sp.pos.x, g.playerPos.z - sp.pos.z);
            const sw = Math.sin(elapsedAccum * 14 + si) * 0.72;
            rig.leftLeg.rotation.x = sw;
            rig.rightLeg.rotation.x = -sw;
            rig.leftArm.rotation.x = -sw * 0.7;
            rig.rightArm.rotation.x = -0.8 + Math.sin(elapsedAccum * 16 + si) * 0.55;
          } else {
            rig.group.rotation.y = Math.atan2(g.playerPos.x - sp.pos.x, g.playerPos.z - sp.pos.z);
            if (elapsedAccum - sp.lastHit > 1.35) {
              sp.lastHit = elapsedAccum;
              g.damageFlashVal = 0.42;
              audio.playMeleeHit();
              rig.rightArm.rotation.x = -1.95;
              setStats((s) => ({ ...s, hp: Math.max(0, s.hp - 14) }));
              setStatusToast('Спортик Stone Island отоварил розовым дилдаком (-14 HP)!');
            }
          }
        }
        rig.group.position.copy(sp.pos);
      });

      // 5★ Wanted Level: Shahed-136 Drone flies directly toward the player!
      if (curStats.wantedStars === 5 && !dead && !g.inSizo && !insideHideout) {
        if (!g.shahed.active) {
          g.shahed.respawnTimer -= delta;
          if (g.shahed.respawnTimer <= 0) {
            const ang = Math.random() * Math.PI * 2;
            g.shahed.active = true;
            g.shahed.pos.set(
              g.playerPos.x + Math.cos(ang) * 44,
              15.5,
              g.playerPos.z + Math.sin(ang) * 44
            );
            audio.playDroneBuzz();
            setStatusToast('5★ РОЗЫСК! В небе жужжит мопед — на тебя пикирует ШАХЕД! Стреляй или в укрытие!');
          }
        }
        if (g.shahed.active) {
          shahedDrone.group.visible = true;
          shahedDrone.propeller.rotation.z += delta * 45;
          shahedDrone.strobeMesh.visible = Math.floor(elapsedAccum * 10) % 2 === 0;
          g.shahed.buzzTimer -= delta;
          if (g.shahed.buzzTimer <= 0) {
            g.shahed.buzzTimer = 1.6;
            audio.playDroneBuzz();
          }
          _shDir.set(
            g.playerPos.x - g.shahed.pos.x,
            g.playerPos.y + 1.0 - g.shahed.pos.y,
            g.playerPos.z - g.shahed.pos.z
          );
          const shDist = _shDir.length();
          if (shDist < 2.0) {
            g.shahed.active = false;
            g.shahed.respawnTimer = 11;
            g.damageFlashVal = 1.0;
            g.knockdownTimer = 2.0;
            audio.playExplosion();
            for (let p = 0; p < 18; p++) {
              g.hitParticles.push({
                pos: g.playerPos.clone().add(new THREE.Vector3(0, 1.0, 0)),
                vel: new THREE.Vector3((Math.random() - 0.5) * 10, 2.5 + Math.random() * 5, (Math.random() - 0.5) * 10),
                life: 0.75,
              });
            }
            let carDamaged = false;
            if (drivingCar && activeVehKey) {
              g.vehicles[activeVehKey].hp = Math.max(0, g.vehicles[activeVehKey].hp - 60);
              carDamaged = true;
            }
            (['granta', 'lada2107', 'solaris', 'niva', 'bmw', 'lanos', 'vaz2109', 'vaz2110'] as const).forEach((ckey) => {
              const pVec =
                ckey === 'granta'
                  ? g.ladaPos
                  : ckey === 'lada2107'
                    ? g.lada2107Pos
                    : ckey === 'solaris'
                      ? g.solarisPos
                      : ckey === 'niva'
                        ? g.nivaPos
                        : ckey === 'bmw'
                          ? g.bmwPos
                          : ckey === 'lanos'
                            ? g.lanosPos
                            : ckey === 'vaz2109'
                              ? g.vaz2109Pos
                              : g.vaz2110Pos;
              if (ckey !== activeVehKey && Math.hypot(g.playerPos.x - pVec.x, g.playerPos.z - pVec.z) < 9.0) {
                g.vehicles[ckey].hp = Math.max(0, g.vehicles[ckey].hp - 50);
                carDamaged = true;
              }
            });
            const pDmg = drivingCar ? 25 : 45;
            setStats((s) => ({ ...s, hp: Math.max(0, s.hp - pDmg) }));
            setStatusToast(
              carDamaged
                ? `ПРИЛЁТ ШАХЕДА! (-${pDmg} HP и -60% прочности авто!) Прячься в укрытии или сбивай!`
                : `ПРИЛЁТ ШАХЕДА! (-45 HP и контузия!) Беги в укрытие или сбивай в небе!`
            );
          } else {
            _shDir.normalize();
            g.shahed.pos.addScaledVector(_shDir, 15.2 * delta);
            shahedDrone.group.position.copy(g.shahed.pos);
            shahedDrone.group.lookAt(g.playerPos.x, g.playerPos.y + 1.0, g.playerPos.z);
          }
        } else {
          shahedDrone.group.visible = false;
        }
      } else {
        g.shahed.active = false;
        shahedDrone.group.visible = false;
      }

      // Update Bird Strike Rings
      while (strikeMeshes.length < g.birdStrikes.length) {
        const m = new THREE.Mesh(strikeRingGeo, strikeRingMat);
        m.rotation.x = -Math.PI / 2;
        scene.add(m);
        strikeMeshes.push(m);
      }
      strikeMeshes.forEach((m, idx) => {
        if (idx < g.birdStrikes.length) {
          m.visible = true;
          m.position.set(g.birdStrikes[idx].x, 0.05, g.birdStrikes[idx].z);
        } else {
          m.visible = false;
        }
      });
      for (let i = g.birdStrikes.length - 1; i >= 0; i--) {
        g.birdStrikes[i].timer -= delta;
        if (g.birdStrikes[i].timer <= 0) {
          const d = Math.hypot(g.playerPos.x - g.birdStrikes[i].x, g.playerPos.z - g.birdStrikes[i].z);
          if (d < 2.2 && !dead) {
            audio.playStoneHit();
            setStats((s) => ({ ...s, hp: Math.max(0, s.hp - 30) }));
            setStatusToast('Удар Мамы Птицы с неба (-30 HP)!');
          }
          g.birdStrikes.splice(i, 1);
        }
      }

      g.hayBales.forEach((b, idx) => {
        hayMeshes[idx].visible = !b.taken;
      });

      // Rain Animation (completely skipped in Clear / Cloudy weather or when Weather Particles off)
      if (!curGfx.weatherParticles || smRain < 0.04) {
        rainPoints.visible = false;
      } else {
        rainPoints.visible = true;
        const rainDrawCount = curWeather === 'Очень грязная' ? activeRainCount : Math.floor(activeRainCount * 0.45);
        rainGeo.setDrawRange(0, rainDrawCount);
        const rArr = rainGeo.attributes.position.array as Float32Array;
        const rainSpeed = curWeather === 'Очень грязная' ? 24 : 15;
        rainMat.opacity = (curWeather === 'Очень грязная' ? 0.72 : 0.4) * Math.min(1, smRain * 1.4);
        for (let i = 0; i < rainDrawCount; i++) {
          rArr[i * 3 + 1] -= rainSpeed * delta;
          if (rArr[i * 3 + 1] < 0) {
            rArr[i * 3] = g.playerPos.x + (Math.random() - 0.5) * 52;
            rArr[i * 3 + 1] = 16 + Math.random() * 4;
            rArr[i * 3 + 2] = g.playerPos.z + (Math.random() - 0.5) * 52;
          }
        }
        rainGeo.attributes.position.needsUpdate = true;
      }

      // Proximity Interaction Detection
      let foundId: string | null = null;
      let foundPrompt: string | null = null;
      let minDist = 4.2;

      const checkNear = (id: string, prompt: string, px: number, pz: number) => {
        const d = Math.hypot(g.playerPos.x - px, g.playerPos.z - pz);
        if (d < minDist) {
          minDist = d;
          foundId = id;
          foundPrompt = prompt;
        }
      };

      if (!dead) {
        if (g.barsikHasStone) checkNear('barsik_stone', 'Отобрать Камень у Барсика [E]', g.barsikPos.x, g.barsikPos.z);
        else checkNear('barsik', 'Погладить кота Барсика [E]', g.barsikPos.x, g.barsikPos.z);
        if (g.stoneGroundPos) checkNear('ground_stone', 'Подобрать Камень на Оби [E]', g.stoneGroundPos.x, g.stoneGroundPos.z);
        if (!curStats.bikeWheelFound) {
          checkNear('bike_wheel', 'Подобрать колесо для велосипеда «Аист» [E]', g.bikeWheelPos.x, g.bikeWheelPos.z);
        }

        g.weaponPickups.forEach((wp) => {
          if (!wp.taken) {
            checkNear(`weapon_${wp.id}`, `Подобрать оружие: ${WEAPON_CATALOG[wp.id].name} [E]`, wp.pos.x, wp.pos.z);
          }
        });

        g.wheels.forEach((w) => {
          if (!w.found) {
            checkNear(
              `wheel_${w.id}`,
              w.kind === 'trailer'
                ? `Подобрать колесо прицепа (${curStats.trailerWheelsFound || 0}/4) [E]`
                : `Подобрать колесо трактора (${curStats.tractorWheelsFound}/4) [E]`,
              w.pos.x,
              w.pos.z
            );
          }
        });

        g.scavengePiles.forEach((sp) => {
          if (!sp.collected) {
            const label =
              sp.kind === 'bottles'
                ? 'Собрать стеклянные бутылки (+2 шт.) [E]'
                : sp.kind === 'scrap'
                  ? 'Собрать металлолом (+1 куча) [E]'
                  : 'Собрать макулатуру (+1 пачка) [E]';
            checkNear(`scavenge_${sp.id}`, label, sp.pos.x, sp.pos.z);
          }
        });

        if (!g.namedNpcs.dumpScavenger.defeated) {
          checkNear(
            'dump_scavenger',
            'Свалка · Старьёвщик Палыч (Сдать бутылки, лом, бумагу) [E]',
            g.namedNpcs.dumpScavenger.pos.x,
            g.namedNpcs.dumpScavenger.pos.z
          );
        }

        checkNear('atm', 'Банкомат «Села-дала Банк» (Вклад / Снятие) [E]', -6.2, -4.4);
        checkNear('hospital', 'Больница (ФАП «Сельпо-Мед» · Медсестра Галина) [E]', -74.8, 10);
        checkNear('hospital_door', g.hospitalDoorOpen ? 'Закрыть дверь Больницы [E]' : 'Открыть дверь Больницы [E]', -70.5, 10);
        checkNear('player_home', 'Твой Дом (Кровать · Сон · Сейф) [E]', -14, -29.2);
        checkNear('home_door', g.homeDoorOpen ? 'Закрыть дверь хаты ГГ [E]' : 'Открыть дверь хаты ГГ [E]', -14, -24.8);
        checkNear('garden', 'Теплица: конопля, полив, удобрение и фитолампы [E]', -22.5, -28);
        checkNear('greenhouse_door', g.greenhouseDoorOpen ? 'Закрыть дверь теплицы [E]' : 'Открыть дверь теплицы [E]', -22.5, -25.8);
        checkNear('armen', 'Вагонное депо · Дядя Армен (Скупка гашиша 350 ₽) [E]', 6.1, -61.5);
        checkNear('priton_syava', 'Притон в лесу · Барыга Сява и Крокодил [E]', -93.5, 83.2);
        checkNear(
          'selpo_door',
          g.selpoDoorOpen ? 'Закрыть дверь Сельпо [E]' : 'Открыть дверь Сельпо [E]',
          0,
          -6.6
        );

        g.cashDrops.forEach((cd) => {
          if (!cd.taken) {
            checkNear(`cash_${cd.id}`, `Подобрать пачку денег (+${cd.amount} ₽) [E]`, cd.pos.x, cd.pos.z);
          }
        });

        g.stashSpots.forEach((sp) => {
          const stashMsg = sp.planted
            ? `Закладка «${sp.label}» (ждёт клиента)`
            : curStats.stashPacks > 0
              ? `Спрятать закладку: ${sp.label} [E]`
              : `Точка закладки (${sp.label}) — возьми партию в Сифоне 11 [T]`;
          checkNear(`stash_${sp.id}`, stashMsg, sp.pos.x, sp.pos.z);
        });

        g.cottages.forEach((c) => {
          const msg =
            curStats.grechka > 0 && !c.sold
              ? `${c.name}: продать гречку (+105 ₽) [E]`
              : !c.looted
                ? `${c.name}: проверить крыльцо [E]`
                : `${c.name} [E]`;
          const px = c.pos.x + Math.sin(c.rotY) * 3.1;
          const pz = c.pos.z + Math.cos(c.rotY) * 3.1;
          checkNear(`cottage_${c.id}`, msg, px, pz);
        });

        if (!curStats.sellerDefeated) {
          checkNear(
            'seller',
            curStats.equippedWeapon === 'makarov' && !g.sellerRobbed
              ? 'Тётя Люба (Ограбить кассу ПМ / Купить) [E]'
              : 'Продавщица Тётя Люба (магазин Сельпо) [E]',
            g.sellerPos.x,
            g.sellerPos.z
          );
        }
        checkNear('bomzh_garage', 'Гараж с хламом · Бомжи (Михалыч, Сифон, Борода) [E]', -32, 33.5);
        checkNear('petya', 'Гараж · Дядя Петя внутри (Мивина и табак) [E]', 68.0, -28.0);
        checkNear(
          'police_door',
          g.policeDoorOpen ? 'Закрыть дверь Участка [E]' : 'Открыть дверь Полицейского участка [E]',
          -22.5,
          12.7
        );
        checkNear(
          'sizo_door',
          g.sizoDoorOpen ? 'Закрыть решётку СИЗО [E]' : 'Камера СИЗО (Выйти / Залог / Взлом) [E]',
          -19.7,
          11.6
        );
        checkNear('sizo_bomzhes', 'Бомжи в СИЗО · Поговорить [E]', -19.3, 9.6);
        checkNear('highway_girl', 'Девочка на трассе М-4 [E]', 100.5, 57.2);
        checkNear(
          'abandoned_truck',
          g.truckLooted ? 'Заброшенный грузовик ЗИЛ (пусто)' : 'Обыскать заброшенный грузовик на трассе [E]',
          104.0,
          55.6
        );
        checkNear(
          'garage_door_L',
          curStats.garageLUnlocked
            ? g.garageLDoorOpen
              ? 'Закрыть Левый гараж [E]'
              : 'Открыть Левый гараж [E]'
            : 'Взломать замок Левого гаража [E]',
          63.1,
          -25.35
        );
        checkNear(
          'garage_door_R',
          curStats.garageRUnlocked
            ? g.garageRDoorOpen
              ? 'Закрыть Правый гараж [E]'
              : 'Открыть Правый гараж [E]'
            : 'Взломать замок Правого гаража [E]',
          72.9,
          -25.35
        );
        if (g.garageLDoorOpen && !g.garageLLooted) {
          checkNear('garage_loot_L', 'Обыскать ящик в Левом гараже [E]', 63.2, -28.5);
        }
        if (g.garageRDoorOpen && !g.garageRLooted) {
          checkNear('garage_loot_R', 'Обыскать тайник в Правом гараже [E]', 73.1, -28.4);
        }
        checkNear('danil', 'Автосалон Данила Басаева (Аукцион США) [E]', 72.8, -46.2);
        checkNear(
          'solaris',
          curStats.ownsSolaris
            ? 'Хюндай Солярис (США, битый) [E]'
            : 'Осмотреть битый Hyundai Solaris (Аукцион США) [E]',
          g.solarisPos.x,
          g.solarisPos.z
        );
        checkNear(
          'hideout_gates',
          g.hideoutGatesOpen ? 'Закрыть ворота укрытия [E]' : 'Открыть ворота укрытия [E]',
          -65.9,
          -46
        );
        checkNear('hideout', 'Нары в укрытии (снять розыск и заначка) [E]', -68.2, -46);
        g.pitBikeRiders.forEach((rider) => {
          if (rider.state === 'DOWN') {
            checkNear(
              `schoolboy_down_${rider.id}`,
              rider.permanentlyDown
                ? `${rider.name} в канаве (Скорая 103 едет!) [E]`
                : `${rider.name} лежит в грязи (Скорая 103 едет!) [E]`,
              rider.riderPos.x,
              rider.riderPos.z
            );
          } else if (rider.state === 'IN_HOSPITAL') {
            const hospIdx = g.pitBikeRiders.filter((r) => r.state === 'IN_HOSPITAL').indexOf(rider);
            const bedZ = hospIdx % 2 === 0 ? 12.8 : 7.2;
            const bedX = hospIdx >= 2 ? -74.0 : -75.8;
            checkNear(
              `schoolboy_hospital_${rider.id}`,
              `${rider.name} в Больнице (~${Math.max(1, Math.ceil(rider.hospitalTimer))}с) [E]`,
              bedX,
              bedZ
            );
          }
        });
        if (!curStats.grishaDefeated) {
          checkNear('grisha', 'Поговорить с участковым Гришей [E]', g.grishaPos.x, g.grishaPos.z);
        }
        checkNear('vasya_garage', 'Гараж Дяди Васи (Ремкомплект и Ремонт авто) [E]', 40, -43.2);
        if (!g.namedNpcs.vasyaMech.defeated) {
          checkNear('vasya_garage', 'Автомеханик Дядя Вася [E]', g.namedNpcs.vasyaMech.pos.x, g.namedNpcs.vasyaMech.pos.z);
        }
        checkNear('underground_garage', 'Подпольный гараж «БК» · Крот (патроны ПМ, ПП, бронебойки) [E]', 24, -44.2);
        checkNear('azs_station', `АЗС Нефть-Сельпо (${Math.floor(g.azsFuelStock)} л, кассир) [E]`, 84, 52.0);
        checkNear('car_wash', 'Автомойка и Банши (помыть авто / подработка) [E]', 93.5, 53.5);
        if (!g.namedNpcs.banshi.defeated) {
          checkNear('car_wash', 'Банши в костюме бежевого кота (Работа на автомойке) [E]', g.namedNpcs.banshi.pos.x, g.namedNpcs.banshi.pos.z);
        }
        checkNear('bank_door', g.bankDoorOpen ? 'Закрыть дверь Банка [E]' : 'Открыть дверь «Села-дала Банк» [E]', -31, -2.2);
        if (g.bankGrandmas.some((bg) => !bg.defeated)) {
          checkNear('bank_grandmas', 'Поговорить с бабушками в очереди за пенсией [E]', -31, -5.4);
        }
        checkNear('bank_vault', 'Касса Банка (Вклад / Ограбление кассы) [E]', -31, -6.5);
        checkNear('snack_kiosk', 'Киоск «Газява и Хрумки» [E]', 20.5, 14.1);
        checkNear('noggano_arena', 'Концерт Ноггано · «Застрахуй братуху» [E]', 96, 21.8);
        checkNear(
          'gold_bmw',
          drivingBmw ? 'Выйти из золотой BMW M5 E60 [E]' : 'Сесть в золотую BMW M5 E60 у сцены [E]',
          g.bmwPos.x,
          g.bmwPos.z
        );
        checkNear('ambulance_medic', 'Скорая помощь 103 · Укол (30 ₽) [E]', g.ambulance.pos.x, g.ambulance.pos.z);
        if (g.trapJunkies.some((tj) => !tj.defeated)) {
          checkNear('trap_junkies', 'Наркоманы в заброшенном доме [E]', g.trapJunkies[0].pos.x, g.trapJunkies[0].pos.z);
        }
        checkNear(
          'fox',
          curStats.foxQuestState === 'SAVED'
            ? 'Поговорить со спасённым Лисом [E]'
            : isNight
              ? 'Спасти Лиса в фурсьюте из Леониды [E]'
              : 'Поговорить с Лисом в сосновом лесу [E]',
          g.foxPos.x,
          g.foxPos.z
        );
        if (!g.namedNpcs.babka.defeated) checkNear('babka', 'Бабка Зинаида на лавочке [E]', -3.2, -3.75);
        if (!g.namedNpcs.vasya.defeated) checkNear('vasya', 'Тракторист Вася [E]', 41.8, 20.6);
        if (!g.namedNpcs.salty.defeated) checkNear('salty_junkie', 'Поговорить с солевым у остановки [E]', g.namedNpcs.salty.pos.x, g.namedNpcs.salty.pos.z);
        if (!g.chaseNpc.defeated) checkNear('chase', 'Поговорить с выдрой Чейзом (Школа №0) [E]', g.chaseNpc.pos.x, g.chaseNpc.pos.z);
        if (g.gypsies.some((gp) => !gp.defeated)) checkNear('gypsy_chat', 'Поговорить с цыганами (Дом цыган) [E]', 15.6, 80.5);
        checkNear(
          'junkie_house_stash',
          g.junkieHouseLooted ? 'Заброшенный дом наркоманов (пусто)' : 'Обыскать заброшенный дом наркоманов [E]',
          -54,
          47
        );
        checkNear(
          'sergey_door',
          g.sergeyNpc.doorOpen ? 'Закрыть дверь хаты Сергея Скайлайна [E]' : 'Открыть дверь хаты Сергея Скайлайна [E]',
          -68,
          44.4
        );
        if (!g.sergeyNpc.defeated) {
          checkNear(
            'sergey_talk',
            `Поговорить с Сергеем Скайлайном (${g.sergeyNpc.hp}/${g.sergeyNpc.maxHp} HP) [E]`,
            g.sergeyNpc.pos.x,
            g.sergeyNpc.pos.z
          );
        }
        checkNear(
          'outskirt_garage_1',
          g.outskirtGarage1Open ? 'Закрыть ворота бокса №2 (ГСК) [E]' : 'Открыть ворота бокса №2 (ГСК Задворки) [E]',
          -39.5,
          85.8
        );
        checkNear(
          'outskirt_garage_2',
          g.outskirtGarage2Open ? 'Закрыть ворота бокса №3 (ГСК) [E]' : 'Открыть ворота бокса №3 (ГСК Задворки) [E]',
          -39.5,
          82.2
        );
        if ((g.outskirtGarage1Open || g.outskirtGarage2Open) && !g.outskirtGaragesLooted) {
          checkNear('outskirt_garages_loot', 'Обыскать заначку в крайних гаражах [E]', -43.5, 82.8);
        }
        checkNear('lake_pier', 'Пирс Карпового озера · Рыбалка (поймать улов) [E]', 64, 83.2);
        checkNear(
          'niva',
          drivingNiva ? 'Выйти из Лады Нивы 4x4 [E]' : 'Сесть за руль Лады Нивы 4x4 [E]',
          g.nivaPos.x,
          g.nivaPos.z
        );
        g.sergeants.forEach((sg) => {
          if (!sg.defeated) {
            checkNear('police_sergeant', `Поговорить с полицией (${sg.name}) [E]`, sg.pos.x, sg.pos.z);
          }
        });
        checkNear(
          'selpo',
          curStats.foxQuestState === 'RESCUING'
            ? 'Укрыть Лиса у крыльца СЕЛЬПО! [E]'
            : 'Очередь Сельпо (крыльцо) [E]',
          1.2,
          -3.6
        );
        checkNear('fence', 'Читать записки на заборе [E]', 34, -31.0);
        checkNear('bus_stop', 'Продать гречку на остановке [E]', 34, 14.5);
        if (g.busState === 'STOPPED') {
          checkNear(
            'bogdan_bus',
            'Автобус «Богдан» #404 (Продать гречку / Проехать 20 ₽) [E]',
            g.busPos.x,
            g.busPos.z
          );
        }
        checkNear(
          'aist',
          !curStats.bikeFixed && curStats.bikeWheelFound
            ? 'Починить велосипед «Аист» колесом! [E]'
            : 'Велосипед «Аист» [E]',
          aistBike.group.position.x,
          aistBike.group.position.z
        );
        checkNear(
          'lada',
          curStats.ladaUnlocked ? 'Лада Гранта (без зеркал) [E]' : 'Взломать Ладу Гранту (без зеркал) [E]',
          g.ladaPos.x,
          g.ladaPos.z
        );
        checkNear(
          'lada2107',
          drivingLada2107 ? 'Выйти из чёрной Лады 2107 [E]' : 'Сесть в чёрную Ладу 2107 [E]',
          g.lada2107Pos.x,
          g.lada2107Pos.z
        );
        checkNear(
          'lanos',
          drivingLanos ? 'Выйти из чёрного Daewoo Lanos [E]' : 'Сесть в чёрный Daewoo Lanos Дяди Вити [E]',
          g.lanosPos.x,
          g.lanosPos.z
        );
        checkNear(
          'vaz2109',
          drivingVaz2109 ? 'Выйти из гнилого ВАЗ-2109 [E]' : 'Сесть в гнилой ВАЗ-2109 [E]',
          g.vaz2109Pos.x,
          g.vaz2109Pos.z
        );
        checkNear(
          'vaz2110',
          drivingVaz2110 ? 'Выйти из ВАЗ-2110 «4К» («Пыяла») [E]' : 'Сесть в ВАЗ-2110 «4К» («Пыяла») [E]',
          g.vaz2110Pos.x,
          g.vaz2110Pos.z
        );
        if (g.outskirtZeks.some((zk) => !zk.defeated)) {
          checkNear('zeks_talk', 'Поговорить с откинувшимися зеками [E]', g.outskirtZeks[0].pos.x, g.outskirtZeks[0].pos.z);
        }
        checkNear(
          'electrician_door',
          g.electricianDoorOpen ? 'Закрыть дверь будки электрика [E]' : 'Открыть дверь будки электрика за городом [E]',
          100.65,
          -42.98
        );
        if (!g.electrician.defeated) {
          const nearInsideEl = Math.hypot(g.playerPos.x - g.electrician.pos.x, g.playerPos.z - g.electrician.pos.z);
          const nearWinEl = Math.hypot(g.playerPos.x - 102.2, g.playerPos.z + 42.8);
          checkNear(
            'electrician_talk',
            'Электрик Михалыч за городом (в будке у гидро-Т) [E]',
            nearInsideEl <= nearWinEl ? g.electrician.pos.x : 102.2,
            nearInsideEl <= nearWinEl ? g.electrician.pos.z : -42.8
          );
        }
        if (g.vodokanalWorkers.some((w) => !w.defeated)) {
          checkNear('vodokanal_work', 'Будка Водоканала · Заставить работников чинить трубу [E]', 61.0, 26.6);
        }
        checkNear(
          'pisklya_door',
          g.pisklya.doorOpen ? 'Закрыть дверь хаты Пискли [E]' : 'Открыть дверь обрыганной хаты Пискли [E]',
          -56.0,
          -3.9
        );
        if (!g.pisklya.defeated) {
          checkNear(
            'pisklya_talk',
            `Поговорить с Писклёй за ПК (${g.pisklya.hp}/${g.pisklya.maxHp} HP) [E]`,
            g.pisklya.pos.x,
            g.pisklya.pos.z
          );
        }
        checkNear('vitya_shawarma', 'Шаурмечная у Дяди Вити (Шаурма, Снюс) [E]', 118.0, 108.5);
        if (g.armenians.some((a) => !a.defeated)) {
          checkNear('armenians_talk', 'Поговорить с армянами в Пролетарке [E]', 164.5, 106.5);
        }
        checkNear(
          'proletarka_priton_door',
          g.proletarkaPritonDoorOpen ? 'Закрыть дверь притона Пролетарки [E]' : 'Открыть дверь наркопритона Пролетарки [E]',
          192.0,
          95.7
        );
        if (!g.proletarkaPritonLooted && insideProletarkaPriton) {
          checkNear('proletarka_priton_stash', 'Обыскать тайник притона Пролетарки [E]', 193.4, 91.35);
        }
        for (let pi = 0; pi < g.proletarkaJunkies.length; pi++) {
          const pj = g.proletarkaJunkies[pi];
          if (!pj.defeated) {
            checkNear(
              'proletarka_priton_talk',
              `Поговорить с ${pj.name} (притон Пролетарка-2) [E]`,
              pj.pos.x,
              pj.pos.z
            );
          }
        }

        const tractorPrompt =
          !curStats.tractorWheelsInstalled && curStats.tractorWheelsFound >= 4
            ? 'Прикрутить все 4 колеса к трактору! [E]'
            : !curStats.trailerWheelsInstalled && (curStats.trailerWheelsFound || 0) >= 4
              ? 'Прикрутить все 4 колеса к прицепу! [E]'
              : 'Трактор с телегой [E]';
        checkNear('tractor', tractorPrompt, g.tractorPos.x, g.tractorPos.z);

        if (curStats.hayQuestActive) {
          g.hayBales.forEach((b) => {
            if (!b.taken) checkNear(`hay_${b.id}`, 'Угнать тюк сена [E]', b.pos.x, b.pos.z);
          });
        }
      }

      setNearestTargetId((prev) => (prev !== foundId ? foundId : prev));
      setNearestPrompt((prev) => (prev !== foundPrompt ? foundPrompt : prev));

      // Smooth Camera Follow + Ergonomic 1st-Person Horizon / 3rd-Person Auto-Chase + Anti-Wall Clipping
      const crouchCamOffset = isCrouching ? -0.52 : 0;
      if (fp) {
        const fpPitch = THREE.MathUtils.clamp(g.camPitch, -0.95, 0.95);
        const cosP = Math.cos(fpPitch);
        const eyeY = g.playerPos.y + (drivingCar ? 1.24 : 1.66 + crouchCamOffset);
        _camTargetPos.set(g.playerPos.x, eyeY, g.playerPos.z);
        _camLookTarget.set(
          g.playerPos.x - Math.sin(g.camYaw) * cosP * 12,
          eyeY - Math.sin(fpPitch) * 12 + g.recoilKick * 2.2,
          g.playerPos.z - Math.cos(g.camYaw) * cosP * 12
        );
      } else {
        if (inVehicle && Math.abs(g.carSpeed) > 3.5 && !g.isDragging && performance.now() - g.lastMouseLookAt > 1300) {
          const chaseYaw = g.carSpeed >= 0 ? g.playerYaw + Math.PI : g.playerYaw;
          const diffYaw = Math.atan2(Math.sin(chaseYaw - g.camYaw), Math.cos(chaseYaw - g.camYaw));
          g.camYaw += diffYaw * Math.min(1, delta * 3.4);
        }
        if ((curStats.equippedWeapon === 'makarov' || curStats.equippedWeapon === 'furry_smg') && !inVehicle) {
          const aimDist = Math.min(g.camDist, 4.4);
          const horiz = Math.cos(g.camPitch) * aimDist;
          const vert = Math.sin(g.camPitch) * aimDist;
          const rightX = Math.cos(g.camYaw) * 0.56;
          const rightZ = -Math.sin(g.camYaw) * 0.56;
          _camTargetPos.set(
            g.playerPos.x + Math.sin(g.camYaw) * horiz + rightX,
            Math.max(0.45, g.playerPos.y + vert + 1.38 + crouchCamOffset + g.recoilKick * 0.35),
            g.playerPos.z + Math.cos(g.camYaw) * horiz + rightZ
          );
          _camLookTarget.set(
            g.playerPos.x - Math.sin(g.camYaw) * 14 + rightX,
            g.playerPos.y + 1.48 + crouchCamOffset - (g.camPitch - 0.32) * 12 + g.recoilKick * 1.4,
            g.playerPos.z - Math.cos(g.camYaw) * 14 + rightZ
          );
        } else {
          const horiz = Math.cos(g.camPitch) * g.camDist;
          const vert = Math.sin(g.camPitch) * g.camDist;
          _camTargetPos.set(
            g.playerPos.x + Math.sin(g.camYaw) * horiz,
            Math.max(0.45, g.playerPos.y + vert + 1.24 + crouchCamOffset + g.recoilKick * 0.4),
            g.playerPos.z + Math.cos(g.camYaw) * horiz
          );
          _camLookTarget.set(g.playerPos.x, g.playerPos.y + 1.36 + crouchCamOffset + g.recoilKick * 0.35, g.playerPos.z);
        }
        resolveCameraWallClip(_camLookTarget, _camTargetPos);
      }

      const camDamp = fp ? 36 : 16;
      camera.position.x = THREE.MathUtils.damp(camera.position.x, _camTargetPos.x, camDamp, delta);
      camera.position.y = THREE.MathUtils.damp(camera.position.y, _camTargetPos.y, camDamp, delta);
      camera.position.z = THREE.MathUtils.damp(camera.position.z, _camTargetPos.z, camDamp, delta);
      camera.lookAt(_camLookTarget);

      // Cull local lights: activate only the closest activeMaxLights within 34m
      const maxLightDistSq = 1156;
      for (let i = 0; i < localLightEntries.length; i++) {
        const entry = localLightEntries[i];
        entry.light.visible = false;
        if (entry.light.intensity <= 0.02) {
          entry.distSq = 1e9;
        } else {
          entry.light.getWorldPosition(_lightWorldPos);
          const dx = _lightWorldPos.x - g.playerPos.x;
          const dz = _lightWorldPos.z - g.playerPos.z;
          entry.distSq = dx * dx + dz * dz;
        }
      }
      for (let k = 0; k < activeMaxLights; k++) {
        let bestIdx = -1;
        let bestDist = maxLightDistSq;
        for (let i = 0; i < localLightEntries.length; i++) {
          const entry = localLightEntries[i];
          if (!entry.light.visible && entry.distSq < bestDist) {
            bestDist = entry.distSq;
            bestIdx = i;
          }
        }
        if (bestIdx === -1) break;
        localLightEntries[bestIdx].light.visible = true;
      }

      // Update animated wind grass & player grass parting (skip when disabled)
      if (!isSoftwareGl && curGfx.grassDensity !== 'off') {
        windGrass.update(elapsedAccum, g.playerPos.x, g.playerPos.z);
      }

      // Compute camera view frustum once per frame for active visibility culling
      camera.updateMatrixWorld();
      _projScreenMatrix.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse);
      _frustum.setFromProjectionMatrix(_projScreenMatrix);

      const pxNow = g.playerPos.x;
      const pzNow = g.playerPos.z;

      // Active Camera Frustum + Draw-Distance Culling on static sectors & buildings
      for (let i = 0; i < cullEntries.length; i++) {
        const ce = cullEntries[i];
        const maxD = currentDrawDistM + ce.padSq;
        const dx = ce.x - pxNow;
        const dz = ce.z - pzNow;
        const dSq = dx * dx + dz * dz;
        if (dSq > maxD * maxD) {
          ce.obj.visible = false;
        } else if (dSq <= 1156) {
          // Keep everything within 34m visible so nearby shadows & interiors never pop
          ce.obj.visible = true;
        } else {
          ce.obj.visible = _frustum.intersectsSphere(ce.sphere);
        }
      }

      // Smart LOD for NPCs & Vehicles (shadow distance cutoff + far actor culling)
      if (frameCounter % 4 === 2) {
        const shadowsAllowed = renderer.shadowMap.enabled;
        const actorCullD = currentDrawDistM + 18;
        const actorCullDSq = actorCullD * actorCullD;
        for (let i = 0; i < lodActors.length; i++) {
          const entry = lodActors[i];
          entry.group.getWorldPosition(_lodWorldPos);
          const dx = _lodWorldPos.x - pxNow;
          const dz = _lodWorldPos.z - pzNow;
          const dSq = dx * dx + dz * dz;

          const wantCast = shadowsAllowed && dSq <= 1156;
          if (wantCast !== entry.shadowsOn) {
            entry.shadowsOn = wantCast;
            for (let m = 0; m < entry.shadowMeshes.length; m++) {
              entry.shadowMeshes[m].castShadow = wantCast;
            }
          }

          if (entry.canHideWhenFar) {
            if (dSq > actorCullDSq) {
              entry.group.visible = false;
            } else if (dSq <= 1156) {
              entry.group.visible = true;
            } else {
              _cullTmpSphere.set(_lodWorldPos, 2.5);
              entry.group.visible = _frustum.intersectsSphere(_cullTmpSphere);
            }
          }
        }
      }

      // Player-tracked Texel-Snapped Sun Shadows (sharp shadows wherever player drives/walks)
      if (renderer.shadowMap.enabled && frameCounter % currentShadowCadence === 0) {
        const texelWorld = (currentShadowRadius * 2) / Math.max(256, currentShadowSize);
        const snapX = Math.round(pxNow / texelWorld) * texelWorld;
        const snapZ = Math.round(pzNow / texelWorld) * texelWorld;
        keyLight.target.position.set(snapX, 0, snapZ);
        keyLight.position.set(
          snapX + skyRig.sunDirection.x * 46,
          Math.max(14, skyRig.sunDirection.y * 46),
          snapZ + skyRig.sunDirection.z * 46
        );
        renderer.shadowMap.needsUpdate = true;
      }

      if (upscalerEnabled) {
        renderer.setRenderTarget(upscalerRT);
        renderer.render(scene, camera);
        renderer.setRenderTarget(null);
        renderer.render(upscaleScene, upscaleCamera);
      } else {
        renderer.setRenderTarget(null);
        renderer.render(scene, camera);
      }
      frameId = requestAnimationFrame(tick);
    }

    tick();

    return () => {
      disposed = true;
      applyQualityRef.current = null;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      dom.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      document.removeEventListener('pointerlockchange', onPointerLockChange);
      dom.removeEventListener('wheel', onWheel);
      window.removeEventListener('resize', onResize);
      renderer.domElement.removeEventListener('webglcontextlost', onContextLost);
      upscalerRT.dispose();
      upscaleQuad.geometry.dispose();
      upscaleMat.dispose();
      skyRig.dispose();
      windGrass.dispose();
      envTexture.dispose();
      textures.dispose();
      timer.dispose();
      audio.togglePiyalaMusic(false);
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [defeatCrocPermanently, defeatGrishaPermanently, defeatSellerPermanently, setStats]);

  const toggleRadio = () => {
    const next = audio.toggleRadioChanson();
    setRadioOn(next);
    setStatusToast(next ? 'Играет «Радио Шансон» с помехами.' : 'Радио выключено.');
  };

  const handleGrishaAction = (
    action: 'FOX_INFO' | 'WHEELS_INFO' | 'BRIBE' | 'DISTRACT' | 'SURRENDER' | 'NASVAI_SELL' | 'INSULT'
  ) => {
    const g = gameStateRef.current;
    if (action === 'FOX_INFO') {
      setGrishaReply(
        '«Слышал про Лиса из Леониды? В синем худи у западного леса прячется! Ночью с фонарём его повяжу.»'
      );
    } else if (action === 'WHEELS_INFO') {
      const missing = g.wheels.filter((w) => !w.found).map((w) => w.hint);
      setGrishaReply(
        missing.length > 0
          ? `«Колёса от трактора? Сам видел: ${missing.join('; ')}.»`
          : '«Все 4 колеса ты уже утащил. Иди прикручивай к трактору!»'
      );
    } else if (action === 'BRIBE') {
      if (stats.grechka < 1) {
        setGrishaReply('«Принеси хотя бы пачку гречки.»');
      } else {
        audio.playCash();
        setStats((s) => ({ ...s, grechka: s.grechka - 1, wantedStars: 0 }));
        setGrishaReply('«Гречка годная. Розыск снят.»');
      }
    } else if (action === 'NASVAI_SELL') {
      if (stats.nasvai < 1) {
        setGrishaReply('«У тебя нет насвая! Смешай табак и известь в инвентаре [I] или у Дяди Пети в гаражах.»');
      } else {
        audio.playCash();
        g.grishaDistractedTimer = 15;
        setStats((s) => ({
          ...s,
          nasvai: s.nasvai - 1,
          rubles: s.rubles + 140,
          wantedStars: 0,
        }));
        setGrishaReply('«О-о-о, свежак! Держи 140 ₽, а я постою в сторонке, мне хорошо...»');
      }
    } else if (action === 'INSULT') {
      audio.playWhistle();
      setGrishaModalOpen(false);
      setStats((s) => ({
        ...s,
        wantedStars: Math.min(5, Math.max(s.wantedStars + 1, 2)) as 0 | 1 | 2 | 3 | 4 | 5,
      }));
      setStatusToast('Гриша: «ЧЁ ТЫ СКАЗАЛ, ЩЕНОК?!» — Участковый схватился за дубинку (+розыск)!');
    } else if (action === 'DISTRACT') {
      g.grishaDistractedTimer = 10;
      setGrishaModalOpen(false);
      setStatusToast('Ты отвлёк участкового на 10 секунд криком про майонез!');
    } else {
      audio.playWhistle();
      setStats((s) => ({ ...s, wantedStars: 0, rubles: Math.max(0, s.rubles - 30) }));
      setGrishaReply('«Штраф 30 ₽ оформлен. Свободен.»');
    }
  };

  const buyOrEquipWeapon = (wId: WeaponId) => {
    if (stats.ownedWeapons.includes(wId)) {
      setStats((s) => ({ ...s, equippedWeapon: wId }));
      audio.playSquelch();
      return;
    }
    const price = WEAPON_CATALOG[wId].price;
    if (stats.rubles < price) {
      setStatusToast(`Не хватает ₽ (нужно ${price} ₽). Продай гречку!`);
      return;
    }
    audio.playCash();
    setStats((s) => ({
      ...s,
      rubles: s.rubles - price,
      ownedWeapons: [...s.ownedWeapons, wId],
      equippedWeapon: wId,
    }));
  };

  const handleGardenAction = (slotIdx: number, action: 'PLANT' | 'WATER' | 'HARVEST') => {
    const g = gameStateRef.current;
    const slot = g.gardenPlots[slotIdx];
    if (!slot) return;

    if (action === 'PLANT') {
      if (stats.hempSeeds < 1) {
        setStatusToast('Нет семян конопли! Купи у Дяди Армена на вагонном депо за Сельпо.');
        return;
      }
      slot.stage = 1;
      slot.progress = 0;
      audio.playClayKnead(false);
      setStats((s) => ({ ...s, hempSeeds: s.hempSeeds - 1 }));
      setGardenPlotsUI(g.gardenPlots.map((p) => ({ ...p })));
      setStatusToast(`Грядка #${slotIdx + 1}: семя посажено! Поливай или жди созревания.`);
    } else if (action === 'WATER') {
      if (slot.stage === 1 || slot.stage === 2) {
        slot.water = 100;
        slot.care = Math.min(100, slot.care + 35);
        slot.progress += 0.5;
        if (slot.progress >= 1) {
          slot.stage += 1;
          slot.progress = 0;
        }
        g.waterSprayTimer = 2.0;
        audio.playSquelch();
        setGardenPlotsUI(g.gardenPlots.map((p) => ({ ...p })));
      }
    } else if (action === 'HARVEST') {
      if (slot.stage === 3) {
        slot.stage = 0;
        slot.progress = 0;
        audio.playCash();
        setStats((s) => ({ ...s, hempBuds: s.hempBuds + 2 }));
        setGardenPlotsUI(g.gardenPlots.map((p) => ({ ...p })));
        setStatusToast(`Грядка #${slotIdx + 1}: собрано +2 сырья конопли! Спрессуй гашиш и сдай Дяде Армену за 350 ₽!`);
      }
    }
  };

  const handleJump = () => {
    const g = gameStateRef.current;
    const tr = stats.transport;
    const canJump = tr === 'Пешком' || tr.includes('Аист');
    if (!canJump || !g.playerGrounded || g.jumpCooldown > 0 || isDead || g.knockdownTimer > 0) return;
    if (crouched) setCrouched(false);
    g.playerVelY = tr.includes('Аист') ? 7.6 : 8.4;
    g.playerGrounded = false;
    g.jumpCooldown = 0.25;
    audio.playJump();
  };

  return (
    <div className="relative w-screen h-screen overflow-hidden bg-[#141210] text-[#EBE6DC] select-none">
      <div ref={mountRef} className="absolute inset-0 w-full h-full" />

      {webglError && (
        <div className="absolute inset-0 z-30 bg-[#141210] flex flex-col items-center justify-center p-6 text-center gap-4">
          <p className="text-base text-[#DED6C8] max-w-md">{webglError}</p>
          <button
            onClick={onSwitchTo2D}
            className="px-5 py-2.5 rounded-lg bg-[#E5A93C] text-[#141210] font-semibold text-sm cursor-pointer"
          >
            Переключить на 2D режим
          </button>
        </div>
      )}

      {/* Refined Warm-Obsidian Top Bar */}
      <header className="absolute top-0 left-0 right-0 z-20 h-11 px-3.5 bg-[#141210]/94 border-b border-white/10 shadow-md flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5 min-w-0">
          <span className="font-display text-sm sm:text-base font-bold tracking-tight text-[#F6F1E8] whitespace-nowrap shrink-0">
            GTA: SELPO
          </span>
          <span className="hidden sm:inline-flex items-center gap-1.5 text-xs font-mono tabular-nums text-[#C9C0B1] whitespace-nowrap">
            <span>{hourLabel}</span>
            <span aria-hidden="true" className="text-white/25">·</span>
            <button
              onClick={cycleWeather}
              title="Нажми, чтобы сменить погоду"
              className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-white/5 hover:bg-white/12 border border-white/10 text-[#E8E1D5] cursor-pointer transition-colors"
            >
              {weather === 'Ясная' ? (
                <Sun className="w-3 h-3 text-[#E5A93C]" />
              ) : weather === 'Облачная' ? (
                <Cloud className="w-3 h-3 text-[#CBD5E1]" />
              ) : weather === 'Пасмурная' ? (
                <CloudRain className="w-3 h-3 text-[#93C5FD]" />
              ) : (
                <CloudLightning className="w-3 h-3 text-[#60A5FA]" />
              )}
              <span>{weather}</span>
            </button>
          </span>
          {fpsReadout && (
            <span className="hidden md:inline-flex items-center px-2 py-0.5 rounded bg-black/45 border border-white/10 text-[11px] font-mono tabular-nums text-[#E5A93C] whitespace-nowrap">
              {fpsReadout.fps} FPS · {fpsReadout.scalePct < 100 ? `FSR ${fpsReadout.scalePct}%` : 'Натив'}
            </span>
          )}
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <div className="hidden sm:flex items-center gap-1 px-2.5 py-1 rounded-md bg-black/35 border border-white/10 text-xs whitespace-nowrap">
            <span className="text-[#A89F91] mr-0.5">
              {stats.grishaDefeated
                ? 'Полиция'
                : `Гриша${grishaHpUI < 150 ? ` ${grishaHpUI}` : ''}`}
            </span>
            {[1, 2, 3, 4, 5].map((n) => (
              <Star
                key={n}
                className={`w-3 h-3 ${
                  stats.wantedStars >= n
                    ? n >= 4
                      ? 'text-red-500 fill-red-500'
                      : 'text-[#E5A93C] fill-[#E5A93C]'
                    : 'text-white/15'
                }`}
              />
            ))}
          </div>

          <button
            onClick={toggleDayNight}
            aria-label={isNightUI ? 'Переключить на день' : 'Переключить на ночь'}
            title="Сменить время суток"
            className="p-1.5 rounded-md bg-white/5 border border-white/10 hover:bg-white/12 cursor-pointer"
          >
            {isNightUI ? <Sun className="w-3.5 h-3.5 text-[#E5A93C]" /> : <Moon className="w-3.5 h-3.5 text-[#93C5FD]" />}
          </button>

          <button
            onClick={() =>
              setFirstPerson((f) => {
                const next = !f;
                gameStateRef.current.camPitch = next ? 0.0 : 0.28;
                return next;
              })
            }
            title="Переключить вид (1-е / 3-е лицо) [Z]"
            className="px-2 py-1 rounded-md text-xs font-medium bg-white/5 border border-white/10 hover:bg-white/12 inline-flex items-center gap-1 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Camera className="w-3.5 h-3.5 text-[#E5A93C]" />
            <span>{firstPerson ? '1-е' : '3-е'}</span>
          </button>

          <button
            onClick={() => {
              const canvasEl = mountRef.current?.querySelector('canvas');
              if (!canvasEl) return;
              if (document.pointerLockElement === canvasEl) {
                document.exitPointerLock?.();
              } else {
                canvasEl.requestPointerLock?.();
              }
            }}
            title="Свободный обзор мышью [P] (ESC или [P] для выхода)"
            className={`px-2 py-1 rounded-md text-xs font-medium border inline-flex items-center gap-1 whitespace-nowrap shrink-0 cursor-pointer ${
              pointerLocked
                ? 'bg-[#E5A93C] text-[#141210] border-[#E5A93C]'
                : 'bg-white/5 text-[#D5CCBE] border-white/10 hover:bg-white/12'
            }`}
          >
            <Crosshair className="w-3.5 h-3.5" />
            <span className="hidden xl:inline">{pointerLocked ? 'Мышь: Лок' : 'Обзор [P]'}</span>
          </button>

          <button
            onClick={toggleRadio}
            title="Радио Шансон"
            className={`px-2 py-1 rounded-md text-xs font-medium border inline-flex items-center gap-1 whitespace-nowrap shrink-0 cursor-pointer ${
              radioOn
                ? 'bg-[#E5A93C] text-[#141210] border-[#E5A93C]'
                : 'bg-white/5 text-[#D5CCBE] border-white/10 hover:bg-white/12'
            }`}
          >
            <Radio className="w-3.5 h-3.5" />
            <span className="hidden lg:inline">Шансон</span>
          </button>

          <button
            onClick={onOpenSettings}
            title="Настройки графики и FSR [O]"
            className="px-2 py-1 rounded-md text-xs font-medium bg-white/5 border border-white/10 hover:border-[#E5A93C]/60 hover:bg-white/12 inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <SlidersHorizontal className="w-3.5 h-3.5 text-[#E5A93C]" />
            <span className="hidden sm:inline">Графика [O]</span>
          </button>

          <button
            onClick={onOpenMods}
            aria-label="Моды"
            title="Мод-менеджер"
            className="p-1.5 rounded-md bg-white/5 border border-white/10 hover:bg-white/12 cursor-pointer"
          >
            <Wrench className="w-3.5 h-3.5 text-[#D5CCBE]" />
          </button>

          <button
            onClick={onSwitchTo2D}
            title="Переключить в 2D режим"
            className="px-2 py-1 rounded-md text-xs font-medium bg-white/5 border border-white/10 hover:bg-white/12 inline-flex items-center gap-1 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Layers className="w-3.5 h-3.5" />
            <span>2D</span>
          </button>

          <button
            onClick={onToggleMute}
            aria-label="Звук"
            title={muted ? 'Включить звук' : 'Выключить звук'}
            className="p-1.5 rounded-md bg-white/5 border border-white/10 hover:bg-white/12 cursor-pointer"
          >
            {muted ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
          </button>

          <button
            onClick={onReturnTitle}
            aria-label="В главное меню"
            title="В главное меню"
            className="p-1.5 rounded-md bg-white/5 border border-white/10 hover:bg-white/12 cursor-pointer"
          >
            <Home className="w-3.5 h-3.5" />
          </button>
        </div>
      </header>

      {/* Mobile FPS & FSR Readout */}
      {fpsReadout && (
        <div className="md:hidden pointer-events-none fixed top-13 left-3 z-10 px-2 py-0.5 rounded bg-[#12100E]/80 border border-white/10 text-[11px] font-mono tabular-nums text-[#E5A93C]">
          {fpsReadout.fps} FPS · {fpsReadout.scalePct < 100 ? `FSR ${fpsReadout.scalePct}%` : 'Натив'}
        </div>
      )}

      {/* Red Damage / Bus Knockdown Vignette (zero-React DOM ref) */}
      <div
        ref={damageOverlayRef}
        className="pointer-events-none fixed inset-0 z-20 transition-opacity duration-75"
        style={{
          opacity: 0,
          background: 'radial-gradient(circle, rgba(220,38,38,0.08) 38%, rgba(185,28,28,0.72) 100%)',
        }}
      />

      {/* 3D Makarov / Furry SMG Aim Crosshair */}
      {(stats.equippedWeapon === 'makarov' || stats.equippedWeapon === 'furry_smg') && !modalOpen && !isDead && (
        <div className="pointer-events-none fixed inset-0 z-10 flex items-center justify-center">
          <div className="relative w-7 h-7 flex items-center justify-center">
            <div
              className={`w-1.5 h-1.5 rounded-full ${
                stats.equippedWeapon === 'furry_smg'
                  ? 'bg-pink-400 shadow-[0_0_8px_rgba(244,114,182,0.95)]'
                  : 'bg-amber-300 shadow-[0_0_6px_rgba(251,191,36,0.9)]'
              }`}
            />
            <div className="absolute top-0 w-[1.5px] h-2 bg-white/80" />
            <div className="absolute bottom-0 w-[1.5px] h-2 bg-white/80" />
            <div className="absolute left-0 h-[1.5px] w-2 bg-white/80" />
            <div className="absolute right-0 h-[1.5px] w-2 bg-white/80" />
          </div>
        </div>
      )}

      {/* Center-Top Context Prompt & Dynamic Banners */}
      <div className="pointer-events-none fixed top-13 left-1/2 -translate-x-1/2 z-10 flex flex-col items-center gap-2 max-w-[90vw]">
        {arrestProgressUI > 0 && (
          <div className="w-72 sm:w-80 px-3.5 py-2.5 rounded-xl bg-red-950/95 border-2 border-red-500 shadow-2xl space-y-1.5">
            <div className="flex items-center justify-between text-xs font-bold text-red-100">
              <span className="inline-flex items-center gap-1.5">
                <ShieldAlert className="w-4 h-4 text-red-400" />
                <span>{arrestByName || 'Полиция'} крутит руки!</span>
              </span>
              <span className="font-mono tabular-nums text-red-300">{Math.round(arrestProgressUI)}%</span>
            </div>
            <div className="w-full h-2.5 rounded-full bg-black/60 overflow-hidden border border-red-500/40">
              <div
                className="h-full bg-gradient-to-r from-amber-400 via-orange-500 to-red-500 transition-all duration-75"
                style={{ width: `${Math.max(0, Math.min(100, arrestProgressUI))}%` }}
              />
            </div>
            <div className="text-[11px] text-center font-semibold text-amber-200">
              Жми [SPACE] быстрее, чтобы вырваться!
            </div>
          </div>
        )}
        <div className="px-4 py-1.5 rounded-lg bg-[#141210]/94 border border-white/12 text-xs text-[#EBE6DC] text-center shadow-lg">
          {statusToast}
        </div>
        {nogganoPlayingUI && (
          <div className="px-3.5 py-1.5 rounded-lg bg-[#2A1D0D]/95 border border-amber-400/45 text-amber-100 text-xs font-medium inline-flex items-center gap-2 shadow-lg">
            <Music className="w-3.5 h-3.5 text-[#E5A93C] shrink-0" />
            <span className="truncate max-w-[72vw]">
              {nogganoTrackNameUI
                ? `Ноггано: ${nogganoTrackNameUI}`
                : `Ноггано: ${nogganoLyricUI}`}
            </span>
          </div>
        )}
        {stats.foxQuestState === 'RESCUING' && (
          <div className="px-4 py-1.5 rounded-lg bg-[#D95D24]/95 text-white text-xs font-semibold shadow-lg">
            Лис бежит за тобой! Доведи его до УКРЫТИЯ в лесу (-68, -46) и нажми [E]!
          </div>
        )}
        {nearestPrompt && (
          <button
            onClick={handleInteract}
            className="pointer-events-auto px-4 py-2 rounded-lg bg-[#E5A93C] hover:bg-[#D4972B] text-[#141210] text-xs font-bold shadow-xl cursor-pointer whitespace-nowrap"
          >
            {nearestPrompt}
          </button>
        )}
      </div>

      {/* Unified Non-Overlapping Responsive Bottom HUD */}
      <div className="pointer-events-none fixed bottom-3 left-3 right-3 z-20 flex flex-col-reverse lg:flex-row lg:items-end justify-between gap-2.5">
        {/* Bottom-Left Player & Vehicle Card */}
        <div className="pointer-events-auto w-[268px] sm:w-[292px] shrink-0 rounded-xl bg-[#141210]/94 border border-white/12 p-3 space-y-2.5 shadow-2xl">
        {/* Player Health Bar */}
        <div className="space-y-1">
          <div className="flex items-center justify-between text-xs font-mono tabular-nums">
            <span className="inline-flex items-center gap-1.5 font-sans font-semibold text-[#F4EFE6]">
              <Heart className={`w-3.5 h-3.5 ${stats.hp <= 30 ? 'text-red-400' : 'text-emerald-400'}`} />
              <span>Здоровье</span>
              {crouched && <span className="text-[11px] font-normal text-sky-300">· Присед</span>}
            </span>
            <div className="flex items-center gap-1.5">
              {stats.hp < stats.maxHp && stats.medkits > 0 && (
                <button
                  onClick={handleUseMedkit}
                  title="Быстро использовать аптечку [B]"
                  className="px-1.5 py-0.5 rounded bg-emerald-800/85 hover:bg-emerald-700 text-white text-[10px] font-sans font-semibold cursor-pointer"
                >
                  +Апт [B]
                </button>
              )}
              <span className={stats.hp <= 30 ? 'text-red-400 font-bold' : 'text-[#E8E1D5]'}>
                {stats.hp}/{stats.maxHp}
              </span>
            </div>
          </div>
          <div className="w-full h-1.5 rounded-full bg-white/10 overflow-hidden">
            <div
              className={`h-full transition-all duration-150 ${
                stats.hp <= 30 ? 'bg-red-500' : stats.hp <= 60 ? 'bg-amber-400' : 'bg-emerald-500'
              }`}
              style={{ width: `${Math.max(0, Math.min(100, (stats.hp / stats.maxHp) * 100))}%` }}
            />
          </div>
        </div>

        {/* Wallet & Weapon Header */}
        <div className="flex items-center justify-between gap-2 text-xs font-mono tabular-nums pt-0.5">
          <div className="flex items-center gap-2 min-w-0">
            <span className="text-[#E5A93C] font-bold whitespace-nowrap">{stats.rubles} ₽</span>
            <span className="text-emerald-400 text-[11px] whitespace-nowrap">+{stats.bankRubles} ₽</span>
          </div>
          <span className="text-[#C9C0B1] truncate text-right font-sans text-[11px]">
            {WEAPON_CATALOG[stats.equippedWeapon].name}
            {stats.equippedWeapon === 'makarov'
              ? ` (${stats.makarovMag}/${stats.makarovAmmo})`
              : stats.equippedWeapon === 'furry_smg'
                ? ` (${stats.smgMag}/${stats.smgAmmo})`
                : ''}
          </span>
        </div>

        {/* 1-Click Quick Weapon Switcher [1..5] */}
        {stats.ownedWeapons.length > 1 && (
          <div className="flex flex-wrap gap-1 pt-0.5">
            {(
              [
                { id: 'none', keyNum: '1', label: 'Кулаки' },
                { id: 'knuckles', keyNum: '2', label: 'Кастет' },
                { id: 'dildo', keyNum: '3', label: 'Дилдак' },
                { id: 'makarov', keyNum: '4', label: 'ПМ-9' },
                { id: 'furry_smg', keyNum: '5', label: 'ПП-90' },
              ] as { id: WeaponId; keyNum: string; label: string }[]
            )
              .filter((w) => stats.ownedWeapons.includes(w.id))
              .map((w) => {
                const active = stats.equippedWeapon === w.id;
                return (
                  <button
                    key={w.id}
                    onClick={() => {
                      audio.playSquelch();
                      setStats((s) => ({ ...s, equippedWeapon: w.id }));
                    }}
                    title={`Взять ${WEAPON_CATALOG[w.id].name} [${w.keyNum}]`}
                    className={`px-1.5 py-0.5 rounded text-[11px] font-medium border transition-colors cursor-pointer ${
                      active
                        ? 'bg-[#E5A93C] border-[#E5A93C] text-[#141210] font-bold'
                        : 'bg-white/5 border-white/10 text-[#C9C0B1] hover:bg-white/12'
                    }`}
                  >
                    {w.keyNum}·{w.label}
                  </button>
                );
              })}
          </div>
        )}

        {/* Quick Snacks Bar when available */}
        {(stats.mivina > 0 || stats.gazava > 0 || stats.khrumki > 0 || stats.snus > 0 || snusActiveSecUI > 0) && (
          <div className="flex flex-wrap items-center gap-1 pt-0.5">
            {stats.mivina > 0 && (
              <button
                onClick={handleEatMivina}
                className="px-1.5 py-0.5 rounded bg-red-950/75 hover:bg-red-900 border border-red-700/40 text-red-100 text-[10px] font-medium cursor-pointer"
              >
                Мивина ({stats.mivina})
              </button>
            )}
            {stats.khrumki > 0 && (
              <button
                onClick={handleEatKhrumki}
                className="px-1.5 py-0.5 rounded bg-amber-950/75 hover:bg-amber-900 border border-amber-700/40 text-amber-100 text-[10px] font-medium cursor-pointer"
              >
                Хрумки ({stats.khrumki})
              </button>
            )}
            {stats.gazava > 0 && (
              <button
                onClick={handleDrinkGazava}
                className="px-1.5 py-0.5 rounded bg-cyan-950/75 hover:bg-cyan-900 border border-cyan-700/40 text-cyan-100 text-[10px] font-medium cursor-pointer"
              >
                Газява ({stats.gazava})
              </button>
            )}
            {stats.snus > 0 && (
              <button
                onClick={handleUseSnus}
                className="px-1.5 py-0.5 rounded bg-emerald-950/75 hover:bg-emerald-900 border border-emerald-700/40 text-emerald-100 text-[10px] font-medium cursor-pointer"
              >
                Снюс [N] ({stats.snus})
              </button>
            )}
            {snusActiveSecUI > 0 && (
              <span className="px-1.5 py-0.5 rounded bg-emerald-600/85 border border-emerald-400/50 text-white text-[10px] font-bold">
                Снюс: {snusActiveSecUI}с
              </span>
            )}
          </div>
        )}

        {/* Active Vehicle Speedometer, Fuel Gauge & Dirt */}
        {carHudUI && (
          <div className="pt-2 border-t border-white/10 space-y-1.5">
            <div className="flex items-center justify-between gap-2 text-xs">
              <span className="inline-flex items-center gap-1.5 font-semibold text-[#F4EFE6] truncate">
                <Car className="w-3.5 h-3.5 text-[#E5A93C] shrink-0" />
                <span className="truncate">{carHudUI.name}</span>
              </span>
              <span className="font-mono tabular-nums font-bold text-[#E5A93C] whitespace-nowrap shrink-0">
                {carHudUI.kmh} км/ч
              </span>
            </div>
            <div className="flex items-center gap-2 text-[11px] font-mono tabular-nums">
              <Fuel className={`w-3.5 h-3.5 shrink-0 ${carHudUI.fuel <= 15 ? 'text-red-400' : 'text-amber-400'}`} />
              <div className="flex-1 h-1.5 rounded-full bg-white/10 overflow-hidden">
                <div
                  className={`h-full transition-all ${
                    carHudUI.fuel <= 15 ? 'bg-red-500' : carHudUI.fuel <= 40 ? 'bg-amber-400' : 'bg-emerald-500'
                  }`}
                  style={{ width: `${Math.max(0, Math.min(100, carHudUI.fuel))}%` }}
                />
              </div>
              <span className={carHudUI.fuel <= 15 ? 'text-red-400 font-bold' : 'text-[#D5CCBE]'}>
                {carHudUI.fuel} л
              </span>
              <span className={carHudUI.hp <= 25 ? 'text-red-400 font-bold' : 'text-emerald-400'}>
                {carHudUI.hp}%
              </span>
              <button
                onClick={handleRepairActiveCar}
                title="Починить авто ремкомплектом [X]"
                className="px-1.5 py-0.5 rounded bg-[#2E3824] hover:bg-[#3A472D] text-[#E9F2DD] font-sans font-semibold cursor-pointer whitespace-nowrap"
              >
                Рем [X]
              </button>
            </div>
            <div className="flex items-center justify-between text-[10px] font-mono tabular-nums text-[#A89F91]">
              <span className="inline-flex items-center gap-1">
                <Droplets className="w-3 h-3 text-amber-300/80" />
                <span>Грязь кузова: {Math.round(stats.carDirt)}%</span>
              </span>
              {stats.carDirt >= 65 && (
                <span className="text-amber-300 font-sans">Заедь на мойку Банши!</span>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Bottom-Center Compact Action Strip + Collapsible Activities Drawer [H] */}
      <div className="pointer-events-auto flex flex-col items-start lg:items-center lg:mx-auto gap-2 min-w-0 max-w-full lg:max-w-[780px]">
        {!dockCollapsed && (
          <div className="w-full rounded-xl border border-white/12 bg-[#141210]/96 p-3 space-y-2.5 shadow-2xl">
            <div className="flex flex-wrap items-center gap-2">
              <select
                value={selectedStoneUseId}
                onChange={(e) => setSelectedStoneUseId(Number(e.target.value))}
                className="min-w-[190px] flex-1 rounded-md border border-white/15 bg-black/40 px-2.5 py-1.5 text-xs text-[#EBE6DC]"
              >
                {STONE_USES.map((u) => (
                  <option key={u.id} value={u.id}>
                    {u.id}. {u.name}
                  </option>
                ))}
              </select>
              {(carHudUI !== null || stats.repairKits > 0) && (
                <button
                  onClick={handleRepairActiveCar}
                  className="px-2.5 py-1.5 rounded-md bg-[#242C1E] hover:bg-[#323E29] border border-[#3E4B33] text-[#E9F2DD] text-xs font-medium inline-flex items-center gap-1 shrink-0 cursor-pointer whitespace-nowrap"
                  title="Починить авто ремкомплектом [X]"
                >
                  <Wrench className="w-3.5 h-3.5 text-[#E5A93C]" />
                  <span>Рем [X] ({stats.repairKits})</span>
                </button>
              )}
              {stats.gazava > 0 && (
                <button
                  onClick={handleDrinkGazava}
                  className="px-2.5 py-1.5 rounded-md bg-cyan-950/75 hover:bg-cyan-900/80 border border-cyan-700/50 text-cyan-100 text-xs font-medium shrink-0 cursor-pointer whitespace-nowrap"
                >
                  Газява ({stats.gazava})
                </button>
              )}
              {stats.khrumki > 0 && (
                <button
                  onClick={handleEatKhrumki}
                  className="px-2.5 py-1.5 rounded-md bg-amber-950/75 hover:bg-amber-900/80 border border-amber-700/50 text-amber-100 text-xs font-medium shrink-0 cursor-pointer whitespace-nowrap"
                >
                  Хрумки ({stats.khrumki})
                </button>
              )}
            </div>

            <div className="pt-2 border-t border-white/10 flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-1.5">
                <button
                  onClick={speakBabka}
                  className="px-2.5 py-1.5 rounded-md bg-white/5 hover:bg-white/12 border border-white/10 text-xs font-medium cursor-pointer whitespace-nowrap"
                >
                  Бабка
                </button>
                <button
                  onClick={() => setGrishaModalOpen(true)}
                  className="px-2.5 py-1.5 rounded-md bg-[#1E3A5F] hover:bg-[#274B7A] text-white text-xs font-medium inline-flex items-center gap-1 cursor-pointer whitespace-nowrap"
                >
                  <Shield className="w-3.5 h-3.5" />
                  <span>Участковый</span>
                </button>
                <button
                  onClick={() => setActiveMiniGame('QUEUE')}
                  className="px-2.5 py-1.5 rounded-md bg-white/5 hover:bg-white/12 border border-white/10 text-xs font-medium cursor-pointer whitespace-nowrap"
                >
                  Очередь
                </button>
                <button
                  onClick={() => setActiveMiniGame('BREAD_FIGHT')}
                  className="px-2.5 py-1.5 rounded-md bg-white/5 hover:bg-white/12 border border-white/10 text-xs font-medium cursor-pointer whitespace-nowrap"
                >
                  Батон
                </button>
                <button
                  onClick={() => setActiveMiniGame('TAX_EVASION')}
                  className="px-2.5 py-1.5 rounded-md bg-white/5 hover:bg-white/12 border border-white/10 text-xs font-medium cursor-pointer whitespace-nowrap"
                >
                  Налоги
                </button>
                <button
                  onClick={() => setFenceOpen(true)}
                  className="px-2.5 py-1.5 rounded-md bg-white/5 hover:bg-white/12 border border-white/10 text-xs font-medium inline-flex items-center gap-1 cursor-pointer whitespace-nowrap"
                >
                  <BookOpen className="w-3.5 h-3.5 text-[#E5A93C]" />
                  <span>Забор</span>
                </button>
                <button
                  onClick={() => setActiveMiniGame('BOSS_SELPO')}
                  className="px-2.5 py-1.5 rounded-md bg-red-950/65 hover:bg-red-900/75 border border-red-800/50 text-red-200 text-xs font-semibold cursor-pointer whitespace-nowrap"
                >
                  Босс Гена
                </button>
              </div>

              <div className="flex items-center gap-1.5">
                <button
                  onClick={cycleWeather}
                  className="px-2.5 py-1.5 rounded-md bg-white/6 hover:bg-white/14 border border-white/10 text-xs font-medium inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap transition-colors"
                  title="Сменить погоду"
                >
                  {weather === 'Ясная' ? (
                    <Sun className="w-3.5 h-3.5 text-[#E5A93C]" />
                  ) : weather === 'Облачная' ? (
                    <Cloud className="w-3.5 h-3.5 text-[#CBD5E1]" />
                  ) : weather === 'Пасмурная' ? (
                    <CloudRain className="w-3.5 h-3.5 text-[#93C5FD]" />
                  ) : (
                    <CloudLightning className="w-3.5 h-3.5 text-[#60A5FA]" />
                  )}
                  <span>{weather}</span>
                </button>
                <button
                  onClick={onLaunchDLC}
                  className="px-3 py-1.5 rounded-md bg-[#2E3824] hover:bg-[#3A472D] text-[#E9F2DD] text-xs font-semibold inline-flex items-center gap-1 cursor-pointer whitespace-nowrap"
                >
                  <Compass className="w-3.5 h-3.5" />
                  <span>Ямполь DLC</span>
                </button>
                {stats.dlcCompleted && (
                  <button
                    onClick={onLaunchFinale}
                    className="px-3 py-1.5 rounded-md bg-[#E5A93C] text-[#141210] text-xs font-semibold cursor-pointer whitespace-nowrap"
                  >
                    Финал
                  </button>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Always-Accessible Streamlined Action Bar */}
        <div className="rounded-xl border border-white/12 bg-[#141210]/94 px-2.5 py-1.5 flex flex-wrap items-center justify-center gap-1.5 shadow-2xl">
          <button
            onClick={handleJump}
            title="Прыжок [Space]"
            className="px-2.5 py-1.5 rounded-md bg-white/6 hover:bg-white/15 border border-white/10 text-xs font-medium inline-flex items-center gap-1 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <ArrowUp className="w-3.5 h-3.5 text-[#E5A93C]" />
            <span className="hidden sm:inline">Прыжок [Space]</span>
          </button>

          <button
            onClick={() => setCrouched((c) => !c)}
            title="Присесть / встать [C]"
            className={`px-2.5 py-1.5 rounded-md text-xs font-medium shrink-0 cursor-pointer border whitespace-nowrap ${
              crouched
                ? 'bg-sky-900/75 border-sky-400/70 text-sky-100'
                : 'bg-white/6 border-white/10 text-[#D5CCBE] hover:bg-white/15'
            }`}
          >
            {crouched ? 'Встать [C]' : 'Присед [C]'}
          </button>

          <button
            onClick={() => {
              setStoneEquipped((prev) => {
                const next = !prev;
                setStatusToast(next ? 'Достал Камень на Оби в лапу.' : 'Убрал Камень на Оби в карман.');
                return next;
              });
            }}
            title="Достать/убрать Камень на Оби [K]"
            className={`px-2.5 py-1.5 rounded-md text-xs font-medium shrink-0 cursor-pointer border whitespace-nowrap ${
              stoneEquipped
                ? 'bg-[#3A2E1A] border-[#E5A93C] text-[#FDE68A]'
                : 'bg-white/6 border-white/10 text-[#D5CCBE] hover:bg-white/15'
            }`}
          >
            {stoneEquipped ? 'Убрать [K]' : 'Камень [K]'}
          </button>

          <button
            onClick={handleUseStone}
            title="Применить силу Камня [F]"
            className="px-2.5 py-1.5 rounded-md bg-[#E5A93C] hover:bg-[#D4972B] text-[#141210] text-xs font-semibold inline-flex items-center gap-1 shrink-0 cursor-pointer whitespace-nowrap"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>Сила [F]</span>
          </button>

          <button
            onClick={handleAttack}
            title="Атаковать [G]"
            className="px-3 py-1.5 rounded-md bg-red-700 hover:bg-red-600 text-white text-xs font-semibold inline-flex items-center gap-1.5 shrink-0 cursor-pointer whitespace-nowrap"
          >
            <Crosshair className="w-3.5 h-3.5" />
            <span>Бой [G]</span>
          </button>

          {stats.ownedWeapons.length > 1 && (
            <button
              onClick={handleCycleWeapon}
              title="Сменить оружие [Q] или [1–5]"
              className="px-2.5 py-1.5 rounded-md bg-white/8 hover:bg-white/15 border border-white/12 text-[#EBE6DC] text-xs font-medium inline-flex items-center gap-1 shrink-0 cursor-pointer whitespace-nowrap"
            >
              <span>Оружие [Q]</span>
            </button>
          )}

          {(stats.equippedWeapon === 'makarov' || stats.equippedWeapon === 'furry_smg') && (
            <button
              onClick={handleReload}
              title="Перезарядить обойму [U]"
              className="px-2.5 py-1.5 rounded-md bg-amber-950/80 hover:bg-amber-900/90 border border-amber-600/50 text-amber-100 text-xs font-medium inline-flex items-center gap-1 shrink-0 cursor-pointer whitespace-nowrap font-mono tabular-nums"
            >
              <RefreshCw className="w-3 h-3 text-[#E5A93C]" />
              <span>
                {stats.equippedWeapon === 'makarov'
                  ? `${stats.makarovMag}/${stats.makarovAmmo}`
                  : `${stats.smgMag}/${stats.smgAmmo}`}{' '}
                [U]
              </span>
            </button>
          )}

          <button
            onClick={handleUseMedkit}
            title="Использовать аптечку [B]"
            className={`px-2.5 py-1.5 rounded-md border text-xs font-medium inline-flex items-center gap-1.5 shrink-0 cursor-pointer whitespace-nowrap ${
              stats.medkits > 0
                ? 'bg-emerald-950/75 hover:bg-emerald-900/80 border-emerald-700/50 text-emerald-100'
                : 'bg-white/4 border-white/8 text-[#7C7367] opacity-65'
            }`}
          >
            <Heart className="w-3.5 h-3.5 text-red-400" />
            <span className="hidden xl:inline">Аптечка</span>
            <span>[B] ({stats.medkits})</span>
          </button>

          <button
            onClick={handleSmokeCigarette}
            title="Выкурить сигарету [V]"
            className={`px-2.5 py-1.5 rounded-md border text-xs font-medium inline-flex items-center gap-1.5 shrink-0 cursor-pointer whitespace-nowrap ${
              stats.cigarettes > 0
                ? 'bg-white/8 hover:bg-white/15 border-white/12 text-[#FDE68A]'
                : 'bg-white/4 border-white/8 text-[#7C7367] opacity-65'
            }`}
          >
            <Flame className="w-3.5 h-3.5 text-orange-400" />
            <span className="hidden xl:inline">Сигарета</span>
            <span>[V] ({stats.cigarettes})</span>
          </button>

          <button
            onClick={() => setInventoryOpen(true)}
            title="Инвентарь и рюкзак [I]"
            className="px-3 py-1.5 rounded-md bg-white/10 hover:bg-white/18 border border-[#E5A93C]/35 text-xs font-semibold inline-flex items-center gap-1.5 shrink-0 cursor-pointer whitespace-nowrap"
          >
            <Backpack className="w-3.5 h-3.5 text-[#E5A93C]" />
            <span>Рюкзак [I]</span>
          </button>

          <button
            onClick={() => {
              audio.playPhoneNotify();
              setStashStatesUI(
                gameStateRef.current.stashSpots.map((sp) => ({ id: sp.id, label: sp.label, planted: sp.planted }))
              );
              setPhoneOpen(true);
            }}
            title="Смартфон Сифон [T]"
            className="px-2.5 py-1.5 rounded-md bg-white/8 hover:bg-white/15 border border-white/12 text-xs font-medium inline-flex items-center gap-1.5 shrink-0 cursor-pointer whitespace-nowrap"
          >
            <Smartphone className="w-3.5 h-3.5 text-emerald-400" />
            <span className="hidden lg:inline">Телефон</span>
            <span>[T]{stats.stashPacks > 0 ? ` (${stats.stashPacks})` : ''}</span>
          </button>

          <button
            onClick={() => setDockCollapsed((c) => !c)}
            title="Дела, мини-игры и выбор силы камня [H]"
            className={`px-2.5 py-1.5 rounded-md border text-xs font-medium inline-flex items-center gap-1 shrink-0 cursor-pointer whitespace-nowrap ${
              !dockCollapsed
                ? 'bg-[#2B251D] border-[#E5A93C]/60 text-[#F4EFE6]'
                : 'bg-white/6 border-white/10 text-[#D5CCBE] hover:bg-white/15'
            }`}
          >
            {dockCollapsed ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
            <span>Дела [H]</span>
          </button>
        </div>
      </div>
      </div>


      {/* Death / WASTED Screen */}
      {isDead && (
        <div className="fixed inset-0 z-50 bg-black/85 flex items-center justify-center p-6 text-center">
          <div className="max-w-md w-full rounded-xl border border-red-800/60 bg-[#181212] p-8 space-y-5">
            <Skull className="w-12 h-12 text-red-500 mx-auto" />
            <h1 className="font-display text-5xl font-bold text-red-500 tracking-wide">
              ПОТРАЧЕНО
            </h1>
            <p className="text-sm text-[#D5CCBE] leading-relaxed">
              Здоровье упало до нуля. Сельская скорая доставила вас в Больницу (ФАП «Сельпо-Мед»).
            </p>
            <button
              onClick={handleRespawn}
              className="w-full py-3 rounded-lg bg-[#E5A93C] hover:bg-[#D4972B] text-[#141210] font-semibold text-sm cursor-pointer"
            >
              Очнуться в Больнице (-40 ₽)
            </button>
          </div>
        </div>
      )}

      {/* Tabbed Inventory & Weapons Modal [I] */}
      {inventoryOpen && (
        <div className="fixed inset-0 z-50 bg-black/78 flex items-center justify-center p-4">
          <div className="w-full max-w-2xl rounded-xl border border-[#352F27] bg-[#191612] text-[#EBE6DC] overflow-hidden shadow-2xl">
            <div className="px-6 py-4 border-b border-[#2C2721] flex items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <Backpack className="w-5 h-5 text-[#E5A93C]" />
                <h2 className="font-display text-xl font-bold">Рюкзак и Снаряжение</h2>
              </div>
              <div className="flex items-center gap-3">
                <span className="text-xs font-mono tabular-nums text-[#E5A93C] font-bold">
                  {stats.rubles} ₽ · Банк {stats.bankRubles} ₽
                </span>
                <button onClick={() => setInventoryOpen(false)} className="p-1.5 rounded hover:bg-[#26211B] cursor-pointer">
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Clean Category Tabs & Quick Heal Bar */}
            <div className="px-6 pt-3 pb-2.5 border-b border-[#2C2721] flex flex-wrap items-center justify-between gap-2 bg-[#141210]">
              <div className="flex flex-wrap gap-2">
                {(
                  [
                    { id: 'weapons', label: 'Арсенал [1–5]' },
                    { id: 'supplies', label: 'Припасы и Улов' },
                    { id: 'assets', label: 'Трофеи и Имущество' },
                  ] as const
                ).map((tab) => (
                  <button
                    key={tab.id}
                    onClick={() => setInventoryTab(tab.id)}
                    className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold cursor-pointer transition-colors ${
                      inventoryTab === tab.id
                        ? 'bg-[#E5A93C] text-[#141210]'
                        : 'bg-[#221E18] hover:bg-[#2E2820] text-[#D5CCBE]'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
              <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
                <span className="font-mono tabular-nums text-[#C9C0B1] mr-1">
                  HP {stats.hp}/{stats.maxHp}
                </span>
                <button
                  disabled={stats.medkits <= 0}
                  onClick={handleUseMedkit}
                  className="px-2 py-1 rounded bg-emerald-800/85 hover:bg-emerald-700 disabled:opacity-35 disabled:cursor-not-allowed text-white font-semibold cursor-pointer"
                >
                  +60 ({stats.medkits})
                </button>
                <button
                  disabled={stats.mivina <= 0}
                  onClick={handleEatMivina}
                  className="px-2 py-1 rounded bg-red-900/85 hover:bg-red-800 disabled:opacity-35 disabled:cursor-not-allowed text-white font-semibold cursor-pointer"
                >
                  +35 ({stats.mivina})
                </button>
              </div>
            </div>

            <div className="p-6 space-y-5 max-h-[70vh] overflow-y-auto">
              {inventoryTab === 'weapons' && (
                <div className="space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2 p-3 rounded-lg bg-[#141210] border border-[#2C2721] text-xs">
                    <div className="space-y-0.5">
                      <div className="text-[#F4EFE6] font-semibold">
                        В руке: {WEAPON_CATALOG[stats.equippedWeapon].name}
                      </div>
                      <div className="text-[#9E9486] font-mono tabular-nums">
                        ПМ-9: {stats.makarovMag}/{MAX_MAKAROV_MAG} (запас {stats.makarovAmmo}) · ПП-90: {stats.smgMag}/
                        {MAX_SMG_MAG} (запас {stats.smgAmmo})
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      {stats.apRoundsUnlocked && (
                        <span className="px-2 py-1 rounded bg-amber-950/70 border border-amber-500/40 text-amber-300 text-[11px] font-semibold">
                          Бронебойные +25%
                        </span>
                      )}
                      {(stats.equippedWeapon === 'makarov' || stats.equippedWeapon === 'furry_smg') && (
                        <button
                          onClick={handleReload}
                          className="px-3 py-1.5 rounded-md bg-[#E5A93C] hover:bg-[#D4972B] text-[#141210] font-bold cursor-pointer inline-flex items-center gap-1"
                        >
                          <RefreshCw className="w-3.5 h-3.5" />
                          <span>Перезарядка [U]</span>
                        </button>
                      )}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {(['none', 'knuckles', 'dildo', 'makarov', 'furry_smg'] as WeaponId[]).map((wId, idx) => {
                      const info = WEAPON_CATALOG[wId];
                      const owned = stats.ownedWeapons.includes(wId);
                      const equipped = stats.equippedWeapon === wId;
                      const canAfford = owned || stats.rubles >= info.price;
                      return (
                        <div
                          key={wId}
                          className={`p-3.5 rounded-lg border bg-[#141210] flex flex-col justify-between gap-2 ${
                            equipped ? 'border-[#E5A93C]' : 'border-[#2C2721]'
                          }`}
                        >
                          <div>
                            <div className="flex items-center justify-between gap-2">
                              <span className="text-sm font-semibold text-[#F4EFE6]">
                                <span className="text-[#9E9486] font-mono text-xs mr-1.5">[{idx + 1}]</span>
                                {info.name}
                              </span>
                              <span className="text-xs font-mono text-[#E5A93C]">Урон {info.damage}</span>
                            </div>
                            <p className="text-xs text-[#9E9486] mt-1">{info.desc}</p>
                            {wId === 'makarov' && owned && (
                              <div className="mt-1.5 text-[11px] font-mono text-amber-300/90">
                                Обойма: {stats.makarovMag}/{MAX_MAKAROV_MAG} · В кармане: {stats.makarovAmmo}
                              </div>
                            )}
                            {wId === 'furry_smg' && owned && (
                              <div className="mt-1.5 text-[11px] font-mono text-pink-300/90">
                                Обойма: {stats.smgMag}/{MAX_SMG_MAG} · В кармане: {stats.smgAmmo}
                              </div>
                            )}
                          </div>
                          <button
                            disabled={!canAfford}
                            onClick={() => buyOrEquipWeapon(wId)}
                            className={`w-full py-2 rounded-md text-xs font-semibold transition-colors ${
                              equipped
                                ? 'bg-[#E5A93C] text-[#141210] cursor-default'
                                : owned
                                  ? 'bg-[#26211B] hover:bg-[#332C24] text-[#EBE6DC] cursor-pointer'
                                  : canAfford
                                    ? 'bg-[#2E3824] hover:bg-[#3A472D] text-[#E9F2DD] cursor-pointer'
                                    : 'bg-[#1D1A16] text-[#6B6358] opacity-50 cursor-not-allowed'
                            }`}
                          >
                            {equipped
                              ? `В руке [${idx + 1}]`
                              : owned
                                ? `Взять в руку [${idx + 1}]`
                                : wId === 'furry_smg'
                                  ? `Награда Лиса или купить (${info.price} ₽)`
                                  : `Купить (${info.price} ₽)`}
                          </button>
                        </div>
                      );
                    })}
                  </div>

                  <div className="p-3 rounded-lg bg-[#141210] border border-[#2C2721] text-xs text-[#C9C0B1] flex flex-wrap items-center justify-between gap-2">
                    <span>Нелегальные патроны, полные обоймы и бронебойки продаёт Крот в Подпольном гараже «БК» (24, -46).</span>
                  </div>
                </div>
              )}

              {inventoryTab === 'supplies' && (
                <div className="space-y-5">
                  <div className="flex items-center justify-between text-xs text-[#9E9486]">
                    <span>Здоровье: {stats.hp}/{stats.maxHp} · Удача: {stats.luck}</span>
                    <span>Кликни, чтобы применить или скрафтить</span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                    <div className="p-3 rounded-lg bg-[#141210] border border-[#2C2721] flex flex-col justify-between gap-2">
                      <div className="text-xs">
                        <div className="font-semibold text-[#F4EFE6]">Аптечка ({stats.medkits} шт.)</div>
                        <p className="text-[#9E9486] mt-0.5">Мгновенно лечит +60 HP.</p>
                      </div>
                      <button
                        disabled={stats.medkits <= 0}
                        onClick={handleUseMedkit}
                        className="w-full py-2 rounded bg-emerald-800 hover:bg-emerald-700 disabled:opacity-35 disabled:cursor-not-allowed text-white text-xs font-semibold cursor-pointer"
                      >
                        Использовать [B]
                      </button>
                    </div>

                    <div className="p-3 rounded-lg bg-[#141210] border border-[#2C2721] flex flex-col justify-between gap-2">
                      <div className="text-xs">
                        <div className="font-semibold text-[#F4EFE6]">Сигареты ({stats.cigarettes} шт.)</div>
                        <p className="text-[#9E9486] mt-0.5">+10 HP, +1 Удача и густой дым.</p>
                      </div>
                      <button
                        disabled={stats.cigarettes <= 0}
                        onClick={handleSmokeCigarette}
                        className="w-full py-2 rounded bg-[#2C251D] hover:bg-[#3B3126] disabled:opacity-35 disabled:cursor-not-allowed text-[#FDE68A] text-xs font-semibold cursor-pointer"
                      >
                        Закурить [V]
                      </button>
                    </div>

                    <div className="p-3 rounded-lg bg-[#141210] border border-[#2C2721] flex flex-col justify-between gap-2">
                      <div className="text-xs">
                        <div className="font-semibold text-[#F4EFE6]">Лапша «Мивина» ({stats.mivina} шт.)</div>
                        <p className="text-[#9E9486] mt-0.5">Сытный бульон (+35 HP).</p>
                      </div>
                      <button
                        disabled={stats.mivina <= 0}
                        onClick={handleEatMivina}
                        className="w-full py-2 rounded bg-[#7F1D1D] hover:bg-[#991B1B] disabled:opacity-35 disabled:cursor-not-allowed text-white text-xs font-semibold cursor-pointer"
                      >
                        Заварить и съесть
                      </button>
                    </div>

                    <div className="p-3 rounded-lg bg-[#141210] border border-[#2C2721] flex flex-col justify-between gap-2">
                      <div className="text-xs">
                        <div className="font-semibold text-[#F4EFE6]">Насвай ({stats.nasvai} порц.)</div>
                        <p className="text-[#9E9486] mt-0.5">
                          Табак ({stats.tobacco}) + Известь ({stats.lime}) → 2 порции.
                        </p>
                      </div>
                      <button
                        disabled={stats.tobacco < 1 || stats.lime < 1}
                        onClick={handleCraftNasvai}
                        className="w-full py-2 rounded bg-[#2E3824] hover:bg-[#3A472D] disabled:opacity-35 disabled:cursor-not-allowed text-[#E9F2DD] text-xs font-semibold cursor-pointer"
                      >
                        Изготовить насвай
                      </button>
                    </div>

                    <div className="p-3 rounded-lg bg-[#141210] border border-[#2C2721] flex flex-col justify-between gap-2">
                      <div className="text-xs">
                        <div className="font-semibold text-[#F4EFE6]">Снюс ({stats.snus} шайб)</div>
                        <p className="text-[#9E9486] mt-0.5">
                          Вкинуть под губу: +25 HP, +2 Удача и +24% скорости на 18с.
                        </p>
                      </div>
                      <button
                        disabled={stats.snus <= 0}
                        onClick={handleUseSnus}
                        className="w-full py-2 rounded bg-emerald-900 hover:bg-emerald-800 disabled:opacity-35 disabled:cursor-not-allowed text-emerald-100 text-xs font-semibold cursor-pointer"
                      >
                        Вкинуться снюсом [N]
                      </button>
                    </div>

                    <div className="p-3 rounded-lg bg-[#141210] border border-[#2C2721] flex flex-col justify-between gap-2">
                      <div className="text-xs">
                        <div className="font-semibold text-[#F4EFE6]">Ремкомплект ({stats.repairKits} шт.)</div>
                        <p className="text-[#9E9486] mt-0.5">Чинит авто до 100% HP.</p>
                      </div>
                      <button
                        disabled={stats.repairKits <= 0}
                        onClick={handleRepairActiveCar}
                        className="w-full py-2 rounded bg-[#242C1E] hover:bg-[#323E29] disabled:opacity-35 disabled:cursor-not-allowed text-[#E9F2DD] text-xs font-semibold cursor-pointer"
                      >
                        Починить авто [X]
                      </button>
                    </div>

                    <div className="p-3 rounded-lg bg-[#141210] border border-[#2C2721] flex flex-col justify-between gap-2">
                      <div className="text-xs">
                        <div className="font-semibold text-[#F4EFE6]">Газява ({stats.gazava}) · Хрумки ({stats.khrumki})</div>
                        <p className="text-[#9E9486] mt-0.5">Напиток (+18 HP) и хрустящий снэк (+25 HP).</p>
                      </div>
                      <div className="grid grid-cols-2 gap-1.5">
                        <button
                          disabled={stats.gazava <= 0}
                          onClick={handleDrinkGazava}
                          className="py-2 rounded bg-cyan-900 hover:bg-cyan-800 disabled:opacity-35 disabled:cursor-not-allowed text-white text-xs font-semibold cursor-pointer"
                        >
                          Газява
                        </button>
                        <button
                          disabled={stats.khrumki <= 0}
                          onClick={handleEatKhrumki}
                          className="py-2 rounded bg-amber-800 hover:bg-amber-700 disabled:opacity-35 disabled:cursor-not-allowed text-white text-xs font-semibold cursor-pointer"
                        >
                          Хрумки
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* Caught Fish Saddle / Catch Inventory */}
                  <div className="p-4 rounded-lg bg-[#10181D] border border-sky-900/60 space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="inline-flex items-center gap-2 text-xs font-semibold text-sky-300">
                        <Fish className="w-4 h-4" />
                        <span>Садок рыбака (Всего поймано: {stats.totalFishCaught})</span>
                      </div>
                      {Object.values(stats.fishInventory).some((v) => v > 0) && (
                        <button
                          onClick={() => {
                            let earned = 0;
                            FISH_CATALOG.forEach((f) => {
                              earned += (stats.fishInventory[f.key] || 0) * f.sellPrice;
                            });
                            if (earned <= 0) return;
                            audio.playCash();
                            setStats((s) => ({
                              ...s,
                              rubles: s.rubles + earned,
                              fishInventory: { crucian: 0, carp: 0, perch: 0, pike: 0 },
                            }));
                            setStatusToast(`Продал весь улов скупщику (+${earned} ₽)!`);
                          }}
                          className="px-3 py-1 rounded bg-[#E5A93C] hover:bg-[#D4972B] text-[#141210] text-xs font-bold cursor-pointer"
                        >
                          Продать весь улов
                        </button>
                      )}
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
                      {FISH_CATALOG.map((fish) => {
                        const qty = stats.fishInventory[fish.key] || 0;
                        return (
                          <div
                            key={fish.key}
                            className="p-2.5 rounded-lg bg-[#0C1216] border border-sky-900/40 flex items-center justify-between gap-2"
                          >
                            <div>
                              <div className="font-semibold text-[#F4EFE6]">
                                {fish.name} ({qty} шт.)
                              </div>
                              <div className="text-[11px] text-[#94A3B8]">
                                {fish.weight} · {fish.rarity} · +{fish.healHp} HP / {fish.sellPrice} ₽
                              </div>
                            </div>
                            <div className="flex items-center gap-1 shrink-0">
                              <button
                                disabled={qty <= 0}
                                onClick={() => {
                                  if (qty <= 0) return;
                                  audio.playHeal();
                                  setStats((s) => ({
                                    ...s,
                                    hp: Math.min(s.maxHp, s.hp + fish.healHp),
                                    fishInventory: {
                                      ...s.fishInventory,
                                      [fish.key]: Math.max(0, (s.fishInventory[fish.key] || 0) - 1),
                                    },
                                  }));
                                  setStatusToast(`Поджарил ${fish.name} и поел (+${fish.healHp} HP)!`);
                                }}
                                className="px-2 py-1 rounded bg-emerald-800/90 hover:bg-emerald-700 disabled:opacity-35 text-white font-semibold cursor-pointer"
                              >
                                +{fish.healHp}HP
                              </button>
                              <button
                                disabled={qty <= 0}
                                onClick={() => {
                                  if (qty <= 0) return;
                                  audio.playCash();
                                  setStats((s) => ({
                                    ...s,
                                    rubles: s.rubles + fish.sellPrice,
                                    fishInventory: {
                                      ...s.fishInventory,
                                      [fish.key]: Math.max(0, (s.fishInventory[fish.key] || 0) - 1),
                                    },
                                  }));
                                  setStatusToast(`Продал ${fish.name} (+${fish.sellPrice} ₽)!`);
                                }}
                                className="px-2 py-1 rounded bg-amber-700/90 hover:bg-amber-600 disabled:opacity-35 text-white font-semibold cursor-pointer"
                              >
                                {fish.sellPrice}₽
                              </button>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* Hemp & Hashish Pressing */}
                  <div className="p-3.5 rounded-lg bg-[#121912] border border-emerald-900/50 flex flex-wrap items-center justify-between gap-3">
                    <div className="text-xs space-y-0.5">
                      <div className="font-semibold text-emerald-300">Конопля и Гашиш (Огород → Депо Армена)</div>
                      <div className="text-[#9E9486]">
                        Семена: {stats.hempSeeds} · Сырьё: {stats.hempBuds} · Гашиш: {stats.hashish} (сбыт 350 ₽/шт)
                      </div>
                    </div>
                    <button
                      onClick={handlePressHashish}
                      className="px-3.5 py-2 rounded-md bg-emerald-800 hover:bg-emerald-700 text-white text-xs font-semibold cursor-pointer"
                    >
                      Спрессовать гашиш (2 сырья → 1)
                    </button>
                  </div>

                  {/* Recyclables / Dump Scavenger Stock */}
                  <div className="p-3.5 rounded-lg bg-[#191612] border border-amber-800/45 flex flex-wrap items-center justify-between gap-3">
                    <div className="text-xs space-y-0.5">
                      <div className="font-semibold text-amber-300">Вторсырьё и хлам (Свалка Палыча -18, 45)</div>
                      <div className="text-[#9E9486]">
                        Бутылки: {stats.bottles || 0} (12 ₽) · Бумага: {stats.wastePaper || 0} (18 ₽) · Металлолом: {stats.scrapMetal || 0} (28 ₽)
                      </div>
                    </div>
                    <span className="text-xs font-mono font-bold text-[#E5A93C]">
                      ~{(stats.bottles || 0) * 12 + (stats.wastePaper || 0) * 18 + (stats.scrapMetal || 0) * 28} ₽
                    </span>
                  </div>
                </div>
              )}

              {inventoryTab === 'assets' && (
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 text-xs">
                  <div className="p-3 rounded-lg bg-[#141210] border border-[#2C2721]">
                    <div className="text-[#9E9486]">Камень на Оби</div>
                    <div className="font-semibold mt-0.5">{stats.hasStone ? stats.stoneVariant : 'Потерян / у Барсика'}</div>
                  </div>
                  <div className="p-3 rounded-lg bg-[#141210] border border-[#2C2721]">
                    <div className="text-[#9E9486]">Колёса трактора</div>
                    <div className="font-semibold mt-0.5">
                      {stats.tractorWheelsInstalled ? 'Установлены' : `${stats.tractorWheelsFound}/4 найдено`}
                    </div>
                  </div>
                  <div className="p-3 rounded-lg bg-[#141210] border border-[#2C2721]">
                    <div className="text-[#9E9486]">Колёса прицепа</div>
                    <div className="font-semibold mt-0.5">
                      {stats.trailerWheelsInstalled ? 'Установлены' : `${stats.trailerWheelsFound || 0}/4 найдено`}
                    </div>
                  </div>
                  <div className="p-3 rounded-lg bg-[#141210] border border-[#2C2721]">
                    <div className="text-[#9E9486]">Колесо «Аиста»</div>
                    <div className="font-semibold mt-0.5">
                      {stats.bikeFixed ? 'Велосипед починен' : stats.bikeWheelFound ? 'В рюкзаке (1/1)' : 'Не найдено'}
                    </div>
                  </div>
                  <div className="p-3 rounded-lg bg-[#141210] border border-[#2C2721]">
                    <div className="text-[#9E9486]">Гречка / Майонез</div>
                    <div className="font-semibold mt-0.5">{stats.grechka} п. / {stats.mayo} шт.</div>
                  </div>
                  <div className="p-3 rounded-lg bg-[#141210] border border-[#2C2721]">
                    <div className="text-[#9E9486]">Хюндай Солярис (США)</div>
                    <div className="font-semibold mt-0.5">{stats.ownsSolaris ? 'Твой (за гаражами)' : 'На аукционе у Данила'}</div>
                  </div>
                  <div className="p-3 rounded-lg bg-[#141210] border border-[#2C2721]">
                    <div className="text-[#9E9486]">BMW M5 E60 (Золотая)</div>
                    <div className="font-semibold mt-0.5">{stats.ownsBmw ? 'Твоя (V10 зверь)' : 'У сцены Ноггано (96, 22)'}</div>
                  </div>
                  <div className="p-3 rounded-lg bg-[#141210] border border-[#2C2721]">
                    <div className="text-[#9E9486]">Лис из Леониды</div>
                    <div className="font-semibold mt-0.5">{stats.foxQuestState === 'SAVED' ? 'Спасён (в укрытии)' : 'В сосновом лесу (-94, -28)'}</div>
                  </div>
                  <div className="p-3 rounded-lg bg-[#141210] border border-[#2C2721]">
                    <div className="text-[#9E9486]">Поймано рыбы</div>
                    <div className="font-semibold mt-0.5">{stats.totalFishCaught} хвостов</div>
                  </div>
                  <div className="p-3 rounded-lg bg-[#141210] border border-[#2C2721]">
                    <div className="text-[#9E9486]">Смен на мойке Банши</div>
                    <div className="font-semibold mt-0.5">
                      {stats.carsWashed} {stats.freeWashCredit ? '(+1 беспл. мойка)' : ''}
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Officer Grisha Interaction Modal */}
      {grishaModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/75 flex items-center justify-center p-4">
          <div className="w-full max-w-lg rounded-xl border border-[#352F27] bg-[#191612] text-[#EBE6DC] overflow-hidden">
            <div className="px-6 py-4 border-b border-[#2C2721] flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Shield className="w-5 h-5 text-blue-400" />
                <h2 className="font-display text-xl font-bold">Участковый Дядя Гриша (Гена)</h2>
              </div>
              <button onClick={() => setGrishaModalOpen(false)} className="p-1.5 rounded hover:bg-[#26211B] cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-6 space-y-4">
              <p className="text-sm text-[#DED6C8] p-4 rounded-lg bg-[#141210] border border-[#2C2721] leading-relaxed">
                {grishaReply}
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <button
                  onClick={() => handleGrishaAction('FOX_INFO')}
                  className="px-3.5 py-2.5 rounded-lg bg-[#24201A] hover:bg-[#302A22] text-xs font-medium text-left cursor-pointer"
                >
                  Спросить про Лиса в фурсьюте
                </button>
                <button
                  onClick={() => handleGrishaAction('WHEELS_INFO')}
                  className="px-3.5 py-2.5 rounded-lg bg-[#24201A] hover:bg-[#302A22] text-xs font-medium text-left cursor-pointer"
                >
                  Где колёса от трактора?
                </button>
                <button
                  onClick={() => handleGrishaAction('BRIBE')}
                  className="px-3.5 py-2.5 rounded-lg bg-[#2E3824] hover:bg-[#3A472D] text-xs font-semibold text-left cursor-pointer"
                >
                  Дать взятку гречкой (снять розыск)
                </button>
                <button
                  onClick={() => handleGrishaAction('NASVAI_SELL')}
                  className="px-3.5 py-2.5 rounded-lg bg-[#1E3A2F] hover:bg-[#264A3B] border border-emerald-700/50 text-emerald-200 text-xs font-semibold text-left cursor-pointer"
                >
                  Продать насвай ({stats.nasvai} шт.) → +140 ₽
                </button>
                <button
                  onClick={() => handleGrishaAction('DISTRACT')}
                  className="px-3.5 py-2.5 rounded-lg bg-[#E5A93C] hover:bg-[#D4972B] text-[#141210] text-xs font-semibold text-left cursor-pointer"
                >
                  Отвлечь на 10с («Майонез везут!»)
                </button>
                <button
                  onClick={() => handleGrishaAction('SURRENDER')}
                  className="px-3.5 py-2.5 rounded-lg border border-[#352F27] bg-[#141210] hover:bg-[#1E1A15] text-xs text-[#BEB5A6] cursor-pointer text-left"
                >
                  Оплатить штраф (30 ₽)
                </button>
                <button
                  onClick={() => handleGrishaAction('INSULT')}
                  className="sm:col-span-2 px-3.5 py-2.5 rounded-lg bg-red-950/80 hover:bg-red-900 border border-red-700/60 text-red-200 text-xs font-bold cursor-pointer text-center"
                >
                  «Да иди ты нахуй мусор ебаный»
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Angry Saleswoman (Тётя Люба) Modal inside Selpo Interior */}
      {sellerModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/75 flex items-center justify-center p-4">
          <div className="w-full max-w-lg rounded-xl border border-[#352F27] bg-[#191612] text-[#EBE6DC] overflow-hidden">
            <div className="px-6 py-4 border-b border-[#2C2721] flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Store className="w-5 h-5 text-[#E5A93C]" />
                <h2 className="font-display text-xl font-bold">Прилавок Сельпо · Тётя Люба</h2>
              </div>
              <button onClick={() => setSellerModalOpen(false)} className="p-1.5 rounded hover:bg-[#26211B] cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-6 space-y-4">
              <div className="p-3.5 rounded-lg bg-[#141210] border border-[#2C2721] space-y-2">
                <p className="text-sm text-[#DED6C8]">
                  «Ноги вытирай! У меня тут полы только помыты, швабра под рукой!»
                </p>
                <div className="flex items-center justify-between text-xs">
                  <span className="text-red-400">Раздражение продавщицы: {sellerAnger}%</span>
                  <span className="font-mono text-emerald-400">HP Тёти Любы: {sellerHpUI}/120</span>
                </div>
                <div className="w-full h-2 rounded-full bg-[#24201A] overflow-hidden">
                  <div
                    className="h-full bg-red-500 transition-all"
                    style={{ width: `${Math.round((sellerHpUI / 120) * 100)}%` }}
                  />
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
                <button
                  onClick={handleRobSeller}
                  className="sm:col-span-2 px-3.5 py-2.5 rounded-lg bg-[#E5A93C] hover:bg-[#D4972B] text-[#141210] font-bold text-center cursor-pointer"
                >
                  {stats.equippedWeapon === 'makarov'
                    ? 'ОГРАБИТЬ КАССУ (угрожать ПМ Макаров) → +280 ₽, +2 Майонез, +3 Гречка'
                    : 'ОГРАБИТЬ КАССУ (возьми ПМ Макаров в руку [I])'}
                </button>
                <button
                  onClick={() => {
                    if (stats.rubles < 35) return setStatusToast('Нужно 35 ₽ на пачку сигарет.');
                    audio.playCash();
                    setStats((s) => ({ ...s, rubles: s.rubles - 35, cigarettes: s.cigarettes + 5 }));
                    setStatusToast('Купил 5 сигарет у Тёти Любы (-35 ₽).');
                  }}
                  className="px-3.5 py-2.5 rounded-lg bg-[#24201A] hover:bg-[#302A22] font-medium text-left cursor-pointer"
                >
                  Купить сигареты (5 шт.) — 35 ₽
                </button>
                <button
                  onClick={() => {
                    if (stats.rubles < 45) return setStatusToast('Нужно 45 ₽ на гречку.');
                    audio.playCash();
                    setStats((s) => ({ ...s, rubles: s.rubles - 45, grechka: s.grechka + 1 }));
                    setStatusToast('Купил просроченную гречку (-45 ₽).');
                  }}
                  className="px-3.5 py-2.5 rounded-lg bg-[#24201A] hover:bg-[#302A22] font-medium text-left cursor-pointer"
                >
                  Купить пачку гречки — 45 ₽
                </button>
                <button
                  onClick={() => {
                    if (stats.rubles < 140) return setStatusToast('Нужно 140 ₽ на майонез.');
                    audio.playCash();
                    setStats((s) => ({ ...s, rubles: s.rubles - 140, mayo: s.mayo + 1 }));
                    setStatusToast('Купил заветный майонез (-140 ₽)!');
                  }}
                  className="px-3.5 py-2.5 rounded-lg bg-[#24201A] hover:bg-[#302A22] font-medium text-left cursor-pointer"
                >
                  Купить майонез — 140 ₽
                </button>
                <button
                  onClick={() => {
                    if (stats.rubles < 55) return setStatusToast('Нужно 55 ₽ на шайбу снюса.');
                    audio.playCash();
                    setStats((s) => ({ ...s, rubles: s.rubles - 55, snus: s.snus + 1 }));
                    setStatusToast('Купил шайбу снюса у Тёти Любы из-под прилавка (-55 ₽)! Жми [N], чтобы вкинуться!');
                  }}
                  className="px-3.5 py-2.5 rounded-lg bg-emerald-950/75 hover:bg-emerald-900 border border-emerald-700/45 text-emerald-100 font-semibold text-left cursor-pointer"
                >
                  Купить снюс (1 шайба) — 55 ₽
                </button>
                <button
                  onClick={() => {
                    const nextAnger = Math.min(100, sellerAnger + 50);
                    setSellerAnger(nextAnger);
                    if (nextAnger >= 100) {
                      gameStateRef.current.sellerAngryTimer = 18;
                      setSellerModalOpen(false);
                      audio.playMopHit();
                      setStatusToast('Тётя Люба взбесилась и гонится за тобой со шваброй! БЕГИ!');
                    } else {
                      setStatusToast('Тётя Люба схватилась за черенок швабры: «ЩАС ОГРЕЮ!»');
                    }
                  }}
                  className="px-3.5 py-2.5 rounded-lg bg-red-950/70 hover:bg-red-900/80 border border-red-700/50 text-red-200 font-semibold text-left cursor-pointer"
                >
                  Нахамить: «У вас гречка с 2012-го!»
                </button>
                <button
                  onClick={() => {
                    setSellerAnger(100);
                    gameStateRef.current.sellerAngryTimer = 20;
                    setSellerModalOpen(false);
                    audio.playMopHit();
                    setStats((s) => ({ ...s, mayo: s.mayo + 1 }));
                    setStatusToast('СХВАТИЛ МАЙОНЕЗ БЕЗ ОПЛАТЫ! Тётя Люба летит за тобой со шваброй!');
                  }}
                  className="sm:col-span-2 px-3.5 py-2.5 rounded-lg bg-red-800 hover:bg-red-700 text-white font-semibold text-center cursor-pointer"
                >
                  Схватить майонез с витрины и убежать!
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Junkyard Garage & Homeless Residents Modal */}
      {bomzhModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/75 flex items-center justify-center p-4">
          <div className="w-full max-w-lg rounded-xl border border-[#42382D] bg-[#181512] text-[#EBE6DC] overflow-hidden">
            <div className="px-6 py-4 border-b border-[#2D261E] flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Flame className="w-5 h-5 text-orange-400" />
                <h2 className="font-display text-xl font-bold">Гараж с хламом · Михалыч, Сифон и Борода</h2>
              </div>
              <button onClick={() => setBomzhModalOpen(false)} className="p-1.5 rounded hover:bg-[#262019] cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-6 space-y-4">
              <p className="text-sm text-[#D6CEC2] p-3.5 rounded-lg bg-[#12100D] border border-[#2D261E] leading-relaxed">
                {bomzhReply}
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
                <button
                  onClick={() => {
                    const g = gameStateRef.current;
                    if (g.bomzhLooted) {
                      setBomzhReply('Сифон: «Мы уже всё ценное из кучи хлама вытащили, браток!»');
                      return;
                    }
                    g.bomzhLooted = true;
                    audio.playCash();
                    setStats((s) => ({
                      ...s,
                      cigarettes: s.cigarettes + 3,
                      lime: s.lime + 2,
                      tobacco: s.tobacco + 1,
                    }));
                    setBomzhReply('Борода: «Поройся в старой стиралке, там мы припрятали пачку сигарет, табак и известь!»');
                    setStatusToast('Нашёл в гараже с хламом: +3 сигареты, +2 извести и +1 табак!');
                  }}
                  className="sm:col-span-2 px-4 py-2.5 rounded-lg bg-amber-900/50 hover:bg-amber-800/60 border border-amber-700/50 text-amber-100 font-semibold cursor-pointer text-left"
                >
                  Порыться в хламе с разрешения ребят (+Сигареты, Табак, Известь)
                </button>
                <button
                  onClick={() => {
                    if (stats.rubles < 20) return setStatusToast('Нужно 20 ₽ на махорку.');
                    audio.playCash();
                    setStats((s) => ({ ...s, rubles: s.rubles - 20, tobacco: s.tobacco + 1 }));
                    setBomzhReply('Михалыч: «Держи отборный самосад-махорку! Насвай выйдет ядрёный!»');
                  }}
                  className="px-3.5 py-2.5 rounded-lg bg-[#24201A] hover:bg-[#302A22] font-medium text-left cursor-pointer"
                >
                  Купить махорку / табак — 20 ₽
                </button>
                <button
                  onClick={() => {
                    if (stats.rubles < 15) return setStatusToast('Нужно 15 ₽ на известь.');
                    audio.playCash();
                    setStats((s) => ({ ...s, rubles: s.rubles - 15, lime: s.lime + 1 }));
                    setBomzhReply('Сифон: «Береги пальцы, известь свежая, прямо с того гаража!»');
                  }}
                  className="px-3.5 py-2.5 rounded-lg bg-[#24201A] hover:bg-[#302A22] font-medium text-left cursor-pointer"
                >
                  Купить известь / золу — 15 ₽
                </button>
                <button
                  onClick={() => {
                    setBomzhReply(
                      'Борода: «Слышал про Ладу у деда Макара? Замок там на 3 штифта, отверткой берётся. А наркоманы твои закладки ищут, да смотри — участковый Гриша их дубинкой гоняет!»'
                    );
                  }}
                  className="sm:col-span-2 px-3.5 py-2.5 rounded-lg bg-[#2E3824] hover:bg-[#3A472D] text-[#E9F2DD] font-semibold text-left cursor-pointer"
                >
                  Погреться у бочки и спросить новости деревни
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Periodic Bogdan Bus #404 Modal */}
      {busModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/75 flex items-center justify-center p-4">
          <div className="w-full max-w-lg rounded-xl border border-[#5B4B24] bg-[#191612] text-[#EBE6DC] overflow-hidden">
            <div className="px-6 py-4 border-b border-[#2C2721] flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Bus className="w-5 h-5 text-[#FACC15]" />
                <h2 className="font-display text-xl font-bold">Автобус «Богдан» #404 · Сельпо — Трасса</h2>
              </div>
              <button onClick={() => setBusModalOpen(false)} className="p-1.5 rounded hover:bg-[#26211B] cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-6 space-y-4">
              <p className="text-sm text-[#DED6C8] p-3.5 rounded-lg bg-[#141210] border border-[#2C2721]">
                Водитель открыл шипящие двери: «Заходим, оплачиваем проезд! Пассажиры в салоне просроченную гречку по 115 ₽ берут!»
              </p>
              <button
                onClick={() => {
                  if (stats.grechka <= 0) {
                    setStatusToast('У тебя нет гречки на продажу!');
                    return;
                  }
                  const batch = Math.min(2, stats.grechka);
                  const earned = batch * 115;
                  audio.playCash();
                  setStats((s) => ({
                    ...s,
                    grechka: s.grechka - batch,
                    grechkaSold: s.grechkaSold + batch,
                    rubles: s.rubles + earned,
                    reputation: s.reputation + batch * 12,
                  }));
                  setStatusToast(`Продал ${batch} пач. гречки пассажирам «Богдана» за ${earned} ₽!`);
                }}
                className="w-full py-2.5 px-4 rounded-lg bg-[#E5A93C] hover:bg-[#D4972B] text-[#141210] font-bold text-xs cursor-pointer"
              >
                Продать гречку пассажирам (до 2 пач. по 115 ₽) · В наличии: {stats.grechka}
              </button>
              <div className="space-y-2">
                <div className="text-xs text-[#9E9486]">Доехать на автобусе по маршруту (билет 20 ₽):</div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                  {[
                    { label: 'Больница (Запад)', x: -69.2, z: 10 },
                    { label: 'Выезд на трассу М-4', x: -7, z: 61 },
                    { label: 'Автосалон Данила Басаева', x: 71, z: -45 },
                    { label: 'Вагонное депо Армена', x: 2, z: -47 },
                  ].map((dest) => (
                    <button
                      key={dest.label}
                      onClick={() => {
                        if (stats.rubles < 20) return setStatusToast('Проезд стоит 20 ₽!');
                        audio.playBusHorn();
                        gameStateRef.current.playerPos.set(dest.x, 0, dest.z);
                        setStats((s) => ({ ...s, rubles: s.rubles - 20, transport: 'Пешком' }));
                        setBusModalOpen(false);
                        setStatusToast(`Автобус «Богдан» доставил тебя: ${dest.label} (-20 ₽).`);
                      }}
                      className="px-3 py-2.5 rounded-lg bg-[#24201A] hover:bg-[#302A22] font-medium text-left cursor-pointer"
                    >
                      {dest.label} (20 ₽)
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Lockpicking Modal (Lada Granta / Left & Right Garages / SIZO Cell) */}
      {lockpickOpen && (
        <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4">
          <div className="w-full max-w-md rounded-xl border border-[#475569] bg-[#14181E] text-[#EBE6DC] overflow-hidden">
            <div className="px-6 py-4 border-b border-[#252C36] flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Lock className="w-5 h-5 text-[#E5A93C]" />
                <h2 className="font-display text-xl font-bold">
                  {lockTargetType === 'garageL'
                    ? 'Взлом Левого гаража'
                    : lockTargetType === 'garageR'
                      ? 'Взлом Правого гаража'
                      : lockTargetType === 'sizo'
                        ? 'Взлом замка камеры СИЗО'
                        : 'Взлом замка Лады Гранты'}
                </h2>
              </div>
              <button onClick={() => setLockpickOpen(false)} className="p-1.5 rounded hover:bg-[#202730] cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-6 space-y-5">
              <p className="text-xs text-[#CBD5E1] p-3 rounded-lg bg-[#0E1217] border border-[#252C36]">
                {lockHint}
              </p>
              <div className="grid grid-cols-3 gap-3">
                {lockPins.map((val, idx) => (
                  <div
                    key={idx}
                    className="p-3 rounded-lg bg-[#0E1217] border border-[#252C36] flex flex-col items-center gap-2"
                  >
                    <span className="text-[11px] text-[#94A3B8]">Штифт #{idx + 1}</span>
                    <button
                      onClick={() => {
                        audio.playLockpick();
                        setLockPins((prev) => prev.map((p, i) => (i === idx ? (p >= 5 ? 1 : p + 1) : p)));
                      }}
                      className="w-full py-1 rounded bg-[#1E293B] hover:bg-[#334155] text-xs font-bold cursor-pointer"
                    >
                      +
                    </button>
                    <span className="font-mono text-2xl font-bold text-[#E5A93C]">{val}</span>
                    <button
                      onClick={() => {
                        audio.playLockpick();
                        setLockPins((prev) => prev.map((p, i) => (i === idx ? (p <= 1 ? 5 : p - 1) : p)));
                      }}
                      className="w-full py-1 rounded bg-[#1E293B] hover:bg-[#334155] text-xs font-bold cursor-pointer"
                    >
                      -
                    </button>
                  </div>
                ))}
              </div>
              <div className="space-y-2.5 text-xs">
                <button
                  onClick={() => {
                    const matched = lockPins.every((v, idx) => v === lockTarget[idx]);
                    if (matched) {
                      setLockpickOpen(false);
                      if (lockTargetType === 'garageL') {
                        audio.playLockpick();
                        gameStateRef.current.garageLDoorOpen = true;
                        setStats((s) => ({ ...s, garageLUnlocked: true }));
                        setStatusToast('Щёлк! Навесной замок Левого гаража открыт — заходи за ящиком!');
                      } else if (lockTargetType === 'garageR') {
                        audio.playLockpick();
                        gameStateRef.current.garageRDoorOpen = true;
                        setStats((s) => ({ ...s, garageRUnlocked: true }));
                        setStatusToast('Щёлк! Навесной замок Правого гаража открыт — внутри тайник!');
                      } else if (lockTargetType === 'sizo') {
                        audio.playLockpick();
                        gameStateRef.current.sizoDoorOpen = true;
                        gameStateRef.current.inSizo = false;
                        gameStateRef.current.sizoServeTimer = 0;
                        setStatusToast('Щёлк! Решётка СИЗО тихо отперта — беги из участка!');
                      } else {
                        audio.playEngineStart();
                        setStats((s) => ({
                          ...s,
                          ladaUnlocked: true,
                          transport: 'Лада Гранта (без зеркал)',
                        }));
                        setStatusToast('Щёлк! Тихо взломал Ладу Гранту без единого шума — поехали!');
                      }
                    } else {
                      audio.playLockpick();
                      const feedback = lockPins.map((v, idx) =>
                        v === lockTarget[idx]
                          ? `#${idx + 1}: ✓`
                          : v < lockTarget[idx]
                            ? `#${idx + 1}: выше ↑`
                            : `#${idx + 1}: ниже ↓`
                      );
                      setLockHint(`Отмычка упёрлась: ${feedback.join(' · ')}`);
                    }
                  }}
                  className="w-full py-3 rounded-lg bg-[#E5A93C] hover:bg-[#D4972B] text-[#141210] font-bold cursor-pointer"
                >
                  Проверить штифты отмычкой
                </button>
                <button
                  onClick={() => {
                    audio.playStoneHit();
                    setLockpickOpen(false);
                    if (lockTargetType === 'garageL') {
                      gameStateRef.current.garageLDoorOpen = true;
                      setStats((s) => ({
                        ...s,
                        garageLUnlocked: true,
                        wantedStars: s.grishaDefeated ? 0 : (Math.min(4, Math.max(s.wantedStars, 1)) as 0 | 1 | 2 | 3 | 4),
                      }));
                      setStatusToast('Сорвал навесной замок Левого гаража монтировкой (+1 звезда розыска)!');
                    } else if (lockTargetType === 'garageR') {
                      gameStateRef.current.garageRDoorOpen = true;
                      setStats((s) => ({
                        ...s,
                        garageRUnlocked: true,
                        wantedStars: s.grishaDefeated ? 0 : (Math.min(4, Math.max(s.wantedStars, 1)) as 0 | 1 | 2 | 3 | 4),
                      }));
                      setStatusToast('Сорвал навесной замок Правого гаража монтировкой (+1 звезда розыска)!');
                    } else if (lockTargetType === 'sizo') {
                      gameStateRef.current.sizoDoorOpen = true;
                      gameStateRef.current.inSizo = false;
                      gameStateRef.current.sizoServeTimer = 0;
                      setStats((s) => ({
                        ...s,
                        wantedStars: s.grishaDefeated ? 0 : (Math.min(4, Math.max(s.wantedStars, 1)) as 0 | 1 | 2 | 3 | 4),
                      }));
                      setStatusToast('Выбил замок камеры СИЗО с ноги! (+1 звезда розыска — уноси ноги!)');
                    } else {
                      audio.playEngineStart();
                      setStats((s) => ({
                        ...s,
                        ladaUnlocked: true,
                        transport: 'Лада Гранта (без зеркал)',
                        wantedStars: s.grishaDefeated ? 0 : (Math.min(4, Math.max(s.wantedStars, 2)) as 0 | 1 | 2 | 3 | 4),
                      }));
                      setStatusToast('Разбил стекло кирпичом и замкнул провода! Лада заведена (+2 звезды розыска)!');
                    }
                  }}
                  className="w-full py-2.5 rounded-lg bg-red-950/70 hover:bg-red-900/80 border border-red-800/60 text-red-200 font-semibold cursor-pointer"
                >
                  {lockTargetType === 'lada'
                    ? 'Разбить стекло и замкнуть провода (быстро, +2★)'
                    : lockTargetType === 'sizo'
                      ? 'Выбить решётку силой (+1★)'
                      : 'Сорвать навесной замок монтировкой (громко, +1★)'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Selpo Porch Live Queue Modal */}
      {queueBarOpen && (
        <div className="fixed inset-0 z-50 bg-black/75 flex items-center justify-center p-4">
          <div className="w-full max-w-md rounded-xl border border-[#352F27] bg-[#191612] text-[#EBE6DC] overflow-hidden">
            <div className="px-6 py-4 border-b border-[#2C2721] flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Store className="w-5 h-5 text-[#E5A93C]" />
                <h2 className="font-display text-xl font-bold">Крыльцо Сельпо · Живая очередь</h2>
              </div>
              <button onClick={() => setQueueBarOpen(false)} className="p-1.5 rounded hover:bg-[#26211B] cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-6 space-y-4">
              <div className="p-3.5 rounded-lg bg-[#141210] border border-[#2C2721] space-y-1.5 text-xs">
                <div className="font-semibold text-[#F4EFE6]">
                  {queueScatteredUI
                    ? 'Очередь разбежалась от Камня на Оби — окошко выдачи свободно!'
                    : `Твоё место в очереди: #${queuePosUI + 1} из 5`}
                </div>
                <p className="text-[#9E9486]">
                  {queueScatteredUI || queuePosUI === 0
                    ? 'Можно сразу забрать просроченную гречку по закупке или зайти к Тёте Любе!'
                    : 'Протолкни очередь вперёд, кинь Камень на Оби (пункт 2) или запусти мини-игру.'}
                </p>
              </div>

              <div className="space-y-2.5 text-xs">
                {!queueScatteredUI && queuePosUI > 0 && (
                  <button
                    onClick={() => {
                      const g = gameStateRef.current;
                      g.queuePlayerSlot = Math.max(0, g.queuePlayerSlot - 1);
                      setQueuePosUI(g.queuePlayerSlot);
                      audio.playSquelch();
                      setStatusToast(
                        g.queuePlayerSlot === 0
                          ? 'Ты прорвался на 1-е место у крыльца Сельпо!'
                          : `Продвинулся в очереди: место #${g.queuePlayerSlot + 1}.`
                      );
                    }}
                    className="w-full py-2.5 rounded-lg bg-[#24201A] hover:bg-[#302A22] font-semibold cursor-pointer"
                  >
                    Протолкнуть очередь вперёд («Я только спросить!»)
                  </button>
                )}

                {(queueScatteredUI || queuePosUI === 0) && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    <button
                      onClick={() => {
                        if (stats.rubles < 35) return setStatusToast('Нужно 35 ₽ на гречку в окошке.');
                        audio.playCash();
                        setStats((s) => ({ ...s, rubles: s.rubles - 35, grechka: s.grechka + 1 }));
                        setStatusToast('Взял пачку гречки в окошке Сельпо по дешёвке (-35 ₽)!');
                      }}
                      className="px-3 py-2.5 rounded-lg bg-[#E5A93C] hover:bg-[#D4972B] text-[#141210] font-bold cursor-pointer"
                    >
                      Взять гречку — 35 ₽
                    </button>
                    <button
                      onClick={() => {
                        if (stats.rubles < 120) return setStatusToast('Нужно 120 ₽ на майонез.');
                        audio.playCash();
                        setStats((s) => ({ ...s, rubles: s.rubles - 120, mayo: s.mayo + 1 }));
                        setStatusToast('Купил майонез без очереди (-120 ₽)!');
                      }}
                      className="px-3 py-2.5 rounded-lg bg-emerald-800 hover:bg-emerald-700 text-white font-semibold cursor-pointer"
                    >
                      Майонез (скидка) — 120 ₽
                    </button>
                  </div>
                )}

                <button
                  onClick={() => {
                    setQueueBarOpen(false);
                    setActiveMiniGame('QUEUE');
                  }}
                  className="w-full py-2.5 rounded-lg bg-[#2E3824] hover:bg-[#3A472D] text-[#E9F2DD] font-semibold cursor-pointer"
                >
                  Открыть мини-игру «Очередь в Сельпо»
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Mobile Phone («Сифон 11 · OS») [T] */}
      {phoneOpen && (
        <div className="fixed inset-0 z-50 bg-black/78 flex items-center justify-center p-4">
          <div className="w-full max-w-md rounded-2xl border-2 border-[#334155] bg-[#0B1117] text-[#E2E8F0] overflow-hidden shadow-2xl">
            <div className="px-5 py-3 bg-[#111827] border-b border-[#1E293B] flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Smartphone className="w-4 h-4 text-emerald-400" />
                <span className="font-display font-bold text-base">Сифон 11 · OS</span>
                <span className="text-[11px] font-mono text-[#94A3B8]">· {hourLabel.split(' · ')[0]}</span>
              </div>
              <button onClick={() => setPhoneOpen(false)} className="p-1 rounded hover:bg-[#1E293B] cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* App Switcher Bar */}
            <div className="px-3 py-2 bg-[#0F172A] border-b border-[#1E293B] grid grid-cols-4 gap-1.5 text-[11px] font-semibold">
              {(
                [
                  { id: 'kladmen', label: 'Кладмен' },
                  { id: 'map', label: 'Карта' },
                  { id: 'underground', label: 'Подполье' },
                  { id: 'work', label: 'Работа' },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setPhoneTab(tab.id)}
                  className={`py-1.5 px-2 rounded-lg cursor-pointer transition-colors ${
                    phoneTab === tab.id
                      ? 'bg-emerald-600 text-white'
                      : 'bg-[#111827] hover:bg-[#1E293B] text-[#CBD5E1]'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <div className="p-4 space-y-3.5 max-h-[72vh] overflow-y-auto text-xs">
              {phoneTab === 'kladmen' && (
                <>
                  <div className="p-3 rounded-xl bg-[#111827] border border-[#1E293B] flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Bus className="w-4 h-4 text-[#FACC15]" />
                      <span>Автобус «Богдан» #404:</span>
                    </div>
                    <span className="font-mono text-[#FACC15] font-semibold">{busEtaUI}</span>
                  </div>

                  <div className="grid grid-cols-3 gap-2 text-center">
                    <div className="p-2.5 rounded-lg bg-[#111827] border border-[#1E293B]">
                      <div className="text-[11px] text-[#94A3B8]">В кармане</div>
                      <div className="text-base font-mono font-bold text-emerald-400">{stats.stashPacks} шт.</div>
                    </div>
                    <div className="p-2.5 rounded-lg bg-[#111827] border border-[#1E293B]">
                      <div className="text-[11px] text-[#94A3B8]">Спрятано</div>
                      <div className="text-base font-mono font-bold text-[#E5A93C]">{stats.stashesPlanted}</div>
                    </div>
                    <div className="p-2.5 rounded-lg bg-[#111827] border border-[#1E293B]">
                      <div className="text-[11px] text-[#94A3B8]">Забрали</div>
                      <div className="text-base font-mono font-bold text-sky-400">{stats.stashesSold}</div>
                    </div>
                  </div>

                  <button
                    onClick={() => {
                      if (stats.stashPacks >= 6) {
                        setStatusToast('Сначала разложи текущие закладки по деревне!');
                        return;
                      }
                      audio.playPhoneNotify();
                      setStats((s) => ({ ...s, stashPacks: s.stashPacks + 4 }));
                      setStatusToast('Оператор скинул координаты: получил +4 закладки! Прячь их по точкам [E]!');
                    }}
                    className="w-full py-2.5 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold cursor-pointer"
                  >
                    Взять новую партию (+4 закладки)
                  </button>

                  <div className="space-y-1.5">
                    <div className="text-[#94A3B8] font-medium flex items-center gap-1">
                      <MapPin className="w-3.5 h-3.5 text-emerald-400" />
                      <span>Точки для закладок (+75 ₽ за снятие, берегись Гриши!):</span>
                    </div>
                    <div className="space-y-1.5">
                      {stashStatesUI.map((sp) => (
                        <div
                          key={sp.id}
                          className="px-3 py-2 rounded-lg bg-[#111827] border border-[#1E293B] flex items-center justify-between"
                        >
                          <span>{sp.id}. {sp.label}</span>
                          <span className={`font-semibold ${sp.planted ? 'text-amber-400' : 'text-slate-400'}`}>
                            {sp.planted ? 'Лежит · ждёт' : 'Свободно'}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                </>
              )}

              {phoneTab === 'map' && (
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between">
                    <span className="inline-flex items-center gap-1.5 font-semibold text-sky-300">
                      <MapIcon className="w-3.5 h-3.5" />
                      <span>Навигатор «Сельпо-2ГИС»</span>
                    </span>
                    <span className="font-mono text-[11px] text-[#94A3B8]">
                      X: {Math.round(phoneLivePos.x)} · Z: {Math.round(phoneLivePos.z)}
                    </span>
                  </div>

                  <div className="rounded-xl border border-[#1E293B] bg-[#0D1612] p-2">
                    <svg viewBox="-115 -78 335 285" className="w-full h-60 rounded-lg bg-[#16241B]">
                      {/* Plowed Field + Proletarka 2-ha Field */}
                      <rect x="15" y="21" width="32" height="26" fill="#3F2E1A" rx="2" opacity="0.85" />
                      <rect x="116" y="136" width="104" height="70" fill="#3A2918" rx="3" opacity="0.85" />
                      {/* Carp Lake */}
                      <ellipse cx="64" cy="96" rx="20" ry="13" fill="#1D4ED8" opacity="0.78" />
                      {/* Railway track + Depot branch spur */}
                      <line x1="-115" y1="-52.8" x2="220" y2="-52.8" stroke="#64748B" strokeWidth="3" strokeDasharray="3 2" />
                      <path d="M -28 -52.8 Q -20 -59.8 -12 -59.8 L 14 -59.8" fill="none" stroke="#64748B" strokeWidth="2.5" strokeDasharray="3 2" />
                      {/* M-4 Highway & Town Roads */}
                      <line x1="-115" y1="64" x2="220" y2="64" stroke="#334155" strokeWidth="9" />
                      <line x1="-82" y1="2" x2="82" y2="2" stroke="#475569" strokeWidth="5" />
                      <line x1="-82" y1="17" x2="86" y2="17" stroke="#475569" strokeWidth="5" />
                      <line x1="-7" y1="2" x2="-7" y2="64" stroke="#475569" strokeWidth="5" />
                      <line x1="24" y1="-38" x2="24" y2="2" stroke="#475569" strokeWidth="4.5" />
                      <line x1="52" y1="17" x2="52" y2="64" stroke="#475569" strokeWidth="4.5" />
                      <line x1="0" y1="-38" x2="112" y2="-38" stroke="#475569" strokeWidth="4.5" />
                      <line x1="2" y1="-59" x2="2" y2="-38" stroke="#475569" strokeWidth="4" />
                      {/* Outskirts Utility Pad, Vodokanal Spur & Proletarka Roads */}
                      <line x1="104" y1="-44" x2="104" y2="-38" stroke="#475569" strokeWidth="4.5" />
                      <line x1="61" y1="17" x2="61" y2="29" stroke="#475569" strokeWidth="4.5" />
                      <line x1="128" y1="64" x2="128" y2="104" stroke="#475569" strokeWidth="5" />
                      <line x1="111" y1="104" x2="197" y2="104" stroke="#475569" strokeWidth="5" />
                      <line x1="138" y1="104" x2="138" y2="136" stroke="#475569" strokeWidth="4" />
                      <line x1="192" y1="93" x2="192" y2="104" stroke="#475569" strokeWidth="4" />
                      {/* Hideout bypass path around Aunt Valya */}
                      <polyline points="-42,2 -42,-10.5 -52.5,-10.5 -52.5,-46 -66,-46" fill="none" stroke="#78716C" strokeWidth="3.2" />
                      {/* Junkie / Bomzh / Lake roads */}
                      <polyline points="-40,17 -40,38.5 -82,38.5 -82,82 -90,82" fill="none" stroke="#475569" strokeWidth="3.5" />
                      <line x1="-54" y1="38.5" x2="-54" y2="45" stroke="#475569" strokeWidth="3.5" />
                      <line x1="64" y1="64" x2="64" y2="85" stroke="#475569" strokeWidth="4" />
                      <line x1="40.5" y1="76" x2="87.5" y2="76" stroke="#475569" strokeWidth="3.5" />
                      <line x1="40.5" y1="76" x2="40.5" y2="86" stroke="#475569" strokeWidth="3.5" />
                      <line x1="87.5" y1="76" x2="87.5" y2="86" stroke="#475569" strokeWidth="3.5" />

                      <line x1="-68" y1="38.5" x2="-68" y2="45" stroke="#475569" strokeWidth="3.5" />
                      <line x1="-26" y1="69" x2="-26" y2="112" stroke="#475569" strokeWidth="4" />
                      <line x1="-39.5" y1="84" x2="-26" y2="84" stroke="#475569" strokeWidth="4" />
                      {/* Landmarks */}
                      <g fontSize="5.4" fill="#E2E8F0" fontFamily="monospace">
                        <rect x="-4" y="-14" width="8" height="7" fill="#E5A93C" rx="1" />
                        <text x="6" y="-9">Сельпо</text>

                        <rect x="-18" y="-31" width="7" height="6" fill="#38BDF8" rx="1" />
                        <text x="-31" y="-33">Дом</text>

                        <rect x="-77" y="6" width="9" height="7" fill="#EF4444" rx="1" />
                        <text x="-94" y="4">Больница</text>

                        <rect x="-2" y="-66" width="9" height="7" fill="#A855F7" rx="1" />
                        <text x="9" y="-61">Депо</text>

                        <rect x="20" y="-49" width="7" height="6" fill="#F97316" rx="1" />
                        <text x="29" y="-45">БК</text>

                        <rect x="37" y="-49" width="7" height="6" fill="#14B8A6" rx="1" />
                        <text x="34" y="-52">Вася</text>

                        <rect x="72" y="-51" width="8" height="6" fill="#6366F1" rx="1" />
                        <text x="68" y="-54">Автосалон</text>

                        <rect x="99" y="-47" width="6" height="5" fill="#FBBF24" rx="1" />
                        <rect x="107" y="-48" width="6" height="5" fill="#F59E0B" rx="1" />
                        <text x="95" y="-51" fill="#FDE68A">Электрик/Гидро-Т</text>

                        <rect x="57" y="26" width="8" height="6" fill="#0EA5E9" rx="1" />
                        <text x="53" y="24" fill="#7DD3FC">Водоканал</text>

                        <circle cx="50.6" cy="53.5" r="2.6" fill="#38BDF8" />
                        <text x="38" y="51" fill="#7DD3FC">Прорыв</text>

                        <rect x="-25" y="44" width="8" height="7" fill="#D97706" rx="1" />
                        <text x="-30" y="57" fill="#FCD34D">Свалка</text>

                        <rect x="62" y="38" width="11" height="7" fill="#64748B" rx="1" />
                        <text x="61" y="35">Школа</text>

                        <rect x="80" y="50" width="7" height="6" fill="#F59E0B" rx="1" />
                        <text x="77" y="47">АЗС</text>

                        <rect x="90" y="49" width="8" height="7" fill="#EC4899" rx="1" />
                        <text x="90" y="61">Мойка</text>

                        <rect x="21" y="29" width="7" height="5" fill="#EAB308" rx="1" />
                        <text x="16" y="40" fill="#FDE68A">Трактор</text>

                        <rect x="-71" y="-49" width="7" height="5" fill="#10B981" rx="1" />
                        <text x="-92" y="-42">Укрытие</text>

                        <rect x="-71" y="44" width="6" height="5" fill="#22D3EE" rx="1" />
                        <text x="-84" y="56" fill="#67E8F9">Скайлайн</text>

                        <rect x="-45" y="77" width="6" height="14" fill="#FB923C" rx="1" />
                        <text x="-60" y="96" fill="#FDBA74">Гаражи (4)</text>

                        <rect x="115" y="108" width="7" height="6" fill="#F97316" rx="1" />
                        <text x="108" y="122" fill="#FED7AA">Пролетарка</text>

                        <rect x="155" y="108" width="23" height="6" fill="#94A3B8" rx="1" />
                        <text x="154" y="122" fill="#E2E8F0">Армяне/ВАЗ</text>

                        <rect x="188" y="90" width="8" height="6" fill="#B91C1C" rx="1" />
                        <text x="176" y="87" fill="#FCA5A5">Притон №2</text>

                        <text x="148" y="168" fill="#D6B48A">Поле 2 га</text>
                        <text x="53" y="99" fill="#93C5FD">Озеро</text>
                        <text x="91" y="25" fill="#FDE68A">Ноггано</text>
                        <text x="-64" y="54" fill="#CBD5E1">Нарки</text>
                      </g>

                      {/* Live Player Pin */}
                      <circle cx={phoneLivePos.x} cy={phoneLivePos.z} r="6" fill="#38BDF8" opacity="0.28" />
                      <circle cx={phoneLivePos.x} cy={phoneLivePos.z} r="3.4" fill="#FACC15" stroke="#0B1117" strokeWidth="1.2" />
                    </svg>
                  </div>

                  <div className="grid grid-cols-2 gap-1.5 text-[11px] text-[#94A3B8]">
                    <div className="p-2 rounded bg-[#111827] border border-[#1E293B]">Электрик / Гидро-Т: (102, -45)</div>
                    <div className="p-2 rounded bg-[#111827] border border-[#1E293B]">Водоканал / Прорыв: (61, 29) · (51, 53)</div>
                    <div className="p-2 rounded bg-[#111827] border border-[#1E293B]">Пролетарка (Дядя Витя): (118, 111)</div>
                    <div className="p-2 rounded bg-[#111827] border border-[#1E293B]">Притон №2 (Пролетарка): (192, 93)</div>
                    <div className="p-2 rounded bg-[#111827] border border-[#1E293B]">Подполье «БК»: (24, -46)</div>
                    <div className="p-2 rounded bg-[#111827] border border-[#1E293B]">Сергей Скайлайн: (-68, 47)</div>
                  </div>
                </div>
              )}

              {phoneTab === 'underground' && (
                <div className="space-y-3">
                  <div className="p-3 rounded-xl bg-[#161212] border border-red-900/50 space-y-1">
                    <div className="font-bold text-amber-300">Даркнет «БК · Подпольный гараж»</div>
                    <p className="text-[#CBD5E1]">
                      Барыга Крот сидит в гараже «БК» на координатах (24, -46). Бронебойные патроны +25% к урону продаются там же.
                    </p>
                  </div>

                  <div className="p-3 rounded-xl bg-[#111827] border border-[#1E293B] space-y-1 font-mono tabular-nums">
                    <div>ПМ Макаров: {stats.makarovMag} в обойме / {stats.makarovAmmo} запас</div>
                    <div>Фурри ПП-90: {stats.smgMag} в обойме / {stats.smgAmmo} запас</div>
                    <div className={stats.apRoundsUnlocked ? 'text-emerald-400' : 'text-[#94A3B8]'}>
                      Бронебойные патроны: {stats.apRoundsUnlocked ? 'АКТИВНЫ (+25% урона)' : 'Не куплены'}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-2">
                    <button
                      onClick={() => {
                        if (stats.rubles < 85) return setStatusToast('Для курьера нужно 85 ₽!');
                        audio.playCash();
                        setStats((s) => ({ ...s, rubles: s.rubles - 85, makarovAmmo: s.makarovAmmo + 16 }));
                        setStatusToast('Курьер сбросил 16 патронов к ПМ (85 ₽)!');
                      }}
                      className="w-full py-2.5 px-3 rounded-xl bg-[#26211B] hover:bg-[#332C24] text-[#FDE68A] font-semibold cursor-pointer text-left"
                    >
                      Заказать курьером: +16 патр. ПМ (85 ₽)
                    </button>
                    <button
                      onClick={() => {
                        if (stats.rubles < 115) return setStatusToast('Для курьера нужно 115 ₽!');
                        audio.playCash();
                        setStats((s) => ({ ...s, rubles: s.rubles - 115, smgAmmo: s.smgAmmo + 30 }));
                        setStatusToast('Курьер сбросил 30 патронов для ПП-90 (115 ₽)!');
                      }}
                      className="w-full py-2.5 px-3 rounded-xl bg-pink-950/75 hover:bg-pink-900 text-pink-100 font-semibold cursor-pointer text-left"
                    >
                      Заказать курьером: +30 патр. ПП-90 (115 ₽)
                    </button>
                  </div>
                </div>
              )}

              {phoneTab === 'work' && (
                <div className="space-y-3">
                  <div className="p-3 rounded-xl bg-[#1A1510] border border-amber-700/40 space-y-1.5">
                    <div className="flex items-center justify-between font-bold text-[#FDE68A]">
                      <span>Автомойка у Банши (94, 53)</span>
                      <span>+120 ₽/смена</span>
                    </div>
                    <p className="text-[#CBD5E1]">
                      Работодатель Банши в костюме бежевого кота всегда берёт на смену: пена, щётки, сушка — 120 ₽ и талон на бесплатную мойку.
                    </p>
                  </div>

                  <div className="grid grid-cols-2 gap-2 text-center">
                    <div className="p-2.5 rounded-lg bg-[#111827] border border-[#1E293B]">
                      <div className="text-[11px] text-[#94A3B8]">Смен отработано</div>
                      <div className="text-base font-mono font-bold text-[#E5A93C]">{stats.carsWashed}</div>
                    </div>
                    <div className="p-2.5 rounded-lg bg-[#111827] border border-[#1E293B]">
                      <div className="text-[11px] text-[#94A3B8]">Грязь машины</div>
                      <div className="text-base font-mono font-bold text-amber-300">{Math.round(stats.carDirt)}%</div>
                    </div>
                  </div>

                  <div className="p-3 rounded-xl bg-[#111827] border border-[#1E293B] space-y-1">
                    <div className="font-semibold text-sky-300">Рыбалка на Карповом озере (64, 96)</div>
                    <p className="text-[#94A3B8]">
                      Поймано рыбы: {stats.totalFishCaught}. Подходи к пирсу у 2-х новых коттеджей и жми [E] для заброса удочки.
                    </p>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Garages Uncle Petya Modal (Mivina + Nasvai Supplies) */}
      {petyaModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/75 flex items-center justify-center p-4">
          <div className="w-full max-w-lg rounded-xl border border-[#352F27] bg-[#191612] text-[#EBE6DC] overflow-hidden">
            <div className="px-6 py-4 border-b border-[#2C2721] flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Utensils className="w-5 h-5 text-[#E5A93C]" />
                <h2 className="font-display text-xl font-bold">Гаражи · Лавка Дяди Пети</h2>
              </div>
              <button onClick={() => setPetyaModalOpen(false)} className="p-1.5 rounded hover:bg-[#26211B] cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-6 space-y-4">
              <p className="text-sm text-[#DED6C8] p-3.5 rounded-lg bg-[#141210] border border-[#2C2721]">
                «Заходи в бокс, земляк! Горячая Мивина с куриным кубиком, махорка для насвая и сижки без акциза. А за гаражами Данил Басаев Солярис из Америки толкает!»
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
                <button
                  onClick={() => {
                    if (stats.rubles < 45) return setStatusToast('Нужно 45 ₽ на Мивину.');
                    audio.playCash();
                    setStats((s) => ({ ...s, rubles: s.rubles - 45, mivina: s.mivina + 1 }));
                    setStatusToast('Купил лапшу «Мивина» у Дяди Пети (-45 ₽)!');
                  }}
                  className="px-3.5 py-2.5 rounded-lg bg-[#7F1D1D]/80 hover:bg-[#991B1B] text-white font-semibold text-left cursor-pointer"
                >
                  Купить лапшу «Мивина» — 45 ₽
                </button>
                <button
                  onClick={() => {
                    if (stats.rubles < 30) return setStatusToast('Нужно 30 ₽.');
                    audio.playCash();
                    setStats((s) => ({ ...s, rubles: s.rubles - 30, cigarettes: s.cigarettes + 5 }));
                    setStatusToast('Купил 5 гаражных сигарет (-30 ₽).');
                  }}
                  className="px-3.5 py-2.5 rounded-lg bg-[#24201A] hover:bg-[#302A22] font-medium text-left cursor-pointer"
                >
                  Купить сигареты (5 шт.) — 30 ₽
                </button>
                <button
                  onClick={() => {
                    if (stats.rubles < 25) return setStatusToast('Нужно 25 ₽.');
                    audio.playCash();
                    setStats((s) => ({ ...s, rubles: s.rubles - 25, tobacco: s.tobacco + 1 }));
                    setStatusToast('Купил табак-махорку (+1) для насвая.');
                  }}
                  className="px-3.5 py-2.5 rounded-lg bg-[#24201A] hover:bg-[#302A22] font-medium text-left cursor-pointer"
                >
                  Купить Табак-махорку — 25 ₽
                </button>
                <button
                  onClick={() => {
                    if (stats.rubles < 20) return setStatusToast('Нужно 20 ₽.');
                    audio.playCash();
                    setStats((s) => ({ ...s, rubles: s.rubles - 20, lime: s.lime + 1 }));
                    setStatusToast('Купил гашёную известь/золу (+1) для насвая.');
                  }}
                  className="px-3.5 py-2.5 rounded-lg bg-[#24201A] hover:bg-[#302A22] font-medium text-left cursor-pointer"
                >
                  Купить Известь/золу — 20 ₽
                </button>
                <button
                  onClick={handleCraftNasvai}
                  className="sm:col-span-2 px-3.5 py-2.5 rounded-lg bg-[#2E3824] hover:bg-[#3A472D] text-[#E9F2DD] font-semibold text-center cursor-pointer"
                >
                  Замесить насвай на верстаке (Табак {stats.tobacco} + Известь {stats.lime} → +2 насвая)
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* USA Copart Auction Modal — Danil Basaev & Battered Hyundai Solaris */}
      {auctionModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/75 flex items-center justify-center p-4">
          <div className="w-full max-w-lg rounded-xl border border-sky-800/60 bg-[#12161E] text-[#EBE6DC] overflow-hidden">
            <div className="px-6 py-4 border-b border-[#232D3D] flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Car className="w-5 h-5 text-sky-400" />
                <h2 className="font-display text-xl font-bold">Автосалон Данила Басаева (Аукцион США)</h2>
              </div>
              <button onClick={() => setAuctionModalOpen(false)} className="p-1.5 rounded hover:bg-[#1E2634] cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-6 space-y-4">
              <div className="p-4 rounded-lg bg-[#0D1016] border border-[#232D3D] space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-sky-400 font-semibold">ЛОТ #404: Hyundai Solaris (USA Accent)</span>
                  <span className="font-mono text-[#E5A93C]">Ставка: {auctionBid} ₽</span>
                </div>
                <p className="text-xs text-[#94A3B8]">
                  Повреждения: битый передний бампер, капот домиком, серое крыло с разборки, одна фара не горит, спереди докатка. На ходу!
                </p>
                <p className="text-sm text-[#E2E8F0] pt-1">{auctionLog}</p>
              </div>

              {stats.ownsSolaris ? (
                <button
                  onClick={() => {
                    setAuctionModalOpen(false);
                    setStats((s) => ({ ...s, transport: 'Хюндай Солярис (США, битый)' }));
                    audio.playEngineStart();
                  }}
                  className="w-full py-3 rounded-lg bg-sky-500 hover:bg-sky-400 text-[#0F172A] font-bold text-sm cursor-pointer"
                >
                  Сесть за руль своего Хюндай Соляриса!
                </button>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
                  <button
                    onClick={() => {
                      const next = auctionBid + 30;
                      if (stats.rubles < next) {
                        setAuctionLog(`Данил Басаев: «Братан, у тебя только ${stats.rubles} ₽, не хватает на ставку ${next} ₽!»`);
                        return;
                      }
                      audio.playGavel();
                      if (next >= 270 || Math.random() < 0.48) {
                        setStats((s) => ({
                          ...s,
                          rubles: s.rubles - next,
                          ownsSolaris: true,
                          transport: 'Хюндай Солярис (США, битый)',
                        }));
                        setAuctionBid(next);
                        setAuctionLog(`ПРОДАНО! Поздравляю, битый Солярис из США твой за ${next} ₽! Ключи в зажигании!`);
                        setStatusToast(`Выиграл Хюндай Солярис на аукционе у Данила Басаева за ${next} ₽!`);
                      } else {
                        const rival = next + 20;
                        setAuctionBid(rival);
                        setAuctionLog(`Перекуп из Ямполя перебил ставку до ${rival} ₽! Повышай или забирай сразу!`);
                      }
                    }}
                    className="px-4 py-2.5 rounded-lg bg-sky-600 hover:bg-sky-500 text-white font-semibold cursor-pointer"
                  >
                    Повысить ставку (+30 ₽ → {auctionBid + 30} ₽)
                  </button>
                  <button
                    onClick={() => {
                      if (stats.rubles < 330) {
                        setAuctionLog(`Данил Басаев: «Блиц-выкуп 330 ₽. Накопи гречкой или продай насвай Грише!»`);
                        return;
                      }
                      audio.playGavel();
                      audio.playEngineStart();
                      setStats((s) => ({
                        ...s,
                        rubles: s.rubles - 330,
                        ownsSolaris: true,
                        transport: 'Хюндай Солярис (США, битый)',
                      }));
                      setAuctionModalOpen(false);
                      setStatusToast('Забрал битый Хюндай Солярис из США у Данила Басаева (330 ₽)!');
                    }}
                    className="px-4 py-2.5 rounded-lg bg-[#E5A93C] hover:bg-[#D4972B] text-[#141210] font-bold cursor-pointer"
                  >
                    Купить сразу без торгов (330 ₽)
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Fence Notes Modal */}
      {fenceOpen && (
        <div className="fixed inset-0 z-50 bg-black/75 flex items-center justify-center p-4">
          <div className="w-full max-w-xl rounded-xl border border-[#352F27] bg-[#191612] text-[#EBE6DC] overflow-hidden">
            <div className="px-6 py-4 border-b border-[#2C2721] flex items-center justify-between">
              <h2 className="font-display text-xl font-bold">Записки на заборе Сельпо</h2>
              <button
                onClick={() => setFenceOpen(false)}
                className="px-3 py-1 rounded bg-[#26211B] text-xs cursor-pointer"
              >
                Закрыть
              </button>
            </div>
            <div className="p-6 space-y-4 max-h-[70vh] overflow-y-auto">
              {FENCE_NOTES.map((note) => (
                <div key={note.id} className="p-4 rounded-lg border border-[#2C2721] bg-[#141210] space-y-2">
                  <div className="flex items-center justify-between text-xs text-[#9E9486]">
                    <span className="font-semibold text-[#E5A93C]">{note.title}</span>
                    <span>{note.author}</span>
                  </div>
                  <p className="text-sm text-[#DED6C8] leading-relaxed">{note.body}</p>
                  {note.actionLabel && (
                    <button
                      onClick={() => {
                        setFenceOpen(false);
                        onLaunchDLC();
                      }}
                      className="mt-2 px-4 py-2 rounded-lg bg-[#E5A93C] hover:bg-[#D4972B] text-[#141210] text-xs font-semibold cursor-pointer"
                    >
                      {note.actionLabel}
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ATM Modal (Банкомат «Села-дала Банк») */}
      {atmModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/75 flex items-center justify-center p-4">
          <div className="w-full max-w-md rounded-xl border border-emerald-800/60 bg-[#111916] text-[#EBE6DC] overflow-hidden">
            <div className="px-6 py-4 border-b border-[#22352C] flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Landmark className="w-5 h-5 text-emerald-400" />
                <h2 className="font-display text-xl font-bold">Банкомат «Села-дала Банк»</h2>
              </div>
              <button onClick={() => setAtmModalOpen(false)} className="p-1.5 rounded hover:bg-[#1C2B24] cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-6 space-y-4">
              <div className="grid grid-cols-2 gap-3 text-center">
                <div className="p-3 rounded-lg bg-[#0D1310] border border-[#22352C]">
                  <div className="text-xs text-[#9E9486]">Наличные</div>
                  <div className="text-lg font-mono font-bold text-[#E5A93C]">{stats.rubles} ₽</div>
                </div>
                <div className="p-3 rounded-lg bg-[#0D1310] border border-[#22352C]">
                  <div className="text-xs text-[#9E9486]">На карте</div>
                  <div className="text-lg font-mono font-bold text-emerald-400">{stats.bankRubles} ₽</div>
                </div>
              </div>
              <p className="text-xs text-[#A3B8AE]">
                Деньги на банковской карте не теряются при штрафах и потере сознания.
              </p>
              <div className="grid grid-cols-2 gap-2.5 text-xs">
                <button
                  onClick={() => {
                    const amt = Math.min(100, stats.rubles);
                    if (amt <= 0) return setStatusToast('Нет наличных для внесения.');
                    audio.playCash();
                    setStats((s) => ({ ...s, rubles: s.rubles - amt, bankRubles: s.bankRubles + amt }));
                  }}
                  className="py-2.5 px-3 rounded-lg bg-[#1D2B24] hover:bg-[#26382F] font-semibold cursor-pointer"
                >
                  Положить 100 ₽
                </button>
                <button
                  onClick={() => {
                    const amt = Math.min(100, stats.bankRubles);
                    if (amt <= 0) return setStatusToast('На счёте пусто.');
                    audio.playCash();
                    setStats((s) => ({ ...s, bankRubles: s.bankRubles - amt, rubles: s.rubles + amt }));
                  }}
                  className="py-2.5 px-3 rounded-lg bg-emerald-800 hover:bg-emerald-700 text-white font-semibold cursor-pointer"
                >
                  Снять 100 ₽
                </button>
                <button
                  onClick={() => {
                    if (stats.rubles <= 0) return;
                    audio.playCash();
                    setStats((s) => ({ ...s, bankRubles: s.bankRubles + s.rubles, rubles: 0 }));
                  }}
                  className="py-2.5 px-3 rounded-lg bg-[#18221D] hover:bg-[#223029] font-medium cursor-pointer"
                >
                  Положить всё
                </button>
                <button
                  onClick={() => {
                    if (stats.bankRubles <= 0) return;
                    audio.playCash();
                    setStats((s) => ({ ...s, rubles: s.rubles + s.bankRubles, bankRubles: 0 }));
                  }}
                  className="py-2.5 px-3 rounded-lg bg-[#18221D] hover:bg-[#223029] font-medium cursor-pointer"
                >
                  Снять всё
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Village Hospital Modal (Больница · ФАП «Сельпо-Мед») */}
      {hospitalModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/75 flex items-center justify-center p-4">
          <div className="w-full max-w-lg rounded-xl border border-slate-700 bg-[#14181E] text-[#EBE6DC] overflow-hidden">
            <div className="px-6 py-4 border-b border-[#252C36] flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Heart className="w-5 h-5 text-red-500" />
                <h2 className="font-display text-xl font-bold">Больница (ФАП «Сельпо-Мед»)</h2>
              </div>
              <button onClick={() => setHospitalModalOpen(false)} className="p-1.5 rounded hover:bg-[#202730] cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-6 space-y-4">
              <p className="text-sm text-[#CBD5E1] p-3.5 rounded-lg bg-[#0E1217] border border-[#252C36]">
                Медсестра Галина: «Заходи, не стесняйся! Можем поставить на ноги зелёнкой, выдать аптечку с собой или подлатать участкового Гришу, если ты его совсем уложил.»
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
                <button
                  onClick={() => {
                    if (stats.rubles < 40) return setStatusToast('Нужно 40 ₽ на лечение.');
                    audio.playHeal();
                    setStats((s) => ({ ...s, rubles: s.rubles - 40, hp: s.maxHp }));
                    setStatusToast('Медсестра Галина полностью восстановила здоровье (100% HP)!');
                  }}
                  className="px-4 py-3 rounded-lg bg-emerald-800 hover:bg-emerald-700 text-white font-semibold text-left cursor-pointer"
                >
                  Вылечиться до 100% HP — 40 ₽
                </button>
                <button
                  onClick={() => {
                    if (stats.rubles < 55) return setStatusToast('Нужно 55 ₽ на аптечку.');
                    audio.playCash();
                    setStats((s) => ({ ...s, rubles: s.rubles - 55, medkits: s.medkits + 1 }));
                    setStatusToast('Куплена аптечка (+60 HP по клавише [B])!');
                  }}
                  className="px-4 py-3 rounded-lg bg-[#202730] hover:bg-[#2B3440] font-semibold text-left cursor-pointer"
                >
                  Купить аптечку (+60 HP) — 55 ₽
                </button>
                {stats.grishaDefeated && (
                  <button
                    onClick={() => {
                      const g = gameStateRef.current;
                      g.grishaHp = 150;
                      g.grishaPos.set(14, 0, -3);
                      setGrishaHpUI(150);
                      audio.playWhistle();
                      setStats((s) => ({ ...s, grishaDefeated: false, wantedStars: 0 }));
                      setHospitalModalOpen(false);
                      setStatusToast('Участковый Гриша выписан из больницы и снова патрулирует деревню!');
                    }}
                    className="sm:col-span-2 px-4 py-2.5 rounded-lg bg-blue-900/70 hover:bg-blue-800/80 border border-blue-700/50 text-blue-100 font-semibold cursor-pointer"
                  >
                    Выписать участкового Гришу из реанимации (вернуть на дежурство)
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Protagonist Home Modal (Дом Главного Героя — Сон · Кровать · Сейф) */}
      {homeModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/75 flex items-center justify-center p-4">
          <div className="w-full max-w-lg rounded-xl border border-[#352F27] bg-[#191612] text-[#EBE6DC] overflow-hidden">
            <div className="px-6 py-4 border-b border-[#2C2721] flex items-center justify-between">
              <div className="flex items-center gap-2">
                <BedDouble className="w-5 h-5 text-[#E5A93C]" />
                <h2 className="font-display text-xl font-bold">Твой Дом · Ул. Оби, 1</h2>
              </div>
              <button onClick={() => setHomeModalOpen(false)} className="p-1.5 rounded hover:bg-[#26211B] cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-6 space-y-4">
              <div className="p-3.5 rounded-lg bg-[#141210] border border-[#2C2721] flex items-center justify-between text-xs">
                <div className="flex items-center gap-2">
                  <Wallet className="w-4 h-4 text-[#E5A93C]" />
                  <span>В кармане: <strong className="text-[#E5A93C]">{stats.rubles} ₽</strong></span>
                </div>
                <div>В сейфе / банке: <strong className="text-emerald-400">{stats.bankRubles} ₽</strong></div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
                <button
                  onClick={() => {
                    gameStateRef.current.timeHours = 8.0;
                    audio.playHeal();
                    setStats((s) => ({ ...s, hp: s.maxHp, wantedStars: 0 }));
                    setHomeModalOpen(false);
                    setStatusToast('Выспался до утра (08:00): здоровье 100%, розыск сброшен!');
                  }}
                  className="px-4 py-3 rounded-lg bg-[#E5A93C] hover:bg-[#D4972B] text-[#141210] font-bold text-left cursor-pointer"
                >
                  Поспать до утра (08:00 · +100% HP)
                </button>
                <button
                  onClick={() => {
                    gameStateRef.current.timeHours = 21.5;
                    audio.playHeal();
                    setStats((s) => ({ ...s, hp: s.maxHp, wantedStars: 0 }));
                    setHomeModalOpen(false);
                    setStatusToast('Проснулся ночью (21:30)! Можно идти в лес спасать Лиса в фурсьюте!');
                  }}
                  className="px-4 py-3 rounded-lg bg-[#1E293B] hover:bg-[#2A3950] text-sky-200 font-bold text-left cursor-pointer"
                >
                  Поспать до ночи (21:30 · Квест Лиса)
                </button>
                <button
                  onClick={() => {
                    if (stats.rubles <= 0) return setStatusToast('В кармане пусто.');
                    audio.playCash();
                    setStats((s) => ({ ...s, bankRubles: s.bankRubles + s.rubles, rubles: 0 }));
                    setStatusToast('Убрал все наличные в домашний сейф.');
                  }}
                  className="px-4 py-2.5 rounded-lg bg-[#24201A] hover:bg-[#302A22] font-medium cursor-pointer"
                >
                  Убрать наличные в сейф
                </button>
                <button
                  onClick={() => {
                    const take = Math.min(200, stats.bankRubles);
                    if (take <= 0) return setStatusToast('Сейф пуст.');
                    audio.playCash();
                    setStats((s) => ({ ...s, bankRubles: s.bankRubles - take, rubles: s.rubles + take }));
                    setStatusToast(`Взял из сейфа ${take} ₽.`);
                  }}
                  className="px-4 py-2.5 rounded-lg bg-[#24201A] hover:bg-[#302A22] font-medium cursor-pointer"
                >
                  Взять 200 ₽ из сейфа
                </button>
                <button
                  onClick={() => {
                    const g = gameStateRef.current;
                    const ok = saveGameToStorage({
                      version: 1,
                      savedAt: new Date().toISOString(),
                      stats,
                      weather,
                      timeHours: g.timeHours,
                      playerPos: [g.playerPos.x, g.playerPos.y, g.playerPos.z],
                      playerYaw: g.playerYaw,
                      vehicles: {
                        granta: { pos: [g.ladaPos.x, g.ladaPos.y, g.ladaPos.z], yaw: g.ladaYaw, hp: g.vehicles.granta.hp, fuel: g.vehicles.granta.fuel },
                        lada2107: { pos: [g.lada2107Pos.x, g.lada2107Pos.y, g.lada2107Pos.z], yaw: g.lada2107Yaw, hp: g.vehicles.lada2107.hp, fuel: g.vehicles.lada2107.fuel },
                        solaris: { pos: [g.solarisPos.x, g.solarisPos.y, g.solarisPos.z], yaw: g.solarisYaw, hp: g.vehicles.solaris.hp, fuel: g.vehicles.solaris.fuel },
                        niva: { pos: [g.nivaPos.x, g.nivaPos.y, g.nivaPos.z], yaw: g.nivaYaw, hp: g.vehicles.niva.hp, fuel: g.vehicles.niva.fuel },
                        bmw: { pos: [g.bmwPos.x, g.bmwPos.y, g.bmwPos.z], yaw: g.bmwYaw, hp: g.vehicles.bmw.hp, fuel: g.vehicles.bmw.fuel },
                        lanos: { pos: [g.lanosPos.x, g.lanosPos.y, g.lanosPos.z], yaw: g.lanosYaw, hp: g.vehicles.lanos.hp, fuel: g.vehicles.lanos.fuel },
                        vaz2109: { pos: [g.vaz2109Pos.x, g.vaz2109Pos.y, g.vaz2109Pos.z], yaw: g.vaz2109Yaw, hp: g.vehicles.vaz2109.hp, fuel: g.vehicles.vaz2109.fuel },
                        vaz2110: { pos: [g.vaz2110Pos.x, g.vaz2110Pos.y, g.vaz2110Pos.z], yaw: g.vaz2110Yaw, hp: g.vehicles.vaz2110.hp, fuel: g.vehicles.vaz2110.fuel },
                      },
                      cottagesSold: g.cottages.map((c) => c.sold),
                      cottagesLooted: g.cottages.map((c) => c.looted),
                      gardenPlots: g.gardenPlots.map((p) => ({ ...p })),
                      wheelsFound: g.wheels.map((w) => w.found),
                      bikeWheelPos: [g.bikeWheelPos.x, g.bikeWheelPos.y, g.bikeWheelPos.z],
                      weaponPickupsTaken: g.weaponPickups.map((wp) => wp.taken),
                      flags: {
                        tractorFixed: stats.tractorWheelsInstalled,
                        tractorDelivered: stats.hayQuestDone,
                        garageLLooted: g.garageLLooted,
                        garageRLooted: g.garageRLooted,
                        bomzhLooted: g.bomzhLooted,
                        truckLooted: g.truckLooted,
                        hideoutLooted: g.hideoutLooted,
                        junkieHouseLooted: g.junkieHouseLooted,
                        outskirtGaragesLooted: g.outskirtGaragesLooted,
                      },
                    });
                    if (ok) {
                      audio.playCash();
                      setStatusToast('Игра сохранена дома! Прогресс можно продолжить из главного меню.');
                    } else {
                      setStatusToast('Не удалось сохранить в память браузера.');
                    }
                  }}
                  className="sm:col-span-2 inline-flex items-center justify-center gap-2 px-4 py-3 rounded-lg bg-emerald-700 hover:bg-emerald-600 text-white font-bold cursor-pointer"
                >
                  <Save className="w-4 h-4" />
                  <span>Сохранить игру дома</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Enhanced Greenhouse Modal (Теплица у дома) */}
      {gardenModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/75 flex items-center justify-center p-4">
          <div className="w-full max-w-2xl rounded-xl border border-emerald-800/60 bg-[#121813] text-[#EBE6DC] overflow-hidden">
            <div className="px-6 py-4 border-b border-[#243326] flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Sprout className="w-5 h-5 text-emerald-400" />
                <h2 className="font-display text-xl font-bold">Теплица у дома · Системы и Грядки</h2>
              </div>
              <button onClick={() => setGardenModalOpen(false)} className="p-1.5 rounded hover:bg-[#1D281F] cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-6 space-y-4 max-h-[82vh] overflow-y-auto">
              <div className="flex flex-wrap items-center justify-between gap-2 p-3 rounded-lg bg-[#0D120E] border border-[#243326] text-xs">
                <span>Семена: <strong className="text-emerald-400">{stats.hempSeeds}</strong></span>
                <span>Сырьё конопли: <strong className="text-lime-400">{stats.hempBuds}</strong></span>
                <span>Удобрение: <strong className="text-amber-300">{stats.greenhouseFertilizer}</strong></span>
                <span>Гашиш: <strong className="text-[#E5A93C]">{stats.hashish}</strong> (Армену 350 ₽)</span>
              </div>

              {/* Greenhouse Automation & Climate Systems */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-xs">
                <button
                  onClick={() => {
                    const g = gameStateRef.current;
                    g.greenhouseAutoDrip = !g.greenhouseAutoDrip;
                    setGreenhouseDripUI(g.greenhouseAutoDrip);
                    audio.playSquelch();
                    setStatusToast(
                      g.greenhouseAutoDrip
                        ? 'Капельный автополив теплицы включён!'
                        : 'Капельный автополив выключен.'
                    );
                  }}
                  className={`px-3 py-2.5 rounded-lg border font-semibold cursor-pointer ${
                    greenhouseDripUI
                      ? 'bg-sky-800/80 border-sky-400 text-sky-100'
                      : 'bg-[#0D120E] border-[#243326] text-[#BEB5A6] hover:bg-[#172119]'
                  }`}
                >
                  Автополив: {greenhouseDripUI ? 'ВКЛ' : 'ВЫКЛ'}
                </button>
                <button
                  onClick={() => {
                    const g = gameStateRef.current;
                    g.greenhouseLampsOn = !g.greenhouseLampsOn;
                    setGreenhouseLampsUI(g.greenhouseLampsOn);
                    audio.playSquelch();
                    setStatusToast(
                      g.greenhouseLampsOn
                        ? 'Фитолампы (+35% к росту) включены!'
                        : 'Фитолампы выключены.'
                    );
                  }}
                  className={`px-3 py-2.5 rounded-lg border font-semibold cursor-pointer ${
                    greenhouseLampsUI
                      ? 'bg-fuchsia-900/70 border-fuchsia-400 text-fuchsia-100'
                      : 'bg-[#0D120E] border-[#243326] text-[#BEB5A6] hover:bg-[#172119]'
                  }`}
                >
                  Фитолампы: {greenhouseLampsUI ? 'ВКЛ' : 'ВЫКЛ'}
                </button>
                <button
                  onClick={() => {
                    const g = gameStateRef.current;
                    g.greenhouseVentOpen = !g.greenhouseVentOpen;
                    setGreenhouseVentUI(g.greenhouseVentOpen);
                    audio.playLockpick();
                    setStatusToast(
                      g.greenhouseVentOpen
                        ? 'Форточка открыта: влага испаряется медленнее!'
                        : 'Форточка теплицы закрыта.'
                    );
                  }}
                  className={`px-3 py-2.5 rounded-lg border font-semibold cursor-pointer ${
                    greenhouseVentUI
                      ? 'bg-emerald-900/70 border-emerald-400 text-emerald-100'
                      : 'bg-[#0D120E] border-[#243326] text-[#BEB5A6] hover:bg-[#172119]'
                  }`}
                >
                  Форточка: {greenhouseVentUI ? 'ОТКРЫТА' : 'ЗАКРЫТА'}
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
                <button
                  onClick={() => {
                    if (stats.greenhouseFertilizer < 1) {
                      setStatusToast('Удобрение кончилось! Купи мешок за 30 ₽.');
                      return;
                    }
                    const g = gameStateRef.current;
                    g.greenhouseFertTimer = 45;
                    g.gardenPlots.forEach((p) => {
                      p.care = 100;
                    });
                    setGardenPlotsUI(g.gardenPlots.map((p) => ({ ...p })));
                    audio.playClayKnead(false);
                    setStats((s) => ({ ...s, greenhouseFertilizer: s.greenhouseFertilizer - 1 }));
                    setStatusToast('Внесено удобрение: ускорение роста ×2.1 на 45 сек!');
                  }}
                  className="px-3.5 py-2.5 rounded-lg bg-amber-800/80 hover:bg-amber-700 text-amber-50 font-semibold cursor-pointer"
                >
                  Внести удобрение (×2.1 рост · 45с · есть {stats.greenhouseFertilizer})
                </button>
                <button
                  onClick={() => {
                    if (stats.rubles < 30) return setStatusToast('Нужно 30 ₽ на удобрение.');
                    audio.playCash();
                    setStats((s) => ({
                      ...s,
                      rubles: s.rubles - 30,
                      greenhouseFertilizer: s.greenhouseFertilizer + 2,
                    }));
                    setStatusToast('Куплено +2 порции удобрения для теплицы (-30 ₽).');
                  }}
                  className="px-3.5 py-2.5 rounded-lg bg-[#1A241C] hover:bg-[#233126] border border-[#2C3E2F] font-semibold cursor-pointer"
                >
                  Купить удобрение (+2 шт.) — 30 ₽
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {gardenPlotsUI.map((slot, idx) => {
                  const stageLabel =
                    slot.stage === 0
                      ? 'Пустая грядка'
                      : slot.stage === 1
                        ? `Росток (${Math.round(slot.progress * 100)}%)`
                        : slot.stage === 2
                          ? `Куст растёт (${Math.round(slot.progress * 100)}%)`
                          : 'Созрела! (+2 сырья)';
                  return (
                    <div key={idx} className="p-3.5 rounded-lg bg-[#0D120E] border border-[#243326] space-y-2.5 text-xs">
                      <div className="flex items-center justify-between">
                        <span className="font-semibold text-[#F4EFE6]">Грядка #{idx + 1}</span>
                        <span className={slot.stage === 3 ? 'text-lime-400 font-semibold' : 'text-[#9E9486]'}>
                          {stageLabel}
                        </span>
                      </div>
                      <div className="space-y-1 text-[11px] text-[#9E9486]">
                        <div className="flex justify-between">
                          <span>Влага</span>
                          <span>{Math.round(slot.water)}%</span>
                        </div>
                        <div className="w-full h-1.5 rounded bg-[#18221A] overflow-hidden">
                          <div className="h-full bg-sky-500" style={{ width: `${Math.round(slot.water)}%` }} />
                        </div>
                        <div className="flex justify-between">
                          <span>Уход</span>
                          <span>{Math.round(slot.care)}%</span>
                        </div>
                        <div className="w-full h-1.5 rounded bg-[#18221A] overflow-hidden">
                          <div className="h-full bg-emerald-500" style={{ width: `${Math.round(slot.care)}%` }} />
                        </div>
                      </div>
                      {slot.stage === 0 && (
                        <button
                          onClick={() => handleGardenAction(idx, 'PLANT')}
                          className="w-full py-2 rounded bg-emerald-800 hover:bg-emerald-700 text-white font-semibold cursor-pointer"
                        >
                          Посадить семя (1 семя)
                        </button>
                      )}
                      {(slot.stage === 1 || slot.stage === 2) && (
                        <button
                          onClick={() => handleGardenAction(idx, 'WATER')}
                          className="w-full py-2 rounded bg-sky-800 hover:bg-sky-700 text-white font-semibold cursor-pointer"
                        >
                          Полить (+50% роста, 100% влага)
                        </button>
                      )}
                      {slot.stage === 3 && (
                        <button
                          onClick={() => handleGardenAction(idx, 'HARVEST')}
                          className="w-full py-2 rounded bg-[#E5A93C] hover:bg-[#D4972B] text-[#141210] font-bold cursor-pointer"
                        >
                          Собрать урожай (+2 сырья)
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>

              <button
                onClick={handlePressHashish}
                className="w-full py-2.5 rounded-lg bg-[#2E3824] hover:bg-[#3A472D] text-[#E9F2DD] text-xs font-semibold cursor-pointer"
              >
                Спрессовать гашиш на верстаке (2 сырья → 1 гашиш)
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Wagon Depot Uncle Armen Modal (Вагонное депо · Дядя Армен) */}
      {armenModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/75 flex items-center justify-center p-4">
          <div className="w-full max-w-lg rounded-xl border border-amber-800/60 bg-[#191410] text-[#EBE6DC] overflow-hidden">
            <div className="px-6 py-4 border-b border-[#33271D] flex items-center justify-between">
              <div className="flex items-center gap-2">
                <TrainFront className="w-5 h-5 text-[#E5A93C]" />
                <h2 className="font-display text-xl font-bold">Вагонное депо · Дядя Армен</h2>
              </div>
              <button onClick={() => setArmenModalOpen(false)} className="p-1.5 rounded hover:bg-[#2B2017] cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-6 space-y-4">
              <p className="text-sm text-[#DED6C8] p-3.5 rounded-lg bg-[#120E0B] border border-[#33271D] leading-relaxed">
                {armenReply}
              </p>
              <div className="flex items-center justify-between text-xs text-[#BEB5A6]">
                <span>У тебя гашиша: <strong className="text-[#E5A93C]">{stats.hashish} шт.</strong></span>
                <span>Семян конопли: <strong className="text-emerald-400">{stats.hempSeeds} шт.</strong></span>
                <span>Баланс: <strong className="text-[#E5A93C]">{stats.rubles} ₽</strong></span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
                <button
                  onClick={() => {
                    if (stats.hashish < 1) {
                      setArmenReply('«Брат, у тебя пусто! Иди на огород у дома, вырасти коноплю и спрессуй гашиш!»');
                      return;
                    }
                    audio.playCash();
                    setStats((s) => ({ ...s, hashish: s.hashish - 1, rubles: s.rubles + 350 }));
                    setArmenReply('«Вот это высший сорт! Держи честные 350 ₽, приноси ещё!»');
                    setStatusToast('Продал 1 гашиш Дяде Армену за 350 ₽!');
                  }}
                  className="px-3.5 py-2.5 rounded-lg bg-[#E5A93C] hover:bg-[#D4972B] text-[#141210] font-bold text-left cursor-pointer"
                >
                  Продать 1 гашиш → +350 ₽
                </button>
                <button
                  onClick={() => {
                    if (stats.hashish < 1) {
                      setArmenReply('«Нечего оптом сдавать, пустые карманы!»');
                      return;
                    }
                    const count = stats.hashish;
                    const earned = count * 350;
                    audio.playCash();
                    setStats((s) => ({ ...s, hashish: 0, rubles: s.rubles + earned }));
                    setArmenReply(`«Ого, целых ${count} шт.! Забираю всё за ${earned} ₽, уважаю!»`);
                    setStatusToast(`Продал всё (${count} гашиша) Дяде Армену за ${earned} ₽!`);
                  }}
                  className="px-3.5 py-2.5 rounded-lg bg-emerald-800 hover:bg-emerald-700 text-white font-semibold text-left cursor-pointer"
                >
                  Сдать весь гашиш ({stats.hashish * 350} ₽)
                </button>
                <button
                  onClick={() => {
                    if (stats.rubles < 45) {
                      setArmenReply('«Надо 45 ₽ за пару отборных семян!»');
                      return;
                    }
                    audio.playCash();
                    setStats((s) => ({ ...s, rubles: s.rubles - 45, hempSeeds: s.hempSeeds + 2 }));
                    setArmenReply('«Держи 2 элитных семечка! Сажай у дома в огород, поливай и неси урожай сюда.»');
                    setStatusToast('Купил 2 семени конопли у Дяди Армена (-45 ₽).');
                  }}
                  className="px-3.5 py-2.5 rounded-lg bg-[#24201A] hover:bg-[#302A22] font-medium text-left cursor-pointer"
                >
                  Купить 2 семени конопли — 45 ₽
                </button>
                <button
                  onClick={() =>
                    setArmenReply(
                      '«Депо за Сельпо тихое: сюда даже участковый Гриша редко заходит. Выращивай на огороде у дома (2 сырья = 1 гашиш) — всегда плачу 350 ₽!»'
                    )
                  }
                  className="px-3.5 py-2.5 rounded-lg border border-[#352F27] bg-[#141210] hover:bg-[#1E1A15] text-[#BEB5A6] text-left cursor-pointer"
                >
                  Спросить про депо и товар
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Forest Crocodile Den Modal (Притон с крокодилом в лесу · Сява) */}
      {pritonModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/75 flex items-center justify-center p-4">
          <div className="w-full max-w-lg rounded-xl border border-emerald-900/70 bg-[#121611] text-[#EBE6DC] overflow-hidden">
            <div className="px-6 py-4 border-b border-[#242E21] flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Flame className="w-5 h-5 text-orange-400" />
                <h2 className="font-display text-xl font-bold">Притон в лесу · Сява и Крокодил</h2>
              </div>
              <button onClick={() => setPritonModalOpen(false)} className="p-1.5 rounded hover:bg-[#1E261B] cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-6 space-y-4">
              <div className="p-3.5 rounded-lg bg-[#0D100C] border border-[#242E21] space-y-2">
                <p className="text-sm text-[#DED6C8] leading-relaxed">{syavaReply}</p>
                <div className="flex items-center justify-between text-xs">
                  <span className="text-emerald-400">
                    Статус крокодила: {stats.crocDefeated ? 'Повержен' : `Опасен (${crocHpUI}/140 HP)`}
                  </span>
                  <span className="font-mono text-[#E5A93C]">{stats.rubles} ₽</span>
                </div>
                {!stats.crocDefeated && (
                  <div className="w-full h-2 rounded-full bg-[#1C2419] overflow-hidden">
                    <div
                      className="h-full bg-emerald-500 transition-all"
                      style={{ width: `${Math.round((crocHpUI / 140) * 100)}%` }}
                    />
                  </div>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
                {!stats.crocDefeated && (
                  <button
                    onClick={() => {
                      if (stats.grechka < 1) {
                        setSyavaReply('«Нужна хотя бы 1 пачка гречки, чтобы задобрить крокодила!»');
                        return;
                      }
                      const g = gameStateRef.current;
                      g.crocCalmTimer = 45;
                      audio.playCrocSnap();
                      setStats((s) => ({
                        ...s,
                        grechka: s.grechka - 1,
                        luck: s.luck + 2,
                      }));
                      setSyavaReply('«Красава! Зверь наелся гречки и спит 45 секунд, можно спокойно ходить у болота!»');
                      setStatusToast('Крокодил успокоен гречкой на 45 секунд (+2 Удача)!');
                    }}
                    className="sm:col-span-2 px-3.5 py-2.5 rounded-lg bg-emerald-800 hover:bg-emerald-700 text-white font-semibold text-left cursor-pointer"
                  >
                    Покормить крокодила гречкой (успокоить на 45с · +2 Удача)
                  </button>
                )}

                <button
                  onClick={() => {
                    if (stats.rubles < 45) {
                      setSyavaReply('«45 ₽ давай за пачку девятки!»');
                      return;
                    }
                    audio.playCash();
                    setStats((s) => ({ ...s, rubles: s.rubles - 45, makarovAmmo: s.makarovAmmo + 8 }));
                    setSyavaReply('«На, держи 8 патронов 9мм к Макарову. Только возле моей хижины не пали!»');
                    setStatusToast('Куплено 8 патронов 9мм у Сявы в притоне (-45 ₽).');
                  }}
                  className="px-3.5 py-2.5 rounded-lg bg-[#20281E] hover:bg-[#2B3628] font-medium text-left cursor-pointer"
                >
                  8 патронов к ПМ (подпольно) — 45 ₽
                </button>

                <button
                  onClick={() => {
                    if (stats.rubles < 35) {
                      setSyavaReply('«35 ₽ за пару семян, дешевле только даром.»');
                      return;
                    }
                    audio.playCash();
                    setStats((s) => ({ ...s, rubles: s.rubles - 35, hempSeeds: s.hempSeeds + 2 }));
                    setSyavaReply('«Свежие лесные семена. Сажай в огороде у дома!»');
                    setStatusToast('Куплены 2 семени конопли у Сявы (-35 ₽).');
                  }}
                  className="px-3.5 py-2.5 rounded-lg bg-[#20281E] hover:bg-[#2B3628] font-medium text-left cursor-pointer"
                >
                  2 семени конопли — 35 ₽
                </button>

                <button
                  onClick={() => {
                    if (stats.rubles < 50) {
                      setSyavaReply('«Настойка стоит полтинник!»');
                      return;
                    }
                    audio.playHeal();
                    setStats((s) => ({
                      ...s,
                      rubles: s.rubles - 50,
                      hp: Math.min(s.maxHp, s.hp + 45),
                      luck: s.luck + 2,
                    }));
                    setSyavaReply('«Фирменная "Крокодиловка" на травах — бодрит лучше больницы!»');
                    setStatusToast('Выпил лесную настойку (+45 HP, +2 Удача)!');
                  }}
                  className="px-3.5 py-2.5 rounded-lg bg-[#3A281A] hover:bg-[#4D3522] text-[#FDE68A] font-semibold text-left cursor-pointer"
                >
                  Лесная настойка (+45 HP, +2 Удача) — 50 ₽
                </button>

                <button
                  onClick={() => {
                    const g = gameStateRef.current;
                    if (g.denStashLooted) {
                      setSyavaReply('«Заначку под печкой ты уже забрал, пусто там!»');
                      return;
                    }
                    g.denStashLooted = true;
                    audio.playCash();
                    setStats((s) => ({ ...s, nasvai: s.nasvai + 1, cigarettes: s.cigarettes + 3 }));
                    setSyavaReply('«Ладно, забирай заначку за печкой — там насвай и сигареты остались.»');
                    setStatusToast('Нашёл заначку в притоне: +1 Насвай и +3 Сигареты!');
                  }}
                  className="px-3.5 py-2.5 rounded-lg border border-[#2C3829] bg-[#161B15] hover:bg-[#1F271E] text-[#C8D4C4] text-left cursor-pointer"
                >
                  Проверить заначку за печкой
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Police Station SIZO Cell Modal (СИЗО с бомжами + Побег / Залог / Отсидка) */}
      {sizoModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/75 flex items-center justify-center p-4">
          <div className="w-full max-w-lg rounded-xl border border-slate-700 bg-[#12161E] text-[#EBE6DC] overflow-hidden">
            <div className="px-6 py-4 border-b border-[#232D3D] flex items-center justify-between">
              <div className="flex items-center gap-2">
                <ShieldAlert className="w-5 h-5 text-blue-400" />
                <h2 className="font-display text-xl font-bold">Полицейский участок · Камера СИЗО</h2>
              </div>
              <button onClick={() => setSizoModalOpen(false)} className="p-1.5 rounded hover:bg-[#1E2634] cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-6 space-y-4">
              <p className="text-sm text-[#CBD5E1] p-3.5 rounded-lg bg-[#0D1016] border border-[#232D3D]">
                {sizoDetaineeReply}
              </p>
              {sizoServeSecUI > 0 && (
                <div className="p-3 rounded-lg bg-blue-950/40 border border-blue-800/50 text-xs text-blue-200 flex items-center justify-between">
                  <span>Осталось до освобождения:</span>
                  <span className="font-mono font-bold text-sm">{sizoServeSecUI} сек.</span>
                </div>
              )}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
                <button
                  onClick={() => {
                    if (stats.rubles < 50) {
                      setSizoDetaineeReply('Дежурный: «Залог 50 ₽! Не хватает — крути отмычку или жди 10 секунд!»');
                      return;
                    }
                    audio.playCash();
                    audio.playLockpick();
                    const g = gameStateRef.current;
                    g.sizoDoorOpen = true;
                    g.policeDoorOpen = true;
                    g.inSizo = false;
                    g.sizoServeTimer = 0;
                    setStats((s) => ({ ...s, rubles: s.rubles - 50, wantedStars: 0 }));
                    setSizoModalOpen(false);
                    setStatusToast('Внёс залог 50 ₽ — решётка СИЗО открыта! Гуляй спокойно.');
                  }}
                  className="px-4 py-2.5 rounded-lg bg-[#E5A93C] hover:bg-[#D4972B] text-[#141210] font-bold text-left cursor-pointer"
                >
                  Внести залог — 50 ₽ (выйти сразу)
                </button>
                <button
                  onClick={() => {
                    setSizoModalOpen(false);
                    audio.playLockpick();
                    setLockTargetType('sizo');
                    setLockPins([1, 1, 1]);
                    setLockTarget([
                      1 + Math.floor(Math.random() * 5),
                      1 + Math.floor(Math.random() * 5),
                      1 + Math.floor(Math.random() * 5),
                    ]);
                    setLockHint('Подбери 3 штифта решётки СИЗО (1–5) или выбей дверь с ноги!');
                    setLockpickOpen(true);
                  }}
                  className="px-4 py-2.5 rounded-lg bg-sky-700 hover:bg-sky-600 text-white font-semibold text-left cursor-pointer"
                >
                  Взломать замок решётки отмычкой
                </button>
                <button
                  onClick={() => {
                    const g = gameStateRef.current;
                    g.sizoDoorOpen = true;
                    g.policeDoorOpen = true;
                    g.inSizo = false;
                    g.sizoServeTimer = 0;
                    audio.playLockpick();
                    setSizoModalOpen(false);
                    setStatusToast('Решётка СИЗО приоткрыта — выходи из участка!');
                  }}
                  className="px-4 py-2.5 rounded-lg bg-emerald-800 hover:bg-emerald-700 text-white font-semibold text-left cursor-pointer"
                >
                  {sizoServeSecUI > 0 ? 'Поддеть защёлку и выйти бесплатно' : 'Открыть решётку и выйти'}
                </button>
                <button
                  onClick={() => {
                    setSizoDetaineeReply(
                      'Бомж Толик в СИЗО: «Говорят, за Сельпо на трассе М-4 стоит брошенный ЗИЛ и девчонка знакомая стоит, сходи глянь!»'
                    );
                  }}
                  className="px-4 py-2.5 rounded-lg bg-[#1C222D] hover:bg-[#262E3D] text-[#E2E8F0] font-medium text-left cursor-pointer"
                >
                  Поболтать с бомжами в СИЗО
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Highway M-4 Girl NPC Modal */}
      {highwayGirlModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/75 flex items-center justify-center p-4">
          <div className="w-full max-w-lg rounded-xl border border-rose-800/60 bg-[#1B1316] text-[#EBE6DC] overflow-hidden">
            <div className="px-6 py-4 border-b border-[#342127] flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-rose-400" />
                <h2 className="font-display text-xl font-bold">Трасса М-4 · Девочка у заброшенного ЗИЛа</h2>
              </div>
              <button onClick={() => setHighwayGirlModalOpen(false)} className="p-1.5 rounded hover:bg-[#2A1B20] cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-6 space-y-4">
              <p className="text-sm text-[#F1DDE3] p-3.5 rounded-lg bg-[#130D0F] border border-[#342127]">
                {highwayGirlReply}
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
                <button
                  onClick={() => {
                    if (stats.rubles < 40) {
                      setHighwayGirlReply('«Хотя бы 40 ₽ на кофе у дальнобойщиков подкинь!»');
                      return;
                    }
                    audio.playCash();
                    setStats((s) => ({
                      ...s,
                      rubles: s.rubles - 40,
                      luck: s.luck + 3,
                      reputation: s.reputation + 5,
                    }));
                    setHighwayGirlReply('«Спасибо, милый! Удачи тебе в Камне на Оби (+3 Удачи, +5 Репутации)! Загляни в кабину того ЗИЛа рядом!»');
                    setStatusToast('Угостил девочку на трассе (-40 ₽): +3 Удачи и +5 Репутации!');
                  }}
                  className="px-4 py-2.5 rounded-lg bg-rose-700 hover:bg-rose-600 text-white font-semibold text-left cursor-pointer"
                >
                  Угостить на кофе (+3 Удача) — 40 ₽
                </button>
                <button
                  onClick={() => {
                    if (stats.grechka <= 0) {
                      setHighwayGirlReply('«У тебя ни одной пачки гречки нет, а жаль!»');
                      return;
                    }
                    audio.playCash();
                    setStats((s) => ({ ...s, grechka: s.grechka - 1, rubles: s.rubles + 110 }));
                    setHighwayGirlReply('«Ого, гречка с Сельпо? Держи 110 ₽ — пригодится тут на трассе!»');
                    setStatusToast('Продал пачку гречки на трассе М-4 (+110 ₽)!');
                  }}
                  className="px-4 py-2.5 rounded-lg bg-[#E5A93C] hover:bg-[#D4972B] text-[#141210] font-bold text-left cursor-pointer"
                >
                  Продать гречку (110 ₽) · Есть: {stats.grechka}
                </button>
                <button
                  onClick={() => {
                    setHighwayGirlReply('«Этот ЗИЛ без переднего колеса тут уже полгода ржавеет. Подойди к кабине [E] — водила там заначку забыл!»');
                  }}
                  className="sm:col-span-2 px-4 py-2.5 rounded-lg bg-[#291B1F] hover:bg-[#38252B] text-[#F1DDE3] font-medium text-center cursor-pointer"
                >
                  Расспросить про заброшенный грузовик
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Rescued Fox Fursuit Reward Modal (Sitting in Hideout Armchair!) */}
      {foxRewardModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/75 flex items-center justify-center p-4">
          <div className="w-full max-w-lg rounded-xl border border-pink-700/60 bg-[#1A1318] text-[#EBE6DC] overflow-hidden">
            <div className="px-6 py-4 border-b border-[#34212D] flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-pink-400" />
                <h2 className="font-display text-xl font-bold">Лис из Леониды (в кресле укрытия)</h2>
              </div>
              <button onClick={() => setFoxRewardModalOpen(false)} className="p-1.5 rounded hover:bg-[#2A1B24] cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-6 space-y-4">
              <p className="text-sm text-[#F3E2EC] p-3.5 rounded-lg bg-[#120D11] border border-[#34212D] leading-relaxed">
                Лис удобно устроился в деревянном кресле и снял тёплую маску: «Фух, от Гриши оторвались! Выбирай награду за спасение: пачка денег или мой кастомный Фурри ПП-90 с розовым бантом!»
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                <button
                  onClick={() => {
                    audio.playCash();
                    setStats((s) => ({
                      ...s,
                      rubles: s.rubles + 500,
                      foxRewardClaimed: true,
                      reputation: s.reputation + 20,
                    }));
                    setFoxRewardModalOpen(false);
                    setStatusToast('Лис выдал награду за спасение: +500 ₽ и +20 Репутации!');
                  }}
                  className="px-4 py-3 rounded-lg bg-[#E5A93C] hover:bg-[#D4972B] text-[#141210] font-bold cursor-pointer"
                >
                  Взять деньги (500 ₽)
                </button>
                <button
                  onClick={() => {
                    audio.playSquelch();
                    audio.playCash();
                    setStats((s) => ({
                      ...s,
                      ownedWeapons: s.ownedWeapons.includes('furry_smg') ? s.ownedWeapons : [...s.ownedWeapons, 'furry_smg'],
                      equippedWeapon: 'furry_smg',
                      smgAmmo: s.smgAmmo + 60,
                      foxRewardClaimed: true,
                      reputation: s.reputation + 25,
                    }));
                    setFoxRewardModalOpen(false);
                    setStatusToast('Получил кастомный Фурри ПП-90 (+60 патронов)! Зажимай [G] для очереди!');
                  }}
                  className="px-4 py-3 rounded-lg bg-pink-600 hover:bg-pink-500 text-white font-bold cursor-pointer"
                >
                  Взять Кастомный Фурри СМГ (+60 патр.)
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Abandoned School #0 Furry Otter «Чейз» Modal */}
      {chaseModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/75 flex items-center justify-center p-4">
          <div className="w-full max-w-lg rounded-xl border border-amber-700/60 bg-[#171512] text-[#EBE6DC] overflow-hidden">
            <div className="px-6 py-4 border-b border-[#2E2922] flex items-center justify-between">
              <div className="flex items-center gap-2">
                <BookOpen className="w-5 h-5 text-amber-400" />
                <h2 className="font-display text-xl font-bold">Заброшенная школа №0 · Выдра Чейз</h2>
              </div>
              <button onClick={() => setChaseModalOpen(false)} className="p-1.5 rounded hover:bg-[#25211B] cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-6 space-y-4">
              <p className="text-sm font-semibold text-[#FDE68A] p-4 rounded-lg bg-[#110F0D] border border-[#2E2922] leading-relaxed">
                Выдра Чейз (шипит из класса): «
                {chaseLineIdx % 2 === 0
                  ? 'Вы кто такие, я вас не звал, идите нахуй!'
                  : 'Иди нахуй, я твою мать ебал!'}
                »
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
                <button
                  onClick={() => setChaseLineIdx((i) => i + 1)}
                  className="px-4 py-2.5 rounded-lg bg-amber-800/80 hover:bg-amber-700 text-white font-semibold cursor-pointer"
                >
                  Попытаться ещё раз заговорить
                </button>
                <button
                  onClick={() => setChaseModalOpen(false)}
                  className="px-4 py-2.5 rounded-lg bg-[#24201A] hover:bg-[#302A22] font-medium cursor-pointer"
                >
                  Молча выйти из заброшенной школы
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Gypsy House Modal (Дом цыган на съезде с М-4) */}
      {gypsyModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/75 flex items-center justify-center p-4">
          <div className="w-full max-w-lg rounded-xl border border-amber-600/60 bg-[#1B1410] text-[#EBE6DC] overflow-hidden">
            <div className="px-6 py-4 border-b border-[#33251B] flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-[#E5A93C]" />
                <h2 className="font-display text-xl font-bold">Дом цыган · Барон Янко</h2>
              </div>
              <button onClick={() => setGypsyModalOpen(false)} className="p-1.5 rounded hover:bg-[#291E16] cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-6 space-y-4">
              <p className="text-sm text-[#DED6C8] p-3.5 rounded-lg bg-[#120D0A] border border-[#33251B] leading-relaxed">
                {gypsyReply}
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
                <button
                  onClick={() => {
                    if (stats.grechka <= 0) {
                      setGypsyReply('Барон Янко: «У тебя даже пачки гречки нет, золотой!»');
                      return;
                    }
                    audio.playCash();
                    setStats((s) => ({
                      ...s,
                      grechka: s.grechka - 1,
                      grechkaSold: s.grechkaSold + 1,
                      rubles: s.rubles + 115,
                    }));
                    setGypsyReply('Барон Янко: «Ай, спасибо! Держи 115 ₽ звонкой монетой!»');
                    setStatusToast('Продал гречку цыганам (+115 ₽)!');
                  }}
                  className="px-3.5 py-2.5 rounded-lg bg-[#E5A93C] hover:bg-[#D4972B] text-[#141210] font-bold text-left cursor-pointer"
                >
                  Продать гречку (115 ₽) · Есть: {stats.grechka}
                </button>
                <button
                  onClick={() => {
                    if (stats.rubles < 40) {
                      setGypsyReply('«Давай 40 ₽ за семена!»');
                      return;
                    }
                    audio.playCash();
                    setStats((s) => ({ ...s, rubles: s.rubles - 40, hempSeeds: s.hempSeeds + 2 }));
                    setGypsyReply('«Держи 2 отборных семечка, сажай в своей теплице!»');
                  }}
                  className="px-3.5 py-2.5 rounded-lg bg-emerald-800 hover:bg-emerald-700 text-white font-semibold text-left cursor-pointer"
                >
                  Купить 2 семени конопли — 40 ₽
                </button>
                <button
                  onClick={() => {
                    if (stats.rubles < 80) {
                      setGypsyReply('«Макар 9мм патроны по 80 ₽!»');
                      return;
                    }
                    audio.playCash();
                    setStats((s) => ({ ...s, rubles: s.rubles - 80, makarovAmmo: s.makarovAmmo + 10, smgAmmo: s.smgAmmo + 15 }));
                    setGypsyReply('«Вот тебе подпольный цинк: +10 к ПМ и +15 к Фурри СМГ!»');
                  }}
                  className="px-3.5 py-2.5 rounded-lg bg-[#24201A] hover:bg-[#302A22] font-medium text-left cursor-pointer"
                >
                  Взять патроны (+10 ПМ, +15 СМГ) — 80 ₽
                </button>
                <button
                  onClick={() => {
                    gameStateRef.current.gypsies.forEach((gp) => {
                      if (!gp.defeated) gp.hostile = true;
                    });
                    setGypsyModalOpen(false);
                    audio.playMeleeHit();
                    setStatusToast('Разозлил цыганский табор — они бегут за тобой!');
                  }}
                  className="px-3.5 py-2.5 rounded-lg bg-red-950/75 hover:bg-red-900 border border-red-700/50 text-red-200 font-semibold text-left cursor-pointer"
                >
                  Нагрубить табору (вызвать драку)
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Uncle Vasya's Separate Auto Repair Garage Modal */}
      {vasyaModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/75 flex items-center justify-center p-4">
          <div className="w-full max-w-lg rounded-xl border border-[#352F27] bg-[#191612] text-[#EBE6DC] overflow-hidden">
            <div className="px-6 py-4 border-b border-[#2C2721] flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Wrench className="w-5 h-5 text-[#E5A93C]" />
                <h2 className="font-display text-xl font-bold">Гараж Дяди Васи · Автосервис</h2>
              </div>
              <button onClick={() => setVasyaModalOpen(false)} className="p-1.5 rounded hover:bg-[#26211B] cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-6 space-y-4">
              <p className="text-sm text-[#DED6C8] p-3.5 rounded-lg bg-[#141210] border border-[#2C2721] leading-relaxed">
                {vasyaReply}
              </p>
              <div className="flex items-center justify-between text-xs text-[#9E9486]">
                <span>В кармане: {stats.rubles} ₽</span>
                <span>Ремкомплектов в багажнике: {stats.repairKits} шт.</span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
                <button
                  onClick={() => {
                    if (stats.rubles < 110) {
                      setVasyaReply('Дядя Вася: «Не хватает! Один ремкомплект стоит 110 ₽!»');
                      return;
                    }
                    audio.playCash();
                    setStats((s) => ({ ...s, rubles: s.rubles - 110, repairKits: s.repairKits + 1 }));
                    setVasyaReply('«Держи чемоданчик с ключами и прокладками! Используй на [X] если задымит!»');
                    setStatusToast('Куплен авто-ремкомплект (+1 шт.)!');
                  }}
                  className="px-3.5 py-2.5 rounded-lg bg-[#E5A93C] hover:bg-[#D4972B] text-[#141210] font-bold text-left cursor-pointer"
                >
                  Купить 1 ремкомплект — 110 ₽
                </button>
                <button
                  onClick={() => {
                    if (stats.rubles < 200) {
                      setVasyaReply('Дядя Вася: «На два комплекта нужно 200 ₽!»');
                      return;
                    }
                    audio.playCash();
                    setStats((s) => ({ ...s, rubles: s.rubles - 200, repairKits: s.repairKits + 2 }));
                    setVasyaReply('«Забирай сразу два набора со скидкой! Хватит даже после прилёта Шахеда!»');
                    setStatusToast('Куплено 2 авто-ремкомплекта (-200 ₽)!');
                  }}
                  className="px-3.5 py-2.5 rounded-lg bg-[#2E3824] hover:bg-[#3A472D] text-[#E9F2DD] font-semibold text-left cursor-pointer"
                >
                  Купить 2 ремкомплекта — 200 ₽
                </button>
                <button
                  onClick={() => {
                    const g = gameStateRef.current;
                    let key: VehicleKey | null = getVehicleKeyFromTransport(stats.transport);
                    if (!key) {
                      let best = 14.0;
                      ([
                        ['lada2107', g.lada2107Pos],
                        ['granta', g.ladaPos],
                        ['solaris', g.solarisPos],
                        ['niva', g.nivaPos],
                        ['bmw', g.bmwPos],
                        ['lanos', g.lanosPos],
                        ['vaz2109', g.vaz2109Pos],
                        ['vaz2110', g.vaz2110Pos],
                      ] as const).forEach(([k, p]) => {
                        const d = g.playerPos.distanceTo(p);
                        if (d < best) {
                          best = d;
                          key = k;
                        }
                      });
                    }
                    if (!key) {
                      setVasyaReply('Дядя Вася: «Подгони машину поближе к моему гаражу (в радиусе 14 м)!»');
                      return;
                    }
                    if (g.vehicles[key].hp >= 100) {
                      setVasyaReply('Дядя Вася: «Так тачка и так как новая (100% HP)!»');
                      return;
                    }
                    if (stats.rubles < 80) {
                      setVasyaReply('Дядя Вася: «Сварка и переборка движка стоят 80 ₽!»');
                      return;
                    }
                    g.vehicles[key].hp = 100;
                    audio.playRepairWrench();
                    setStats((s) => ({ ...s, rubles: s.rubles - 80 }));
                    setVasyaReply('«Готово! Выстучал капот, заменил свечи — 100% HP!»');
                    setStatusToast('Дядя Вася восстановил машину на 100% HP (-80 ₽)!');
                  }}
                  className="sm:col-span-2 px-3.5 py-2.5 rounded-lg bg-[#24201A] hover:bg-[#302A22] font-semibold text-left cursor-pointer"
                >
                  Починить ближайшую/текущую машину в гараже — 80 ₽
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Scarce-Fuel AZS Gas Station Modal */}
      {azsModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/82 flex items-center justify-center p-4">
          <div className="w-full max-w-lg rounded-xl border border-amber-500/40 bg-[#141210] text-[#EBE6DC] overflow-hidden shadow-2xl">
            <div className="px-6 py-4 border-b border-white/10 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Fuel className="w-5 h-5 text-amber-400" />
                <h2 className="font-display text-xl font-bold">АЗС «Нефть-Сельпо»</h2>
              </div>
              <button onClick={() => setAzsModalOpen(false)} className="p-1.5 rounded hover:bg-white/10 cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-6 space-y-4">
              <p className="text-sm text-[#DED6C8] p-3.5 rounded-lg bg-black/35 border border-white/10 leading-relaxed">
                {azsReply}
              </p>

              {/* AZS Tank Stock Progress & Tanker ETA */}
              <div className="p-3.5 rounded-lg bg-black/30 border border-white/10 space-y-2">
                <div className="flex items-center justify-between text-xs font-mono tabular-nums">
                  <span className={azsFuelStockUI <= 15 ? 'text-red-400 font-bold' : 'text-amber-300 font-semibold'}>
                    Резервуар АЗС: {azsFuelStockUI} / 120 л
                  </span>
                  <span className="text-[#A89F91]">
                    {azsFuelStockUI >= 120
                      ? 'Цистерна полная'
                      : `Бензовоз (+55 л): ${azsDeliveryEtaUI} с`}
                  </span>
                </div>
                <div className="w-full h-2 rounded-full bg-white/10 overflow-hidden">
                  <div
                    className={`h-full transition-all duration-300 ${
                      azsFuelStockUI <= 15 ? 'bg-red-500' : azsFuelStockUI <= 45 ? 'bg-amber-400' : 'bg-emerald-500'
                    }`}
                    style={{ width: `${Math.max(0, Math.min(100, (azsFuelStockUI / 120) * 100))}%` }}
                  />
                </div>
                <div className="flex items-center justify-between text-[11px] text-[#9E9486]">
                  <span>Подкачка: +0.45 л/с + рейс бензовоза каждые 60 с</span>
                  <span className="font-mono tabular-nums">3 ₽/л · {stats.rubles} ₽</span>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
                {[25, 100].map((reqLiters) => (
                  <button
                    key={reqLiters}
                    onClick={() => {
                      const g = gameStateRef.current;
                      let key: VehicleKey | null = getVehicleKeyFromTransport(stats.transport);
                      if (!key) {
                        let best = 14.0;
                        ([
                          ['lada2107', g.lada2107Pos],
                          ['granta', g.ladaPos],
                          ['solaris', g.solarisPos],
                          ['niva', g.nivaPos],
                          ['bmw', g.bmwPos],
                          ['lanos', g.lanosPos],
                          ['vaz2109', g.vaz2109Pos],
                          ['vaz2110', g.vaz2110Pos],
                        ] as const).forEach(([k, p]) => {
                          const d = g.playerPos.distanceTo(p);
                          if (d < best) {
                            best = d;
                            key = k;
                          }
                        });
                      }
                      if (!key) {
                        setAzsReply('Оператор АЗС: «Подъедь машиной ближе к колонке (в пределах 14 м)!»');
                        return;
                      }
                      const veh = g.vehicles[key];
                      const need = Math.max(0, veh.maxFuel - veh.fuel);
                      if (need < 1) {
                        setAzsReply('«Бак и так под завязку! Уступай колонку!»');
                        return;
                      }
                      if (g.azsFuelStock < 2) {
                        setAzsReply(`«Топливо закончилось! Подкачка идёт, а бензовоз приедет через ${azsDeliveryEtaUI} сек!»`);
                        return;
                      }
                      const pour = Math.floor(Math.min(reqLiters, need, g.azsFuelStock, Math.floor(stats.rubles / 3)));
                      if (pour <= 0) {
                        setAzsReply('«Не хватает рублей на литр (3 ₽/л)!»');
                        return;
                      }
                      const cost = pour * 3;
                      veh.fuel = Math.min(veh.maxFuel, veh.fuel + pour);
                      g.azsFuelStock = Math.max(0, g.azsFuelStock - pour);
                      setAzsFuelStockUI(Math.floor(g.azsFuelStock));
                      audio.playFuelPump();
                      setStats((s) => ({ ...s, rubles: s.rubles - cost }));
                      setAzsReply(`«Залили +${pour} л АИ-92 за ${cost} ₽! Бак: ${Math.round(veh.fuel)}/${veh.maxFuel} л.»`);
                      setStatusToast(`Заправлено +${pour} л бензина (-${cost} ₽)!`);
                    }}
                    className="px-3.5 py-2.5 rounded-lg bg-[#E5A93C] hover:bg-[#D4972B] text-[#141210] font-bold text-left cursor-pointer"
                  >
                    {reqLiters === 25 ? 'Залить по талону (+25 л · 75 ₽)' : 'Залить полный бак (3 ₽/л)'}
                  </button>
                ))}
              </div>

              {/* AZS Cashier Coffee & Hotdog Shop */}
              <div className="pt-3 border-t border-white/10 space-y-2">
                <div className="flex items-center gap-1.5 text-xs font-semibold text-amber-200">
                  <Coffee className="w-3.5 h-3.5 text-amber-400" />
                  <span>Мини-маркет на кассе АЗС</span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
                  <button
                    onClick={() => {
                      if (stats.rubles < 30) {
                        setAzsReply('Кассир: «Стакан свежего кофе стоит 30 ₽!»');
                        return;
                      }
                      audio.playSodaFizz();
                      setStats((s) => ({
                        ...s,
                        rubles: s.rubles - 30,
                        hp: Math.min(s.maxHp, s.hp + 18),
                        luck: s.luck + 1,
                      }));
                      setAzsReply('«Горячий эспрессо с кассы взбодрил! +18 HP и +1 Удача!»');
                      setStatusToast('Выпил кофе с АЗС (+18 HP, +1 Удача)!');
                    }}
                    className="px-3.5 py-2.5 rounded-lg bg-[#2A2218] hover:bg-[#3A2E20] border border-amber-700/40 text-amber-100 font-semibold text-left cursor-pointer"
                  >
                    Горячий кофе (+18 HP, +1 Удача) — 30 ₽
                  </button>
                  <button
                    onClick={() => {
                      if (stats.rubles < 55) {
                        setAzsReply('Кассир: «Французский хот-дог — 55 ₽!»');
                        return;
                      }
                      audio.playCash();
                      setStats((s) => ({
                        ...s,
                        rubles: s.rubles - 55,
                        hp: Math.min(s.maxHp, s.hp + 35),
                      }));
                      setAzsReply('«Хот-дог в тёплой булке готов! Восстановил +35 HP!»');
                      setStatusToast('Съел хот-дог на АЗС (+35 HP)!');
                    }}
                    className="px-3.5 py-2.5 rounded-lg bg-[#7F1D1D]/80 hover:bg-[#991B1B] text-white font-semibold text-left cursor-pointer"
                  >
                    Хот-дог с горчицей (+35 HP) — 55 ₽
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Small Walkable Town Bank («Села-дала Банк») Modal */}
      {bankModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/75 flex items-center justify-center p-4">
          <div className="w-full max-w-lg rounded-xl border border-emerald-700/60 bg-[#141816] text-[#EBE6DC] overflow-hidden">
            <div className="px-6 py-4 border-b border-[#26302B] flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Landmark className="w-5 h-5 text-emerald-400" />
                <h2 className="font-display text-xl font-bold">«Села-дала Банк» · Касса и Пенсии</h2>
              </div>
              <button onClick={() => setBankModalOpen(false)} className="p-1.5 rounded hover:bg-[#222B26] cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-6 space-y-4">
              <p className="text-sm text-[#DED6C8] p-3.5 rounded-lg bg-[#0F1311] border border-[#26302B] leading-relaxed">
                {bankReply}
              </p>
              <div className="flex items-center justify-between text-xs font-mono">
                <span>Наличные: {stats.rubles} ₽</span>
                <span className="text-emerald-400 font-bold">Счёт в банке: {stats.bankRubles} ₽</span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
                <button
                  onClick={() => {
                    if (stats.rubles < 100) {
                      setBankReply('Кассирша Зина: «Положить можно от 100 ₽!»');
                      return;
                    }
                    audio.playCash();
                    setStats((s) => ({ ...s, rubles: s.rubles - 100, bankRubles: s.bankRubles + 100 }));
                    setBankReply('«Приняли 100 ₽ на ваш счёт!»');
                  }}
                  className="px-3.5 py-2.5 rounded-lg bg-emerald-800 hover:bg-emerald-700 text-white font-semibold text-left cursor-pointer"
                >
                  Положить на счёт 100 ₽
                </button>
                <button
                  onClick={() => {
                    if (stats.bankRubles < 100) {
                      setBankReply('Кассирша Зина: «На вашем счёте меньше 100 ₽!»');
                      return;
                    }
                    audio.playCash();
                    setStats((s) => ({ ...s, bankRubles: s.bankRubles - 100, rubles: s.rubles + 100 }));
                    setBankReply('«Выдали 100 ₽ наличными!»');
                  }}
                  className="px-3.5 py-2.5 rounded-lg bg-[#24201A] hover:bg-[#302A22] font-semibold text-left cursor-pointer"
                >
                  Снять со счёта 100 ₽
                </button>
                <button
                  onClick={() => {
                    const g = gameStateRef.current;
                    if (g.bankRobbedTimer > 0) {
                      setBankReply(`«Касса пустая после налёта! Инкассатор приедет через ${Math.ceil(g.bankRobbedTimer)} сек.»`);
                      return;
                    }
                    g.bankRobbedTimer = 90;
                    audio.playBankAlarm();
                    audio.playCash();
                    setBankModalOpen(false);
                    setStats((s) => ({
                      ...s,
                      rubles: s.rubles + 420,
                      wantedStars: Math.min(5, Math.max(s.wantedStars + 2, 3)) as 0 | 1 | 2 | 3 | 4 | 5,
                    }));
                    setStatusToast('ОГРАБЛЕНИЕ БАНКА! Вытащил всю кассу (+420 ₽)! Сирена орёт (3★+ розыска)!');
                  }}
                  className="sm:col-span-2 px-3.5 py-2.5 rounded-lg bg-red-900/80 hover:bg-red-800 border border-red-600/60 text-red-100 font-bold text-left cursor-pointer"
                >
                  ОГРАБИТЬ КАССУ БАНКА (+420 ₽ · 3★+ розыск!)
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Street Snack Kiosk «Газява и Хрумки» Modal */}
      {kioskModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/75 flex items-center justify-center p-4">
          <div className="w-full max-w-lg rounded-xl border border-cyan-700/60 bg-[#15181C] text-[#EBE6DC] overflow-hidden">
            <div className="px-6 py-4 border-b border-[#272D35] flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Store className="w-5 h-5 text-cyan-400" />
                <h2 className="font-display text-xl font-bold">Киоск «Газява и Хрумки»</h2>
              </div>
              <button onClick={() => setKioskModalOpen(false)} className="p-1.5 rounded hover:bg-[#232930] cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-6 space-y-4">
              <p className="text-sm text-[#DED6C8] p-3.5 rounded-lg bg-[#101316] border border-[#272D35] leading-relaxed">
                {kioskReply}
              </p>
              <div className="flex items-center justify-between text-xs text-[#9E9486]">
                <span>Наличные: {stats.rubles} ₽</span>
                <span>В сумке: Газява ({stats.gazava}) · Хрумки ({stats.khrumki})</span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
                <button
                  onClick={() => {
                    if (stats.rubles < 35) {
                      setKioskReply('«Газява по 35 ₽, подкопи мелочи!»');
                      return;
                    }
                    audio.playSodaFizz();
                    setStats((s) => ({ ...s, rubles: s.rubles - 35, gazava: s.gazava + 1 }));
                    setKioskReply('«Вот холодная газява с пузырьками! Восстановит +18 HP!»');
                    setStatusToast('Куплена Газява (-35 ₽)!');
                  }}
                  className="px-3.5 py-2.5 rounded-lg bg-cyan-800 hover:bg-cyan-700 text-white font-semibold text-left cursor-pointer"
                >
                  Купить Газяву (+18 HP) — 35 ₽
                </button>
                <button
                  onClick={() => {
                    if (stats.rubles < 45) {
                      setKioskReply('«Хрумки по 45 ₽!»');
                      return;
                    }
                    audio.playCash();
                    setStats((s) => ({ ...s, rubles: s.rubles - 45, khrumki: s.khrumki + 1 }));
                    setKioskReply('«Свежая пачка хрумок со вкусом сметаны! Даст +25 HP!»');
                    setStatusToast('Куплены Хрумки (-45 ₽)!');
                  }}
                  className="px-3.5 py-2.5 rounded-lg bg-amber-700 hover:bg-amber-600 text-white font-semibold text-left cursor-pointer"
                >
                  Купить Хрумки (+25 HP) — 45 ₽
                </button>
                <button
                  onClick={() => {
                    if (stats.rubles < 55) {
                      setKioskReply('«Шайба снюса — 55 ₽, копи монеты!»');
                      return;
                    }
                    audio.playCash();
                    setStats((s) => ({ ...s, rubles: s.rubles - 55, snus: s.snus + 1 }));
                    setKioskReply('«Вот мятная шайба снюса! Вкинуться можно кнопкой [N]!»');
                    setStatusToast('Куплен снюс (-55 ₽)! Нажми [N], чтобы вкинуться!');
                  }}
                  className="px-3.5 py-2.5 rounded-lg bg-emerald-800 hover:bg-emerald-700 text-white font-semibold text-left cursor-pointer"
                >
                  Купить снюс (1 шайба) — 55 ₽
                </button>
                <button
                  onClick={() => {
                    if (stats.rubles < 70) {
                      setKioskReply('«Комбо стоит 70 ₽!»');
                      return;
                    }
                    audio.playSodaFizz();
                    setStats((s) => ({ ...s, rubles: s.rubles - 70, gazava: s.gazava + 1, khrumki: s.khrumki + 1 }));
                    setKioskReply('«Сладкий набор «Газява + Хрумки» со скидкой! Приятного аппетита!»');
                    setStatusToast('Куплено комбо Газява + Хрумки (-70 ₽)!');
                  }}
                  className="px-3.5 py-2.5 rounded-lg bg-[#E5A93C] hover:bg-[#D4972B] text-[#141210] font-bold text-left cursor-pointer"
                >
                  Взять комбо: Газява + Хрумки (выгода!) — 70 ₽
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Uncle Vitya's Shawarma Stand («Шаурмечная у Дяди Вити» в Пролетарке) Modal */}
      {vityaModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/75 flex items-center justify-center p-4">
          <div className="w-full max-w-lg rounded-xl border border-amber-700/60 bg-[#181410] text-[#EBE6DC] overflow-hidden shadow-2xl">
            <div className="px-6 py-4 border-b border-[#2F271F] flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Store className="w-5 h-5 text-[#E5A93C]" />
                <h2 className="font-display text-xl font-bold">Шаурмечная у Дяди Вити · Пролетарка</h2>
              </div>
              <button onClick={() => setVityaModalOpen(false)} className="p-1.5 rounded hover:bg-[#2A221B] cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-6 space-y-4">
              <p className="text-sm text-[#DED6C8] p-3.5 rounded-lg bg-[#110E0B] border border-[#2F271F] leading-relaxed">
                {vityaReply}
              </p>
              <div className="flex items-center justify-between text-xs text-[#9E9486]">
                <span>Наличные: {stats.rubles} ₽</span>
                <span>В сумке: Снюс ({stats.snus}) · Газява ({stats.gazava})</span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
                <button
                  onClick={() => {
                    if (stats.rubles < 75) {
                      setVityaReply('Дядя Витя: «За сочную шаурму в лаваше надо 75 ₽!»');
                      return;
                    }
                    audio.playCash();
                    setStats((s) => ({
                      ...s,
                      rubles: s.rubles - 75,
                      hp: Math.min(s.maxHp, s.hp + 55),
                      luck: s.luck + 1,
                    }));
                    setVityaReply('«Держи горячую с чесночным соусом и маринованным лучком! +55 HP и +1 Удача!»');
                    setStatusToast('Съел шаурму от Дяди Вити (+55 HP, +1 Удача)!');
                  }}
                  className="px-3.5 py-2.5 rounded-lg bg-[#E5A93C] hover:bg-[#D4972B] text-[#141210] font-bold text-left cursor-pointer"
                >
                  Шаурма от Дяди Вити (+55 HP, +1 Удача) — 75 ₽
                </button>
                <button
                  onClick={() => {
                    if (stats.rubles < 35) {
                      setVityaReply('Дядя Витя: «Газява из холодильника — 35 ₽!»');
                      return;
                    }
                    audio.playSodaFizz();
                    setStats((s) => ({ ...s, rubles: s.rubles - 35, gazava: s.gazava + 1 }));
                    setVityaReply('«Возьми ледяную газяву запить шавуху!»');
                    setStatusToast('Куплена Газява у Дяди Вити (-35 ₽)!');
                  }}
                  className="px-3.5 py-2.5 rounded-lg bg-cyan-900 hover:bg-cyan-800 text-white font-semibold text-left cursor-pointer"
                >
                  Купить Газяву (+18 HP) — 35 ₽
                </button>
                <button
                  onClick={() => {
                    if (stats.rubles < 55) {
                      setVityaReply('Дядя Витя: «Шайба крепкого снюса — 55 ₽!»');
                      return;
                    }
                    audio.playCash();
                    setStats((s) => ({ ...s, rubles: s.rubles - 55, snus: s.snus + 1 }));
                    setVityaReply('«Держи шайбу, только не переборщи! Вкинуться можно на [N]!»');
                    setStatusToast('Куплен снюс у Дяди Вити (-55 ₽)!');
                  }}
                  className="px-3.5 py-2.5 rounded-lg bg-emerald-800 hover:bg-emerald-700 text-white font-semibold text-left cursor-pointer"
                >
                  Купить снюс (1 шайба) — 55 ₽
                </button>
                <button
                  onClick={() => {
                    setVityaReply(
                      '«У меня за сквером своя хата, чёрный Daewoo Lanos у калитки и ровно 2 гектара поля! А ниже по улице братья армяне с гнилой девяткой и десяткой «4К» — у них из салона «Пыяла» качает!»'
                    );
                  }}
                  className="px-3.5 py-2.5 rounded-lg bg-[#24201A] hover:bg-[#302A22] font-semibold text-left cursor-pointer"
                >
                  Расспросить про Пролетарку и Ланос
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Village Concert Arena & Noggano («Застрахуй братуху») Modal */}
      {arenaModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/82 flex items-center justify-center p-4">
          <div className="w-full max-w-lg rounded-xl border border-amber-500/45 bg-[#141210] text-[#EBE6DC] overflow-hidden shadow-2xl">
            <div className="px-6 py-4 border-b border-white/10 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Music className="w-5 h-5 text-[#E5A93C]" />
                <h2 className="font-display text-xl font-bold">Деревенская арена · Концерт Ноггано</h2>
              </div>
              <button onClick={() => setArenaModalOpen(false)} className="p-1.5 rounded hover:bg-white/10 cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-6 space-y-4">
              <p className="text-sm text-[#FDE68A] p-3.5 rounded-lg bg-black/35 border border-white/10 leading-relaxed font-medium">
                Ноггано со сцены: «Застрахуй братуху, застрахуй! Камень на Оби, качаем софиты — а у края сцены ждёт золотая BMW M5 E60!»
              </p>

              {/* Active Track & Synchronized Lyric Readout */}
              <div className="p-3.5 rounded-lg bg-amber-950/35 border border-amber-500/30 space-y-1.5">
                <div className="text-[11px] uppercase tracking-wider text-[#A89F91]">
                  {nogganoTrackNameUI
                    ? `Пользовательский MP3/WAV: ${nogganoTrackNameUI}`
                    : 'Режим концерта · «Застрахуй братуху» (90 BPM + живой MC)'}
                </div>
                <div className="text-sm font-semibold text-[#FDE68A]">
                  {nogganoTrackNameUI
                    ? nogganoPlayingUI
                      ? `Играет вживую со сцены (${nogganoTrackNameUI})`
                      : 'Трек загружен — нажми «Врубить»!'
                    : nogganoLyricUI}
                </div>
              </div>

              {/* Upload Real Audio File (.mp3 / .wav / .ogg) saved in browser storage */}
              <div className="flex flex-wrap items-center gap-2 pt-1">
                <label className="flex-1 min-w-[210px] px-3.5 py-2.5 rounded-lg bg-white/6 hover:bg-white/12 border border-white/15 text-xs font-medium inline-flex items-center gap-2 cursor-pointer">
                  <Upload className="w-4 h-4 text-[#E5A93C] shrink-0" />
                  <span className="truncate">Загрузить свой MP3/WAV («Застрахуй братуху»)</span>
                  <input
                    type="file"
                    accept="audio/*"
                    className="hidden"
                    onChange={async (e) => {
                      const file = e.target.files?.[0];
                      if (!file) return;
                      const savedName = await audio.setCustomNogganoTrack(file);
                      gameStateRef.current.nogganoAutoMuted = false;
                      audio.toggleNogganoConcert(true);
                      setNogganoPlayingUI(true);
                      setNogganoTrackNameUI(savedName);
                      setStatusToast(`На сцене играет «${savedName}»!`);
                      e.target.value = '';
                    }}
                  />
                </label>
                {nogganoTrackNameUI && (
                  <button
                    onClick={async () => {
                      await audio.clearCustomNogganoTrack();
                      setNogganoTrackNameUI(null);
                      setStatusToast('Вернули встроенный 90 BPM концертный бит.');
                    }}
                    title="Удалить загруженный файл и вернуть встроенный бит"
                    className="px-3 py-2.5 rounded-lg bg-red-950/60 hover:bg-red-900/75 border border-red-700/50 text-red-200 text-xs font-medium inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Сбросить</span>
                  </button>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs pt-1">
                <button
                  onClick={() => {
                    const next = audio.toggleNogganoConcert();
                    gameStateRef.current.nogganoAutoMuted = !next;
                    setNogganoPlayingUI(next);
                    setStatusToast(next ? 'Ноггано включил «Застрахуй братуху»!' : 'Концерт на паузе.');
                  }}
                  className="px-3.5 py-2.5 rounded-lg bg-[#E5A93C] hover:bg-[#D4972B] text-[#141210] font-bold text-left cursor-pointer"
                >
                  {nogganoPlayingUI ? 'Выключить трек концерта' : 'Врубить «Застрахуй братуху»!'}
                </button>
                <button
                  onClick={() => setArenaModalOpen(false)}
                  className="px-3.5 py-2.5 rounded-lg bg-white/8 hover:bg-white/15 border border-white/10 font-semibold text-left cursor-pointer"
                >
                  Отойти к золотой BMW M5 E60
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Lake Pier Fishing Modal */}
      {fishingModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4">
          <div className="w-full max-w-md rounded-xl border border-sky-700/60 bg-[#0F171E] text-[#E2E8F0] overflow-hidden shadow-2xl">
            <div className="px-6 py-4 border-b border-sky-900/50 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Fish className="w-5 h-5 text-sky-400" />
                <h2 className="font-display text-xl font-bold">Карповое озеро · Рыбалка</h2>
              </div>
              <button
                onClick={() => {
                  setFishingModalOpen(false);
                  setFishingStage('IDLE');
                  setFishingCatch(null);
                }}
                className="p-1.5 rounded hover:bg-sky-900/40 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-6 space-y-4 text-xs">
              <div className="p-4 rounded-xl bg-[#091016] border border-sky-900/50 text-center space-y-2">
                {fishingStage === 'IDLE' && (
                  <>
                    <div className="text-sm font-semibold text-sky-200">Тихая гладь озера у новых коттеджей</div>
                    <p className="text-[#94A3B8]">
                      Закинь поплавочную удочку, дождись поклёвки и вовремя подсеки улов! Рыбу можно забрать в садок или продать прямо у берега.
                    </p>
                  </>
                )}
                {fishingStage === 'WAITING' && (
                  <>
                    <div className="text-sm font-semibold text-amber-300">Поплавок на воде... жди поклёвку!</div>
                    <p className="text-[#94A3B8]">Не отпускай глаз с воды — сейчас дёрнет.</p>
                  </>
                )}
                {fishingStage === 'BITING' && (
                  <>
                    <div className="text-base font-bold text-emerald-400">КЛЮЁТ! ПОДСЕКАЙ!</div>
                    <p className="text-amber-200">Жми кнопку ниже, пока рыба не сорвалась!</p>
                  </>
                )}
                {fishingStage === 'CAUGHT' && fishingCatch && (
                  <>
                    {fishingCatch === 'BOOT' ? (
                      <>
                        <div className="text-base font-bold text-amber-300">Попался старый резиновый сапог!</div>
                        <p className="text-[#94A3B8]">Видимо, кто-то утопил после рыбалки. Повезёт в следующий заброс!</p>
                      </>
                    ) : (
                      <>
                        <div className="text-base font-bold text-emerald-300">Улов: {fishingCatch.name}!</div>
                        <p className="text-[#CBD5E1]">
                          Вес: {fishingCatch.weight} · Редкость: {fishingCatch.rarity} · Сытость: +{fishingCatch.healHp} HP · Цена: {fishingCatch.sellPrice} ₽
                        </p>
                      </>
                    )}
                  </>
                )}
              </div>

              {fishingStage === 'IDLE' && (
                <button
                  onClick={() => {
                    audio.playSplash(0.5);
                    setFishingCatch(null);
                    setFishingStage('WAITING');
                  }}
                  className="w-full py-3 rounded-lg bg-sky-600 hover:bg-sky-500 text-white font-bold cursor-pointer text-sm"
                >
                  Закинуть удочку в озеро
                </button>
              )}

              {fishingStage === 'BITING' && (
                <button
                  onClick={() => {
                    const roll = Math.random();
                    let caught: (typeof FISH_CATALOG)[number] | 'BOOT';
                    if (roll < 0.1) caught = 'BOOT';
                    else if (roll < 0.45) caught = FISH_CATALOG[0];
                    else if (roll < 0.72) caught = FISH_CATALOG[1];
                    else if (roll < 0.9) caught = FISH_CATALOG[2];
                    else caught = FISH_CATALOG[3];

                    audio.playSplash(0.8);
                    setFishingCatch(caught);
                    setFishingStage('CAUGHT');
                    if (caught !== 'BOOT') {
                      setStats((s) => ({
                        ...s,
                        totalFishCaught: s.totalFishCaught + 1,
                        fishInventory: {
                          ...s.fishInventory,
                          [caught.key]: (s.fishInventory[caught.key] || 0) + 1,
                        },
                      }));
                      setStatusToast(`Вытянул: ${caught.name} (${caught.weight})! Уже в садке!`);
                    } else {
                      setStatusToast('Вытащил со дна старый сапог!');
                    }
                  }}
                  className="w-full py-3 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-[#09120E] font-extrabold cursor-pointer text-sm"
                >
                  ПОДСЕЧЬ И ТАЩИТЬ!
                </button>
              )}

              {fishingStage === 'CAUGHT' && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {fishingCatch && fishingCatch !== 'BOOT' && (
                    <button
                      onClick={() => {
                        audio.playCash();
                        const price = fishingCatch.sellPrice;
                        setStats((s) => ({
                          ...s,
                          rubles: s.rubles + price,
                          fishInventory: {
                            ...s.fishInventory,
                            [fishingCatch.key]: Math.max(0, (s.fishInventory[fishingCatch.key] || 0) - 1),
                          },
                        }));
                        setStatusToast(`Продал ${fishingCatch.name} дачникам у коттеджа (+${price} ₽)!`);
                        setFishingStage('IDLE');
                        setFishingCatch(null);
                      }}
                      className="py-2.5 px-3 rounded-lg bg-[#E5A93C] hover:bg-[#D4972B] text-[#141210] font-bold cursor-pointer"
                    >
                      Продать у коттеджа (+{fishingCatch.sellPrice} ₽)
                    </button>
                  )}
                  <button
                    onClick={() => {
                      setFishingStage('IDLE');
                      setFishingCatch(null);
                    }}
                    className={`py-2.5 px-3 rounded-lg bg-sky-700 hover:bg-sky-600 text-white font-semibold cursor-pointer ${
                      !fishingCatch || fishingCatch === 'BOOT' ? 'sm:col-span-2' : ''
                    }`}
                  >
                    {fishingCatch === 'BOOT' ? 'Закинуть ещё раз' : 'Оставить в садке и ловить дальше'}
                  </button>
                </div>
              )}

              <div className="text-[11px] text-[#94A3B8] flex items-center justify-between pt-1">
                <span>Всего поймано за игру: {stats.totalFishCaught}</span>
                <span>В садке: {Object.values(stats.fishInventory).reduce((a, b) => a + b, 0)} шт.</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Underground Garage Black-Market Ammo Modal («БК» · Крот) */}
      {undergroundModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/82 flex items-center justify-center p-4">
          <div className="w-full max-w-lg rounded-xl border border-red-800/60 bg-[#141010] text-[#EBE6DC] overflow-hidden shadow-2xl">
            <div className="px-6 py-4 border-b border-red-950/60 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Lock className="w-5 h-5 text-red-400" />
                <h2 className="font-display text-xl font-bold">Подпольный гараж «БК» · Барыга Крот</h2>
              </div>
              <button onClick={() => setUndergroundModalOpen(false)} className="p-1.5 rounded hover:bg-white/10 cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-6 space-y-4 text-xs">
              <p className="text-sm text-[#DED6C8] p-3.5 rounded-lg bg-black/40 border border-red-950/50 leading-relaxed">
                {undergroundReply}
              </p>

              <div className="p-3 rounded-lg bg-black/30 border border-white/10 flex flex-wrap items-center justify-between gap-2 font-mono tabular-nums">
                <span>В кармане: {stats.rubles} ₽</span>
                <span>
                  ПМ: {stats.makarovMag}/{stats.makarovAmmo} · ПП-90: {stats.smgMag}/{stats.smgAmmo}
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <button
                  onClick={() => {
                    if (stats.rubles < 65) return setUndergroundReply('Крот: «За пачку 16 патр. 9мм нужно 65 ₽!»');
                    audio.playCash();
                    setStats((s) => ({ ...s, rubles: s.rubles - 65, makarovAmmo: s.makarovAmmo + 16 }));
                    setUndergroundReply('«Отсыпал +16 латунных для ПМ Макарова!»');
                    setStatusToast('Куплено +16 патронов к ПМ (-65 ₽)!');
                  }}
                  className="px-3.5 py-2.5 rounded-lg bg-[#2B2118] hover:bg-[#3A2C20] border border-amber-700/40 text-amber-100 font-semibold text-left cursor-pointer"
                >
                  16 патронов для ПМ Макаров — 65 ₽
                </button>
                <button
                  onClick={() => {
                    if (stats.rubles < 95) return setUndergroundReply('Крот: «Цинк 30 патр. на ПП-90 стоит 95 ₽!»');
                    audio.playCash();
                    setStats((s) => ({ ...s, rubles: s.rubles - 95, smgAmmo: s.smgAmmo + 30 }));
                    setUndergroundReply('«Полный рожок +30 патр. на твой ПП-90! Береги ствол от Гриши!»');
                    setStatusToast('Куплено +30 патронов для ПП-90 (-95 ₽)!');
                  }}
                  className="px-3.5 py-2.5 rounded-lg bg-pink-950/75 hover:bg-pink-900 border border-pink-700/50 text-pink-100 font-semibold text-left cursor-pointer"
                >
                  30 патронов для Фурри ПП-90 — 95 ₽
                </button>
                <button
                  onClick={() => {
                    if (stats.rubles < 35) return setUndergroundReply('Крот: «Заряженная обойма стоит 35 ₽!»');
                    audio.playReload();
                    setStats((s) => ({
                      ...s,
                      rubles: s.rubles - 35,
                      makarovMag: MAX_MAKAROV_MAG,
                      smgMag: s.ownedWeapons.includes('furry_smg') ? MAX_SMG_MAG : s.smgMag,
                    }));
                    setUndergroundReply('«Забил свежие обоймы до упора! Можешь стрелять без перезарядки!»');
                    setStatusToast('Обоймы заряжены на максимум (-35 ₽)!');
                  }}
                  className="px-3.5 py-2.5 rounded-lg bg-[#24201A] hover:bg-[#302A22] font-semibold text-left cursor-pointer"
                >
                  Зарядить обоймы до полной — 35 ₽
                </button>
                <button
                  disabled={stats.apRoundsUnlocked}
                  onClick={() => {
                    if (stats.apRoundsUnlocked) return;
                    if (stats.rubles < 180) return setUndergroundReply('Крот: «Бронебойки со стальным сердечником — 180 ₽!»');
                    audio.playCash();
                    setStats((s) => ({ ...s, rubles: s.rubles - 180, apRoundsUnlocked: true }));
                    setUndergroundReply('«Теперь все твои выстрелы с ПМ и ПП-90 бьют на +25% больнее!»');
                    setStatusToast('Бронебойные патроны куплены (+25% урона пулям)!');
                  }}
                  className="px-3.5 py-2.5 rounded-lg bg-red-900/80 hover:bg-red-800 disabled:opacity-45 border border-red-600/50 text-red-100 font-bold text-left cursor-pointer"
                >
                  {stats.apRoundsUnlocked ? 'Бронебойки куплены (+25% урона)' : 'Бронебойный заряд (+25% урон) — 180 ₽'}
                </button>
                {!stats.ownedWeapons.includes('makarov') && (
                  <button
                    onClick={() => {
                      if (stats.rubles < 220) return setUndergroundReply('Крот: «Ствол без номеров — 220 ₽!»');
                      audio.playCash();
                      setStats((s) => ({
                        ...s,
                        rubles: s.rubles - 220,
                        ownedWeapons: [...s.ownedWeapons, 'makarov'],
                        equippedWeapon: 'makarov',
                        makarovMag: MAX_MAKAROV_MAG,
                        makarovAmmo: s.makarovAmmo + 8,
                      }));
                      setUndergroundReply('«Держи чистый ПМ Макаров + полная обойма. Номера спилены!»');
                      setStatusToast('Куплен ПМ Макаров в подполье (-220 ₽)!');
                    }}
                    className="sm:col-span-2 px-3.5 py-2.5 rounded-lg bg-[#E5A93C] hover:bg-[#D4972B] text-[#141210] font-bold text-left cursor-pointer"
                  >
                    Купить ПМ Макаров без номеров (+обойма) — 220 ₽
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Car Wash & Banshee Beige Cat Fursuit Modal */}
      {carWashModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4">
          <div className="w-full max-w-lg rounded-xl border border-amber-500/45 bg-[#171411] text-[#EBE6DC] overflow-hidden shadow-2xl">
            <div className="px-6 py-4 border-b border-white/10 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <SprayCan className="w-5 h-5 text-amber-300" />
                <h2 className="font-display text-xl font-bold">Автомойка «Кот-Блеск» · Банши</h2>
              </div>
              <button onClick={() => setCarWashModalOpen(false)} className="p-1.5 rounded hover:bg-white/10 cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-6 space-y-4 text-xs">
              <p className="text-sm text-[#FDE68A] p-3.5 rounded-lg bg-black/40 border border-amber-700/35 leading-relaxed">
                {carWashReply}
              </p>

              <div className="grid grid-cols-3 gap-2 text-center font-mono tabular-nums">
                <div className="p-2.5 rounded-lg bg-black/30 border border-white/10">
                  <div className="text-[11px] text-[#9E9486]">Грязь машины</div>
                  <div className="text-sm font-bold text-amber-300">{Math.round(stats.carDirt)}%</div>
                </div>
                <div className="p-2.5 rounded-lg bg-black/30 border border-white/10">
                  <div className="text-[11px] text-[#9E9486]">Смен отработано</div>
                  <div className="text-sm font-bold text-emerald-400">{stats.carsWashed}</div>
                </div>
                <div className="p-2.5 rounded-lg bg-black/30 border border-white/10">
                  <div className="text-[11px] text-[#9E9486]">Талон мойки</div>
                  <div className="text-sm font-bold text-sky-300">{stats.freeWashCredit ? 'Бесплатно!' : '50 ₽'}</div>
                </div>
              </div>

              <button
                onClick={() => {
                  if (!stats.freeWashCredit && stats.rubles < 50) {
                    setCarWashReply('Банши: «Мяу, обычная мойка с воском стоит 50 ₽ — или отработай смену, получишь талон бесплатно!»');
                    return;
                  }
                  audio.playCarWashSpray();
                  gameStateRef.current.carWashAnimTimer = 5.0;
                  gameStateRef.current.carDirtAccum = 0;
                  setStats((s) => ({
                    ...s,
                    rubles: s.freeWashCredit ? s.rubles : s.rubles - 50,
                    freeWashCredit: false,
                    carDirt: 0,
                  }));
                  setCarWashReply('Банши (мурчит): «Щётки включены! Кузов сияет как новый — грязь 0%!»');
                  setStatusToast('Машина отмыта до блеска на мойке Банши (0% грязи)!');
                }}
                className="w-full py-2.5 px-4 rounded-lg bg-sky-700 hover:bg-sky-600 text-white font-bold cursor-pointer"
              >
                {stats.freeWashCredit
                  ? 'Помыть машину по бесплатному талону (0 ₽)'
                  : 'Помыть машину с пеной и воском — 50 ₽'}
              </button>

              {/* 3-Step Interactive Car Wash Job Minigame */}
              <div className="p-4 rounded-xl bg-black/35 border border-amber-700/35 space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-[#F4EFE6]">Подработка у Банши: Смена автомойщика</span>
                  <span className="font-mono text-emerald-400 font-bold">+120 ₽ + Талон</span>
                </div>
                <div className="grid grid-cols-3 gap-1.5 text-[11px] text-center">
                  <div className={`py-1 rounded ${carWashShiftStep >= 1 ? 'bg-emerald-700 text-white' : 'bg-white/5 text-[#9E9486]'}`}>
                    1. Нанести пену
                  </div>
                  <div className={`py-1 rounded ${carWashShiftStep >= 2 ? 'bg-emerald-700 text-white' : 'bg-white/5 text-[#9E9486]'}`}>
                    2. Щётки и пороги
                  </div>
                  <div className={`py-1 rounded ${carWashShiftStep >= 3 ? 'bg-emerald-700 text-white' : 'bg-white/5 text-[#9E9486]'}`}>
                    3. Смыть и натереть
                  </div>
                </div>
                <button
                  onClick={() => {
                    audio.playCarWashSpray();
                    if (carWashShiftStep < 2) {
                      const next = carWashShiftStep + 1;
                      setCarWashShiftStep(next);
                      setCarWashReply(
                        next === 1
                          ? 'Банши: «Отличная густая пена! Теперь пройдись щётками по аркам и порогам!»'
                          : 'Банши: «Зеркально! Остался последний этап — сбей пену водой и протри стёкла!»'
                      );
                    } else {
                      gameStateRef.current.carWashAnimTimer = 3.5;
                      audio.playCash();
                      audio.playMeow();
                      setCarWashShiftStep(0);
                      setStats((s) => ({
                        ...s,
                        rubles: s.rubles + 120,
                        carsWashed: s.carsWashed + 1,
                        freeWashCredit: true,
                      }));
                      setCarWashReply('Банши (радостно виляет хвостом): «Мяу-молодец! Держи 120 ₽ за смену и талон на бесплатную мойку!»');
                      setStatusToast('Смена на автомойке завершена! +120 ₽ и бесплатная мойка!');
                    }
                  }}
                  className="w-full py-2.5 px-4 rounded-lg bg-[#E5A93C] hover:bg-[#D4972B] text-[#141210] font-bold cursor-pointer"
                >
                  {carWashShiftStep === 0
                    ? 'Начать смену: Запенить машину клиента'
                    : carWashShiftStep === 1
                      ? 'Этап 2: Почистить колёса и пороги'
                      : 'Этап 3: Смыть водой и получить 120 ₽!'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Village Dump Scavenger Modal (Старьёвщик Палыч) */}
      {dumpModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4">
          <div className="w-full max-w-lg rounded-xl border border-amber-700/50 bg-[#171411] text-[#EBE6DC] overflow-hidden shadow-2xl">
            <div className="px-6 py-4 border-b border-white/10 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Trash2 className="w-5 h-5 text-amber-400" />
                <h2 className="font-display text-xl font-bold">Сельская свалка · Старьёвщик Палыч</h2>
              </div>
              <button onClick={() => setDumpModalOpen(false)} className="p-1.5 rounded hover:bg-white/10 cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-6 space-y-4 text-xs">
              <p className="text-sm text-[#DED6C8] p-3.5 rounded-lg bg-black/40 border border-amber-700/35 leading-relaxed">
                {dumpReply}
              </p>

              <div className="grid grid-cols-3 gap-2 text-center font-mono tabular-nums">
                <div className="p-2.5 rounded-lg bg-black/30 border border-white/10">
                  <div className="text-[11px] text-[#9E9486]">Бутылки (12 ₽)</div>
                  <div className="text-sm font-bold text-emerald-300">{stats.bottles || 0} шт.</div>
                </div>
                <div className="p-2.5 rounded-lg bg-black/30 border border-white/10">
                  <div className="text-[11px] text-[#9E9486]">Бумага (18 ₽)</div>
                  <div className="text-sm font-bold text-amber-200">{stats.wastePaper || 0} шт.</div>
                </div>
                <div className="p-2.5 rounded-lg bg-black/30 border border-white/10">
                  <div className="text-[11px] text-[#9E9486]">Металлолом (28 ₽)</div>
                  <div className="text-sm font-bold text-orange-300">{stats.scrapMetal || 0} шт.</div>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                <button
                  onClick={() => {
                    const qty = stats.bottles || 0;
                    if (qty <= 0) return setDumpReply('Палыч: «Пусто! Ищи бутылки вдоль дорог и на свалке [E]!»');
                    const gain = qty * 12;
                    audio.playCash();
                    setStats((s) => ({ ...s, bottles: 0, rubles: s.rubles + gain }));
                    setDumpReply(`Палыч: «Принял ${qty} бут. стеклотары — держи +${gain} ₽!»`);
                    setStatusToast(`Сдал ${qty} бутылок на свалке (+${gain} ₽)!`);
                  }}
                  className="px-3 py-2.5 rounded-lg bg-emerald-900/75 hover:bg-emerald-800 border border-emerald-600/40 text-emerald-100 font-semibold cursor-pointer"
                >
                  Сдать бутылки
                </button>
                <button
                  onClick={() => {
                    const qty = stats.wastePaper || 0;
                    if (qty <= 0) return setDumpReply('Палыч: «Макулатуры нет! Собирай кипы бумаги по деревне!»');
                    const gain = qty * 18;
                    audio.playCash();
                    setStats((s) => ({ ...s, wastePaper: 0, rubles: s.rubles + gain }));
                    setDumpReply(`Палыч: «Забрал ${qty} пач. макулатуры на переработку — держи +${gain} ₽!»`);
                    setStatusToast(`Сдал макулатуру Палычу (+${gain} ₽)!`);
                  }}
                  className="px-3 py-2.5 rounded-lg bg-amber-900/70 hover:bg-amber-800 border border-amber-600/40 text-amber-100 font-semibold cursor-pointer"
                >
                  Сдать бумагу
                </button>
                <button
                  onClick={() => {
                    const qty = stats.scrapMetal || 0;
                    if (qty <= 0) return setDumpReply('Палыч: «Чермета нет! Поищи кучи железа у гаражей и свалки!»');
                    const gain = qty * 28;
                    audio.playCash();
                    setStats((s) => ({ ...s, scrapMetal: 0, rubles: s.rubles + gain }));
                    setDumpReply(`Палыч: «Тяжёлый металл пошёл! Отстегнул тебе +${gain} ₽!»`);
                    setStatusToast(`Сдал металлолом на свалке (+${gain} ₽)!`);
                  }}
                  className="px-3 py-2.5 rounded-lg bg-orange-900/70 hover:bg-orange-800 border border-orange-600/40 text-orange-100 font-semibold cursor-pointer"
                >
                  Сдать металл
                </button>
              </div>

              <button
                onClick={() => {
                  const b = stats.bottles || 0;
                  const p = stats.wastePaper || 0;
                  const m = stats.scrapMetal || 0;
                  const total = b * 12 + p * 18 + m * 28;
                  if (total <= 0) {
                    setDumpReply('Палыч: «У тебя в рюкзаке пока нет ни бутылок, ни лома, ни бумаги. Пройдись по кучам на свалке и за Сельпо!»');
                    return;
                  }
                  audio.playCash();
                  setStats((s) => ({
                    ...s,
                    bottles: 0,
                    wastePaper: 0,
                    scrapMetal: 0,
                    rubles: s.rubles + total,
                  }));
                  setDumpReply(`Палыч (пересчитывает медь и тару): «Ого, вот это занос! За всё сразу отсыпал +${total} ₽!»`);
                  setStatusToast(`Сдал всё вторсырьё Палычу на свалке (+${total} ₽)!`);
                }}
                className="w-full py-2.5 px-4 rounded-lg bg-[#E5A93C] hover:bg-[#D4972B] text-[#141210] font-bold cursor-pointer"
              >
                Сдать весь хлам сразу (+{(stats.bottles || 0) * 12 + (stats.wastePaper || 0) * 18 + (stats.scrapMetal || 0) * 28} ₽)
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Active Mini-Game Modal */}
      {activeMiniGame && (
        <MiniGamesModal
          game={activeMiniGame}
          stats={stats}
          onClose={() => setActiveMiniGame(null)}
          onReward={(patch, msg) => {
            setStats((s) => ({ ...s, ...patch }));
            setStatusToast(msg);
          }}
        />
      )}
    </div>
  );
};
