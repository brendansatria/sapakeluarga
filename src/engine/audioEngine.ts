import { AUDIO_MANIFEST, type AudioAssetEntry } from '../assets/manifest';

export type SfxName = 'sfx_click' | 'sfx_card' | 'sfx_success' | 'sfx_warning';

class AudioEngine {
  private volume = 0.7;
  private muted = false;
  private bgmAudio: HTMLAudioElement | null = null;
  private sfxElements = new Map<SfxName, HTMLAudioElement>();
  private audioCtx: AudioContext | null = null;
  private isBgmRequested = false;

  public getEffectiveVolume(): number {
    return this.muted ? 0 : this.volume;
  }

  public getVolume(): number {
    return this.volume;
  }

  public isMuted(): boolean {
    return this.muted;
  }

  public setVolume(next: number): void {
    this.volume = Math.max(0, Math.min(1, Number(next.toFixed(2))));
    if (this.volume > 0 && this.muted) {
      this.muted = false;
    }
    this.syncAudioElementVolumes();
  }

  public toggleMute(): boolean {
    this.muted = !this.muted;
    this.syncAudioElementVolumes();
    return this.muted;
  }

  public registerLoadedAsset(entry: AudioAssetEntry, element: HTMLAudioElement | null): void {
    if (!element) return;
    if (entry.kind === 'bgm') {
      element.loop = true;
      this.bgmAudio = element;
    } else {
      this.sfxElements.set(entry.id as SfxName, element);
    }
    this.syncAudioElementVolumes();
  }

  public startBgm(): void {
    this.isBgmRequested = true;
    if (this.bgmAudio) {
      this.bgmAudio.volume = this.getEffectiveVolume() * 0.45;
      void this.bgmAudio.play().catch(() => {
        // Autoplay policy will allow play on next user interaction.
      });
    }
  }

  public stopBgm(): void {
    this.isBgmRequested = false;
    if (this.bgmAudio) {
      this.bgmAudio.pause();
    }
  }

  public playSfx(name: SfxName): void {
    const effective = this.getEffectiveVolume();
    if (effective <= 0) return;

    const existing = this.sfxElements.get(name);
    if (existing) {
      const clone = existing.cloneNode(true) as HTMLAudioElement;
      clone.volume = effective;
      void clone.play().catch(() => {});
      return;
    }

    // Gentle synthesized Web Audio fallback before final SFX files are added
    this.playSynthFallback(name, effective);
  }

  private syncAudioElementVolumes(): void {
    const effective = this.getEffectiveVolume();
    if (this.bgmAudio) {
      this.bgmAudio.volume = effective * 0.45;
      if (this.isBgmRequested && effective > 0 && this.bgmAudio.paused) {
        void this.bgmAudio.play().catch(() => {});
      }
    }
    this.sfxElements.forEach((el) => {
      el.volume = effective;
    });
  }

  private ensureAudioContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.audioCtx) {
      const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!Ctx) return null;
      this.audioCtx = new Ctx();
    }
    if (this.audioCtx.state === 'suspended') {
      void this.audioCtx.resume().catch(() => {});
    }
    return this.audioCtx;
  }

  private playSynthFallback(name: SfxName, volume: number): void {
    const ctx = this.ensureAudioContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const gain = ctx.createGain();
    gain.connect(ctx.destination);

    const osc = ctx.createOscillator();
    osc.connect(gain);

    const peak = Math.min(0.18, volume * 0.18);

    if (name === 'sfx_click') {
      osc.type = 'sine';
      osc.frequency.setValueAtTime(520, now);
      osc.frequency.exponentialRampToValueAtTime(680, now + 0.055);
      gain.gain.setValueAtTime(peak, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.07);
      osc.start(now);
      osc.stop(now + 0.075);
    } else if (name === 'sfx_card') {
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(420, now);
      osc.frequency.exponentialRampToValueAtTime(580, now + 0.08);
      gain.gain.setValueAtTime(peak, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.1);
      osc.start(now);
      osc.stop(now + 0.11);
    } else if (name === 'sfx_success') {
      osc.type = 'sine';
      osc.frequency.setValueAtTime(523.25, now);
      osc.frequency.setValueAtTime(659.25, now + 0.08);
      osc.frequency.setValueAtTime(783.99, now + 0.16);
      gain.gain.setValueAtTime(peak, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.32);
      osc.start(now);
      osc.stop(now + 0.34);
    } else {
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(300, now);
      osc.frequency.exponentialRampToValueAtTime(210, now + 0.18);
      gain.gain.setValueAtTime(peak, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.22);
      osc.start(now);
      osc.stop(now + 0.24);
    }
  }

  public getManifest(): AudioAssetEntry[] {
    return AUDIO_MANIFEST;
  }
}

export const audioEngine = new AudioEngine();
