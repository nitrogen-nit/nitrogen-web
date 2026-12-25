import { memo } from 'react';
import { formatMolar } from '../amount/useAmountLab';
import { GROUPS, SHELF, type Reagent } from './shelf';

interface ReagentShelfProps {
  current: Reagent;
  onTake: (reagent: Reagent) => void;
}

/** Kệ hóa chất: bấm một lọ là nhà bác học cầm lọ đó lên. */
export const ReagentShelf = memo(function ReagentShelf({ current, onTake }: ReagentShelfProps) {
  return (
    <div className="bench-shelf" role="group" aria-label="Kệ hóa chất">
      {GROUPS.map((group) => (
        <section key={group}>
          <h2>{group}</h2>
          <ul>
            {SHELF.filter((item) => item.group === group).map((item) => (
              <li key={item.id}>
                <button
                  type="button"
                  aria-pressed={item.id === current.id}
                  title={item.molar ? `${item.name}, ${formatMolar(item.molar)}` : item.name}
                  onClick={() => onTake(item)}
                >
                  <span className="bench-swatch" data-kind={item.kind} style={{ backgroundColor: item.color }} />
                  {item.formula}
                </button>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
});
