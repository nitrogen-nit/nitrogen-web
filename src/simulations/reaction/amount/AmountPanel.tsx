import type { KeyboardEvent, PointerEvent } from 'react';
import { parseEquation } from '../../../chemistry/formula';
import { AmountChart } from './AmountChart';
import { formatNumber, GAS_ML_PER_MOL, molarMass, molesPerUnit, unitOf, type AmountSpec } from './amounts';
import { formatMolar, type AmountLabState } from './useAmountLab';

/** Ít hơn mức này coi như đã hết. */
const TRACE = 1e-6;

/** Các sự kiện để một nút hoạt động kiểu "giữ thì rót, thả thì dừng", cả chuột, cảm ứng lẫn bàn phím. */
export function holdHandlers(onPour: (isPouring: boolean) => void) {
  const isTrigger = (event: KeyboardEvent) => event.key === ' ' || event.key === 'Enter';
  return {
    onPointerDown: (event: PointerEvent<HTMLElement>) => {
      if (event.button === 0) {
        event.currentTarget.setPointerCapture(event.pointerId);
        onPour(true);
      }
    },
    onPointerUp: () => onPour(false),
    onPointerCancel: () => onPour(false),
    onKeyDown: (event: KeyboardEvent) => {
      if (isTrigger(event)) {
        event.preventDefault();
        if (!event.repeat) {
          onPour(true);
        }
      }
    },
    onKeyUp: (event: KeyboardEvent) => {
      if (isTrigger(event)) {
        onPour(false);
      }
    },
    onBlur: () => onPour(false),
    // Nhấn giữ trên điện thoại không được bật menu ngữ cảnh.
    onContextMenu: (event: { preventDefault: () => void }) => event.preventDefault(),
  };
}

function phaseOf(spec: AmountSpec, formula: string): 'solid' | 'gas' | 'dissolved' {
  const terms = spec.stages.flatMap((equation) => parseEquation(equation).right.map((term) => term.formula));
  if (terms.includes(`${formula}↓`) || (spec.add.kind === 'piece' && spec.add.formula === formula)) {
    return 'solid';
  }
  return terms.includes(`${formula}↑`) ? 'gas' : 'dissolved';
}

function remark(spec: AmountSpec, formula: string, moles: number, added: number): string {
  const isReactant = formula === spec.add.formula || spec.cup.solutes.some((item) => item.formula === formula);
  if (isReactant && moles < TRACE) {
    return added > 0 ? 'hết' : '';
  }
  const phase = phaseOf(spec, formula);
  if (moles < TRACE) {
    return '';
  }
  const size =
    phase === 'solid' ? `${formatNumber(moles * molarMass(formula), 2)} g`
      : phase === 'gas' ? `${formatNumber((moles * GAS_ML_PER_MOL) / 1000, 2)} L`
        : '';
  return formula === spec.add.formula ? `dư ${size}`.trim() : size;
}

interface AmountPanelProps {
  lab: AmountLabState;
  onPour: (isPouring: boolean) => void;
  onAdd: (amount: number) => void;
}

/** Bảng điều khiển lượng: nút rót, đồ thị và số mol trong cốc. */
export function AmountPanel({ lab, onPour, onAdd }: AmountPanelProps) {
  const { spec, outcome, added, settled, explored, isFull, isPouring } = lab;
  if (!spec || !outcome) {
    return null;
  }
  const { add, cup } = spec;
  const isPiece = add.kind === 'piece';
  const [main] = cup.solutes;
  // Đủ chữ số để thêm một đơn vị là thấy số thay đổi.
  const digits = Math.min(5, Math.max(3, Math.ceil(-Math.log10(molesPerUnit(spec)) - 1e-9)));
  const verb = add.kind === 'gas' ? 'sục' : isPiece ? 'thả' : 'rót';

  return (
    <div className="lab-amount">
      <p className="lab-amount-head">
        <span>
          Đã {verb} {add.formula}
          {add.molar ? ` ${formatMolar(add.molar)}` : ''}
        </span>
        <strong>
          {Math.round(added)} <small>{unitOf(spec)}</small>
        </strong>
      </p>
      <div className="lab-amount-buttons">
        {isPiece ? (
          <button type="button" className="btn-primary" disabled={isFull} onClick={() => onAdd(1)}>
            Thả 1 viên ({formatNumber((add.molPerPiece ?? 0) * molarMass(add.formula), 2)} g)
          </button>
        ) : (
          <>
            <button type="button" className="btn-primary lab-hold" data-active={isPouring} disabled={isFull} {...holdHandlers(onPour)}>
              Giữ để {verb}
            </button>
            {add.steps.map((step) => (
              <button key={step} type="button" className="btn-secondary" disabled={isFull} onClick={() => onAdd(step)}>
                +{step} ml
              </button>
            ))}
          </>
        )}
      </div>
      <AmountChart spec={spec} settled={settled} explored={explored} />
      <table className="lab-moles">
        <caption>
          Trong cốc: {cup.ml} ml {main.formula} {formatMolar(main.molar)}
        </caption>
        <tbody>
          {spec.rows.map((formula) => {
            const moles = outcome.moles[formula] ?? 0;
            const isGas = phaseOf(spec, formula) === 'gas';
            return (
              <tr key={formula} data-empty={moles < TRACE}>
                <th scope="row">
                  {formula}
                  {isGas && ' (đã bay ra)'}
                </th>
                <td>{formatNumber(moles, digits)} mol</td>
                <td>{remark(spec, formula, moles, settled)}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
