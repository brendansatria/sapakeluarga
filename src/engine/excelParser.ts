import * as XLSX from 'xlsx';
import type { FoodCard, FoodCardStatus, RoundScenario } from '../types/game';

export interface ParsedScenarioResult {
  title: string;
  rounds: RoundScenario[];
  totalCards: number;
  warnings: string[];
}

function cleanText(value: unknown): string {
  if (value === null || value === undefined) return '';
  return String(value).replace(/\r\n/g, '\n').trim();
}

function parseNumber(value: unknown, fallback = 0): number {
  if (typeof value === 'number' && Number.isFinite(value)) {
    return value;
  }
  const str = cleanText(value);
  if (!str) return fallback;
  // Strip currency formatting such as "Rp 25.000" or "25,000"
  const digits = str.replace(/[^\d-]/g, '');
  if (!digits) return fallback;
  const parsed = Number(digits);
  return Number.isFinite(parsed) ? parsed : fallback;
}

function isRowEmpty(row: unknown[]): boolean {
  if (!Array.isArray(row) || row.length === 0) return true;
  return row.every((cell) => cleanText(cell) === '');
}

function findHeaderRowIndex(rows: unknown[][]): number {
  for (let i = 0; i < rows.length; i++) {
    const firstCell = cleanText(rows[i]?.[0]).toLowerCase();
    if (firstCell === 'ronde') {
      return i;
    }
  }
  return -1;
}

function normalizeStatus(raw: string): FoodCardStatus | null {
  const lower = raw.toLowerCase().trim();
  if (lower === 'kunci utama' || lower.includes('kunci')) return 'Kunci Utama';
  if (lower === 'alternatif sah' || lower.includes('alternatif')) return 'Alternatif Sah';
  if (lower === 'jebakan' || lower.includes('trap')) return 'Jebakan';
  return null;
}

function getSheetByNameInsensitive(wb: XLSX.WorkBook, target: string): XLSX.WorkSheet | null {
  const lowerTarget = target.toLowerCase();
  const matchedName = wb.SheetNames.find((name) => name.trim().toLowerCase() === lowerTarget);
  return matchedName ? wb.Sheets[matchedName] : null;
}

export function parseScenarioWorkbook(
  buffer: ArrayBuffer,
  sourceLabel = 'File Excel'
): ParsedScenarioResult {
  let wb: XLSX.WorkBook;
  try {
    wb = XLSX.read(buffer, { type: 'array' });
  } catch {
    throw new Error(`Gagal membaca "${sourceLabel}". Pastikan file berformat .xlsx yang valid.`);
  }

  const wsSkenario = getSheetByNameInsensitive(wb, 'Skenario_Ronde');
  const wsKartu = getSheetByNameInsensitive(wb, 'Kartu_Pangan');

  if (!wsSkenario) {
    throw new Error('Sheet "Skenario_Ronde" tidak ditemukan pada file Excel v3.');
  }
  if (!wsKartu) {
    throw new Error('Sheet "Kartu_Pangan" tidak ditemukan pada file Excel v3.');
  }

  const skenarioRows = XLSX.utils.sheet_to_json<unknown[]>(wsSkenario, {
    header: 1,
    defval: '',
    blankrows: true,
  });
  const kartuRows = XLSX.utils.sheet_to_json<unknown[]>(wsKartu, {
    header: 1,
    defval: '',
    blankrows: true,
  });

  const skenarioHeaderIdx = findHeaderRowIndex(skenarioRows);
  if (skenarioHeaderIdx === -1) {
    throw new Error('Header kolom "Ronde" (kolom A) tidak ditemukan pada sheet Skenario_Ronde.');
  }

  const kartuHeaderIdx = findHeaderRowIndex(kartuRows);
  if (kartuHeaderIdx === -1) {
    throw new Error('Header kolom "Ronde" (kolom A) tidak ditemukan pada sheet Kartu_Pangan.');
  }

  const bannerTitle = cleanText(skenarioRows[0]?.[0]) || sourceLabel;
  const warnings: string[] = [];

  // Parse Kartu_Pangan first, skipping empty separator rows
  const cardsByRound = new Map<number, FoodCard[]>();
  let totalCards = 0;

  for (let i = kartuHeaderIdx + 1; i < kartuRows.length; i++) {
    const row = kartuRows[i];
    if (isRowEmpty(row)) continue;

    const roundNum = parseNumber(row[0], -1);
    if (roundNum < 1 || roundNum > 4) continue;

    const imageIndex = parseNumber(row[1], 1);
    const name = cleanText(row[2]);
    const category = cleanText(row[3]) || 'Bahan Pangan';
    const price = parseNumber(row[4], 0);
    const rawStatus = cleanText(row[5]);
    const status = normalizeStatus(rawStatus);

    if (!name) {
      throw new Error(`Baris ${i + 1} di sheet Kartu_Pangan tidak memiliki Nama Bahan / Pelengkap.`);
    }
    if (!status) {
      throw new Error(
        `Status Kartu "${rawStatus}" pada baris ${i + 1} (Kartu_Pangan) tidak dikenali. Gunakan: Kunci Utama, Alternatif Sah, atau Jebakan.`
      );
    }

    const list = cardsByRound.get(roundNum) ?? [];
    const card: FoodCard = {
      id: `r${roundNum}-c${list.length + 1}-img${imageIndex}`,
      round: roundNum,
      imageIndex: Math.max(1, Math.min(64, imageIndex)),
      name,
      category,
      price: Math.max(0, price),
      status,
    };
    list.push(card);
    cardsByRound.set(roundNum, list);
    totalCards += 1;
  }

  // Parse Skenario_Ronde
  const rounds: RoundScenario[] = [];
  for (let i = skenarioHeaderIdx + 1; i < skenarioRows.length; i++) {
    const row = skenarioRows[i];
    if (isRowEmpty(row)) continue;

    const roundNum = parseNumber(row[0], -1);
    if (roundNum < 1 || roundNum > 4) continue;

    const title = cleanText(row[1]);
    const situation1ImageIndex = Math.max(1, Math.min(24, parseNumber(row[2], roundNum)));
    const situation1Narrative = cleanText(row[3]);
    const budget = Math.max(0, parseNumber(row[4], 25000));
    const situation2ImageIndex = Math.max(1, Math.min(24, parseNumber(row[5], roundNum)));
    const situation2Question = cleanText(row[6]);
    const answerBest = cleanText(row[7]);
    const answerPartial = cleanText(row[8]);
    const answerWrong = cleanText(row[9]);
    const cueCardKeyMessage = cleanText(row[10]);
    const perceivedBenefit = cleanText(row[11]);

    if (!title || !situation1Narrative || !situation2Question) {
      throw new Error(`Data Ronde ${roundNum} pada sheet Skenario_Ronde belum lengkap.`);
    }
    if (!answerBest || !answerPartial || !answerWrong) {
      throw new Error(`Pilihan jawaban KIE untuk Ronde ${roundNum} belum lengkap (butuh 3 jawaban).`);
    }

    const roundCards = cardsByRound.get(roundNum) ?? [];
    if (roundCards.length !== 12) {
      throw new Error(
        `Ronde ${roundNum} harus memiliki tepat 12 kartu pangan (ditemukan ${roundCards.length} kartu).`
      );
    }

    rounds.push({
      round: roundNum,
      title,
      situation1ImageIndex,
      situation1Narrative,
      budget,
      situation2ImageIndex,
      situation2Question,
      answerBest,
      answerPartial,
      answerWrong,
      cueCardKeyMessage,
      perceivedBenefit,
      cards: roundCards,
    });
  }

  rounds.sort((a, b) => a.round - b.round);

  if (rounds.length !== 4) {
    throw new Error(
      `Skenario harus memiliki tepat 4 ronde (Ronde 1–4). Ditemukan ${rounds.length} ronde.`
    );
  }

  return {
    title: bannerTitle,
    rounds,
    totalCards,
    warnings,
  };
}

export async function loadScenarioFromUrl(
  url: string,
  sourceLabel?: string
): Promise<ParsedScenarioResult> {
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`Gagal memuat file skenario (${response.status}): ${url}`);
  }
  const buffer = await response.arrayBuffer();
  return parseScenarioWorkbook(buffer, sourceLabel ?? url);
}
