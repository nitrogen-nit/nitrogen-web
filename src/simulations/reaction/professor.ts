import { EXPERIMENTS, type Experiment } from './reactionData';
import { BLAST_AT } from './reactionEngine';

/** Tâm trạng của nhà bác học; mỗi tâm trạng là một nét mặt và một cử chỉ tay. */
export type Mood =
  | 'sly' | 'focus' | 'curious' | 'amazed' | 'laugh' | 'terror'
  | 'dazed' | 'waiting' | 'puzzled' | 'disgust' | 'dazzled' | 'proud' | 'comfort';

interface Beat {
  mood: Mood;
  /** Nhiều câu cho cùng một nhịp, để các thí nghiệm liền nhau không nói giống hệt nhau. */
  lines: string[];
}

const BEATS = {
  ask: {
    mood: 'sly',
    lines: [
      'Em đoán thử xem, chuyện gì sắp xảy ra?',
      'Đoán trước đã, rồi ta cho em tự tay làm!',
      'Nào, cái gì sẽ xảy ra đây?',
    ],
  },
  watch: {
    mood: 'focus',
    lines: ['Quan sát thật kĩ nhé…', 'Suỵt! Đừng chớp mắt đấy.', 'Từ từ thôi… tay ta hơi run.'],
  },
  begin: {
    mood: 'curious',
    lines: [
      'Bắt đầu rồi! Nhìn các hạt bên cạnh kìa!',
      'Ồ! Có gì đó đang xảy ra!',
      'Kìa kìa! Các hạt đang va vào nhau!',
    ],
  },
  wow: {
    mood: 'amazed',
    lines: [
      'Tuyệt vời! Đúng như ta tính toán!',
      'Đẹp quá! Ta yêu hóa học!',
      'Ha ha! Ta đúng là thiên tài!',
    ],
  },
  bright: {
    mood: 'dazzled',
    lines: ['Chói quá! May mà ta có kính bảo hộ!'],
  },
  smell: {
    mood: 'disgust',
    lines: ['Eo ôi, mùi gì thế này! Mở cửa sổ ra!', 'Phù! Khí này hăng quá!'],
  },
  blast: { mood: 'terror', lines: ['Á á á! Lùi lại!', 'Ối trời ơi! Nằm xuống!'] },
  dazed: { mood: 'dazed', lines: ['Khụ khụ… Ta vẫn ổn. Chắc vậy.'] },
  laugh: { mood: 'laugh', lines: ['Ha ha ha! Làm lại, làm lại đi!'] },
  waiting: { mood: 'waiting', lines: ['Đợi chút… sắp rồi…', 'Hừm… sao lâu thế nhỉ?'] },
  puzzled: { mood: 'puzzled', lines: ['Ơ, chẳng có gì cả?', 'Kì lạ… im re luôn này.'] },
  right: {
    mood: 'proud',
    lines: [
      'Đoán trúng phóc! Phòng lab này cần người như em!',
      'Chính xác! Em đọc được suy nghĩ của ta à?',
      'Giỏi lắm! Mai em làm trợ lí cho ta nhé!',
    ],
  },
  wrong: {
    mood: 'comfort',
    lines: [
      'Đoán trượt rồi, nhưng nhà khoa học nào chẳng có lúc sai!',
      'Chưa đúng, nhưng giờ thì em nhớ mãi rồi!',
    ],
  },
  noGuess: {
    mood: 'sly',
    lines: ['Thấy chưa? Lần sau thử đoán trước xem!'],
  },
} satisfies Record<string, Beat>;

type BeatName = keyof typeof BEATS;

/** Thí nghiệm sinh ra khí có mùi khó chịu. */
const SMELLY = new Set(['s-o2', 'nh4cl-naoh', 'nh3-hcl', 'cu-hno3', 'h2so4-cu', 'cl2-nabr', 'cl2-ki', 'so2-br2']);
/** Thí nghiệm có ánh sáng chói. */
const BRIGHT = new Set(['mg-o2', 'fe-o2']);

function variant(beat: Beat, experiment: Experiment): Performance {
  return { line: beat.lines[EXPERIMENTS.indexOf(experiment) % beat.lines.length], mood: beat.mood };
}

function beatAt(experiment: Experiment, progress: number, guess: string | null): BeatName {
  if (progress >= 1) {
    return guess === null ? 'noGuess' : guess === experiment.title ? 'right' : 'wrong';
  }
  const blastAt = BLAST_AT[experiment.effect];
  if (blastAt !== undefined && progress > blastAt) {
    const since = progress - blastAt;
    if (experiment.effect === 'explosion') {
      return since < 0.18 ? 'blast' : since < 0.36 ? 'dazed' : 'laugh';
    }
    return since < 0.26 ? 'blast' : 'laugh';
  }
  if (progress < 0.24) {
    return 'watch';
  }
  if (experiment.effect === 'none') {
    return progress < 0.6 ? 'waiting' : 'puzzled';
  }
  if (progress < 0.5) {
    return 'begin';
  }
  return SMELLY.has(experiment.id) ? 'smell' : BRIGHT.has(experiment.id) ? 'bright' : 'wow';
}

export interface Performance {
  line: string;
  mood: Mood;
}

/** `isReady`: học sinh đã đoán xong. Câu giới thiệu hay lộ kết quả nên chỉ nói sau lúc đó. */
export function performanceAt(
  experiment: Experiment,
  progress: number,
  guess: string | null,
  isReady = true,
): Performance {
  if (progress === 0) {
    return isReady ? { line: experiment.quip, mood: 'sly' } : variant(BEATS.ask, experiment);
  }
  return variant(BEATS[beatAt(experiment, progress, guess)], experiment);
}

/** Mọi câu nhà bác học có thể nói; mỗi câu có một file giọng đọc. */
export const ALL_LINES: string[] = [
  ...EXPERIMENTS.map((item) => item.quip),
  ...Object.values(BEATS).flatMap((beat: Beat) => beat.lines),
];

/** Tên file giọng đọc suy từ nội dung câu, nên sửa lời thoại là biết ngay file cũ không còn khớp. */
export function voiceId(line: string): string {
  let hash = 0x811c9dc5;
  for (const char of line) {
    hash = Math.imul(hash ^ (char.codePointAt(0) ?? 0), 0x01000193) >>> 0;
  }
  return hash.toString(16).padStart(8, '0');
}
