import type { SwitchProfile } from '../types';

class MechanicalAudioEngine {
  private ctx: AudioContext | null = null;
  private noiseBuffer: AudioBuffer | null = null;

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }
    if (!this.noiseBuffer && this.ctx) {
      const sampleRate = this.ctx.sampleRate;
      const length = Math.floor(sampleRate * 0.045);
      const buffer = this.ctx.createBuffer(1, length, sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < length; i += 1) {
        data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (sampleRate * 0.008));
      }
      this.noiseBuffer = buffer;
    }
    return this.ctx;
  }

  playKeyPress(profile: SwitchProfile, isSpaceOrEnter = false): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.noiseBuffer) return;

    const now = ctx.currentTime;
    const pitchScale = isSpaceOrEnter ? 0.78 : 0.94 + Math.random() * 0.12;

    // 1. Short filtered noise burst simulating keycap bottom-out
    const noise = ctx.createBufferSource();
    noise.buffer = this.noiseBuffer;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    if (profile === 'clicky') {
      filter.frequency.value = 3400 * pitchScale;
      filter.Q.value = 2.4;
    } else if (profile === 'tactile') {
      filter.frequency.value = 1450 * pitchScale;
      filter.Q.value = 1.6;
    } else {
      filter.frequency.value = 920 * pitchScale;
      filter.Q.value = 1.2;
    }

    const noiseGain = ctx.createGain();
    noiseGain.gain.setValueAtTime(profile === 'linear' ? 0.11 : 0.16, now);
    noiseGain.gain.exponentialRampToValueAtTime(0.001, now + 0.032);

    noise.connect(filter);
    filter.connect(noiseGain);
    noiseGain.connect(ctx.destination);
    noise.start(now);

    // 2. Low-mid housing "thock" body resonance
    const osc = ctx.createOscillator();
    osc.type = profile === 'clicky' ? 'triangle' : 'sine';
    const baseFreq = profile === 'clicky' ? 320 : profile === 'tactile' ? 190 : 150;
    osc.frequency.setValueAtTime(baseFreq * pitchScale, now);
    osc.frequency.exponentialRampToValueAtTime(62 * pitchScale, now + 0.038);

    const oscGain = ctx.createGain();
    oscGain.gain.setValueAtTime(isSpaceOrEnter ? 0.16 : 0.11, now);
    oscGain.gain.exponentialRampToValueAtTime(0.001, now + 0.042);

    osc.connect(oscGain);
    oscGain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.045);

    // 3. Extra crisp click jacket snap for clicky switches
    if (profile === 'clicky') {
      const clickOsc = ctx.createOscillator();
      clickOsc.type = 'square';
      clickOsc.frequency.setValueAtTime(2600 * pitchScale, now);
      clickOsc.frequency.exponentialRampToValueAtTime(1100 * pitchScale, now + 0.012);

      const clickGain = ctx.createGain();
      clickGain.gain.setValueAtTime(0.045, now);
      clickGain.gain.exponentialRampToValueAtTime(0.001, now + 0.014);

      clickOsc.connect(clickGain);
      clickGain.connect(ctx.destination);
      clickOsc.start(now);
      clickOsc.stop(now + 0.016);
    }
  }

  playError(): void {
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(165, now);
    osc.frequency.exponentialRampToValueAtTime(105, now + 0.09);

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 650;

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.09, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.095);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.1);
  }

  playSuccess(): void {
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      osc.type = 'triangle';
      const start = now + idx * 0.065;
      osc.frequency.setValueAtTime(freq, start);

      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.001, start);
      gain.gain.linearRampToValueAtTime(0.09, start + 0.012);
      gain.gain.exponentialRampToValueAtTime(0.001, start + 0.24);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(start);
      osc.stop(start + 0.26);
    });
  }
}

export const audioEngine = new MechanicalAudioEngine();
