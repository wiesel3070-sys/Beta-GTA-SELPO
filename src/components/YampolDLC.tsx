import React, { useState, useEffect, useCallback } from 'react';
import { Shovel, Compass, ArrowLeft, Shield, Award, Flame } from 'lucide-react';
import { ASSETS } from '../game/data';
import { audio } from '../game/audio';
import type { PlayerStats } from '../game/types';

interface YampolDLCProps {
  stats: PlayerStats;
  setStats: React.Dispatch<React.SetStateAction<PlayerStats>>;
  onBackToSelpo: () => void;
  onFinishToFinale: () => void;
}

type Mission = 1 | 2 | 3 | 4 | 5 | 6; // 6 = Rewards / Complete

const CLAY_TYPES = [
  { id: 'normal', name: 'Глина обычная', note: 'Месится нормально', pts: 20 },
  { id: 'yampol', name: 'Глина Ямпольская', note: 'Месится тяжело, +5 репутации', pts: 18 },
  { id: 'traitor', name: 'Глина предательская', note: 'Месится, но потом бьёт лопатой!', pts: 22 },
  { id: 'elite', name: 'Глина элитная', note: 'Месится только Камнем на Оби', pts: 30 },
] as const;

export const YampolDLC: React.FC<YampolDLCProps> = ({
  stats,
  setStats,
  onBackToSelpo,
  onFinishToFinale,
}) => {
  const [mission, setMission] = useState<Mission>(1);
  const [matarikLine, setMatarikLine] = useState(
    'Братан, тут три плана: 1) Ща всё будет. 2) Я знаю короткую дорогу. 3) Надо месить глину.'
  );

  // Mission 1 state: Cart stuck in mud QTE
  const [cartStage, setCartStage] = useState<1 | 2>(1);
  const [clayProgress, setClayProgress] = useState(0);

  // Mission 2 state: Infinite shifting tree maze
  const [mazeStep, setMazeStep] = useState(0);
  const [lastDir, setLastDir] = useState<string>('');
  const [barsikGone, setBarsikGone] = useState(false);
  const [mazeGrid, setMazeGrid] = useState<number[]>([0, 1, 0, 1, 0, 1, 0, 0, 1]);

  // Mission 3 state: Trenches & Clay Bandits
  const [trenchScore, setTrenchScore] = useState(0);
  const [clayIndex, setClayIndex] = useState(0);
  const [buffTimer, setBuffTimer] = useState(0);

  // Mission 4 state: Boss Глиномес Главный (3 phases)
  const [bossPhase, setBossPhase] = useState<1 | 2 | 3>(1);
  const [bossHp, setBossHp] = useState(150);
  const [soulRace, setSoulRace] = useState(0);

  // Mission 5 state: Exit Posadki
  const [exitClicks, setExitClicks] = useState(0);

  useEffect(() => {
    if (buffTimer <= 0) return;
    const t = window.setInterval(() => setBuffTimer((b) => Math.max(0, b - 1)), 1000);
    return () => window.clearInterval(t);
  }, [buffTimer]);

  // QTE Keyboard handler for E / Space / Shift
  const performKnead = useCallback(
    (mode: 'E' | 'SPACE' | 'SHIFT') => {
      if (mission === 1) {
        if (cartStage === 1 && mode === 'E') {
          audio.playClayKnead(false);
          setClayProgress((p) => {
            const next = p + 25;
            if (next >= 100) {
              setCartStage(2);
              setMatarikLine('Телега не двигается. Братан, надо месить глину сильнее! Жми [Пробел]!');
              return 0;
            }
            return next;
          });
        } else if (cartStage === 2 && (mode === 'SPACE' || mode === 'SHIFT')) {
          audio.playClayKnead(true);
          setClayProgress((p) => {
            const next = p + 34;
            if (next >= 100) {
              setMatarikLine('Вот видишь, братан, я знал. Поехали в посадки!');
              setMission(2);
              return 0;
            }
            return next;
          });
        } else {
          setMatarikLine('Э, братан, не так месишь. Смотри, как надо.');
        }
      } else if (mission === 4 && bossPhase === 3) {
        if (mode === 'SHIFT' || mode === 'SPACE') {
          audio.playClayKnead(true);
          setSoulRace((r) => {
            const next = r + 17;
            if (next >= 100) {
              setBossHp(0);
              setMatarikLine('Вот видишь, братан, я же говорил — ща всё будет!');
              setMission(5);
              return 100;
            }
            return next;
          });
        }
      }
    },
    [mission, cartStage, bossPhase]
  );

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'e' || e.key === 'E' || e.key === 'у' || e.key === 'У') {
        performKnead('E');
      } else if (e.key === ' ') {
        e.preventDefault();
        performKnead('SPACE');
      } else if (e.key === 'Shift') {
        performKnead('SHIFT');
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [performKnead]);

  // Mission 2: Posadki Labyrinth
  const stepMaze = (dir: 'Вперёд' | 'Назад' | 'Лево' | 'Право') => {
    audio.playSquelch();
    // Procedural regeneration whenever you turn around!
    if ((lastDir === 'Вперёд' && dir === 'Назад') || (lastDir === 'Лево' && dir === 'Право')) {
      setMazeGrid(Array.from({ length: 9 }, () => (Math.random() < 0.45 ? 1 : 0)));
      setMatarikLine('Ты обернулся — посадки перестроились! Братан, я знаю короткую дорогу!');
    } else if (dir === 'Вперёд') {
      setMatarikLine('Э, братан, не лезь вперёд, я знаю дорогу.');
    } else {
      setMatarikLine('Э, братан, ты где? Идём глубже в посадки.');
    }
    setLastDir(dir);

    setMazeStep((s) => {
      const next = s + 1;
      if (next === 3) {
        setBarsikGone(true);
        setMatarikLine('Через 40 минут мы всё ещё в посадках. Кот Барсик уже ушёл домой.');
      }
      if (next >= 5) {
        setMatarikLine('А вот и окопы! Банда «Глина» месит глину неправильно!');
        setMission(3);
        return 0;
      }
      return next;
    });
  };

  // Mission 3: Trench Clay Kneading & Combat
  const handleTrenchAction = (action: 'KNEAD' | 'STONE' | 'BAIT' | 'HEAL') => {
    const clay = CLAY_TYPES[clayIndex];

    if (action === 'BAIT') {
      setBuffTimer(10);
      setMatarikLine('«Э, слышь, иди сюда!» и «Ща всё будет!» — бафф на 10 секунд!');
      return;
    }

    if (action === 'HEAL') {
      audio.playCash();
      setStats((s) => ({ ...s, hp: Math.min(100, s.hp + 25) }));
      setMatarikLine('Матарик протягивает гречку: «Братан, ешь, это помогает.» (+25 HP)');
      return;
    }

    if (clay.id === 'elite' && action !== 'STONE') {
      setMatarikLine('Элитная глина в штабе месится ТОЛЬКО Камнем на Оби!');
      return;
    }

    audio.playClayKnead(action === 'STONE');

    if (clay.id === 'traitor') {
      setStats((s) => ({ ...s, hp: Math.max(15, s.hp - 12) }));
      setMatarikLine('Предательская глина замесилась, но ударила тебя лопатой (-12 HP)! Братан, пригнись!');
    } else if (clay.id === 'yampol') {
      setStats((s) => ({ ...s, reputation: s.reputation + 5 }));
      setMatarikLine('Ямпольская глина замесилась тяжело, но с уважением (+5 к репутации)!');
    } else {
      setMatarikLine(`Замесили: ${clay.name}. Матарик одобряет.`);
    }

    const bonus = buffTimer > 0 ? 10 : 0;
    const nextScore = trenchScore + clay.pts + bonus;
    if (nextScore >= 100) {
      setTrenchScore(100);
      setMatarikLine('Окопы зачищены! Впереди сарай-штаб и Глиномес Главный!');
      setMission(4);
    } else {
      setTrenchScore(nextScore);
      setClayIndex((i) => (i + 1) % CLAY_TYPES.length);
    }
  };

  // Mission 4: Boss Phases
  const bossAttack = () => {
    audio.playStoneHit();
    setBossHp((hp) => {
      const next = Math.max(0, hp - 28);
      if (next <= 100 && bossPhase === 1) {
        setBossPhase(2);
        setMatarikLine('Фаза 2: Лопаты! Машем лопатами, братан!');
      } else if (next <= 50 && bossPhase === 2) {
        setBossPhase(3);
        setMatarikLine('Фаза 3: Фаза души! Жми [Shift] или кнопку ниже, кто первый домесит с душой!');
      }
      return next;
    });
  };

  // Mission 5: Exit Posadki
  const handleExitStep = () => {
    audio.playSquelch();
    const next = exitClicks + 1;
    setExitClicks(next);
    if (next === 1) {
      setMatarikLine('Братан, я знаю короткую дорогу.');
    } else if (next === 2) {
      setMatarikLine('Через час вы всё ещё идёте по берёзовым посадкам...');
    } else {
      setMatarikLine('Вы выходите. Не туда. Но вы выходите. Матарик: «Ну, почти.»');
      setStats((s) => ({
        ...s,
        stoneVariant: 'Ямпольский (+2 к месиву)',
        hasShovel: true,
        hasRubberBoots: true,
        matarikTrust: true,
        dlcCompleted: true,
      }));
      setMission(6);
    }
  };

  return (
    <div className="min-h-screen bg-[#141210] text-[#EBE6DC] flex flex-col">
      <header className="border-b border-[#2C2721] px-6 py-4 flex items-center justify-between max-w-[1200px] w-full mx-auto">
        <div className="flex items-center gap-3">
          <button
            onClick={onBackToSelpo}
            className="inline-flex items-center gap-1.5 text-xs text-[#A89F91] hover:text-[#EBE6DC] cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            В Сельпо
          </button>
          <span className="text-[#4F473D]">/</span>
          <span className="font-display text-lg font-bold text-[#E5A93C]">
            DLC 1: ЯМПОЛЬ — ГРЯЗЬ, ПОСАДКИ И МАТАРИК ХАЙ
          </span>
        </div>
        <div className="text-xs font-mono tabular-nums text-[#C9C0B1]">
          HP {stats.hp}/100 · Миссия {Math.min(5, mission)}/5
        </div>
      </header>

      <main className="flex-1 max-w-[1200px] w-full mx-auto p-6 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Matarik Hai Companion Card */}
        <div className="lg:col-span-4 space-y-4">
          <div className="rounded-xl border border-[#2C2721] bg-[#191612] overflow-hidden">
            <img
              src={ASSETS.matarikPortrait}
              alt="Матарик Хай"
              referrerPolicy="no-referrer"
              className="w-full aspect-square object-cover bg-[#231F1A]"
            />
            <div className="p-4 space-y-2">
              <div className="flex items-center justify-between">
                <h2 className="font-display text-xl font-bold">Матарик Хай</h2>
                <span className="text-xs text-[#E5A93C]">Компаньон</span>
              </div>
              <p className="text-xs text-[#9E9486]">
                Армянин, камуфляж + две жилетки, лопата, кайло и второй экземпляр Камня на Оби.
              </p>
              <div className="p-3 rounded-lg bg-[#141210] border border-[#2C2721] text-sm text-[#F4EFE6]">
                «{matarikLine}»
              </div>
              {buffTimer > 0 && (
                <div className="text-xs text-emerald-400 font-mono tabular-nums">
                  Бафф «Ща всё будет»: {buffTimer}с (ничего не происходит, но приятно)
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Right: Active Mission Stage */}
        <div className="lg:col-span-8 p-6 rounded-xl border border-[#2C2721] bg-[#191612] space-y-6">
          {mission === 1 && (
            <div className="space-y-5">
              <div className="text-xs text-[#E5A93C] font-medium">Миссия 1 из 5</div>
              <h1 className="font-display text-3xl font-bold">Дорога в Ямполь</h1>
              <p className="text-sm text-[#C9C0B1] leading-relaxed">
                Телега, запряжённая в трактор без колёс, намертво застряла в грязи. Матарик достаёт всё, кроме колёс.
              </p>

              <div className="space-y-2">
                <div className="flex justify-between text-xs font-mono tabular-nums">
                  <span>{cartStage === 1 ? 'Этап 1: Месим глину [E]' : 'Этап 2: Месим сильнее [Пробел]'}</span>
                  <span>{clayProgress}%</span>
                </div>
                <div className="h-4 rounded-lg bg-[#2A251E] overflow-hidden">
                  <div className="h-full bg-[#E5A93C] transition-all" style={{ width: `${clayProgress}%` }} />
                </div>
              </div>

              <div className="flex flex-wrap gap-3">
                <button
                  onClick={() => performKnead('E')}
                  className="px-5 py-3 rounded-lg bg-[#2A241D] hover:bg-[#383027] text-sm font-semibold cursor-pointer"
                >
                  Месить глину [E]
                </button>
                <button
                  onClick={() => performKnead('SPACE')}
                  className="px-5 py-3 rounded-lg bg-[#E5A93C] hover:bg-[#D4972B] text-[#141210] text-sm font-semibold cursor-pointer"
                >
                  Месить сильнее! [Пробел]
                </button>
              </div>
            </div>
          )}

          {mission === 2 && (
            <div className="space-y-5">
              <div className="text-xs text-[#E5A93C] font-medium">Миссия 2 из 5 · {barsikGone ? 'Кот Барсик уже дома' : 'Кот Барсик плетётся сзади'}</div>
              <h1 className="font-display text-3xl font-bold">Посадки (лабиринт, который меняется)</h1>
              <p className="text-sm text-[#C9C0B1]">
                Деревья перестраиваются каждый раз, когда ты поворачиваешь назад. Пробивайся к окопам! ({mazeStep}/5)
              </p>

              <div className="grid grid-cols-3 gap-2 max-w-[220px]">
                {mazeGrid.map((tree, idx) => (
                  <div
                    key={idx}
                    className={`h-14 rounded-lg border border-[#2C2721] flex items-center justify-center text-xs ${
                      idx === 4
                        ? 'bg-[#E5A93C]/20 border-[#E5A93C] text-[#E5A93C] font-semibold'
                        : tree
                          ? 'bg-[#222B1D] text-[#84A968]'
                          : 'bg-[#141210] text-[#7D7568]'
                    }`}
                  >
                    {idx === 4 ? 'Вы' : tree ? 'Дерево' : 'Грязь'}
                  </div>
                ))}
              </div>

              <div className="flex flex-wrap gap-2.5">
                {(['Вперёд', 'Лево', 'Право', 'Назад'] as const).map((dir) => (
                  <button
                    key={dir}
                    onClick={() => stepMaze(dir)}
                    className="px-4 py-2.5 rounded-lg bg-[#27221B] hover:bg-[#342D24] text-sm font-semibold cursor-pointer"
                  >
                    {dir}
                  </button>
                ))}
              </div>
            </div>
          )}

          {mission === 3 && (
            <div className="space-y-5">
              <div className="text-xs text-[#E5A93C] font-medium">Миссия 3 из 5</div>
              <h1 className="font-display text-3xl font-bold">Окопы и Банда «Глина»</h1>
              <p className="text-sm text-[#C9C0B1]">
                Ребята в резиновых сапогах считают, что глина должна быть сухой. Покажи им правильный замес!
              </p>

              <div className="p-4 rounded-lg bg-[#141210] border border-[#2C2721] space-y-1">
                <div className="text-xs text-[#9E9486]">Текущий слой под лопатой:</div>
                <div className="text-lg font-bold text-[#E5A93C]">{CLAY_TYPES[clayIndex].name}</div>
                <div className="text-xs text-[#BEB5A6]">{CLAY_TYPES[clayIndex].note}</div>
              </div>

              <div className="space-y-1.5">
                <div className="flex justify-between text-xs font-mono tabular-nums">
                  <span>Прогресс штурма окопов</span>
                  <span>{trenchScore}%</span>
                </div>
                <div className="h-3.5 rounded bg-[#2A251E] overflow-hidden">
                  <div className="h-full bg-emerald-500 transition-all" style={{ width: `${trenchScore}%` }} />
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                <button
                  onClick={() => handleTrenchAction('KNEAD')}
                  className="px-3 py-2.5 rounded-lg bg-[#2A241D] hover:bg-[#383027] text-xs font-semibold cursor-pointer"
                >
                  Месить лопатой
                </button>
                <button
                  onClick={() => handleTrenchAction('STONE')}
                  className="px-3 py-2.5 rounded-lg bg-[#E5A93C] hover:bg-[#D4972B] text-[#141210] text-xs font-semibold cursor-pointer"
                >
                  Камнем на Оби
                </button>
                <button
                  onClick={() => handleTrenchAction('BAIT')}
                  className="px-3 py-2.5 rounded-lg bg-[#252B1E] hover:bg-[#313928] text-xs font-semibold cursor-pointer"
                >
                  «Э, слышь, сюда!»
                </button>
                <button
                  onClick={() => handleTrenchAction('HEAL')}
                  className="px-3 py-2.5 rounded-lg border border-[#352F27] bg-[#1A1713] text-xs font-semibold cursor-pointer"
                >
                  Гречка от Матарика
                </button>
              </div>
            </div>
          )}

          {mission === 4 && (
            <div className="space-y-5">
              <div className="text-xs text-red-400 font-medium">Миссия 4 из 5 · Штаб (Сарай)</div>
              <h1 className="font-display text-3xl font-bold">Босс: Глиномес Главный</h1>
              <p className="text-sm text-[#C9C0B1]">
                У него кайло побольше и сапоги порезиновее. Текущая фаза: {bossPhase} из 3 —{' '}
                {bossPhase === 1
                  ? 'Фаза глины (кидаемся!)'
                  : bossPhase === 2
                    ? 'Фаза лопат (машем!)'
                    : 'Фаза души (месим с душой [Shift]!)'}
              </p>

              <div className="space-y-2">
                <div className="flex justify-between text-xs font-mono tabular-nums">
                  <span>Здоровье Глиномеса Главного</span>
                  <span>{bossHp}/150 HP</span>
                </div>
                <div className="h-3.5 rounded bg-[#2A251E] overflow-hidden">
                  <div className="h-full bg-red-500 transition-all" style={{ width: `${(bossHp / 150) * 100}%` }} />
                </div>
              </div>

              {bossPhase < 3 ? (
                <button
                  onClick={bossAttack}
                  className="px-6 py-3 rounded-lg bg-[#E5A93C] hover:bg-[#D4972B] text-[#141210] font-semibold text-sm inline-flex items-center gap-2 cursor-pointer"
                >
                  <Shovel className="w-4 h-4" />
                  {bossPhase === 1 ? 'Кинуть Камень на Оби в сарай' : 'Вмазать лопатой!'}
                </button>
              ) : (
                <div className="space-y-3">
                  <div className="flex justify-between text-xs font-mono tabular-nums">
                    <span>Замес с душой [Shift]</span>
                    <span>{soulRace}%</span>
                  </div>
                  <div className="h-4 rounded bg-[#2A251E] overflow-hidden">
                    <div className="h-full bg-amber-400 transition-all" style={{ width: `${soulRace}%` }} />
                  </div>
                  <button
                    onClick={() => performKnead('SHIFT')}
                    className="w-full py-3.5 rounded-lg bg-[#E5A93C] hover:bg-[#D4972B] text-[#141210] font-bold text-sm inline-flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <Flame className="w-4 h-4" />
                    МЕСИТЬ С ДУШОЙ! [Shift]
                  </button>
                </div>
              )}
            </div>
          )}

          {mission === 5 && (
            <div className="space-y-5">
              <div className="text-xs text-[#E5A93C] font-medium">Миссия 5 из 5</div>
              <h1 className="font-display text-3xl font-bold">Выход из посадок</h1>
              <p className="text-sm text-[#C9C0B1]">
                Штаб освобождён, глина снова правильная. Теперь осталась самая сложная часть — выйти из бесконечных посадок.
              </p>
              <button
                onClick={handleExitStep}
                className="px-6 py-3 rounded-lg bg-[#E5A93C] hover:bg-[#D4972B] text-[#141210] font-semibold text-sm inline-flex items-center gap-2 cursor-pointer"
              >
                <Compass className="w-4 h-4" />
                {exitClicks === 0 ? 'Идти за Матариком по короткой дороге' : 'Идти дальше по посадкам...'}
              </button>
            </div>
          )}

          {mission === 6 && (
            <div className="space-y-5">
              <div className="flex items-center gap-2 text-emerald-400 text-xs font-semibold">
                <Award className="w-4 h-4" />
                DLC 1 ПРОЙДЕНО (Выход из посадок: не гарантируется, но вы вышли)
              </div>
              <h1 className="font-display text-3xl font-bold">Награды Ямполя получены</h1>
              <ul className="space-y-2 text-sm text-[#DED6C8]">
                <li className="flex items-center gap-2">
                  <Shield className="w-4 h-4 text-[#E5A93C]" />
                  <span>Камень на Оби (Ямпольский) — +2 к месиву глины</span>
                </li>
                <li className="flex items-center gap-2">
                  <Shovel className="w-4 h-4 text-[#E5A93C]" />
                  <span>Лопата Матарика и Резиновые сапоги (скользят, но меньше)</span>
                </li>
                <li className="flex items-center gap-2">
                  <Award className="w-4 h-4 text-[#E5A93C]" />
                  <span>Доверие Матарика — теперь он зовёт тебя «братан» официально</span>
                </li>
              </ul>

              <div className="flex flex-wrap gap-3 pt-2">
                <button
                  onClick={onFinishToFinale}
                  className="px-6 py-3 rounded-lg bg-[#E5A93C] hover:bg-[#D4972B] text-[#141210] font-semibold text-sm cursor-pointer"
                >
                  Финальная сцена: Челябинск, мороженое и дед
                </button>
                <button
                  onClick={onBackToSelpo}
                  className="px-5 py-3 rounded-lg border border-[#352F27] bg-[#1D1A15] hover:bg-[#27221B] text-sm font-medium cursor-pointer"
                >
                  Вернуться в Сельпо с наградами
                </button>
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  );
};
