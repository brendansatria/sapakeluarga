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
  /** 1-based selection order (#1..#5) shown when selected */
  selectionOrder?: number | null;
  /** Optional diagonal wave delay (ms) when flipping from open to closed */
  flipDelayMs?: number | null;
  disabled?: boolean;
  onClick?: () => void;
}

export function FoodCardItem({
  card,
  letter,
  isOpen,
  isSelected = false,
  selectionOrder = null,
  flipDelayMs = null,
  disabled = false,
  onClick,
}: FoodCardItemProps) {
  const { preload } = useApp();
  const cardBack = UI_ASSETS.card_back;
  const hasCardBackImage = Boolean(cardBack.src && preload.loadedUiAssets.card_back);
  const displayCategory = getNeutralCategoryLabel(card.category);

  const shouldAnimateClose = !isOpen && flipDelayMs !== null;

  return (
    <button
      type="button"
      disabled={disabled}
      onClick={onClick}
      aria-pressed={isSelected}
      aria-label={
        isOpen
          ? `Kartu ${letter}: ${card.name}, ${formatRupiahCompact(card.price)}`
          : isSelected
            ? `Kartu posisi ${letter} dipilih (#${selectionOrder ?? ''})`
            : `Pilih kartu posisi ${letter}`
      }
      className={`group relative aspect-[2/3] w-full [perspective:1000px] disabled:cursor-default ${
        disabled ? '' : 'cursor-pointer'
      }`}
    >
      {/* 3D Flipper Container */}
      <div
        style={
          isOpen
            ? { transform: 'rotateY(0deg)' }
            : shouldAnimateClose
              ? { animationDelay: `${flipDelayMs}ms` }
              : { transform: 'rotateY(180deg)' }
        }
        className={`relative h-full w-full rounded-xl transition-transform duration-150 [transform-style:preserve-3d] ${
          shouldAnimateClose ? 'card-flipper-closed' : ''
        } ${
          isSelected
            ? '-translate-y-0.5'
            : disabled
              ? ''
              : 'group-hover:-translate-y-0.5 group-active:scale-[0.98]'
        }`}
      >
        {/* FRONT FACE (Food Card, rotateY(0deg)) */}
        <div
          className={`absolute inset-0 flex flex-col justify-between overflow-hidden rounded-xl bg-white p-1.5 text-left [backface-visibility:hidden] [transform:rotateY(0deg)] sm:p-2 ${
            isSelected
              ? 'border-[3px] border-[#0F3D6E] shadow-lg'
              : 'border-2 border-cream-200 shadow-sm group-hover:border-bkkbn-600/60 group-hover:shadow-md'
          }`}
        >
          {/* Top Row: Letter + Kategori Gizi Badge */}
          <div className="flex items-center justify-between gap-1">
            <span className="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-md bg-ink-900/90 font-display text-[10px] font-extrabold text-white">
              {letter}
            </span>
            <span className="truncate rounded-full bg-bkkbn-50 px-1.5 py-0.5 text-[9px] font-extrabold text-bkkbn-800 ring-1 ring-bkkbn-600/20 sm:text-[10px]">
              {displayCategory}
            </span>
          </div>

          {/* Middle: 1:1 Food Illustration (~88% width) */}
          <div className="mx-auto w-[88%] shrink-0">
            <SpriteTile
              sheet="kartu_pangan"
              index={card.imageIndex}
              label={card.name}
              className="rounded-lg bg-white"
            />
          </div>

          {/* Bottom: Nama Bahan + Harga (Rp) */}
          <div className="space-y-0 pt-0.5 text-center">
            <p className="line-clamp-2 font-display text-[10px] font-extrabold leading-tight text-ink-900 sm:text-[11px]">
              {card.name}
            </p>
            <p className="font-display text-[10px] font-extrabold tabular-nums text-amber-600 sm:text-[11px]">
              {formatRupiahCompact(card.price)}
            </p>
          </div>

          {/* Selection Order Badge (#1..#5) BELOW the Category Badge */}
          {isSelected && selectionOrder !== null && (
            <span className="absolute right-1.5 top-7 flex h-6 w-6 items-center justify-center rounded-full bg-[#0F3D6E] font-display text-[10px] font-black text-white shadow-md ring-2 ring-white">
              #{selectionOrder}
            </span>
          )}
        </div>

        {/* BACK FACE (Red Gingham + Letter A–L, rotateY(180deg)) */}
        <div
          className={`absolute inset-0 overflow-hidden rounded-xl [backface-visibility:hidden] [transform:rotateY(180deg)] ${
            isSelected
              ? 'border-[3px] border-[#0F3D6E] shadow-lg'
              : 'border-2 border-white/90 shadow-md group-hover:shadow-lg'
          }`}
        >
          {hasCardBackImage && cardBack.src ? (
            <img
              src={cardBack.src}
              alt={`Belakang kartu ${letter}`}
              draggable={false}
              className="h-full w-full object-cover"
            />
          ) : (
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
            <span className="flex h-10 w-10 items-center justify-center rounded-full border-2 border-white bg-teal-700/95 font-display text-lg font-extrabold text-white shadow-md sm:h-11 sm:w-11 sm:text-xl">
              {letter}
            </span>
          </div>

          {/* Selection Order Badge (#1..#5) on Closed Card */}
          {isSelected && selectionOrder !== null && (
            <span className="absolute right-1.5 top-1.5 flex h-6 w-6 items-center justify-center rounded-full bg-[#0F3D6E] font-display text-[10px] font-black text-white shadow-md ring-2 ring-white">
              #{selectionOrder}
            </span>
          )}
        </div>
      </div>
    </button>
  );
}
