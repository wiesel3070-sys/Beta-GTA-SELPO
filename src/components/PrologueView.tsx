import React, { useState, useEffect } from 'react';
import { ArrowRight, SkipForward, Footprints, Sparkles } from 'lucide-react';
import { ASSETS } from '../game/data';
import { audio } from '../game/audio';

interface PrologueViewProps {
  onComplete: () => void;
}

interface PrologueStep {
  id: string;
  time: string;
  location: string;
  title: string;
  paragraphs: string[];
  visual: 'leonida' | 'chase' | 'puddle' | 'selpo';
  choices: {
    label: string;
    effectNote?: string;
    nextStep?: number;
    requiresSprint?: boolean;
  }[];
}

const STEPS: PrologueStep[] = [
  {
    id: 'fence',
    time: '03:47 утра',
    location: 'Промзона Леониды',
    title: 'Дыра в заборе',
    paragraphs: [
      'Моросит дождь, который местные называют «экономический климат». Ты стоишь у забора с колючей проволокой, в фурсьюте. В Леониде не задают вопросов, если ты выглядишь как ходячий плюшевый медведь с глазами, в которых отражается вся безысходность района.',
      'За тобой — долги. Перед тобой — дыра в заборе. Слева — плакат «Леонида: город возможностей» (плакат 2007 года, возможности закончились в 2009-м). Справа — мусорный бак, в котором кто-то уже живёт и не хочет делиться.',
      'Ты делаешь шаг. Колючая проволока цепляет ухо фурсьюта и с треском отрывает его. Ухо падает в лужу. Ты смотришь на него. Ухо смотрит на тебя. Между вами — момент.',
    ],
    visual: 'leonida',
    choices: [
      { label: 'Не возвращаться за ухом. Бежать', nextStep: 1 },
      { label: 'Бросить прощальный взгляд на плакат 2007 года и бежать', nextStep: 1 },
    ],
  },
  {
    id: 'chase',
    time: '03:49 утра',
    location: 'Пустырь за гаражами',
    title: 'Погоня у костра из покрышек',
    paragraphs: [
      'Ты бежишь мимо гаражей, мимо костра из покрышек, мимо мужика, который кричит «Э, ты чё, медведь?!» — и не дожидаясь ответа, бежит за тобой. Фурсьют промок, хвост волочится по грязи, лапы скользят.',
      'Мужик сзади орёт: «СТОЙ, МЕДВЕДЬ, Я ТЕБЯ ЗНАЮ!» Ты не знаешь его. Но он, кажется, знает тебя. Это плохо. Впереди — Лужа. Глубина — метр, диаметр — как у сельского пруда, цвет — как у кофе из автомата на заправке.',
    ],
    visual: 'chase',
    choices: [
      { label: 'Прыгнуть в лужу с головой', requiresSprint: true, nextStep: 2 },
    ],
  },
  {
    id: 'puddle',
    time: 'Вне времени',
    location: 'Дно лужи',
    title: 'Плюх',
    paragraphs: [
      'Лужа оказывается глубже, чем кажется. Гораздо глубже. Ты уходишь в неё с головой, фурсьют набирает воду, и где-то на дне ты чувствуешь, как тебя затягивает.',
      'Вода пахнет тиной, бензином и чьими-то надеждами. Ты закрываешь глаза...',
    ],
    visual: 'puddle',
    choices: [
      { label: 'Открыть глаза', nextStep: 3 },
    ],
  },
  {
    id: 'awakening',
    time: 'Утро новой жизни',
    location: 'Крыльцо «СЕЛЬПО»',
    title: 'Камень на Оби',
    paragraphs: [
      'Ты лежишь лицом в грязи. Рядом — камень. Обычный серый камень. На нём — оби. Та самая, из названия. Ты берёшь его в лапу: +3 к удаче, -100 к самооценке.',
      'Над тобой нависает вывеска. Одна буква мигает: «СЕЛЬПО». Рядом стоит трактор без колёс. На крыльце сидит кот Барсик, смотрит на тебя как на должника и одобрительно мяукает. Где-то вдалеке бабка кричит: «ЗИНАИДА, МАЙОНЕЗ ПРИВЕЗЛИ!»',
      'Из-за угла выходит участковый Гриша (Гена) с дубинкой: «Понятно, Леонида? Ну, добро пожаловать в Сельпо. Главное — гречку не трогай до пятницы. И майонез. И бабку Зинаиду.» Ты дома. Насколько это вообще возможно.',
    ],
    visual: 'selpo',
    choices: [
      { label: 'Подняться из грязи и начать бизнес в Сельпо', nextStep: 4 },
    ],
  },
];

export const PrologueView: React.FC<PrologueViewProps> = ({ onComplete }) => {
  const [stepIdx, setStepIdx] = useState(0);
  const [runCharge, setRunCharge] = useState(0);
  const step = STEPS[stepIdx];

  useEffect(() => {
    setRunCharge(0);
  }, [stepIdx]);

  const handleChoice = (choice: PrologueStep['choices'][number]) => {
    if (choice.requiresSprint && runCharge < 100) {
      audio.playSquelch();
      setRunCharge((prev) => Math.min(100, prev + 34));
      return;
    }

    if (stepIdx === 2) {
      audio.playMeow();
    } else {
      audio.playSquelch();
    }

    if (choice.nextStep !== undefined && choice.nextStep < STEPS.length) {
      setStepIdx(choice.nextStep);
    } else {
      onComplete();
    }
  };

  return (
    <div className="min-h-screen bg-[#12100E] text-[#EBE6DC] flex flex-col">
      <header className="border-b border-[#2A251F] px-6 py-4 flex items-center justify-between max-w-[1160px] w-full mx-auto">
        <div className="flex items-center gap-3 text-sm">
          <span className="font-display font-bold tracking-wide text-[#E5A93C]">ПРОЛОГ</span>
          <span className="text-[#6F675C]">/</span>
          <span className="text-[#B8AFA0]">{step.time} · {step.location}</span>
        </div>
        <button
          onClick={onComplete}
          className="inline-flex items-center gap-1.5 text-xs text-[#9E9486] hover:text-[#EBE6DC] transition-colors cursor-pointer"
        >
          <SkipForward className="w-3.5 h-3.5" />
          Пропустить в Сельпо
        </button>
      </header>

      <main className="flex-1 max-w-[1160px] w-full mx-auto px-6 py-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
        {/* Visual Card */}
        <div className="lg:col-span-5">
          <div className="rounded-xl overflow-hidden border border-[#2C2721] bg-[#1B1814] aspect-square relative">
            <img
              src={
                step.visual === 'selpo'
                  ? ASSETS.stoneArtifact
                  : step.visual === 'puddle'
                    ? ASSETS.heroCover
                    : ASSETS.bearPortrait
              }
              alt={step.title}
              referrerPolicy="no-referrer"
              className={`w-full h-full object-cover transition-transform duration-500 ${
                step.visual === 'puddle' ? 'blur-[2px] brightness-75 scale-105' : ''
              }`}
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#12100E] via-transparent to-transparent" />
            <div className="absolute bottom-4 left-4 right-4 flex items-center justify-between text-xs text-[#C9C0B1] font-mono">
              <span>{step.visual === 'selpo' ? 'АРТЕФАКТ ПОЛУЧЕН' : 'ЛЕОНИДА · 2007–2009'}</span>
              <span>ШАГ {stepIdx + 1}/4</span>
            </div>
          </div>
        </div>

        {/* Narrative & Interactive Action */}
        <div className="lg:col-span-7 space-y-6">
          <div className="space-y-4">
            <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#F4EFE6]">
              {step.title}
            </h1>
            <div className="space-y-4 text-[#C9C0B1] text-base leading-relaxed">
              {step.paragraphs.map((p, i) => (
                <p key={i}>{p}</p>
              ))}
            </div>
          </div>

          {step.visual === 'chase' && (
            <div className="p-4 rounded-lg border border-[#352F27] bg-[#1A1713] space-y-2">
              <div className="flex items-center justify-between text-xs text-[#C9C0B1]">
                <span className="flex items-center gap-1.5">
                  <Footprints className="w-3.5 h-3.5 text-[#E5A93C]" />
                  Разбег перед прыжком (жми кнопку 3 раза!)
                </span>
                <span className="font-mono tabular-nums">{runCharge}%</span>
              </div>
              <div className="h-2 rounded bg-[#2B2620] overflow-hidden">
                <div
                  className="h-full bg-[#E5A93C] transition-all duration-150"
                  style={{ width: `${runCharge}%` }}
                />
              </div>
            </div>
          )}

          {step.visual === 'selpo' && (
            <div className="p-4 rounded-lg border border-[#352F27] bg-[#1A1713] flex items-center gap-4">
              <Sparkles className="w-5 h-5 text-[#E5A93C] shrink-0" />
              <div className="text-sm text-[#DED6C8]">
                Получен <strong className="text-[#E5A93C]">Камень на Оби</strong>: +3 к удаче, -100 к самооценке, 12 уникальных применений.
              </div>
            </div>
          )}

          <div className="flex flex-wrap gap-3 pt-2">
            {step.choices.map((c, idx) => (
              <button
                key={idx}
                onClick={() => handleChoice(c)}
                className="inline-flex items-center gap-2 px-5 py-3 rounded-lg bg-[#E5A93C] hover:bg-[#D4972B] text-[#141210] font-semibold text-sm transition-colors cursor-pointer"
              >
                <span>
                  {c.requiresSprint && runCharge < 100
                    ? `Бежать быстрее! (${Math.round(runCharge / 34)}/3)`
                    : c.label}
                </span>
                <ArrowRight className="w-4 h-4" />
              </button>
            ))}
          </div>
        </div>
      </main>
    </div>
  );
};
