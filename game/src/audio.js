// Lullock's sound, all synthesized: a low ambient hum that quiets as the stars settle,
// a soft chime when one comes home, and a breath tone that swells with the breathing
// cue. Nothing is loaded from a file, and every gain moves on a slow ramp, never a jump.

import { AUDIO } from './config.js';
import { PHASE_BREATHING, breathState } from './world.js';

// The chime climbs this quiet pentatonic ladder, one step per settled star.
const CHIME_STEPS = [0, 3, 5, 7, 10, 12, 15, 17];
const CHIME_BASE_HZ = 523.25;

export class AudioEngine {
  constructor() {
    this.context = null;
    this.master = null;
    this.humGain = null;
    this.breathGain = null;
    this.breathOscillator = null;
    this.started = false;
  }

  /** Build the graph on the first user gesture; browsers forbid sound before one. */
  ensure() {
    if (this.started) return;
    try {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      if (!AudioContext) return;
      this.context = new AudioContext();
      this.master = this.context.createGain();
      this.master.gain.value = 1;
      this.master.connect(this.context.destination);
      this.startHum();
      this.startBreathTone();
      this.started = true;
    } catch {
      // Sound is a kindness, not a requirement: silence never breaks the game.
      this.context = null;
    }
  }

  /** Two detuned sines through a low-pass filter: the room's quiet hum. */
  startHum() {
    const filter = this.context.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 420;
    this.humGain = this.context.createGain();
    this.humGain.gain.value = 0;
    this.humGain.connect(filter);
    filter.connect(this.master);
    for (const [frequency, detune] of [
      [AUDIO.humBaseHz, -4],
      [AUDIO.humFifthHz, 3],
    ]) {
      const oscillator = this.context.createOscillator();
      oscillator.type = 'sine';
      oscillator.frequency.value = frequency;
      oscillator.detune.value = detune;
      oscillator.connect(this.humGain);
      oscillator.start();
    }
    this.humGain.gain.setTargetAtTime(AUDIO.humGain, this.context.currentTime, 1.5);
  }

  /** The breath tone, silent until the breathing cue swells it. */
  startBreathTone() {
    this.breathGain = this.context.createGain();
    this.breathGain.gain.value = 0;
    this.breathGain.connect(this.master);
    this.breathOscillator = this.context.createOscillator();
    this.breathOscillator.type = 'sine';
    this.breathOscillator.frequency.value = 220;
    this.breathOscillator.connect(this.breathGain);
    this.breathOscillator.start();
  }

  /** Called every frame: the hum quiets with progress, the breath tone follows the cue. */
  update(world) {
    if (!this.started || !this.context) return;
    const now = this.context.currentTime;
    const progress = world.motes.filter((mote) => mote.settled).length / world.motes.length;
    const humTarget = AUDIO.humGain * (1 - AUDIO.humQuietByEnd * progress);
    this.humGain.gain.setTargetAtTime(humTarget, now, 1.2);
    const breath = breathState(world);
    const inCue = world.phase === PHASE_BREATHING && breath.stage !== 'lead';
    const breathTarget = inCue ? AUDIO.breathGain * (0.3 + 0.7 * breath.scale) : 0;
    this.breathGain.gain.setTargetAtTime(breathTarget, now, 0.8);
  }

  /** One soft pluck when a star comes home, quieter as the room dims. */
  chime(settledIndex, progress) {
    if (!this.started || !this.context) return;
    const step = CHIME_STEPS[Math.min(settledIndex, CHIME_STEPS.length - 1)];
    const frequency = CHIME_BASE_HZ * Math.pow(2, step / 12);
    const now = this.context.currentTime;
    const gain = this.context.createGain();
    const peak = AUDIO.chimeGain * (1 - 0.5 * progress);
    gain.gain.setValueAtTime(0, now);
    gain.gain.linearRampToValueAtTime(peak, now + 0.03);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 2.2);
    const oscillator = this.context.createOscillator();
    oscillator.type = 'sine';
    oscillator.frequency.value = frequency;
    oscillator.connect(gain);
    gain.connect(this.master);
    oscillator.start(now);
    oscillator.stop(now + 2.3);
  }
}
