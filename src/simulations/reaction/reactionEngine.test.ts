import { describe, expect, it } from 'vitest';
import { parseEquation, parseFormula, sumCompositions } from '../../chemistry/formula';
import { particle, type ParticleKind } from './particles';
import { chaptersOf, elementsOf, EXPERIMENTS, findExperiment, guessesFor } from './reactionData';
import { BOX_HEIGHT, buildScene, parseStep, sampleBeaker, sampleParticles } from './reactionEngine';

function totals(kinds: ParticleKind[]) {
  const atoms: Record<string, number> = {};
  let charge = 0;
  for (const kind of kinds) {
    const spec = particle(kind);
    charge += spec.charge;
    for (const [element, count] of Object.entries(spec.atoms)) {
      atoms[element] = (atoms[element] ?? 0) + count;
    }
  }
  return { atoms, charge };
}

describe('đọc công thức', () => {
  it('hiểu ngoặc lồng nhau, chỉ số dưới và điện tích', () => {
    expect(parseFormula('Fe₂(SO₄)₃').atoms).toEqual({ Fe: 2, S: 3, O: 12 });
    expect(parseFormula('[Cu(NH₃)₄]²⁺')).toEqual({ atoms: { Cu: 1, N: 4, H: 12 }, charge: 2 });
    expect(parseFormula('SO4^2-').charge).toBe(-2);
    expect(parseFormula('OH⁻').charge).toBe(-1);
  });

  it('phát hiện phương trình chưa cân bằng', () => {
    const { left, right } = parseEquation('H₂ + O₂ → H₂O');
    expect(sumCompositions(left)).not.toEqual(sumCompositions(right));
  });
});

it('mỗi thí nghiệm có id riêng và ba đáp án khác nhau', () => {
  expect(new Set(EXPERIMENTS.map((item) => item.id)).size).toBe(EXPERIMENTS.length);
  for (const experiment of EXPERIMENTS) {
    const guesses = guessesFor(experiment);
    expect(new Set(guesses).size).toBe(3);
    expect(guesses).toContain(experiment.title);
    expect(elementsOf(experiment).length).toBeGreaterThan(0);
  }
  const grouped = ([10, 11, 12] as const).flatMap((grade) => chaptersOf(grade).flatMap((c) => c.items));
  expect(grouped).toHaveLength(EXPERIMENTS.length);
});

describe.each(EXPERIMENTS)('$id', (experiment) => {
  const scene = buildScene(experiment);

  it('các phương trình đều cân bằng', () => {
    for (const text of [experiment.equation, experiment.secondary]) {
      if (text) {
        const { left, right } = parseEquation(text);
        expect(sumCompositions(left), text).toEqual(sumCompositions(right));
      }
    }
  });

  it('bảo toàn nguyên tử và điện tích ở mọi thời điểm', () => {
    const start = totals(sampleParticles(scene, 0).map((p) => p.kind));
    expect(start.charge).toBe(0);
    for (let i = 1; i <= 100; i += 1) {
      expect(totals(sampleParticles(scene, i / 100).map((p) => p.kind))).toEqual(start);
    }
  });

  it('tạo đủ sản phẩm khi kết thúc, hoặc giữ nguyên nếu không phản ứng', () => {
    const start = sampleParticles(scene, 0).map((p) => p.kind);
    const end = sampleParticles(scene, 1).map((p) => p.kind);
    if (!experiment.step) {
      expect(end).toEqual(start);
      expect(['none', 'flame']).toContain(experiment.effect);
      return;
    }
    const { inputs, products, repeat } = parseStep(experiment.step);
    const count = (list: string[], kind: string) => list.filter((k) => k === kind).length;
    for (const kind of new Set([...inputs, ...products])) {
      const change = count(products, kind) - count(inputs, kind);
      expect(count(end, kind) - count(start, kind), kind).toBe(change * repeat);
    }
  });

  it('khí thoát khỏi khung, chất rắn mới nằm trong khung', () => {
    for (const p of sampleParticles(scene, 1)) {
      if (experiment.step && parseStep(experiment.step).products.includes(p.kind)) {
        const { phase } = particle(p.kind);
        if (phase === 'gas') {
          expect(p.y).toBeLessThan(0);
        } else {
          expect(p.y).toBeGreaterThan(0);
          expect(p.y).toBeLessThan(BOX_HEIGHT);
        }
      }
    }
  });
});

it('thí nghiệm không phản ứng giữ nguyên cốc, NH₄Cl tan làm lạnh cốc', () => {
  const still = findExperiment('cu-hcl');
  const cold = findExperiment('nh4cl-h2o');
  expect(still && sampleBeaker(still, 1).extent).toBe(0);
  expect(cold && sampleBeaker(cold, 1).temperature).toBeLessThan(25);
});
