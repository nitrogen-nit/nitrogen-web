import { findElement } from '../../../chemistry/elements';
import { parseEquation, parseFormula } from '../../../chemistry/formula';
import type { Mood } from '../professor';
import { mixColor } from '../reactionEngine';
import { AMOUNT_SPECS } from './specs';

/** Thể tích một mol khí ở điều kiện chuẩn (25 °C, 1 bar), tính bằng ml. */
export const GAS_ML_PER_MOL = 24790;
const CLEAR = '#DCEBF5';
/** Nhiệt dung của nước, J/(g·K); coi 1 ml dung dịch nặng 1 g. */
const WATER_HEAT = 4.18;

export type AddKind = 'solution' | 'gas' | 'piece';

export interface AmountSpec {
  /** Các chất tan sẵn trong cốc, chung một thể tích. Chất đầu tiên là chất chính. */
  cup: { ml: number; solutes: { formula: string; molar: number }[] };
  /** Chất học sinh cho thêm. Đơn vị đếm là ml, hoặc viên với chất rắn. */
  add: {
    formula: string;
    kind: AddKind;
    /** Nồng độ của dung dịch (mol/L). */
    molar?: number;
    /** Số mol trong một viên. */
    molPerPiece?: number;
    max: number;
    /** Hai nút thêm nhanh. */
    steps: number[];
  };
  /** Các phản ứng xảy ra lần lượt: phản ứng sau chỉ chạy khi chất cho thêm còn dư. */
  stages: string[];
  /** Đại lượng vẽ lên đồ thị. */
  measure: { kind: 'solid' | 'gas' | 'left' | 'temperature'; formula: string; label: string };
  /** Chất hiện trong bảng, theo thứ tự. */
  rows: string[];
  /** Nhiệt tỏa ra của phản ứng đầu tiên, J cho mỗi mol. */
  heat?: number;
  /** Màu dung dịch: mỗi chất tan nhuộm một màu, đậm nhất khi đạt `full` mol. */
  tints?: { formula: string; color: string; full: number }[];
  solidColor?: string;
  /** Chuyện đang xảy ra, tính từ lượng `from` trở đi. */
  moments: { from: number; line: string; mood: Mood; note: string }[];
  goals: Goal[];
}

export interface Goal {
  text: string;
  /** Các khoảng lượng được chấp nhận. Có bài có hai đáp án. */
  accept: [number, number][];
  why: string;
}

export interface Outcome {
  /** Số mol của từng chất đang có; riêng chất khí là lượng đã thoát ra. */
  moles: Record<string, number>;
  /** Phản ứng thứ i đã chạy bao nhiêu mol. */
  extents: number[];
  temperature: number;
}

export function amountSpecOf(id: string): AmountSpec | undefined {
  return AMOUNT_SPECS[id];
}

export const AMOUNT_IDS = Object.keys(AMOUNT_SPECS);

function plain(formula: string): string {
  return formula.replace(/[↑↓]/g, '');
}

/** Số mol trong một đơn vị cho thêm (1 ml hoặc 1 viên). */
export function molesPerUnit({ add }: AmountSpec): number {
  if (add.kind === 'gas') {
    return 1 / GAS_ML_PER_MOL;
  }
  return add.kind === 'piece' ? add.molPerPiece ?? 0 : (add.molar ?? 0) / 1000;
}

export function molarMass(formula: string): number {
  return Object.entries(parseFormula(formula).atoms).reduce(
    (sum, [symbol, count]) => sum + Number(findElement(symbol)?.mass) * count,
    0,
  );
}

/** Kết quả khi đã cho `amount` đơn vị vào cốc và phản ứng xong. */
export function outcomeAt(spec: AmountSpec, amount: number): Outcome {
  const moles: Record<string, number> = {};
  for (const { formula, molar } of spec.cup.solutes) {
    moles[formula] = (molar * spec.cup.ml) / 1000;
  }
  moles[spec.add.formula] = (moles[spec.add.formula] ?? 0) + amount * molesPerUnit(spec);

  const extents = spec.stages.map((equation) => {
    const { left, right } = parseEquation(equation);
    // Nước là dung môi nên luôn đủ.
    const inputs = left.filter((term) => plain(term.formula) !== 'H₂O');
    const extent = Math.min(...inputs.map((term) => (moles[plain(term.formula)] ?? 0) / term.count));
    for (const term of inputs) {
      moles[plain(term.formula)] = Math.max(0, moles[plain(term.formula)] - extent * term.count);
    }
    for (const term of right) {
      const formula = plain(term.formula);
      moles[formula] = (moles[formula] ?? 0) + extent * term.count;
    }
    return extent;
  });

  const volume = spec.cup.ml + (spec.add.kind === 'solution' ? amount : 0);
  return {
    moles,
    extents,
    temperature: 25 + ((spec.heat ?? 0) * extents[0]) / (WATER_HEAT * volume),
  };
}

/** Giá trị trên đồ thị: gam kết tủa, lít khí, mmol còn lại hoặc °C. */
export function measureOf(spec: AmountSpec, outcome: Outcome): number {
  const { kind, formula } = spec.measure;
  const moles = outcome.moles[formula] ?? 0;
  switch (kind) {
    case 'solid':
      return moles * molarMass(formula);
    case 'gas':
      return (moles * GAS_ML_PER_MOL) / 1000;
    case 'left':
      return moles * 1000;
    default:
      return outcome.temperature;
  }
}

const curves = new WeakMap<AmountSpec, { amount: number; value: number }[]>();

/** Đồ thị đầy đủ, đi qua mọi điểm nguyên nên không cắt mất đỉnh. */
export function curveOf(spec: AmountSpec): { amount: number; value: number }[] {
  let curve = curves.get(spec);
  if (!curve) {
    curve = Array.from({ length: spec.add.max + 1 }, (_, amount) => ({
      amount,
      value: measureOf(spec, outcomeAt(spec, amount)),
    }));
    curves.set(spec, curve);
  }
  return curve;
}

export function liquidColorOf(spec: AmountSpec, { moles }: Outcome): string {
  const channels = (spec.tints ?? []).reduce((color, tint) => {
    const mixed = mixColor(color, tint.color, (moles[tint.formula] ?? 0) / tint.full);
    const [r, g, b] = (mixed.match(/\d+/g) ?? []).map(Number);
    return `#${[r, g, b].map((value) => value.toString(16).padStart(2, '0')).join('')}`;
  }, CLEAR);
  return channels;
}

export function momentAt(spec: AmountSpec, amount: number): AmountSpec['moments'][number] | undefined {
  return spec.moments.filter((moment) => amount >= moment.from).at(-1);
}

export type Judgement = 'right' | 'less' | 'more' | 'between';

export function judge(goal: Goal, amount: number): Judgement {
  if (goal.accept.some(([from, to]) => amount >= from && amount <= to)) {
    return 'right';
  }
  if (amount < goal.accept[0][0]) {
    return 'less';
  }
  return amount > goal.accept[goal.accept.length - 1][1] ? 'more' : 'between';
}

/** Số kiểu Việt Nam: dấu phẩy thập phân. */
export function formatNumber(value: number, digits: number): string {
  return value.toFixed(digits).replace('.', ',');
}

export function unitOf(spec: AmountSpec): string {
  return spec.add.kind === 'piece' ? 'viên' : 'ml';
}
