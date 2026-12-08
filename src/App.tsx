import { useState } from 'react';
import { TitleMenu } from './components/TitleMenu';
import { PrologueView } from './components/PrologueView';
import { SelpoWorld } from './components/SelpoWorld';
import { SelpoWorld3D } from './components/SelpoWorld3D';
import { YampolDLC } from './components/YampolDLC';
import { ChelyabinskFinale } from './components/ChelyabinskFinale';
import { ModManagerModal } from './components/ModManagerModal';
import { DownloadExeModal } from './components/DownloadExeModal';
import { GraphicsSettingsModal } from './components/GraphicsSettingsModal';
import { createInitialStats, INITIAL_MODS } from './game/data';
import { audio } from './game/audio';
import {
  loadGraphicsSettings,
  saveGraphicsSettings,
  type GraphicsSettings,
} from './game/graphicsSettings';
import { loadGameFromStorage, type SaveGameSnapshot } from './game/saveGame';
import type { GamePhase, ModConfig, PlayerStats } from './game/types';

export default function App() {
  const [phase, setPhase] = useState<GamePhase>('TITLE_MENU');
  const [is3DMode, setIs3DMode] = useState(true);
  const [stats, setStats] = useState<PlayerStats>(createInitialStats);
  const [savedSnapshot, setSavedSnapshot] = useState<SaveGameSnapshot | null>(null);
  const [mods, setMods] = useState<ModConfig>(INITIAL_MODS);
  const [modsOpen, setModsOpen] = useState(false);
  const [downloadOpen, setDownloadOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [gfxSettings, setGfxSettings] = useState<GraphicsSettings>(loadGraphicsSettings);
  const [muted, setMuted] = useState(false);

  const existingSave = phase === 'TITLE_MENU' ? loadGameFromStorage() : null;

  const handleUpdateGfxSettings = (next: GraphicsSettings) => {
    setGfxSettings(next);
    saveGraphicsSettings(next);
  };

  const toggleMute = () => {
    const next = !muted;
    setMuted(next);
    audio.muted = next;
    if (next) {
      audio.toggleRadioChanson(false);
      audio.toggleNogganoConcert(false);
    }
  };

  const toggleMod = (key: keyof ModConfig) => {
    setMods((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const handleLoadSaved = () => {
    const snap = loadGameFromStorage();
    if (!snap) return;
    setStats(snap.stats);
    setSavedSnapshot(snap);
    setIs3DMode(true);
    setPhase('OPEN_WORLD');
  };

  return (
    <>
      {phase === 'TITLE_MENU' && (
        <TitleMenu
          onStartPrologue={() => {
            setSavedSnapshot(null);
            setStats(createInitialStats());
            setPhase('PROLOGUE');
          }}
          onStartOpenWorld={() => {
            setSavedSnapshot(null);
            setStats(createInitialStats());
            setPhase('OPEN_WORLD');
          }}
          onLoadSaved={handleLoadSaved}
          savedSummary={
            existingSave
              ? { savedAt: existingSave.savedAt, rubles: existingSave.stats.rubles, timeHours: existingSave.timeHours }
              : null
          }
          onStartDLC={() => setPhase('DLC_YAMPOL')}
          onStartFinale={() => setPhase('FINALE')}
          onOpenMods={() => setModsOpen(true)}
          onOpenSettings={() => setSettingsOpen(true)}
          onOpenDownloadExe={() => setDownloadOpen(true)}
          gfxSettings={gfxSettings}
          mods={mods}
          muted={muted}
          onToggleMute={toggleMute}
        />
      )}

      {phase === 'PROLOGUE' && (
        <PrologueView onComplete={() => setPhase('OPEN_WORLD')} />
      )}

      {phase === 'OPEN_WORLD' && is3DMode && (
        <SelpoWorld3D
          stats={stats}
          setStats={setStats}
          initialSaveSnapshot={savedSnapshot}
          mods={mods}
          muted={muted}
          gfxSettings={gfxSettings}
          onOpenSettings={() => setSettingsOpen(true)}
          onToggleMute={toggleMute}
          onOpenMods={() => setModsOpen(true)}
          onReturnTitle={() => {
            audio.toggleRadioChanson(false);
            audio.toggleNogganoConcert(false);
            setPhase('TITLE_MENU');
          }}
          onLaunchDLC={() => {
            audio.toggleRadioChanson(false);
            audio.toggleNogganoConcert(false);
            setPhase('DLC_YAMPOL');
          }}
          onLaunchFinale={() => {
            audio.toggleRadioChanson(false);
            audio.toggleNogganoConcert(false);
            setPhase('FINALE');
          }}
          onSwitchTo2D={() => {
            audio.toggleNogganoConcert(false);
            setIs3DMode(false);
          }}
        />
      )}

      {phase === 'OPEN_WORLD' && !is3DMode && (
        <SelpoWorld
          stats={stats}
          setStats={setStats}
          mods={mods}
          muted={muted}
          onToggleMute={toggleMute}
          onOpenMods={() => setModsOpen(true)}
          onReturnTitle={() => {
            audio.toggleRadioChanson(false);
            audio.toggleNogganoConcert(false);
            setPhase('TITLE_MENU');
          }}
          onLaunchDLC={() => {
            audio.toggleRadioChanson(false);
            audio.toggleNogganoConcert(false);
            setPhase('DLC_YAMPOL');
          }}
          onLaunchFinale={() => {
            audio.toggleRadioChanson(false);
            audio.toggleNogganoConcert(false);
            setPhase('FINALE');
          }}
          onSwitchTo3D={() => setIs3DMode(true)}
        />
      )}

      {phase === 'DLC_YAMPOL' && (
        <YampolDLC
          stats={stats}
          setStats={setStats}
          onBackToSelpo={() => setPhase('OPEN_WORLD')}
          onFinishToFinale={() => setPhase('FINALE')}
        />
      )}

      {phase === 'FINALE' && (
        <ChelyabinskFinale
          onRestartTitle={() => setPhase('TITLE_MENU')}
          onReturnSelpo={() => setPhase('OPEN_WORLD')}
        />
      )}

      {modsOpen && (
        <ModManagerModal
          mods={mods}
          onToggleMod={toggleMod}
          onClose={() => setModsOpen(false)}
        />
      )}

      {settingsOpen && (
        <GraphicsSettingsModal
          settings={gfxSettings}
          onChange={handleUpdateGfxSettings}
          onClose={() => setSettingsOpen(false)}
        />
      )}

      {downloadOpen && (
        <DownloadExeModal onClose={() => setDownloadOpen(false)} />
      )}
    </>
  );
}
