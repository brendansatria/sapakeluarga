import { CheckCircle2 } from 'lucide-react';
import { getTeamIdentity } from '../../data/teams';
import type { TeamState } from '../../types/game';
import { SpriteTile } from '../common/SpriteTile';

interface HorizontalPlayerDockProps {
  teams: TeamState[];
  activeTeamId?: string | null;
  doneTeamIds?: string[];
  onSelectTeam?: (teamIndex: number) => void;
}

export function HorizontalPlayerDock({
  teams,
  activeTeamId = null,
  doneTeamIds = [],
  onSelectTeam,
}: HorizontalPlayerDockProps) {
  return (
    <div className="flex flex-wrap items-center gap-1.5 sm:flex-nowrap lg:gap-2">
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
              className={`flex h-[56px] min-w-[96px] items-center gap-2 rounded-xl border-0 px-2.5 py-1.5 text-left shadow-xs transition-opacity lg:min-w-[114px] ${
                isActive ? 'shadow-md ring-2 ring-[#16A34A]' : 'opacity-95'
              } ${onSelectTeam ? 'cursor-pointer hover:opacity-100' : ''}`}
            >
              <div className="h-9 w-9 shrink-0 rounded-lg border-0 bg-white p-0.5 shadow-2xs">
                <SpriteTile
                  sheet="kartu_pangan"
                  index={identity.avatarIndex}
                  label={team.name}
                  className="rounded-md bg-white"
                />
              </div>

              <div className="min-w-0 flex-1 leading-none">
                <div className="flex items-center justify-between gap-1">
                  <span className="max-w-[60px] truncate font-display text-xs font-extrabold lg:max-w-[74px]">
                    {team.name}
                  </span>
                  {isDone && (
                    <span className="flex h-3.5 w-3.5 shrink-0 items-center justify-center rounded-full bg-white text-[#16A34A]">
                      <CheckCircle2 className="h-3 w-3" />
                    </span>
                  )}
                </div>

                {/* Translucent White Score Capsule */}
                <span className="mt-1 inline-block w-full rounded-md bg-white/85 px-1.5 py-0.5 text-center font-display text-sm font-extrabold leading-none tabular-nums text-[#0F3D6E] lg:text-base">
                  {team.totalScore}
                </span>
              </div>
            </Tag>

            {/* Prominent Green Active Turn Arrow Underneath with Clean Clearance */}
            {isActive && (
              <div
                aria-hidden="true"
                className="absolute -bottom-2.5 h-0 w-0 border-x-[7px] border-b-[8px] border-x-transparent border-b-[#16A34A]"
              />
            )}
          </div>
        );
      })}
    </div>
  );
}
