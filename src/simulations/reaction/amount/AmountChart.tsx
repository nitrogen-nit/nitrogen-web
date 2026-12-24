import { useState, type PointerEvent } from 'react';
import { curveOf, formatNumber, unitOf, type AmountSpec } from './amounts';
import { curveAt } from './useAmountLab';

const WIDTH = 298;
const HEIGHT = 122;
const LEFT = 8;
const RIGHT = 290;
const TOP = 22;
const BOTTOM = 100;

/** Đồ thị hiện dần theo tay rót. Phần mờ là đoạn đã khám phá ở những cốc trước. */
export function AmountChart({ spec, settled, explored }: { spec: AmountSpec; settled: number; explored: number }) {
  const [hover, setHover] = useState<number | null>(null);
  const { max } = spec.add;
  const { kind, label } = spec.measure;
  const curve = curveOf(spec);
  const floor = kind === 'temperature' ? 25 : 0;
  const top = Math.max(...curve.map((point) => point.value));
  const digits = kind === 'solid' || kind === 'gas' ? 2 : 1;
  const x = (amount: number) => LEFT + (amount / max) * (RIGHT - LEFT);
  const y = (value: number) => BOTTOM - ((value - floor) / (top - floor)) * (BOTTOM - TOP);

  const lineTo = (amount: number) =>
    [...curve.filter((point) => point.amount < amount), { amount, value: curveAt(spec, amount) }]
      .map((point, i) => `${i ? 'L' : 'M'}${x(point.amount).toFixed(1)} ${y(point.value).toFixed(1)}`)
      .join('');

  function handleMove(event: PointerEvent<SVGSVGElement>) {
    const box = event.currentTarget.getBoundingClientRect();
    const at = (((event.clientX - box.left) / box.width) * WIDTH - LEFT) / (RIGHT - LEFT);
    const amount = Math.round(at * max);
    setHover(amount >= 0 && amount <= explored ? amount : null);
  }

  const shown = hover ?? settled;
  const value = curveAt(spec, shown);
  const labelX = Math.min(RIGHT - 4, Math.max(LEFT + 4, x(shown)));
  return (
    <figure className="lab-chart">
      <figcaption>{label}</figcaption>
      <svg
        viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
        role="img"
        aria-label={`${label}: ${formatNumber(curveAt(spec, settled), digits)} khi đã cho ${Math.round(settled)} ${unitOf(spec)} ${spec.add.formula}`}
        onPointerMove={handleMove}
        onPointerLeave={() => setHover(null)}
      >
        <line x1={LEFT} x2={RIGHT} y1={BOTTOM} y2={BOTTOM} className="lab-chart-axis" />
        {[0, max / 2, max].map((tick, i) => (
          <text key={tick} x={x(tick)} y={BOTTOM + 16} textAnchor={['start', 'middle', 'end'][i] as 'start' | 'middle' | 'end'}>
            {Number.isInteger(tick) ? tick : ''}
            {i === 2 && ` ${unitOf(spec)}`}
          </text>
        ))}
        {explored > settled && <path d={lineTo(explored)} className="lab-chart-explored" />}
        <path d={lineTo(settled)} className="lab-chart-line" />
        {hover !== null && <line x1={x(hover)} x2={x(hover)} y1={TOP - 4} y2={BOTTOM} className="lab-chart-cross" />}
        <circle cx={x(shown)} cy={y(value)} r="5" className="lab-chart-dot" />
        <text
          x={labelX}
          y={y(value) - 10}
          textAnchor={labelX < 50 ? 'start' : labelX > WIDTH - 60 ? 'end' : 'middle'}
          className="lab-chart-value"
        >
          {formatNumber(value, digits)}
          {hover !== null && ` ở ${hover} ${unitOf(spec)}`}
        </text>
      </svg>
    </figure>
  );
}
