import { useCallback, useEffect, useRef, useState } from 'react';
import type { Additive } from '../chemicals';
import type { AmountPose } from '../stage/labStage';
import { addTo, advance, EMPTY_CUP, liquidColor, MAX_ML, MAX_PIECES, piecesOf, sedimentOf, type Cup } from './cup';
import { loadNotebook, noteDown } from './missions';
import { findReagent, type Reagent } from './shelf';

interface BenchState {
  cup: Cup;
  /** Độ mạnh của bọt và của kết tủa đang bị khuấy, 0 → 1. Tắt dần chứ không tắt phụt. */
  fizz: number;
  stir: number;
}

const START: BenchState = { cup: EMPTY_CUP, fizz: 0, stir: 0 };
/** Tốc độ lúc mới rót, đơn vị mỗi giây; giữ lâu thì chảy nhanh dần. */
const RATE = { solution: 4, gas: 14, piece: 0 };

export function useBench() {
  const [state, setState] = useState(START);
  const [reagent, setReagent] = useState<Reagent>(() => findReagent('cuso4'));
  const [isPouring, setIsPouring] = useState(false);
  const [book, setBook] = useState(loadNotebook);
  const heldRef = useRef(0);

  useEffect(() => {
    const isStill = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let frameId = 0;
    let last = performance.now();
    const tick = (now: number) => {
      const seconds = Math.min(0.1, Math.max(0, (now - last) / 1000));
      last = now;
      let pouredNow = 0;
      if (isPouring) {
        heldRef.current += seconds;
        pouredNow = RATE[reagent.kind] * (0.6 + Math.min(4, heldRef.current * 1.4)) * seconds;
      }
      setState((current) => {
        const before = pouredNow > 0 ? addTo(current.cup, reagent, pouredNow) : current.cup;
        const cup = advance(before, seconds);
        const fizz = Math.max(Math.min(1, cup.gasRate / 0.002), current.fizz - seconds * 0.8);
        const stir = Math.max(Math.min(1, cup.solidRate / 0.0015), current.stir - seconds * 0.35);
        if (cup === current.cup && fizz <= 0 && stir <= 0 && current.fizz === 0 && current.stir === 0) {
          return current;
        }
        return { cup, fizz: isStill ? 0 : Math.max(0, fizz), stir: isStill ? 0 : Math.max(0, stir) };
      });
      frameId = requestAnimationFrame(tick);
    };
    frameId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frameId);
  }, [isPouring, reagent]);

  const { cup } = state;
  useEffect(() => {
    setBook((current) => noteDown(current, cup));
  }, [cup]);

  const isFull = reagent.kind === 'solution' ? cup.ml >= MAX_ML : reagent.kind === 'piece' && cup.pieces.length >= MAX_PIECES;
  useEffect(() => {
    if (isFull) {
      setIsPouring(false);
    }
  }, [isFull]);

  const pour = useCallback((next: boolean) => {
    heldRef.current = 0;
    setIsPouring(next);
  }, []);

  const add = useCallback(
    (amount: number) => setState((current) => ({ ...current, cup: addTo(current.cup, reagent, amount) })),
    [reagent],
  );

  const take = useCallback((next: Reagent) => {
    setIsPouring(false);
    setReagent(next);
  }, []);

  const empty = useCallback(() => {
    setIsPouring(false);
    setState(START);
  }, []);

  return { ...state, reagent, isPouring, isFull, book, pour, add, take, empty };
}

export type Bench = ReturnType<typeof useBench>;

const FORMS = { solution: 'solution', gas: 'gas', piece: 'strip' } as const;

function boardFor(cup: Cup, reagent: Reagent): string[] {
  const latest = cup.history.at(-1);
  if (!latest) {
    return ['Tự pha chế', reagent.formula, '→ ?'];
  }
  const [left, right] = latest.equation.split(' → ');
  return latest.equation.length > 24 ? [left, `→ ${right}`] : [latest.equation];
}

export function poseOf({ cup, fizz, stir, reagent, isPouring, isFull }: Bench): AmountPose {
  const { grams, color } = sedimentOf(cup);
  const { looks } = piecesOf(cup);
  const { formula, name, color: tint } = reagent;
  const additive: Additive = {
    formula, name, color: tint, form: reagent.id === 'caco3' ? 'lump' : FORMS[reagent.kind],
  };
  return {
    kind: reagent.kind,
    isPouring,
    share: reagent.kind === 'piece' && isFull ? 1 : 0,
    pieces: cup.pieces.length,
    reacted: 0,
    // Căn bậc hai để vài phần trăm gam vẫn nhìn thấy.
    solid: grams > 0 ? Math.min(1, Math.sqrt(grams / 4)) : 0,
    solidColor: color,
    stir: grams > 0 ? Math.max(stir, 0.12) : 0,
    fizz: Math.max(fizz, reagent.kind === 'gas' && isPouring ? 0.7 : 0),
    liquidColor: liquidColor(cup),
    temperature: cup.temperature,
    boardLines: boardFor(cup, reagent),
    bench: {
      solution: { formula: '', name: '', color: '#DCEBF5' },
      additive,
      fill: cup.ml / MAX_ML,
      pieces: looks,
    },
  };
}
