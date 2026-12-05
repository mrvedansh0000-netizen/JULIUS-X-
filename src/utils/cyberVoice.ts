// Studio-grade Web Audio synth ignition & UI feedback (no robotic TTS voice)

export function playJuliusVoice(): void {
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;

    const ctx = new AudioCtx();
    const now = ctx.currentTime;

    // Master compressor for punchy, clean, distortion-free sound
    const comp = ctx.createDynamicsCompressor();
    comp.threshold.setValueAtTime(-14, now);
    comp.ratio.setValueAtTime(6, now);
    comp.connect(ctx.destination);

    // Layer 1: Deep warm sub-bass drop (110Hz -> 38Hz)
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

    // Layer 2: Futuristic turbine spin-up filter sweep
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

    // Layer 3: Crystalline power-on chord chime (A3 + E4 + A4 + C#5)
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
