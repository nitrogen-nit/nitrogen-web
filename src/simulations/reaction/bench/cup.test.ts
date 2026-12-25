import { describe as group, expect, it } from 'vitest';
import { parseEquation, parseFormula, sumCompositions } from '../../../chemistry/formula';
import { addTo, advance, describe as tell, EMPTY_CUP, liquidLook, phOf, piecesOf, settle, SOLIDS, type Cup } from './cup';
import { plain, RULES } from './rules';
import { findReagent, SHELF } from './shelf';

/** `mix('cuso4 20', 'naoh 50')`: rót lần lượt, chờ phản ứng xong rồi mới rót tiếp. */
function mix(...steps: string[]): Cup {
  return steps.reduce((cup, step) => {
    const [id, amount] = step.split(' ');
    return settle(addTo(cup, findReagent(id), Number(amount)));
  }, EMPTY_CUP);
}
const has = (cup: Cup, formula: string) => (cup.moles[formula] ?? 0) > 1e-6;
const mol = (cup: Cup, formula: string) => cup.moles[formula] ?? 0;

group('danh sách phản ứng', () => {
  it.each(RULES.map((rule) => [rule.equation] as const))('cân bằng nguyên tố và điện tích: %s', (equation) => {
    const { left, right } = parseEquation(equation);
    expect(sumCompositions(left)).toEqual(sumCompositions(right));
  });

  it('không có phương trình nào viết hai lần', () => {
    expect(new Set(RULES.map((rule) => rule.equation)).size).toBe(RULES.length);
  });

  it('mọi chất rắn đều có màu và lời tả', () => {
    for (const { equation } of RULES) {
      for (const { formula } of parseEquation(equation).right.filter((term) => term.formula.endsWith('↓'))) {
        expect(SOLIDS[plain(formula)], formula).toBeDefined();
      }
    }
    expect(RULES.map(tell).join()).not.toContain('undefined');
  });

  it('hóa chất trên kệ trung hòa điện', () => {
    for (const { id, gives } of SHELF) {
      const charge = Object.entries(gives).reduce((sum, [ion, amount]) => sum + parseFormula(ion).charge * amount, 0);
      expect(charge, id).toBeCloseTo(0, 12);
    }
  });
});

group('pha chế', () => {
  it('trộn mọi cặp đều dừng lại, không âm, giữ nguyên điện tích và số nguyên tử', () => {
    const solutions = SHELF.filter((item) => item.kind === 'solution');
    for (const first of solutions) {
      for (const second of SHELF) {
        const cup = mix(`${first.id} 60`, `${second.id} ${second.kind === 'piece' ? 2 : 60}`);
        const label = `${first.id} + ${second.id}`;
        expect(advance(advance(cup, 1), 1).history.length, label).toBe(cup.history.length);
        const charge = Object.entries(cup.moles).reduce((sum, [key, amount]) => sum + parseFormula(key).charge * amount, 0);
        expect(Math.abs(charge), label).toBeLessThan(1e-6);
        expect(Math.min(0, ...Object.values(cup.moles)), label).toBe(0);
        for (const metal of ['Cu', 'Fe', 'Al', 'Zn', 'Mg', 'Ag', 'Ba', 'Ca', 'Na', 'I', 'S']) {
          const count = (items: Record<string, number>) =>
            Object.entries(items).reduce((sum, [key, amount]) => sum + (parseFormula(key).atoms[metal] ?? 0) * amount, 0);
          const added = count(first.gives) * 60 + count(second.gives) * (second.kind === 'piece' ? 2 : 60);
          expect(count(cup.moles), `${label}: ${metal}`).toBeCloseTo(added, 8);
        }
      }
    }
  });

  it('các cặp sách giáo khoa nói không phản ứng thì đứng yên', () => {
    for (const pair of [
      ['nacl 50', 'cuso4 50'], ['cuso4 50', 'cu 2'], ['hcl 50', 'cu 2'], ['naoh 50', 'cu 2'], ['naoh 50', 'fe 2'],
      ['nacl 50', 'ki 50'], ['mgcl2 50', 'zn 2'], ['feso4 50', 'cu 2'], ['hcl 50', 'bacl2 50'], ['water 50', 'zn 2'],
      ['naoh 50', 'bacl2 50'], ['naoh 50', 'nacl 50'], ['bacl2 50', 'co2 500'], ['water 50', 'caco3 2'],
    ]) {
      expect(mix(...pair).history.map((rule) => rule.equation), pair.join()).toEqual([]);
    }
  });

  it('Cu(OH)₂ xanh lam rồi tan trong NH₃ dư thành xanh thẫm, thêm acid thì trở lại', () => {
    const blue = mix('cuso4 20', 'naoh 50');
    expect(has(blue, 'Cu(OH)₂')).toBe(true);
    const deep = settle(addTo(blue, findReagent('nh3'), 100));
    expect(has(deep, 'Cu(OH)₂')).toBe(false);
    expect(liquidLook(deep)).toBe('xanh thẫm');
    expect(liquidLook(mix('cuso4 20', 'nh3 60', 'h2so4 150'))).toBe('xanh lam');
  });

  it('Al(OH)₃ chỉ tan khi NaOH dư, còn NH₃ dư thì không', () => {
    expect(mol(mix('alcl3 20', 'naoh 60'), 'Al(OH)₃')).toBeCloseTo(0.01, 6);
    expect(mol(mix('alcl3 20', 'naoh 70'), 'Al(OH)₃')).toBeCloseTo(0.005, 6);
    expect(has(mix('alcl3 20', 'naoh 90'), 'Al(OH)₃')).toBe(false);
    expect(mol(mix('alcl3 20', 'nh3 100'), 'Al(OH)₃')).toBeCloseTo(0.01, 6);
  });

  it('Na₂CO₃ nhỏ acid từ từ: lúc đầu chưa có khí', () => {
    expect(mix('na2co3 40', 'hcl 40').gases['CO₂'] ?? 0).toBeCloseTo(0, 6);
    expect(mix('na2co3 40', 'hcl 80').gases['CO₂']).toBeCloseTo(0.02, 6);
  });

  it('nước vôi trong gặp CO₂: đục rồi trong lại', () => {
    const cloudy = mix('caoh2 100', 'co2 49');
    expect(mol(cloudy, 'CaCO₃')).toBeGreaterThan(0.0019);
    expect(has(settle(addTo(cloudy, findReagent('co2'), 60)), 'CaCO₃')).toBe(false);
  });

  it('kim loại phản ứng đúng dãy hoạt động', () => {
    expect(mix('cuso4 100', 'fe 2').history[0].equation).toBe('Fe + Cu²⁺ → Fe²⁺ + Cu↓');
    expect(mix('fecl3 100', 'cu 1').history[0].equation).toBe('Cu + 2Fe³⁺ → Cu²⁺ + 2Fe²⁺');
    expect(mix('fecl3 100', 'fe 1').history[0].equation).toBe('Fe + 2Fe³⁺ → 3Fe²⁺');
    expect(mix('hcl 100', 'zn 2').gases['H₂']).toBeCloseTo(0.02, 6);
    expect(mix('naoh 100', 'al 1').gases['H₂']).toBeCloseTo(0.015, 6);
    const silver = mix('agno3 100', 'fe 1');
    expect([has(silver, 'Fe'), mol(silver, 'Ag')]).toEqual([false, expect.closeTo(0.03, 6)]);
  });

  it('kết tủa ít tan phụ thuộc nồng độ và nhường ion cho kết tủa bền hơn', () => {
    expect(has(mix('caoh2 20', 'h2so4 40'), 'CaSO₄')).toBe(false);
    const silver = mix('agno3 50', 'feso4 1', 'h2so4 50');
    expect(has(silver, 'Ag₂SO₄')).toBe(true);
    const chloride = settle(addTo(silver, findReagent('nacl'), 100));
    expect([has(chloride, 'Ag₂SO₄'), has(chloride, 'AgCl')]).toEqual([false, true]);
  });

  it('AgCl tan dần trong NH₃ dư nhưng AgI thì không', () => {
    const chloride = mix('agno3 5', 'nacl 5');
    expect(has(settle(addTo(chloride, findReagent('nh3'), 100)), 'AgCl')).toBe(false);
    expect(mol(mix('agno3 5', 'ki 5', 'nh3 100'), 'AgI')).toBeCloseTo(0.0025, 6);
  });

  it('pH và chất chỉ thị', () => {
    expect(phOf(mix('hcl 50'))).toBeCloseTo(0.3, 1);
    expect(phOf(mix('naoh 50', 'hcl 50'))).toBe(7);
    expect(liquidLook(mix('naoh 20', 'phph 1'))).toBe('hồng');
    expect(liquidLook(mix('naoh 20', 'phph 1', 'hcl 30'))).toBe('không màu');
    expect(phOf(EMPTY_CUP)).toBeNull();
    expect(phOf(mix('fecl3 50')) ?? 7).toBeLessThan(3);
  });

  it('trung hòa làm cốc ấm lên, viên chất rắn tan dần', () => {
    const acid = addTo(EMPTY_CUP, findReagent('hcl'), 100);
    expect(advance(addTo(acid, findReagent('naoh'), 100), 0.02).temperature).toBeCloseTo(28.3, 0);
    const later = advance(addTo(acid, findReagent('zn'), 1), 1);
    const [zinc] = piecesOf(later).looks;
    expect(zinc.left).toBeGreaterThan(0.5);
    expect(zinc.left).toBeLessThan(1);
    expect(later.gasRate).toBeGreaterThan(0);
  });

  it('chất rắn chưa có nước thì nằm yên', () => {
    const dry = addTo(addTo(EMPTY_CUP, findReagent('na'), 2), findReagent('caco3'), 1);
    expect(settle(dry).history).toEqual([]);
  });
});
