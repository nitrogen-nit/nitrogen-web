import { EXPERIMENTS } from './reactionData';

const STORAGE_KEY = 'nitrogen.lab.progress.v1';

export interface LabProgress {
  /** Thí nghiệm đã xem hết. */
  seen: string[];
  /** Thí nghiệm đoán đúng ngay lần đầu. */
  correct: string[];
}

const EMPTY: LabProgress = { seen: [], correct: [] };

const RANKS = [
  { from: 0, title: 'Người mới' },
  { from: 5, title: 'Phụ tá phòng lab' },
  { from: 15, title: 'Nhà hóa học trẻ' },
  { from: 35, title: 'Bậc thầy phản ứng' },
  { from: EXPERIMENTS.length, title: 'Nhà bác học điên' },
];

export function rankFor(seen: number): { title: string; next: { from: number; title: string } | null } {
  const index = RANKS.filter((rank) => seen >= rank.from).length - 1;
  return { title: RANKS[index].title, next: RANKS[index + 1] ?? null };
}

function onlyKnown(value: unknown): string[] {
  return Array.isArray(value) ? EXPERIMENTS.map((item) => item.id).filter((id) => value.includes(id)) : [];
}

export function loadLabProgress(): LabProgress {
  try {
    const raw = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? 'null') as Partial<LabProgress> | null;
    return raw ? { seen: onlyKnown(raw.seen), correct: onlyKnown(raw.correct) } : EMPTY;
  } catch {
    return EMPTY;
  }
}

/** Ghi nhận một lần xem hết. Câu đoán chỉ được tính ở lần đầu tiên. */
export function recordResult(progress: LabProgress, id: string, isCorrect: boolean): LabProgress {
  if (progress.seen.includes(id)) {
    return progress;
  }
  const next = {
    seen: [...progress.seen, id],
    correct: isCorrect ? [...progress.correct, id] : progress.correct,
  };
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {
    // Trình duyệt chặn lưu trữ: vẫn dùng được, chỉ không nhớ sau khi tải lại.
  }
  return next;
}
