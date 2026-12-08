import React from 'react';
import { X, SlidersHorizontal, Zap, RotateCcw, Sparkles } from 'lucide-react';
import {
  buildPresetSettings,
  detectHardwarePreset,
  UPSCALER_OPTIONS,
  type DrawDistanceMode,
  type ExposureLevelMode,
  type FpsLimitMode,
  type GraphicsSettings,
  type GrassDensityMode,
  type ShadowQuality,
  type UpscalerMode,
} from '../game/graphicsSettings';

interface GraphicsSettingsModalProps {
  settings: GraphicsSettings;
  onChange: (next: GraphicsSettings) => void;
  onClose: () => void;
}

export const GraphicsSettingsModal: React.FC<GraphicsSettingsModalProps> = ({
  settings,
  onChange,
  onClose,
}) => {
  const applyPreset = (preset: 'low' | 'medium' | 'high' | 'ultra') => {
    onChange(buildPresetSettings(preset, settings.showFps, settings.fpsLimit));
  };

  const updatePartial = (patch: Partial<GraphicsSettings>, markCustom = true) => {
    onChange({
      ...settings,
      ...patch,
      preset: markCustom ? 'custom' : settings.preset,
    });
  };

  const resetAuto = () => {
    const detected = detectHardwarePreset();
    onChange(buildPresetSettings(detected, settings.showFps, 0));
  };

  const upscalerActive =
    settings.upscaler !== 'native' || settings.fxaa || settings.bloom || settings.colorGrade;

  return (
    <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4">
      <div className="max-w-2xl w-full rounded-xl border border-[#2C2721] bg-[#181512] text-[#EBE6DC] overflow-hidden shadow-2xl">
        {/* Header */}
        <div className="px-6 py-4 border-b border-[#2C2721] flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <SlidersHorizontal className="w-5 h-5 text-[#E5A93C] shrink-0" />
            <div>
              <h2 className="font-display text-lg font-bold text-[#F4EFE6]">
                Настройки графики, ремастера и апскейлера
              </h2>
              <p className="text-xs text-[#9E9486]">
                Изменения применяются сразу · Сохраняются автоматически
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            aria-label="Закрыть настройки"
            className="p-2 rounded-lg border border-[#2C2721] bg-[#201C17] hover:bg-[#2A241E] text-[#C9C0B1] hover:text-[#F4EFE6] transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6 space-y-6 max-h-[76vh] overflow-y-auto">
          {/* 1. Overall Quality Preset */}
          <div className="space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <span className="text-sm font-semibold text-[#F4EFE6]">Общий профиль графики</span>
              <button
                onClick={resetAuto}
                className="inline-flex items-center gap-1.5 text-xs text-[#E5A93C] hover:underline cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Автоподбор под видеокарту
              </button>
            </div>
            <div className="grid grid-cols-5 gap-2 p-1 rounded-lg bg-[#12100E] border border-[#2C2721]">
              {(
                [
                  { id: 'low', label: 'Низкая' },
                  { id: 'medium', label: 'Средняя' },
                  { id: 'high', label: 'Высокая' },
                  { id: 'ultra', label: 'Ультра' },
                  { id: 'custom', label: 'Своя' },
                ] as const
              ).map((item) => {
                const active = settings.preset === item.id;
                const disabled = item.id === 'custom';
                return (
                  <button
                    key={item.id}
                    type="button"
                    disabled={disabled}
                    onClick={() => {
                      if (item.id !== 'custom') applyPreset(item.id);
                    }}
                    className={`py-2 px-2 rounded-md text-xs font-semibold transition-colors whitespace-nowrap ${
                      active
                        ? 'bg-[#E5A93C] text-[#141210]'
                        : disabled
                          ? 'text-[#6B6358] cursor-default'
                          : 'text-[#BEB5A6] hover:text-[#F4EFE6] hover:bg-[#1E1A16] cursor-pointer'
                    }`}
                  >
                    {item.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* 2. Spatial Upscaler (FSR / Render Scale + RCAS) */}
          <div className="space-y-3 pt-2 border-t border-[#2C2721]">
            <div className="flex items-start justify-between gap-4">
              <div>
                <div className="flex items-center gap-2">
                  <Zap className="w-4 h-4 text-[#E5A93C]" />
                  <span className="text-sm font-semibold text-[#F4EFE6]">
                    Апскейлер FSR / Рендер-масштаб
                  </span>
                </div>
                <p className="text-xs text-[#9E9486] mt-1 leading-relaxed">
                  Пространственный апскейлер с адаптивной резкостью RCAS, однопроходным свечением (HDR Glow) и сглаживанием FXAA. Ускоряет игру на слабых видеокартах и убирает лесенки.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {UPSCALER_OPTIONS.map((opt) => {
                const active = settings.upscaler === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => updatePartial({ upscaler: opt.id as UpscalerMode })}
                    className={`text-left p-3 rounded-lg border transition-colors cursor-pointer ${
                      active
                        ? 'border-[#E5A93C] bg-[#292218]'
                        : 'border-[#2C2721] bg-[#141210] hover:border-[#4D4438]'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className={`text-xs font-semibold ${active ? 'text-[#E5A93C]' : 'text-[#F4EFE6]'}`}>
                        {opt.label}
                      </span>
                      <span className="text-[11px] font-mono tabular-nums text-[#9E9486]">
                        {opt.scaleText}
                      </span>
                    </div>
                    <div className="text-[11px] text-[#8D8477] mt-1 leading-snug">{opt.desc}</div>
                  </button>
                );
              })}
            </div>

            {/* RCAS Sharpness Slider */}
            <div className={`pt-2 ${upscalerActive ? '' : 'opacity-45 pointer-events-none'}`}>
              <div className="flex items-center justify-between text-xs mb-1.5">
                <span className="text-[#DED6C8] font-medium">Резкость апскейлера (RCAS)</span>
                <span className="font-mono tabular-nums text-[#E5A93C] font-semibold">
                  {settings.sharpness}%
                </span>
              </div>
              <input
                type="range"
                min={0}
                max={100}
                step={5}
                value={settings.sharpness}
                onChange={(e) => updatePartial({ sharpness: Number(e.target.value) })}
                className="w-full accent-[#E5A93C] cursor-pointer"
              />
            </div>
          </div>

          {/* 3. Remaster Effects (Glow, FXAA, Sky Dome, Wind Grass) */}
          <div className="space-y-3 pt-2 border-t border-[#2C2721]">
            <div className="flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-[#E5A93C]" />
              <span className="text-sm font-semibold text-[#F4EFE6]">Эффекты ремастера</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
              <button
                type="button"
                onClick={() => updatePartial({ bloom: !settings.bloom })}
                className={`p-3 rounded-lg border text-left transition-colors cursor-pointer ${
                  settings.bloom
                    ? 'border-[#E5A93C] bg-[#292218]'
                    : 'border-[#2C2721] bg-[#141210] hover:border-[#4D4438]'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-[#F4EFE6]">Свечение (Glow)</span>
                  <span className={`text-[11px] font-semibold ${settings.bloom ? 'text-[#E5A93C]' : 'text-[#7C7367]'}`}>
                    {settings.bloom ? 'Вкл' : 'Выкл'}
                  </span>
                </div>
                <div className="text-[11px] text-[#8D8477] mt-1">Ореол фар, фонарей и вывесок</div>
              </button>

              <button
                type="button"
                onClick={() => updatePartial({ fxaa: !settings.fxaa })}
                className={`p-3 rounded-lg border text-left transition-colors cursor-pointer ${
                  settings.fxaa
                    ? 'border-[#E5A93C] bg-[#292218]'
                    : 'border-[#2C2721] bg-[#141210] hover:border-[#4D4438]'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-[#F4EFE6]">Сглаживание FXAA</span>
                  <span className={`text-[11px] font-semibold ${settings.fxaa ? 'text-[#E5A93C]' : 'text-[#7C7367]'}`}>
                    {settings.fxaa ? 'Вкл' : 'Выкл'}
                  </span>
                </div>
                <div className="text-[11px] text-[#8D8477] mt-1">Убирает лесенки на краях</div>
              </button>

              <button
                type="button"
                onClick={() => updatePartial({ skyDome: !settings.skyDome })}
                className={`p-3 rounded-lg border text-left transition-colors cursor-pointer ${
                  settings.skyDome
                    ? 'border-[#E5A93C] bg-[#292218]'
                    : 'border-[#2C2721] bg-[#141210] hover:border-[#4D4438]'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-[#F4EFE6]">Небо и закаты</span>
                  <span className={`text-[11px] font-semibold ${settings.skyDome ? 'text-[#E5A93C]' : 'text-[#7C7367]'}`}>
                    {settings.skyDome ? 'Вкл' : 'Выкл'}
                  </span>
                </div>
                <div className="text-[11px] text-[#8D8477] mt-1">Градиент неба, солнце и звёзды</div>
              </button>

              <button
                type="button"
                onClick={() => updatePartial({ colorGrade: !settings.colorGrade })}
                className={`p-3 rounded-lg border text-left transition-colors cursor-pointer ${
                  settings.colorGrade
                    ? 'border-[#E5A93C] bg-[#292218]'
                    : 'border-[#2C2721] bg-[#141210] hover:border-[#4D4438]'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-[#F4EFE6]">Сочный цветокор</span>
                  <span className={`text-[11px] font-semibold ${settings.colorGrade ? 'text-[#E5A93C]' : 'text-[#7C7367]'}`}>
                    {settings.colorGrade ? 'Вкл' : 'Выкл'}
                  </span>
                </div>
                <div className="text-[11px] text-[#8D8477] mt-1">Кинематографичный контраст и тон</div>
              </button>

              <button
                type="button"
                onClick={() => updatePartial({ textureQuality: settings.textureQuality === 'high' ? 'standard' : 'high' })}
                className={`p-3 rounded-lg border text-left transition-colors cursor-pointer ${
                  settings.textureQuality === 'high'
                    ? 'border-[#E5A93C] bg-[#292218]'
                    : 'border-[#2C2721] bg-[#141210] hover:border-[#4D4438]'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-[#F4EFE6]">Чёткость текстур</span>
                  <span className={`text-[11px] font-semibold ${settings.textureQuality === 'high' ? 'text-[#E5A93C]' : 'text-[#7C7367]'}`}>
                    {settings.textureQuality === 'high' ? 'Анизо x8' : 'Стандарт'}
                  </span>
                </div>
                <div className="text-[11px] text-[#8D8477] mt-1">Резкий асфальт и вывески вдали</div>
              </button>

              <button
                type="button"
                onClick={() => updatePartial({ softShadows: !settings.softShadows })}
                className={`p-3 rounded-lg border text-left transition-colors cursor-pointer ${
                  settings.softShadows
                    ? 'border-[#E5A93C] bg-[#292218]'
                    : 'border-[#2C2721] bg-[#141210] hover:border-[#4D4438]'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-[#F4EFE6]">Мягкие тени (PCFSoft)</span>
                  <span className={`text-[11px] font-semibold ${settings.softShadows ? 'text-[#E5A93C]' : 'text-[#7C7367]'}`}>
                    {settings.softShadows ? 'Вкл' : 'Выкл'}
                  </span>
                </div>
                <div className="text-[11px] text-[#8D8477] mt-1">Плавные полутени или +FPS</div>
              </button>

              <button
                type="button"
                onClick={() => updatePartial({ weatherParticles: !settings.weatherParticles })}
                className={`p-3 rounded-lg border text-left transition-colors cursor-pointer sm:col-span-2 lg:col-span-3 ${
                  settings.weatherParticles
                    ? 'border-[#E5A93C] bg-[#292218]'
                    : 'border-[#2C2721] bg-[#141210] hover:border-[#4D4438]'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-[#F4EFE6]">Частицы погоды, дождя и дыма</span>
                  <span className={`text-[11px] font-semibold ${settings.weatherParticles ? 'text-[#E5A93C]' : 'text-[#7C7367]'}`}>
                    {settings.weatherParticles ? 'Вкл' : 'Откл (+FPS)'}
                  </span>
                </div>
                <div className="text-[11px] text-[#8D8477] mt-1">
                  Отключи на слабом ПК, чтобы убрать дождь и выхлоп для максимальной плавности
                </div>
              </button>
            </div>

            <div className="space-y-2">
              <span className="text-xs font-semibold text-[#DED6C8] block">
                Живая трава на ветру (1 вызов отрисовки)
              </span>
              <div className="grid grid-cols-3 gap-1.5 p-1 rounded-lg bg-[#12100E] border border-[#2C2721]">
                {(
                  [
                    { id: 'off', label: 'Выкл' },
                    { id: 'medium', label: 'Средняя' },
                    { id: 'high', label: 'Густая' },
                  ] as { id: GrassDensityMode; label: string }[]
                ).map((g) => (
                  <button
                    key={g.id}
                    type="button"
                    onClick={() => updatePartial({ grassDensity: g.id })}
                    className={`py-1.5 px-2 rounded-md text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                      settings.grassDensity === g.id
                        ? 'bg-[#2C2721] text-[#E5A93C] font-semibold'
                        : 'text-[#9E9486] hover:text-[#EBE6DC]'
                    }`}
                  >
                    {g.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* 4. Draw Distance & Shadows */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-[#2C2721]">
            <div className="space-y-2">
              <span className="text-xs font-semibold text-[#DED6C8] block">
                Дальность прорисовки
              </span>
              <div className="grid grid-cols-4 gap-1.5 p-1 rounded-lg bg-[#12100E] border border-[#2C2721]">
                {(
                  [
                    { id: 'near', label: '72 м' },
                    { id: 'medium', label: '112 м' },
                    { id: 'far', label: '165 м' },
                    { id: 'ultra', label: '205 м' },
                  ] as { id: DrawDistanceMode; label: string }[]
                ).map((d) => (
                  <button
                    key={d.id}
                    type="button"
                    onClick={() => updatePartial({ drawDistance: d.id })}
                    className={`py-1.5 px-1.5 rounded-md text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                      settings.drawDistance === d.id
                        ? 'bg-[#2C2721] text-[#E5A93C] font-semibold'
                        : 'text-[#9E9486] hover:text-[#EBE6DC]'
                    }`}
                  >
                    {d.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-2">
              <span className="text-xs font-semibold text-[#DED6C8] block">Тени за игроком</span>
              <div className="grid grid-cols-4 gap-1.5 p-1 rounded-lg bg-[#12100E] border border-[#2C2721]">
                {(
                  [
                    { id: 'off', label: 'Выкл' },
                    { id: 'low', label: '512px' },
                    { id: 'high', label: '1024px' },
                    { id: 'ultra', label: '2048px' },
                  ] as { id: ShadowQuality; label: string }[]
                ).map((s) => (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => updatePartial({ shadows: s.id })}
                    className={`py-1.5 px-1.5 rounded-md text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                      settings.shadows === s.id
                        ? 'bg-[#2C2721] text-[#E5A93C] font-semibold'
                        : 'text-[#9E9486] hover:text-[#EBE6DC]'
                    }`}
                  >
                    {s.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* 4b. Camera FOV & Lighting Exposure */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-[#2C2721]">
            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-[#DED6C8]">Угол обзора (FOV)</span>
                <span className="font-mono tabular-nums text-[#E5A93C] font-semibold">{settings.fov}°</span>
              </div>
              <input
                type="range"
                min={52}
                max={82}
                step={2}
                value={settings.fov}
                onChange={(e) => updatePartial({ fov: Number(e.target.value) }, false)}
                className="w-full accent-[#E5A93C] cursor-pointer"
              />
            </div>

            <div className="space-y-2">
              <span className="text-xs font-semibold text-[#DED6C8] block">Яркость и экспозиция</span>
              <div className="grid grid-cols-3 gap-1.5 p-1 rounded-lg bg-[#12100E] border border-[#2C2721]">
                {(
                  [
                    { id: 'moody', label: 'Сумерки' },
                    { id: 'balanced', label: 'Баланс' },
                    { id: 'bright', label: 'Светлая' },
                  ] as { id: ExposureLevelMode; label: string }[]
                ).map((ex) => (
                  <button
                    key={ex.id}
                    type="button"
                    onClick={() => updatePartial({ exposureLevel: ex.id }, false)}
                    className={`py-1.5 px-1.5 rounded-md text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                      settings.exposureLevel === ex.id
                        ? 'bg-[#2C2721] text-[#E5A93C] font-semibold'
                        : 'text-[#9E9486] hover:text-[#EBE6DC]'
                    }`}
                  >
                    {ex.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* 5. FPS Limit & Counter */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-[#2C2721]">
            <div className="space-y-2">
              <span className="text-xs font-semibold text-[#DED6C8] block">
                Ограничение FPS (меньше нагрев ноутбука)
              </span>
              <div className="grid grid-cols-3 gap-1.5 p-1 rounded-lg bg-[#12100E] border border-[#2C2721]">
                {(
                  [
                    { id: 0, label: 'Без лимита' },
                    { id: 60, label: '60 FPS' },
                    { id: 30, label: '30 FPS' },
                  ] as { id: FpsLimitMode; label: string }[]
                ).map((f) => (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => updatePartial({ fpsLimit: f.id }, false)}
                    className={`py-1.5 px-2 rounded-md text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                      settings.fpsLimit === f.id
                        ? 'bg-[#2C2721] text-[#E5A93C] font-semibold'
                        : 'text-[#9E9486] hover:text-[#EBE6DC]'
                    }`}
                  >
                    {f.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex items-center justify-between gap-3 p-3 rounded-lg bg-[#12100E] border border-[#2C2721]">
              <div>
                <div className="text-xs font-semibold text-[#DED6C8]">Счётчик FPS и апскейлера</div>
                <div className="text-[11px] text-[#8D8477]">Показывает FPS и текущий масштаб рендера</div>
              </div>
              <button
                type="button"
                onClick={() => updatePartial({ showFps: !settings.showFps }, false)}
                className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-colors shrink-0 cursor-pointer ${
                  settings.showFps
                    ? 'bg-[#E5A93C] text-[#141210]'
                    : 'bg-[#24201A] text-[#BEB5A6] hover:bg-[#2F2921]'
                }`}
              >
                {settings.showFps ? 'Вкл' : 'Выкл'}
              </button>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-[#2C2721] bg-[#141210] flex items-center justify-end gap-3">
          <button
            onClick={onClose}
            className="px-5 py-2 rounded-lg bg-[#E5A93C] hover:bg-[#D4972B] text-[#141210] text-xs font-semibold transition-colors cursor-pointer"
          >
            Готово
          </button>
        </div>
      </div>
    </div>
  );
};
