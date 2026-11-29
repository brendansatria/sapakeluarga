import {
  ArrowLeft,
  ArrowRight,
  Award,
  BookMarked,
  Heart,
  Home,
  Medal,
  RotateCcw,
  Trophy,
} from 'lucide-react';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { SpriteTile } from '../components/common/SpriteTile';
import { useApp } from '../context/AppContext';
import { MAX_TOTAL_SCORE, useGame } from '../context/GameContext';
import { getTeamIdentity } from '../data/teams';

type GameOverTab = 1 | 2;

function getPredicate(score: number): { label: string; textCls: string } {
  if (score >= 544) return { label: 'Sangat Baik', textCls: 'text-sage-600' };
  if (score >= 408) return { label: 'Baik', textCls: 'text-bkkbn-800' };
  if (score >= 272) return { label: 'Cukup', textCls: 'text-amber-600' };
  return { label: 'Perlu Penguatan', textCls: 'text-coral-600' };
}

export function GameOverPage() {
  const navigate = useNavigate();
  const { playSfx } = useApp();
  const { activeSession, resetGameSession } = useGame();
  const [activeTab, setActiveTab] = useState<GameOverTab>(1);

  const handleReturnHome = () => {
    playSfx('sfx_click');
    resetGameSession();
    navigate('/');
  };

  const handlePlayAgain = () => {
    playSfx('sfx_click');
    resetGameSession();
    navigate('/setup');
  };

  if (!activeSession) {
    return (
      <section className="mx-auto max-w-2xl rounded-2xl bg-white p-6 text-center shadow-xl sm:p-8">
        <h1 className="font-display text-2xl font-extrabold text-ink-900">
          Sesi Permainan Belum Tersedia
        </h1>
        <p className="mt-2 text-sm text-ink-500">
          Belum ada hasil permainan untuk ditampilkan. Mulai simulasi baru dari Landing Page.
        </p>
        <button
          type="button"
          onClick={handleReturnHome}
          className="mt-5 inline-flex items-center gap-2 rounded-xl bg-[#FBBF24] px-5 py-3 font-display text-sm font-extrabold text-[#0F3D6E] shadow-[0_4px_0_#D97706] hover:bg-[#F59E0B]"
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
  const winnerText =
    topTeams.length === 1
      ? `${topTeams[0].name} (${highestScore} / ${MAX_TOTAL_SCORE} poin)`
      : `${topTeams.map((t) => t.name).join(' & ')} (${highestScore} / ${MAX_TOTAL_SCORE} poin)`;

  return (
    <section className="mx-auto w-full max-w-6xl">
      <div className="rounded-2xl bg-white p-5 shadow-xl lg:p-6">
        {/* Card Header: Title + Winner Subtitle (Left) & 2-Tab Pill Switcher (Right) */}
        <div className="flex flex-col gap-3 border-b border-cream-200 pb-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-amber-100 text-amber-600 shadow-2xs">
              <Trophy className="h-6 w-6" />
            </div>
            <div>
              <h1 className="font-display text-xl font-extrabold text-ink-900 sm:text-2xl">
                Hasil Akhir &amp; Debriefing
              </h1>
              <p className="text-xs font-semibold text-ink-500 sm:text-sm">
                Simulasi Selesai · Mode: <strong className="text-ink-900">{activeSession.modeName}</strong> ·
                Peringkat tertinggi: <strong className="text-bkkbn-800">{winnerText}</strong>
              </p>
            </div>
          </div>

          <div
            role="tablist"
            aria-label="Tab Hasil Akhir"
            className="grid shrink-0 grid-cols-2 gap-1 rounded-xl bg-[#EFF6FF] p-1"
          >
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 1}
              onClick={() => {
                playSfx('sfx_click');
                setActiveTab(1);
              }}
              className={`inline-flex items-center justify-center gap-1.5 rounded-lg px-3.5 py-2 font-display text-xs font-bold transition-colors ${
                activeTab === 1
                  ? 'bg-[#0F3D6E] text-white shadow-xs'
                  : 'text-ink-700 hover:bg-white/70'
              }`}
            >
              <Award className="h-3.5 w-3.5" />
              <span>1. Peringkat &amp; Skor</span>
            </button>

            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 2}
              onClick={() => {
                playSfx('sfx_click');
                setActiveTab(2);
              }}
              className={`inline-flex items-center justify-center gap-1.5 rounded-lg px-3.5 py-2 font-display text-xs font-bold transition-colors ${
                activeTab === 2
                  ? 'bg-[#0F3D6E] text-white shadow-xs'
                  : 'text-ink-700 hover:bg-white/70'
              }`}
            >
              <BookMarked className="h-3.5 w-3.5" />
              <span>2. Rangkuman Cue Card</span>
            </button>
          </div>
        </div>

        {/* Active Tab Body */}
        <div className="py-4">
          {/* TAB 1: Peringkat & Skor */}
          {activeTab === 1 && (
            <div className="space-y-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="font-display text-sm font-extrabold text-ink-900 sm:text-base">
                  Peringkat &amp; Nilai Akhir Tim
                </h2>
                <span className="rounded-full bg-cream-100 px-3 py-1 text-xs font-bold text-ink-700">
                  Skala Maksimal: {MAX_TOTAL_SCORE} Poin (4 Ronde × 170)
                </span>
              </div>

              <div className="space-y-2">
                {sortedTeams.map((team, idx) => {
                  const identity = getTeamIdentity(team.id);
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
                      style={{
                        backgroundColor: identity.solidBgHex,
                        color: identity.textHex,
                      }}
                      className={`flex flex-wrap items-center justify-between gap-3 rounded-xl border-0 px-4 py-2.5 shadow-sm ${
                        isLeader ? 'ring-2 ring-[#FBBF24]' : ''
                      }`}
                    >
                      {/* Left: Rank Badge + Avatar + Name/Predicate + 1-Line Round Breakdown */}
                      <div className="flex min-w-0 flex-1 flex-wrap items-center gap-2.5">
                        <span
                          className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg font-display text-xs font-extrabold ${
                            rank === 1
                              ? 'bg-white text-[#D97706]'
                              : 'bg-white/90 text-[#0F3D6E]'
                          }`}
                        >
                          {rank === 1 ? <Medal className="h-4 w-4" /> : `#${rank}`}
                        </span>

                        <div className="h-9 w-9 shrink-0 rounded-lg border-0 bg-white p-0.5 shadow-2xs">
                          <SpriteTile
                            sheet="kartu_pangan"
                            index={identity.avatarIndex}
                            label={team.name}
                            className="rounded-md bg-white"
                          />
                        </div>

                        <div className="flex items-center gap-2">
                          <h3 className="font-display text-sm font-extrabold sm:text-base">
                            {team.name}
                          </h3>
                          <span
                            className={`rounded-md bg-white/95 px-2 py-0.5 text-[10px] font-extrabold ${predicate.textCls}`}
                          >
                            {predicate.label}
                          </span>
                        </div>

                        {team.roundScores.length > 0 && (
                          <span className="rounded-lg bg-white/95 px-2.5 py-1 text-[11px] font-bold tabular-nums text-ink-700">
                            {team.roundScores
                              .map((rs) => `R${rs.round}: +${rs.roundTotal}`)
                              .join(' · ')}
                          </span>
                        )}
                      </div>

                      {/* Right: Total Score + Thin Progress Bar */}
                      <div className="flex shrink-0 flex-col items-end gap-1">
                        <div className="leading-none">
                          <span className="font-display text-lg font-extrabold tabular-nums sm:text-xl">
                            {team.totalScore}
                          </span>
                          <span
                            style={{ color: identity.subTextHex }}
                            className="text-xs font-bold"
                          >
                            {' '}
                            / {MAX_TOTAL_SCORE} pts
                          </span>
                        </div>

                        <div className="h-1.5 w-32 overflow-hidden rounded-full bg-black/20 sm:w-40">
                          <div
                            className="h-full rounded-full bg-white transition-all duration-500"
                            style={{ width: `${percent}%` }}
                          />
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* TAB 2: Rangkuman Cue Card (Compact 2x2 Grid) */}
          {activeTab === 2 && (
            <div className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="font-display text-sm font-extrabold text-ink-900 sm:text-base">
                  Rangkuman Debrief Akhir · {activeSession.cueCardRef} — Pesan Kunci &amp; Manfaat
                  yang Dirasakan
                </h2>
              </div>

              <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                {activeSession.rounds.map((round) => (
                  <article
                    key={round.round}
                    className="flex flex-col justify-between gap-2 rounded-xl border border-cream-200 bg-cream-50/70 p-3"
                  >
                    <div className="flex items-center gap-2">
                      <span className="shrink-0 rounded-md bg-bkkbn-800 px-2 py-0.5 font-display text-[11px] font-extrabold text-white">
                        Ronde {round.round}
                      </span>
                      <h3 className="truncate font-display text-xs font-extrabold text-ink-900 sm:text-sm">
                        {round.title}
                      </h3>
                    </div>

                    <div className="rounded-lg bg-[#EFF6FF] p-2.5">
                      <p className="flex items-center gap-1 text-[10px] font-extrabold uppercase tracking-wide text-bkkbn-800">
                        <BookMarked className="h-3 w-3" />
                        <span>Pesan Kunci Cue Card</span>
                      </p>
                      <p className="mt-0.5 whitespace-pre-line text-xs font-semibold leading-snug text-ink-900">
                        {round.cueCardKeyMessage}
                      </p>
                    </div>

                    <div className="rounded-lg bg-amber-100/65 p-2.5">
                      <p className="flex items-center gap-1 text-[10px] font-extrabold uppercase tracking-wide text-amber-600">
                        <Heart className="h-3 w-3" />
                        <span>Manfaat yang Dirasakan</span>
                      </p>
                      <p className="mt-0.5 whitespace-pre-line text-xs font-semibold leading-snug text-ink-900">
                        {round.perceivedBenefit}
                      </p>
                    </div>
                  </article>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Footer Navigation Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-cream-200 pt-4">
          {activeTab === 1 ? (
            <>
              <button
                type="button"
                onClick={handlePlayAgain}
                className="inline-flex items-center gap-1.5 rounded-xl border border-cream-200 bg-cream-50 px-4 py-2.5 text-xs font-extrabold text-ink-700 transition-colors hover:bg-cream-100 sm:text-sm"
              >
                <RotateCcw className="h-4 w-4" />
                <span>Main Lagi</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  playSfx('sfx_click');
                  setActiveTab(2);
                }}
                className="inline-flex items-center gap-2 rounded-xl bg-[#FBBF24] px-5 py-2.5 font-display text-xs font-extrabold text-[#0F3D6E] shadow-[0_4px_0_#D97706] transition-all hover:bg-[#F59E0B] active:translate-y-0.5 sm:text-sm"
              >
                <span>Lihat Rangkuman Cue Card</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            </>
          ) : (
            <>
              <button
                type="button"
                onClick={() => {
                  playSfx('sfx_click');
                  setActiveTab(1);
                }}
                className="inline-flex items-center gap-1.5 rounded-xl border border-cream-200 bg-cream-50 px-4 py-2.5 text-xs font-extrabold text-ink-700 transition-colors hover:bg-cream-100 sm:text-sm"
              >
                <ArrowLeft className="h-4 w-4" />
                <span>Peringkat &amp; Skor</span>
              </button>

              <button
                type="button"
                onClick={handleReturnHome}
                className="inline-flex items-center gap-2 rounded-xl bg-[#FBBF24] px-6 py-2.5 font-display text-xs font-extrabold text-[#0F3D6E] shadow-[0_4px_0_#D97706] transition-all hover:bg-[#F59E0B] active:translate-y-0.5 sm:text-sm"
              >
                <Home className="h-4 w-4" />
                <span>Kembali ke Landing Page</span>
              </button>
            </>
          )}
        </div>
      </div>
    </section>
  );
}
