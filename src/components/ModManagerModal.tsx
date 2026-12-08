import React from 'react';
import { X, AlertTriangle } from 'lucide-react';
import type { ModConfig } from '../game/types';

interface ModManagerModalProps {
  mods: ModConfig;
  onToggleMod: (key: keyof ModConfig) => void;
  onClose: () => void;
}

const MOD_LIST: { key: keyof ModConfig; title: string; desc: string; warning?: string }[] = [
  {
    key: 'infiniteStone',
    title: 'Бесконечный камень на Оби',
    desc: 'Камень автоматически телепортируется обратно в лапу сразу после броска. Кот Барсик в замешательстве.',
  },
  {
    key: 'babka200',
    title: 'Бабка Зинаида 200%',
    desc: 'Бабка выдаёт вдвое больше слухов, а её фразы вылетают чаще и громче.',
  },
  {
    key: 'wheelTractor',
    title: 'Трактор с колёсами (?)',
    desc: 'Экспериментальный мод: прикручивает трактору воображаемые колёса. Скорость по грязи растёт, физика плачет.',
  },
  {
    key: 'breakGame',
    title: 'Сломать игру (это норма)',
    desc: 'Включает абсурдные глитч-эффекты, инвертирует названия улиц и заставляет кота Барсика летать.',
    warning: 'Любой мод работает, пока не сломает игру.',
  },
];

export const ModManagerModal: React.FC<ModManagerModalProps> = ({
  mods,
  onToggleMod,
  onClose,
}) => {
  return (
    <div className="fixed inset-0 z-50 bg-black/75 flex items-center justify-center p-4">
      <div className="w-full max-w-lg rounded-xl border border-[#352F27] bg-[#191612] text-[#EBE6DC] overflow-hidden">
        <div className="px-6 py-4 border-b border-[#2C2721] flex items-center justify-between">
          <div>
            <h2 className="font-display text-xl font-bold">Поддержка модов</h2>
            <p className="text-xs text-[#9E9486]">
              Любой мод работает, пока не сломает игру (это норма)
            </p>
          </div>
          <button
            onClick={onClose}
            aria-label="Закрыть"
            className="p-2 rounded-lg hover:bg-[#26211B] text-[#A89F91] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6 space-y-3">
          {MOD_LIST.map((mod) => {
            const active = mods[mod.key];
            return (
              <div
                key={mod.key}
                className="p-4 rounded-lg border border-[#2C2721] bg-[#141210] flex items-start justify-between gap-4"
              >
                <div className="space-y-1">
                  <div className="text-sm font-semibold text-[#F4EFE6]">{mod.title}</div>
                  <div className="text-xs text-[#9E9486] leading-relaxed">{mod.desc}</div>
                  {mod.warning && (
                    <div className="flex items-center gap-1.5 text-xs text-[#E5A93C] pt-1">
                      <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                      <span>{mod.warning}</span>
                    </div>
                  )}
                </div>
                <button
                  onClick={() => onToggleMod(mod.key)}
                  className={`px-3.5 py-1.5 rounded-md text-xs font-semibold shrink-0 transition-colors cursor-pointer ${
                    active
                      ? 'bg-[#E5A93C] text-[#141210]'
                      : 'bg-[#26221C] text-[#BEB5A6] hover:bg-[#332D25]'
                  }`}
                >
                  {active ? 'Вкл' : 'Выкл'}
                </button>
              </div>
            );
          })}
        </div>

        <div className="px-6 py-4 border-t border-[#2C2721] flex justify-end">
          <button
            onClick={onClose}
            className="px-5 py-2 rounded-lg bg-[#E5A93C] hover:bg-[#D4972B] text-[#141210] text-sm font-semibold cursor-pointer"
          >
            Готово
          </button>
        </div>
      </div>
    </div>
  );
};
