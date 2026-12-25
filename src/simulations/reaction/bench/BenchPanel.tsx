import { formatNumber, molarMass } from '../amount/amounts';
import { formatMolar } from '../amount/useAmountLab';
import { holdHandlers } from '../amount/AmountPanel';
import { liquidLook, MAX_ML, MAX_PIECES, phOf, piecesOf } from './cup';
import type { Bench } from './useBench';

interface BenchPanelProps {
  bench: Bench;
  onPour: (isPouring: boolean) => void;
  onAdd: (amount: number) => void;
}

const GAS_ML_PER_MOL = 24790;
/** Dưới mức này thì cân và mắt thường đều không thấy. */
const VISIBLE_GRAMS = 0.005;

function phWord(ph: number): string {
  return ph < 6.5 ? 'acid' : ph > 7.5 ? 'base' : 'trung tính';
}

export function BenchPanel({ bench: { cup, reagent, isPouring, isFull }, onPour, onAdd }: BenchPanelProps) {
  const ph = phOf(cup);
  const { looks, solids } = piecesOf(cup);
  const rows = Object.entries(solids)
    .map(([formula, mol]) => ({ formula, grams: mol * molarMass(formula) }))
    .filter(({ grams }) => grams >= VISIBLE_GRAMS);
  const gases = Object.entries(cup.gases)
    .map(([formula, mol]) => ({ formula, ml: mol * GAS_ML_PER_MOL }))
    .filter(({ ml }) => ml >= 1);
  const whole = looks.filter(({ left }) => left > 0.01).length;

  return (
    <div className="lab-amount bench-panel">
      <p className="lab-amount-head">
        <strong>{reagent.formula}</strong>
        <small>{reagent.molar ? formatMolar(reagent.molar) : ''}</small>
      </p>
      <p className="bench-name">{reagent.name}</p>
      <div className="lab-amount-buttons">
        {reagent.kind === 'piece' ? (
          <button type="button" className="btn-primary" disabled={isFull} onClick={() => onAdd(1)}>
            Thả 1 viên
          </button>
        ) : (
          <>
            <button type="button" className="btn-primary lab-hold" data-active={isPouring} disabled={isFull} {...holdHandlers(onPour)}>
              {reagent.kind === 'gas' ? 'Giữ để sục khí' : 'Giữ để rót'}
            </button>
            {(reagent.kind === 'gas' ? [50] : [1, 10]).map((step) => (
              <button key={step} type="button" className="btn-secondary" disabled={isFull} onClick={() => onAdd(step)}>
                +{step} ml
              </button>
            ))}
          </>
        )}
      </div>
      {isFull && (
        <p className="bench-full">
          {reagent.kind === 'piece' ? `Cốc chỉ chứa ${MAX_PIECES} viên.` : `Cốc đã đầy ${MAX_ML} ml.`} Bấm “Cốc mới” để làm lại.
        </p>
      )}
      <dl className="bench-readings">
        <div>
          <dt>Dung dịch</dt>
          <dd>{cup.ml > 0 ? `${formatNumber(cup.ml, 0)} ml, ${liquidLook(cup)}` : 'chưa có'}</dd>
        </div>
        <div>
          <dt>pH</dt>
          <dd>{ph === null ? '–' : `khoảng ${formatNumber(ph, 0)}, ${phWord(ph)}`}</dd>
        </div>
        <div>
          <dt>Nhiệt độ</dt>
          <dd>{formatNumber(cup.temperature, 0)} °C</dd>
        </div>
        {whole > 0 && (
          <div>
            <dt>Chưa tan</dt>
            <dd>{whole} viên</dd>
          </div>
        )}
        {rows.map(({ formula, grams }) => (
          <div key={formula}>
            <dt>{formula} dưới đáy</dt>
            <dd>{formatNumber(grams, 2)} g</dd>
          </div>
        ))}
        {gases.map(({ formula, ml }) => (
          <div key={formula}>
            <dt>{formula} bay ra</dt>
            <dd>{formatNumber(ml, 0)} ml</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
