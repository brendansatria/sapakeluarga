import { AlertCircle, ArrowRight, RotateCcw, Timer } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useApp } from '../../context/AppContext';
import type { FoodCard, RoundScenario } from '../../types/game';
import { CARD_LETTERS, formatRupiah } from '../../utils/format';
import { SpriteTile } from '../common/SpriteTile';
import { type BoardTabId, FolderBoardShell } from './FolderBoardShell';
import { FoodCardItem } from './FoodCardItem';

interface Phase1SituationProps {
  round: RoundScenario;
  shuffledCards: FoodCard[];
  activeTab: BoardTabId;
  onSelectTab: (tab: BoardTabId) => void;
  onStartPhase2: () => void;
}

export function Phase1Situation({
  round,
  shuffledCards,
  activeTab,
  onSelectTab,
  onStartPhase2,
}: Phase1SituationProps) {
  const { playSfx } = useApp();

  // Ronde 1 & 2: 20s (20..13s all open, 12..1s close 1/sec)
  // Ronde 3 & 4: 15s (15..13s all open, 12..1s close 1/sec)
  const totalSeconds = round.round <= 2 ? 20 : 15;

  const [flashState, setFlashState] = useState<'idle' | 'running' | 'closing' | 'completed'>(
    'idle'
  );
  const [remainingSeconds, setRemainingSeconds] = useState<number>(totalSeconds);
  const [manualCloseFromCount, setManualCloseFromCount] = useState<number>(0);
  const [usedManualWave, setUsedManualWave] = useState<boolean>(false);

  // Number of cards closed by the 12s..1s countdown (0..12)
  const gradualClosedCount =
    flashState === 'idle'
      ? 0
      : flashState === 'completed'
        ? 12
        : flashState === 'closing'
          ? 12
          : remainingSeconds <= 12
            ? Math.min(12, 13 - remainingSeconds)
            : 0;

  useEffect(() => {
    if (flashState === 'running') {
      if (remainingSeconds <= 0) {
        setFlashState('completed');
        playSfx('sfx_success');
        return;
      }

      const timer = window.setTimeout(() => {
        const nextRemaining = remainingSeconds - 1;
        setRemainingSeconds(nextRemaining);
        if (nextRemaining >= 1 && nextRemaining <= 12) {
          playSfx('sfx_card');
        }
      }, 1000);
      return () => window.clearTimeout(timer);
    }

    if (flashState === 'closing') {
      const waveTimer = window.setTimeout(() => {
        setFlashState('completed');
        playSfx('sfx_success');
      }, 800);
      return () => window.clearTimeout(waveTimer);
    }
  }, [flashState, remainingSeconds, playSfx]);

  const handleStartCountdown = () => {
    playSfx('sfx_click');
    setRemainingSeconds(totalSeconds);
    setManualCloseFromCount(0);
    setUsedManualWave(false);
    setFlashState('running');
  };

  const handleManualCloseNow = () => {
    if (flashState !== 'running') return;
    playSfx('sfx_card');
    setManualCloseFromCount(gradualClosedCount);
    setUsedManualWave(true);
    setRemainingSeconds(0);
    setFlashState('closing');
  };

  const handleRepeat = () => {
    playSfx('sfx_click');
    setRemainingSeconds(totalSeconds);
    setManualCloseFromCount(0);
    setUsedManualWave(false);
    setFlashState('idle');
  };

  const headerContent =
    activeTab === 'situasi' ? (
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="min-w-0 flex-1">
          <h2 className="font-display text-base font-extrabold text-[#663333] sm:text-lg lg:text-xl">
            {round.title}
          </h2>
          <p className="mt-0.5 flex items-center gap-2 text-xs font-bold italic text-[#663333] sm:text-sm lg:text-base">
            <AlertCircle className="h-5 w-5 shrink-0 text-[#663333]" />
            <span>Perhatikan dan analisis situasi di bawah ini...</span>
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            playSfx('sfx_click');
            onSelectTab('board');
          }}
          className="inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-[#FBBF24] px-4 py-2.5 font-display text-xs font-extrabold text-[#0F3D6E] shadow-[0_3px_0_#D97706] transition-all hover:bg-[#F59E0B] active:translate-y-0.5 sm:text-sm"
        >
          <span>Lihat Kartu Pangan &gt;&gt;</span>
        </button>
      </div>
    ) : (
      <div className="flex flex-wrap items-center justify-between gap-2.5">
        <p className="flex min-w-0 flex-1 items-center gap-2 text-xs font-bold text-ink-700 sm:text-sm">
          <AlertCircle className="h-4 w-4 shrink-0 text-[#D97706]" />
          <span>
            Perhatikan Kartu Pangan dan Pelengkap Gizi, ingat-ingat nama, harga dan letaknya...
          </span>
        </p>

        <div className="flex flex-wrap items-center gap-2">
          {flashState === 'idle' && (
            <button
              type="button"
              onClick={handleStartCountdown}
              className="inline-flex items-center gap-1.5 rounded-xl border border-amber-500/40 bg-amber-100 px-3.5 py-2 font-display text-xs font-extrabold text-amber-700 transition-colors hover:bg-amber-200/70 sm:text-sm"
            >
              <Timer className="h-4 w-4" />
              <span>Tutup Kartu ({totalSeconds} dtk)</span>
            </button>
          )}

          {flashState === 'running' && (
            <button
              type="button"
              onClick={handleManualCloseNow}
              title="Klik untuk langsung menutup semua kartu yang tersisa"
              className="inline-flex items-center gap-1.5 rounded-xl bg-amber-600 px-3.5 py-2 font-display text-xs font-extrabold text-white tabular-nums transition-colors hover:bg-amber-500 sm:text-sm"
            >
              <Timer className="h-4 w-4 animate-pulse" />
              <span>Tutup Kartu ({remainingSeconds} dtk)</span>
            </button>
          )}

          {flashState === 'closing' && (
            <span className="inline-flex items-center gap-1.5 rounded-xl bg-amber-600 px-3.5 py-2 font-display text-xs font-extrabold text-white sm:text-sm">
              <Timer className="h-4 w-4 animate-spin" />
              <span>Menutup Kartu...</span>
            </span>
          )}

          {flashState === 'completed' && (
            <button
              type="button"
              onClick={handleRepeat}
              className="inline-flex items-center gap-1.5 rounded-xl border border-cream-200 bg-cream-50 px-3.5 py-2 font-display text-xs font-extrabold text-ink-700 transition-colors hover:bg-cream-100 sm:text-sm"
            >
              <RotateCcw className="h-4 w-4" />
              <span>Ulangi</span>
            </button>
          )}

          <button
            type="button"
            disabled={flashState !== 'completed'}
            onClick={() => {
              playSfx('sfx_success');
              onStartPhase2();
            }}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#FBBF24] px-4 py-2 font-display text-xs font-extrabold text-[#0F3D6E] shadow-[0_4px_0_#D97706] transition-all hover:bg-[#F59E0B] active:translate-y-0.5 disabled:cursor-not-allowed disabled:bg-slate-200 disabled:text-slate-400 disabled:shadow-none sm:text-sm"
          >
            <span>Ke Fase 2. Aksi</span>
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      </div>
    );

  const boardContent =
    activeTab === 'situasi' ? (
      <div className="grid w-full grid-cols-1 items-center gap-5 px-6 sm:h-[508px] sm:grid-cols-[250px_1fr] lg:h-[530px] lg:grid-cols-[290px_1fr] lg:gap-7 lg:px-[42px]">
        {/* Left: Portrait 9:16 Situasi I centered vertically (-rotate-3) */}
        <div className="mx-auto w-48 -rotate-3 self-center rounded-lg bg-white p-2.5 shadow-[0_12px_22px_rgba(60,30,10,0.52)] sm:w-full">
          <SpriteTile
            sheet="situasi_1"
            index={round.situation1ImageIndex}
            label={`Situasi I — Ronde ${round.round}`}
            sublabel={round.title}
            className="rounded-md"
          />
        </div>

        {/* Right: Case Stack Wrapper (preserves exact self-start & top/right spacing) */}
        <div className="relative isolate self-start sm:mt-6 lg:mt-[42px]">
          <div
            aria-hidden="true"
            className="absolute inset-0 -z-20 -translate-x-1 translate-y-4 -rotate-[1.5deg] rounded-lg bg-[#F5F5F4] shadow-xs"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 -z-10 translate-x-1 translate-y-2 rotate-[2deg] rounded-lg bg-[#FAFAF9] shadow-xs"
          />

          {/* Foreground Narrative Box */}
          <div className="relative z-10 flex flex-col items-start justify-center gap-5 rounded-lg bg-white p-5 shadow-[0_10px_20px_rgba(60,30,10,0.42)] sm:p-6 lg:p-7">
            <p className="text-lg font-semibold leading-relaxed text-ink-900 sm:text-xl lg:text-[22px]">
              {round.situation1Narrative}
            </p>

            <span className="inline-block rounded-md bg-[#F97316] px-5 py-2.5 font-display text-base font-extrabold text-white shadow-sm sm:text-lg">
              Pagu Belanja: {formatRupiah(round.budget)}
            </span>
          </div>
        </div>
      </div>
    ) : (
      <div className="mx-auto grid w-full grid-cols-3 gap-2 overflow-visible sm:grid-cols-4 md:grid-cols-6 lg:gap-3">
        {shuffledCards.map((card, idx) => {
          const isOpen = idx >= gradualClosedCount;

          let flipDelayMs: number | null = null;
          if (!isOpen) {
            if (usedManualWave && idx >= manualCloseFromCount) {
              flipDelayMs = (idx - manualCloseFromCount) * 55;
            } else {
              flipDelayMs = 0;
            }
          }

          return (
            <FoodCardItem
              key={card.id}
              card={card}
              letter={CARD_LETTERS[idx] ?? String(idx + 1)}
              isOpen={isOpen}
              flipDelayMs={flipDelayMs}
              disabled={true}
            />
          );
        })}
      </div>
    );

  return (
    <FolderBoardShell
      situasiLabel="SITUASI I"
      activeTab={activeTab}
      onSelectTab={onSelectTab}
      headerContent={headerContent}
      boardContent={boardContent}
    />
  );
}
