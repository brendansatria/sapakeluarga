import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  FileSpreadsheet,
  Layers,
  Upload,
  Users,
} from 'lucide-react';
import { useRef, useState, type ChangeEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { ConfirmModal } from '../components/common/ConfirmModal';
import { SpriteTile } from '../components/common/SpriteTile';
import { useApp } from '../context/AppContext';
import { useGame } from '../context/GameContext';
import { BUILTIN_MODES } from '../data/modes';
import { TEAM_IDENTITIES } from '../data/teams';
import { parseScenarioWorkbook } from '../engine/excelParser';
import type { BuiltinModeId } from '../types/game';

type SetupTab = 1 | 2 | 3;

const MODE_BADGE_COLORS: Record<string, string> = {
  teal: 'bg-teal-100 text-teal-700',
  emerald: 'bg-emerald-100 text-emerald-700',
  amber: 'bg-amber-100 text-amber-700',
  sky: 'bg-sky-100 text-sky-700',
  rose: 'bg-rose-100 text-rose-700',
  violet: 'bg-violet-100 text-violet-700',
};

const MODE_ICON_INDEX: Record<BuiltinModeId, number> = {
  'ibu-hamil': 33,
  'ibu-menyusui': 5,
  balita: 18,
  remaja: 34,
  pus: 27,
  lansia: 19,
};

const PHASE_GUIDE_ITEMS = [
  {
    badge: 'Fase 1 · Situasi I',
    badgeCls: 'bg-bkkbn-100 text-bkkbn-800',
    title: 'Amati Kasus & Memory Flash',
    desc: 'Simak narasi kasus keluarga, Pagu Belanja (Rp), dan posisi 12 kartu bahan pangan yang dibuka sejenak.',
    spriteIndex: 1,
  },
  {
    badge: 'Fase 2 · Aksi',
    badgeCls: 'bg-sage-100 text-sage-600',
    title: 'Pilih 5 Kartu & Bonus Pagu',
    desc: 'Tiap tim memilih 5 kartu lalu tekan Sajikan (Kunci/Alternatif +20, Jebakan -10, Bonus Pagu ≤ batas +20 / > batas +0).',
    spriteIndex: 22,
  },
  {
    badge: 'Fase 3 · Situasi II',
    badgeCls: 'bg-amber-100 text-amber-600',
    title: 'Jawab 3 Opsi KIE Acak',
    desc: 'Pilih respons komunikasi kader terbaik dari 3 opsi acak (Tepat +50, Kurang Tepat +20, Keliru 0).',
    spriteIndex: 31,
  },
  {
    badge: 'Fase 4 · Skoring',
    badgeCls: 'bg-coral-100 text-coral-600',
    title: 'Skor & Cue Card',
    desc: 'Tinjau rincian skor ronde tiap tim beserta refleksi Pesan Kunci & Manfaat Cue Card.',
    spriteIndex: 33,
  },
] as const;

export function SetupPage() {
  const navigate = useNavigate();
  const { preload, playSfx } = useApp();
  const {
    teamCount,
    teamNames,
    selectedModeId,
    customModeData,
    setTeamCount,
    setTeamName,
    setSelectedModeId,
    setCustomModeData,
    startGameSession,
  } = useGame();

  const [activeTab, setActiveTab] = useState<SetupTab>(1);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [isParsingFile, setIsParsingFile] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const selectedBuiltin = BUILTIN_MODES.find((m) => m.id === selectedModeId);
  const isSelectedModeReady =
    selectedModeId === 'custom'
      ? Boolean(customModeData)
      : Boolean(preload.loadedScenarios[selectedModeId]?.length === 4);

  const activeTeamNames = Array.from({ length: teamCount }, (_, i) => {
    const trimmed = teamNames[i]?.trim();
    return trimmed || `Tim ${i + 1}`;
  });

  const selectedModeFull =
    selectedModeId === 'custom'
      ? `Mode 7: Custom Mode (${customModeData?.filename ?? 'Belum diunggah'})`
      : `Mode ${selectedBuiltin?.number}: ${selectedBuiltin?.name} (${selectedBuiltin?.cueCardRef})`;

  const handleTabChange = (tab: SetupTab) => {
    playSfx('sfx_click');
    setActiveTab(tab);
  };

  const handlePrev = () => {
    playSfx('sfx_click');
    if (activeTab === 1) {
      navigate('/');
    } else {
      setActiveTab((prev) => (prev - 1) as SetupTab);
    }
  };

  const handleNext = () => {
    playSfx('sfx_click');
    if (activeTab < 3) {
      setActiveTab((prev) => (prev + 1) as SetupTab);
    }
  };

  const handleSelectMode = (id: typeof selectedModeId) => {
    playSfx('sfx_click');
    setSelectedModeId(id);
  };

  const handleFileChange = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploadError(null);
    setIsParsingFile(true);
    try {
      const buffer = await file.arrayBuffer();
      const parsed = parseScenarioWorkbook(buffer, file.name);
      setCustomModeData({
        filename: file.name,
        title: parsed.title,
        rounds: parsed.rounds,
        totalCards: parsed.totalCards,
      });
      setSelectedModeId('custom');
      playSfx('sfx_success');
    } catch (err) {
      setCustomModeData(null);
      setUploadError(err instanceof Error ? err.message : 'Gagal membaca file Excel.');
      playSfx('sfx_warning');
    } finally {
      setIsParsingFile(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleOpenConfirm = () => {
    if (!isSelectedModeReady) {
      playSfx('sfx_warning');
      return;
    }
    playSfx('sfx_click');
    setConfirmOpen(true);
  };

  const handleConfirmStart = () => {
    const started = startGameSession();
    if (!started) {
      playSfx('sfx_warning');
      setConfirmOpen(false);
      return;
    }
    playSfx('sfx_success');
    setConfirmOpen(false);
    navigate('/play');
  };

  return (
    <section className="mx-auto max-w-5xl">
      {/* Single Compact, Content-Fitted Setup Card */}
      <div className="overflow-hidden rounded-3xl border border-white/60 bg-white shadow-xl">
        {/* Top Tab Navigation Bar */}
        <div className="border-b border-cream-200 bg-cream-50/90 px-4 py-3 sm:px-6">
          <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h1 className="font-display text-lg font-extrabold text-ink-900 sm:text-xl">
                Pengaturan Permainan
              </h1>
              <p className="text-xs text-ink-500">
                Lengkapi 3 langkah singkat sebelum masuk ke Ronde 1.
              </p>
            </div>

            <div
              role="tablist"
              aria-label="Langkah Pengaturan Permainan"
              className="grid grid-cols-3 gap-1.5 rounded-2xl bg-cream-200/70 p-1"
            >
              {(
                [
                  { id: 1, label: '1. Cara Bermain', icon: BookOpen },
                  { id: 2, label: '2. Pemain / Tim', icon: Users },
                  { id: 3, label: '3. Pilih Mode', icon: Layers },
                ] as const
              ).map((tab) => {
                const Icon = tab.icon;
                const isActive = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => handleTabChange(tab.id)}
                    className={`inline-flex items-center justify-center gap-1.5 rounded-xl px-2.5 py-2 font-display text-xs font-extrabold transition-all sm:px-3.5 ${
                      isActive
                        ? 'bg-bkkbn-800 text-white shadow-xs'
                        : 'text-ink-700 hover:bg-white/70'
                    }`}
                  >
                    <Icon className="h-3.5 w-3.5 shrink-0" />
                    <span className="truncate">{tab.label}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Active Tab Content Body */}
        <div className="p-4 sm:p-5">
          {/* TAB 1: CARA BERMAIN */}
          {activeTab === 1 && (
            <div className="space-y-3">
              <div className="rounded-2xl border-[1.5px] border-[#BFDBFE] bg-[#EFF6FF] px-4 py-2.5 shadow-xs">
                <p className="font-display text-sm font-extrabold text-bkkbn-900">
                  Alur Simulasi: 4 Ronde × 4 Fase per Ronde
                </p>
              </div>

              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
                {PHASE_GUIDE_ITEMS.map((item) => (
                  <div
                    key={item.badge}
                    className="flex flex-col justify-between rounded-2xl border-[1.5px] border-[#BFDBFE] bg-[#EFF6FF] p-3.5 shadow-xs"
                  >
                    <div>
                      <span
                        className={`inline-block rounded-lg px-2.5 py-0.5 text-[11px] font-extrabold ${item.badgeCls}`}
                      >
                        {item.badge}
                      </span>
                      <h2 className="mt-2 font-display text-sm font-extrabold text-ink-900">
                        {item.title}
                      </h2>
                      <p className="mt-1 text-xs leading-relaxed text-ink-700">{item.desc}</p>
                    </div>

                    <div className="mx-auto mt-2.5 flex h-40 w-40 items-center justify-center rounded-xl bg-white p-1 shadow-2xs ring-1 ring-[#BFDBFE]">
                      <SpriteTile
                        sheet="kartu_pangan"
                        index={item.spriteIndex}
                        label={item.title}
                        className="rounded-lg bg-white"
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB 2: PEMAIN / TIM */}
          {activeTab === 2 && (
            <div className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border-[1.5px] border-[#BFDBFE] bg-[#EFF6FF] px-4 py-3 shadow-xs">
                <div>
                  <h2 className="font-display text-sm font-extrabold text-ink-900 sm:text-base">
                    Jumlah Pemain / Tim
                  </h2>
                  <p className="text-xs text-ink-700">
                    Pilih 1 sampai 5 tim yang akan bermain bergantian di tiap ronde.
                  </p>
                </div>

                <div className="flex items-center gap-1.5" role="group" aria-label="Pilih jumlah tim">
                  {[1, 2, 3, 4, 5].map((num) => {
                    const active = teamCount === num;
                    return (
                      <button
                        key={num}
                        type="button"
                        onClick={() => {
                          playSfx('sfx_click');
                          setTeamCount(num);
                        }}
                        className={`flex h-9 w-9 items-center justify-center rounded-xl font-display text-sm font-extrabold transition-all ${
                          active
                            ? 'bg-bkkbn-800 text-white shadow-xs ring-2 ring-bkkbn-500/30'
                            : 'border border-[#BFDBFE] bg-white text-ink-700 hover:bg-cream-100'
                        }`}
                      >
                        {num}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* 3-Column Grid so 5 teams sit in 2 compact rows */}
              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
                {Array.from({ length: teamCount }, (_, i) => {
                  const identity = TEAM_IDENTITIES[i];
                  return (
                    <label
                      key={i}
                      style={{
                        backgroundColor: identity.solidBgHex,
                        color: identity.textHex,
                      }}
                      className="flex items-center gap-3 rounded-2xl border-0 p-3 shadow-sm"
                    >
                      <div className="h-[68px] w-[68px] shrink-0 rounded-xl border-0 bg-white p-1 shadow-2xs">
                        <SpriteTile
                          sheet="kartu_pangan"
                          index={identity.avatarIndex}
                          label={`Avatar Tim ${i + 1}`}
                          className="rounded-lg bg-white"
                        />
                      </div>
                      <div className="min-w-0 flex-1">
                        <span className="block text-xs font-extrabold">
                          Nama Tim {i + 1}
                        </span>
                        <input
                          type="text"
                          maxLength={28}
                          value={teamNames[i] ?? ''}
                          onChange={(e) => setTeamName(i, e.target.value)}
                          placeholder={`Tim ${i + 1}`}
                          className="mt-1 w-full rounded-xl border-0 bg-white px-3 py-1.5 text-sm font-bold text-[#0F3D6E] outline-none ring-0 focus:ring-2 focus:ring-white/80"
                        />
                      </div>
                    </label>
                  );
                })}
              </div>
            </div>
          )}

          {/* TAB 3: PILIH MODE (3x2 Built-in + Custom Excel Row) */}
          {activeTab === 3 && (
            <div className="space-y-3">
              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
                {BUILTIN_MODES.map((mode) => {
                  const isSelected = selectedModeId === mode.id;
                  const loadedRounds = preload.loadedScenarios[mode.id];
                  const loadError = preload.scenarioErrors[mode.id];
                  const isReady = loadedRounds?.length === 4;
                  const badgeCls =
                    MODE_BADGE_COLORS[mode.accentColor] ?? 'bg-bkkbn-100 text-bkkbn-800';

                  return (
                    <button
                      key={mode.id}
                      type="button"
                      onClick={() => handleSelectMode(mode.id)}
                      className={`flex items-center gap-3 rounded-2xl border-2 p-2.5 text-left transition-colors ${
                        isSelected
                          ? 'border-[#0284C7] bg-[#DBEAFE] ring-2 ring-[#0284C7] shadow-sm'
                          : 'border-[#BFDBFE] bg-[#EFF6FF] shadow-xs hover:border-[#0284C7]'
                      }`}
                    >
                      <div className="h-[68px] w-[68px] shrink-0 rounded-xl bg-white p-1 shadow-2xs ring-1 ring-[#BFDBFE]">
                        <SpriteTile
                          sheet="kartu_pangan"
                          index={MODE_ICON_INDEX[mode.id]}
                          label={mode.name}
                          className="rounded-lg bg-white"
                        />
                      </div>

                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-1.5">
                          <span
                            className={`rounded-md px-2 py-0.5 text-[10px] font-extrabold ${badgeCls}`}
                          >
                            Mode {mode.number} · {mode.cueCardRef}
                          </span>
                          {isReady ? (
                            <span className="inline-flex shrink-0 items-center gap-0.5 text-[10px] font-bold text-sage-600">
                              <CheckCircle2 className="h-3 w-3" />
                              Siap
                            </span>
                          ) : (
                            <span className="shrink-0 text-[10px] font-bold text-coral-600">
                              {loadError ? 'Gagal' : 'Memuat...'}
                            </span>
                          )}
                        </div>

                        <h3 className="mt-1 truncate font-display text-sm font-extrabold text-ink-900">
                          {mode.name}
                        </h3>
                        <p className="mt-0.5 line-clamp-2 text-[11px] leading-snug text-ink-700">
                          {mode.shortDescription}
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>

              {/* Compact Mode 7: Custom Mode (.xlsx) Row */}
              <div
                onClick={() => handleSelectMode('custom')}
                className={`cursor-pointer rounded-2xl border-2 px-4 py-2.5 transition-colors ${
                  selectedModeId === 'custom'
                    ? 'border-[#0284C7] bg-[#DBEAFE] ring-2 ring-[#0284C7] shadow-sm'
                    : 'border-dashed border-[#BFDBFE] bg-[#EFF6FF] shadow-xs hover:border-[#0284C7]'
                }`}
              >
                <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                  <div className="flex items-center gap-3">
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-amber-100 text-amber-600">
                      <FileSpreadsheet className="h-4 w-4" />
                    </div>
                    <div>
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="rounded-md bg-amber-100 px-2 py-0.5 text-[10px] font-extrabold text-amber-700">
                          Mode 7 · Custom Mode
                        </span>
                        <span className="font-display text-xs font-extrabold text-ink-900 sm:text-sm">
                          Unggah Skenario Excel (.xlsx)
                        </span>
                      </div>
                      <p className="text-[11px] text-ink-700">
                        Sheet <code>Skenario_Ronde</code> (4 ronde) &amp;{' '}
                        <code>Kartu_Pangan</code> (48 kartu).
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    {customModeData && (
                      <span className="inline-flex items-center gap-1 rounded-lg bg-sage-100 px-2.5 py-1 text-[11px] font-bold text-sage-600">
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        <span className="max-w-[140px] truncate">{customModeData.filename}</span>
                      </span>
                    )}
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept=".xlsx,.xls"
                      onChange={(e) => void handleFileChange(e)}
                      className="hidden"
                    />
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        playSfx('sfx_click');
                        fileInputRef.current?.click();
                      }}
                      disabled={isParsingFile}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-[#FBBF24] px-3.5 py-2 text-xs font-extrabold text-[#0F3D6E] shadow-[0_3px_0_#D97706] transition-all hover:bg-[#F59E0B] active:translate-y-0.5 disabled:opacity-50"
                    >
                      <Upload className="h-3.5 w-3.5" />
                      <span>
                        {isParsingFile
                          ? 'Memvalidasi...'
                          : customModeData
                            ? 'Ganti .xlsx'
                            : 'Pilih File .xlsx'}
                      </span>
                    </button>
                  </div>
                </div>

                {uploadError && (
                  <div className="mt-2 flex items-center gap-1.5 rounded-xl bg-coral-100 px-3 py-1.5 text-[11px] font-bold text-coral-600">
                    <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                    <span>{uploadError}</span>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Consistent Footer Navigation Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-cream-200 bg-cream-50/90 px-4 py-3 sm:px-6">
          <button
            type="button"
            onClick={handlePrev}
            className="inline-flex items-center gap-1.5 rounded-xl border border-cream-200 bg-white px-4 py-2.5 text-xs font-extrabold text-ink-700 shadow-2xs transition-colors hover:bg-cream-100 sm:text-sm"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>{activeTab === 1 ? 'Beranda' : 'Sebelumnya'}</span>
          </button>

          {activeTab < 3 ? (
            <button
              type="button"
              onClick={handleNext}
              className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-bkkbn-800 to-bkkbn-600 px-6 py-2.5 font-display text-xs font-extrabold text-white shadow-xs transition-all hover:brightness-110 sm:text-sm"
            >
              <span>Berikutnya</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          ) : (
            <button
              type="button"
              disabled={!isSelectedModeReady}
              onClick={handleOpenConfirm}
              className="inline-flex items-center gap-2 rounded-xl bg-[#FBBF24] px-6 py-2.5 font-display text-xs font-extrabold text-[#0F3D6E] shadow-[0_4px_0_#D97706] transition-all hover:bg-[#F59E0B] active:translate-y-0.5 disabled:cursor-not-allowed disabled:bg-ink-500/35 disabled:text-white/80 disabled:shadow-none sm:text-sm"
            >
              <span>Lanjut ke Ronde 1</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          )}
        </div>
      </div>

      {/* Confirmation Modal (Ya / Tidak) */}
      <ConfirmModal
        open={confirmOpen}
        title="Mulai Simulasi Sekarang?"
        confirmLabel="Ya, Mulai Ronde 1"
        cancelLabel="Tidak, Kembali"
        onConfirm={handleConfirmStart}
        onCancel={() => {
          playSfx('sfx_click');
          setConfirmOpen(false);
        }}
      >
        <p className="leading-relaxed">
          Pastikan pengaturan berikut sudah sesuai sebelum masuk ke{' '}
          <strong>Ronde 1 — Fase 1</strong>:
        </p>
        <div className="mt-3 space-y-2 rounded-2xl border border-cream-200 bg-cream-50 p-3.5 text-xs">
          <div>
            <span className="font-semibold text-ink-500">Mode Terpilih:</span>
            <p className="font-display text-sm font-bold text-bkkbn-800">{selectedModeFull}</p>
          </div>
          <div>
            <span className="font-semibold text-ink-500">
              Jumlah &amp; Nama Tim ({teamCount} Tim):
            </span>
            <div className="mt-1 flex flex-wrap gap-1.5">
              {activeTeamNames.map((name, idx) => (
                <span
                  key={idx}
                  className="rounded-lg bg-white px-2.5 py-1 font-bold text-ink-900 ring-1 ring-cream-200"
                >
                  {name}
                </span>
              ))}
            </div>
          </div>
        </div>
      </ConfirmModal>
    </section>
  );
}
