import bgTableUrl from './sprites/bg_table.webp';
import cardBackUrl from './sprites/card_back.webp';
import coverUrl from './sprites/cover.webp';
import logoSapaKeluargaUrl from './sprites/logo_1.webp';
import sheetKartuPanganUrl from './sprites/sheet_kartu_pangan.webp';
import sheetSituasi1Url from './sprites/sheet_situasi_1.webp';
import sheetSituasi2Url from './sprites/sheet_situasi_2.webp';
import type { SpriteSheetConfig, SpriteSheetId, UiAssetConfig, UiAssetId } from '../types/game';

/**
 * ES-import asset manifest.
 * All visual assets use ES imports so Vite bundles them cleanly with `base: './'`.
 * Set any `src` to `null` to test graceful CSS/SVG fallback placeholders.
 */
export const SPRITE_SHEETS: Record<SpriteSheetId, SpriteSheetConfig> = {
  situasi_1: {
    id: 'situasi_1',
    label: 'Ilustrasi Situasi I',
    filename: 'sheet_situasi_1.webp',
    cols: 6,
    rows: 4,
    maxSlots: 24,
    aspectRatio: '9/16',
    src: sheetSituasi1Url,
  },
  situasi_2: {
    id: 'situasi_2',
    label: 'Ilustrasi Situasi II (Dilema KIE)',
    filename: 'sheet_situasi_2.webp',
    cols: 6,
    rows: 4,
    maxSlots: 24,
    aspectRatio: '9/16',
    src: sheetSituasi2Url,
  },
  kartu_pangan: {
    id: 'kartu_pangan',
    label: 'Kartu Bahan Pangan & Pelengkap',
    filename: 'sheet_kartu_pangan.webp',
    cols: 8,
    rows: 8,
    maxSlots: 64,
    aspectRatio: '1/1',
    src: sheetKartuPanganUrl,
  },
};

export const UI_ASSETS: Record<UiAssetId, UiAssetConfig> = {
  card_back: {
    id: 'card_back',
    label: 'Tampilan Belakang Kartu (2:3)',
    filename: 'card_back.webp',
    src: cardBackUrl,
  },
  bg_table: {
    id: 'bg_table',
    label: 'Tekstur Meja Papan Kartu',
    filename: 'bg_table.webp',
    src: bgTableUrl,
  },
  logo_sapa_keluarga: {
    id: 'logo_sapa_keluarga',
    label: 'Logo SAPA KELUARGA',
    filename: 'logo_1.webp',
    src: logoSapaKeluargaUrl,
  },
  cover: {
    id: 'cover',
    label: 'Ilustrasi Cover SAPA KELUARGA',
    filename: 'cover.webp',
    src: coverUrl,
  },
};

export interface AudioAssetEntry {
  id: 'bgm_main' | 'sfx_click' | 'sfx_card' | 'sfx_success' | 'sfx_warning';
  label: string;
  kind: 'bgm' | 'sfx';
  src: string | null;
}

export const AUDIO_MANIFEST: AudioAssetEntry[] = [
  { id: 'bgm_main', label: 'Musik Latar (BGM)', kind: 'bgm', src: null },
  { id: 'sfx_click', label: 'Efek Klik UI', kind: 'sfx', src: null },
  { id: 'sfx_card', label: 'Efek Kartu Pangan', kind: 'sfx', src: null },
  { id: 'sfx_success', label: 'Efek Skor Tepat', kind: 'sfx', src: null },
  { id: 'sfx_warning', label: 'Efek Peringatan', kind: 'sfx', src: null },
];
