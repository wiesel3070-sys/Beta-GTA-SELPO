import React, { useState, useEffect, useRef } from 'react';
import { X, ShoppingCart, ShieldAlert, Zap, Award } from 'lucide-react';
import { audio } from '../game/audio';
import type { ActiveMiniGame, PlayerStats } from '../game/types';

interface MiniGamesModalProps {
  game: Exclude<ActiveMiniGame, null>;
  stats: PlayerStats;
  onClose: () => void;
  onReward: (patch: Partial<PlayerStats>, message: string) => void;
}

export const MiniGamesModal: React.FC<MiniGamesModalProps> = ({
  game,
  stats,
  onClose,
  onReward,
}) => {
  if (game === 'QUEUE') {
    return <QueueMiniGame stats={stats} onClose={onClose} onReward={onReward} />;
  }
  if (game === 'BREAD_FIGHT') {
    return <BreadFightMiniGame stats={stats} onClose={onClose} onReward={onReward} />;
  }
  if (game === 'TAX_EVASION') {
    return <TaxEvasionMiniGame stats={stats} onClose={onClose} onReward={onReward} />;
  }
  return <SelpoBossFight stats={stats} onClose={onClose} onReward={onReward} />;
};

// 1. ОЧЕРЕДЬ В СЕЛЬПО: Симуляция очереди (NPC толкаются, воруют тележки, жалуются)
const QueueMiniGame: React.FC<Omit<MiniGamesModalProps, 'game'>> = ({
  stats,
  onClose,
  onReward,
}) => {
  const [position, setPosition] = useState(6); // 1 = касса
  const [cartIntact, setCartIntact] = useState(true);
  const [anger, setAnger] = useState(20);
  const [eventLog, setEventLog] = useState('Ты встал в конец очереди за просроченной гречкой. Впереди 5 человек.');
  const [finished, setFinished] = useState(false);

  useEffect(() => {
    if (finished) return;
    const timer = window.setInterval(() => {
      const roll = Math.random();
      if (roll < 0.35) {
        setEventLog('Бабка впереди: «Вас тут не стояло! Я с пяти утра за майонезом!»');
        setAnger((a) => Math.min(100, a + 10));
      } else if (roll < 0.65 && cartIntact) {
        setCartIntact(false);
        setEventLog('Мужик в трениках увёл твою тележку, пока ты моргал!');
        audio.playSquelch();
      } else {
        setPosition((p) => {
          const next = Math.max(1, p - 1);
          if (next === 1) {
            setFinished(true);
          }
          return next;
        });
        setEventLog('Очередь чуть сдвинулась вперёд под вздохи толпы.');
      }
    }, 1900);
    return () => window.clearInterval(timer);
  }, [finished, cartIntact]);

  const pushForward = () => {
    if (finished) return;
    audio.playSquelch();
    const nextPos = Math.max(1, position - 1);
    setPosition(nextPos);
    setAnger((a) => Math.min(100, a + 18));
    setEventLog('Ты аккуратно пролез локтем в фурсьюте. Толпа недовольно гудит.');
    if (nextPos === 1) {
      setFinished(true);
    }
  };

  const reclaimCart = () => {
    audio.playStoneHit();
    setCartIntact(true);
    setEventLog('Ты вернул тележку взглядом медведя без одного уха.');
  };

  const throwStoneInQueue = () => {
    if (!stats.hasStone || finished) return;
    audio.playStoneThrow();
    const nextPos = Math.max(1, position - 2);
    setPosition(nextPos);
    setAnger((a) => Math.min(100, a + 25));
    setEventLog('Ты кинул Камень на Оби в угол магазина! Все обернулись, ты прошёл на 2 места вперёд!');
    if (nextPos === 1) {
      setFinished(true);
    }
  };

  const claimCounter = () => {
    if (anger >= 95) {
      onReward(
        { hp: Math.max(15, stats.hp - 15), grechka: stats.grechka + 2 },
        'Очередь побила тебя авоськами, но 2 пачки гречки ты всё равно урвал!'
      );
    } else {
      audio.playCash();
      const gainedGrechka = cartIntact ? 4 : 2;
      onReward(
        {
          grechka: stats.grechka + gainedGrechka,
          rubles: Math.max(0, stats.rubles - 40),
        },
        `Ты добрался до кассы Сельпо! Куплено ${gainedGrechka} пачки просроченной гречки за 40 ₽.`
      );
    }
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/75 flex items-center justify-center p-4">
      <div className="w-full max-w-lg rounded-xl border border-[#352F27] bg-[#191612] text-[#EBE6DC] overflow-hidden">
        <div className="px-6 py-4 border-b border-[#2C2721] flex items-center justify-between">
          <div className="flex items-center gap-2">
            <ShoppingCart className="w-5 h-5 text-[#E5A93C]" />
            <h2 className="font-display text-xl font-bold">Очередь в Сельпо</h2>
          </div>
          <button onClick={onClose} className="p-2 rounded-lg hover:bg-[#26211B] cursor-pointer">
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6 space-y-5">
          <div className="grid grid-cols-3 gap-3 text-center">
            <div className="p-3 rounded-lg bg-[#141210] border border-[#2C2721]">
              <div className="text-xs text-[#9E9486]">Место</div>
              <div className="font-mono text-2xl font-bold text-[#E5A93C] tabular-nums">#{position}</div>
            </div>
            <div className="p-3 rounded-lg bg-[#141210] border border-[#2C2721]">
              <div className="text-xs text-[#9E9486]">Тележка</div>
              <div className="text-sm font-semibold mt-1.5">
                {cartIntact ? 'На месте (x2 лут)' : 'Украли!'}
              </div>
            </div>
            <div className="p-3 rounded-lg bg-[#141210] border border-[#2C2721]">
              <div className="text-xs text-[#9E9486]">Злость толпы</div>
              <div className="font-mono text-2xl font-bold text-amber-400 tabular-nums">{anger}%</div>
            </div>
          </div>

          <p className="text-sm text-[#DED6C8] bg-[#141210] border border-[#2C2721] rounded-lg p-4">
            {eventLog}
          </p>

          {!finished ? (
            <div className="flex flex-wrap gap-2.5">
              <button
                onClick={pushForward}
                className="px-4 py-2.5 rounded-lg bg-[#E5A93C] hover:bg-[#D4972B] text-[#141210] text-sm font-semibold cursor-pointer"
              >
                Пролезть без очереди
              </button>
              {!cartIntact && (
                <button
                  onClick={reclaimCart}
                  className="px-4 py-2.5 rounded-lg bg-[#2A241D] hover:bg-[#362F26] text-[#EBE6DC] text-sm font-medium cursor-pointer"
                >
                  Отбить тележку
                </button>
              )}
              {stats.hasStone && (
                <button
                  onClick={throwStoneInQueue}
                  className="px-4 py-2.5 rounded-lg border border-[#3C352C] bg-[#1E1A15] hover:bg-[#2A241D] text-sm font-medium cursor-pointer"
                >
                  Отвлечь камнем (-2 места)
                </button>
              )}
            </div>
          ) : (
            <button
              onClick={claimCounter}
              className="w-full py-3 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-sm cursor-pointer"
            >
              Забрать гречку на кассе!
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

// 2. ДРАКА ЗА ПОСЛЕДНИЙ БАТОН
const BreadFightMiniGame: React.FC<Omit<MiniGamesModalProps, 'game'>> = ({
  stats,
  onClose,
  onReward,
}) => {
  const [pull, setPull] = useState(50);
  const [timeLeft, setTimeLeft] = useState(10);
  const [outcome, setOutcome] = useState<'PLAYING' | 'WON' | 'LOST'>('PLAYING');

  useEffect(() => {
    if (outcome !== 'PLAYING') return;
    const interval = window.setInterval(() => {
      setPull((prev) => {
        const next = prev - 5.5;
        if (next <= 0) {
          setOutcome('LOST');
          return 0;
        }
        return next;
      });
    }, 180);

    const countdown = window.setInterval(() => {
      setTimeLeft((t) => {
        if (t <= 1) {
          setOutcome((curr) => (curr === 'PLAYING' ? 'LOST' : curr));
          return 0;
        }
        return t - 1;
      });
    }, 1000);

    return () => {
      window.clearInterval(interval);
      window.clearInterval(countdown);
    };
  }, [outcome]);

  const yankBread = () => {
    if (outcome !== 'PLAYING') return;
    audio.playClayKnead(true);
    setPull((prev) => {
      const next = prev + 12 + (stats.luck > 0 ? 2 : 0);
      if (next >= 100) {
        setOutcome('WON');
        return 100;
      }
      return next;
    });
  };

  const finish = () => {
    if (outcome === 'WON') {
      audio.playCash();
      onReward(
        { rubles: stats.rubles + 95, hp: Math.min(100, stats.hp + 15) },
        'Ты вырвал последний вчерашний батон! +15 HP и +95 ₽ с перепродажи корочки.'
      );
    } else {
      onReward(
        { hp: Math.max(10, stats.hp - 12) },
        'Дядька в фуфайке оказался проворнее. Батон ушёл, самооценка осталась -100.'
      );
    }
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/75 flex items-center justify-center p-4">
      <div className="w-full max-w-md rounded-xl border border-[#352F27] bg-[#191612] text-[#EBE6DC] overflow-hidden">
        <div className="px-6 py-4 border-b border-[#2C2721] flex items-center justify-between">
          <h2 className="font-display text-xl font-bold">Драка за последний батон</h2>
          <button onClick={onClose} className="p-2 rounded-lg hover:bg-[#26211B] cursor-pointer">
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6 space-y-5">
          <div className="flex justify-between text-xs text-[#9E9486] font-mono tabular-nums">
            <span>Противник тянет к себе</span>
            <span>Осталось: {timeLeft}с</span>
          </div>

          <div className="h-5 rounded-lg bg-[#2B251F] overflow-hidden border border-[#3A332A]">
            <div
              className="h-full bg-[#E5A93C] transition-all duration-75"
              style={{ width: `${pull}%` }}
            />
          </div>

          {outcome === 'PLAYING' ? (
            <button
              onClick={yankBread}
              className="w-full py-4 rounded-lg bg-[#E5A93C] hover:bg-[#D4972B] active:scale-[0.98] text-[#141210] font-bold text-base transition-transform cursor-pointer"
            >
              ТЯНУТЬ БАТОН НА СЕБЯ! (Жми быстро)
            </button>
          ) : (
            <div className="space-y-3">
              <p className="text-sm font-semibold text-center">
                {outcome === 'WON' ? 'Батон твой! Поздравляем, медведь.' : 'Батон потерян в схватке.'}
              </p>
              <button
                onClick={finish}
                className="w-full py-3 rounded-lg bg-[#2B251F] hover:bg-[#383028] text-sm font-semibold cursor-pointer"
              >
                Вернуться в Сельпо
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

// 3. УКЛОНЕНИЕ ОТ НАЛОГОВ (Мини-аркада на Canvas)
const TaxEvasionMiniGame: React.FC<Omit<MiniGamesModalProps, 'game'>> = ({
  stats,
  onClose,
  onReward,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [score, setScore] = useState(0);
  const [timeLeft, setTimeLeft] = useState(12);
  const [done, setDone] = useState(false);
  const playerXRef = useRef(200);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setTimeLeft((t) => {
        if (t <= 1) {
          setDone(true);
          return 0;
        }
        return t - 1;
      });
    }, 1000);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    if (done) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const items: { x: number; y: number; vy: number; kind: 'TAX' | 'GRECHKA' }[] = [];
    let animId = 0;
    let lastTime = performance.now();
    let spawnAccum = 0;

    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A' || e.key === 'ф' || e.key === 'Ф') {
        if (e.key === 'ArrowLeft') e.preventDefault();
        playerXRef.current = Math.max(24, playerXRef.current - 26);
      }
      if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D' || e.key === 'в' || e.key === 'В') {
        if (e.key === 'ArrowRight') e.preventDefault();
        playerXRef.current = Math.min(376, playerXRef.current + 26);
      }
    };
    window.addEventListener('keydown', handleKey);

    const loop = (now: number) => {
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;
      spawnAccum += dt;
      if (spawnAccum >= 0.36) {
        spawnAccum -= 0.36;
        items.push({
          x: 24 + Math.random() * 352,
          y: -15,
          vy: 2.8 + Math.random() * 2.2,
          kind: Math.random() < 0.55 ? 'TAX' : 'GRECHKA',
        });
      }

      ctx.fillStyle = '#141210';
      ctx.fillRect(0, 0, 400, 260);

      // Player fursuit bear
      ctx.fillStyle = '#9A6B3B';
      ctx.beginPath();
      ctx.arc(playerXRef.current, 228, 16, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#EBE6DC';
      ctx.font = '11px Manrope, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('Ты', playerXRef.current, 232);

      for (let i = items.length - 1; i >= 0; i--) {
        const it = items[i];
        it.y += it.vy * 60 * dt;

        if (it.kind === 'TAX') {
          ctx.fillStyle = '#DC2626';
          ctx.fillRect(it.x - 14, it.y - 10, 28, 20);
          ctx.fillStyle = '#FFFFFF';
          ctx.font = 'bold 10px monospace';
          ctx.fillText('НДС', it.x, it.y + 4);
        } else {
          ctx.fillStyle = '#E5A93C';
          ctx.beginPath();
          ctx.arc(it.x, it.y, 11, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = '#141210';
          ctx.font = 'bold 10px monospace';
          ctx.fillText('₽', it.x, it.y + 4);
        }

        const dx = it.x - playerXRef.current;
        const dy = it.y - 228;
        if (Math.hypot(dx, dy) < 26) {
          if (it.kind === 'TAX') {
            audio.playWhistle();
            setScore((s) => Math.max(0, s - 30));
          } else {
            audio.playCash();
            setScore((s) => s + 45);
          }
          items.splice(i, 1);
          continue;
        }

        if (it.y > 275) {
          items.splice(i, 1);
        }
      }

      animId = window.requestAnimationFrame(loop);
    };

    animId = window.requestAnimationFrame(loop);
    return () => {
      window.cancelAnimationFrame(animId);
      window.removeEventListener('keydown', handleKey);
    };
  }, [done]);

  const finish = () => {
    onReward(
      { rubles: stats.rubles + score, wantedStars: score > 100 ? 1 : stats.wantedStars },
      `Уклонение от налогов завершено! Сохранено прибыли: +${score} ₽.`
    );
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/75 flex items-center justify-center p-4">
      <div className="w-full max-w-md rounded-xl border border-[#352F27] bg-[#191612] text-[#EBE6DC] overflow-hidden">
        <div className="px-6 py-4 border-b border-[#2C2721] flex items-center justify-between">
          <h2 className="font-display text-xl font-bold">Уклонение от налогов</h2>
          <button onClick={onClose} className="p-2 rounded-lg hover:bg-[#26211B] cursor-pointer">
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6 space-y-4">
          <div className="flex justify-between text-xs font-mono tabular-nums text-[#C9C0B1]">
            <span>Спрятано от кассы: {score} ₽</span>
            <span>Время: {timeLeft}с</span>
          </div>

          <canvas
            ref={canvasRef}
            width={400}
            height={260}
            onMouseMove={(e) => {
              const rect = e.currentTarget.getBoundingClientRect();
              const x = ((e.clientX - rect.left) / rect.width) * 400;
              playerXRef.current = Math.max(24, Math.min(376, x));
            }}
            className="w-full rounded-lg border border-[#2C2721] cursor-ew-resize"
          />

          <p className="text-xs text-[#9E9486]">
            Двигай мышкой или A/D: лови пачки ₽ и уворачивайся от красных квитанций НДС.
          </p>

          {done && (
            <button
              onClick={finish}
              className="w-full py-3 rounded-lg bg-[#E5A93C] text-[#141210] font-semibold text-sm cursor-pointer"
            >
              Забрать спрятанную выручку (+{score} ₽)
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

// 4. ФИНАЛЬНЫЙ БОСС БАЗОВОЙ ИГРЫ: Участковый Гена (дубинка + принципы) и Директор Сельпо (украденный майонез)
const SelpoBossFight: React.FC<Omit<MiniGamesModalProps, 'game'>> = ({
  stats,
  onClose,
  onReward,
}) => {
  const [bossHp, setBossHp] = useState(120);
  const [playerHp, setPlayerHp] = useState(stats.hp);
  const [grechkaUsed, setGrechkaUsed] = useState(0);
  const [log, setLog] = useState(
    'Участковый Гена встал в дверях с дубинкой и принципами. За его спиной Директор Сельпо прижимает к груди последний майонез!'
  );
  const [victory, setVictory] = useState(false);
  const counterTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (counterTimerRef.current !== null) {
        window.clearTimeout(counterTimerRef.current);
      }
    };
  }, []);

  const strike = (kind: 'STONE' | 'GRECHKA_BRIBE' | 'DODGE') => {
    if (victory) return;

    if (kind === 'STONE') {
      if (!stats.hasStone) {
        setLog('Камень потерян! Бьёшь лапой фурсьюта — слабовато (-10 HP боссу).');
        setBossHp((b) => {
          const next = Math.max(0, b - 10);
          if (next === 0) setVictory(true);
          return next;
        });
      } else {
        audio.playStoneHit();
        const dmg = stats.stoneVariant.includes('Ямполь') ? 38 : 28;
        setBossHp((b) => {
          const next = Math.max(0, b - dmg);
          if (next === 0) setVictory(true);
          return next;
        });
        setLog(`Меткий бросок Камня на Оби прямо по фуражке! Урон ${dmg}.`);
      }
    } else if (kind === 'GRECHKA_BRIBE') {
      if (stats.grechka - grechkaUsed < 1) {
        setLog('Гречки нет! Гена не впечатлён пустыми карманами.');
        return;
      }
      audio.playCash();
      setGrechkaUsed((u) => u + 1);
      setBossHp((b) => {
        const next = Math.max(0, b - 35);
        if (next === 0) setVictory(true);
        return next;
      });
      setLog('Ты бросил пачку просроченной гречки — Директор Сельпо потянулся за ней и сбил Гену!');
    } else {
      audio.playSquelch();
      setPlayerHp((p) => Math.min(100, p + 12));
      setLog('Ты увернулся в лужу и восстановил дыхание (+12 HP).');
      return;
    }

    // Boss counterattack
    if (counterTimerRef.current !== null) {
      window.clearTimeout(counterTimerRef.current);
    }
    counterTimerRef.current = window.setTimeout(() => {
      counterTimerRef.current = null;
      setBossHp((currBoss) => {
        if (currBoss <= 0) return 0;
        const bossDmg = Math.floor(8 + Math.random() * 10);
        audio.playWhistle();
        setPlayerHp((p) => Math.max(5, p - bossDmg));
        return currBoss;
      });
    }, 240);
  };

  const claimMayo = () => {
    audio.playCash();
    onReward(
      {
        mayo: stats.mayo + 1,
        grechka: Math.max(0, stats.grechka - grechkaUsed),
        rubles: stats.rubles + 350,
        bossDefeated: true,
        wantedStars: 0,
        hp: playerHp,
      },
      'Победа! Ты вернул последнюю упаковку майонеза, победил Директора Сельпо и переубедил Участкового Гену (+350 ₽)!'
    );
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4">
      <div className="w-full max-w-lg rounded-xl border border-[#3C352C] bg-[#191612] text-[#EBE6DC] overflow-hidden">
        <div className="px-6 py-4 border-b border-[#2C2721] flex items-center justify-between">
          <div className="flex items-center gap-2">
            <ShieldAlert className="w-5 h-5 text-red-400" />
            <h2 className="font-display text-xl font-bold">Босс: Участковый Гена и Директор</h2>
          </div>
          <button onClick={onClose} className="p-2 rounded-lg hover:bg-[#26211B] cursor-pointer">
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6 space-y-5">
          <div className="space-y-3">
            <div>
              <div className="flex justify-between text-xs mb-1">
                <span>Принципы Гены и Директор</span>
                <span className="font-mono tabular-nums">{bossHp}/120 HP</span>
              </div>
              <div className="h-3 rounded bg-[#2B251F] overflow-hidden">
                <div className="h-full bg-red-500 transition-all" style={{ width: `${(bossHp / 120) * 100}%` }} />
              </div>
            </div>

            <div>
              <div className="flex justify-between text-xs mb-1">
                <span>Медведь в фурсьюте</span>
                <span className="font-mono tabular-nums">{playerHp}/100 HP</span>
              </div>
              <div className="h-3 rounded bg-[#2B251F] overflow-hidden">
                <div className="h-full bg-emerald-500 transition-all" style={{ width: `${playerHp}%` }} />
              </div>
            </div>
          </div>

          <p className="text-sm text-[#DED6C8] p-4 rounded-lg bg-[#141210] border border-[#2C2721]">
            {log}
          </p>

          {!victory ? (
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              <button
                onClick={() => strike('STONE')}
                className="px-3 py-2.5 rounded-lg bg-[#E5A93C] hover:bg-[#D4972B] text-[#141210] text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Zap className="w-3.5 h-3.5" />
                Кинуть Камень
              </button>
              <button
                onClick={() => strike('GRECHKA_BRIBE')}
                className="px-3 py-2.5 rounded-lg bg-[#2A241D] hover:bg-[#362F26] text-xs font-semibold cursor-pointer"
              >
                Отвлечь гречкой
              </button>
              <button
                onClick={() => strike('DODGE')}
                className="px-3 py-2.5 rounded-lg border border-[#383128] bg-[#1D1A15] hover:bg-[#27221B] text-xs font-semibold cursor-pointer"
              >
                Перекат в лужу
              </button>
            </div>
          ) : (
            <button
              onClick={claimMayo}
              className="w-full py-3 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-sm flex items-center justify-center gap-2 cursor-pointer"
            >
              <Award className="w-4 h-4" />
              Забрать последнюю упаковку майонеза!
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
