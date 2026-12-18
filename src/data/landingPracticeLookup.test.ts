import { describe, expect, it } from 'vitest';
import { getNextCyclicTopicId } from '../components/landing/PracticeSection';
import { buildLandingPracticeItems } from './landingPracticeLookup';

describe('landingPracticeLookup', () => {
  it('ánh xạ đủ 3 chủ đề theo question ID ổn định và giữ nguyên option ID', () => {
    const items = buildLandingPracticeItems();
    expect(items.map((item) => item.questionId)).toEqual([
      'q-atomic-1',
      'q-periodic-1',
      'q-bonding-1',
    ]);

    for (const item of items) {
      expect(item.options.map((opt) => opt.id)).toEqual(['a', 'b', 'c', 'd']);
      expect(item.options.some((opt) => opt.id === item.correctOptionId)).toBe(true);
    }
  });

  it('chuyển vòng sang chủ đề chưa kiểm tra tiếp theo, và xoay vòng review khi đã kiểm tra hết', () => {
    const items = buildLandingPracticeItems();

    // Đang ở chemical-bonding (index 2), chưa kiểm tra atomic (0) & periodic (1) -> nhảy sang atomic (0)
    expect(
      getNextCyclicTopicId(items, 'chemical-bonding', {
        'chemical-bonding': { optionId: 'b' },
      }),
    ).toBe('atomic-structure');

    // Đã kiểm tra bonding (2) và atomic (0) -> nhảy sang periodic (1)
    expect(
      getNextCyclicTopicId(items, 'atomic-structure', {
        'chemical-bonding': { optionId: 'b' },
        'atomic-structure': { optionId: 'a' },
      }),
    ).toBe('periodic-table');

    // Đã kiểm tra cả 3 -> chuyển vòng tiếp theo (periodic -> chemical-bonding)
    expect(
      getNextCyclicTopicId(items, 'periodic-table', {
        'chemical-bonding': { optionId: 'b' },
        'atomic-structure': { optionId: 'a' },
        'periodic-table': { optionId: 'b' },
      }),
    ).toBe('chemical-bonding');
  });
});

