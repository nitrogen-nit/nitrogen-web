import {
  DEMO_GRADES,
  DEMO_PROFILE,
  DEMO_TOPICS,
  INITIAL_DEMO_ATTEMPTS,
} from '../data/mockPracticeData';
import type {
  DashboardData,
  PracticeAttempt,
  PracticeTopic,
} from '../types/practice';
import { getActiveAttemptForTopic } from './practiceSelectors';

export const DEMO_ATTEMPTS_STORAGE_KEY = 'nitrogen.demo.practiceAttempts.v1';

export type DataMode = 'mock' | 'api';

export function getDataMode(): DataMode {
  return import.meta.env.VITE_DATA_MODE === 'api' ? 'api' : 'mock';
}

function readDemoAttempts(storage: Storage = window.sessionStorage): PracticeAttempt[] {
  const raw = storage.getItem(DEMO_ATTEMPTS_STORAGE_KEY);

  // Chỉ khởi tạo dữ liệu mẫu khi chưa từng có khóa lưu trữ.
  // Nếu đã lưu "[]" thì giữ nguyên mảng rỗng để test trạng thái học sinh mới.
  if (raw === null) {
    const initial = INITIAL_DEMO_ATTEMPTS.map((item) => ({ ...item }));
    storage.setItem(DEMO_ATTEMPTS_STORAGE_KEY, JSON.stringify(initial));
    return initial;
  }

  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as PracticeAttempt[]) : [];
  } catch {
    return [];
  }
}

/**
 * Read existing demo attempts without seeding or creating any attempt.
 * Used by the public landing page so visiting or scrolling never writes attempts.
 */
export function peekDemoAttempts(
  storage: Storage = window.sessionStorage,
): PracticeAttempt[] {
  if (getDataMode() !== 'mock') {
    return [];
  }

  try {
    const raw = storage.getItem(DEMO_ATTEMPTS_STORAGE_KEY);
    if (raw === null) {
      return [];
    }
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as PracticeAttempt[]) : [];
  } catch {
    return [];
  }
}

function writeDemoAttempts(
  attempts: PracticeAttempt[],
  storage: Storage = window.sessionStorage,
): void {
  storage.setItem(DEMO_ATTEMPTS_STORAGE_KEY, JSON.stringify(attempts));
}

function createMockAttemptId(topicId: string): string {
  const suffix =
    typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
      ? crypto.randomUUID().slice(0, 8)
      : `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
  return `demo-${topicId}-${suffix}`;
}

export async function loadDashboardData(): Promise<DashboardData> {
  if (getDataMode() === 'api') {
    throw new Error(
      'Chưa cấu hình ánh xạ chủ đề và API Practice của backend. Hãy bật VITE_DATA_MODE=mock để chạy demo độc lập.',
    );
  }

  const attempts = readDemoAttempts();
  return {
    grades: DEMO_GRADES,
    topics: DEMO_TOPICS,
    attempts,
    profile: DEMO_PROFILE,
  };
}

/** Trả về null khi không có chủ đề, hoặc khi API thật chưa được nối. */
export async function loadTopic(topicId: string): Promise<PracticeTopic | null> {
  if (getDataMode() === 'api') {
    return null;
  }
  return DEMO_TOPICS.find((topic) => topic.id === topicId) ?? null;
}

export async function startOrResumeTopicAttempt(
  topic: PracticeTopic,
  storage: Storage = window.sessionStorage,
): Promise<PracticeAttempt> {
  if (getDataMode() === 'api') {
    throw new Error('Chế độ API thật chưa được kích hoạt trong bản demo độc lập.');
  }

  const attempts = readDemoAttempts(storage);
  const existing = getActiveAttemptForTopic(attempts, topic.id);
  if (existing) {
    return existing;
  }

  const created: PracticeAttempt = {
    id: createMockAttemptId(topic.id),
    topicId: topic.id,
    gradeId: topic.gradeId,
    status: 'IN_PROGRESS',
    startedAt: new Date().toISOString(),
  };

  writeDemoAttempts([created, ...attempts], storage);
  return created;
}

export async function loadAttemptDetail(
  attemptId: string,
  storage: Storage = window.sessionStorage,
): Promise<{ attempt: PracticeAttempt; topic: PracticeTopic } | null> {
  if (getDataMode() === 'api') {
    throw new Error('Chế độ API thật chưa được kích hoạt trong bản demo độc lập.');
  }

  const attempts = readDemoAttempts(storage);
  const attempt = attempts.find((item) => item.id === attemptId);
  if (!attempt) {
    return null;
  }

  const topic = DEMO_TOPICS.find((item) => item.id === attempt.topicId);
  if (!topic) {
    return null;
  }

  return { attempt, topic };
}

export async function saveDemoAttemptOption(
  attemptId: string,
  optionId: string,
  storage: Storage = window.sessionStorage,
): Promise<PracticeAttempt | null> {
  const attempts = readDemoAttempts(storage);
  let updatedAttempt: PracticeAttempt | null = null;

  const nextAttempts = attempts.map((attempt) => {
    if (attempt.id !== attemptId) {
      return attempt;
    }
    updatedAttempt = {
      ...attempt,
      selectedOptionId: optionId,
      startedAt: new Date().toISOString(),
    };
    return updatedAttempt;
  });

  if (!updatedAttempt) {
    return null;
  }

  writeDemoAttempts(nextAttempts, storage);
  return updatedAttempt;
}

export async function clearDemoAttemptOption(
  attemptId: string,
  storage: Storage = window.sessionStorage,
): Promise<PracticeAttempt | null> {
  const attempts = readDemoAttempts(storage);
  let updatedAttempt: PracticeAttempt | null = null;

  const nextAttempts = attempts.map((attempt) => {
    if (attempt.id !== attemptId) {
      return attempt;
    }
    const { selectedOptionId: _removed, ...rest } = attempt;
    updatedAttempt = { ...rest };
    return updatedAttempt;
  });

  if (!updatedAttempt) {
    return null;
  }

  writeDemoAttempts(nextAttempts, storage);
  return updatedAttempt;
}

