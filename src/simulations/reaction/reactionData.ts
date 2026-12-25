import { GRADE_10 } from './experiments/grade10';
import { GRADE_11 } from './experiments/grade11';
import { GRADE_12 } from './experiments/grade12';
import { ADDITIVES, SOLUTIONS, type AdditiveId, type SolutionId } from './chemicals';
import { parseEquation, parseFormula } from '../../chemistry/formula';

export type Effect =
  | 'none' | 'color' | 'gas' | 'precipitate' | 'plating' | 'heat' | 'boil' | 'carbon'
  | 'explosion' | 'float' | 'foam' | 'mirror' | 'flame' | 'burn' | 'thermite'
  | 'layers' | 'rope';

export type Grade = 10 | 11 | 12;

export interface ExperimentSpec {
  id: string;
  chapter: string;
  solution: SolutionId;
  additive: AdditiveId;
  effect: Effect;
  /** Hiện tượng chính, cũng là đáp án đúng của câu đố. */
  title: string;
  wrong: [string, string];
  /** Lời nhà bác học trước khi làm. */
  quip: string;
  observation: string;
  explanation: string;
  equation?: string;
  /** Mặc định là phương trình ion rút gọn. */
  secondary?: string;
  secondaryLabel?: string;
  safety?: string;

  /** Hạt có sẵn trong cốc và hạt của chất cho thêm, ví dụ `'4 H^+ 4 Cl^-'`. */
  cup: string;
  adds?: string;
  /** Ví dụ `'H^+ OH^- > H2O x4'`. */
  step?: string;
  /** Chất rắn tham gia: `'2 Na > Na^+ 2e'` nghĩa là 2 nguyên tử nhường 2 electron. */
  donor?: string;

  /** Màu dung dịch khi xong. Bỏ trống nếu không đổi. */
  color?: string;
  solidColor?: string;
  /** Màu khói hoặc khí thoát ra. */
  fumes?: string;
  flame?: string;
  /** Độ đục của dung dịch lúc đầu và lúc xong, 0 → 1. */
  turbidity?: [number, number];
  /** Lớp chất lỏng không tan nổi bên trên. */
  layer?: {
    /** Lớp này do chất rót vào tạo ra, không có sẵn trong cốc. */
    isPoured?: boolean;
    /** Độ dày lúc đầu và lúc xong, 0 → 1. */
    size: [number, number];
    color: string;
    endColor?: string;
    /** Đặc lại thành khối khi xong. */
    isSolid?: boolean;
  };
  /** Độ thay đổi nhiệt độ (°C). */
  temperature?: number;
}

export interface Experiment extends ExperimentSpec {
  grade: Grade;
}

export const EXPERIMENTS: Experiment[] = [
  ...GRADE_10.map((spec) => ({ ...spec, grade: 10 as const })),
  ...GRADE_11.map((spec) => ({ ...spec, grade: 11 as const })),
  ...GRADE_12.map((spec) => ({ ...spec, grade: 12 as const })),
];

export function findExperiment(id: string | null): Experiment | undefined {
  return EXPERIMENTS.find((item) => item.id === id);
}

export function chemicalsOf(experiment: Experiment) {
  return { solution: SOLUTIONS[experiment.solution], additive: ADDITIVES[experiment.additive] };
}

export function chaptersOf(grade: Grade): { chapter: string; items: Experiment[] }[] {
  const items = EXPERIMENTS.filter((item) => item.grade === grade);
  return [...new Set(items.map((item) => item.chapter))].map((chapter) => ({
    chapter,
    items: items.filter((item) => item.chapter === chapter),
  }));
}

/** Kí hiệu các nguyên tố có mặt trong thí nghiệm, suy ra từ phương trình hoặc công thức. */
export function elementsOf(experiment: Experiment): string[] {
  const { solution, additive } = chemicalsOf(experiment);
  const formulas = experiment.equation
    ? parseEquation(experiment.equation).left.map((term) => term.formula)
    : [solution.parse, additive.parse].filter((item): item is string => Boolean(item));
  return [...new Set(formulas.flatMap((formula) => Object.keys(parseFormula(formula).atoms)))];
}

/** Ba đáp án, thứ tự cố định theo từng thí nghiệm. */
export function guessesFor(experiment: Experiment): string[] {
  const options = [experiment.title, ...experiment.wrong];
  const seed = [...experiment.id].reduce((sum, char) => sum + char.charCodeAt(0), 0);
  const shift = seed % 3;
  const rotated = [...options.slice(shift), ...options.slice(0, shift)];
  return seed % 2 ? rotated : rotated.reverse();
}
