import { download } from './recordings.js';

// The bank is already little-endian 16-bit PCM. The first clip is stereo,
// the following footfalls and bird calls are mono.
export function readBank(bytes, create) {
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.length);
  const rate = view.getUint32(0, true), steps = view.getUint32(4, true), birds = view.getUint32(8, true);
  let offset = 12;
  function next(channels) {
    const length = view.getUint32(offset, true);
    offset += 4;
    const samples = new Int16Array(bytes.buffer, bytes.byteOffset + offset, length / 2);
    offset += length;
    const clip = create(channels, samples.length / channels, rate);
    for (let c = 0; c < channels; c++) {
      const data = clip.getChannelData(c);
      for (let i = 0; i < data.length; i++) data[i] = samples[channels * i + c] / 32768;
    }
    return clip;
  }
  const bank = { wind: next(2), steps: Array.from({ length: steps }, () => next(1)),
    birds: Array.from({ length: birds }, () => next(1)) };
  if (offset !== bytes.length) throw Error('Invalid sound bank');
  return bank;
}

export class Sound {
  seed = 8841;
  stride = 0.39;
  nextBird = 2.5;

  constructor(muted) { this.muted = muted; }

  async start() {
    if (this.muted || this.failed) return;
    try {
      if (!this.context) {
        this.context = new AudioContext();
        this.loading = download('sounds.puu').then(bytes =>
          readBank(bytes, (...args) => this.context.createBuffer(...args)));
      }
      await this.context.resume();
      this.bank = await this.loading;
      if (!this.wind && !this.muted) this.wind = this.play(this.bank.wind, -20, 1, true);
    } catch (error) {
      this.muted = this.failed = true;
      console.warn('Forest sounds unavailable', error);
    }
  }

  toggle() {
    this.muted = !this.muted;
    if (this.muted) this.context?.suspend();
    else this.start();
  }

  play(clip, db, pitch, loop = false) {
    const player = this.context.createBufferSource(), gain = this.context.createGain();
    player.buffer = clip;
    player.loop = loop;
    player.playbackRate.value = pitch;
    gain.gain.value = 10 ** (db / 20);
    player.connect(gain).connect(this.context.destination);
    player.start();
    return player;
  }

  random() {
    this.seed = (Math.imul(this.seed, 1664525) + 1013904223) >>> 0;
    return this.seed / 4294967296;
  }

  choose(clips, db) {
    const clip = clips[Math.floor(this.random() * clips.length)];
    this.play(clip, db - 2 + this.random() * 3, 0.9 + this.random() * 0.16);
  }

  advance(dt, distance) {
    if (this.muted || !this.wind) return;
    this.stride -= distance;
    if (this.stride <= 0) {
      this.stride += distance > 2.7 * dt ? 1.22 : 0.87;
      this.choose(this.bank.steps, -18);
    }
    this.nextBird -= dt;
    if (this.nextBird <= 0) {
      this.nextBird = 6.5 + this.random() * 8.5;
      this.choose(this.bank.birds, -32);
    }
  }
}
