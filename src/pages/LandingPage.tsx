import { CheckCircle2, Loader2, Play } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { UI_ASSETS } from '../assets/manifest';
import { BrandLogo } from '../components/common/BrandLogo';
import { useApp } from '../context/AppContext';
import { audioEngine } from '../engine/audioEngine';

export function LandingPage() {
  const navigate = useNavigate();
  const { preload, playSfx } = useApp();
  const isReady = preload.status === 'ready';
  const coverSrc = UI_ASSETS.cover.src;

  const handleStart = () => {
    if (!isReady) return;
    audioEngine.startBgm();
    playSfx('sfx_success');
    navigate('/setup');
  };

  return (
    <section className="mx-auto max-w-2xl pb-4 pt-28 sm:pb-6 sm:pt-36">
      <div className="relative overflow-visible rounded-3xl border border-white/70 bg-white/96 px-6 pb-8 pt-4 shadow-xl backdrop-blur-xs sm:px-10 sm:pb-10 sm:pt-6">
        <div className="flex flex-col items-center gap-4 text-center sm:gap-5">
          {coverSrc ? (
            <img
              src={coverSrc}
              alt="SAPA KELUARGA - Simulasi Aksi Pendampingan Keluarga"
              className="-mt-32 h-56 w-auto select-none object-contain drop-shadow-sm sm:-mt-44 sm:h-72"
            />
          ) : (
            <BrandLogo variant="hero" />
          )}

          <p className="max-w-lg text-xs italic font-medium leading-relaxed text-ink-600 sm:text-sm">
            &ldquo;Ajak tim berlatih menyusun menu gizi seimbang sesuai pagu belanja harian serta
            menjawab dilema kesehatan keluarga lintas 6 siklus hidup keluarga.&rdquo;
          </p>

          {/* Preloader Progress Indicator */}
          <div className="mt-1 w-full max-w-md space-y-2 rounded-2xl border border-cream-200 bg-cream-50 p-4">
            <div className="flex items-center justify-between gap-2 text-xs font-bold">
              <span className="flex min-w-0 items-center gap-1.5 text-left text-ink-700">
                {isReady ? (
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-sage-600" />
                ) : (
                  <Loader2 className="h-4 w-4 shrink-0 animate-spin text-bkkbn-600" />
                )}
                <span className="truncate">{preload.currentLabel}</span>
              </span>
              <span className="shrink-0 tabular-nums text-bkkbn-900">{preload.percent}%</span>
            </div>
            <div className="h-2.5 w-full overflow-hidden rounded-full bg-cream-200">
              <div
                className="h-full rounded-full bg-gradient-to-r from-bkkbn-700 to-bkkbn-500 transition-all duration-300"
                style={{ width: `${preload.percent}%` }}
              />
            </div>
          </div>

          {/* Primary Start Button */}
          <button
            type="button"
            disabled={!isReady}
            onClick={handleStart}
            className="mt-1 inline-flex items-center justify-center gap-2.5 rounded-2xl bg-[#FBBF24] px-10 py-4 font-display text-base font-extrabold text-[#0F3D6E] shadow-[0_4px_0_#D97706] transition-all hover:bg-[#F59E0B] active:translate-y-0.5 disabled:cursor-not-allowed disabled:bg-ink-500/35 disabled:text-white/80 disabled:shadow-none sm:text-lg"
          >
            <Play className="h-5 w-5 fill-current" />
            <span>{isReady ? 'Mulai Permainan' : 'Menyiapkan Permainan...'}</span>
          </button>
        </div>
      </div>
    </section>
  );
}
