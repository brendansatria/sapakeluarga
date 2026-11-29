import { CheckCircle2 } from 'lucide-react';
import type { ReactNode } from 'react';
import { getTeamIdentity } from '../../data/teams';
import type { TeamState } from '../../types/game';
import { SpriteTile } from '../common/SpriteTile';

interface HeaderDockGridProps {
  teams: TeamState[];
  activeTeamId?: string | null;
  doneTeamIds?: string[];
  onSelectTeam?: (teamIndex: number) => void;
  instructionSlot: ReactNode;
  actionSlot?: ReactNode;
}

const DOCK_SPAN_CLASS: Record<number, string> = {
  1: 'md:col-start-3 md:col-span-1',
  2: 'md:col-start-2 md:col-span-2',
  3: 'md:col-start-1 md:col-span-3',
  4: 'md:col-start-1 md:col-span-4',
  5: 'md:col-start-1 md:col-span-5',
};

const DOCK_INNER_GRID_CLASS: Record<number, string> = {
  1: 'grid-cols-1',
  2: 'grid-cols-2',
  3: 'grid-cols-3',
  4: 'grid-cols-2 sm:grid-cols-4',
  5: 'grid-cols-3 sm:grid-cols-5',
};

const INSTRUCTION_SPAN_CLASS: Record<number, string> = {
  1: 'md:col-start-4 md:col-span-3',
  2: 'md:col-start-4 md:col-span-3',
  3: 'md:col-start-4 md:col-span-3',
  4: 'md:col-start-5 md:col-span-2',
  5: 'md:col-start-6 md:col-span-1',
};

export function HeaderDockGrid({
  teams,
  activeTeamId = null,
  doneTeamIds = [],
  onSelectTeam,
  instructionSlot,
  actionSlot,
}: HeaderDockGridProps) {
  const count = Math.max(1, Math.min(5, teams.length));
  const dockSpan = DOCK_SPAN_CLASS[count];
  const innerGrid = DOCK_INNER_GRID_CLASS[count];
  const instructionSpan = INSTRUCTION_SPAN_CLASS[count];

  return (
    <div className="flex flex-col gap-2 md:grid md:grid-cols-7 md:items-center md:gap-2">
      {/* Teams Dock (1 column per team, constant width) */}
      <div className={`${dockSpan} grid gap-1.5 ${innerGrid}`}>
        {teams.map((team, idx) => {
          const identity = getTeamIdentity(team.id);
          const isActive = activeTeamId === team.id;
          const isDone = doneTeamIds.includes(team.id);
          const Tag = onSelectTeam ? 'button' : 'div';

          return (
            <div key={team.id} className="relative flex flex-col items-center">
              <Tag
                {...(onSelectTeam ? { type: 'button' as const, onClick: () => onSelectTeam(idx) } : {})}
                style={{
                  backgroundColor: identity.solidBgHex,
                  color: identity.textHex,
                }}
                className={`flex h-[54px] w-full items-center gap-1.5 rounded-xl border-0 px-2 py-1 text-left shadow-xs transition-opacity ${
                  isActive ? 'shadow-md ring-2 ring-[#16A34A]' : 'opacity-95'
                } ${onSelectTeam ? 'cursor-pointer hover:opacity-100' : ''}`}
              >
                <div className="h-8 w-8 shrink-0 rounded-lg border-0 bg-white p-0.5 shadow-2xs">
                  <SpriteTile
                    sheet="kartu_pangan"
                    index={identity.avatarIndex}
                    label={team.name}
                    className="rounded-md bg-white"
                  />
                </div>

                <div className="min-w-0 flex-1 leading-none">
                  <div className="flex items-center justify-between gap-0.5">
                    <span className="truncate font-display text-[11px] font-extrabold">
                      {team.name}
                    </span>
                    {isDone && (
                      <span className="flex h-3.5 w-3.5 shrink-0 items-center justify-center rounded-full bg-white text-[#16A34A]">
                        <CheckCircle2 className="h-3 w-3" />
                      </span>
                    )}
                  </div>

                  <span className="mt-1 inline-block w-full rounded-md bg-white/85 px-1 py-0.5 text-center font-display text-xs font-extrabold leading-none tabular-nums text-[#0F3D6E] lg:text-sm">
                    {team.totalScore}
                  </span>
                </div>
              </Tag>

              {isActive && (
                <div
                  aria-hidden="true"
                  className="absolute -bottom-2.5 h-0 w-0 border-x-[6px] border-b-[7px] border-x-transparent border-b-[#16A34A]"
                />
              )}
            </div>
          );
        })}
      </div>

      {/* Instruction / Status Slot */}
      <div className={`${instructionSpan} flex min-w-0 items-center justify-start md:pl-1`}>
        {instructionSlot}
      </div>

      {/* Action Button Slot (Locked to Column 7, Right-Aligned) */}
      <div className="flex items-center justify-end md:col-start-7 md:col-span-1">
        {actionSlot}
      </div>
    </div>
  );
}
