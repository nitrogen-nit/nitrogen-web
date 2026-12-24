import { describe, expect, it } from 'vitest';
import { ELEMENTS, findElement } from './elements';
import { elementsOf, EXPERIMENTS } from '../simulations/reaction/reactionData';

describe('bảng tuần hoàn', () => {
  it('có đủ 118 nguyên tố, không trùng kí hiệu và không trùng ô', () => {
    expect(ELEMENTS).toHaveLength(118);
    expect(new Set(ELEMENTS.map((item) => item.symbol)).size).toBe(118);
    expect(new Set(ELEMENTS.map((item) => `${item.row}-${item.column}`)).size).toBe(118);
    for (const item of ELEMENTS) {
      expect(item.category, item.symbol).toBeDefined();
      expect(item.fact, item.symbol).toBeTruthy();
      expect(item.column).toBeLessThanOrEqual(18);
    }
  });

  it('tổng electron trên các lớp bằng số hiệu nguyên tử', () => {
    for (const { shells, z, symbol } of ELEMENTS) {
      expect(shells.reduce((sum, n) => sum + n, 0), symbol).toBe(z);
    }
  });

  it.each([
    ['Na', 3, 1, [2, 8, 1], '[Ne] 3s¹'],
    ['Fe', 4, 8, [2, 8, 14, 2], '[Ar] 3d⁶ 4s²'],
    ['Cu', 4, 11, [2, 8, 18, 1], '[Ar] 3d¹⁰ 4s¹'],
    ['Br', 4, 17, [2, 8, 18, 7], '[Ar] 3d¹⁰ 4s² 4p⁵'],
    ['Pd', 5, 10, [2, 8, 18, 18], '[Kr] 4d¹⁰'],
    ['U', 7, null, [2, 8, 18, 32, 21, 9, 2], '[Rn] 5f³ 6d¹ 7s²'],
    ['Og', 7, 18, [2, 8, 18, 32, 32, 18, 8], '[Rn] 5f¹⁴ 6d¹⁰ 7s² 7p⁶'],
  ])('%s đúng chu kì, nhóm và cấu hình', (symbol, period, group, shells, configuration) => {
    expect(findElement(symbol)).toMatchObject({ period, group, shells, configuration });
  });

  it('mọi nguyên tố trong thí nghiệm đều có trong bảng', () => {
    for (const experiment of EXPERIMENTS) {
      for (const symbol of elementsOf(experiment)) {
        expect(findElement(symbol), `${experiment.id}: ${symbol}`).toBeDefined();
      }
    }
  });
});
