import { Check } from 'lucide-react';
import { UI_ASSETS } from '../../assets/manifest';
import { useApp } from '../../context/AppContext';
import type { FoodCard } from '../../types/game';
import { formatRupiahCompact, getNeutralCategoryLabel } from '../../utils/format';
import { SpriteTile } from '../common/SpriteTile';

interface FoodCardItemProps {
  card: FoodCard;
  letter: string;
  isOpen: boolean;
  isSelected?: boolean;
  disabled?: boolean;
  onClick?: () => void;
}

export function FoodCardItem({
  card,
  letter,
  isOpen,
  isSelected = false,
  disabled = false,
  onClick,
}: FoodCardItemProps) {
  const { preload } = useApp();
  const cardBack = UI_ASSETS.card_back;
  const hasCardBackImage = Boolean(cardBack.src && preload.loadedUiAssets.card_back);
  const displayCategory = getNeutralCategoryLabel(card.category);

  // Back Face (Closed) — Portrait 2:3 with card_back.webp + dynamic A-L badge
  if (!isOpen) {
    return (
      <button
        type="button"
        disabled={disabled}
        onClick={onClick}
        aria-label={`Buka kartu posisi ${letter}`}
        className="group relative aspect-[2/3] w-full overflow-hidden rounded-2xl border-2 border-white/90 shadow-md transition-transform duration-150 hover:-translate-y-0.5 hover:shadow-lg active:scale-[0.98] disabled:cursor-default disabled:hover:translate-y-0"
      >
        {hasCardBackImage && cardBack.src ? (
          <img
            src={cardBack.src}
            alt={`Belakang kartu ${letter}`}
            draggable={false}
            className="h-full w-full object-cover"
          />
        ) : (
          /* Clean CSS gingham fallback if card_back.webp is absent */
          <div
            className="h-full w-full"
            style={{
              backgroundColor: '#fff5f3',
              backgroundImage:
                'linear-gradient(90deg, rgba(224,90,68,0.35) 50%, transparent 50%), linear-gradient(rgba(224,90,68,0.35) 50%, transparent 50%)',
              backgroundSize: '20px 20px',
            }}
          />
        )}

        {/* Dynamic Letter Badge (A–L) */}
        <div className="absolute inset-0 flex items-center justify-center bg-ink-900/10 transition-colors group-hover:bg-ink-900/5">
          <span className="flex h-11 w-11 items-center justify-center rounded-full border-2 border-white bg-teal-700/95 font-display text-xl font-extrabold text-white shadow-md sm:h-12 sm:w-12 sm:text-2xl">
            {letter}
          </span>
        </div>
      </button>
    );
  }

  // Front Face (Open) — Portrait 2:3: Top Category Badge, Middle 1:1 Illustration, Bottom Name & Price
  return (
    <button
      type="button"
      disabled={disabled}
      onClick={onClick}
      aria-pressed={isSelected}
      aria-label={`Kartu ${letter}: ${card.name}, ${formatRupiahCompact(card.price)}`}
      className={`relative flex aspect-[2/3] w-full flex-col justify-between overflow-hidden rounded-2xl border-2 bg-white p-1.5 text-left shadow-sm transition-all duration-150 sm:p-2 ${
        isSelected
          ? 'border-teal-600 ring-3 ring-teal-500/35 -translate-y-0.5 shadow-md'
          : 'border-cream-200 hover:border-teal-600/50 hover:shadow-md'
      } ${disabled ? 'cursor-default hover:border-cream-200 hover:shadow-sm' : 'cursor-pointer'}`}
    >
      {/* Top Row: Letter + Kategori Gizi Badge */}
      <div className="flex items-center justify-between gap-1">
        <span className="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-md bg-ink-900/90 font-display text-[10px] font-extrabold text-white">
          {letter}
        </span>
        <span className="truncate rounded-full bg-teal-50 px-1.5 py-0.5 text-[9px] font-extrabold text-teal-700 ring-1 ring-teal-600/20 sm:text-[10px]">
          {displayCategory}
        </span>
      </div>

      {/* Middle: 1:1 Food Illustration from sheet_kartu_pangan.webp */}
      <div className="mx-auto my-1 w-[82%] shrink-0">
        <SpriteTile
          sheet="kartu_pangan"
          index={card.imageIndex}
          label={card.name}
          className="rounded-lg bg-white"
        />
      </div>

      {/* Bottom: Nama Bahan + Harga (Rp) */}
      <div className="space-y-0.5 border-t border-cream-100 pt-1 text-center">
        <p className="line-clamp-2 font-display text-[10px] font-extrabold leading-tight text-ink-900 sm:text-[11px]">
          {card.name}
        </p>
        <p className="font-display text-[10px] font-extrabold tabular-nums text-amber-600 sm:text-xs">
          {formatRupiahCompact(card.price)}
        </p>
      </div>

      {/* Selected Check Badge */}
      {isSelected && (
        <span className="absolute right-1.5 top-7 flex h-5 w-5 items-center justify-center rounded-full bg-teal-600 text-white shadow-xs">
          <Check className="h-3.5 w-3.5 stroke-[3]" />
        </span>
      )}
    </button>
  );
}
