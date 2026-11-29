import { ArrowRight, CheckCircle2, MessageCircleQuestion } from 'lucide-react';
import { useState } from 'react';
import { useApp } from '../../context/AppContext';
import type { TeamPendingSubmission } from '../../context/GameContext';
import type { KieOption, RoundScenario, TeamState } from '../../types/game';
import { SpriteTile } from '../common/SpriteTile';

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

  const firstUnsubmittedIdx = teams.findIndex((t) => !pendingByTeam[t.id]?.submittedKie);
  const [activeTeamIndex, setActiveTeamIndex] = useState<number>(
    firstUnsubmittedIdx === -1 ? 0 : firstUnsubmittedIdx
  );

  const activeTeam = teams[activeTeamIndex] ?? teams[0];
  const activePending = pendingByTeam[activeTeam.id];
  const allTeamsAnswered = teams.every((t) => pendingByTeam[t.id]?.submittedKie);

  const handleSelectOption = (option: KieOption) => {
    playSfx('sfx_card');
    onSubmitTeamKie(activeTeam.id, option);

    const nextUnsubmitted = teams.findIndex(
      (t, idx) => idx !== activeTeamIndex && !pendingByTeam[t.id]?.submittedKie
    );
    if (nextUnsubmitted !== -1) {
      setActiveTeamIndex(nextUnsubmitted);
    }
  };

  return (
    <div className="space-y-4">
      {/* Situasi II Question Card */}
      <div className="rounded-3xl border border-cream-200 bg-white p-4 shadow-xs sm:p-5">
        <div className="flex flex-col items-center gap-4 sm:flex-row sm:items-start">
          {/* Portrait 9:16 Situasi II Illustration */}
          <div className="w-36 shrink-0 sm:w-44">
            <SpriteTile
              sheet="situasi_2"
              index={round.situation2ImageIndex}
              label={`Situasi II — Ronde ${round.round}`}
              sublabel="Dilema KIE"
              className="shadow-sm ring-1 ring-cream-200"
            />
          </div>

          <div className="flex-1 space-y-3 text-center sm:text-left">
            <div className="flex flex-wrap items-center justify-center gap-2 sm:justify-start">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-100 px-3 py-1 text-xs font-extrabold text-amber-600">
                <MessageCircleQuestion className="h-3.5 w-3.5" />
                <span>Fase 3 · Situasi II (Dilema KIE)</span>
              </span>
              <span className="rounded-full bg-cream-100 px-3 py-1 text-xs font-bold text-ink-700">
                Maks. +50 Poin
              </span>
            </div>

            <h2 className="font-display text-lg font-extrabold text-ink-900 sm:text-xl">
              Ronde {round.round}: {round.title}
            </h2>

            <div className="rounded-2xl border border-amber-500/25 bg-amber-100/35 p-4 text-left">
              <p className="font-display text-sm font-bold leading-relaxed text-ink-900 sm:text-base">
                {round.situation2Question}
              </p>
            </div>

            {/* Team Turn Selector */}
            <div className="flex flex-wrap items-center justify-center gap-1.5 pt-1 sm:justify-start">
              <span className="mr-1 text-xs font-bold text-ink-500">Pilih jawaban untuk:</span>
              {teams.map((team, idx) => {
                const answered = Boolean(pendingByTeam[team.id]?.submittedKie);
                const chosenLetter = pendingByTeam[team.id]?.selectedKieLetter;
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
                        : answered
                          ? 'bg-sage-100 text-sage-600 hover:bg-sage-100/80'
                          : 'border border-cream-200 bg-cream-50 text-ink-700 hover:bg-cream-100'
                    }`}
                  >
                    {answered && <CheckCircle2 className="h-3.5 w-3.5" />}
                    <span>
                      {team.name}
                      {chosenLetter ? ` (${chosenLetter})` : ''}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* 3 Symmetrical KIE Answer Buttons (Equal Height, up to 35 words without clipping) */}
      <div className="grid auto-rows-fr grid-cols-1 gap-3 md:grid-cols-3">
        {kieOptions.map((option) => {
          const isSelectedByActive = activePending?.selectedKieLetter === option.letter;
          return (
            <button
              key={option.letter}
              type="button"
              onClick={() => handleSelectOption(option)}
              className={`flex flex-col justify-start gap-2.5 rounded-2xl border-2 p-4 text-left transition-all sm:p-5 ${
                isSelectedByActive
                  ? 'border-teal-700 bg-teal-50/80 shadow-sm ring-2 ring-teal-500/30'
                  : 'border-cream-200 bg-white hover:border-teal-600/50 hover:bg-cream-50/60 hover:shadow-xs'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span
                  className={`flex h-8 w-8 items-center justify-center rounded-xl font-display text-sm font-extrabold ${
                    isSelectedByActive
                      ? 'bg-teal-700 text-white'
                      : 'bg-cream-100 text-ink-900'
                  }`}
                >
                  {option.letter}
                </span>
                {isSelectedByActive && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-teal-700 px-2.5 py-0.5 text-[11px] font-bold text-white">
                    <CheckCircle2 className="h-3 w-3" />
                    Pilihan {activeTeam.name}
                  </span>
                )}
              </div>

              <p className="text-sm font-semibold leading-relaxed text-ink-900">
                {option.text}
              </p>
            </button>
          );
        })}
      </div>

      {/* Reveal Scores & Debriefing Button */}
      {allTeamsAnswered && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-sage-600/30 bg-sage-100 px-4 py-3.5">
          <div className="flex items-center gap-2 text-xs font-extrabold text-sage-600 sm:text-sm">
            <CheckCircle2 className="h-5 w-5 shrink-0" />
            <span>Seluruh tim ({teams.length}/{teams.length}) sudah menjawab Dilema KIE!</span>
          </div>
          <button
            type="button"
            onClick={() => {
              playSfx('sfx_success');
              onFinishPhase3();
            }}
            className="inline-flex items-center gap-2 rounded-xl bg-[#FBBF24] px-5 py-2.5 font-display text-xs font-extrabold text-[#0F3D6E] shadow-[0_4px_0_#D97706] transition-all hover:bg-[#F59E0B] active:translate-y-0.5 sm:text-sm"
          >
            <span>Lihat Skor Ronde &amp; Debriefing</span>
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      )}
    </div>
  );
}
