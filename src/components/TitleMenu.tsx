import React, { useState } from 'react';
import { Volume2, VolumeX, Wrench, Play, Compass, MapPin, Film, Download, SlidersHorizontal, Save } from 'lucide-react';
import { ASSETS } from '../game/data';
import { UPSCALER_OPTIONS, type GraphicsSettings } from '../game/graphicsSettings';
import type { ModConfig } from '../game/types';

interface TitleMenuProps {
  onStartPrologue: () => void;
  onStartOpenWorld: () => void;
  onLoadSaved?: () => void;
  savedSummary?: { savedAt: string; rubles: number; timeHours: number } | null;
  onStartDLC: () => void;
  onStartFinale: () => void;
  onOpenMods: () => void;
  onOpenSettings: () => void;
  onOpenDownloadExe: () => void;
  gfxSettings: GraphicsSettings;
  mods: ModConfig;
  muted: boolean;
  onToggleMute: () => void;
}

const PRESET_LABEL: Record<GraphicsSettings['preset'], string> = {
  low: 'Низкая',
  medium: 'Средняя',
  high: 'Высокая',
  ultra: 'Ультра',
  custom: 'Своя',
};

export const TitleMenu: React.FC<TitleMenuProps> = ({
  onStartPrologue,
  onStartOpenWorld,
  onLoadSaved,
  savedSummary,
  onStartDLC,
  onStartFinale,
  onOpenMods,
  onOpenSettings,
  onOpenDownloadExe,
  gfxSettings,
  mods,
  muted,
  onToggleMute,
}) => {
  const [imgError, setImgError] = useState(false);
  const activeModsCount = Object.values(mods).filter(Boolean).length;
  const isDesktopExe =
    typeof navigator !== 'undefined' && navigator.userAgent.includes('GTA-SELP-Desktop');
  const upscalerLabel =
    UPSCALER_OPTIONS.find((u) => u.id === gfxSettings.upscaler)?.label ?? 'Баланс';

  return (
    <div className="min-h-screen bg-[#110F0D] text-[#EBE6DC] flex flex-col">
      {/* Top Bar: 3-zone contract */}
      <header className="border-b border-white/10 bg-[#141210]/85 backdrop-blur-md px-6 py-3.5 flex items-center justify-between gap-8 max-w-[1320px] w-full mx-auto">
        <span className="font-display text-xl font-bold tracking-tight text-[#F6F1E8] whitespace-nowrap shrink-0">
          GTA: SELPO
        </span>

        <nav className="hidden md:flex items-center gap-6 text-sm text-[#A89F91]">
          <button
            onClick={onStartPrologue}
            className="hover:text-[#F6F1E8] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Пролог: Леонида
          </button>
          <button
            onClick={onStartOpenWorld}
            className="hover:text-[#F6F1E8] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Открытый мир
          </button>
          <button
            onClick={onStartDLC}
            className="hover:text-[#F6F1E8] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            DLC 1: Ямполь
          </button>
          <button
            onClick={onStartFinale}
            className="hover:text-[#F6F1E8] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Финал: Челябинск
          </button>
        </nav>

        <div className="flex items-center gap-2 shrink-0">
          <button
            onClick={onOpenSettings}
            aria-label="Настройки графики"
            title="Настройки графики и FSR"
            className="p-2.5 rounded-lg border border-white/10 bg-white/5 hover:bg-white/12 text-[#EBE6DC] transition-colors cursor-pointer"
          >
            <SlidersHorizontal className="w-4 h-4 text-[#E5A93C]" />
          </button>
          <button
            onClick={onToggleMute}
            aria-label={muted ? 'Включить звук' : 'Выключить звук'}
            className="p-2.5 rounded-lg border border-white/10 bg-white/5 hover:bg-white/12 text-[#EBE6DC] transition-colors cursor-pointer"
          >
            {muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
          </button>
          <button
            onClick={onStartPrologue}
            className="px-4 py-2 rounded-lg bg-[#E5A93C] hover:bg-[#D4972B] text-[#141210] text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Начать игру
          </button>
        </div>
      </header>

      {/* Main Hero */}
      <main className="flex-1 max-w-[1320px] w-full mx-auto px-6 py-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
        {/* Left Column: Narrative Pitch & Actions */}
        <div className="lg:col-span-5 flex flex-col justify-between gap-7">
          <div className="space-y-5">
            <div className="flex flex-wrap items-center gap-2 text-xs text-[#9E9486]">
              <span>Kamen na Obi Edition</span>
              <span aria-hidden="true">·</span>
              <span>Оценка камня: 10/10</span>
              <span aria-hidden="true">·</span>
              <span>Бабка Зинаида: 4/10 (раньше было лучше)</span>
            </div>

            <h1 className="font-display text-4xl sm:text-5xl font-bold leading-[1.06] text-[#F6F1E8]">
              Сколоти империю на просроченной гречке, пока не сдал дядя Гриша
            </h1>

            <p className="text-base leading-relaxed text-[#C4BBA9]">
              Единственный магазин в радиусе 200 километров, суровый постапокалиптический рай с берёзами и трактором без колёс. У тебя в лапе — легендарный камень на оби (+3 к удаче, -100 к самооценке).
            </p>

            {/* Primary CTA Row */}
            <div className="flex flex-col sm:flex-row flex-wrap gap-3 pt-1">
              {savedSummary && onLoadSaved && (
                <button
                  onClick={onLoadSaved}
                  className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-sm transition-colors whitespace-nowrap cursor-pointer shadow-lg shadow-emerald-900/30"
                >
                  <Save className="w-4 h-4" />
                  <span>
                    Продолжить ({String(Math.floor(savedSummary.timeHours) % 24).padStart(2, '0')}:
                    {String(Math.floor((savedSummary.timeHours % 1) * 60)).padStart(2, '0')} · {savedSummary.rubles}₽)
                  </span>
                </button>
              )}
              <button
                onClick={onStartPrologue}
                className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-lg bg-[#E5A93C] hover:bg-[#D4972B] text-[#141210] font-semibold text-sm transition-colors whitespace-nowrap cursor-pointer shadow-lg shadow-[#E5A93C]/15"
              >
                <Play className="w-4 h-4" />
                <span>Пройти пролог (3:47 утра)</span>
              </button>
              <button
                onClick={onStartOpenWorld}
                className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-lg border border-white/15 bg-white/5 hover:bg-white/12 text-[#EBE6DC] font-medium text-sm transition-colors whitespace-nowrap cursor-pointer"
              >
                <Compass className="w-4 h-4 text-[#E5A93C]" />
                <span>Сразу в Сельпо</span>
              </button>
            </div>

            {!isDesktopExe && (
              <div className="p-4 rounded-xl border border-white/10 bg-[#171411] flex items-center justify-between gap-4">
                <div className="min-w-0">
                  <div className="text-sm font-semibold text-[#F6F1E8]">
                    Версия для ПК (Windows .exe)
                  </div>
                  <div className="text-xs text-[#9E9486] mt-0.5 truncate">
                    Windows 10/11 (x64) · Автономный запуск без браузера
                  </div>
                </div>
                <button
                  onClick={onOpenDownloadExe}
                  className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-lg border border-[#E5A93C]/35 bg-[#E5A93C]/10 hover:bg-[#E5A93C]/20 text-[#E5A93C] text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Скачать .exe</span>
                </button>
              </div>
            )}
          </div>

          {/* Chapters, Graphics & Mods Quick Panel */}
          <div className="border-t border-white/10 pt-5 space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <button
                onClick={onStartDLC}
                className="text-left p-4 rounded-xl border border-white/10 bg-[#171411] hover:border-white/25 transition-colors cursor-pointer"
              >
                <div className="flex items-center justify-between mb-1">
                  <span className="text-xs text-[#E5A93C] font-medium">DLC 1</span>
                  <MapPin className="w-3.5 h-3.5 text-[#9E9486]" />
                </div>
                <div className="text-sm font-semibold text-[#EBE6DC]">Ямполь и посадки</div>
                <div className="text-xs text-[#8D8477] mt-1">Матарик Хай · 5 миссий</div>
              </button>

              <button
                onClick={onStartFinale}
                className="text-left p-4 rounded-xl border border-white/10 bg-[#171411] hover:border-white/25 transition-colors cursor-pointer"
              >
                <div className="flex items-center justify-between mb-1">
                  <span className="text-xs text-[#9E9486] font-medium">Финал</span>
                  <Film className="w-3.5 h-3.5 text-[#9E9486]" />
                </div>
                <div className="text-sm font-semibold text-[#EBE6DC]">Челябинск, вечер</div>
                <div className="text-xs text-[#8D8477] mt-1">Эскимо · Дед · Шансон</div>
              </button>

              <button
                onClick={onOpenSettings}
                className="text-left p-4 rounded-xl border border-white/10 bg-[#171411] hover:border-[#E5A93C]/55 transition-colors cursor-pointer"
              >
                <div className="flex items-center justify-between mb-1">
                  <span className="text-xs text-[#E5A93C] font-medium">Графика и FSR</span>
                  <SlidersHorizontal className="w-3.5 h-3.5 text-[#E5A93C]" />
                </div>
                <div className="text-sm font-semibold text-[#EBE6DC]">
                  {PRESET_LABEL[gfxSettings.preset]} · {upscalerLabel}
                </div>
                <div className="text-xs text-[#8D8477] mt-1">
                  Апскейлер · Тени · FPS лимит
                </div>
              </button>

              <button
                onClick={onOpenMods}
                className="text-left p-4 rounded-xl border border-white/10 bg-[#171411] hover:border-white/25 transition-colors cursor-pointer"
              >
                <div className="flex items-center justify-between mb-1">
                  <span className="text-xs text-[#9E9486] font-medium">Моды</span>
                  <Wrench className="w-3.5 h-3.5 text-[#9E9486]" />
                </div>
                <div className="text-sm font-semibold text-[#EBE6DC]">
                  Мод-менеджер ({activeModsCount}/4)
                </div>
                <div className="text-xs text-[#8D8477] mt-1">Работает, пока не сломает</div>
              </button>
            </div>
          </div>
        </div>

        {/* Right Column: Hero Key Art & Artifact Preview */}
        <div className="lg:col-span-7 flex flex-col gap-4">
          <div className="relative flex-1 min-h-[340px] rounded-2xl overflow-hidden border border-white/10 bg-[#171411] shadow-2xl">
            {!imgError ? (
              <img
                src={ASSETS.heroCover}
                alt="Магазин Сельпо в берёзах и трактор без колёс"
                referrerPolicy="no-referrer"
                onError={() => setImgError(true)}
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="w-full h-full flex flex-col items-center justify-center p-8 text-center bg-gradient-to-br from-[#231F1A] to-[#141210]">
                <span className="font-display text-3xl text-[#E5A93C]">СЕЛЬПО</span>
                <span className="text-sm text-[#9E9486] mt-2">
                  Единственный магазин в радиусе 200 км
                </span>
              </div>
            )}
            <div className="absolute inset-0 bg-gradient-to-t from-[#110F0D] via-[#110F0D]/25 to-transparent" />
            <div className="absolute bottom-5 left-5 right-5 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
              <div>
                <div className="text-xs text-[#E5A93C] font-medium">Погода: «ясная» · «облачная» · «пасмурная» · «очень грязная»</div>
                <div className="text-lg font-display font-semibold text-[#F6F1E8] mt-0.5">
                  3 улицы · 1 магазин · 1 остановка · бесконечное поле
                </div>
              </div>
              <div className="text-xs font-mono tabular-nums text-[#C9C0B1]">
                Удача +3 · Самооценка -100
              </div>
            </div>
          </div>

          {/* 3 Key Character / Item Strip */}
          <div className="grid grid-cols-3 gap-4">
            <div className="p-3 rounded-xl border border-white/10 bg-[#171411] flex items-center gap-3">
              <img
                src={ASSETS.bearPortrait}
                alt="Медведь в фурсьюте"
                referrerPolicy="no-referrer"
                className="w-12 h-12 rounded-md object-cover shrink-0 bg-[#26221D]"
              />
              <div className="min-w-0">
                <div className="text-sm font-semibold truncate">Человек и Лис</div>
                <div className="text-xs text-[#8D8477] truncate">Спасти лиса ночью</div>
              </div>
            </div>
            <div className="p-3 rounded-xl border border-white/10 bg-[#171411] flex items-center gap-3">
              <img
                src={ASSETS.babkaPortrait}
                alt="Бабка Зинаида"
                referrerPolicy="no-referrer"
                className="w-12 h-12 rounded-md object-cover shrink-0 bg-[#26221D]"
              />
              <div className="min-w-0">
                <div className="text-sm font-semibold truncate">Бабка Зинаида</div>
                <div className="text-xs text-[#8D8477] truncate">42 фразы с гарнитуры</div>
              </div>
            </div>
            <div className="p-3 rounded-xl border border-white/10 bg-[#171411] flex items-center gap-3">
              <img
                src={ASSETS.matarikPortrait}
                alt="Матарик Хай"
                referrerPolicy="no-referrer"
                className="w-12 h-12 rounded-md object-cover shrink-0 bg-[#26221D]"
              />
              <div className="min-w-0">
                <div className="text-sm font-semibold truncate">Матарик Хай</div>
                <div className="text-xs text-[#8D8477] truncate">Месит глину с душой</div>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};
