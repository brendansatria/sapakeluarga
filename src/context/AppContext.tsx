import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { audioEngine, type SfxName } from '../engine/audioEngine';
import { preloadAllAssets } from '../engine/preloader';
import type { PreloadProgress } from '../types/game';

interface AppContextValue {
  volume: number;
  isMuted: boolean;
  setVolume: (next: number) => void;
  adjustVolume: (delta: number) => void;
  toggleMute: () => void;
  playSfx: (name: SfxName) => void;
  isFullscreen: boolean;
  isFullscreenSupported: boolean;
  toggleFullscreen: () => Promise<void>;
  preload: PreloadProgress;
}

const INITIAL_PRELOAD: PreloadProgress = {
  status: 'idle',
  loadedCount: 0,
  totalCount: 17,
  percent: 0,
  currentLabel: 'Menyiapkan aplikasi...',
  loadedSheets: {
    situasi_1: false,
    situasi_2: false,
    kartu_pangan: false,
  },
  loadedUiAssets: {
    card_back: false,
    bg_table: false,
    logo_sapa_keluarga: false,
    cover: false,
  },
  loadedScenarios: {},
  scenarioErrors: {},
};

const AppContext = createContext<AppContextValue | null>(null);

export function AppProvider({ children }: { children: ReactNode }) {
  const [volume, setVolumeState] = useState<number>(() => audioEngine.getVolume());
  const [isMuted, setIsMutedState] = useState<boolean>(() => audioEngine.isMuted());
  const [isFullscreen, setIsFullscreen] = useState<boolean>(() => Boolean(document.fullscreenElement));
  const [preload, setPreload] = useState<PreloadProgress>(INITIAL_PRELOAD);

  const isFullscreenSupported =
    typeof document !== 'undefined' && Boolean(document.documentElement?.requestFullscreen);

  useEffect(() => {
    let active = true;
    void preloadAllAssets((progress) => {
      if (active) setPreload(progress);
    });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    const onFullscreenChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement));
    };
    document.addEventListener('fullscreenchange', onFullscreenChange);
    return () => document.removeEventListener('fullscreenchange', onFullscreenChange);
  }, []);

  const setVolume = useCallback((next: number) => {
    audioEngine.setVolume(next);
    setVolumeState(audioEngine.getVolume());
    setIsMutedState(audioEngine.isMuted());
  }, []);

  const adjustVolume = useCallback((delta: number) => {
    const next = Math.max(0, Math.min(1, audioEngine.getVolume() + delta));
    audioEngine.setVolume(next);
    setVolumeState(audioEngine.getVolume());
    setIsMutedState(audioEngine.isMuted());
    if (next > 0) {
      audioEngine.playSfx('sfx_click');
    }
  }, []);

  const toggleMute = useCallback(() => {
    const muted = audioEngine.toggleMute();
    setIsMutedState(muted);
    if (!muted) {
      audioEngine.playSfx('sfx_click');
    }
  }, []);

  const playSfx = useCallback((name: SfxName) => {
    audioEngine.playSfx(name);
  }, []);

  const toggleFullscreen = useCallback(async () => {
    audioEngine.playSfx('sfx_click');
    try {
      if (!document.fullscreenElement) {
        await document.documentElement.requestFullscreen();
      } else {
        await document.exitFullscreen();
      }
    } catch {
      // Ignore browser gesture/fullscreen restrictions
    }
  }, []);

  const value = useMemo<AppContextValue>(
    () => ({
      volume,
      isMuted,
      setVolume,
      adjustVolume,
      toggleMute,
      playSfx,
      isFullscreen,
      isFullscreenSupported,
      toggleFullscreen,
      preload,
    }),
    [
      volume,
      isMuted,
      setVolume,
      adjustVolume,
      toggleMute,
      playSfx,
      isFullscreen,
      isFullscreenSupported,
      toggleFullscreen,
      preload,
    ]
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) {
    throw new Error('useApp must be used within AppProvider');
  }
  return ctx;
}
