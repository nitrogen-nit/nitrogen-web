import { describe, expect, it } from 'vitest';
import { DEMO_TOPICS } from '../data/mockPracticeData';
import {
  clearDemoAttemptOption,
  DEMO_ATTEMPTS_STORAGE_KEY,
  loadAttemptDetail,
  peekDemoAttempts,
  saveDemoAttemptOption,
  startOrResumeTopicAttempt,
} from './practiceRepository';

function createMemoryStorage(): Storage {
  const store = new Map<string, string>();
  return {
    get length() {
      return store.size;
    },
    clear() {
      store.clear();
    },
    getItem(key: string) {
      return store.has(key) ? (store.get(key) ?? null) : null;
    },
    key(index: number) {
      return Array.from(store.keys())[index] ?? null;
    },
    removeItem(key: string) {
      store.delete(key);
    },
    setItem(key: string, value: string) {
      store.set(key, value);
    },
  };
}

describe('practiceRepository (chế độ demo độc lập)', () => {
  it('tạo lượt mẫu mới, không tạo trùng cho cùng chủ đề và lưu đáp án đã chọn', async () => {
    const storage = createMemoryStorage();
    storage.setItem(DEMO_ATTEMPTS_STORAGE_KEY, JSON.stringify([]));

    const atomicTopic = DEMO_TOPICS[0];
    const first = await startOrResumeTopicAttempt(atomicTopic, storage);
    const second = await startOrResumeTopicAttempt(atomicTopic, storage);

    expect(second.id).toBe(first.id);

    await saveDemoAttemptOption(first.id, 'a', storage);
    const reloaded = await loadAttemptDetail(first.id, storage);
    expect(reloaded?.attempt.selectedOptionId).toBe('a');
    expect(reloaded?.topic.id).toBe('atomic-structure');
  });

  it('giữ nguyên danh sách rỗng khi đã thiết lập [] trong sessionStorage', async () => {
    const storage = createMemoryStorage();
    storage.setItem(DEMO_ATTEMPTS_STORAGE_KEY, '[]');

    const missing = await loadAttemptDetail('demo-attempt-bonding-1', storage);
    expect(missing).toBeNull();
  });

  it('peekDemoAttempts không tạo hay ghi attempt mới khi người dùng mới vào trang chủ', () => {
    const storage = createMemoryStorage();
    expect(peekDemoAttempts(storage)).toEqual([]);
    expect(storage.getItem(DEMO_ATTEMPTS_STORAGE_KEY)).toBeNull();
  });

  it('thử lại câu hỏi xóa lựa chọn trên cùng attempt mà không tạo thêm attempt trùng', async () => {
    const storage = createMemoryStorage();
    storage.setItem(DEMO_ATTEMPTS_STORAGE_KEY, JSON.stringify([]));

    const bonding = DEMO_TOPICS[2];
    const first = await startOrResumeTopicAttempt(bonding, storage);
    await saveDemoAttemptOption(first.id, 'a', storage);

    await clearDemoAttemptOption(first.id, storage);
    const afterClear = await loadAttemptDetail(first.id, storage);
    expect(afterClear?.attempt.selectedOptionId).toBeUndefined();

    const retry = await startOrResumeTopicAttempt(bonding, storage);
    await saveDemoAttemptOption(retry.id, 'b', storage);

    expect(retry.id).toBe(first.id);
    const stored = peekDemoAttempts(storage);
    expect(stored).toHaveLength(1);
    expect(stored[0].selectedOptionId).toBe('b');
  });
});

