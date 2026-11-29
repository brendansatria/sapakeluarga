import { Image as ImageIcon, MessageCircleQuestion, Utensils } from 'lucide-react';
import { SPRITE_SHEETS } from '../../assets/manifest';
import { useApp } from '../../context/AppContext';
import type { SpriteSheetId } from '../../types/game';

export interface SpriteTileProps {
  sheet: SpriteSheetId;
  /** 1-based tile index (left-to-right, top-to-bottom) */
  index: number;
  label?: string;
  sublabel?: string;
  className?: string;
}

export function getSpriteCoords(sheet: SpriteSheetId, index: number) {
  const cfg = SPRITE_SHEETS[sheet];
  const clamped = Math.max(1, Math.min(cfg.maxSlots, Math.floor(index)));
  const zeroBased = clamped - 1;
  const col = zeroBased % cfg.cols;
  const row = Math.floor(zeroBased / cfg.cols);

  const posX = cfg.cols > 1 ? (col / (cfg.cols - 1)) * 100 : 0;
  const posY = cfg.rows > 1 ? (row / (cfg.rows - 1)) * 100 : 0;

  return {
    clamped,
    col,
    row,
    cols: cfg.cols,
    rows: cfg.rows,
    posX,
    posY,
  };
}

export function SpriteTile({
  sheet,
  index,
  label,
  sublabel,
  className = '',
}: SpriteTileProps) {
  const { preload } = useApp();
  const cfg = SPRITE_SHEETS[sheet];
  const coords = getSpriteCoords(sheet, index);

  const isPortrait = cfg.aspectRatio === '9/16';
  const aspectClass = isPortrait ? 'aspect-[9/16]' : 'aspect-square';
  const hasRealImage = Boolean(cfg.src && preload.loadedSheets[sheet]);

  if (hasRealImage && cfg.src) {
    return (
      <div
        role="img"
        aria-label={label ? `${label} (#${coords.clamped})` : `${cfg.label} #${coords.clamped}`}
        className={`relative w-full overflow-hidden rounded-xl bg-cream-100 ${aspectClass} ${className}`}
        style={{
          backgroundImage: `url(${cfg.src})`,
          backgroundSize: `${coords.cols * 100}% ${coords.rows * 100}%`,
          backgroundPosition: `${coords.posX}% ${coords.posY}%`,
          backgroundRepeat: 'no-repeat',
        }}
      />
    );
  }

  // Fallback placeholder locked to exact 9:16 or 1:1 aspect ratio
  const themeMap: Record<
    SpriteSheetId,
    { bg: string; border: string; badge: string; iconColor: string }
  > = {
    situasi_1: {
      bg: 'from-teal-50 via-cream-100 to-amber-100/70',
      border: 'border-teal-600/25',
      badge: 'bg-teal-700 text-white',
      iconColor: 'text-teal-700/70',
    },
    situasi_2: {
      bg: 'from-amber-100/70 via-cream-100 to-coral-100/60',
      border: 'border-amber-600/30',
      badge: 'bg-amber-600 text-white',
      iconColor: 'text-amber-600/75',
    },
    kartu_pangan: {
      bg: 'from-sage-100/70 via-cream-50 to-teal-50',
      border: 'border-sage-600/25',
      badge: 'bg-sage-600 text-white',
      iconColor: 'text-sage-600/75',
    },
  };

  const palette = themeMap[sheet];

  return (
    <div
      role="img"
      aria-label={label ? `${label} (Aset #${coords.clamped})` : `${cfg.label} #${coords.clamped}`}
      className={`relative w-full overflow-hidden rounded-xl border-2 border-dashed bg-gradient-to-br p-2.5 flex flex-col justify-between select-none ${aspectClass} ${palette.bg} ${palette.border} ${className}`}
    >
      <div className="flex items-center justify-between gap-1">
        <span
          className={`inline-flex items-center rounded-md px-1.5 py-0.5 text-[11px] font-bold tracking-wide ${palette.badge}`}
        >
          #{coords.clamped}
        </span>
        <span className="rounded bg-white/80 px-1.5 py-0.5 text-[10px] font-semibold text-ink-500">
          {cfg.aspectRatio} · B{coords.row + 1}K{coords.col + 1}
        </span>
      </div>

      <div className="flex flex-col items-center justify-center text-center gap-1.5 px-1 my-auto">
        <div className={`rounded-full bg-white/80 p-2.5 shadow-xs ${palette.iconColor}`}>
          {sheet === 'situasi_1' && <ImageIcon className="w-6 h-6" />}
          {sheet === 'situasi_2' && <MessageCircleQuestion className="w-6 h-6" />}
          {sheet === 'kartu_pangan' && <Utensils className="w-5 h-5" />}
        </div>
        <p className="font-display text-xs sm:text-sm font-bold text-ink-900 leading-snug line-clamp-2">
          {label || cfg.label}
        </p>
        {sublabel && (
          <p className="text-[11px] font-medium text-ink-500 leading-tight line-clamp-2">
            {sublabel}
          </p>
        )}
      </div>

      <div className="text-center">
        <span className="inline-block truncate max-w-full rounded bg-white/70 px-1.5 py-0.5 text-[10px] font-medium text-ink-500">
          {cfg.filename}
        </span>
      </div>
    </div>
  );
}
