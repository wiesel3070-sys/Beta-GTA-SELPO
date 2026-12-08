import type { PlayerStats, WeatherState } from './types';

export interface SaveGameVehicleSnapshot {
  pos: [number, number, number];
  yaw: number;
  hp: number;
  fuel: number;
}

export interface SaveGameGardenPlotSnapshot {
  stage: number;
  progress: number;
  water: number;
  care: number;
}

export interface SaveGameSnapshot {
  version: 1;
  savedAt: string;
  stats: PlayerStats;
  weather: WeatherState;
  timeHours: number;
  playerPos: [number, number, number];
  playerYaw: number;
  vehicles?: Record<string, SaveGameVehicleSnapshot>;
  cottagesSold?: boolean[];
  cottagesLooted?: boolean[];
  gardenPlots?: SaveGameGardenPlotSnapshot[];
  wheelsFound?: boolean[];
  bikeWheelPos?: [number, number, number];
  bikeWheelCollected?: boolean;
  weaponPickupsTaken?: boolean[];
  flags?: {
    tractorFixed?: boolean;
    tractorFound?: boolean;
    tractorDelivered?: boolean;
    garageLLooted?: boolean;
    garageRLooted?: boolean;
    bomzhLooted?: boolean;
    truckLooted?: boolean;
    hideoutLooted?: boolean;
    junkieHouseLooted?: boolean;
    outskirtGaragesLooted?: boolean;
  };
}

const SAVE_STORAGE_KEY = 'gta_selpo_save_v1';

export function saveGameToStorage(snapshot: SaveGameSnapshot): boolean {
  if (typeof window === 'undefined') return false;
  try {
    localStorage.setItem(SAVE_STORAGE_KEY, JSON.stringify(snapshot));
    return true;
  } catch {
    return false;
  }
}

export function loadGameFromStorage(): SaveGameSnapshot | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = localStorage.getItem(SAVE_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as SaveGameSnapshot;
    if (!parsed || parsed.version !== 1 || !parsed.stats || !Array.isArray(parsed.playerPos)) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

export function hasSavedGame(): boolean {
  return loadGameFromStorage() !== null;
}

export function clearSavedGame(): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.removeItem(SAVE_STORAGE_KEY);
  } catch {
    // ignore storage errors
  }
}
