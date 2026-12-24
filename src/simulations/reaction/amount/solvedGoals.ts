import { amountSpecOf } from './amounts';

const STORAGE_KEY = 'nitrogen.lab.goals.v1';

/** Thử thách đã xong, theo id thí nghiệm. */
export type SolvedGoals = Record<string, number[]>;

export function solvedOf(solved: SolvedGoals, id: string): number[] {
  const list: unknown = solved[id];
  const total = amountSpecOf(id)?.goals.length ?? 0;
  return Array.isArray(list) ? list.filter((i): i is number => Number.isInteger(i) && i >= 0 && i < total) : [];
}

export function loadSolved(): SolvedGoals {
  try {
    const raw: unknown = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? 'null');
    return raw && typeof raw === 'object' ? (raw as SolvedGoals) : {};
  } catch {
    return {};
  }
}

export function saveSolved(solved: SolvedGoals, id: string, goal: number): SolvedGoals {
  const done = solvedOf(solved, id);
  if (done.includes(goal)) {
    return solved;
  }
  const next = { ...solved, [id]: [...done, goal] };
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {
    // Trình duyệt chặn lưu trữ: vẫn chơi được, chỉ không nhớ sau khi tải lại.
  }
  return next;
}
