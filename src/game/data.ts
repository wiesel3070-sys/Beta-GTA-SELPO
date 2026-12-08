import type { FishCatchInventory, ModConfig, PlayerStats, StoneUse, WeatherState } from './types';

export const WEATHER_CYCLE: WeatherState[] = ['Ясная', 'Облачная', 'Пасмурная', 'Очень грязная'];

export const WEATHER_ACCUSATIVE: Record<WeatherState, string> = {
  Ясная: 'ясную',
  Облачная: 'облачную',
  Пасмурная: 'пасмурную',
  'Очень грязная': 'очень грязную',
};

export const ASSETS = {
  heroCover: '/src/assets/images/selpo_cover_hero_1796649773725.jpg',
  bearPortrait: '/src/assets/images/portrait_bear_fursuit_1796649774031.jpg',
  babkaPortrait: '/src/assets/images/portrait_babka_zinaida_1796649775282.jpg',
  matarikPortrait: '/src/assets/images/portrait_matarik_hai_1796649775378.jpg',
  stoneArtifact: '/src/assets/images/kamen_na_obi_artifact_1796649774706.jpg',
};

export const INITIAL_MODS: ModConfig = {
  infiniteStone: false,
  babka200: false,
  wheelTractor: false,
  breakGame: false,
};

export const MAX_MAKAROV_MAG = 8;
export const MAX_SMG_MAG = 30;

export const createInitialStats = (): PlayerStats => ({
  hp: 100,
  maxHp: 100,
  rubles: 180,
  grechka: 4,
  grechkaSold: 0,
  mayo: 0,
  hayBales: 0,
  seeds: 2,
  cigarettes: 5,
  tobacco: 2,
  lime: 2,
  nasvai: 0,
  snus: 0,
  mivina: 1,
  medkits: 1,
  repairKits: 0,
  gazava: 0,
  khrumki: 0,
  bankRubles: 250,
  grishaDefeated: false,
  sellerDefeated: false,
  crocDefeated: false,
  ladaUnlocked: false,
  lada2107Unlocked: true,
  nivaUnlocked: true,
  ownsBmw: false,
  garageLUnlocked: false,
  garageRUnlocked: false,
  hasPhone: true,
  stashPacks: 2,
  stashesPlanted: 0,
  stashesSold: 0,
  hempSeeds: 2,
  hempBuds: 0,
  hashish: 0,
  greenhouseFertilizer: 3,
  ownsSolaris: false,
  reputation: 0,
  luck: 3,
  selfEsteem: -100,
  wantedStars: 0,
  hasStone: true,
  stoneVariant: 'Обычный (с Оби)',
  hasShovel: false,
  hasRubberBoots: false,
  matarikTrust: false,
  transport: 'Пешком',
  tractorWheelsFound: 0,
  tractorWheelsInstalled: false,
  trailerWheelsFound: 0,
  trailerWheelsInstalled: false,
  bikeWheelFound: false,
  bikeFixed: false,
  bottles: 1,
  scrapMetal: 0,
  wastePaper: 1,
  ownedWeapons: ['none'],
  equippedWeapon: 'none',
  makarovAmmo: 16,
  makarovMag: MAX_MAKAROV_MAG,
  smgAmmo: 45,
  smgMag: MAX_SMG_MAG,
  apRoundsUnlocked: false,
  carsWashed: 0,
  freeWashCredit: false,
  carDirt: 24,
  fishInventory: {
    crucian: 0,
    carp: 0,
    perch: 0,
    pike: 0,
  },
  totalFishCaught: 0,
  foxQuestState: 'NOT_STARTED',
  foxRewardClaimed: false,
  hayQuestActive: false,
  hayQuestDone: false,
  bossDefeated: false,
  dlcUnlocked: true,
  dlcCompleted: false,
});

export const FISH_CATALOG: Array<{
  key: keyof FishCatchInventory;
  name: string;
  weight: string;
  sellPrice: number;
  healHp: number;
  rarity: string;
}> = [
  { key: 'crucian', name: 'Карась озёрный', weight: '0.6 кг', sellPrice: 28, healHp: 14, rarity: 'Частый' },
  { key: 'perch', name: 'Окунь полосатый', weight: '0.9 кг', sellPrice: 42, healHp: 18, rarity: 'Обычный' },
  { key: 'carp', name: 'Зеркальный карп', weight: '2.4 кг', sellPrice: 75, healHp: 28, rarity: 'Редкий' },
  { key: 'pike', name: 'Щука обская', weight: '4.1 кг', sellPrice: 135, healHp: 42, rarity: 'Трофей' },
];

export const WEAPON_CATALOG: Record<
  'none' | 'knuckles' | 'dildo' | 'makarov' | 'furry_smg',
  { name: string; damage: number; range: number; price: number; desc: string }
> = {
  none: {
    name: 'Пустые руки',
    damage: 10,
    range: 2.5,
    price: 0,
    desc: 'Обычный удар кулаком. Сгодится для ссоры у кассы.',
  },
  knuckles: {
    name: 'Кастет',
    damage: 28,
    range: 2.8,
    price: 90,
    desc: 'Тяжёлый стальной кастет. Отбивает желание проверять документы.',
  },
  dildo: {
    name: 'Дилдо (Легендарное)',
    damage: 36,
    range: 3.3,
    price: 160,
    desc: 'Трофей из участка. Сбивает спесь и наносит сокрушительный моральный урон.',
  },
  makarov: {
    name: 'ПМ Макаров',
    damage: 55,
    range: 28,
    price: 290,
    desc: 'Пистолет Макарова 9мм. Громкий выстрел сразу привлекает внимание Гриши.',
  },
  furry_smg: {
    name: 'Фурри-СМГ (Кастом)',
    damage: 26,
    range: 32,
    price: 480,
    desc: 'Кастомный скорострельный ПП Лиса с неоновыми вставками. Поливает очередью на ходу.',
  },
};

// 12 уникальных применений Камня на Оби (11 из них — кинуть в кого-нибудь)
export const STONE_USES: StoneUse[] = [
  { id: 1, name: 'Кинуть в участкового', description: 'Повышает розыск, но временно сбивает спесь.', isThrow: true, targetHint: 'Гриша' },
  { id: 2, name: 'Кинуть в очередь Сельпо', description: 'Создаёт панику и освобождает 2 места в очереди.', isThrow: true, targetHint: 'Очередь' },
  { id: 3, name: 'Кинуть в кота Барсика', description: 'Рискованно: Барсик может обидеться и унести камень.', isThrow: true, targetHint: 'Барсик' },
  { id: 4, name: 'Кинуть в трактор без колёс', description: 'Раздаётся гулкий звон. Моральное удовлетворение +1.', isThrow: true, targetHint: 'Трактор' },
  { id: 5, name: 'Кинуть в забор с записками', description: 'Сбивает старую объяву о продаже гаража.', isThrow: true, targetHint: 'Забор' },
  { id: 6, name: 'Кинуть в налогового инспектора', description: 'Срывает проверку на 5 секунд.', isThrow: true, targetHint: 'Налоговая' },
  { id: 7, name: 'Кинуть в лужу', description: 'Плюх. Вода пахнет тиной и 2007 годом.', isThrow: true, targetHint: 'Лужа' },
  { id: 8, name: 'Кинуть в берёзу', description: 'Сыплется мокрая листва. Красота.', isThrow: true, targetHint: 'Берёза' },
  { id: 9, name: 'Кинуть в пустоту поля', description: 'Камень улетает в туман, надо идти искать.', isThrow: true, targetHint: 'Поле' },
  { id: 10, name: 'Кинуть в сторону Леониды', description: 'Привет прошлому и долгам.', isThrow: true, targetHint: 'Горизонт' },
  { id: 11, name: 'Кинуть просто от души', description: 'Классический бросок предпринимателя.', isThrow: true, targetHint: 'Любой' },
  { id: 12, name: 'Посмотреть на камень', description: 'Единственное небросковое применение: +3 к удаче, -100 к самооценке.', isThrow: false, targetHint: 'Внутрь себя' },
];

// Более 40 аутентичных фраз Бабки Зинаиды (озвучка через микрофон от наушников)
export const BABKA_QUOTES: string[] = [
  'ЗИНАИДА, МАЙОНЕЗ ПРИВЕЗЛИ! А, это я сама себе кричу...',
  'Раньше было лучше! И гречка была зеленее, и асфальт мягче!',
  'Эй, медведь! Одно ухо потерял — второе хоть пришей, срам какой!',
  'Я тебе четыре из десяти ставлю, потому что при Брежневе таких камней не было!',
  'Вас тут не стояло! Я с пяти утра за батоном держусь!',
  'Участковый Гриша вчера опять звонил маме птице, говорят, туман густой.',
  'Семечки бери, не стесняйся, я их лично через платок просеивала.',
  'Гречка у тебя просроченная с двенадцатого года! Дай две пачки!',
  'Видела я вашего Директора Сельпо — он последний майонез в карман спрятал!',
  'Кот Барсик умнее половины райцентра. И налоги не платит.',
  'В Леониде-то хоть фонари горят? А у нас только вывеска «СЕЛЬПО» моргает!',
  'Не топчи грязь, она тут с позапрошлого октября лежит, выдержанная!',
  'Матарик Хай на той неделе проезжал, искал колёса от трактора. Не нашёл.',
  'Кто тележку увёл?! У меня там пустая авоська лежала!',
  'Ты чего в фурсьюте ходишь? Жарко небось? Или стыдно?',
  'Слыхал? В Ямполе глина сухая пошла — совсем люди стыд потеряли!',
  'Дядя Гриша когда на двух звёздах бежит — у него фуражка на уши съезжает.',
  'Забор читай, там вся правда жизни написана мелом и углём.',
  'Тракторист Вася опять сено с поля возит, будто у него корова есть.',
  'На остановку не ходи, автобус отменили ещё в двухтысячном.',
  'Камень на Оби? Знаю такой. Мой дед таким капусту квасил.',
  'Самооценка у тебя минус сто? Зато удача плюс три, не ной!',
  'Возьми нитку, зашей ухо, а то ветер в голову задувает.',
  'Опять «очень грязь» на улице. Хоть сапоги резиновые не снимай!',
  'Велосипед «Аист» с одним колесом — это не транспорт, это цирк на выезде.',
  'За спекуляцию у нас побивают вежливо, но ощутимо.',
  'В мои годы просроченная гречка считалась деликатесом!',
  'Не смотри на меня так, я всё равно помню, как ты в лужу прыгал.',
  'Мама птица всё видит с высоты! Прячься под берёзу!',
  'Если Барсик утащил твой камень — ищи у мусорного бака.',
  'Тьфу на тебя, спекулянт плюшевый!',
  'Майонез без гречки — деньги на ветер. Гречка без майонеза — тоска.',
  'Говорят, в Челябинске эскимо продают. Не верь, там мороз и Лады.',
  'У нас три улицы, но заблудиться можно на первой же.',
  'Очередь в Сельпо — это святое. Тут люди годами дружат и дерутся.',
  'Дай пятьдесят рублей — расскажу, где Вася сено прячет.',
  'Ох, кости ноют, значит ща погода с «грязь» на «очень грязь» перейдёт.',
  'Кто последний в кассу? Я за вами, но я только спросить!',
  'Не бросай камень в мои окна, я тебе не сарай!',
  'Слушай сюда, предприниматель: налоги у нас платят только те, кто бегает медленно.',
  'Шансон погромче сделай, а то дождь «экономический климат» совсем заглушил!',
  'Вон, Матарик звал тебя в посадки. Не ходи без сапог, там глина злая!',
];

export const FENCE_NOTES = [
  {
    id: 'matarik',
    title: 'Записка на заборе (размыта дождём)',
    author: 'Матарик Хай',
    body: '«Братан, нужна помощь. В Ямполе посадки захватили. Глина не та. Майонез не тот. Приезжай. Твой Матарик Хай. P.S. Возьми камень. И гречку. И майонез. И бабку Зинаиду не бери, она уже едет.»',
    actionLabel: 'Отправиться в Ямполь (DLC 1)',
  },
  {
    id: 'grisha',
    title: 'Приказ участкового №14-Б',
    author: 'Участковый Гриша (Гена)',
    body: '«Граждане и медведи! Гречку до пятницы не трогать. За несанкционированную торговлю просрочкой — сначала иду (1 звезда), потом бегу (2 звезды), потом звоню маме птице (3 звезды).»',
  },
  {
    id: 'director',
    title: 'Объявление директора Сельпо',
    author: 'Директор Сельпо',
    body: '«Последняя пачка майонеза изъята в фонд администрации. Медведь в одном ухе объявлен вне закона. Налоги платить строго в кассу №0.»',
  },
  {
    id: 'leonida',
    title: 'Выцветший плакат из-за лужи',
    author: 'Администрация Леониды (2007)',
    body: '«ЛЕОНИДА: ГОРОД ВОЗМОЖНОСТЕЙ! (Приписано маркером: возможности закончились в 2009-м, дальше только Сельпо).»',
  },
];
