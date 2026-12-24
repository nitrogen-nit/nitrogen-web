import type { Experiment } from './reactionData';
import { chemicalsOf } from './reactionData';
import { voiceId } from './professor';
import { ADD_START, BLAST_AT } from './reactionEngine';

type Cue = 'pour' | 'drop' | 'plop' | 'fizz' | 'boom' | 'sizzle' | 'chime' | 'flame';

/** Đang tạm tắt giọng nói: ông bác học chỉ mấp máy miệng. Đổi thành true để bật lại. */
export const VOICE_ENABLED: boolean = false;

const VOICES = import.meta.glob<string>('./voice/*.mp3', { query: '?url', import: 'default', eager: true });
const EFFECT_VOLUME = 0.5;
/** Tiếng thí nghiệm nhỏ lại khi nhà bác học đang nói. */
const DUCKED_VOLUME = 0.18;

export function voiceUrl(line: string): string | undefined {
  return VOICES[`./voice/${voiceId(line)}.mp3`];
}

/** Âm thanh tổng hợp bằng Web Audio; riêng giọng nói là file ghi sẵn. */
export class LabSound {
  private context: AudioContext | null = null;
  private master: GainNode | null = null;
  private noise: AudioBuffer | null = null;
  private analyser: AnalyserNode | null = null;
  private samples = new Float32Array(512);
  private speech: AudioBufferSourceNode | null = null;
  /** Tăng mỗi lần đổi câu, để câu cũ tải xong muộn không chen vào. */
  private turn = 0;
  private mimeUntil = 0;

  /** Phải gọi từ một thao tác bấm của người dùng thì trình duyệt mới cho phát tiếng. */
  unlock(): void {
    if (!this.context) {
      this.context = new AudioContext();
      this.master = this.context.createGain();
      this.master.gain.value = EFFECT_VOLUME;
      this.master.connect(this.context.destination);
      this.analyser = this.context.createAnalyser();
      this.analyser.fftSize = this.samples.length;
      this.analyser.connect(this.context.destination);
      const length = this.context.sampleRate * 2;
      this.noise = this.context.createBuffer(1, length, this.context.sampleRate);
      const data = this.noise.getChannelData(0);
      for (let i = 0; i < length; i += 1) {
        data[i] = Math.random() * 2 - 1;
      }
    }
    void this.context.resume();
  }

  pause(): void {
    void this.context?.suspend();
  }

  dispose(): void {
    this.hush();
    void this.context?.close();
    this.context = null;
  }

  /** Đọc một câu thoại. Không làm gì nếu trình duyệt chưa cho phép phát tiếng. */
  async speak(line: string): Promise<void> {
    this.hush();
    const { context, analyser, master, turn } = this;
    const url = voiceUrl(line);
    if (!context || !analyser || !master || !url) {
      return;
    }
    let buffer: AudioBuffer;
    try {
      const response = await fetch(url);
      buffer = await context.decodeAudioData(await response.arrayBuffer());
    } catch {
      // Mất mạng thì vẫn còn chữ trong bong bóng thoại.
      return;
    }
    if (turn !== this.turn) {
      return;
    }
    void context.resume();
    const source = context.createBufferSource();
    source.buffer = buffer;
    source.connect(analyser);
    source.onended = () => {
      if (this.speech === source) {
        this.speech = null;
        master.gain.setTargetAtTime(EFFECT_VOLUME, context.currentTime, 0.12);
      }
    };
    master.gain.setTargetAtTime(DUCKED_VOLUME, context.currentTime, 0.05);
    this.speech = source;
    source.start();
  }

  /** Chỉ mấp máy miệng, dùng khi đang tắt tiếng. */
  mime(line: string): void {
    this.hush();
    this.mimeUntil = performance.now() + line.length * 65;
  }

  /** Ngừng nói. */
  hush(): void {
    this.turn += 1;
    this.mimeUntil = 0;
    const { speech, context, master } = this;
    this.speech = null;
    speech?.stop();
    if (context && master) {
      master.gain.setTargetAtTime(EFFECT_VOLUME, context.currentTime, 0.12);
    }
  }

  /** Độ lớn giọng nói lúc này, 0 → 1. */
  voiceLevel(): number {
    if (this.speech && this.analyser && this.context?.state === 'running') {
      this.analyser.getFloatTimeDomainData(this.samples);
      const power = this.samples.reduce((sum, value) => sum + value * value, 0) / this.samples.length;
      return Math.min(1, Math.sqrt(power) * 2.6);
    }
    const now = performance.now();
    return now < this.mimeUntil ? Math.abs(Math.sin(now / 75) * Math.sin(now / 210)) * 0.8 : 0;
  }

  /** Dừng ngay mọi tiếng đang ngân, dùng khi đổi thí nghiệm. */
  silence(): void {
    this.dispose();
  }

  private hiss(seconds: number, volume: number, from: number, to: number, type: BiquadFilterType): void {
    const { context, master, noise } = this;
    if (!context || !master || !noise) {
      return;
    }
    const now = context.currentTime;
    const source = context.createBufferSource();
    source.buffer = noise;
    source.loop = true;
    const filter = context.createBiquadFilter();
    filter.type = type;
    filter.frequency.setValueAtTime(from, now);
    filter.frequency.exponentialRampToValueAtTime(to, now + seconds);
    const gain = context.createGain();
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(volume, now + Math.min(0.15, seconds * 0.1));
    gain.gain.exponentialRampToValueAtTime(0.0001, now + seconds);
    source.connect(filter).connect(gain).connect(master);
    source.start(now);
    source.stop(now + seconds);
  }

  private tone(from: number, to: number, delay: number, seconds: number, volume: number): void {
    const { context, master } = this;
    if (!context || !master) {
      return;
    }
    const start = context.currentTime + delay;
    const oscillator = context.createOscillator();
    oscillator.frequency.setValueAtTime(from, start);
    oscillator.frequency.exponentialRampToValueAtTime(to, start + seconds);
    const gain = context.createGain();
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.exponentialRampToValueAtTime(volume, start + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + seconds);
    oscillator.connect(gain).connect(master);
    oscillator.start(start);
    oscillator.stop(start + seconds);
  }

  play(cue: Cue): void {
    switch (cue) {
      case 'pour':
        this.hiss(1.6, 0.1, 700, 1500, 'bandpass');
        for (let i = 0; i < 9; i += 1) {
          this.tone(320 + i * 38, 520 + i * 45, 0.1 + i * 0.16, 0.09, 0.07);
        }
        break;
      case 'drop':
        this.tone(620, 180, 0.9, 0.16, 0.25);
        break;
      case 'plop':
        this.tone(620, 180, 0.38, 0.16, 0.25);
        break;
      case 'fizz':
        this.hiss(6, 0.055, 5200, 3600, 'highpass');
        for (let i = 0; i < 46; i += 1) {
          const pitch = 500 + Math.random() * 1100;
          this.tone(pitch, pitch * 1.6, Math.random() * 5.6, 0.05, 0.035);
        }
        break;
      case 'sizzle':
        this.hiss(5, 0.13, 3200, 1800, 'bandpass');
        break;
      case 'flame':
        this.hiss(6, 0.16, 260, 420, 'lowpass');
        break;
      case 'boom':
        this.hiss(2.4, 0.9, 1800, 60, 'lowpass');
        this.tone(120, 32, 0, 1.3, 0.9);
        break;
      case 'chime':
        [523, 659, 784].forEach((pitch, i) => this.tone(pitch, pitch, i * 0.11, 0.55, 0.14));
        break;
    }
  }
}

export function cuesFor(experiment: Experiment): { at: number; cue: Cue }[] {
  const { effect } = experiment;
  const { form } = chemicalsOf(experiment).additive;
  const cues: { at: number; cue: Cue }[] = [];
  if (form === 'solution' || form === 'powder') {
    cues.push({ at: ADD_START, cue: 'pour' });
  } else if (form === 'gas') {
    cues.push({ at: ADD_START + 0.04, cue: 'fizz' });
  } else if (form !== 'wire') {
    cues.push({ at: ADD_START, cue: 'drop' });
  }
  if (effect === 'gas' || effect === 'float' || effect === 'foam') {
    cues.push({ at: 0.26, cue: 'fizz' });
  }
  if (effect === 'carbon' || effect === 'boil' || experiment.id === 'k-h2o') {
    cues.push({ at: 0.32, cue: 'sizzle' });
  }
  if (effect === 'flame' || effect === 'burn') {
    cues.push({ at: 0.14, cue: 'flame' });
  }
  const blastAt = BLAST_AT[effect];
  if (blastAt !== undefined && effect !== 'boil') {
    cues.push({ at: blastAt, cue: 'boom' });
  }
  cues.push({ at: 1, cue: 'chime' });
  return cues;
}
