import {
  Award,
  BookMarked,
  Heart,
  Home,
  Medal,
  Sparkles,
  Trophy,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { useGame } from '../context/GameContext';

const MAX_TOTAL_SCORE = 600;

function getPredicate(score: number): { label: string; cls: string } {
  if (score >= 480) return { label: 'Sangat Baik', cls: 'bg-sage-100 text-sage-600' };
  if (score >= 360) return { label: 'Baik', cls: 'bg-teal-100 text-teal-700' };
  if (score >= 240) return { label: 'Cukup', cls: 'bg-amber-100 text-amber-600' };
  return { label: 'Perlu Penguatan', cls: 'bg-coral-100 text-coral-600' };
}

export function GameOverPage() {
  const navigate = useNavigate();
  const { playSfx } = useApp();
  const { activeSession, resetGameSession } = useGame();

  const handleReturnHome = () => {
    playSfx('sfx_click');
    resetGameSession();
    navigate('/');
  };

  if (!activeSession) {
    return (
      <section className="mx-auto max-w-2xl rounded-3xl border border-cream-200 bg-white p-6 text-center shadow-sm sm:p-8">
        <h1 className="font-display text-2xl font-extrabold text-ink-900">
          Sesi Permainan Belum Tersedia
        </h1>
        <p className="mt-2 text-sm text-ink-500">
          Belum ada hasil permainan untuk ditampilkan. Mulai simulasi baru dari Landing Page.
        </p>
        <button
          type="button"
          onClick={handleReturnHome}
          className="mt-5 inline-flex items-center gap-2 rounded-xl bg-teal-700 px-5 py-3 font-display text-sm font-bold text-white hover:bg-teal-600"
        >
          <Home className="h-4 w-4" />
          <span>Kembali ke Landing Page</span>
        </button>
      </section>
    );
  }

  const sortedTeams = [...activeSession.teams].sort((a, b) => b.totalScore - a.totalScore);
  const highestScore = sortedTeams[0]?.totalScore ?? 0;
  const topTeams = sortedTeams.filter((t) => t.totalScore === highestScore);

  return (
    <section className="mx-auto max-w-5xl space-y-5">
      {/* Celebratory Header Card */}
      <div className="rounded-3xl border border-cream-200 bg-white p-6 text-center shadow-sm sm:p-8">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-amber-100 text-amber-600 shadow-xs">
          <Trophy className="h-9 w-9" />
        </div>

        <div className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-teal-50 px-3.5 py-1 text-xs font-extrabold text-teal-700 ring-1 ring-teal-600/20">
          <Sparkles className="h-3.5 w-3.5" />
          <span>Simulasi Selesai · {activeSession.modeName}</span>
        </div>

        <h1 className="mt-2 font-display text-2xl font-extrabold text-ink-900 sm:text-4xl">
          Hasil Akhir &amp; Debriefing
        </h1>

        <p className="mt-1.5 text-sm font-semibold text-ink-500">
          {topTeams.length === 1 ? (
            <>
              Peringkat tertinggi diraih oleh{' '}
              <strong className="text-teal-700">{topTeams[0].name}</strong> dengan{' '}
              <strong className="text-ink-900">
                {highestScore} / {MAX_TOTAL_SCORE} poin
              </strong>
              .
            </>
          ) : (
            <>
              Peringkat tertinggi diraih bersama oleh{' '}
              <strong className="text-teal-700">
                {topTeams.map((t) => t.name).join(' & ')}
              </strong>{' '}
              dengan{' '}
              <strong className="text-ink-900">
                {highestScore} / {MAX_TOTAL_SCORE} poin
              </strong>
              .
            </>
          )}
        </p>
      </div>

      {/* Leaderboard (Skala Maks. 600 Poin) */}
      <div className="rounded-3xl border border-cream-200 bg-white p-5 shadow-xs sm:p-6">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Award className="h-5 w-5 text-teal-700" />
            <h2 className="font-display text-lg font-extrabold text-ink-900">
              Peringkat &amp; Nilai Akhir Tim
            </h2>
          </div>
          <span className="rounded-full bg-cream-100 px-3 py-1 text-xs font-bold text-ink-700">
            Skala Maksimal: {MAX_TOTAL_SCORE} Poin (4 Ronde)
          </span>
        </div>

        <div className="space-y-3">
          {sortedTeams.map((team, idx) => {
            // Competition ranking (ties share the same rank)
            const rank =
              idx > 0 && team.totalScore === sortedTeams[idx - 1].totalScore
                ? sortedTeams.findIndex((t) => t.totalScore === team.totalScore) + 1
                : idx + 1;
            const percent = Math.max(
              0,
              Math.min(100, Math.round((team.totalScore / MAX_TOTAL_SCORE) * 100))
            );
            const predicate = getPredicate(team.totalScore);
            const isLeader = rank === 1;

            return (
              <div
                key={team.id}
                className={`rounded-2xl border p-4 transition-colors ${
                  isLeader
                    ? 'border-amber-500/45 bg-amber-100/25'
                    : 'border-cream-200 bg-cream-50/50'
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <span
                      className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl font-display text-sm font-extrabold ${
                        rank === 1
                          ? 'bg-amber-500 text-white'
                          : rank === 2
                            ? 'bg-teal-700 text-white'
                            : 'bg-cream-200 text-ink-700'
                      }`}
                    >
                      {rank === 1 ? <Medal className="h-4 w-4" /> : `#${rank}`}
                    </span>
                    <div>
                      <h3 className="font-display text-base font-extrabold text-ink-900">
                        {team.name}
                      </h3>
                      <span
                        className={`inline-block rounded-md px-2 py-0.5 text-[11px] font-bold ${predicate.cls}`}
                      >
                        {predicate.label}
                      </span>
                    </div>
                  </div>

                  <div className="text-right">
                    <span className="font-display text-xl font-extrabold tabular-nums text-teal-700 sm:text-2xl">
                      {team.totalScore}
                    </span>
                    <span className="text-xs font-bold text-ink-500">
                      {' '}
                      / {MAX_TOTAL_SCORE} pts
                    </span>
                  </div>
                </div>

                {/* Visual Progress Bar */}
                <div className="mt-3 h-2.5 w-full overflow-hidden rounded-full bg-cream-200">
                  <div
                    className={`h-full rounded-full transition-all duration-500 ${
                      isLeader ? 'bg-amber-500' : 'bg-teal-600'
                    }`}
                    style={{ width: `${percent}%` }}
                  />
                </div>

                {/* Per-Round Score Pills */}
                <div className="mt-2.5 flex flex-wrap gap-1.5">
                  {team.roundScores.map((rs) => (
                    <span
                      key={rs.round}
                      className="rounded-lg bg-white px-2.5 py-1 text-[11px] font-bold text-ink-700 ring-1 ring-cream-200"
                    >
                      Ronde {rs.round}: <strong className="text-teal-700">+{rs.roundTotal}</strong>{' '}
                      <span className="text-ink-500">
                        (Kartu {rs.cardScore}, KIE {rs.kieScore})
                      </span>
                    </span>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Mode Debriefing: Rangkuman Pesan Kunci & Manfaat yang Dirasakan (Cue Card) */}
      <div className="rounded-3xl border border-cream-200 bg-white p-5 shadow-xs sm:p-6">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-teal-100 px-3 py-0.5 text-xs font-extrabold text-teal-700">
              <BookMarked className="h-3.5 w-3.5" />
              <span>Rangkuman Debrief Akhir · {activeSession.cueCardRef}</span>
            </span>
            <h2 className="mt-1 font-display text-lg font-extrabold text-ink-900 sm:text-xl">
              Pesan Kunci &amp; Manfaat yang Dirasakan — {activeSession.modeName}
            </h2>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-3.5 md:grid-cols-2">
          {activeSession.rounds.map((round) => (
            <article
              key={round.round}
              className="flex flex-col justify-between gap-3 rounded-2xl border border-cream-200 bg-cream-50/70 p-4"
            >
              <div>
                <span className="inline-block rounded-lg bg-teal-700 px-2.5 py-0.5 font-display text-[11px] font-extrabold text-white">
                  Ronde {round.round}
                </span>
                <h3 className="mt-1.5 font-display text-sm font-extrabold text-ink-900 sm:text-base">
                  {round.title}
                </h3>

                <div className="mt-2.5 rounded-xl bg-teal-50/90 p-3">
                  <p className="flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-wide text-teal-700">
                    <BookMarked className="h-3.5 w-3.5" />
                    <span>Pesan Kunci Cue Card</span>
                  </p>
                  <p className="mt-1 whitespace-pre-line text-xs font-semibold leading-relaxed text-ink-900 sm:text-sm">
                    {round.cueCardKeyMessage}
                  </p>
                </div>
              </div>

              <div className="rounded-xl bg-amber-100/55 p-3">
                <p className="flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-wide text-amber-600">
                  <Heart className="h-3.5 w-3.5" />
                  <span>Manfaat yang Dirasakan</span>
                </p>
                <p className="mt-1 whitespace-pre-line text-xs font-semibold leading-relaxed text-ink-900 sm:text-sm">
                  {round.perceivedBenefit}
                </p>
              </div>
            </article>
          ))}
        </div>
      </div>

      {/* Bottom Action: Return to Landing Page & Reset Game State */}
      <div className="flex justify-center pb-4">
        <button
          type="button"
          onClick={handleReturnHome}
          className="inline-flex items-center gap-2.5 rounded-2xl bg-[#FBBF24] px-8 py-4 font-display text-base font-extrabold text-[#0F3D6E] shadow-[0_4px_0_#D97706] transition-all hover:bg-[#F59E0B] active:translate-y-0.5"
        >
          <Home className="h-5 w-5" />
          <span>Kembali ke Landing Page</span>
        </button>
      </div>
    </section>
  );
}
