import type { TeamState } from '../types/game';

export interface TeamIdentity {
  index: number; // 0..4
  id: string;
  label: string;
  solidBgHex: string;
  textHex: string;
  subTextHex: string;
  avatarIndex: number; // 1-based index in sheet_kartu_pangan.webp
}

export const TEAM_IDENTITIES: TeamIdentity[] = [
  {
    index: 0,
    id: 'team-1',
    label: 'Tim 1',
    solidBgHex: '#FF0000',
    textHex: '#FFFFFF',
    subTextHex: 'rgba(255, 255, 255, 0.88)',
    avatarIndex: 6,
  },
  {
    index: 1,
    id: 'team-2',
    label: 'Tim 2',
    solidBgHex: '#FBBF24',
    textHex: '#663333',
    subTextHex: 'rgba(102, 51, 51, 0.85)',
    avatarIndex: 17,
  },
  {
    index: 2,
    id: 'team-3',
    label: 'Tim 3',
    solidBgHex: '#33CC33',
    textHex: '#FFFFFF',
    subTextHex: 'rgba(255, 255, 255, 0.9)',
    avatarIndex: 25,
  },
  {
    index: 3,
    id: 'team-4',
    label: 'Tim 4',
    solidBgHex: '#0077C8',
    textHex: '#FFFFFF',
    subTextHex: 'rgba(255, 255, 255, 0.88)',
    avatarIndex: 32,
  },
  {
    index: 4,
    id: 'team-5',
    label: 'Tim 5',
    solidBgHex: '#663333',
    textHex: '#FFFFFF',
    subTextHex: 'rgba(255, 255, 255, 0.88)',
    avatarIndex: 42,
  },
];

export function getTeamIdentity(teamIdOrIndex: string | number): TeamIdentity {
  if (typeof teamIdOrIndex === 'number') {
    return TEAM_IDENTITIES[Math.max(0, Math.min(4, teamIdOrIndex))];
  }
  const found = TEAM_IDENTITIES.find((t) => t.id === teamIdOrIndex);
  if (found) return found;
  const match = teamIdOrIndex.match(/\d+/);
  const idx = match ? Number(match[0]) - 1 : 0;
  return TEAM_IDENTITIES[Math.max(0, Math.min(4, idx))];
}

/**
 * Returns team array indices (0..teams.length-1) in turn order for a given round:
 * - Round 1: standard order (0, 1, 2, ...)
 * - Rounds 2-4: highest totalScore first, tie-broken by smaller team index.
 */
export function getTurnOrderTeamIndices(teams: TeamState[], roundNumber: number): number[] {
  const indices = teams.map((_, idx) => idx);
  if (roundNumber <= 1) {
    return indices;
  }
  return indices.sort((a, b) => {
    const scoreDiff = teams[b].totalScore - teams[a].totalScore;
    if (scoreDiff !== 0) return scoreDiff;
    return a - b;
  });
}
