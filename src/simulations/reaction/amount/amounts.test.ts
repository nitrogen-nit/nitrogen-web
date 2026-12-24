import { describe, expect, it } from 'vitest';
import { parseEquation, sumCompositions } from '../../../chemistry/formula';
import { chemicalsOf, findExperiment } from '../reactionData';
import { AMOUNT_IDS, amountSpecOf, curveOf, judge, measureOf, molarMass, outcomeAt, type AmountSpec } from './amounts';

const specOf = (id: string) => amountSpecOf(id) as AmountSpec;
const valueAt = (id: string, amount: number) => measureOf(specOf(id), outcomeAt(specOf(id), amount));
const middle = ([from, to]: [number, number]) => Math.round((from + to) / 2);

describe.each(AMOUNT_IDS)('%s', (id) => {
  const spec = specOf(id);

  it('khớp với một thí nghiệm có sẵn', () => {
    const experiment = findExperiment(id);
    expect(experiment).toBeDefined();
    if (experiment) {
      const { solution, additive } = chemicalsOf(experiment);
      expect(additive.formula).toBe(spec.add.formula);
      expect(solution.formula).toContain(spec.cup.solutes[0].formula);
    }
  });

  it('phương trình cân bằng, mọi chất nhắc tới đều có trong phản ứng', () => {
    const known = new Set<string>();
    for (const equation of spec.stages) {
      const { left, right } = parseEquation(equation);
      expect(sumCompositions(left), equation).toEqual(sumCompositions(right));
      [...left, ...right].forEach((term) => known.add(term.formula.replace(/[↑↓]/g, '')));
    }
    for (const formula of [...spec.rows, spec.measure.formula, ...(spec.tints ?? []).map((t) => t.formula)]) {
      expect(known, formula).toContain(formula);
    }
  });

  it('bảo toàn khối lượng ở mọi lượng (trừ nước)', () => {
    const start = outcomeAt(spec, 0);
    const massOf = (moles: Record<string, number>) =>
      Object.entries(moles).reduce((sum, [formula, n]) => sum + n * molarMass(formula), 0);
    const perUnit = massOf(outcomeAt({ ...spec, stages: [] , heat: 0 }, 1).moles) - massOf(start.moles);
    for (const amount of [1, Math.round(spec.add.max / 2), spec.add.max]) {
      const { moles, extents } = outcomeAt(spec, amount);
      const waterUsed = spec.stages.reduce((sum, equation, i) => {
        const water = parseEquation(equation).left.find((term) => term.formula === 'H₂O');
        return sum + (water?.count ?? 0) * extents[i] * molarMass('H₂O');
      }, 0);
      expect(massOf(moles)).toBeCloseTo(massOf(start.moles) + perUnit * amount + waterUsed, 6);
      expect(Math.min(...Object.values(moles))).toBeGreaterThanOrEqual(0);
    }
  });

  it('thử thách làm được, và cốc rỗng không bao giờ đúng', () => {
    for (const goal of spec.goals) {
      expect(judge(goal, 0)).toBe('less');
      expect(judge(goal, spec.add.max)).toBe('more');
      for (const range of goal.accept) {
        expect(judge(goal, middle(range))).toBe('right');
      }
    }
    expect(spec.moments.every((moment, i) => i === 0 || moment.from > spec.moments[i - 1].from)).toBe(true);
  });
});

describe('đáp án của thử thách khớp với phép tính', () => {
  it.each(['alcl3-naoh', 'cuso4-nh3', 'co2-caoh2'])('%s: đỉnh kết tủa rồi tan hết', (id) => {
    const spec = specOf(id);
    const curve = curveOf(spec);
    const peak = curve.reduce((best, point) => (point.value > best.value ? point : best));
    expect(judge(spec.goals[0], peak.amount)).toBe('right');
    const gone = curve.find((point) => point.amount > peak.amount && point.value < peak.value * 0.01);
    expect(gone && judge(spec.goals[spec.goals.length - 1], gone.amount)).toBe('right');
  });

  it('hai lượng khác nhau cho cùng khối lượng kết tủa', () => {
    expect(valueAt('alcl3-naoh', 75)).toBeCloseTo(3.9, 1);
    expect(valueAt('alcl3-naoh', 175)).toBeCloseTo(3.9, 1);
    expect(valueAt('co2-caoh2', 124)).toBeCloseTo(0.5, 2);
    expect(valueAt('co2-caoh2', 372)).toBeCloseTo(0.5, 2);
  });

  it.each([
    ['fecl3-naoh', 150], ['cuso4-naoh', 100], ['cuso4-bacl2', 100], ['zn-hcl', 5], ['caco3-hcl', 5],
  ])('%s: đồ thị nằm ngang từ điểm vừa đủ', (id, amount) => {
    const spec = specOf(id);
    expect(judge(spec.goals[0], amount)).toBe('right');
    const top = valueAt(id, spec.add.max);
    expect(valueAt(id, amount)).toBeCloseTo(top, 6);
    expect(valueAt(id, amount - 1)).toBeLessThan(top);
    expect(valueAt(id, Math.round(amount / 2))).toBeCloseTo((top * Math.round(amount / 2)) / amount, 6);
  });

  it('các con số nêu trong đề', () => {
    expect(valueAt('cuso4-bacl2', 50)).toBeCloseTo(5.8, 1);
    expect(valueAt('zn-hcl', 3)).toBeCloseTo(0.74, 2);
    expect(valueAt('caco3-hcl', 2)).toBeCloseTo(0.5, 2);
  });

  it('trung hòa: nóng nhất ở 100 ml, khoảng 32 °C', () => {
    const peak = curveOf(specOf('hcl-naoh')).reduce((best, point) => (point.value > best.value ? point : best));
    expect(peak.amount).toBe(100);
    expect(peak.value).toBeGreaterThan(31);
    expect(peak.value).toBeLessThan(33);
  });

  it('chuẩn độ: hết Fe²⁺ ở 100 ml, sau đó mới dư KMnO₄', () => {
    const spec = specOf('feso4-kmno4');
    expect(outcomeAt(spec, 99).moles['KMnO₄']).toBeCloseTo(0, 9);
    expect(outcomeAt(spec, 100).moles['FeSO₄']).toBeCloseTo(0, 9);
    expect(outcomeAt(spec, 102).moles['KMnO₄']).toBeGreaterThan(0);
  });
});
