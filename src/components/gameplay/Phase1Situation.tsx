import { ArrowRight, Eye, Timer, Wallet } from 'lucide-react';
import { useEffect, useState } from 'react';
import { UI_ASSETS } from '../../assets/manifest';
import { useApp } from '../../context/AppContext';
import type { FoodCard, RoundScenario } from '../../types/game';
import { CARD_LETTERS, formatRupiah } from '../../utils/format';
import { SpriteTile } from '../common/SpriteTile';
import { FoodCardItem } from './FoodCardItem';

interface Phase1SituationProps {
  round: RoundScenario;
  shuffledCards: FoodCard[];
  onStartPhase2: () => void;
}

export function Phase1Situation({
  round,
  shuffledCards,
  onStartPhase2,
}: Phase1SituationProps) {
  const { preload, playSfx } = useApp();
  const [flashSeconds, setFlashSeconds] = useState<number | null>(null);

  const bgTable = UI_ASSETS.bg_table;
  const hasBgTable = Boolean(bgTable.src && preload.loadedUiAssets.bg_table);

  useEffect(() => {
    if (flashSeconds === null) return;
    if (flashSeconds <= 0) {
      playSfx('sfx_success');
      onStartPhase2();
      return;
    }
    const timer = window.setTimeout(() => {
      setFlashSeconds((prev) => (prev !== null ? prev - 1 : null));
    }, 1000);
    return () => window.clearTimeout(timer);
  }, [flashSeconds, onStartPhase2, playSfx]);

  const handleStartTimer = () => {
    playSfx('sfx_click');
    setFlashSeconds(15);
  };

  return (
    <div className="space-y-4">
      {/* Situasi I Header Card — Content-Fitted */}
      <div className="rounded-3xl border border-cream-200 bg-white p-4 shadow-xs sm:p-5">
        <div className="flex flex-col items-center gap-4 sm:flex-row sm:items-start">
          {/* Portrait 9:16 Illustration */}
          <div className="w-36 shrink-0 sm:w-40">
            <SpriteTile
              sheet="situasi_1"
              index={round.situation1ImageIndex}
              label={`Situasi I — Ronde ${round.round}`}
              sublabel={round.title}
              className="shadow-sm ring-1 ring-cream-200"
            />
          </div>

          {/* Narrative & Budget */}
          <div className="flex-1 space-y-3 text-center sm:text-left">
            <div className="flex flex-wrap items-center justify-center gap-2 sm:justify-start">
              <span className="rounded-full bg-teal-100 px-3 py-1 text-xs font-extrabold text-teal-700">
                Fase 1 · Situasi I &amp; Memory Flash
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-100 px-3 py-1 text-xs font-extrabold text-amber-600">
                <Wallet className="h-3.5 w-3.5" />
                <span>Pagu Belanja: {formatRupiah(round.budget)}</span>
              </span>
            </div>

            <h2 className="font-display text-xl font-extrabold leading-snug text-ink-900 sm:text-2xl">
              Ronde {round.round}: {round.title}
            </h2>

            <p className="text-sm leading-relaxed text-ink-700 sm:text-base">
              {round.situation1Narrative}
            </p>

            {/* Memory Flash Action Bar */}
            <div className="flex flex-wrap items-center justify-center gap-2.5 pt-1 sm:justify-start">
              {flashSeconds === null ? (
                <button
                  type="button"
                  onClick={handleStartTimer}
                  className="inline-flex items-center gap-2 rounded-xl border border-amber-500/40 bg-amber-100/60 px-4 py-2.5 text-xs font-extrabold text-amber-600 transition-colors hover:bg-amber-100 sm:text-sm"
                >
                  <Timer className="h-4 w-4" />
                  <span>Timer Memory Flash (15 dtk)</span>
                </button>
              ) : (
                <span className="inline-flex items-center gap-2 rounded-xl bg-amber-600 px-4 py-2.5 text-xs font-extrabold text-white tabular-nums sm:text-sm">
                  <Timer className="h-4 w-4 animate-pulse" />
                  <span>Kartu ditutup dalam {flashSeconds} detik...</span>
                </span>
              )}

              <button
                type="button"
                onClick={() => {
                  playSfx('sfx_click');
                  onStartPhase2();
                }}
                className="inline-flex items-center gap-2 rounded-xl bg-[#FBBF24] px-5 py-2.5 font-display text-xs font-extrabold text-[#0F3D6E] shadow-[0_4px_0_#D97706] transition-all hover:bg-[#F59E0B] active:translate-y-0.5 sm:text-sm"
              >
                <span>Tutup Kartu &amp; Mulai Fase 2</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Memory Flash Board: 12 Cards Open (6x2 Desktop, Adaptive Mobile) */}
      <div
        className="rounded-3xl border border-cream-200 p-3.5 shadow-inner sm:p-5"
        style={
          hasBgTable && bgTable.src
            ? {
                backgroundImage: `url(${bgTable.src})`,
                backgroundSize: 'cover',
                backgroundPosition: 'center',
              }
            : {
                background:
                  'linear-gradient(135deg, #f6e4d0 0%, #efd6bc 50%, #f5e2cd 100%)',
              }
        }
      >
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2 rounded-xl bg-white/85 px-3.5 py-2 backdrop-blur-xs">
          <span className="flex items-center gap-1.5 text-xs font-extrabold text-ink-900">
            <Eye className="h-4 w-4 text-teal-700" />
            <span>Memory Flash — Amati posisi (A–L), bahan pangan &amp; harganya!</span>
          </span>
          <span className="text-[11px] font-bold text-ink-500">
            Pilih tepat 5 kartu di Fase 2 sesuai Pagu {formatRupiah(round.budget)}
          </span>
        </div>

        <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 lg:gap-3">
          {shuffledCards.map((card, idx) => (
            <FoodCardItem
              key={card.id}
              card={card}
              letter={CARD_LETTERS[idx] ?? String(idx + 1)}
              isOpen={true}
              disabled={true}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
