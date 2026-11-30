import { AUDIO_MANIFEST, SPRITE_SHEETS, UI_ASSETS } from '../assets/manifest';
import { BUILTIN_MODES } from '../data/modes';
import type {
  BuiltinModeId,
  PreloadProgress,
  RoundScenario,
  SpriteSheetId,
  UiAssetId,
} from '../types/game';
import { audioEngine } from './audioEngine';
import { loadScenarioFromUrl } from './excelParser';

function loadImage(src: string): Promise<boolean> {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => {
      if (typeof img.decode === 'function') {
        img.decode().then(() => resolve(true)).catch(() => resolve(true));
      } else {
        resolve(true);
      }
    };
    img.onerror = () => resolve(false);
    img.src = src;
  });
}

function loadAudio(src: string): Promise<HTMLAudioElement | null> {
  return new Promise((resolve) => {
    const audio = new Audio();
    const done = (ok: boolean) => {
      audio.oncanplaythrough = null;
      audio.onerror = null;
      resolve(ok ? audio : null);
    };
    audio.preload = 'auto';
    audio.oncanplaythrough = () => done(true);
    audio.onerror = () => done(false);
    audio.src = src;
    audio.load();
    window.setTimeout(() => done(true), 2000);
  });
}

function waitBrief(ms: number): Promise<void> {
  return new Promise((resolve) => window.setTimeout(resolve, ms));
}

export async function preloadAllAssets(
  onProgress: (progress: PreloadProgress) => void
): Promise<PreloadProgress> {
  const sheets = Object.values(SPRITE_SHEETS);
  const uiAssets = Object.values(UI_ASSETS);
  const totalCount = 1 + sheets.length + uiAssets.length + AUDIO_MANIFEST.length + BUILTIN_MODES.length;
  let loadedCount = 0;

  const loadedSheets: Record<SpriteSheetId, boolean> = {
    situasi_1: false,
    situasi_2: false,
    kartu_pangan: false,
  };
  const loadedUiAssets: Record<UiAssetId, boolean> = {
    card_back: false,
    bg_table: false,
    logo_sapa_keluarga: false,
    cover: false,
  };
  const loadedScenarios: Partial<Record<BuiltinModeId, RoundScenario[]>> = {};
  const scenarioErrors: Partial<Record<BuiltinModeId, string>> = {};

  const emit = (currentLabel: string, status: PreloadProgress['status'] = 'loading') => {
    const percent = Math.round((loadedCount / totalCount) * 100);
    onProgress({
      status,
      loadedCount,
      totalCount,
      percent,
      currentLabel,
      loadedSheets: { ...loadedSheets },
      loadedUiAssets: { ...loadedUiAssets },
      loadedScenarios: { ...loadedScenarios },
      scenarioErrors: { ...scenarioErrors },
    });
  };

  emit('Menyiapkan tipografi & antarmuka...');
  if (typeof document !== 'undefined' && 'fonts' in document) {
    try {
      await Promise.race([document.fonts.ready, waitBrief(600)]);
    } catch {
      // Ignore font readiness errors
    }
  }
  loadedCount += 1;
  emit('Tipografi siap');

  for (const sheet of sheets) {
    emit(`Memuat ${sheet.label}...`);
    if (sheet.src) {
      loadedSheets[sheet.id] = await loadImage(sheet.src);
    } else {
      await waitBrief(30);
      loadedSheets[sheet.id] = false;
    }
    loadedCount += 1;
    emit(`${sheet.label} siap`);
  }

  for (const asset of uiAssets) {
    emit(`Memuat ${asset.label}...`);
    if (asset.src) {
      loadedUiAssets[asset.id] = await loadImage(asset.src);
    } else {
      await waitBrief(25);
      loadedUiAssets[asset.id] = false;
    }
    loadedCount += 1;
    emit(`${asset.label} siap`);
  }

  for (const audioItem of AUDIO_MANIFEST) {
    emit(`Memuat ${audioItem.label}...`);
    if (audioItem.src) {
      const el = await loadAudio(audioItem.src);
      audioEngine.registerLoadedAsset(audioItem, el);
    } else {
      await waitBrief(20);
    }
    loadedCount += 1;
    emit(`${audioItem.label} siap`);
  }

  for (const mode of BUILTIN_MODES) {
    emit(`Memuat skenario Mode ${mode.number}: ${mode.name}...`);
    try {
      const parsed = await loadScenarioFromUrl(mode.scenarioPath, `Mode ${mode.number}: ${mode.name}`);
      loadedScenarios[mode.id] = parsed.rounds;
    } catch (err) {
      scenarioErrors[mode.id] =
        err instanceof Error ? err.message : `Gagal memuat skenario ${mode.name}`;
    }
    loadedCount += 1;
    emit(`Skenario ${mode.name} siap`);
  }

  const finalState: PreloadProgress = {
    status: 'ready',
    loadedCount: totalCount,
    totalCount,
    percent: 100,
    currentLabel: 'Seluruh aset & 6 skenario siap dimainkan',
    loadedSheets,
    loadedUiAssets,
    loadedScenarios,
    scenarioErrors,
  };
  onProgress(finalState);
  return finalState;
}
