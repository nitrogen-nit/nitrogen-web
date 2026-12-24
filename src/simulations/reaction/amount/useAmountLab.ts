import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { Performance } from '../professor';
import type { Experiment } from '../reactionData';
import type { AmountPose } from '../stage/labStage';
import {
  amountSpecOf,
  curveOf,
  formatNumber,
  judge,
  liquidColorOf,
  momentAt,
  outcomeAt,
  type AmountSpec,
  type Judgement,
} from './amounts';
import { loadSolved, saveSolved, solvedOf } from './solvedGoals';

/** Phản ứng đuổi theo lượng vừa cho vào nhanh cỡ nào (1/giây). Chất rắn tan chậm hơn. */
const SPEED = { solution: 5, gas: 4, piece: 1.1 };
/** Giữ liên tục thì chừng này giây là hết bình nếu không tăng tốc. */
const EMPTY_SECONDS = 24;

const IDLE: Performance = { line: 'Rót bao nhiêu là tùy em, ta chỉ đứng xem!', mood: 'sly' };
const SAID: Record<Judgement, Performance> = {
  right: { line: 'Chuẩn không cần chỉnh! Tay em khéo thật!', mood: 'proud' },
  less: { line: 'Chưa tới đâu, thêm chút nữa!', mood: 'waiting' },
  more: { line: 'Quá tay mất rồi! Lấy cốc mới nhé.', mood: 'comfort' },
  between: { line: 'Chưa đúng. Nhìn lại đồ thị xem nào.', mood: 'puzzled' },
};

const EMPTY_CUP = { added: 0, settled: 0 };

/** Trạng thái của chế độ tự chọn lượng: rót bao nhiêu, phản ứng tới đâu, thử thách nào đã xong. */
export function useAmountLab(experiment: Experiment, isActive: boolean) {
  const spec = isActive ? amountSpecOf(experiment.id) : undefined;
  const [cup, setCup] = useState(EMPTY_CUP);
  const [isPouring, setIsPouring] = useState(false);
  /** Lượng nhiều nhất từng rót: phần đồ thị đã khám phá, giữ lại khi lấy cốc mới. */
  const [explored, setExplored] = useState(0);
  const [solved, setSolved] = useState(loadSolved);
  const [goalIndex, setGoalIndex] = useState(0);
  const [verdict, setVerdict] = useState<Judgement | null>(null);
  const heldRef = useRef(0);

  useEffect(() => {
    setCup(EMPTY_CUP);
    setIsPouring(false);
    setExplored(0);
    setVerdict(null);
    const done = solvedOf(loadSolved(), experiment.id);
    const next = amountSpecOf(experiment.id)?.goals.findIndex((_, i) => !done.includes(i)) ?? 0;
    setGoalIndex(Math.max(0, next));
  }, [experiment, isActive]);

  const isSettling = cup.added !== cup.settled;
  useEffect(() => {
    if (!spec || !(isPouring || isSettling)) {
      return;
    }
    const { max, kind } = spec.add;
    const isStill = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let frameId = 0;
    let last = performance.now();
    const tick = (now: number) => {
      const seconds = Math.min(0.1, Math.max(0, (now - last) / 1000));
      last = now;
      heldRef.current += seconds;
      // Mới bấm thì rót nhỏ giọt cho dễ canh, giữ lâu mới chảy nhanh.
      const rate = (max / EMPTY_SECONDS) * (0.6 + Math.min(3.4, heldRef.current * 1.3));
      setCup(({ added, settled }) => {
        const nextAdded = isPouring ? Math.min(max, added + rate * seconds) : added;
        const nextSettled = settled + (nextAdded - settled) * (1 - Math.exp(-SPEED[kind] * seconds));
        const isClose = Math.abs(nextAdded - nextSettled) < max * 0.001;
        return { added: nextAdded, settled: isStill || (isClose && !isPouring) ? nextAdded : nextSettled };
      });
      frameId = requestAnimationFrame(tick);
    };
    frameId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frameId);
  }, [spec, isPouring, isSettling]);

  useEffect(() => {
    setExplored((value) => Math.max(value, cup.settled));
  }, [cup.settled]);

  const isFull = spec !== undefined && cup.added >= spec.add.max;
  useEffect(() => {
    if (isFull) {
      setIsPouring(false);
    }
  }, [isFull]);

  const add = useCallback(
    (amount: number) => {
      const max = spec?.add.max ?? 0;
      setVerdict(null);
      setCup((value) => ({ ...value, added: Math.min(max, Math.round(value.added) + amount) }));
    },
    [spec],
  );

  const pour = useCallback((next: boolean) => {
    heldRef.current = 0;
    setIsPouring(next);
    if (next) {
      setVerdict(null);
    } else {
      // Bảng chỉ hiện số nguyên, nên dừng ở đúng số đang hiện.
      setCup((value) => ({ ...value, added: Math.round(value.added) }));
    }
  }, []);

  const newCup = useCallback(() => {
    setIsPouring(false);
    setVerdict(null);
    setCup(EMPTY_CUP);
  }, []);

  // Vừa đổi thí nghiệm thì số thứ tự cũ có thể vượt quá danh sách mới.
  const currentGoal = Math.min(goalIndex, (spec?.goals.length ?? 1) - 1);

  function submit(): Judgement | null {
    const goal = spec?.goals[currentGoal];
    if (!goal) {
      return null;
    }
    const result = judge(goal, Math.round(cup.added));
    setVerdict(result);
    if (result === 'right') {
      setSolved((current) => saveSolved(current, experiment.id, currentGoal));
    }
    return result;
  }

  function nextGoal() {
    setVerdict(null);
    setGoalIndex(currentGoal + 1);
  }

  const outcome = useMemo(() => spec && outcomeAt(spec, cup.settled), [spec, cup.settled]);
  const moment = spec && momentAt(spec, Math.round(cup.settled));
  const spoken: Performance = verdict ? SAID[verdict] : moment ?? IDLE;

  return {
    spec,
    outcome,
    added: cup.added,
    settled: cup.settled,
    explored,
    isPouring,
    isFull,
    moment,
    performance: spoken,
    pose: spec && outcome && poseOf(spec, cup, isPouring),
    goalIndex: currentGoal,
    verdict,
    solved: solvedOf(solved, experiment.id),
    allSolved: solved,
    add,
    pour,
    newCup,
    submit,
    nextGoal,
    openGoal: (index: number) => {
      setVerdict(null);
      setGoalIndex(index);
    },
  };
}

export type AmountLabState = ReturnType<typeof useAmountLab>;

function poseOf(spec: AmountSpec, { added, settled }: typeof EMPTY_CUP, isPouring: boolean): AmountPose {
  const { add, cup, measure } = spec;
  const now = outcomeAt(spec, settled);
  const waiting = Math.abs(added - settled) / add.max;
  let solid: number | null = null;
  if (measure.kind === 'solid') {
    const top = Math.max(...curveOf(spec).map((point) => point.value));
    solid = curveAt(spec, settled) / top;
  }
  const isPiece = add.kind === 'piece';
  // Chỉ sủi bọt khi còn chất rắn đang tan và còn chất trong cốc để phản ứng.
  const comingGas = isPiece ? outcomeAt(spec, added).extents[0] - now.extents[0] : 0;
  return {
    kind: add.kind,
    isPouring,
    share: added / add.max,
    pieces: isPiece ? Math.round(added) : 0,
    reacted: isPiece ? now.extents[0] / (add.molPerPiece ?? 1) : 0,
    solid,
    solidColor: spec.solidColor,
    stir: solid === null ? 0 : Math.min(1, solid * 2) * (0.3 + 0.7 * Math.min(1, waiting * 40)),
    fizz: isPiece ? Math.min(1, (comingGas / (add.molPerPiece ?? 1)) * 1.6) : add.kind === 'gas' && isPouring ? 0.7 : 0,
    liquidColor: liquidColorOf(spec, now),
    temperature: now.temperature,
    boardLines: [
      `${cup.solutes[0].formula} ${formatMolar(cup.solutes[0].molar)}`,
      `+ ${add.formula}${add.molar ? ` ${formatMolar(add.molar)}` : ''}`,
      '→ ?',
    ],
  };
}

export function formatMolar(molar: number): string {
  return `${formatNumber(molar, String(molar).split('.')[1]?.length ?? 0)} M`;
}

/** Giá trị trên đồ thị ở một lượng bất kì, nối thẳng giữa hai điểm nguyên. */
export function curveAt(spec: AmountSpec, amount: number): number {
  const curve = curveOf(spec);
  const index = Math.min(curve.length - 1, Math.floor(amount));
  const next = curve[Math.min(curve.length - 1, index + 1)];
  return curve[index].value + (next.value - curve[index].value) * (amount - index);
}
