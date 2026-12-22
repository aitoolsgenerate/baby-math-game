import type { Language, SoundSettings } from '../types/game';

class SoundEngine {
  private ctx: AudioContext | null = null;
  private musicTimer: number | null = null;
  private noteIndex = 0;
  private settings: SoundSettings = {
    masterEnabled: true,
    voiceEnabled: true,
    musicEnabled: false,
    sfxEnabled: true,
    musicVolume: 0.35,
    voiceVolume: 0.9,
    language: 'en',
    level: 'beginner',
  };

  // Gentle music-box pentatonic melody (C5 major)
  private melody = [
    523.25, 659.25, 783.99, 659.25,
    587.33, 698.46, 880.0, 783.99,
    523.25, 783.99, 659.25, 587.33,
    523.25, 0, 392.0, 0,
  ];

  public updateSettings(next: SoundSettings) {
    const prevMusicActive = this.settings.masterEnabled && this.settings.musicEnabled;
    this.settings = { ...next };
    const nextMusicActive = this.settings.masterEnabled && this.settings.musicEnabled;

    if (nextMusicActive && !prevMusicActive) {
      this.startMusicLoop();
    } else if (!nextMusicActive && prevMusicActive) {
      this.stopMusicLoop();
    }
  }

  private getCtx(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  private playTone(
    freq: number,
    duration: number,
    type: OscillatorType = 'sine',
    gainPeak = 0.14,
    startOffset = 0,
  ) {
    const ctx = this.getCtx();
    if (!ctx || freq <= 0) return;

    const now = ctx.currentTime + startOffset;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(Math.max(0.001, gainPeak), now + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    osc.stop(now + duration + 0.04);
  }

  public playPop(pitchOffset = 0) {
    if (!this.settings.masterEnabled || !this.settings.sfxEnabled) return;
    this.playTone(460 + pitchOffset * 35, 0.11, 'sine', 0.12);
  }

  public playTap() {
    if (!this.settings.masterEnabled || !this.settings.sfxEnabled) return;
    this.playTone(540, 0.07, 'triangle', 0.09);
  }

  public playCountBeep(count: number) {
    if (!this.settings.masterEnabled || !this.settings.sfxEnabled) return;
    const scale = [261.63, 293.66, 329.63, 349.23, 392.0, 440.0, 493.88, 523.25, 587.33, 659.25];
    const freq = scale[(count - 1) % scale.length] || 523.25;
    this.playTone(freq, 0.18, 'triangle', 0.14);
  }

  public playCorrect() {
    if (!this.settings.masterEnabled || !this.settings.sfxEnabled) return;
    this.playTone(523.25, 0.16, 'triangle', 0.15, 0);
    this.playTone(659.25, 0.16, 'triangle', 0.15, 0.09);
    this.playTone(783.99, 0.28, 'sine', 0.16, 0.18);
  }

  public playTryAgain() {
    if (!this.settings.masterEnabled || !this.settings.sfxEnabled) return;
    // Gentle descending soft woodblock tone (never harsh!)
    this.playTone(340, 0.14, 'sine', 0.09, 0);
    this.playTone(280, 0.18, 'sine', 0.08, 0.1);
  }

  public playCelebration() {
    if (!this.settings.masterEnabled || !this.settings.sfxEnabled) return;
    const notes = [523.25, 659.25, 783.99, 1046.5, 783.99, 1046.5];
    notes.forEach((f, i) => {
      this.playTone(f, i === notes.length - 1 ? 0.55 : 0.16, 'triangle', 0.14, i * 0.1);
    });
  }

  public startMusicLoop() {
    this.stopMusicLoop();
    if (!this.settings.masterEnabled || !this.settings.musicEnabled) return;
    this.musicTimer = window.setInterval(() => {
      if (!this.settings.masterEnabled || !this.settings.musicEnabled) {
        this.stopMusicLoop();
        return;
      }
      const freq = this.melody[this.noteIndex % this.melody.length];
      this.noteIndex++;
      if (freq > 0) {
        this.playTone(freq, 0.42, 'sine', 0.045 * Math.max(0.1, this.settings.musicVolume));
      }
    }, 520);
  }

  public stopMusicLoop() {
    if (this.musicTimer !== null) {
      window.clearInterval(this.musicTimer);
      this.musicTimer = null;
    }
  }

  public isUrduVoiceAvailable(): boolean {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return false;
    const voices = window.speechSynthesis.getVoices();
    return voices.some((v) => v.lang.toLowerCase().startsWith('ur'));
  }

  public speak(textEn: string, textUr?: string, overrideLang?: Language) {
    if (!this.settings.masterEnabled || !this.settings.voiceEnabled) return;
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;

    const lang = overrideLang ?? this.settings.language;
    try {
      window.speechSynthesis.cancel();
      const voices = window.speechSynthesis.getVoices();

      let utterance: SpeechSynthesisUtterance;
      if (lang === 'ur' && textUr) {
        const urVoice = voices.find((v) => v.lang.toLowerCase().startsWith('ur'));
        if (urVoice) {
          utterance = new SpeechSynthesisUtterance(textUr);
          utterance.voice = urVoice;
          utterance.lang = urVoice.lang;
        } else {
          // Graceful fallback: speak English pronunciation while Urdu text remains readable on screen
          utterance = new SpeechSynthesisUtterance(textEn);
          const enVoice = voices.find((v) => v.lang.toLowerCase().startsWith('en'));
          if (enVoice) utterance.voice = enVoice;
          utterance.lang = 'en-US';
        }
      } else {
        utterance = new SpeechSynthesisUtterance(textEn);
        const enVoice = voices.find(
          (v) => v.lang.toLowerCase().startsWith('en-us') || v.lang.toLowerCase().startsWith('en-gb') || v.lang.toLowerCase().startsWith('en'),
        );
        if (enVoice) utterance.voice = enVoice;
        utterance.lang = 'en-US';
      }

      utterance.rate = 0.88; // Gentle child-friendly pace
      utterance.pitch = 1.12; // Warm cheerful pitch
      utterance.volume = Math.max(0.1, Math.min(1, this.settings.voiceVolume));
      window.speechSynthesis.speak(utterance);
    } catch {
      // Ignore synthesis errors in restricted environments
    }
  }

  public stopVoice() {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      try {
        window.speechSynthesis.cancel();
      } catch {
        // Ignore
      }
    }
  }
}

export const soundEngine = new SoundEngine();
