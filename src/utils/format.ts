export const CARD_LETTERS = [
  'A',
  'B',
  'C',
  'D',
  'E',
  'F',
  'G',
  'H',
  'I',
  'J',
  'K',
  'L',
] as const;

export function formatRupiah(amount: number): string {
  if (amount <= 0) return 'Gratis (Rp 0)';
  return `Rp ${amount.toLocaleString('id-ID')}`;
}

export function formatRupiahCompact(amount: number): string {
  if (amount <= 0) return 'Gratis';
  return `Rp ${amount.toLocaleString('id-ID')}`;
}

/**
 * Prevents spoiling trap cards during Phase 1 & Phase 2 when Excel's Kategori Gizi
 * column contains the word "Jebakan".
 */
export function getNeutralCategoryLabel(rawCategory: string): string {
  const lower = rawCategory.toLowerCase();
  if (lower.includes('jebakan')) {
    return 'Camilan / Pelengkap';
  }
  return rawCategory;
}
