import { UI_ASSETS } from '../../assets/manifest';
import { useApp } from '../../context/AppContext';

interface BrandLogoProps {
  variant: 'topbar' | 'hero';
}

/**
 * Displays `logo_sapa_keluarga.webp` automatically once added to `manifest.ts`.
 * Until then, renders a clean typographic wordmark without any placeholder image box.
 */
export function BrandLogo({ variant }: BrandLogoProps) {
  const { preload } = useApp();
  const logoAsset = UI_ASSETS.logo_sapa_keluarga;
  const hasLogoImage = Boolean(logoAsset.src && preload.loadedUiAssets.logo_sapa_keluarga);

  if (hasLogoImage && logoAsset.src) {
    return (
      <img
        src={logoAsset.src}
        alt="Logo SAPA KELUARGA"
        className={
          variant === 'hero'
            ? 'h-20 w-auto object-contain sm:h-28'
            : 'h-9 w-auto object-contain sm:h-10'
        }
      />
    );
  }

  if (variant === 'hero') {
    return (
      <div className="space-y-1.5 text-center">
        <h1 className="font-display text-4xl font-black tracking-tight sm:text-6xl">
          <span className="text-bkkbn-900">SAPA</span>{' '}
          <span className="text-bkkbn-600">KELUARGA</span>
        </h1>
        <p className="font-display text-base font-extrabold text-amber-600 sm:text-xl">
          Simulasi Aksi Pendampingan Keluarga
        </p>
      </div>
    );
  }

  return (
    <div className="leading-tight">
      <span className="block font-display text-base font-black tracking-tight sm:text-lg">
        <span className="text-[#FBBF24]">SAPA</span>{' '}
        <span className="text-white">KELUARGA</span>
      </span>
      <span className="hidden text-[11px] font-semibold text-sky-200/80 sm:block">
        Simulasi Aksi Pendampingan Keluarga
      </span>
    </div>
  );
}
