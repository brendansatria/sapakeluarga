export type SpriteSheetId = 'situasi_1' | 'situasi_2' | 'kartu_pangan';
export type UiAssetId = 'card_back' | 'bg_table' | 'logo_sapa_keluarga' | 'cover';

export interface SpriteSheetConfig {
  id: SpriteSheetId;
  label: string;
  filename: string;
  cols: number;
  rows: number;
  maxSlots: number;
  aspectRatio: '9/16' | '1/1';
  src: string | null;
}

export interface UiAssetConfig {
  id: UiAssetId;
  label: string;
  filename: string;
  src: string | null;
}

export type FoodCardStatus = 'Kunci Utama' | 'Alternatif Sah' | 'Jebakan';

export interface FoodCard {
  id: string;
  round: number;
  imageIndex: number; // 1..64 (1-based)
  name: string;
  category: string;
  price: number;
  status: FoodCardStatus;
}

export type KieTier = 'best' | 'partial' | 'wrong';

export interface KieOption {
  letter: 'A' | 'B' | 'C';
  tier: KieTier;
  text: string;
  points: number;
}

export interface RoundScenario {
  round: number; // 1..4
  title: string;
  situation1ImageIndex: number; // 1..24 (1-based)
  situation1Narrative: string; // max ~47 words
  budget: number; // Pagu (Rp)
  situation2ImageIndex: number; // 1..24 (1-based)
  situation2Question: string; // max ~31 words
  answerBest: string; // +50 pts, max ~35 words
  answerPartial: string; // +20 pts, max ~35 words
  answerWrong: string; // 0 pts, max ~35 words
  cueCardKeyMessage: string;
  perceivedBenefit: string;
  cards: FoodCard[]; // 12 cards for this round
}

export type ModeId =
  | 'ibu-hamil'
  | 'ibu-menyusui'
  | 'balita'
  | 'remaja'
  | 'pus'
  | 'lansia'
  | 'custom';

export type BuiltinModeId = Exclude<ModeId, 'custom'>;

export interface TeamRoundResult {
  round: number;
  selectedCardIds: string[];
  totalSpent: number;
  cardScore: number;
  budgetBonus: number; // +20 if totalSpent <= budget, else 0
  selectedKieTier: KieTier | null;
  selectedKieLetter: 'A' | 'B' | 'C' | null;
  kieScore: number;
  roundTotal: number;
}

export interface TeamState {
  id: string;
  name: string;
  totalScore: number;
  roundScores: TeamRoundResult[];
}

export interface PreloadProgress {
  status: 'idle' | 'loading' | 'ready';
  loadedCount: number;
  totalCount: number;
  percent: number;
  currentLabel: string;
  loadedSheets: Record<SpriteSheetId, boolean>;
  loadedUiAssets: Record<UiAssetId, boolean>;
  loadedScenarios: Partial<Record<BuiltinModeId, RoundScenario[]>>;
  scenarioErrors: Partial<Record<BuiltinModeId, string>>;
}
