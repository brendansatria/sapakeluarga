import {
  ArrowRight,
  Award,
  BookMarked,
  CheckCircle2,
  Heart,
  Sparkles,
  Trophy,
  XCircle,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { getCardPoints } from '../../context/GameContext';
import type { KieOption, RoundScenario, TeamState } from '../../types/game';
import { formatRupiah } from '../../utils/format';

interface Phase4RoundDebriefProps {
  round: RoundScenario;
  roundIndex: number;
  totalRounds: number;
  kieOptions: KieOption[];
  teams: TeamState[];
  onContinue: () => void;
}

export function Phase4RoundDebrief({
  round,
  roundIndex,
  totalRounds,
  kieOptions,
  teams,
  onContinue,
}: Phase4RoundDebriefProps) {
  const { playSfx } = useApp();
  const isLastRound = roundIndex + 1 >= totalRounds;
  const cardById = new Map(round.cards.map((c) => [c.id, c]));
  const bestOption = kieOptions.find((o) => o.tier === 'best');

  const sortedTeams = [...teams].sort((a, b) => b.totalScore - a.totalScore);

  const tierLabel = (tier: 'best' | 'partial' | 'wrong' | null) => {
    if (tier === 'best') return { text: 'Tepat (+50)', cls: 'bg-sage-100 text-sage-600' };
    if (tier === 'partial') return { text: 'Kurang Tepat (+20)', cls: 'bg-amber-100 text-amber-600' };
    return { text: 'Keliru (0)', cls: 'bg-coral-100 text-coral-600' };
  };

  return (
    <div className="space-y-4">
      {/* Round Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-cream-200 bg-white px-5 py-4 shadow-xs">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-teal-100 px-3 py-0.5 text-xs font-extrabold text-teal-700">
            <Award className="h-3.5 w-3.5" />
            <span>Fase 4 · Skor Ronde {round.round} &amp; Debriefing</span>
          </span>
          <h2 className="mt-1 font-display text-xl font-extrabold text-ink-900 sm:text-2xl">
            {round.title}
          </h2>
        </div>

        <button
          type="button"
          onClick={() => {
            playSfx('sfx_success');
            onContinue();
          }}
          className="inline-flex items-center gap-2 rounded-xl bg-[#FBBF24] px-5 py-3 font-display text-sm font-extrabold text-[#0F3D6E] shadow-[0_4px_0_#D97706] transition-all hover:bg-[#F59E0B] active:translate-y-0.5"
        >
          <span>
            {isLastRound
              ? 'Lihat Hasil Akhir & Debrief'
              : `Lanjut ke Ronde ${round.round + 1}`}
          </span>
          <ArrowRight className="h-4 w-4" />
        </button>
      </div>

      {/* Team Round Breakdown Cards */}
      <div className="grid grid-cols-1 gap-3.5 lg:grid-cols-2">
        {sortedTeams.map((team, rankIdx) => {
          const result = team.roundScores.find((r) => r.round === round.round);
          const badge = tierLabel(result?.selectedKieTier ?? null);
          const chosenCards = (result?.selectedCardIds ?? [])
            .map((id) => cardById.get(id))
            .filter((c): c is NonNullable<typeof c> => Boolean(c));

          return (
            <div
              key={team.id}
              className="rounded-2xl border border-cream-200 bg-white p-4 shadow-2xs"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-cream-100 pb-3">
                <div className="flex items-center gap-2">
                  <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-teal-700 font-display text-xs font-extrabold text-white">
                    #{rankIdx + 1}
                  </span>
                  <h3 className="font-display text-base font-extrabold text-ink-900">
                    {team.name}
                  </h3>
                </div>
                <div className="flex items-center gap-2 text-xs font-extrabold tabular-nums">
                  <span className="rounded-lg bg-cream-100 px-2.5 py-1 text-ink-700">
                    Ronde ini: +{result?.roundTotal ?? 0}
                  </span>
                  <span className="inline-flex items-center gap-1 rounded-lg bg-teal-700 px-2.5 py-1 text-white">
                    <Trophy className="h-3.5 w-3.5" />
                    <span>{team.totalScore} pts</span>
                  </span>
                </div>
              </div>

              {/* Score Sub-Row */}
              <div className="mt-3 flex flex-wrap items-center gap-2 text-xs">
                <span className="rounded-lg bg-teal-50 px-2.5 py-1 font-bold text-teal-700">
                  Skor Kartu: {result?.cardScore ?? 0} / 100
                </span>
                <span className={`rounded-lg px-2.5 py-1 font-bold ${badge.cls}`}>
                  KIE ({result?.selectedKieLetter ?? '-'}): {badge.text}
                </span>
                <span className="rounded-lg bg-cream-50 px-2.5 py-1 font-semibold text-ink-500">
                  Belanja: {formatRupiah(result?.totalSpent ?? 0)}
                </span>
              </div>

              {/* Selected 5 Cards Status Breakdown */}
              <div className="mt-3 flex flex-wrap gap-1.5">
                {chosenCards.map((card) => {
                  const pts = getCardPoints(card.status);
                  const isTrap = card.status === 'Jebakan';
                  return (
                    <span
                      key={card.id}
                      className={`inline-flex items-center gap-1 rounded-lg px-2 py-1 text-[11px] font-bold ${
                        isTrap
                          ? 'bg-coral-100 text-coral-600'
                          : card.status === 'Kunci Utama'
                            ? 'bg-teal-100 text-teal-700'
                            : 'bg-sage-100 text-sage-600'
                      }`}
                    >
                      {isTrap ? (
                        <XCircle className="h-3 w-3 shrink-0" />
                      ) : (
                        <CheckCircle2 className="h-3 w-3 shrink-0" />
                      )}
                      <span>
                        {card.name} ({pts > 0 ? `+${pts}` : pts})
                      </span>
                    </span>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>

      {/* Best KIE Answer Highlight */}
      {bestOption && (
        <div className="rounded-2xl border border-sage-600/25 bg-sage-100/60 p-4">
          <p className="flex items-center gap-1.5 font-display text-xs font-extrabold uppercase tracking-wide text-sage-600">
            <Sparkles className="h-4 w-4" />
            <span>Jawaban KIE Paling Tepat (Opsi {bestOption.letter} · +50 Poin)</span>
          </p>
          <p className="mt-1.5 text-sm font-semibold leading-relaxed text-ink-900">
            {bestOption.text}
          </p>
        </div>
      )}

      {/* Cue Card Reflection Panel: Pesan Kunci & Manfaat */}
      <div className="grid grid-cols-1 gap-3.5 md:grid-cols-2">
        <div className="rounded-2xl border border-teal-600/25 bg-teal-50/70 p-4 sm:p-5">
          <div className="flex items-center gap-2 font-display text-sm font-extrabold text-teal-700">
            <BookMarked className="h-4 w-4" />
            <span>Pesan Kunci Cue Card</span>
          </div>
          <p className="mt-2 whitespace-pre-line text-sm font-semibold leading-relaxed text-ink-900">
            {round.cueCardKeyMessage}
          </p>
        </div>

        <div className="rounded-2xl border border-amber-500/30 bg-amber-100/45 p-4 sm:p-5">
          <div className="flex items-center gap-2 font-display text-sm font-extrabold text-amber-600">
            <Heart className="h-4 w-4" />
            <span>Manfaat yang Dirasakan</span>
          </div>
          <p className="mt-2 whitespace-pre-line text-sm font-semibold leading-relaxed text-ink-900">
            {round.perceivedBenefit}
          </p>
        </div>
      </div>
    </div>
  );
}
