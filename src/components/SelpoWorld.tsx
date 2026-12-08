import React, { useEffect, useRef, useState, useCallback } from 'react';
import {
  Radio,
  Wrench,
  Home,
  CloudRain,
  Sparkles,
  BookOpen,
  Compass,
  Volume2,
  VolumeX,
  ArrowUp,
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  Star,
} from 'lucide-react';
import {
  ASSETS,
  BABKA_QUOTES,
  FENCE_NOTES,
  STONE_USES,
  WEATHER_ACCUSATIVE,
  WEATHER_CYCLE,
} from '../game/data';
import { audio } from '../game/audio';
import type {
  ActiveMiniGame,
  LogEntry,
  ModConfig,
  PlayerStats,
  TransportMode,
  WeatherState,
} from '../game/types';
import { MiniGamesModal } from './MiniGamesModal';

interface SelpoWorldProps {
  stats: PlayerStats;
  setStats: React.Dispatch<React.SetStateAction<PlayerStats>>;
  mods: ModConfig;
  muted: boolean;
  onToggleMute: () => void;
  onOpenMods: () => void;
  onReturnTitle: () => void;
  onLaunchDLC: () => void;
  onLaunchFinale: () => void;
  onSwitchTo3D?: () => void;
}

interface WorldZone {
  id: string;
  label: string;
  x: number;
  y: number;
  w: number;
  h: number;
  actionLabel: string;
}

const WORLD_W = 1280;
const WORLD_H = 860;

const ZONES: WorldZone[] = [
  { id: 'selpo', label: 'СЕЛЬПО', x: 240, y: 150, w: 200, h: 120, actionLabel: 'Войти в очередь Сельпо [E]' },
  { id: 'fence', label: 'ЗАБОР С ЗАПИСКАМИ', x: 510, y: 170, w: 150, h: 55, actionLabel: 'Читать записки на заборе [E]' },
  { id: 'bus_stop', label: 'ОСТАНОВКА «В НИКУДА»', x: 110, y: 440, w: 130, h: 90, actionLabel: 'Продать гречку прохожим [E]' },
  { id: 'tractor', label: 'ТРАКТОР БЕЗ КОЛЁС + ТЕЛЕГА', x: 840, y: 520, w: 150, h: 100, actionLabel: 'Сесть в телегу / Поехать в Ямполь [E]' },
  { id: 'aist', label: 'ВЕЛОСИПЕД «АИСТ» (1 КОЛЕСО)', x: 460, y: 360, w: 70, h: 60, actionLabel: 'Сесть на «Аист» [E]' },
];

export const SelpoWorld: React.FC<SelpoWorldProps> = ({
  stats,
  setStats,
  mods,
  muted,
  onToggleMute,
  onOpenMods,
  onReturnTitle,
  onLaunchDLC,
  onLaunchFinale,
  onSwitchTo3D,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [weather, setWeather] = useState<WeatherState>('Облачная');
  const [radioOn, setRadioOn] = useState(false);
  const [selectedStoneUseId, setSelectedStoneUseId] = useState<number>(1);
  const [activeMiniGame, setActiveMiniGame] = useState<ActiveMiniGame>(null);
  const [fenceOpen, setFenceOpen] = useState(false);
  const [babkaSubtitle, setBabkaSubtitle] = useState<string>(
    'Бабка Зинаида: «Гречка у тебя просроченная, давай поглядим!»'
  );
  const [nearestPrompt, setNearestPrompt] = useState<string | null>(null);
  const [nearestTargetId, setNearestTargetId] = useState<string | null>(null);
  const [logs, setLogs] = useState<LogEntry[]>([
    {
      id: 'init',
      speaker: 'Сельпо',
      text: 'Добро пожаловать в Сельпо. У тебя в лапе Камень на Оби (+3 удача, -100 самооценка). Пора толкать гречку.',
      tone: 'normal',
    },
  ]);

  const addLog = useCallback(
    (speaker: string, text: string, tone: LogEntry['tone'] = 'normal') => {
      setLogs((prev) => [{ id: `${Date.now()}-${Math.random()}`, speaker, text, tone }, ...prev].slice(0, 5));
    },
    []
  );

  // Mutable simulation state inside ref for 60fps Canvas loop
  const simRef = useRef({
    player: { x: 350, y: 330, vx: 0, vy: 0, dir: 1 },
    keys: {} as Record<string, boolean>,
    dpad: { x: 0, y: 0 },
    grisha: { x: 740, y: 310, vx: 0, vy: 0, patrolDir: 1, alertTimer: 0 },
    babka: { x: 215, y: 295 },
    vasya: { x: 780, y: 560 },
    barsik: { x: 420, y: 270, vx: 0.7, vy: 0.3, hasStone: false, timer: 0 },
    hayBales: [
      { id: 1, x: 960, y: 690, taken: false },
      { id: 2, x: 1110, y: 620, taken: false },
      { id: 3, x: 1040, y: 770, taken: false },
    ],
    stoneGround: null as null | { x: number; y: number },
    stoneFlying: null as null | { x: number; y: number; tx: number; ty: number; progress: number },
    birdStrikes: [] as { x: number; y: number; r: number; timer: number }[],
    footprints: [] as { x: number; y: number; alpha: number }[],
    mudPuddles: [
      { x: 560, y: 420, rx: 52, ry: 28 },
      { x: 890, y: 360, rx: 64, ry: 34 },
      { x: 290, y: 580, rx: 48, ry: 24 },
      { x: 710, y: 710, rx: 70, ry: 35 },
    ],
    birches: [
      { x: 75, y: 110 }, { x: 140, y: 80 }, { x: 920, y: 120 }, { x: 1060, y: 180 },
      { x: 1160, y: 310 }, { x: 1180, y: 510 }, { x: 910, y: 790 }, { x: 640, y: 800 },
      { x: 120, y: 740 }, { x: 60, y: 610 },
    ],
    frame: 0,
    lastHitTime: 0,
  });

  const modalOpen = activeMiniGame !== null || fenceOpen;

  // Sync latest stats/weather/mods/modalOpen to ref for animation loop access
  const stateMirrorRef = useRef({ stats, weather, mods, modalOpen });
  useEffect(() => {
    stateMirrorRef.current = { stats, weather, mods, modalOpen };
  }, [stats, weather, mods, modalOpen]);

  // Dynamic 4-state weather cycle
  useEffect(() => {
    const interval = window.setInterval(() => {
      setWeather((w) => {
        const next = WEATHER_CYCLE[(WEATHER_CYCLE.indexOf(w) + 1) % WEATHER_CYCLE.length];
        addLog(
          'Погода',
          next === 'Очень грязная'
            ? `Погода изменилась на ${WEATHER_ACCUSATIVE[next]}. Фурсьют тяжелеет.`
            : `Погода изменилась на ${WEATHER_ACCUSATIVE[next]}.`
        );
        return next;
      });
    }, 36000);
    return () => window.clearInterval(interval);
  }, [addLog]);

  // Babka 200% mod automatic chatter
  useEffect(() => {
    if (!mods.babka200) return;
    const interval = window.setInterval(() => {
      const q = BABKA_QUOTES[Math.floor(Math.random() * BABKA_QUOTES.length)];
      setBabkaSubtitle(`Бабка Зинаида (200%): «${q}»`);
      audio.playBabkaHeadsetVoice(q);
    }, 11000);
    return () => window.clearInterval(interval);
  }, [mods.babka200]);

  const speakBabka = useCallback(() => {
    const q = BABKA_QUOTES[Math.floor(Math.random() * BABKA_QUOTES.length)];
    setBabkaSubtitle(`Бабка Зинаида: «${q}»`);
    audio.playBabkaHeadsetVoice(q);
    addLog('Бабка Зинаида', q, 'babka');
  }, [addLog]);

  const handleUseStone = useCallback(() => {
    const use = STONE_USES.find((u) => u.id === selectedStoneUseId) ?? STONE_USES[0];

    if (simRef.current.barsik.hasStone) {
      addLog('Камень потерян', 'Камень у кота Барсика! Догони кота и нажми [E]!', 'warning');
      return;
    }
    if (!stateMirrorRef.current.stats.hasStone && !mods.infiniteStone) {
      addLog('Камень на земле', 'Сначала подбери Камень на Оби с земли [E]!', 'warning');
      return;
    }

    if (!use.isThrow) {
      audio.playSquelch();
      setStats((s) => ({
        ...s,
        luck: s.luck + 3,
        selfEsteem: s.selfEsteem - 100,
      }));
      addLog(
        'Философия камня',
        'Ты посмотрел на Камень на Оби. Он посмотрел на тебя. Удача +3, самооценка -100.',
        'loot'
      );
      return;
    }

    // Throw projectile toward nearest logical target or facing direction
    const p = simRef.current.player;
    let tx = p.x + p.dir * 165;
    let ty = p.y - 25;

    if (use.id === 1) {
      tx = simRef.current.grisha.x;
      ty = simRef.current.grisha.y;
    } else if (use.id === 3) {
      tx = simRef.current.barsik.x;
      ty = simRef.current.barsik.y;
    } else if (use.id === 4) {
      tx = 900;
      ty = 560;
    }

    audio.playStoneThrow();
    simRef.current.stoneFlying = { x: p.x, y: p.y, tx, ty, progress: 0 };

    if (!mods.infiniteStone) {
      setStats((s) => ({ ...s, hasStone: false }));
    }

    window.setTimeout(() => {
      audio.playStoneHit();
      if (!mods.infiniteStone) {
        simRef.current.stoneGround = { x: tx, y: ty };
      }
      if (use.id === 1) {
        setStats((s) => ({
          ...s,
          wantedStars: Math.min(5, s.wantedStars + 1) as 0 | 1 | 2 | 3 | 4 | 5,
        }));
        audio.playWhistle();
        addLog('Бросок в участкового', 'Попадание! Дядя Гриша взбодрился (+1 звезда розыска).', 'warning');
      } else if (use.id === 3) {
        simRef.current.barsik.hasStone = true;
        simRef.current.stoneGround = null;
        audio.playMeow();
        addLog('Кот Барсик', 'Барсик обиделся, схватил твой Камень на Оби и побежал к мусорному баку!', 'warning');
      } else if (use.id === 2) {
        setActiveMiniGame('QUEUE');
        addLog('Бросок в очередь', 'В Сельпо переполох — самое время лезть в очередь!', 'loot');
      } else if (use.id === 6) {
        setActiveMiniGame('TAX_EVASION');
        addLog('Налоговая', 'Инспектор поймал камень лицом. Уклоняйся от квитанций!', 'normal');
      } else {
        addLog('Камень на Оби', `${use.name}: ${use.description}`, 'normal');
      }
    }, 320);
  }, [selectedStoneUseId, mods.infiniteStone, setStats, addLog]);

  const handleInteract = useCallback(() => {
    const target = nearestTargetId;
    if (!target) return;

    if (target === 'barsik_stone') {
      simRef.current.barsik.hasStone = false;
      setStats((s) => ({ ...s, hasStone: true }));
      audio.playMeow();
      addLog('Кот Барсик', 'Ты отобрал Камень на Оби у Барсика! Кот смотрит с презрением.', 'loot');
      return;
    }

    if (target === 'ground_stone') {
      simRef.current.stoneGround = null;
      setStats((s) => ({ ...s, hasStone: true }));
      audio.playSquelch();
      addLog('Камень на Оби', 'Камень снова в лапе фурсьюта.', 'loot');
      return;
    }

    if (target === 'babka') {
      speakBabka();
      if (stats.grechka > 0) {
        audio.playCash();
        setStats((s) => ({
          ...s,
          grechka: s.grechka - 1,
          grechkaSold: s.grechkaSold + 1,
          rubles: s.rubles + 85,
          reputation: s.reputation + 15,
          seeds: s.seeds + 1,
        }));
        addLog('Сделка с Бабкой', 'Продал бабке пачку просроченной гречки за 85 ₽ + горсть семечек!', 'loot');
      }
      return;
    }

    if (target === 'vasya') {
      if (!stats.hayQuestActive && !stats.hayQuestDone) {
        setStats((s) => ({ ...s, hayQuestActive: true }));
        addLog('Тракторист Вася', '«Медведь, пригони 3 тюка сена с поля! Грише только не светись!»', 'normal');
      } else if (stats.hayQuestActive && stats.hayBales >= 3) {
        audio.playCash();
        setStats((s) => ({
          ...s,
          hayQuestActive: false,
          hayQuestDone: true,
          hayBales: 0,
          rubles: s.rubles + 240,
        }));
        addLog('Миссия выполнена', 'Вася принял сено и отсыпал 240 ₽! Трактор всё ещё без колёс.', 'loot');
      } else if (stats.hayQuestActive) {
        addLog('Тракторист Вася', `«Ты пока собрал ${stats.hayBales}/3 тюка сена. Дуй в поле!»`, 'normal');
      } else {
        addLog('Тракторист Вася', '«Сено пристроено, братан. Если хочешь в Ямполь — садись в телегу.»', 'normal');
      }
      return;
    }

    if (target.startsWith('hay_')) {
      const id = Number(target.split('_')[1]);
      const bale = simRef.current.hayBales.find((b) => b.id === id);
      if (bale && !bale.taken) {
        bale.taken = true;
        audio.playSquelch();
        setStats((s) => ({
          ...s,
          hayBales: s.hayBales + 1,
          wantedStars: Math.min(5, Math.max(s.wantedStars, 1)) as 0 | 1 | 2 | 3 | 4 | 5,
        }));
        addLog('Угон сена', 'Тюк сена загружен! Дядя Гриша что-то заподозрил (1 звезда).', 'warning');
      }
      return;
    }

    if (target === 'selpo') {
      setActiveMiniGame('QUEUE');
      return;
    }

    if (target === 'fence') {
      setFenceOpen(true);
      return;
    }

    if (target === 'bus_stop') {
      if (stats.grechka <= 0) {
        addLog('Остановка', 'Гречка кончилась! Зайди в очередь Сельпо за новой партией.', 'warning');
      } else {
        audio.playCash();
        const batch = Math.min(2, stats.grechka);
        const earned = batch * (95 + stats.luck * 3);
        const beaten = stats.reputation >= 60 && Math.random() < 0.35;
        setStats((s) => ({
          ...s,
          grechka: s.grechka - batch,
          grechkaSold: s.grechkaSold + batch,
          rubles: s.rubles + earned,
          reputation: s.reputation + batch * 15,
          hp: beaten ? Math.max(15, s.hp - 18) : s.hp,
          wantedStars: s.reputation + batch * 15 >= 50 ? 2 : s.wantedStars,
        }));
        if (beaten) {
          addLog(
            'Спекуляция!',
            `Продал ${batch} гречки за ${earned} ₽, но мужики побили за спекуляцию (-18 HP)!`,
            'warning'
          );
        } else {
          addLog('Империя гречки', `Сбагрил ${batch} пачки гречки на остановке за ${earned} ₽!`, 'loot');
        }
      }
      return;
    }

    if (target === 'aist') {
      const nextTransport: TransportMode =
        stats.transport === 'Велосипед «Аист» (1 колесо)'
          ? 'Пешком'
          : 'Велосипед «Аист» (1 колесо)';
      setStats((s) => ({ ...s, transport: nextTransport }));
      audio.playSquelch();
      addLog('Транспорт', `Режим передвижения: ${nextTransport}`, 'normal');
      return;
    }

    if (target === 'tractor') {
      const nextTransport: TransportMode =
        stats.transport === 'Телега в тракторе без колёс'
          ? 'Пешком'
          : 'Телега в тракторе без колёс';
      setStats((s) => ({ ...s, transport: nextTransport }));
      audio.playSquelch();
      addLog('Транспорт', `Сел в: ${nextTransport}. Едет за счёт веры.`, 'normal');
    }
  }, [nearestTargetId, stats, setStats, addLog, speakBabka]);

  // Keyboard bindings & window blur safety
  useEffect(() => {
    const onDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (fenceOpen) setFenceOpen(false);
        if (activeMiniGame) setActiveMiniGame(null);
        return;
      }

      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.tagName === 'SELECT')) {
        return;
      }

      if (stateMirrorRef.current.modalOpen) return;

      simRef.current.keys[e.key.toLowerCase()] = true;
      if (e.key === 'e' || e.key === 'E' || e.key === 'у' || e.key === 'У') {
        handleInteract();
      }
      if (e.key === ' ') {
        e.preventDefault();
        handleUseStone();
      }
    };
    const onUp = (e: KeyboardEvent) => {
      simRef.current.keys[e.key.toLowerCase()] = false;
    };
    const onBlur = () => {
      simRef.current.keys = {};
      simRef.current.dpad = { x: 0, y: 0 };
    };
    window.addEventListener('keydown', onDown);
    window.addEventListener('keyup', onUp);
    window.addEventListener('blur', onBlur);
    return () => {
      window.removeEventListener('keydown', onDown);
      window.removeEventListener('keyup', onUp);
      window.removeEventListener('blur', onBlur);
    };
  }, [handleInteract, handleUseStone, fenceOpen, activeMiniGame]);

  // Main 60fps Canvas World Loop
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animId = 0;
    let lastTime = performance.now();

    const tick = (now: number) => {
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;
      const scale = dt * 60;

      const sim = simRef.current;
      const { stats: curStats, weather: curWeather, mods: curMods, modalOpen: isModalOpen } = stateMirrorRef.current;
      sim.frame++;

      // 1. Player Movement
      let mx = isModalOpen ? 0 : sim.dpad.x;
      let my = isModalOpen ? 0 : sim.dpad.y;
      if (!isModalOpen) {
        if (sim.keys['w'] || sim.keys['arrowup'] || sim.keys['ц']) my -= 1;
        if (sim.keys['s'] || sim.keys['arrowdown'] || sim.keys['ы']) my += 1;
        if (sim.keys['a'] || sim.keys['arrowleft'] || sim.keys['ф']) mx -= 1;
        if (sim.keys['d'] || sim.keys['arrowright'] || sim.keys['в']) mx += 1;
      }

      const mag = Math.hypot(mx, my);
      if (mag > 0) {
        mx /= mag;
        my /= mag;
        if (mx !== 0) sim.player.dir = mx > 0 ? 1 : -1;
      }

      let speed = 2.6;
      if (curStats.transport === 'Велосипед «Аист» (1 колесо)') {
        speed = 4.1;
        // One-wheel wobble!
        my += Math.sin(sim.frame * 0.25) * 0.28;
      } else if (curStats.transport === 'Телега в тракторе без колёс') {
        speed = curMods.wheelTractor ? 5.2 : 1.7;
      }

      if (curWeather === 'Очень грязная' && !curStats.hasRubberBoots) {
        speed *= 0.78;
      }

      sim.player.x = Math.max(30, Math.min(WORLD_W - 30, sim.player.x + mx * speed * scale));
      sim.player.y = Math.max(40, Math.min(WORLD_H - 30, sim.player.y + my * speed * scale));

      if (mag > 0 && sim.frame % 10 === 0) {
        sim.footprints.push({ x: sim.player.x, y: sim.player.y + 12, alpha: 0.7 });
        if (sim.footprints.length > 40) sim.footprints.shift();
      }

      // 2. Flying Stone Animation
      if (sim.stoneFlying) {
        sim.stoneFlying.progress += 0.08 * scale;
        if (sim.stoneFlying.progress >= 1) {
          sim.stoneFlying = null;
        }
      }

      // 3. Cat Barsik AI (may swipe stone if left on ground!)
      sim.barsik.timer++;
      if (sim.barsik.hasStone) {
        // Run toward dumpster at (600, 140)
        const dx = 610 - sim.barsik.x;
        const dy = 140 - sim.barsik.y;
        const dist = Math.hypot(dx, dy);
        if (dist > 15) {
          sim.barsik.x += (dx / dist) * 2.1 * scale;
          sim.barsik.y += (dy / dist) * 2.1 * scale;
        }
      } else if (sim.stoneGround) {
        const dx = sim.stoneGround.x - sim.barsik.x;
        const dy = sim.stoneGround.y - sim.barsik.y;
        const dist = Math.hypot(dx, dy);
        if (dist > 10) {
          sim.barsik.x += (dx / dist) * 1.9 * scale;
          sim.barsik.y += (dy / dist) * 1.9 * scale;
        } else {
          sim.barsik.hasStone = true;
          sim.stoneGround = null;
          audio.playMeow();
          addLog('Кот Барсик', 'Пока камень валялся в грязи, Кот Барсик утащил его! Догони кота!', 'warning');
        }
      } else {
        sim.barsik.x += Math.sin(sim.frame * 0.02) * 0.6 * scale;
        sim.barsik.y += Math.cos(sim.frame * 0.015) * 0.4 * scale;
        if (curMods.breakGame) {
          sim.barsik.y -= Math.sin(sim.frame * 0.1) * 1.4 * scale;
        }
      }

      // 4. Police Grisha Wanted System
      const g = sim.grisha;
      if (curStats.wantedStars === 0) {
        g.x += g.patrolDir * 1.1 * scale;
        if (g.x > 900 || g.x < 480) g.patrolDir *= -1;
      } else {
        const dx = sim.player.x - g.x;
        const dy = sim.player.y - g.y;
        const dist = Math.hypot(dx, dy);
        const gSpeed = curStats.wantedStars === 1 ? 1.4 : curStats.wantedStars === 2 ? 2.55 : 2.9;
        if (dist > 20) {
          g.x += (dx / dist) * gSpeed * scale;
          g.y += (dy / dist) * gSpeed * scale;
        } else if (sim.frame - sim.lastHitTime > 90) {
          sim.lastHitTime = sim.frame;
          audio.playWhistle();
          setStats((s) => ({
            ...s,
            hp: Math.max(10, s.hp - 12),
            rubles: Math.max(0, s.rubles - 25),
            wantedStars: 0,
          }));
          addLog('Дядя Гриша', 'Участковый догнал тебя, выписал штраф 25 ₽ и огрел дубинкой (-12 HP).', 'warning');
        }

        // 3 Stars: Mama Bird strikes!
        if (curStats.wantedStars === 3 && sim.frame % 130 === 0) {
          sim.birdStrikes.push({
            x: sim.player.x + (Math.random() - 0.5) * 70,
            y: sim.player.y + (Math.random() - 0.5) * 70,
            r: 42,
            timer: 75,
          });
        }
      }

      for (let i = sim.birdStrikes.length - 1; i >= 0; i--) {
        const b = sim.birdStrikes[i];
        b.timer -= scale;
        if (b.timer <= 0) {
          const hitDist = Math.hypot(sim.player.x - b.x, sim.player.y - b.y);
          if (hitDist < b.r) {
            audio.playStoneHit();
            setStats((s) => ({ ...s, hp: Math.max(10, s.hp - 15) }));
            addLog('Мама Птица!', 'Пикирующий удар Мамы Птицы с воздуха (-15 HP)!', 'warning');
          }
          sim.birdStrikes.splice(i, 1);
        }
      }

      // 5. Nearest Interaction Check
      let foundId: string | null = null;
      let foundPrompt: string | null = null;
      let minDist = 85;

      const checkDist = (id: string, prompt: string, x: number, y: number) => {
        const d = Math.hypot(sim.player.x - x, sim.player.y - y);
        if (d < minDist) {
          minDist = d;
          foundId = id;
          foundPrompt = prompt;
        }
      };

      if (sim.barsik.hasStone) {
        checkDist('barsik_stone', 'Отобрать Камень на Оби у Барсика [E]', sim.barsik.x, sim.barsik.y);
      }
      if (sim.stoneGround) {
        checkDist('ground_stone', 'Подобрать Камень на Оби [E]', sim.stoneGround.x, sim.stoneGround.y);
      }
      checkDist('babka', 'Поговорить / Продать гречку Бабке Зинаиде [E]', sim.babka.x, sim.babka.y);
      checkDist('vasya', 'Поговорить с Трактористом Васей [E]', sim.vasya.x, sim.vasya.y);

      ZONES.forEach((z) => {
        checkDist(z.id, z.actionLabel, z.x + z.w / 2, z.y + z.h / 2);
      });

      if (curStats.hayQuestActive) {
        sim.hayBales.forEach((b) => {
          if (!b.taken) checkDist(`hay_${b.id}`, 'Угнать тюк сена [E]', b.x, b.y);
        });
      }

      setNearestTargetId((prev) => (prev !== foundId ? foundId : prev));
      setNearestPrompt((prev) => (prev !== foundPrompt ? foundPrompt : prev));

      // 6. Camera & Render
      const viewW = canvas.width;
      const viewH = canvas.height;
      const camX = Math.max(0, Math.min(WORLD_W - viewW, sim.player.x - viewW / 2));
      const camY = Math.max(0, Math.min(WORLD_H - viewH, sim.player.y - viewH / 2));

      ctx.save();
      ctx.fillStyle =
        curWeather === 'Очень грязная'
          ? '#221C15'
          : curWeather === 'Пасмурная'
            ? '#26211A'
            : curWeather === 'Ясная'
              ? '#312B22'
              : '#2A251D';
      ctx.fillRect(0, 0, viewW, viewH);

      if (curMods.breakGame && sim.frame % 45 < 4) {
        ctx.translate((Math.random() - 0.5) * 6, (Math.random() - 0.5) * 6);
      }

      ctx.translate(-camX, -camY);

      // Endless Field background
      ctx.fillStyle = '#252A1D';
      ctx.fillRect(720, 0, WORLD_W - 720, WORLD_H);
      ctx.fillStyle = '#2B3022';
      ctx.fillRect(0, 560, WORLD_W, WORLD_H - 560);

      // 3 Streets
      ctx.fillStyle = '#3B3630';
      ctx.fillRect(40, 285, 760, 56); // Ул. Гречневая
      ctx.fillRect(40, 465, 780, 52); // Ул. Майонезная
      ctx.fillRect(270, 240, 54, 460); // Проезд Тракторный

      ctx.fillStyle = '#8F8678';
      ctx.font = '12px Manrope, sans-serif';
      ctx.fillText(curMods.breakGame ? 'ул. Оби-Гречка 404' : 'ул. Гречневая', 65, 280);
      ctx.fillText('ул. Майонезная', 350, 460);
      ctx.fillText('Проезд Тракторный', 332, 645);
      ctx.fillText('БЕСКОНЕЧНОЕ ПОЛЕ С БЕРЁЗАМИ', 850, 140);

      // Mud Puddles
      sim.mudPuddles.forEach((p) => {
        ctx.fillStyle =
          curWeather === 'Очень грязная'
            ? '#1C1610'
            : curWeather === 'Пасмурная'
              ? '#201A13'
              : '#251F18';
        ctx.beginPath();
        ctx.ellipse(p.x, p.y, p.rx, p.ry, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#3C3328';
        ctx.stroke();
      });

      // Footprints
      sim.footprints.forEach((fp) => {
        ctx.fillStyle = `rgba(18, 15, 11, ${fp.alpha})`;
        ctx.beginPath();
        ctx.arc(fp.x, fp.y, 4, 0, Math.PI * 2);
        ctx.fill();
      });

      // Selpo Store
      ctx.fillStyle = '#4A3828';
      ctx.fillRect(240, 150, 200, 120);
      ctx.strokeStyle = '#6E5640';
      ctx.lineWidth = 3;
      ctx.strokeRect(240, 150, 200, 120);
      // Flickering Sign
      ctx.fillStyle = sim.frame % 90 < 7 ? '#524024' : '#E5A93C';
      ctx.fillRect(280, 134, 120, 26);
      ctx.fillStyle = '#141210';
      ctx.font = 'bold 15px Oswald, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('СЕЛЬПО', 340, 153);
      ctx.textAlign = 'left';

      // Fence with notes
      ctx.fillStyle = '#564331';
      ctx.fillRect(510, 175, 150, 18);
      ctx.fillStyle = '#F3EAD8';
      ctx.fillRect(530, 178, 14, 12);
      ctx.fillRect(565, 177, 16, 13);
      ctx.fillRect(605, 178, 14, 12);
      ctx.fillStyle = '#D5CBB8';
      ctx.font = '11px Manrope, sans-serif';
      ctx.fillText('Забор с записками', 525, 168);

      // Bus Stop
      ctx.fillStyle = '#2E4354';
      ctx.fillRect(110, 445, 120, 68);
      ctx.fillStyle = '#D5DCE2';
      ctx.font = '11px Manrope, sans-serif';
      ctx.fillText('ОСТАНОВКА', 124, 440);

      // Tractor without wheels + cart
      ctx.fillStyle = '#8F3F26';
      ctx.fillRect(855, 525, 76, 52);
      ctx.fillStyle = '#5C4B38';
      ctx.fillRect(940, 535, 58, 40); // cart
      if (curMods.wheelTractor) {
        ctx.fillStyle = '#111';
        ctx.beginPath();
        ctx.arc(870, 580, 12, 0, Math.PI * 2);
        ctx.arc(918, 580, 12, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = '#D5CBB8';
      ctx.fillText(curMods.wheelTractor ? 'Трактор (с колёсами!)' : 'Трактор без колёс', 845, 518);

      // Bicycle Aist (1 wheel)
      if (curStats.transport !== 'Велосипед «Аист» (1 колесо)') {
        ctx.strokeStyle = '#93C5FD';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.arc(488, 392, 10, 0, Math.PI * 2);
        ctx.moveTo(488, 392);
        ctx.lineTo(500, 376);
        ctx.stroke();
        ctx.fillStyle = '#C9C0B1';
        ctx.font = '11px Manrope, sans-serif';
        ctx.fillText('«Аист» (1 колесо)', 455, 368);
      }

      // Hay Bales
      sim.hayBales.forEach((b) => {
        if (b.taken) return;
        ctx.fillStyle = '#D4A74A';
        ctx.beginPath();
        ctx.arc(b.x, b.y, 16, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#8A6721';
        ctx.stroke();
      });

      // Birch Trees
      sim.birches.forEach((t) => {
        ctx.fillStyle = '#E6E2D8';
        ctx.fillRect(t.x - 5, t.y - 26, 10, 34);
        ctx.fillStyle = '#1F1E1B';
        ctx.fillRect(t.x - 4, t.y - 18, 5, 3);
        ctx.fillRect(t.x, t.y - 7, 4, 3);
        ctx.fillStyle = '#536A3D';
        ctx.beginPath();
        ctx.arc(t.x, t.y - 34, 22, 0, Math.PI * 2);
        ctx.fill();
      });

      // Stone on Ground
      if (sim.stoneGround) {
        ctx.fillStyle = '#94A3B8';
        ctx.beginPath();
        ctx.ellipse(sim.stoneGround.x, sim.stoneGround.y, 9, 7, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#E5A93C';
        ctx.stroke();
      }

      // Flying Stone
      if (sim.stoneFlying) {
        const sx =
          sim.stoneFlying.x + (sim.stoneFlying.tx - sim.stoneFlying.x) * sim.stoneFlying.progress;
        const sy =
          sim.stoneFlying.y +
          (sim.stoneFlying.ty - sim.stoneFlying.y) * sim.stoneFlying.progress -
          Math.sin(sim.stoneFlying.progress * Math.PI) * 45;
        ctx.fillStyle = '#CBD5E1';
        ctx.beginPath();
        ctx.arc(sx, sy, 7, 0, Math.PI * 2);
        ctx.fill();
      }

      // NPC: Babka Zinaida
      ctx.fillStyle = '#9D4EDD';
      ctx.beginPath();
      ctx.arc(sim.babka.x, sim.babka.y, 14, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#F4EFE6';
      ctx.font = '11px Manrope, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('Бабка Зинаида', sim.babka.x, sim.babka.y - 19);

      // NPC: Traktorist Vasya
      ctx.fillStyle = '#D97706';
      ctx.beginPath();
      ctx.arc(sim.vasya.x, sim.vasya.y, 14, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#F4EFE6';
      ctx.fillText('Тракторист Вася', sim.vasya.x, sim.vasya.y - 19);

      // NPC: Cat Barsik
      ctx.fillStyle = sim.barsik.hasStone ? '#F59E0B' : '#94A3B8';
      ctx.beginPath();
      ctx.arc(sim.barsik.x, sim.barsik.y, 9, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#F4EFE6';
      ctx.fillText(sim.barsik.hasStone ? 'Барсик (украл камень!)' : 'Кот Барсик', sim.barsik.x, sim.barsik.y - 14);

      // NPC: Police Officer Grisha
      ctx.fillStyle = curStats.wantedStars > 0 ? '#EF4444' : '#3B82F6';
      ctx.beginPath();
      ctx.arc(g.x, g.y, 15, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#F4EFE6';
      ctx.fillText(
        curStats.wantedStars === 0
          ? 'Дядя Гриша'
          : curStats.wantedStars === 1
            ? 'Гриша (ИДЁТ)'
            : curStats.wantedStars === 2
              ? 'Гриша (БЕЖИТ!)'
              : curStats.wantedStars === 3
                ? 'Гриша (ЗВОНИТ МАМЕ ПТИЦЕ!)'
                : 'Гриша (ВЫЗВАЛ СПОРТИКОВ!)',
        g.x,
        g.y - 20
      );

      // Mama Bird Strike Circles
      sim.birdStrikes.forEach((b) => {
        ctx.strokeStyle = 'rgba(239, 68, 68, 0.85)';
        ctx.fillStyle = 'rgba(239, 68, 68, 0.2)';
        ctx.beginPath();
        ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      });

      // Player (Bear in wet fursuit with 1 ear)
      const px = sim.player.x;
      const py = sim.player.y;
      ctx.fillStyle = '#7C4D2B';
      ctx.beginPath();
      ctx.arc(px, py, 16, 0, Math.PI * 2);
      ctx.fill();
      // Left ear only (right ear torn in Leonida!)
      ctx.beginPath();
      ctx.arc(px - 11, py - 14, 6, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#E5A93C';
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.fillStyle = '#F4EFE6';
      ctx.font = 'bold 11px Manrope, sans-serif';
      ctx.fillText('Ты (Медведь)', px, py - 24);
      ctx.textAlign = 'left';

      ctx.restore();

      // Dynamic Rain Overlay (zero draw cost in Ясная / Облачная)
      const drops = curWeather === 'Очень грязная' ? 55 : curWeather === 'Пасмурная' ? 22 : 0;
      if (drops > 0) {
        ctx.strokeStyle = 'rgba(180, 195, 210, 0.25)';
        ctx.lineWidth = 1;
        for (let i = 0; i < drops; i++) {
          const rx = ((i * 73 + sim.frame * 7) % viewW);
          const ry = ((i * 47 + sim.frame * 13) % viewH);
          ctx.beginPath();
          ctx.moveTo(rx, ry);
          ctx.lineTo(rx - 4, ry + 12);
          ctx.stroke();
        }
      }

      animId = window.requestAnimationFrame(tick);
    };

    animId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(animId);
  }, [addLog, setStats]);

  const toggleRadio = () => {
    const next = audio.toggleRadioChanson();
    setRadioOn(next);
    addLog('Радио Шансон', next ? 'Включено «Радио Шансон» с помехами.' : 'Радио выключено.');
  };

  return (
    <div className="min-h-screen bg-[#141210] text-[#EBE6DC] flex flex-col">
      {/* Compact Single-Row HUD */}
      <header className="border-b border-[#2C2721] px-5 py-3 flex flex-wrap items-center justify-between gap-4 max-w-[1400px] w-full mx-auto">
        <div className="flex items-center gap-4">
          <span className="font-display text-lg font-bold tracking-tight text-[#EBE6DC] whitespace-nowrap">
            GTA: SELPO
          </span>
          <div className="hidden sm:flex items-center gap-3 text-xs font-mono tabular-nums text-[#C9C0B1]">
            <span>HP {stats.hp}/{stats.maxHp}</span>
            <span aria-hidden="true">·</span>
            <span className="text-[#E5A93C] font-semibold">{stats.rubles} ₽</span>
            <span aria-hidden="true">·</span>
            <span>Гречка: {stats.grechka} п.</span>
            <span aria-hidden="true">·</span>
            <span>Спекуляция: {stats.reputation}</span>
            <span aria-hidden="true">·</span>
            <span>Погода: {weather}</span>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {/* Wanted Stars */}
          <div className="flex items-center gap-1 px-2.5 py-1.5 rounded-md bg-[#1D1A15] border border-[#2C2721] text-xs">
            <span className="text-[#9E9486] mr-1">Гриша:</span>
            {[1, 2, 3, 4, 5].map((n) => (
              <Star
                key={n}
                className={`w-3.5 h-3.5 ${
                  stats.wantedStars >= n
                    ? n >= 4
                      ? 'text-red-500 fill-red-500'
                      : 'text-[#E5A93C] fill-[#E5A93C]'
                    : 'text-[#3D362E]'
                }`}
              />
            ))}
          </div>

          {onSwitchTo3D && (
            <button
              onClick={onSwitchTo3D}
              className="px-3 py-1.5 rounded-md text-xs font-medium bg-[#E5A93C] text-[#141210] hover:bg-[#D4972B] cursor-pointer"
            >
              3D мир
            </button>
          )}

          <button
            onClick={toggleRadio}
            className={`px-3 py-1.5 rounded-md text-xs font-medium inline-flex items-center gap-1.5 border transition-colors cursor-pointer ${
              radioOn
                ? 'bg-[#E5A93C] text-[#141210] border-[#E5A93C]'
                : 'bg-[#1D1A15] text-[#C9C0B1] border-[#2C2721] hover:bg-[#27231D]'
            }`}
          >
            <Radio className="w-3.5 h-3.5" />
            Шансон
          </button>

          <button
            onClick={onOpenMods}
            className="px-3 py-1.5 rounded-md text-xs font-medium bg-[#1D1A15] border border-[#2C2721] hover:bg-[#27231D] inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Wrench className="w-3.5 h-3.5" />
            Моды
          </button>

          <button
            onClick={onToggleMute}
            aria-label="Звук"
            className="p-2 rounded-md bg-[#1D1A15] border border-[#2C2721] hover:bg-[#27231D] cursor-pointer"
          >
            {muted ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
          </button>

          <button
            onClick={onReturnTitle}
            aria-label="В меню"
            className="p-2 rounded-md bg-[#1D1A15] border border-[#2C2721] hover:bg-[#27231D] cursor-pointer"
          >
            <Home className="w-3.5 h-3.5" />
          </button>
        </div>
      </header>

      {/* Main Playable Grid */}
      <main className="flex-1 max-w-[1400px] w-full mx-auto p-5 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Canvas Area (8 cols) */}
        <div className="lg:col-span-8 space-y-3">
          <div className="relative rounded-xl overflow-hidden border border-[#2E2922] bg-[#191612]">
            <canvas
              ref={canvasRef}
              width={800}
              height={480}
              className="w-full h-auto block"
            />
            {nearestPrompt && (
              <div className="absolute bottom-4 left-4 right-4 flex items-center justify-between gap-3 px-4 py-2.5 rounded-lg bg-[#141210]/90 border border-[#E5A93C]/50">
                <span className="text-sm font-medium text-[#F4EFE6]">{nearestPrompt}</span>
                <button
                  onClick={handleInteract}
                  className="px-4 py-1.5 rounded-md bg-[#E5A93C] hover:bg-[#D4972B] text-[#141210] text-xs font-semibold shrink-0 cursor-pointer"
                >
                  Действие [E]
                </button>
              </div>
            )}
          </div>

          {/* Controls Strip + Touch D-pad */}
          <div className="flex flex-wrap items-center justify-between gap-4 p-4 rounded-xl border border-[#2C2721] bg-[#191612]">
            <div className="flex items-center gap-2">
              <button
                onMouseDown={() => (simRef.current.dpad.x = -1)}
                onMouseUp={() => (simRef.current.dpad.x = 0)}
                onMouseLeave={() => (simRef.current.dpad.x = 0)}
                className="p-2.5 rounded-lg bg-[#24201A] hover:bg-[#302A22] cursor-pointer"
                aria-label="Влево"
              >
                <ArrowLeft className="w-4 h-4" />
              </button>
              <div className="flex flex-col gap-1">
                <button
                  onMouseDown={() => (simRef.current.dpad.y = -1)}
                  onMouseUp={() => (simRef.current.dpad.y = 0)}
                  onMouseLeave={() => (simRef.current.dpad.y = 0)}
                  className="p-2 rounded-lg bg-[#24201A] hover:bg-[#302A22] cursor-pointer"
                  aria-label="Вверх"
                >
                  <ArrowUp className="w-4 h-4" />
                </button>
                <button
                  onMouseDown={() => (simRef.current.dpad.y = 1)}
                  onMouseUp={() => (simRef.current.dpad.y = 0)}
                  onMouseLeave={() => (simRef.current.dpad.y = 0)}
                  className="p-2 rounded-lg bg-[#24201A] hover:bg-[#302A22] cursor-pointer"
                  aria-label="Вниз"
                >
                  <ArrowDown className="w-4 h-4" />
                </button>
              </div>
              <button
                onMouseDown={() => (simRef.current.dpad.x = 1)}
                onMouseUp={() => (simRef.current.dpad.x = 0)}
                onMouseLeave={() => (simRef.current.dpad.x = 0)}
                className="p-2.5 rounded-lg bg-[#24201A] hover:bg-[#302A22] cursor-pointer"
                aria-label="Вправо"
              >
                <ArrowRight className="w-4 h-4" />
              </button>
              <div className="ml-2 text-xs text-[#9E9486]">
                <div>WASD / Стрелки — ходьба · E — действие · Пробел — Камень на Оби</div>
                <div className="text-[#C9C0B1] mt-0.5">Транспорт: {stats.transport}</div>
              </div>
            </div>

            <button
              onClick={() =>
                setWeather((w) => {
                  const next = WEATHER_CYCLE[(WEATHER_CYCLE.indexOf(w) + 1) % WEATHER_CYCLE.length];
                  addLog('Погода', `Погода изменилась на ${WEATHER_ACCUSATIVE[next]}.`);
                  return next;
                })
              }
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-[#322C24] bg-[#1E1A15] hover:bg-[#2A241D] text-xs font-medium cursor-pointer"
            >
              <CloudRain className="w-3.5 h-3.5 text-[#94A3B8]" />
              Сменить погоду
            </button>
          </div>
        </div>

        {/* Right Sidebar: Stone, Activities, Babka Voice & Log (4 cols) */}
        <div className="lg:col-span-4 space-y-4">
          {/* Kamen na Obi 12-Use Selector */}
          <div className="p-4 rounded-xl border border-[#2C2721] bg-[#191612] space-y-3">
            <div className="flex items-center gap-3">
              <img
                src={ASSETS.stoneArtifact}
                alt="Камень на Оби"
                referrerPolicy="no-referrer"
                className="w-12 h-12 rounded-lg object-cover shrink-0 bg-[#25211C]"
              />
              <div className="min-w-0">
                <div className="text-sm font-semibold text-[#F4EFE6]">
                  Камень на Оби ({stats.stoneVariant})
                </div>
                <div className="text-xs text-[#9E9486] font-mono tabular-nums">
                  Удача +{stats.luck} · Самооценка {stats.selfEsteem}
                </div>
              </div>
            </div>

            <select
              value={selectedStoneUseId}
              onChange={(e) => setSelectedStoneUseId(Number(e.target.value))}
              className="w-full rounded-lg border border-[#352F27] bg-[#141210] px-3 py-2 text-xs text-[#EBE6DC] focus:outline-none focus:border-[#E5A93C]"
            >
              {STONE_USES.map((u) => (
                <option key={u.id} value={u.id}>
                  {u.id}. {u.name}
                </option>
              ))}
            </select>

            <button
              onClick={handleUseStone}
              className="w-full py-2.5 rounded-lg bg-[#E5A93C] hover:bg-[#D4972B] text-[#141210] text-xs font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <Sparkles className="w-3.5 h-3.5" />
              Применить Камень [Пробел]
            </button>
          </div>

          {/* Babka Zinaida Radio/Mic Bubble */}
          <div className="p-4 rounded-xl border border-[#2C2721] bg-[#191612] space-y-2.5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <img
                  src={ASSETS.babkaPortrait}
                  alt="Бабка Зинаида"
                  referrerPolicy="no-referrer"
                  className="w-9 h-9 rounded-md object-cover bg-[#25211C]"
                />
                <div>
                  <div className="text-xs font-semibold text-[#F4EFE6]">Бабка Зинаида</div>
                  <div className="text-[11px] text-[#8D8477]">Озвучка с микрофона наушников</div>
                </div>
              </div>
              <button
                onClick={speakBabka}
                className="px-2.5 py-1.5 rounded-md bg-[#26211B] hover:bg-[#322B23] text-xs font-medium cursor-pointer"
              >
                Фраза
              </button>
            </div>
            <p className="text-xs text-[#DED6C8] leading-relaxed">{babkaSubtitle}</p>
          </div>

          {/* Activities, Mini-Games, Boss & DLC */}
          <div className="p-4 rounded-xl border border-[#2C2721] bg-[#191612] space-y-2.5">
            <div className="text-xs font-semibold text-[#9E9486]">Дела, мини-игры и сюжет</div>
            <div className="grid grid-cols-2 gap-2">
              <button
                onClick={() => setActiveMiniGame('QUEUE')}
                className="px-3 py-2 rounded-lg bg-[#221E19] hover:bg-[#2C2721] text-xs font-medium text-left cursor-pointer"
              >
                Очередь в Сельпо
              </button>
              <button
                onClick={() => setActiveMiniGame('BREAD_FIGHT')}
                className="px-3 py-2 rounded-lg bg-[#221E19] hover:bg-[#2C2721] text-xs font-medium text-left cursor-pointer"
              >
                Драка за батон
              </button>
              <button
                onClick={() => setActiveMiniGame('TAX_EVASION')}
                className="px-3 py-2 rounded-lg bg-[#221E19] hover:bg-[#2C2721] text-xs font-medium text-left cursor-pointer"
              >
                Уклонение от НДС
              </button>
              <button
                onClick={() => setFenceOpen(true)}
                className="px-3 py-2 rounded-lg bg-[#221E19] hover:bg-[#2C2721] text-xs font-medium text-left inline-flex items-center gap-1.5 cursor-pointer"
              >
                <BookOpen className="w-3.5 h-3.5 text-[#E5A93C]" />
                Забор с записками
              </button>
            </div>

            <button
              onClick={() => setActiveMiniGame('BOSS_SELPO')}
              className="w-full py-2.5 rounded-lg border border-red-900/50 bg-red-950/30 hover:bg-red-950/50 text-red-200 text-xs font-semibold cursor-pointer"
            >
              {stats.bossDefeated
                ? 'Майонез отбит! (Реванш с Геной)'
                : 'Босс: Отбить майонез у Гены и Директора'}
            </button>

            <button
              onClick={onLaunchDLC}
              className="w-full py-2.5 rounded-lg bg-[#2E3824] hover:bg-[#3A472D] text-[#E9F2DD] text-xs font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <Compass className="w-3.5 h-3.5" />
              DLC 1: Поехать в Ямполь с Матариком
            </button>

            {stats.dlcCompleted && (
              <button
                onClick={onLaunchFinale}
                className="w-full py-2.5 rounded-lg bg-[#E5A93C] hover:bg-[#D4972B] text-[#141210] text-xs font-semibold cursor-pointer"
              >
                Финал: Челябинск, мороженое и дед
              </button>
            )}
          </div>

          {/* Event Log */}
          <div className="p-4 rounded-xl border border-[#2C2721] bg-[#191612] space-y-2">
            <div className="text-xs font-semibold text-[#9E9486]">Хроника района</div>
            <div className="space-y-2">
              {logs.map((entry) => (
                <div
                  key={entry.id}
                  className="text-xs leading-relaxed border-b border-[#25201B] pb-1.5 last:border-b-0 last:pb-0"
                >
                  <span className="font-semibold text-[#E5A93C]">{entry.speaker}: </span>
                  <span className="text-[#D5CCBE]">{entry.text}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </main>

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

      {/* Active Mini-Game Modal */}
      {activeMiniGame && (
        <MiniGamesModal
          game={activeMiniGame}
          stats={stats}
          onClose={() => setActiveMiniGame(null)}
          onReward={(patch, msg) => {
            setStats((s) => ({ ...s, ...patch }));
            addLog('Событие', msg, 'loot');
          }}
        />
      )}
    </div>
  );
};
