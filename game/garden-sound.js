export class GardenSound {
  constructor() { this.enabled = false; this.context = null; }
  toggle() {
    this.enabled = !this.enabled;
    if (this.enabled) {
      this.context ??= new (window.AudioContext || window.webkitAudioContext)();
      this.context.resume();
      this.play('day');
    }
    return this.enabled;
  }
  play(kind) {
    if (!this.enabled || !this.context) return;
    const melodies = { plant: [392, 523], water: [587, 392, 294], harvest: [523, 659, 784], delivery: [392, 523, 659, 784, 1046], day: [330, 440, 523, 659], error: [180] };
    const notes = melodies[kind] || melodies.plant;
    notes.forEach((frequency, index) => {
      const start = this.context.currentTime + index * .075;
      const oscillator = this.context.createOscillator();
      const gain = this.context.createGain();
      oscillator.type = kind === 'water' ? 'sine' : 'triangle';
      oscillator.frequency.value = frequency;
      gain.gain.setValueAtTime(0, start);
      gain.gain.linearRampToValueAtTime(.075, start + .012);
      gain.gain.exponentialRampToValueAtTime(.001, start + .24);
      oscillator.connect(gain).connect(this.context.destination);
      oscillator.start(start);
      oscillator.stop(start + .25);
    });
  }
}
