// Sound: tiny procedural WebAudio blips for plant, water, harvest and the
// end-of-day chime. No audio files, no network; silence when audio is off.
export function makeSound() {
  const sound = {
    context: null,
    enabled: true,
    ensure: function ensureAudio() {
      if (sound.context === null && typeof window !== 'undefined' && window.AudioContext !== undefined) {
        const created = new window.AudioContext();
        sound.context = created;
      }
      if (sound.context !== null && sound.context.state === 'suspended') {
        sound.context.resume();
      }
      const ready = sound.context;
      return ready;
    },
    tone: function playTone(freq, seconds, type) {
      if (sound.enabled === false) {
        const skipped = undefined;
        return skipped;
      }
      const ctx = sound.ensure();
      if (ctx === null) {
        const skipped = undefined;
        return skipped;
      }
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type || 'sine';
      osc.frequency.value = freq;
      gain.gain.setValueAtTime(0.12, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + seconds);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + seconds);
      const done = undefined;
      return done;
    },
    plant: function plantSound() { sound.tone(520, 0.12, 'triangle'); },
    water: function waterSound() { sound.tone(340, 0.2, 'sine'); sound.tone(280, 0.25, 'sine'); },
    harvest: function harvestSound() { sound.tone(660, 0.12, 'triangle'); sound.tone(880, 0.18, 'triangle'); },
    hybrid: function hybridSound() { sound.tone(523, 0.12, 'triangle'); sound.tone(659, 0.12, 'triangle'); sound.tone(784, 0.22, 'triangle'); },
    frost: function frostSound() { sound.tone(220, 0.4, 'sine'); },
    day: function daySound() { sound.tone(440, 0.15, 'sine'); sound.tone(554, 0.2, 'sine'); },
  };
  return sound;
}
