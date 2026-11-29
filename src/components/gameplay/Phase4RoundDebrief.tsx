import {
  BookMarked,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Heart,
  Sparkles,
  XCircle,
} from 'lucide-react';
import { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { getCardPoints } from '../../context/GameContext';
import { getTeamIdentity } from '../../data/teams';
import type { KieOption, RoundScenario, TeamState } from '../../types/game';
import { formatRupiahCompact } from '../../utils/format';
import { SpriteTile } from '../common/SpriteTile';
import { FolderBoardShell } from './FolderBoardShell';
import { HeaderDockGrid } from './HeaderDockGrid';

interface Phase4RoundDebriefProps {
  round: RoundScenario;
  roundIndex: number;
  totalRounds: number;
  kieOptions: KieOption[];
  teams: TeamState[];
  onContinue: () => void;
}

const SLIDE_TITLES = [
  'Detil Skoring Tim',
  'Kunci Jawaban Ronde Ini',
  'Debrief Cue Card',
] as const;

export function Phase4RoundDebrief({
  round,
  roundIndex,
  totalRounds,
  kieOptions,
  teams,
  onContinue,
}: Phase4RoundDebriefProps) {
  const { playSfx } = useApp();
  const [slideIndex, setSlideIndex] = useState<0 | 1 | 2>(0);

  const isLastRound = roundIndex + 1 >= totalRounds;
  const cardById = new Map(round.cards.map((c) => [c.id, c]));
  const bestOption = kieOptions.find((o) => o.tier === 'best');
  const keyCards = round.cards.filter((c) => c.status === 'Kunci Utama').slice(0, 5);

  const tierBadge = (tier: 'best' | 'partial' | 'wrong' | null, pts: number) => {
    if (tier === 'best') return { label: `Tepat (+${pts})`, cls: 'bg-sage-100 text-sage-600' };
    if (tier === 'partial')
      return { label: `Kurang Tepat (+${pts})`, cls: 'bg-amber-100 text-amber-600' };
    return { label: `Keliru (${pts})`, cls: 'bg-coral-100 text-coral-600' };
  };

  const handleSlide = (dir: -1 | 1) => {
    playSfx('sfx_click');
    setSlideIndex((prev) => (((prev + dir + 3) % 3) as 0 | 1 | 2));
  };

  const slide1GridClass =
    teams.length === 1
      ? 'grid-cols-1 max-w-md mx-auto'
      : teams.length === 2
        ? 'grid-cols-1 sm:grid-cols-2'
        : 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3';

  const headerContent = (
    <HeaderDockGrid
      teams={teams}
      instructionSlot={
        <span className="inline-flex max-w-full items-center gap-1.5 font-display text-xs font-extrabold text-sage-600 lg:text-sm">
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          <span className="truncate">
            {isLastRound ? 'Simulasi Selesai!' : `Ronde ${round.round} Selesai!`}
          </span>
        </span>
      }
      actionSlot={
        <button
          type="button"
          onClick={() => {
            playSfx('sfx_success');
            onContinue();
          }}
          className="inline-flex items-center justify-center whitespace-nowrap rounded-xl bg-[#FBBF24] px-3 py-2 font-display text-[11px] font-extrabold text-[#0F3D6E] shadow-[0_3px_0_#D97706] transition-all hover:bg-[#F59E0B] active:translate-y-0.5 lg:text-xs"
        >
          {isLastRound ? 'Hasil Akhir >>' : `Mulai Ronde ${round.round + 1} >>`}
        </button>
      }
    />
  );

  const boardContent = (
    <div className="space-y-3">
      {/* Slide Title & Page Indicator (1/3, 2/3, 3/3) */}
      <div className="flex items-center justify-between rounded-xl bg-white/95 px-4 py-2 shadow-xs">
        <span className="font-display text-xs font-extrabold text-ink-900 sm:text-sm">
          {SLIDE_TITLES[slideIndex]} — Ronde {round.round}: {round.title}
        </span>
        <span className="rounded-lg bg-bkkbn-800 px-2.5 py-0.5 font-display text-xs font-extrabold text-white tabular-nums">
          {slideIndex + 1} / 3
        </span>
      </div>

      {/* Top-Aligned Carousel Body with Left (<) & Right (>) Arrow Controls */}
      <div className="flex items-start gap-2 sm:gap-3">
        <button
          type="button"
          onClick={() => handleSlide(-1)}
          aria-label="Slide sebelumnya"
          className="mt-16 flex h-10 w-9 shrink-0 items-center justify-center rounded-xl bg-white/95 text-bkkbn-900 shadow-md transition-colors hover:bg-white sm:h-12 sm:w-10"
        >
          <ChevronLeft className="h-5 w-5" />
        </button>

        <div className="min-w-0 flex-1">
          {/* SLIDE 1: Detil Skoring Tim (Adaptive Grid 1/2/3 cols) */}
          {slideIndex === 0 && (
            <div className={`grid gap-2.5 ${slide1GridClass}`}>
              {teams.map((team) => {
                const identity = getTeamIdentity(team.id);
                const result = team.roundScores.find((r) => r.round === round.round);
                const kieInfo = tierBadge(
                  result?.selectedKieTier ?? null,
                  result?.kieScore ?? 0
                );
                const chosenCards = (result?.selectedCardIds ?? [])
                  .map((id) => cardById.get(id))
                  .filter((c): c is NonNullable<typeof c> => Boolean(c));

                return (
                  <div
                    key={team.id}
                    style={{
                      backgroundColor: identity.solidBgHex,
                      color: identity.textHex,
                    }}
                    className="rounded-xl border-0 p-3 shadow-md"
                  >
                    <div className="flex items-center gap-2 border-b border-black/10 pb-2">
                      <div className="h-8 w-8 shrink-0 rounded-lg border-0 bg-white p-0.5 shadow-2xs">
                        <SpriteTile
                          sheet="kartu_pangan"
                          index={identity.avatarIndex}
                          label={team.name}
                          className="rounded-md bg-white"
                        />
                      </div>
                      <h3 className="truncate font-display text-sm font-extrabold">
                        {team.name}
                      </h3>
                    </div>

                    {/* 5 Selected Cards Status */}
                    <div className="mt-2 flex flex-wrap gap-1">
                      {chosenCards.map((card) => {
                        const pts = getCardPoints(card.status);
                        const isTrap = card.status === 'Jebakan';
                        return (
                          <span
                            key={card.id}
                            className={`inline-flex items-center gap-1 rounded-md bg-white/95 px-1.5 py-0.5 text-[10px] font-bold ${
                              isTrap ? 'text-coral-600' : 'text-sage-600'
                            }`}
                          >
                            {isTrap ? (
                              <XCircle className="h-3 w-3 shrink-0" />
                            ) : (
                              <CheckCircle2 className="h-3 w-3 shrink-0" />
                            )}
                            <span className="max-w-[110px] truncate">{card.name}</span>
                            <span>({pts > 0 ? `+${pts}` : pts})</span>
                          </span>
                        );
                      })}
                    </div>

                    {/* Skor Kartu, Bonus Pagu, Pilihan & Skor KIE */}
                    <div className="mt-2.5 flex flex-wrap items-center gap-1.5 text-[11px] font-extrabold">
                      <span className="rounded-lg bg-white/95 px-2 py-0.5 text-bkkbn-800">
                        Kartu: {result?.cardScore ?? 0}
                      </span>
                      <span
                        className={`rounded-lg bg-white/95 px-2 py-0.5 ${
                          (result?.budgetBonus ?? 0) > 0 ? 'text-sage-600' : 'text-coral-600'
                        }`}
                      >
                        Bonus Pagu: +{result?.budgetBonus ?? 0}
                      </span>
                      <span
                        className={`rounded-lg bg-white/95 px-2 py-0.5 ${
                          result?.selectedKieTier === 'best'
                            ? 'text-sage-600'
                            : result?.selectedKieTier === 'partial'
                              ? 'text-amber-600'
                              : 'text-coral-600'
                        }`}
                      >
                        KIE ({result?.selectedKieLetter ?? '-'}): {kieInfo.label}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* SLIDE 2: Kunci Jawaban Situasi I (5 Kartu Utama) & Situasi II (KIE Tepat) */}
          {slideIndex === 1 && (
            <div className="space-y-3">
              <div className="rounded-xl bg-white p-3.5 shadow-sm">
                <p className="mb-2.5 flex items-center gap-1.5 font-display text-xs font-extrabold uppercase tracking-wide text-bkkbn-800">
                  <Sparkles className="h-4 w-4 text-amber-500" />
                  <span>Jawaban Tepat Situasi I — 5 Kartu Kunci Utama</span>
                </p>

                <div className="grid grid-cols-2 gap-2 sm:grid-cols-5">
                  {keyCards.map((card) => (
                    <div
                      key={card.id}
                      className="flex flex-col items-center rounded-xl border border-bkkbn-100 bg-bkkbn-50/70 p-2 text-center"
                    >
                      <div className="h-16 w-16 rounded-lg bg-white p-1 shadow-2xs">
                        <SpriteTile
                          sheet="kartu_pangan"
                          index={card.imageIndex}
                          label={card.name}
                          className="rounded-md bg-white"
                        />
                      </div>
                      <p className="mt-1.5 line-clamp-2 font-display text-[11px] font-extrabold leading-tight text-ink-900">
                        {card.name}
                      </p>
                      <span className="mt-0.5 text-[11px] font-extrabold text-amber-600">
                        {formatRupiahCompact(card.price)}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {bestOption && (
                <div className="rounded-xl border border-sage-600/25 bg-white p-3.5 shadow-sm">
                  <p className="flex items-center gap-1.5 font-display text-xs font-extrabold uppercase tracking-wide text-sage-600">
                    <CheckCircle2 className="h-4 w-4" />
                    <span>Jawaban Tepat Situasi II (Opsi {bestOption.letter} · +50 Poin)</span>
                  </p>
                  <p className="mt-1 text-xs font-semibold leading-relaxed text-ink-900 sm:text-sm">
                    {bestOption.text}
                  </p>
                </div>
              )}
            </div>
          )}

          {/* SLIDE 3: Debrief Cue Card (2 Side-by-Side Panels) */}
          {slideIndex === 2 && (
            <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
              <div className="rounded-xl border border-bkkbn-100 bg-white p-4 shadow-sm sm:p-5">
                <div className="flex items-center gap-2 font-display text-sm font-extrabold text-bkkbn-800">
                  <BookMarked className="h-4 w-4" />
                  <span>Pesan Kunci Cue Card</span>
                </div>
                <p className="mt-2 whitespace-pre-line text-xs font-semibold leading-relaxed text-ink-900 sm:text-sm">
                  {round.cueCardKeyMessage}
                </p>
              </div>

              <div className="rounded-xl border border-amber-400/30 bg-white p-4 shadow-sm sm:p-5">
                <div className="flex items-center gap-2 font-display text-sm font-extrabold text-amber-600">
                  <Heart className="h-4 w-4" />
                  <span>Manfaat yang Dirasakan</span>
                </div>
                <p className="mt-2 whitespace-pre-line text-xs font-semibold leading-relaxed text-ink-900 sm:text-sm">
                  {round.perceivedBenefit}
                </p>
              </div>
            </div>
          )}
        </div>

        <button
          type="button"
          onClick={() => handleSlide(1)}
          aria-label="Slide berikutnya"
          className="mt-16 flex h-10 w-9 shrink-0 items-center justify-center rounded-xl bg-white/95 text-bkkbn-900 shadow-md transition-colors hover:bg-white sm:h-12 sm:w-10"
        >
          <ChevronRight className="h-5 w-5" />
        </button>
      </div>
    </div>
  );

  return (
    <FolderBoardShell
      situasiLabel="SITUASI II"
      activeTab="board"
      situasiDisabled={true}
      boardAlign="top"
      onSelectTab={() => {}}
      headerContent={headerContent}
      boardContent={boardContent}
    />
  );
}
