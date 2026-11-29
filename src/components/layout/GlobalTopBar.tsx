import { Maximize, Minimize, Minus, Plus, Volume2, VolumeX } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useApp } from '../../context/AppContext';
import { useGame } from '../../context/GameContext';
import { BrandLogo } from '../common/BrandLogo';

const PHASE_TEXT: Record<1 | 2 | 3 | 4, string> = {
  1: '1. Situasi I',
  2: '2. Aksi',
  3: '3. Situasi II',
  4: '4. Skoring',
};

export function GlobalTopBar() {
  const location = useLocation();
  const {
    volume,
    isMuted,
    setVolume,
    adjustVolume,
    toggleMute,
    playSfx,
    isFullscreen,
    isFullscreenSupported,
    toggleFullscreen,
  } = useApp();
  const { activeSession } = useGame();

  const [volumeOpen, setVolumeOpen] = useState(false);
  const popoverRef = useRef<HTMLDivElement | null>(null);

  const displayPercent = isMuted ? 0 : Math.round(volume * 100);
  const isInGame = location.pathname === '/play' && Boolean(activeSession);
  const currentRoundNumber = activeSession
    ? activeSession.rounds[activeSession.currentRoundIndex]?.round ?? 1
    : 1;

  useEffect(() => {
    if (!volumeOpen) return;
    const handlePointerDown = (e: PointerEvent) => {
      if (popoverRef.current && !popoverRef.current.contains(e.target as Node)) {
        setVolumeOpen(false);
      }
    };
    document.addEventListener('pointerdown', handlePointerDown);
    return () => document.removeEventListener('pointerdown', handlePointerDown);
  }, [volumeOpen]);

  return (
    <header className="sticky top-0 z-40 border-b border-white/15 bg-[#071D36]/80 text-white shadow-sm backdrop-blur-md">
      <div className="mx-auto flex w-full max-w-6xl flex-wrap items-center justify-between gap-2 px-3 py-2 sm:px-6">
        {/* 1. Brand */}
        <Link
          to="/"
          onClick={() => playSfx('sfx_click')}
          className="flex items-center rounded-xl pr-2 transition-opacity hover:opacity-85"
        >
          <BrandLogo variant="topbar" />
        </Link>

        {/* 2–4. Integrated In-Game Status (Plain White Text, No Capsules) */}
        {isInGame && activeSession && (
          <div className="flex flex-wrap items-center gap-x-5 gap-y-1 text-xs font-semibold text-white sm:text-sm">
            <span>Mode: {activeSession.modeName}</span>
            <span>Ronde: {currentRoundNumber}</span>
            <span>Fase: {PHASE_TEXT[activeSession.currentPhase]}</span>
          </div>
        )}

        {/* 5–6. Global Controls: Icon-Only Audio Popover & Icon-Only Fullscreen */}
        <div className="flex items-center gap-2">
          <div className="relative" ref={popoverRef}>
            <button
              type="button"
              onClick={() => {
                playSfx('sfx_click');
                setVolumeOpen((prev) => !prev);
              }}
              title={`Volume Audio (BGM & SFX): ${displayPercent}%`}
              aria-label="Kontrol Volume Audio BGM dan SFX"
              aria-expanded={volumeOpen}
              className="flex h-9 w-9 items-center justify-center rounded-xl border border-white/15 bg-white/10 text-white transition-colors hover:bg-white/20"
            >
              {isMuted || volume === 0 ? (
                <VolumeX className="h-4 w-4 text-rose-300" />
              ) : (
                <Volume2 className="h-4 w-4 text-[#FBBF24]" />
              )}
            </button>

            {volumeOpen && (
              <div
                role="dialog"
                aria-label="Pengaturan Volume BGM & SFX"
                className="absolute right-0 top-11 z-50 w-60 rounded-2xl border border-white/20 bg-[#0A2544]/95 p-3.5 text-white shadow-xl backdrop-blur-md"
              >
                <div className="mb-2.5 flex items-center justify-between text-xs font-bold">
                  <span className="text-sky-100">Volume (BGM &amp; SFX)</span>
                  <span className="tabular-nums text-[#FBBF24]">{displayPercent}%</span>
                </div>

                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={toggleMute}
                    title={isMuted ? 'Aktifkan suara' : 'Bisukan suara'}
                    aria-label={isMuted ? 'Aktifkan suara' : 'Bisukan suara'}
                    className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-white/10 text-white transition-colors hover:bg-white/20"
                  >
                    {isMuted || volume === 0 ? (
                      <VolumeX className="h-3.5 w-3.5 text-rose-300" />
                    ) : (
                      <Volume2 className="h-3.5 w-3.5 text-[#FBBF24]" />
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={() => adjustVolume(-0.1)}
                    title="Kurangi volume"
                    aria-label="Kurangi volume"
                    className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-white/10 text-sky-100 transition-colors hover:bg-white/20"
                  >
                    <Minus className="h-3.5 w-3.5" />
                  </button>

                  <input
                    type="range"
                    min={0}
                    max={100}
                    step={5}
                    value={displayPercent}
                    onChange={(e) => setVolume(Number(e.target.value) / 100)}
                    aria-label="Slider Volume BGM dan SFX"
                    className="h-1.5 w-full cursor-pointer accent-[#FBBF24]"
                  />

                  <button
                    type="button"
                    onClick={() => adjustVolume(0.1)}
                    title="Naikkan volume"
                    aria-label="Naikkan volume"
                    className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-white/10 text-sky-100 transition-colors hover:bg-white/20"
                  >
                    <Plus className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            )}
          </div>

          {isFullscreenSupported && (
            <button
              type="button"
              onClick={() => void toggleFullscreen()}
              title={isFullscreen ? 'Keluar dari layar penuh' : 'Mode layar penuh'}
              aria-label={isFullscreen ? 'Keluar dari layar penuh' : 'Mode layar penuh'}
              className="flex h-9 w-9 items-center justify-center rounded-xl border border-white/15 bg-white/10 text-white transition-colors hover:bg-white/20"
            >
              {isFullscreen ? (
                <Minimize className="h-4 w-4 text-[#FBBF24]" />
              ) : (
                <Maximize className="h-4 w-4 text-sky-200" />
              )}
            </button>
          )}
        </div>
      </div>
    </header>
  );
}
