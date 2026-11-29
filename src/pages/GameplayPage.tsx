import { ArrowLeft } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import type { BoardTabId } from '../components/gameplay/FolderBoardShell';
import { Phase1Situation } from '../components/gameplay/Phase1Situation';
import { Phase2MenuBuilder } from '../components/gameplay/Phase2MenuBuilder';
import { Phase3KieDilemma } from '../components/gameplay/Phase3KieDilemma';
import { Phase4RoundDebrief } from '../components/gameplay/Phase4RoundDebrief';
import { useGame } from '../context/GameContext';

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

  const [activeTab, setActiveTab] = useState<BoardTabId>('situasi');

  // Synchronize default folder tab when phase or round changes
  useEffect(() => {
    if (!activeSession) return;
    if (activeSession.currentPhase === 1 || activeSession.currentPhase === 3) {
      setActiveTab('situasi');
    } else {
      setActiveTab('board');
    }
  }, [activeSession?.currentPhase, activeSession?.currentRoundIndex]);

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
          className="mt-4 inline-flex items-center gap-2 rounded-xl bg-[#FBBF24] px-4 py-2.5 font-display text-sm font-extrabold text-[#0F3D6E] shadow-[0_3px_0_#D97706] hover:bg-[#F59E0B]"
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
    <section>
      {activeSession.currentPhase === 1 && (
        <Phase1Situation
          key={`p1-r${currentRound.round}`}
          round={currentRound}
          shuffledCards={currentShuffled.cards}
          activeTab={activeTab}
          onSelectTab={setActiveTab}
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
          activeTab={activeTab}
          onSelectTab={setActiveTab}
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
