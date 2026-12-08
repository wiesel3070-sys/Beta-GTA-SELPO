import React, { useState, useEffect } from 'react';
import { Radio, RotateCcw, ArrowRight, Compass } from 'lucide-react';
import { ASSETS } from '../game/data';
import { audio } from '../game/audio';

interface ChelyabinskFinaleProps {
  onRestartTitle: () => void;
  onReturnSelpo: () => void;
}

interface FinaleBeat {
  title: string;
  speaker: string;
  lines: string[];
  buttonLabel: string;
}

const BEATS: FinaleBeat[] = [
  {
    title: 'Челябинск. Вечер.',
    speaker: 'Рассказчик',
    lines: [
      'Воздух пахнет бензином, металлом и надеждой (надежда — это выхлоп от «Лады»).',
      'Вы идёте по улице. Ты — в фурсьюте, одно ухо пришито ниткой от бабки Зинаиды, второе так и не нашли. Матарик Хай — в камуфляже, поверх жилетки ещё одна жилетка, на плече кайло, в кармане камень на оби (личный, второй экземпляр).',
      'Позади — Ямполь, посадки, окопы, глина. Глина всё ещё на сапогах. Глина всегда будет на сапогах. Это уже не грязь, это образ жизни.',
    ],
    buttonLabel: 'Подойти к синей палатке «МОРОЖЕННОЕ»',
  },
  {
    title: 'Синяя выцветшая палатка',
    speaker: 'Дед у палатки',
    lines: [
      'Впереди — палатка. Синяя, выцветшая, на ней написано от руки: «МОРОЖЕННОЕ». Рядом стоит дед. Дед — негр. Дед стоит и орёт так, что слышно на другом конце Челябинска:',
      '— МОРОЖЕННОЕ ПОКУПАЙТЕ! МОРОЖЕННОЕ! СВЕЖЕЕ! ЭСКИМО! СТАКАНЧИК! МОРОЖЕННОЕ ПОКУПАЙТЕ!',
      'Матарик останавливается. Смотрит на деда. Дед смотрит на Матарика. Между ними — понимание. Два человека, которые знают, как продавать и как покупать.',
    ],
    buttonLabel: '— Э, слышь, эскимо есть?',
  },
  {
    title: 'Купюра с надписью «гречка»',
    speaker: 'Торг',
    lines: [
      '— Есть, — говорит дед. — Тысяча рублей.',
      '— Тысяча? — Матарик щурится. — За два?',
      '— За два, — говорит дед. — За одно — полторы.',
      'Матарик достаёт тысячу рублей. Мятая купюра, на ней написано «гречка» ручкой. Отдаёт. Дед достаёт два эскимо. Эскимо подозрительно тёплое. Матарик берёт оба, одно отдаёт тебе. Ты смотришь на эскимо. Эскимо смотрит на тебя.',
    ],
    buttonLabel: 'Попробовать эскимо',
  },
  {
    title: 'Философская грусть',
    speaker: 'Матарик Хай',
    lines: [
      'Матарик разворачивает эскимо, откусывает половину. Жуёт. Медленно. Очень медленно. Его лицо меняется. Сначала — ничего. Потом — сомнение. Потом — осознание. Потом — философская грусть человека, который повидал многое, но не был готов к этому.',
      'Он проглатывает. Смотрит на эскимо. Смотрит на деда. Смотрит на тебя. И говорит:',
      '— Какое отвратительное мороженное на вкус. Словно собачьи какашки.',
      'Пауза. Дед делает вид, что не слышит. Дед умеет делать вид, что не слышит. Это его профессия.',
    ],
    buttonLabel: '— А вы что, ели собачьи какашки?',
  },
  {
    title: 'Второе эскимо',
    speaker: 'Достоинство',
    lines: [
      'Матарик смотрит на тебя с достоинством человека, которого только что поймали на слове, но он не собирается это признавать.',
      '— Никогда в жизни, — говорит он.',
      'Пауза.',
      '— Э, слышь, — говорит дед. — Второе эскимо брать будете? Тысяча рублей.',
      'Матарик молча достаёт ещё тысячу.',
    ],
    buttonLabel: 'Поднять камеру в небо Челябинска',
  },
];

export const ChelyabinskFinale: React.FC<ChelyabinskFinaleProps> = ({
  onRestartTitle,
  onReturnSelpo,
}) => {
  const [beatIdx, setBeatIdx] = useState(0);
  const [showCredits, setShowCredits] = useState(false);

  useEffect(() => {
    if (showCredits) {
      audio.toggleRadioChanson(true);
    }
    return () => {
      audio.toggleRadioChanson(false);
    };
  }, [showCredits]);

  const nextBeat = () => {
    audio.playSquelch();
    if (beatIdx < BEATS.length - 1) {
      setBeatIdx((i) => i + 1);
    } else {
      audio.playMeow();
      setShowCredits(true);
    }
  };

  if (showCredits) {
    return (
      <div className="min-h-screen bg-[#0D0C0B] text-[#EBE6DC] flex flex-col items-center justify-center p-6 text-center">
        <div className="max-w-xl w-full space-y-8">
          <div className="inline-flex items-center gap-2 text-xs text-[#E5A93C]">
            <Radio className="w-4 h-4" />
            <span>Играет «Радио Шансон» с помехами</span>
          </div>

          <div className="space-y-4">
            <h1 className="font-display text-4xl sm:text-5xl font-bold tracking-tight text-[#F4EFE6]">
              GTA: SELPO — KAMEN NA OBI EDITION
            </h1>
            <p className="text-base text-[#BEB5A6] leading-relaxed">
              Камера поднимается. Челябинск. Вечер. Дым. Кот Барсик сидит на мусорном баке и смотрит на всё это с презрением.
            </p>
          </div>

          <div className="p-6 rounded-xl border border-[#2C2721] bg-[#161411] space-y-2 text-sm text-[#C9C0B1]">
            <div>Главный предприниматель в одном ухе — Ты</div>
            <div>Товарищ по месиву глины — Матарик Хай</div>
            <div>42 фразы через гарнитуру — Бабка Зинаида</div>
            <div>Дубинка и принципы — Участковый Дядя Гриша (Гена)</div>
            <div>Презрение и воровство камней — Кот Барсик</div>
            <div className="pt-2 text-xs text-[#E5A93C]">
              Оценка критиков: 10/10 камень одобряет · Бабка Зинаида поставила 4
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-3">
            <button
              onClick={onReturnSelpo}
              className="inline-flex items-center gap-2 px-5 py-3 rounded-lg bg-[#E5A93C] hover:bg-[#D4972B] text-[#141210] font-semibold text-sm cursor-pointer"
            >
              <Compass className="w-4 h-4" />
              Свободная игра в Сельпо
            </button>
            <button
              onClick={onRestartTitle}
              className="inline-flex items-center gap-2 px-5 py-3 rounded-lg border border-[#352F27] bg-[#1B1814] hover:bg-[#26211B] text-sm font-medium cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              В главное меню
            </button>
          </div>
        </div>
      </div>
    );
  }

  const beat = BEATS[beatIdx];

  return (
    <div className="min-h-screen bg-[#12100E] text-[#EBE6DC] flex flex-col">
      <header className="border-b border-[#2A251F] px-6 py-4 flex items-center justify-between max-w-[1160px] w-full mx-auto">
        <div className="text-sm font-display font-bold text-[#E5A93C]">
          ФИНАЛЬНАЯ СЦЕНА · ЧЕЛЯБИНСК, МОРОЖЕНОЕ И ДЕД
        </div>
        <div className="text-xs font-mono text-[#8D8477]">
          Сцена {beatIdx + 1}/{BEATS.length}
        </div>
      </header>

      <main className="flex-1 max-w-[1160px] w-full mx-auto px-6 py-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
        <div className="lg:col-span-5 grid grid-cols-2 gap-3">
          <div className="rounded-xl overflow-hidden border border-[#2C2721] bg-[#191612]">
            <img
              src={ASSETS.bearPortrait}
              alt="Медведь с пришитым ухом"
              referrerPolicy="no-referrer"
              className="w-full aspect-square object-cover"
            />
            <div className="p-2.5 text-xs text-[#BEB5A6]">Ухо пришито ниткой бабки Зинаиды</div>
          </div>
          <div className="rounded-xl overflow-hidden border border-[#2C2721] bg-[#191612]">
            <img
              src={ASSETS.matarikPortrait}
              alt="Матарик Хай"
              referrerPolicy="no-referrer"
              className="w-full aspect-square object-cover"
            />
            <div className="p-2.5 text-xs text-[#BEB5A6]">Матарик (в двух жилетках)</div>
          </div>
        </div>

        <div className="lg:col-span-7 space-y-6">
          <div className="space-y-4">
            <div className="text-xs text-[#E5A93C] font-medium">{beat.speaker}</div>
            <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#F4EFE6]">
              {beat.title}
            </h1>
            <div className="space-y-3 text-base text-[#D5CCBE] leading-relaxed">
              {beat.lines.map((line, i) => (
                <p key={i}>{line}</p>
              ))}
            </div>
          </div>

          <button
            onClick={nextBeat}
            className="inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-[#E5A93C] hover:bg-[#D4972B] text-[#141210] font-semibold text-sm cursor-pointer"
          >
            <span>{beat.buttonLabel}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </main>
    </div>
  );
};
