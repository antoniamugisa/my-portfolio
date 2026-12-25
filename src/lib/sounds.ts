/** Small interface sounds, generated in the browser so there are no audio files to load. */

let context: AudioContext | undefined;

function tone(ctx: AudioContext, start: number, from: number, to: number, seconds: number, volume: number) {
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = 'sine';
  osc.frequency.setValueAtTime(from, start);
  osc.frequency.exponentialRampToValueAtTime(to, start + seconds);
  gain.gain.setValueAtTime(0.0001, start);
  gain.gain.exponentialRampToValueAtTime(volume, start + 0.004);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + seconds);
  osc.connect(gain).connect(ctx.destination);
  osc.start(start);
  osc.stop(start + seconds);
}

const sounds = {
  /** A soft tap. */
  menu: (ctx: AudioContext, now: number) => tone(ctx, now, 720, 480, 0.06, 0.06),
  /** Two rising notes. */
  project: (ctx: AudioContext, now: number) => {
    tone(ctx, now, 523, 523, 0.16, 0.05);
    tone(ctx, now + 0.07, 784, 784, 0.26, 0.05);
  },
  /** Three low notes climbing, like working your way up. */
  work: (ctx: AudioContext, now: number) => {
    tone(ctx, now, 392, 392, 0.14, 0.05);
    tone(ctx, now + 0.08, 523, 523, 0.16, 0.05);
    tone(ctx, now + 0.16, 659, 659, 0.32, 0.045);
  },
  /** The project notes in reverse, slower, like settling in to read. */
  essay: (ctx: AudioContext, now: number) => {
    tone(ctx, now, 784, 784, 0.18, 0.045);
    tone(ctx, now + 0.1, 523, 523, 0.34, 0.05);
  },
  /** Two quick taps, in the rhythm of a shutter. */
  photo: (ctx: AudioContext, now: number) => {
    tone(ctx, now, 1046, 784, 0.05, 0.05);
    tone(ctx, now + 0.08, 784, 523, 0.09, 0.05);
  },
};

/** Call from a click, since browsers block audio until the visitor interacts. */
export function playSound(name: keyof typeof sounds) {
  if (!window.AudioContext) return;
  context ??= new AudioContext();
  const ctx = context;
  const play = () => sounds[name](ctx, ctx.currentTime);
  if (ctx.state === 'running') play();
  else ctx.resume().then(play, () => {});
}
