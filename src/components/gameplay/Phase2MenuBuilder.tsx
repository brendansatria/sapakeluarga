import { AlertCircle, CheckCircle2, UtensilsCrossed } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useApp } from '../../context/AppContext';
import type { TeamPendingSubmission } from '../../context/GameContext';
import { getTeamIdentity, getTurnOrderTeamIndices } from '../../data/teams';
import type { FoodCard, RoundScenario, TeamState } from '../../types/game';
import { CARD_LETTERS, formatRupiah, formatRupiahCompact } from '../../utils/format';
import { SpriteTile } from '../common/SpriteTile';
import { type BoardTabId, FolderBoardShell } from './FolderBoardShell';
import { FoodCardItem } from './FoodCardItem';
import { HeaderDockGrid } from './HeaderDockGrid';

interface Phase2MenuBuilderProps {
  round: RoundScenario;
  shuffledCards: FoodCard[];
  teams: TeamState[];
  pendingByTeam: Record<string, TeamPendingSubmission>;
  activeTab: BoardTabId;
  onSelectTab: (tab: BoardTabId) => void;
  onSubmitTeamMenu: (teamId: string, selectedCardIds: string[]) => void;
  onProceedToPhase3: () => void;
}

const MAX_CARDS = 5;

function pickRandomHintCardIds(cards: FoodCard[], roundNumber: number): string[] {
  const hintCount = Math.max(0, 4 - roundNumber); // R1: 3, R2: 2, R3: 1, R4: 0
  if (hintCount === 0) return [];
  const pool = [...cards];
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }
  return pool.slice(0, hintCount).map((c) => c.id);
}

export function Phase2MenuBuilder({
  round,
  shuffledCards,
  teams,
  pendingByTeam,
  activeTab,
  onSelectTab,
  onSubmitTeamMenu,
  onProceedToPhase3,
}: Phase2MenuBuilderProps) {
  const { playSfx } = useApp();

  const [turnOrder] = useState<number[]>(() =>
    getTurnOrderTeamIndices(teams, round.round)
  );
  const firstUnsubmittedIdx =
    turnOrder.find((idx) => !pendingByTeam[teams[idx].id]?.submittedMenu) ?? turnOrder[0] ?? 0;
  const [activeTeamIndex, setActiveTeamIndex] = useState<number>(firstUnsubmittedIdx);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  // Rolled ONCE per round and kept identical for all teams in this round
  const [hintCardIds] = useState<string[]>(() =>
    pickRandomHintCardIds(shuffledCards, round.round)
  );

  const activeTeam = teams[activeTeamIndex] ?? teams[0];
  const allTeamsSubmitted = teams.every((t) => pendingByTeam[t.id]?.submittedMenu);
  const doneTeamIds = teams.filter((t) => pendingByTeam[t.id]?.submittedMenu).map((t) => t.id);

  useEffect(() => {
    setSelectedIds([]);
  }, [activeTeam.id]);

  const cardById = new Map(shuffledCards.map((c) => [c.id, c]));
  const letterByCardId = new Map(
    shuffledCards.map((c, idx) => [c.id, CARD_LETTERS[idx] ?? String(idx + 1)])
  );
  const totalSpent = selectedIds.reduce((sum, id) => sum + (cardById.get(id)?.price ?? 0), 0);
  const withinBudget = totalSpent <= round.budget;
  const canServe = !allTeamsSubmitted && selectedIds.length === MAX_CARDS;

  const handleToggleCard = (card: FoodCard) => {
    if (allTeamsSubmitted) return;

    if (selectedIds.includes(card.id)) {
      playSfx('sfx_card');
      setSelectedIds((prev) => prev.filter((id) => id !== card.id));
      return;
    }

    if (selectedIds.length >= MAX_CARDS) {
      playSfx('sfx_warning');
      return;
    }

    playSfx('sfx_card');
    setSelectedIds((prev) => [...prev, card.id]);
  };

  const handleServe = () => {
    if (!canServe) return;
    playSfx('sfx_success');
    onSubmitTeamMenu(activeTeam.id, selectedIds);
    setSelectedIds([]);

    const nextUnsubmitted = turnOrder.find(
      (idx) => idx !== activeTeamIndex && !pendingByTeam[teams[idx].id]?.submittedMenu
    );
    if (nextUnsubmitted !== undefined) {
      setActiveTeamIndex(nextUnsubmitted);
    }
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
          <span>Kembali ke Board &gt;&gt;</span>
        </button>
      </div>
    ) : (
      <HeaderDockGrid
        teams={teams}
        activeTeamId={allTeamsSubmitted ? null : activeTeam.id}
        doneTeamIds={doneTeamIds}
        instructionSlot={
          allTeamsSubmitted ? (
            <span className="inline-flex items-center gap-1.5 font-display text-xs font-extrabold text-sage-600 sm:text-sm">
              <CheckCircle2 className="h-4 w-4 shrink-0" />
              <span>Semua tim selesai!</span>
            </span>
          ) : (
            <div className="flex min-w-0 flex-col items-start justify-center gap-1">
              <span className="inline-flex max-w-full items-center gap-1 font-display text-[11px] font-extrabold text-[#663333] lg:text-xs">
                <AlertCircle className="h-3.5 w-3.5 shrink-0 text-[#D97706]" />
                <span className="truncate">{activeTeam.name} pilih!</span>
              </span>

              <span
                className={`inline-flex items-center whitespace-nowrap rounded-md px-2.5 py-1 text-[11px] font-extrabold tabular-nums text-white lg:text-xs ${
                  withinBudget ? 'bg-[#15803D]' : 'bg-[#663333]'
                }`}
              >
                {formatRupiahCompact(totalSpent)}/{formatRupiahCompact(round.budget)}
              </span>
            </div>
          )
        }
        actionSlot={
          allTeamsSubmitted ? (
            <button
              type="button"
              onClick={() => {
                playSfx('sfx_success');
                onProceedToPhase3();
              }}
              className="inline-flex items-center justify-center whitespace-nowrap rounded-xl bg-[#FBBF24] px-3 py-2 font-display text-[11px] font-extrabold text-[#0F3D6E] shadow-[0_4px_0_#D97706] transition-all hover:bg-[#F59E0B] active:translate-y-0.5 lg:text-xs"
            >
              Ke Fase 3 &gt;&gt;
            </button>
          ) : (
            <button
              type="button"
              disabled={!canServe}
              onClick={handleServe}
              className="inline-flex items-center justify-center gap-1 whitespace-nowrap rounded-xl bg-[#FBBF24] px-3 py-2 font-display text-[11px] font-extrabold text-[#0F3D6E] shadow-[0_4px_0_#D97706] transition-all hover:bg-[#F59E0B] active:translate-y-0.5 disabled:cursor-not-allowed disabled:bg-slate-200 disabled:text-slate-400 disabled:shadow-none lg:text-xs"
            >
              <UtensilsCrossed className="h-3.5 w-3.5" />
              <span>Sajikan &gt;&gt;</span>
            </button>
          )
        }
      />
    );

  const boardContent =
    activeTab === 'situasi' ? (
      <div className="grid w-full grid-cols-1 items-center gap-5 px-6 sm:h-[508px] sm:grid-cols-[250px_1fr] lg:h-[530px] lg:grid-cols-[290px_1fr] lg:gap-7 lg:px-[42px]">
        <div className="mx-auto w-48 -rotate-3 self-center rounded-lg bg-white p-2.5 shadow-[0_12px_22px_rgba(60,30,10,0.52)] sm:w-full">
          <SpriteTile
            sheet="situasi_1"
            index={round.situation1ImageIndex}
            label={`Situasi I — Ronde ${round.round}`}
            sublabel={round.title}
            className="rounded-md"
          />
        </div>
        <div className="relative isolate self-start sm:mt-6 lg:mt-[42px]">
          <div
            aria-hidden="true"
            className="absolute inset-0 -z-20 -translate-x-1 translate-y-4 -rotate-[1.5deg] rounded-lg bg-[#F5F5F4] shadow-xs"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 -z-10 translate-x-1 translate-y-2 rotate-[2deg] rounded-lg bg-[#FAFAF9] shadow-xs"
          />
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
    ) : allTeamsSubmitted ? (
      /* Recap Pilihan Menu Semua Tim (1–5 Tim muat tanpa scrollbar) */
      <div className="w-full space-y-2">
        <div className="flex items-center justify-between rounded-xl bg-white/95 px-4 py-1.5 shadow-xs">
          <h3 className="font-display text-xs font-extrabold text-ink-900 sm:text-sm">
            Rekap Pilihan Menu Tiap Tim — Ronde {round.round}
          </h3>
          <span className="text-[11px] font-bold text-ink-500">
            Pagu: {formatRupiahCompact(round.budget)}
          </span>
        </div>

        <div className="space-y-1.5">
          {teams.map((team) => {
            const identity = getTeamIdentity(team.id);
            const pending = pendingByTeam[team.id];
            const chosenCards = (pending?.selectedCardIds ?? [])
              .map((id) => cardById.get(id))
              .filter((c): c is FoodCard => Boolean(c));
            const spent = pending?.totalSpent ?? 0;

            return (
              <div
                key={team.id}
                className="flex flex-col gap-2 rounded-xl bg-white/95 p-2 shadow-sm sm:flex-row sm:items-center"
              >
                {/* Left: Solid Team Identity Badge + Total Spent */}
                <div
                  style={{
                    backgroundColor: identity.solidBgHex,
                    color: identity.textHex,
                  }}
                  className="flex shrink-0 items-center gap-2 rounded-lg border-0 px-2.5 py-2 sm:w-48"
                >
                  <div className="h-9 w-9 shrink-0 rounded-lg border-0 bg-white p-0.5 shadow-2xs">
                    <SpriteTile
                      sheet="kartu_pangan"
                      index={identity.avatarIndex}
                      label={team.name}
                      className="rounded-md bg-white"
                    />
                  </div>
                  <div className="min-w-0 flex-1 leading-tight">
                    <p className="truncate font-display text-xs font-extrabold">{team.name}</p>
                    <p
                      style={{ color: identity.subTextHex }}
                      className="mt-0.5 text-[11px] font-bold tabular-nums"
                    >
                      {formatRupiahCompact(spent)} / {formatRupiahCompact(round.budget)}
                    </p>
                  </div>
                </div>

                {/* Right: 5 Selected Food Cards (Face-Up) */}
                <div className="grid flex-1 grid-cols-5 gap-1.5">
                  {chosenCards.map((card) => {
                    const letter = letterByCardId.get(card.id) ?? '?';
                    return (
                      <div
                        key={card.id}
                        className="flex flex-col items-center justify-between rounded-lg border border-cream-200 bg-cream-50/70 px-1.5 py-1 text-center"
                      >
                        <div className="flex w-full items-center justify-between gap-1">
                          <span className="inline-flex h-4 w-4 shrink-0 items-center justify-center rounded bg-ink-900 font-display text-[9px] font-extrabold text-white">
                            {letter}
                          </span>
                          <span className="truncate text-[10px] font-extrabold tabular-nums text-amber-600">
                            {formatRupiahCompact(card.price)}
                          </span>
                        </div>

                        <div className="my-0.5 h-9 w-9 shrink-0">
                          <SpriteTile
                            sheet="kartu_pangan"
                            index={card.imageIndex}
                            label={card.name}
                            className="rounded bg-white"
                          />
                        </div>

                        <p className="w-full truncate font-display text-[10px] font-bold text-ink-900">
                          {card.name}
                        </p>
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    ) : (
      /* 12-Card Selection Grid (Closed cards stay closed; Hint cards stay open) */
      <div className="relative mx-auto w-full">
        <div className="mb-1.5 text-center md:mb-0 md:absolute md:-top-6 lg:-top-7 md:left-1/2 md:-translate-x-1/2">
          <span className="block whitespace-nowrap font-display text-sm font-extrabold leading-none tracking-wide text-[#5C280B]">
            Kartu Dipilih: {selectedIds.length}/{MAX_CARDS}
          </span>
        </div>

        <div className="grid w-full grid-cols-3 gap-2 overflow-visible sm:grid-cols-4 md:grid-cols-6 lg:gap-3">
          {shuffledCards.map((card, idx) => {
            const selectionIdx = selectedIds.indexOf(card.id);
            const isSelected = selectionIdx !== -1;
            const isHintOpen = hintCardIds.includes(card.id);
            return (
              <FoodCardItem
                key={card.id}
                card={card}
                letter={CARD_LETTERS[idx] ?? String(idx + 1)}
                isOpen={isHintOpen}
                isSelected={isSelected}
                selectionOrder={isSelected ? selectionIdx + 1 : null}
                disabled={allTeamsSubmitted}
                onClick={() => handleToggleCard(card)}
              />
            );
          })}
        </div>
      </div>
    );

  return (
    <FolderBoardShell
      situasiLabel="SITUASI I"
      activeTab={activeTab}
      boardAlign={allTeamsSubmitted && activeTab === 'board' ? 'top' : 'center'}
      onSelectTab={onSelectTab}
      headerContent={headerContent}
      boardContent={boardContent}
    />
  );
}
