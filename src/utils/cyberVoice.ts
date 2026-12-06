// Studio-grade Web Audio cinematic theater sound engine (no robotic TTS voice)

export function playJuliusVoice(): void {
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;

    const ctx = new AudioCtx();
    const now = ctx.currentTime;

    const comp = ctx.createDynamicsCompressor();
    comp.threshold.setValueAtTime(-14, now);
    comp.ratio.setValueAtTime(6, now);
    comp.connect(ctx.destination);

    // Layer 1: Deep warm sub-bass drop
    const sub = ctx.createOscillator();
    const subGain = ctx.createGain();
    sub.type = 'sine';
    sub.frequency.setValueAtTime(112, now);
    sub.frequency.exponentialRampToValueAtTime(38, now + 0.52);
    subGain.gain.setValueAtTime(0.001, now);
    subGain.gain.linearRampToValueAtTime(0.42, now + 0.035);
    subGain.gain.exponentialRampToValueAtTime(0.001, now + 0.68);
    sub.connect(subGain);
    subGain.connect(comp);
    sub.start(now);
    sub.stop(now + 0.72);

    // Layer 2: Crisp turbine sweep
    const turbine = ctx.createOscillator();
    const turbineFilter = ctx.createBiquadFilter();
    const turbineGain = ctx.createGain();
    turbine.type = 'triangle';
    turbine.frequency.setValueAtTime(140, now);
    turbine.frequency.exponentialRampToValueAtTime(560, now + 0.32);
    turbineFilter.type = 'lowpass';
    turbineFilter.frequency.setValueAtTime(320, now);
    turbineFilter.frequency.exponentialRampToValueAtTime(2400, now + 0.28);
    turbineGain.gain.setValueAtTime(0.001, now);
    turbineGain.gain.linearRampToValueAtTime(0.16, now + 0.06);
    turbineGain.gain.exponentialRampToValueAtTime(0.001, now + 0.44);
    turbine.connect(turbineFilter);
    turbineFilter.connect(turbineGain);
    turbineGain.connect(comp);
    turbine.start(now);
    turbine.stop(now + 0.46);

    // Layer 3: Crystalline power-on chord chime
    const chordFreqs = [220, 329.63, 440, 554.37];
    chordFreqs.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      const startOffset = 0.14 + idx * 0.045;
      osc.type = idx % 2 === 0 ? 'sine' : 'triangle';
      osc.frequency.setValueAtTime(freq, now + startOffset);
      osc.frequency.exponentialRampToValueAtTime(freq * 1.005, now + startOffset + 0.45);

      gain.gain.setValueAtTime(0.001, now + startOffset);
      gain.gain.linearRampToValueAtTime(0.085, now + startOffset + 0.025);
      gain.gain.exponentialRampToValueAtTime(0.001, now + startOffset + 0.62);

      osc.connect(gain);
      gain.connect(comp);
      osc.start(now + startOffset);
      osc.stop(now + startOffset + 0.65);
    });
  } catch {
    // Ignore audio context restrictions before user gesture
  }
}

export function playDiabloIgnition(): void {
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;

    const ctx = new AudioCtx();
    const now = ctx.currentTime;

    const sub = ctx.createOscillator();
    const subGain = ctx.createGain();
    sub.type = 'sawtooth';
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(180, now);
    filter.frequency.exponentialRampToValueAtTime(920, now + 0.24);
    filter.frequency.exponentialRampToValueAtTime(160, now + 0.55);

    sub.frequency.setValueAtTime(75, now);
    sub.frequency.exponentialRampToValueAtTime(150, now + 0.18);
    sub.frequency.exponentialRampToValueAtTime(48, now + 0.55);

    subGain.gain.setValueAtTime(0.001, now);
    subGain.gain.linearRampToValueAtTime(0.2, now + 0.04);
    subGain.gain.exponentialRampToValueAtTime(0.001, now + 0.58);

    sub.connect(filter);
    filter.connect(subGain);
    subGain.connect(ctx.destination);
    sub.start(now);
    sub.stop(now + 0.6);
  } catch {
    // Ignore audio context restrictions
  }
}

// Cinematic theater boot slam + metallic lock sting for the UNLOCK launch sequence
export function playUnlockImpact(): void {
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;

    const ctx = new AudioCtx();
    const now = ctx.currentTime;

    const comp = ctx.createDynamicsCompressor();
    comp.threshold.setValueAtTime(-12, now);
    comp.ratio.setValueAtTime(8, now);
    comp.connect(ctx.destination);

    // 1. Pre-impact tension riser (0.0s -> 0.42s)
    const riser = ctx.createOscillator();
    const riserFilter = ctx.createBiquadFilter();
    const riserGain = ctx.createGain();
    riser.type = 'sawtooth';
    riser.frequency.setValueAtTime(55, now);
    riser.frequency.exponentialRampToValueAtTime(220, now + 0.42);
    riserFilter.type = 'lowpass';
    riserFilter.frequency.setValueAtTime(180, now);
    riserFilter.frequency.exponentialRampToValueAtTime(2800, now + 0.42);
    riserGain.gain.setValueAtTime(0.001, now);
    riserGain.gain.exponentialRampToValueAtTime(0.22, now + 0.40);
    riserGain.gain.exponentialRampToValueAtTime(0.001, now + 0.46);
    riser.connect(riserFilter);
    riserFilter.connect(riserGain);
    riserGain.connect(comp);
    riser.start(now);
    riser.stop(now + 0.48);

    // 2. Massive 808 Theater Slam on "UNLOCK" reveal (0.42s -> 1.45s)
    const slam = ctx.createOscillator();
    const slamGain = ctx.createGain();
    slam.type = 'sine';
    slam.frequency.setValueAtTime(145, now + 0.42);
    slam.frequency.exponentialRampToValueAtTime(34, now + 0.92);
    slamGain.gain.setValueAtTime(0.001, now + 0.42);
    slamGain.gain.linearRampToValueAtTime(0.65, now + 0.44);
    slamGain.gain.exponentialRampToValueAtTime(0.001, now + 1.48);
    slam.connect(slamGain);
    slamGain.connect(comp);
    slam.start(now + 0.42);
    slam.stop(now + 1.5);

    // 3. Punchy Brass/Fifth Harmonic Fanfare (D3 + A3 + D4 + F#4)
    const fanfare = [146.83, 220.0, 293.66, 369.99, 587.33];
    fanfare.forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const filter = ctx.createBiquadFilter();
      const g = ctx.createGain();
      const t0 = 0.43 + i * 0.035;
      osc.type = i < 2 ? 'sawtooth' : 'triangle';
      osc.frequency.setValueAtTime(freq, now + t0);
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(2200, now + t0);
      filter.frequency.exponentialRampToValueAtTime(650, now + t0 + 0.9);
      g.gain.setValueAtTime(0.001, now + t0);
      g.gain.linearRampToValueAtTime(0.09, now + t0 + 0.025);
      g.gain.exponentialRampToValueAtTime(0.001, now + t0 + 1.0);
      osc.connect(filter);
      filter.connect(g);
      g.connect(comp);
      osc.start(now + t0);
      osc.stop(now + t0 + 1.05);
    });
  } catch {
    // Ignore audio context restrictions
  }
}
