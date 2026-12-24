import { useEffect, useMemo, useRef, useState, type CSSProperties } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { CATEGORIES, ELEMENTS, findElement, type Category, type ChemicalElement } from '../chemistry/elements';
import { AtomView } from '../components/elements/AtomView';
import { MainLayout } from '../components/MainLayout';
import { TopicPath } from '../components/TopicPath';
import { chemicalsOf, elementsOf, EXPERIMENTS } from '../simulations/reaction/reactionData';
import { mixColor } from '../simulations/reaction/reactionEngine';
import '../styles/elements.css';

type ColorMode = 'category' | 'electronegativity' | 'state';

const MODES: { id: ColorMode; label: string }[] = [
  { id: 'category', label: 'Loại nguyên tố' },
  { id: 'electronegativity', label: 'Độ âm điện' },
  { id: 'state', label: 'Trạng thái' },
];
const STATE_COLORS: Record<ChemicalElement['state'], string> = {
  Rắn: '#D5DCE2', Lỏng: '#8CC6F0', Khí: '#F6C9A0', 'Chưa rõ': '#F1F3F5',
};
const NO_DATA = '#F1F3F5';

function colorOf(element: ChemicalElement, mode: ColorMode): string {
  if (mode === 'category') {
    return CATEGORIES[element.category].color;
  }
  if (mode === 'state') {
    return STATE_COLORS[element.state];
  }
  return element.electronegativity === null
    ? NO_DATA
    : mixColor('#FFF6D9', '#EE7B50', (Number(element.electronegativity) - 0.7) / 3.3);
}

/** Số mũ Unicode của font không đều nhau, nên hiển thị bằng thẻ sup. */
function Configuration({ value }: { value: string }) {
  return value
    .split(/([⁰¹²³⁴⁵⁶⁷⁸⁹]+)/)
    .map((part, index) => (index % 2 ? <sup key={index}>{part.normalize('NFKC')}</sup> : part));
}

/** Thí nghiệm có nguyên tố này; ưu tiên thí nghiệm mà nó là nhân vật chính. */
function experimentsWith(symbol: string) {
  const isStar = (item: (typeof EXPERIMENTS)[number]) => {
    const { additive } = chemicalsOf(item);
    return additive.lattice === symbol || additive.formula === symbol || (item.effect === 'flame' && additive.formula.startsWith(symbol));
  };
  return EXPERIMENTS.filter((item) => elementsOf(item).includes(symbol))
    .sort((a, b) => Number(isStar(b)) - Number(isStar(a)))
    .slice(0, 6);
}

export function ElementsPage() {
  const [params, setParams] = useSearchParams();
  const selected = findElement(params.get('e')) ?? ELEMENTS[10];
  const [chosenMode, setMode] = useState<ColorMode | null>(null);
  const mode = chosenMode ?? MODES.find((item) => item.id === params.get('color'))?.id ?? 'category';
  const [query, setQuery] = useState('');
  const detailRef = useRef<HTMLElement>(null);

  useEffect(() => {
    document.title = `Nitrogen · ${selected.name}`;
  }, [selected]);

  const experiments = useMemo(() => experimentsWith(selected.symbol), [selected]);
  const needle = query.trim().toLowerCase();
  const matches = (item: ChemicalElement) =>
    !needle || item.symbol.toLowerCase() === needle || item.name.toLowerCase().includes(needle) || String(item.z) === needle;
  const select = (item: ChemicalElement) => {
    params.set('e', item.symbol);
    setParams(params, { replace: true, preventScrollReset: true });
    detailRef.current?.scrollIntoView({
      behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth',
      block: 'nearest',
    });
  };
  const valence = selected.shells[selected.shells.length - 1];

  return (
    <MainLayout>
      <TopicPath topicId={params.get('topic')} current={{ kind: 'element', id: selected.symbol }} />
      <div className="page-header">
        <h1 className="page-title">Bảng tuần hoàn</h1>
      </div>

      <section ref={detailRef} className="element-detail" aria-live="polite">
        <div className="atom-frame">
          <AtomView element={selected} />
          <p>
            <span className="atom-key" data-kind="proton" /> proton
            <span className="atom-key" data-kind="neutron" /> neutron
            <span className="atom-key" data-kind="valence" /> electron lớp ngoài cùng
          </p>
        </div>
        <div className="element-info">
          <div className="element-title">
            <span className="element-symbol" style={{ backgroundColor: CATEGORIES[selected.category].color }}>
              {selected.symbol}
            </span>
            <div>
              <h2>{selected.name}</h2>
              <p>{CATEGORIES[selected.category].label}</p>
            </div>
          </div>
          <p className="element-fact">{selected.fact}</p>
          <dl>
            <div><dt>Số hiệu nguyên tử</dt><dd>{selected.z}</dd></div>
            <div><dt>Nguyên tử khối</dt><dd>{selected.mass}</dd></div>
            <div><dt>Chu kì, nhóm</dt><dd>{selected.period}, {selected.group ?? 'họ f'}</dd></div>
            <div><dt>Độ âm điện</dt><dd>{selected.electronegativity ?? 'Chưa có'}</dd></div>
            <div><dt>Ở 25 °C</dt><dd>{selected.state}</dd></div>
            <div><dt>Electron lớp ngoài cùng</dt><dd>{valence}</dd></div>
            <div className="element-wide"><dt>Cấu hình electron</dt><dd><Configuration value={selected.configuration} /></dd></div>
            <div className="element-wide"><dt>Số electron từng lớp</dt><dd>{selected.shells.join(' / ')}</dd></div>
          </dl>
          {experiments.length > 0 && (
            <div className="element-experiments">
              <h3>Xem {selected.name} phản ứng</h3>
              <ul>
                {experiments.map((item) => {
                  const { solution, additive } = chemicalsOf(item);
                  return (
                    <li key={item.id}>
                      <Link to={`/lab?exp=${item.id}`}>
                        {additive.formula} + {solution.formula}
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </div>
          )}
        </div>
      </section>

      <div className="element-tools">
        <label>
          <span>Tìm nguyên tố</span>
          <input
            type="search"
            value={query}
            placeholder="Fe, iron hoặc 26"
            onChange={(event) => setQuery(event.target.value)}
          />
        </label>
        <div className="element-modes" role="group" aria-label="Tô màu theo">
          <span>Tô màu theo</span>
          {MODES.map((item) => (
            <button key={item.id} type="button" aria-pressed={mode === item.id} onClick={() => setMode(item.id)}>
              {item.label}
            </button>
          ))}
        </div>
      </div>

      <div className="element-scroll">
        <div className="element-grid">
          {ELEMENTS.map((item) => (
            <button
              key={item.z}
              type="button"
              className="element-cell"
              aria-pressed={item === selected}
              aria-label={`${item.z} ${item.name}`}
              title={item.name}
              data-dimmed={!matches(item)}
              style={{
                gridRow: item.row > 7 ? item.row + 1 : item.row,
                gridColumn: item.column,
                backgroundColor: colorOf(item, mode),
              } as CSSProperties}
              onClick={() => select(item)}
            >
              <span>{item.z}</span>
              <strong>{item.symbol}</strong>
              <span>{mode === 'electronegativity' ? (item.electronegativity ?? '–') : item.mass}</span>
            </button>
          ))}
          <span className="element-series" style={{ gridRow: 6, gridColumn: 3 }}>57–71</span>
          <span className="element-series" style={{ gridRow: 7, gridColumn: 3 }}>89–103</span>
        </div>
      </div>

      {mode === 'electronegativity' ? (
        <p className="element-legend">
          Nhạt là độ âm điện nhỏ, đậm là lớn. Trong một chu kì, màu đậm dần từ trái sang phải; trong một nhóm A,
          màu nhạt dần từ trên xuống. Ô xám là chưa có số liệu.
        </p>
      ) : (
        <ul className="element-legend">
          {(mode === 'state'
            ? Object.entries(STATE_COLORS).map(([label, color]) => ({ label, color }))
            : (Object.keys(CATEGORIES) as Category[]).map((key) => CATEGORIES[key])
          ).map(({ label, color }) => (
            <li key={label}>
              <span style={{ backgroundColor: color }} />
              {label}
            </li>
          ))}
        </ul>
      )}
      <p className="element-note">
        Mô hình Bohr giúp đếm electron theo lớp. Trong thực tế, electron không chạy trên quỹ đạo tròn mà
        chuyển động trong các orbital. Nguyên tử khối trong ngoặc là số khối của đồng vị bền nhất.
      </p>
    </MainLayout>
  );
}
