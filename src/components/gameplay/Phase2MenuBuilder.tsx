import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  RotateCcw,
  UtensilsCrossed,
  Wallet,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { UI_ASSETS } from '../../assets/manifest';
import { useApp } from '../../context/AppContext';
import type { TeamPendingSubmission } from '../../context/GameContext';
import type { FoodCard, RoundScenario, TeamState } from '../../types/game';
import { CARD_LETTERS, formatRupiah } from '../../utils/format';
import { FoodCardItem } from './FoodCardItem';

interface Phase2MenuBuilderProps {
  round: RoundScenario;
  shuffledCards: FoodCard[];
  teams: TeamState[];
  pendingByTeam: Record<string, TeamPendingSubmission>;
  onSubmitTeamMenu: (teamId: string, selectedCardIds: string[]) => void;
  onProceedToPhase3: () => void;
}

const MAX_CARDS = 5;

export function Phase2MenuBuilder({
  round,
  shuffledCards,
  teams,
  pendingByTeam,
  onSubmitTeamMenu,
  onProceedToPhase3,
}: Phase2MenuBuilderProps) {
  const { preload, playSfx } = useApp();

  const firstUnsubmittedIdx = teams.findIndex((t) => !pendingByTeam[t.id]?.submittedMenu);
  const [activeTeamIndex, setActiveTeamIndex] = useState<number>(
    firstUnsubmittedIdx === -1 ? 0 : firstUnsubmittedIdx
  );
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [warningMsg, setWarningMsg] = useState<string | null>(null);
  const [showNarrative, setShowNarrative] = useState(false);

  const activeTeam = teams[activeTeamIndex] ?? teams[0];
  const activePending = pendingByTeam[activeTeam.id];
  const isCurrentSubmitted = Boolean(activePending?.submittedMenu);
  const allTeamsSubmitted = teams.every((t) => pendingByTeam[t.id]?.submittedMenu);

  const bgTable = UI_ASSETS.bg_table;
  const hasBgTable = Boolean(bgTable.src && preload.loadedUiAssets.bg_table);

  // Sync local board state when switching team tabs
  useEffect(() => {
    const pending = pendingByTeam[activeTeam.id];
    if (pending?.submittedMenu) {
      setSelectedIds(pending.selectedCardIds);
    } else {
      setSelectedIds([]);
    }
    setWarningMsg(null);
  }, [activeTeam.id, pendingByTeam]);

  const cardById = new Map(shuffledCards.map((c) => [c.id, c]));
  const totalSpent = selectedIds.reduce((sum, id) => sum + (cardById.get(id)?.price ?? 0), 0);
  const remainingBudget = round.budget - totalSpent;
  const canServe = !isCurrentSubmitted && selectedIds.length === MAX_CARDS && totalSpent <= round.budget;

  const handleToggleCard = (card: FoodCard) => {
    if (isCurrentSubmitted) return;
    setWarningMsg(null);

    if (selectedIds.includes(card.id)) {
      playSfx('sfx_card');
      setSelectedIds((prev) => prev.filter((id) => id !== card.id));
      return;
    }

    if (selectedIds.length >= MAX_CARDS) {
      playSfx('sfx_warning');
      setWarningMsg('Maksimal 5 kartu per tim. Lepas salah satu kartu jika ingin mengganti.');
      return;
    }

    if (totalSpent + card.price > round.budget) {
      playSfx('sfx_warning');
      setWarningMsg(
        `"${card.name}" (${formatRupiah(card.price)}) melebihi sisa pagu (${formatRupiah(remainingBudget)}).`
      );
      return;
    }

    playSfx('sfx_card');
    setSelectedIds((prev) => [...prev, card.id]);
  };

  const handleServe = () => {
    if (!canServe) return;
    playSfx('sfx_success');
    onSubmitTeamMenu(activeTeam.id, selectedIds);

    // Move automatically to next unsubmitted team if any
    const nextUnsubmitted = teams.findIndex(
      (t, idx) => idx !== activeTeamIndex && !pendingByTeam[t.id]?.submittedMenu
    );
    if (nextUnsubmitted !== -1) {
      setActiveTeamIndex(nextUnsubmitted);
    }
  };

  return (
    <div className="space-y-3.5">
      {/* Compact HUD Bar: Team Tabs + Budget + Serve Action */}
      <div className="rounded-2xl border border-cream-200 bg-white p-3.5 shadow-xs sm:p-4">
        <div className="flex flex-wrap items-center justify-between gap-2.5">
          {/* Team Switcher */}
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="mr-1 rounded-lg bg-sage-100 px-2.5 py-1 text-[11px] font-extrabold text-sage-600">
              Fase 2 · Susun Menu
            </span>
            {teams.map((team, idx) => {
              const done = Boolean(pendingByTeam[team.id]?.submittedMenu);
              const isActive = idx === activeTeamIndex;
              return (
                <button
                  key={team.id}
                  type="button"
                  onClick={() => {
                    playSfx('sfx_click');
                    setActiveTeamIndex(idx);
                  }}
                  className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-extrabold transition-all ${
                    isActive
                      ? 'bg-teal-700 text-white shadow-xs'
                      : done
                        ? 'bg-sage-100 text-sage-600 hover:bg-sage-100/80'
                        : 'border border-cream-200 bg-cream-50 text-ink-700 hover:bg-cream-100'
                  }`}
                >
                  {done && <CheckCircle2 className="h-3.5 w-3.5" />}
                  <span>{team.name}</span>
                </button>
              );
            })}
          </div>

          {/* Toggle Brief Narrative Reminder */}
          <button
            type="button"
            onClick={() => setShowNarrative((v) => !v)}
            className="inline-flex items-center gap-1 rounded-lg border border-cream-200 bg-cream-50 px-2.5 py-1 text-[11px] font-bold text-ink-700 hover:bg-cream-100"
          >
            <span>Lihat Kasus</span>
            {showNarrative ? <ChevronUp className="h-3.5 w-3.5" /> : <ChevronDown className="h-3.5 w-3.5" />}
          </button>
        </div>

        {showNarrative && (
          <p className="mt-2.5 rounded-xl bg-cream-50 px-3 py-2 text-xs leading-relaxed text-ink-700">
            <strong>Ronde {round.round} — {round.title}:</strong> {round.situation1Narrative}
          </p>
        )}

        {/* Active Team Counters & Serve Button */}
        <div className="mt-3 flex flex-wrap items-center justify-between gap-2.5 border-t border-cream-100 pt-3">
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span className="rounded-xl bg-cream-100 px-3 py-1.5 font-extrabold text-ink-900">
              Giliran: <span className="text-teal-700">{activeTeam.name}</span>
            </span>
            <span className="rounded-xl bg-teal-50 px-3 py-1.5 font-extrabold tabular-nums text-teal-700">
              Kartu: {selectedIds.length} / {MAX_CARDS}
            </span>
            <span className="inline-flex items-center gap-1 rounded-xl bg-amber-100 px-3 py-1.5 font-extrabold tabular-nums text-amber-600">
              <Wallet className="h-3.5 w-3.5" />
              <span>
                {formatRupiah(totalSpent)} / {formatRupiah(round.budget)}
              </span>
            </span>
          </div>

          <div className="flex items-center gap-2">
            {!isCurrentSubmitted ? (
              <>
                <button
                  type="button"
                  disabled={selectedIds.length === 0}
                  onClick={() => {
                    playSfx('sfx_click');
                    setSelectedIds([]);
                    setWarningMsg(null);
                  }}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-cream-200 bg-cream-50 px-3 py-2 text-xs font-bold text-ink-700 hover:bg-cream-100 disabled:opacity-40"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  <span>Reset</span>
                </button>
                <button
                  type="button"
                  disabled={!canServe}
                  onClick={handleServe}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-[#FBBF24] px-4 py-2 font-display text-xs font-extrabold text-[#0F3D6E] shadow-[0_4px_0_#D97706] transition-all hover:bg-[#F59E0B] active:translate-y-0.5 disabled:cursor-not-allowed disabled:bg-ink-500/35 disabled:text-white/80 disabled:shadow-none sm:text-sm"
                >
                  <UtensilsCrossed className="h-4 w-4" />
                  <span>Sajikan ({selectedIds.length}/{MAX_CARDS})</span>
                </button>
              </>
            ) : (
              <span className="inline-flex items-center gap-1.5 rounded-xl bg-sage-100 px-3.5 py-2 text-xs font-extrabold text-sage-600">
                <CheckCircle2 className="h-4 w-4" />
                <span>Menu {activeTeam.name} sudah disajikan</span>
              </span>
            )}
          </div>
        </div>

        {warningMsg && (
          <div className="mt-2.5 flex items-center gap-2 rounded-xl bg-coral-100 px-3 py-2 text-xs font-bold text-coral-600">
            <AlertTriangle className="h-4 w-4 shrink-0" />
            <span>{warningMsg}</span>
          </div>
        )}
      </div>

      {/* 6×2 Card Board on Warm Table Surface — No Scrollbars */}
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
        <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 lg:gap-3">
          {shuffledCards.map((card, idx) => {
            const isSelected = selectedIds.includes(card.id);
            return (
              <FoodCardItem
                key={card.id}
                card={card}
                letter={CARD_LETTERS[idx] ?? String(idx + 1)}
                isOpen={isSelected}
                isSelected={isSelected}
                disabled={isCurrentSubmitted}
                onClick={() => handleToggleCard(card)}
              />
            );
          })}
        </div>
      </div>

      {/* Proceed to Phase 3 once all teams have served */}
      {allTeamsSubmitted && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-sage-600/30 bg-sage-100 px-4 py-3.5">
          <div className="flex items-center gap-2 text-xs font-extrabold text-sage-600 sm:text-sm">
            <CheckCircle2 className="h-5 w-5 shrink-0" />
            <span>Seluruh tim ({teams.length}/{teams.length}) sudah menyajikan menu!</span>
          </div>
          <button
            type="button"
            onClick={() => {
              playSfx('sfx_success');
              onProceedToPhase3();
            }}
            className="inline-flex items-center gap-2 rounded-xl bg-[#FBBF24] px-5 py-2.5 font-display text-xs font-extrabold text-[#0F3D6E] shadow-[0_4px_0_#D97706] transition-all hover:bg-[#F59E0B] active:translate-y-0.5 sm:text-sm"
          >
            <span>Lanjut ke Fase 3: Dilema KIE</span>
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      )}
    </div>
  );
}
