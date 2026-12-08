export type GamePhase =
  | 'TITLE_MENU'
  | 'PROLOGUE'
  | 'OPEN_WORLD'
  | 'DLC_YAMPOL'
  | 'FINALE';

export type WeatherState = 'Ясная' | 'Облачная' | 'Пасмурная' | 'Очень грязная';

export type TransportMode =
  | 'Пешком'
  | 'Велосипед «Аист» (1 колесо)'
  | 'Велосипед «Аист» (починен)'
  | 'Телега в тракторе без колёс'
  | 'Трактор на колёсах + телега'
  | 'Лада Гранта (без зеркал)'
  | 'Лада 2107 (чёрная)'
  | 'Лада Нива 4x4'
  | 'Хюндай Солярис (США, битый)'
  | 'BMW M5 E60 (золотая)'
  | 'Чёрный Daewoo Lanos'
  | 'Гнилой ВАЗ-2109'
  | 'ВАЗ-2110 «4К»';

export type WeaponId = 'none' | 'knuckles' | 'dildo' | 'makarov' | 'furry_smg';

export type FoxQuestState = 'NOT_STARTED' | 'WAITING_NIGHT' | 'RESCUING' | 'SAVED';

export type ActiveMiniGame =
  | null
  | 'QUEUE'
  | 'BREAD_FIGHT'
  | 'TAX_EVASION'
  | 'BOSS_SELPO';

export interface ModConfig {
  infiniteStone: boolean;
  babka200: boolean;
  wheelTractor: boolean;
  breakGame: boolean;
}

export interface StoneUse {
  id: number;
  name: string;
  description: string;
  isThrow: boolean;
  targetHint: string;
}

export interface FishCatchInventory {
  crucian: number;
  carp: number;
  perch: number;
  pike: number;
}

export interface PlayerStats {
  hp: number;
  maxHp: number;
  rubles: number;
  grechka: number;
  grechkaSold: number;
  mayo: number;
  hayBales: number;
  seeds: number;
  cigarettes: number;
  tobacco: number;
  lime: number;
  nasvai: number;
  snus: number;
  mivina: number;
  medkits: number;
  repairKits: number;
  gazava: number;
  khrumki: number;
  bankRubles: number;
  grishaDefeated: boolean;
  sellerDefeated: boolean;
  crocDefeated: boolean;
  ladaUnlocked: boolean;
  lada2107Unlocked: boolean;
  nivaUnlocked: boolean;
  ownsBmw: boolean;
  garageLUnlocked: boolean;
  garageRUnlocked: boolean;
  hasPhone: boolean;
  stashPacks: number;
  stashesPlanted: number;
  stashesSold: number;
  hempSeeds: number;
  hempBuds: number;
  hashish: number;
  greenhouseFertilizer: number;
  ownsSolaris: boolean;
  reputation: number; // Speculation / notoriety
  luck: number;
  selfEsteem: number;
  wantedStars: 0 | 1 | 2 | 3 | 4 | 5;
  hasStone: boolean;
  stoneVariant: 'Обычный (с Оби)' | 'Ямпольский (+2 к месиву)';
  hasShovel: boolean;
  hasRubberBoots: boolean;
  matarikTrust: boolean;
  transport: TransportMode;
  tractorWheelsFound: number;
  tractorWheelsInstalled: boolean;
  trailerWheelsFound: number;
  trailerWheelsInstalled: boolean;
  bikeWheelFound: boolean;
  bikeFixed: boolean;
  bottles: number;
  scrapMetal: number;
  wastePaper: number;
  ownedWeapons: WeaponId[];
  equippedWeapon: WeaponId;
  makarovAmmo: number;
  makarovMag: number;
  smgAmmo: number;
  smgMag: number;
  apRoundsUnlocked: boolean;
  carsWashed: number;
  freeWashCredit: boolean;
  carDirt: number;
  fishInventory: FishCatchInventory;
  totalFishCaught: number;
  foxQuestState: FoxQuestState;
  foxRewardClaimed: boolean;
  hayQuestActive: boolean;
  hayQuestDone: boolean;
  bossDefeated: boolean;
  dlcUnlocked: boolean;
  dlcCompleted: boolean;
}

export interface LogEntry {
  id: string;
  speaker: string;
  text: string;
  tone?: 'normal' | 'warning' | 'loot' | 'babka';
}
