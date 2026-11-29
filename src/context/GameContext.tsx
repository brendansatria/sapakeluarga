import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { BUILTIN_MODES } from '../data/modes';
import type {
  FoodCard,
  KieOption,
  KieTier,
  ModeId,
  RoundScenario,
  TeamRoundResult,
  TeamState,
} from '../types/game';
import { useApp } from './AppContext';

export const BUDGET_BONUS_POINTS = 20;
export const MAX_ROUND_SCORE = 170; // 100 (5 cards) + 20 (budget bonus) + 50 (KIE)
export const MAX_TOTAL_SCORE = 680; // 4 rounds * 170

export interface CustomModeData {
  filename: string;
  title: string;
  rounds: RoundScenario[];
  totalCards: number;
}

export interface ShuffledRoundState {
  round: number;
  cards: FoodCard[]; // 12 shuffled cards mapped to positions A..L
  kieOptions: KieOption[]; // 3 shuffled options mapped to A..C
}

export interface TeamPendingSubmission {
  selectedCardIds: string[];
  totalSpent: number;
  cardScore: number;
  budgetBonus: number;
  submittedMenu: boolean;
  selectedKieTier: KieTier | null;
  selectedKieLetter: 'A' | 'B' | 'C' | null;
  kieScore: number;
  submittedKie: boolean;
}

export interface ActiveGameSession {
  modeId: ModeId;
  modeName: string; // Clean mode name without numeric prefix, e.g. "Ibu Hamil"
  cueCardRef: string;
  rounds: RoundScenario[];
  shuffledRounds: ShuffledRoundState[];
  teams: TeamState[];
  currentRoundIndex: number; // 0..3
  currentPhase: 1 | 2 | 3 | 4;
  pendingByTeam: Record<string, TeamPendingSubmission>;
  isFinished: boolean;
}

interface GameContextValue {
  teamCount: number;
  teamNames: string[];
  selectedModeId: ModeId;
  customModeData: CustomModeData | null;
  activeSession: ActiveGameSession | null;
  setTeamCount: (count: number) => void;
  setTeamName: (index: number, name: string) => void;
  setSelectedModeId: (id: ModeId) => void;
  setCustomModeData: (data: CustomModeData | null) => void;
  startGameSession: () => boolean;
  resetGameSession: () => void;
  goToPhase: (phase: 1 | 2 | 3 | 4) => void;
  submitTeamMenu: (teamId: string, selectedCardIds: string[]) => void;
  submitTeamKie: (teamId: string, option: KieOption) => void;
  finalizeCurrentRoundToPhase4: () => void;
  advanceToNextRoundOrFinish: () => 'next-round' | 'gameover';
}

const DEFAULT_TEAM_NAMES = ['Tim 1', 'Tim 2', 'Tim 3', 'Tim 4', 'Tim 5'];

function shuffleArray<T>(items: T[]): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

export function getCardPoints(status: FoodCard['status']): number {
  return status === 'Jebakan' ? -10 : 20;
}

function buildShuffledRounds(rounds: RoundScenario[]): ShuffledRoundState[] {
  const letters: ('A' | 'B' | 'C')[] = ['A', 'B', 'C'];
  return rounds.map((r) => {
    const rawOptions: { tier: KieTier; text: string; points: number }[] = [
      { tier: 'best', text: r.answerBest, points: 50 },
      { tier: 'partial', text: r.answerPartial, points: 20 },
      { tier: 'wrong', text: r.answerWrong, points: 0 },
    ];
    const shuffledOptions = shuffleArray(rawOptions).map((opt, idx) => ({
      ...opt,
      letter: letters[idx],
    }));
    return {
      round: r.round,
      cards: shuffleArray(r.cards),
      kieOptions: shuffledOptions,
    };
  });
}

function createEmptyPending(teams: TeamState[]): Record<string, TeamPendingSubmission> {
  const map: Record<string, TeamPendingSubmission> = {};
  for (const t of teams) {
    map[t.id] = {
      selectedCardIds: [],
      totalSpent: 0,
      cardScore: 0,
      budgetBonus: 0,
      submittedMenu: false,
      selectedKieTier: null,
      selectedKieLetter: null,
      kieScore: 0,
      submittedKie: false,
    };
  }
  return map;
}

const GameContext = createContext<GameContextValue | null>(null);

export function GameProvider({ children }: { children: ReactNode }) {
  const { preload } = useApp();
  const [teamCount, setTeamCountState] = useState<number>(2);
  const [teamNames, setTeamNames] = useState<string[]>(DEFAULT_TEAM_NAMES);
  const [selectedModeId, setSelectedModeId] = useState<ModeId>('ibu-hamil');
  const [customModeData, setCustomModeData] = useState<CustomModeData | null>(null);
  const [activeSession, setActiveSession] = useState<ActiveGameSession | null>(null);

  const setTeamCount = useCallback((count: number) => {
    const clamped = Math.max(1, Math.min(5, Math.floor(count)));
    setTeamCountState(clamped);
  }, []);

  const setTeamName = useCallback((index: number, name: string) => {
    setTeamNames((prev) => {
      const next = [...prev];
      next[index] = name;
      return next;
    });
  }, []);

  const startGameSession = useCallback((): boolean => {
    let rounds: RoundScenario[] | undefined;
    let modeName = '';
    let cueCardRef = '';

    if (selectedModeId === 'custom') {
      if (!customModeData) return false;
      rounds = customModeData.rounds;
      modeName = customModeData.filename.replace(/\.xlsx?$/i, '') || 'Kustom';
      cueCardRef = `Custom Excel (${customModeData.filename})`;
    } else {
      const meta = BUILTIN_MODES.find((m) => m.id === selectedModeId);
      if (!meta) return false;
      rounds = preload.loadedScenarios[selectedModeId];
      if (!rounds || rounds.length !== 4) return false;
      modeName = meta.name;
      cueCardRef = meta.cueCardRef;
    }

    const teams: TeamState[] = Array.from({ length: teamCount }, (_, i) => ({
      id: `team-${i + 1}`,
      name: teamNames[i]?.trim() || `Tim ${i + 1}`,
      totalScore: 0,
      roundScores: [],
    }));

    setActiveSession({
      modeId: selectedModeId,
      modeName,
      cueCardRef,
      rounds,
      shuffledRounds: buildShuffledRounds(rounds),
      teams,
      currentRoundIndex: 0,
      currentPhase: 1,
      pendingByTeam: createEmptyPending(teams),
      isFinished: false,
    });
    return true;
  }, [selectedModeId, customModeData, preload.loadedScenarios, teamCount, teamNames]);

  const resetGameSession = useCallback(() => {
    setActiveSession(null);
  }, []);

  const goToPhase = useCallback((phase: 1 | 2 | 3 | 4) => {
    setActiveSession((prev) => (prev ? { ...prev, currentPhase: phase } : prev));
  }, []);

  const submitTeamMenu = useCallback((teamId: string, selectedCardIds: string[]) => {
    setActiveSession((prev) => {
      if (!prev) return prev;
      const roundData = prev.rounds[prev.currentRoundIndex];
      const cardMap = new Map(roundData.cards.map((c) => [c.id, c]));

      let totalSpent = 0;
      let cardScore = 0;
      for (const id of selectedCardIds) {
        const card = cardMap.get(id);
        if (card) {
          totalSpent += card.price;
          cardScore += getCardPoints(card.status);
        }
      }
      const budgetBonus = totalSpent <= roundData.budget ? BUDGET_BONUS_POINTS : 0;

      const existing = prev.pendingByTeam[teamId];
      if (!existing) return prev;

      return {
        ...prev,
        pendingByTeam: {
          ...prev.pendingByTeam,
          [teamId]: {
            ...existing,
            selectedCardIds: [...selectedCardIds],
            totalSpent,
            cardScore,
            budgetBonus,
            submittedMenu: true,
          },
        },
      };
    });
  }, []);

  const submitTeamKie = useCallback((teamId: string, option: KieOption) => {
    setActiveSession((prev) => {
      if (!prev) return prev;
      const existing = prev.pendingByTeam[teamId];
      if (!existing) return prev;

      return {
        ...prev,
        pendingByTeam: {
          ...prev.pendingByTeam,
          [teamId]: {
            ...existing,
            selectedKieTier: option.tier,
            selectedKieLetter: option.letter,
            kieScore: option.points,
            submittedKie: true,
          },
        },
      };
    });
  }, []);

  const finalizeCurrentRoundToPhase4 = useCallback(() => {
    setActiveSession((prev) => {
      if (!prev) return prev;
      const roundNumber = prev.rounds[prev.currentRoundIndex].round;

      const updatedTeams = prev.teams.map((team) => {
        const alreadyRecorded = team.roundScores.some((r) => r.round === roundNumber);
        if (alreadyRecorded) return team;

        const pending = prev.pendingByTeam[team.id];
        const cardScore = pending?.cardScore ?? 0;
        const budgetBonus = pending?.budgetBonus ?? 0;
        const kieScore = pending?.kieScore ?? 0;
        const roundTotal = cardScore + budgetBonus + kieScore;

        const result: TeamRoundResult = {
          round: roundNumber,
          selectedCardIds: pending?.selectedCardIds ?? [],
          totalSpent: pending?.totalSpent ?? 0,
          cardScore,
          budgetBonus,
          selectedKieTier: pending?.selectedKieTier ?? null,
          selectedKieLetter: pending?.selectedKieLetter ?? null,
          kieScore,
          roundTotal,
        };

        return {
          ...team,
          totalScore: team.totalScore + roundTotal,
          roundScores: [...team.roundScores, result],
        };
      });

      return {
        ...prev,
        teams: updatedTeams,
        currentPhase: 4,
      };
    });
  }, []);

  const advanceToNextRoundOrFinish = useCallback((): 'next-round' | 'gameover' => {
    if (!activeSession) return 'gameover';
    const hasNextRound = activeSession.currentRoundIndex + 1 < activeSession.rounds.length;

    if (hasNextRound) {
      setActiveSession((prev) => {
        if (!prev || prev.currentRoundIndex + 1 >= prev.rounds.length) return prev;
        return {
          ...prev,
          currentRoundIndex: prev.currentRoundIndex + 1,
          currentPhase: 1,
          pendingByTeam: createEmptyPending(prev.teams),
        };
      });
      return 'next-round';
    }

    setActiveSession((prev) => (prev ? { ...prev, isFinished: true } : prev));
    return 'gameover';
  }, [activeSession]);

  const value = useMemo<GameContextValue>(
    () => ({
      teamCount,
      teamNames,
      selectedModeId,
      customModeData,
      activeSession,
      setTeamCount,
      setTeamName,
      setSelectedModeId,
      setCustomModeData,
      startGameSession,
      resetGameSession,
      goToPhase,
      submitTeamMenu,
      submitTeamKie,
      finalizeCurrentRoundToPhase4,
      advanceToNextRoundOrFinish,
    }),
    [
      teamCount,
      teamNames,
      selectedModeId,
      customModeData,
      activeSession,
      setTeamCount,
      setTeamName,
      setSelectedModeId,
      setCustomModeData,
      startGameSession,
      resetGameSession,
      goToPhase,
      submitTeamMenu,
      submitTeamKie,
      finalizeCurrentRoundToPhase4,
      advanceToNextRoundOrFinish,
    ]
  );

  return <GameContext.Provider value={value}>{children}</GameContext.Provider>;
}

export function useGame(): GameContextValue {
  const ctx = useContext(GameContext);
  if (!ctx) {
    throw new Error('useGame must be used within GameProvider');
  }
  return ctx;
}
