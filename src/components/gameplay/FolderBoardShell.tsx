import type { ReactNode } from 'react';
import { UI_ASSETS } from '../../assets/manifest';
import { useApp } from '../../context/AppContext';

export type BoardTabId = 'situasi' | 'board';

interface FolderBoardShellProps {
  situasiLabel: 'SITUASI I' | 'SITUASI II';
  activeTab: BoardTabId;
  situasiDisabled?: boolean;
  boardDisabled?: boolean;
  boardAlign?: 'center' | 'top';
  onSelectTab: (tab: BoardTabId) => void;
  headerContent: ReactNode;
  boardContent: ReactNode;
}

export function FolderBoardShell({
  situasiLabel,
  activeTab,
  situasiDisabled = false,
  boardDisabled = false,
  boardAlign = 'center',
  onSelectTab,
  headerContent,
  boardContent,
}: FolderBoardShellProps) {
  const { preload, playSfx } = useApp();
  const bgTable = UI_ASSETS.bg_table;
  const hasBgTable = Boolean(bgTable.src && preload.loadedUiAssets.bg_table);

  const isSituasiActive = activeTab === 'situasi';
  const frameBgClass = isSituasiActive ? 'bg-[#F97316]' : 'bg-[#FBBF24]';

  const handleTabClick = (tab: BoardTabId, disabled: boolean) => {
    if (disabled || tab === activeTab) return;
    playSfx('sfx_click');
    onSelectTab(tab);
  };

  return (
    <div className="mx-auto w-full max-w-6xl">
      {/* Narrower Header Section (w-[92%] mx-auto) with Solid Flush Right Folder Tabs */}
      <div className="mx-auto w-[92%]">
        <div className="flex items-end justify-end gap-0 pr-0">
          <button
            type="button"
            disabled={situasiDisabled}
            onClick={() => handleTabClick('situasi', situasiDisabled)}
            className={`rounded-t-xl font-display tracking-wide text-white transition-colors ${
              isSituasiActive
                ? 'bg-[#F97316] px-6 py-2 text-sm font-extrabold sm:text-base'
                : situasiDisabled
                  ? 'cursor-not-allowed bg-[#F97316]/45 px-5 py-1.5 text-xs font-bold text-white/65 sm:text-sm'
                  : 'bg-[#EA580C] px-5 py-1.5 text-xs font-bold hover:bg-[#F97316] sm:text-sm'
            }`}
          >
            {situasiLabel}
          </button>

          <button
            type="button"
            disabled={boardDisabled}
            onClick={() => handleTabClick('board', boardDisabled)}
            className={`rounded-t-xl font-display tracking-wide text-white transition-colors ${
              !isSituasiActive
                ? 'bg-[#FBBF24] px-6 py-2 text-sm font-extrabold [text-shadow:0_1px_2px_rgba(120,53,15,0.35)] sm:text-base'
                : boardDisabled
                  ? 'cursor-not-allowed bg-[#FBBF24]/45 px-5 py-1.5 text-xs font-bold text-white/65 sm:text-sm'
                  : 'bg-[#EAB308] px-5 py-1.5 text-xs font-bold hover:bg-[#FBBF24] [text-shadow:0_1px_2px_rgba(120,53,15,0.3)] sm:text-sm'
            }`}
          >
            BOARD
          </button>
        </div>

        {/* Colored Frame wraps Top, Left, Right; white box has clean bottom clearance for active arrow */}
        <div
          className={`rounded-tl-xl rounded-tr-none px-3.5 pt-3.5 pb-0 shadow-[0_8px_18px_rgba(6,24,48,0.55)] ${frameBgClass}`}
        >
          <div className="flex min-h-[78px] items-center rounded-t-lg rounded-b-none bg-white px-3 pt-2 pb-3.5 shadow-[0_0_15px_0px_rgba(0,0,0,0.38)] md:h-[88px] lg:h-[94px] sm:px-4">
            <div className="w-full">{headerContent}</div>
          </div>
        </div>
      </div>

      {/* Wider Independent Wooden Board Stage — Equal top/bottom/left/right margins across all phases */}
      <div
        style={
          hasBgTable && bgTable.src
            ? {
                backgroundImage: `url(${bgTable.src})`,
                backgroundSize: '100% 100%',
                backgroundRepeat: 'no-repeat',
                backgroundPosition: 'center',
              }
            : {
                background:
                  'linear-gradient(135deg, #f6e4d0 0%, #efd6bc 50%, #f5e2cd 100%)',
              }
        }
        className={`flex min-h-[420px] w-full justify-center rounded-xl shadow-[0_0_15px_0px_rgba(0,0,0,0.45)] md:h-[540px] lg:h-[586px] ${
          boardAlign === 'top'
            ? 'items-start px-4 pt-6 pb-4 lg:px-7 lg:pt-8 lg:pb-6'
            : 'items-center p-4 lg:p-7'
        }`}
      >
        <div className="w-full">{boardContent}</div>
      </div>
    </div>
  );
}
