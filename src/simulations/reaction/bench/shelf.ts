import type { AddKind } from '../amount/amounts';

export interface Reagent {
  id: string;
  formula: string;
  name: string;
  kind: AddKind;
  group: string;
  color: string;
  /** Mol từng chất trong 1 đơn vị: 1 ml dung dịch, 1 ml khí hoặc 1 viên. */
  gives: Record<string, number>;
  molar?: number;
  isIndicator?: boolean;
}

const CLEAR = '#DCEBF5';
const GAS_ML_PER_MOL = 24790;
export const GROUPS = ['Acid và base', 'Muối', 'Kim loại và chất rắn', 'Khác'];
const [ACID_BASE, SALT, SOLID, OTHER] = GROUPS;

function solution(
  id: string, group: string, formula: string, name: string, molar: number, ions: Record<string, number>, color = CLEAR,
): Reagent {
  const gives = Object.fromEntries(Object.entries(ions).map(([ion, count]) => [ion, (count * molar) / 1000]));
  return { id, group, formula, name, kind: 'solution', color, gives, molar };
}

function piece(id: string, formula: string, name: string, color: string, mol: number): Reagent {
  return { id, group: SOLID, formula, name, kind: 'piece', color, gives: { [formula]: mol } };
}

export const SHELF: Reagent[] = [
  solution('hcl', ACID_BASE, 'HCl', 'Hydrochloric acid', 0.5, { 'H⁺': 1, 'Cl⁻': 1 }),
  solution('h2so4', ACID_BASE, 'H₂SO₄ loãng', 'Sulfuric acid', 0.5, { 'H⁺': 2, 'SO₄²⁻': 1 }),
  solution('naoh', ACID_BASE, 'NaOH', 'Sodium hydroxide', 0.5, { 'Na⁺': 1, 'OH⁻': 1 }),
  solution('caoh2', ACID_BASE, 'Ca(OH)₂', 'Nước vôi trong', 0.02, { 'Ca²⁺': 1, 'OH⁻': 2 }),
  solution('nh3', ACID_BASE, 'NH₃', 'Ammonia', 2, { 'NH₃': 1 }),

  solution('nacl', SALT, 'NaCl', 'Nước muối', 0.5, { 'Na⁺': 1, 'Cl⁻': 1 }),
  solution('ki', SALT, 'KI', 'Potassium iodide', 0.5, { 'K⁺': 1, 'I⁻': 1 }),
  solution('na2co3', SALT, 'Na₂CO₃', 'Sodium carbonate', 0.5, { 'Na⁺': 2, 'CO₃²⁻': 1 }),
  solution('bacl2', SALT, 'BaCl₂', 'Barium chloride', 0.5, { 'Ba²⁺': 1, 'Cl⁻': 2 }),
  solution('agno3', SALT, 'AgNO₃', 'Silver nitrate', 0.5, { 'Ag⁺': 1, 'NO₃⁻': 1 }),
  solution('cuso4', SALT, 'CuSO₄', 'Copper(II) sulfate', 0.5, { 'Cu²⁺': 1, 'SO₄²⁻': 1 }, '#5BB0EA'),
  solution('feso4', SALT, 'FeSO₄', 'Iron(II) sulfate', 0.5, { 'Fe²⁺': 1, 'SO₄²⁻': 1 }, '#CFE5CC'),
  solution('fecl3', SALT, 'FeCl₃', 'Iron(III) chloride', 0.5, { 'Fe³⁺': 1, 'Cl⁻': 3 }, '#E2A23A'),
  solution('alcl3', SALT, 'AlCl₃', 'Aluminium chloride', 0.5, { 'Al³⁺': 1, 'Cl⁻': 3 }),
  solution('znso4', SALT, 'ZnSO₄', 'Zinc sulfate', 0.5, { 'Zn²⁺': 1, 'SO₄²⁻': 1 }),
  solution('mgcl2', SALT, 'MgCl₂', 'Magnesium chloride', 0.5, { 'Mg²⁺': 1, 'Cl⁻': 2 }),

  piece('na', 'Na', 'Mẩu sodium', '#C9CDD6', 0.004),
  piece('mg', 'Mg', 'Mảnh magnesium', '#C5CCD2', 0.01),
  piece('al', 'Al', 'Mảnh nhôm', '#D0D6DB', 0.01),
  piece('zn', 'Zn', 'Viên zinc', '#94A1AE', 0.01),
  piece('fe', 'Fe', 'Mẩu sắt', '#7B8086', 0.01),
  piece('cu', 'Cu', 'Mẩu copper', '#B5602F', 0.01),
  piece('caco3', 'CaCO₃', 'Đá vôi', '#EFEAE0', 0.01),

  { id: 'water', group: OTHER, formula: 'H₂O', name: 'Nước cất', kind: 'solution', color: CLEAR, gives: {} },
  { id: 'phph', group: OTHER, formula: 'Phenolphthalein', name: 'Chất chỉ thị', kind: 'solution', color: '#F3F3F3', gives: {}, isIndicator: true },
  { id: 'co2', group: OTHER, formula: 'CO₂', name: 'Khí carbon dioxide', kind: 'gas', color: '#C9D1D8', gives: { 'CO₂': 1 / GAS_ML_PER_MOL } },
];

export function findReagent(id: string): Reagent {
  return SHELF.find((item) => item.id === id) ?? SHELF[0];
}
