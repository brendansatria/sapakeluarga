import { ArrowLeft } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { Phase1Situation } from '../components/gameplay/Phase1Situation';
import { Phase2MenuBuilder } from '../components/gameplay/Phase2MenuBuilder';
import { Phase3KieDilemma } from '../components/gameplay/Phase3KieDilemma';
import { Phase4RoundDebrief } from '../components/gameplay/Phase4RoundDebrief';
import { useGame } from '../context/GameContext';

const PHASE_LABELS: { phase: 1 | 2 | 3 | 4; label: string }[] = [
  { phase: 1, label: '1. Situasi I' },
  { phase: 2, label: '2. Susun Menu' },
  { phase: 3, label: '3. Dilema KIE' },
  { phase: 4, label: '4. Debriefing' },
];

export function GameplayPage() {
  const navigate = useNavigate();
  const {
    activeSession,
    goToPhase,
    submitTeamMenu,
    submitTeamKie,
    finalizeCurrentRoundToPhase4,
    advanceToNextRoundOrFinish,
  } = useGame();

  if (!activeSession) {
    return (
      <section className="mx-auto max-w-3xl rounded-3xl border border-cream-200 bg-white p-6 shadow-sm">
        <h1 className="font-display text-xl font-extrabold text-ink-900">
          Belum Ada Sesi Permainan Aktif
        </h1>
        <p className="mt-2 text-sm text-ink-500">
          Silakan pilih jumlah tim dan mode permainan terlebih dahulu di halaman Set-Up.
        </p>
        <Link
          to="/setup"
          className="mt-4 inline-flex items-center gap-2 rounded-xl bg-teal-700 px-4 py-2.5 text-sm font-bold text-white hover:bg-teal-600"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Ke Halaman Set-Up</span>
        </Link>
      </section>
    );
  }

  const currentRound = activeSession.rounds[activeSession.currentRoundIndex];
  const currentShuffled = activeSession.shuffledRounds[activeSession.currentRoundIndex];

  const handleContinueFromPhase4 = () => {
    const outcome = advanceToNextRoundOrFinish();
    if (outcome === 'gameover') {
      navigate('/gameover');
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  return (
    <section className="space-y-4">
      {/* Compact Round & Phase Stepper Strip */}
      <div className="flex flex-wrap items-center justify-between gap-2.5 rounded-2xl border border-cream-200 bg-white px-4 py-2.5 shadow-2xs">
        <div className="flex flex-wrap items-center gap-2">
          <span className="rounded-lg bg-teal-700 px-2.5 py-1 font-display text-xs font-extrabold text-white">
            Ronde {currentRound.round} / {activeSession.rounds.length}
          </span>
          <span className="font-display text-xs font-extrabold text-ink-900 sm:text-sm">
            {activeSession.modeName}
          </span>
          <span className="hidden text-xs font-semibold text-ink-500 md:inline">
            · {activeSession.cueCardRef}
          </span>
        </div>

        <nav aria-label="Progres fase ronde" className="flex flex-wrap items-center gap-1">
          {PHASE_LABELS.map((item) => {
            const isCurrent = activeSession.currentPhase === item.phase;
            const isPast = activeSession.currentPhase > item.phase;
            return (
              <span
                key={item.phase}
                className={`rounded-lg px-2 py-1 text-[11px] font-extrabold ${
                  isCurrent
                    ? 'bg-amber-100 text-amber-600 ring-1 ring-amber-500/30'
                    : isPast
                      ? 'bg-sage-100 text-sage-600'
                      : 'bg-cream-50 text-ink-500'
                }`}
              >
                {item.label}
              </span>
            );
          })}
        </nav>
      </div>

      {/* Active Phase Content */}
      {activeSession.currentPhase === 1 && (
        <Phase1Situation
          key={`p1-r${currentRound.round}`}
          round={currentRound}
          shuffledCards={currentShuffled.cards}
          onStartPhase2={() => {
            goToPhase(2);
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
        />
      )}

      {activeSession.currentPhase === 2 && (
        <Phase2MenuBuilder
          key={`p2-r${currentRound.round}`}
          round={currentRound}
          shuffledCards={currentShuffled.cards}
          teams={activeSession.teams}
          pendingByTeam={activeSession.pendingByTeam}
          onSubmitTeamMenu={submitTeamMenu}
          onProceedToPhase3={() => {
            goToPhase(3);
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
        />
      )}

      {activeSession.currentPhase === 3 && (
        <Phase3KieDilemma
          key={`p3-r${currentRound.round}`}
          round={currentRound}
          kieOptions={currentShuffled.kieOptions}
          teams={activeSession.teams}
          pendingByTeam={activeSession.pendingByTeam}
          onSubmitTeamKie={submitTeamKie}
          onFinishPhase3={() => {
            finalizeCurrentRoundToPhase4();
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
        />
      )}

      {activeSession.currentPhase === 4 && (
        <Phase4RoundDebrief
          key={`p4-r${currentRound.round}`}
          round={currentRound}
          roundIndex={activeSession.currentRoundIndex}
          totalRounds={activeSession.rounds.length}
          kieOptions={currentShuffled.kieOptions}
          teams={activeSession.teams}
          onContinue={handleContinueFromPhase4}
        />
      )}
    </section>
  );
}
