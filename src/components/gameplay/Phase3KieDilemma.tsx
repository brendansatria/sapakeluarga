import { AlertCircle, CheckCircle2, MessageCircleQuestion } from 'lucide-react';
import { useState } from 'react';
import { useApp } from '../../context/AppContext';
import type { TeamPendingSubmission } from '../../context/GameContext';
import { getTurnOrderTeamIndices } from '../../data/teams';
import type { KieOption, RoundScenario, TeamState } from '../../types/game';
import { ConfirmModal } from '../common/ConfirmModal';
import { SpriteTile } from '../common/SpriteTile';
import { FolderBoardShell } from './FolderBoardShell';
import { HeaderDockGrid } from './HeaderDockGrid';

interface Phase3KieDilemmaProps {
  round: RoundScenario;
  kieOptions: KieOption[];
  teams: TeamState[];
  pendingByTeam: Record<string, TeamPendingSubmission>;
  onSubmitTeamKie: (teamId: string, option: KieOption) => void;
  onFinishPhase3: () => void;
}

export function Phase3KieDilemma({
  round,
  kieOptions,
  teams,
  pendingByTeam,
  onSubmitTeamKie,
  onFinishPhase3,
}: Phase3KieDilemmaProps) {
  const { playSfx } = useApp();

  const [turnOrder] = useState<number[]>(() =>
    getTurnOrderTeamIndices(teams, round.round)
  );
  const firstUnsubmittedIdx =
    turnOrder.find((idx) => !pendingByTeam[teams[idx].id]?.submittedKie) ?? turnOrder[0] ?? 0;
  const [activeTeamIndex, setActiveTeamIndex] = useState<number>(firstUnsubmittedIdx);
  const [pendingConfirmOption, setPendingConfirmOption] = useState<KieOption | null>(null);

  const activeTeam = teams[activeTeamIndex] ?? teams[0];
  const allTeamsAnswered = teams.every((t) => pendingByTeam[t.id]?.submittedKie);
  const doneTeamIds = teams.filter((t) => pendingByTeam[t.id]?.submittedKie).map((t) => t.id);

  const handleOptionClick = (option: KieOption) => {
    playSfx('sfx_click');
    setPendingConfirmOption(option);
  };

  const handleConfirmOption = () => {
    if (!pendingConfirmOption) return;
    playSfx('sfx_success');
    onSubmitTeamKie(activeTeam.id, pendingConfirmOption);
    setPendingConfirmOption(null);

    const nextUnsubmitted = turnOrder.find(
      (idx) => idx !== activeTeamIndex && !pendingByTeam[teams[idx].id]?.submittedKie
    );
    if (nextUnsubmitted !== undefined) {
      setActiveTeamIndex(nextUnsubmitted);
    }
  };

  const headerContent = (
    <HeaderDockGrid
      teams={teams}
      activeTeamId={activeTeam.id}
      doneTeamIds={doneTeamIds}
      onSelectTeam={(idx) => {
        playSfx('sfx_click');
        setActiveTeamIndex(idx);
      }}
      instructionSlot={
        allTeamsAnswered ? (
          <span className="inline-flex items-center gap-1.5 font-display text-xs font-extrabold text-sage-600 lg:text-sm">
            <CheckCircle2 className="h-4 w-4 shrink-0" />
            <span>Semua tim menjawab!</span>
          </span>
        ) : (
          <span className="inline-flex max-w-full items-center gap-1.5 font-display text-xs font-extrabold text-[#663333] lg:text-sm">
            <AlertCircle className="h-4 w-4 shrink-0 text-[#D97706]" />
            <span className="truncate">{activeTeam.name} pilih jawaban!</span>
          </span>
        )
      }
      actionSlot={
        <button
          type="button"
          disabled={!allTeamsAnswered}
          onClick={() => {
            if (!allTeamsAnswered) return;
            playSfx('sfx_success');
            onFinishPhase3();
          }}
          className="inline-flex items-center justify-center whitespace-nowrap rounded-xl bg-[#FBBF24] px-3 py-2 font-display text-[11px] font-extrabold text-[#0F3D6E] shadow-[0_4px_0_#D97706] transition-all hover:bg-[#F59E0B] active:translate-y-0.5 disabled:cursor-not-allowed disabled:bg-slate-200 disabled:text-slate-400 disabled:shadow-none lg:text-xs"
        >
          Ke Fase 4 &gt;&gt;
        </button>
      }
    />
  );

  const boardContent = (
    <div className="grid w-full grid-cols-1 items-center gap-5 px-6 sm:h-[508px] sm:grid-cols-[250px_1fr] lg:h-[530px] lg:grid-cols-[290px_1fr] lg:gap-7 lg:px-[42px]">
      {/* Left: Portrait 9:16 Situasi II Illustration centered vertically (-rotate-3) */}
      <div className="mx-auto w-48 -rotate-3 self-center rounded-lg bg-white p-2.5 shadow-[0_12px_22px_rgba(60,30,10,0.52)] sm:w-full">
        <SpriteTile
          sheet="situasi_2"
          index={round.situation2ImageIndex}
          label={`Situasi II — Ronde ${round.round}`}
          sublabel="Dilema KIE"
          className="rounded-md"
        />
      </div>

      {/* Right: Question Card + 3 Vertical Answer Buttons (self-start, aligned with Situasi I) */}
      <div className="space-y-2.5 self-start sm:mt-6 lg:mt-[42px]">
        <div className="rounded-lg border border-amber-400/40 bg-white p-3.5 shadow-[0_8px_18px_rgba(60,30,10,0.28)] sm:p-4">
          <div className="flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-wide text-amber-600">
            <MessageCircleQuestion className="h-4 w-4" />
            <span>Pertanyaan Dilema KIE · Ronde {round.round}</span>
          </div>
          <p className="mt-1 font-display text-sm font-extrabold leading-snug text-ink-900 sm:text-base">
            {round.situation2Question}
          </p>
        </div>

        <div className="space-y-2">
          {kieOptions.map((option) => (
            <button
              key={option.letter}
              type="button"
              onClick={() => handleOptionClick(option)}
              className="flex w-full items-start gap-3 rounded-lg border-2 border-cream-200 bg-white p-3 text-left shadow-[0_6px_14px_rgba(60,30,10,0.2)] transition-colors hover:border-bkkbn-600 hover:bg-bkkbn-50 sm:p-3.5"
            >
              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-bkkbn-800 font-display text-xs font-extrabold text-white sm:h-8 sm:w-8 sm:text-sm">
                {option.letter}
              </span>
              <p className="text-xs font-semibold leading-relaxed text-ink-900 sm:text-sm">
                {option.text}
              </p>
            </button>
          ))}
        </div>
      </div>

      {/* Confirmation & Privacy Modal */}
      <ConfirmModal
        open={Boolean(pendingConfirmOption)}
        title={`Kunci Jawaban ${activeTeam.name}?`}
        confirmLabel="Ya, Pilih Jawaban Ini"
        cancelLabel="Batal"
        onConfirm={handleConfirmOption}
        onCancel={() => {
          playSfx('sfx_click');
          setPendingConfirmOption(null);
        }}
      >
        <p className="leading-relaxed">
          Apakah <strong>{activeTeam.name}</strong> yakin memilih opsi{' '}
          <strong>{pendingConfirmOption?.letter}</strong>? Pilihan akan langsung dikunci agar tim
          berikutnya tidak melihat sorotan jawaban.
        </p>
      </ConfirmModal>
    </div>
  );

  return (
    <FolderBoardShell
      situasiLabel="SITUASI II"
      activeTab="situasi"
      boardDisabled={true}
      onSelectTab={() => {}}
      headerContent={headerContent}
      boardContent={boardContent}
    />
  );
}
