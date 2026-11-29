import type { ModeId } from '../types/game';

export interface ModeMetadata {
  id: Exclude<ModeId, 'custom'>;
  number: number;
  name: string;
  cueCardRef: string;
  shortDescription: string;
  scenarioPath: string;
  accentColor: string;
}

export const BUILTIN_MODES: ModeMetadata[] = [
  {
    id: 'ibu-hamil',
    number: 1,
    name: 'Ibu Hamil',
    cueCardRef: 'Cue Card 2.1',
    shortDescription: 'Tambah 1 porsi makan, protein hewani harian, TTD, dan kendali GGL.',
    scenarioPath: './scenarios/mode1_ibu_hamil.xlsx',
    accentColor: 'teal',
  },
  {
    id: 'ibu-menyusui',
    number: 2,
    name: 'Ibu Menyusui',
    cueCardRef: 'Cue Card 2.2',
    shortDescription: 'Hidrasi optimal, lauk tinggi protein, kelola stres, dan dukungan Ayah ASI.',
    scenarioPath: './scenarios/mode2_ibu_menyusui.xlsx',
    accentColor: 'emerald',
  },
  {
    id: 'balita',
    number: 3,
    name: 'Balita',
    cueCardRef: 'Cue Card 2.3',
    shortDescription: 'ASI eksklusif 0–6 bln, MP-ASI protein hewani, naik tekstur, dan piring warna-warni.',
    scenarioPath: './scenarios/mode3_balita.xlsx',
    accentColor: 'amber',
  },
  {
    id: 'remaja',
    number: 4,
    name: 'Remaja',
    cueCardRef: 'Cue Card 2.4',
    shortDescription: 'Sarapan teratur, TTD mingguan, bekal Isi Piringku, dan tunda kehamilan dini.',
    scenarioPath: './scenarios/mode4_remaja.xlsx',
    accentColor: 'sky',
  },
  {
    id: 'pus',
    number: 5,
    name: 'Pasangan Usia Subur (PUS)',
    cueCardRef: 'Cue Card 2.5',
    shortDescription: 'Gizi prakonsepsi, cek kesehatan (IMT/LiLA/Hb), bebas rokok, dan KB cegah 4T.',
    scenarioPath: './scenarios/mode5_pus.xlsx',
    accentColor: 'rose',
  },
  {
    id: 'lansia',
    number: 6,
    name: 'Lansia',
    cueCardRef: 'Cue Card 2.6',
    shortDescription: 'Tekstur lunak bergizi, tinggi protein & kalsium, serat & air putih, serta batasi GGL.',
    scenarioPath: './scenarios/mode6_lansia.xlsx',
    accentColor: 'violet',
  },
];
