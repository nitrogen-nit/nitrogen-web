import { describe, expect, it } from 'vitest';
import { DEMO_TOPICS } from '../data/mockPracticeData';
import type { PracticeAttempt } from '../types/practice';
import {
  getLatestActiveAttemptForTopics,
  getTopicActionKind,
  resolveActiveBannerState,
} from './practiceSelectors';

describe('practiceSelectors', () => {
  it('chọn lượt IN_PROGRESS mới nhất trong khối hiện tại', () => {
    const attempts: PracticeAttempt[] = [
      {
        id: 'attempt-old',
        topicId: 'chemical-bonding',
        gradeId: 'chem-10',
        status: 'IN_PROGRESS',
        startedAt: '2026-12-18T08:00:00.000Z',
      },
      {
        id: 'attempt-completed',
        topicId: 'periodic-table',
        gradeId: 'chem-10',
        status: 'COMPLETED',
        startedAt: '2026-12-18T12:00:00.000Z',
      },
      {
        id: 'attempt-latest',
        topicId: 'atomic-structure',
        gradeId: 'chem-10',
        status: 'IN_PROGRESS',
        startedAt: '2026-12-18T10:30:00.000Z',
      },
    ];

    const latest = getLatestActiveAttemptForTopics(attempts, DEMO_TOPICS);
    expect(latest?.attempt.id).toBe('attempt-latest');
    expect(latest?.topic.id).toBe('atomic-structure');
  });

  it('phân biệt chính xác hành động Tiếp tục với Bắt đầu theo trạng thái lượt', () => {
    const attempts: PracticeAttempt[] = [
      {
        id: 'attempt-1',
        topicId: 'periodic-table',
        gradeId: 'chem-10',
        status: 'IN_PROGRESS',
        startedAt: '2026-12-18T09:00:00.000Z',
      },
      {
        id: 'attempt-2',
        topicId: 'chemical-bonding',
        gradeId: 'chem-10',
        status: 'COMPLETED',
        startedAt: '2026-12-18T11:00:00.000Z',
      },
    ];

    expect(getTopicActionKind(attempts, 'periodic-table')).toBe('continue');
    expect(getTopicActionKind(attempts, 'chemical-bonding')).toBe('start');
    expect(getTopicActionKind(attempts, 'atomic-structure')).toBe('start');
  });

  it('chuyển sang trạng thái học sinh mới (Bắt đầu) khi danh sách lượt rỗng', () => {
    const banner = resolveActiveBannerState({
      topics: DEMO_TOPICS,
      attempts: [],
      isLoading: false,
      error: null,
    });

    expect(banner.kind).toBe('first-practice');
    if (banner.kind === 'first-practice') {
      expect(banner.topic.id).toBe('atomic-structure');
    }
  });

  it('ẩn hành động khi không có chủ đề nào trong khối lớp', () => {
    const banner = resolveActiveBannerState({
      topics: [],
      attempts: [],
      isLoading: false,
      error: null,
    });

    expect(banner.kind).toBe('empty-topics');
  });
});

