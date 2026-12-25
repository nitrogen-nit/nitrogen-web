import { molarMass } from '../amount/amounts';
import { mixColor } from '../reactionEngine';
import { plain, RULES, type Rule } from './rules';
import { SHELF, type Reagent } from './shelf';

export const MAX_ML = 250;
export const MAX_PIECES = 12;
const ROOM = 25;
const TINY = 1e-9;
const CLEAR = '#DCEBF5';

export interface Cup {
  ml: number;
  /** Số mol của mọi thứ đang nằm trong cốc. */
  moles: Record<string, number>;
  /** Số mol khí đã bay ra. */
  gases: Record<string, number>;
  /** Id các viên chất rắn, theo thứ tự thả. */
  pieces: string[];
  hasIndicator: boolean;
  temperature: number;
  /** Các phản ứng đã xảy ra, cũ trước mới sau. */
  history: Rule[];
  /** Mol khí thoát ra và mol kết tủa đổi khác ở bước vừa rồi, dùng để vẽ bọt và khuấy. */
  gasRate: number;
  solidRate: number;
}

export const EMPTY_CUP: Cup = {
  ml: 0, moles: {}, gases: {}, pieces: [], hasIndicator: false, temperature: ROOM, history: [], gasRate: 0, solidRate: 0,
};

/** Chất rắn và cách tả bằng lời. Có tên ở đây nghĩa là không tan. */
export const SOLIDS: Record<string, { color: string; look: string }> = {
  'AgCl': { color: '#F7F7F5', look: 'kết tủa trắng' },
  'AgI': { color: '#EBD75A', look: 'kết tủa vàng đậm' },
  'Ag₂O': { color: '#4A3A30', look: 'kết tủa nâu đen' },
  'Ag₂CO₃': { color: '#EDE6B8', look: 'kết tủa vàng nhạt' },
  'Ag₂SO₄': { color: '#F4F4F2', look: 'kết tủa trắng' },
  'BaSO₄': { color: '#FFFFFF', look: 'kết tủa trắng' },
  'BaCO₃': { color: '#FFFFFF', look: 'kết tủa trắng' },
  'CaCO₃': { color: '#F4F2EC', look: 'kết tủa trắng' },
  'CaSO₄': { color: '#F7F7F5', look: 'kết tủa trắng' },
  'Ca(OH)₂': { color: '#F7F7F5', look: 'vẩn đục trắng' },
  'MgCO₃': { color: '#FFFFFF', look: 'kết tủa trắng' },
  'ZnCO₃': { color: '#FFFFFF', look: 'kết tủa trắng' },
  'FeCO₃': { color: '#D8DCC4', look: 'kết tủa trắng xám' },
  'Cu₂(OH)₂CO₃': { color: '#4FAE8C', look: 'kết tủa xanh lục' },
  'Mg(OH)₂': { color: '#FFFFFF', look: 'kết tủa trắng' },
  'Al(OH)₃': { color: '#F1F5F6', look: 'kết tủa keo trắng' },
  'Zn(OH)₂': { color: '#F7F9F9', look: 'kết tủa trắng' },
  'Fe(OH)₂': { color: '#BFD3BC', look: 'kết tủa trắng xanh' },
  'Fe(OH)₃': { color: '#9C4A22', look: 'kết tủa nâu đỏ' },
  'Cu(OH)₂': { color: '#4FA3E0', look: 'kết tủa xanh lam' },
  'CuI': { color: '#EFE8DA', look: 'kết tủa trắng' },
  'Ag': { color: '#C9CED2', look: 'bạc kim loại màu xám trắng' },
  'Cu': { color: '#A5522B', look: 'copper màu đỏ' },
  'Fe': { color: '#5A5E62', look: 'sắt màu xám đen' },
  'Zn': { color: '#8D98A3', look: 'zinc màu xám' },
  'Al': { color: '#B9C0C6', look: 'nhôm màu xám' },
  'Mg': { color: '#C5CCD2', look: 'magnesium màu xám' },
  'Na': { color: '#C9CDD6', look: 'sodium' },
};

const GASES: Record<string, string> = {
  'H₂': 'khí H₂ không màu',
  'CO₂': 'khí CO₂ không màu',
  'NO': 'khí NO không màu, gặp không khí hóa nâu',
};

/** Màu của chất tan và nồng độ (mol/L) mà ở đó màu đậm hết cỡ. */
const TINTS: { formula: string; color: string; full: number; look: string }[] = [
  { formula: 'Fe²⁺', color: '#CFE5CC', full: 0.3, look: 'lục nhạt' },
  { formula: 'Fe³⁺', color: '#E2A23A', full: 0.3, look: 'vàng nâu' },
  { formula: 'Cu²⁺', color: '#5BB0EA', full: 0.3, look: 'xanh lam' },
  { formula: '[Cu(NH₃)₄]²⁺', color: '#2440AE', full: 0.06, look: 'xanh thẫm' },
  { formula: 'I₂', color: '#8E4A14', full: 0.05, look: 'nâu' },
];

/** Cho thêm `amount` đơn vị hóa chất, chưa tính phản ứng. */
export function addTo(cup: Cup, reagent: Reagent, amount: number): Cup {
  const isLiquid = reagent.kind === 'solution';
  const isPiece = reagent.kind === 'piece';
  const real = isLiquid ? Math.min(amount, MAX_ML - cup.ml) : isPiece ? Math.min(amount, MAX_PIECES - cup.pieces.length) : amount;
  if (real <= 0) {
    return cup;
  }
  const moles = { ...cup.moles };
  for (const [formula, mol] of Object.entries(reagent.gives)) {
    moles[formula] = (moles[formula] ?? 0) + mol * real;
  }
  const ml = cup.ml + (isLiquid ? real : 0);
  return {
    ...cup,
    moles,
    ml,
    temperature: isLiquid && ml > 0 ? (cup.temperature * cup.ml + ROOM * real) / ml : cup.temperature,
    pieces: isPiece ? [...cup.pieces, ...Array<string>(real).fill(reagent.id)] : cup.pieces,
    hasIndicator: cup.hasIndicator || Boolean(reagent.isIndicator),
  };
}

const SLIGHT = RULES.filter((rule) => rule.soluble);

function apply(moles: Record<string, number>, gases: Record<string, number>, rule: Rule, extent: number): void {
  for (const { formula, count } of rule.inputs) {
    moles[formula] = Math.max(0, moles[formula] - extent * count);
  }
  for (const { formula, count } of rule.outputs) {
    const target = formula.endsWith('↑') ? gases : moles;
    target[plain(formula)] = (target[plain(formula)] ?? 0) + extent * count;
  }
}

/** Phản ứng còn chạy được bao nhiêu mol, chưa tính tới tốc độ. */
function roomFor(rule: Rule, moles: Record<string, number>, liters: number): number {
  let extent = Infinity;
  for (const { formula, count } of rule.inputs) {
    const kept = (rule.soluble?.[formula] ?? 0) * liters;
    extent = Math.min(extent, ((moles[formula] ?? 0) - kept) / count);
  }
  if (rule.partial) {
    const free = moles['NH₃'] ?? 0;
    const made = moles[rule.partial.of] ?? 0;
    const { ratio } = rule.partial;
    extent = Math.min(extent, (ratio * free - made) / (1 + 2 * ratio));
  }
  return extent;
}

/** Cho cốc phản ứng thêm `seconds` giây. Trả lại chính cốc cũ nếu không còn gì thay đổi. */
export function advance(cup: Cup, seconds: number): Cup {
  const cooled = Math.abs(cup.temperature - ROOM) < 0.05 ? ROOM : ROOM + (cup.temperature - ROOM) * Math.exp(-seconds / 45);
  const isQuiet = cup.gasRate === 0 && cup.solidRate === 0;
  // Chưa có nước thì các chất rắn chỉ nằm cạnh nhau.
  if (cup.ml === 0) {
    return cup.moles['CO₂'] ? { ...cup, moles: { ...cup.moles, 'CO₂': 0 } } : cup;
  }
  const moles = { ...cup.moles };
  const gases = { ...cup.gases };
  const liters = cup.ml / 1000;
  const fired = new Set<Rule>();
  let heat = 0;

  // Chất ít tan được hòa lại trước, để ion của nó tham gia các phản ứng khác.
  for (const { inputs, outputs } of SLIGHT) {
    const solid = moles[outputs[0].formula] ?? 0;
    if (solid > 0) {
      for (const { formula, count } of inputs) {
        moles[formula] = (moles[formula] ?? 0) + solid * count;
      }
      moles[outputs[0].formula] = 0;
    }
  }

  const busy = new Set<string>();
  for (let round = 0; round < 400; round += 1) {
    // Luôn quay lại đầu danh sách, vì phản ứng ưu tiên có thể vừa có thêm chất.
    const next = RULES.find((rule) => !(rule.slow && busy.has(rule.slow.solid)) && roomFor(rule, moles, liters) > TINY);
    if (!next) {
      break;
    }
    let extent = roomFor(next, moles, liters);
    if (next.slow) {
      const { solid, rate } = next.slow;
      busy.add(solid);
      const count = next.inputs.find((term) => term.formula === solid)?.count ?? 1;
      const amount = Math.max(0.25, Math.min(4, moles[solid] / 0.01));
      extent = Math.min(extent, (rate * amount * seconds) / count);
    }
    apply(moles, gases, next, extent);
    heat += (next.heat ?? 0) * extent;
    fired.add(next);
  }
  // Khí sục vào mà không phản ứng thì bay đi.
  moles['CO₂'] = 0;

  const solidRate = Object.keys(SOLIDS).reduce((sum, key) => sum + Math.abs((moles[key] ?? 0) - (cup.moles[key] ?? 0)), 0);
  const gasRate = Object.keys(gases).reduce((sum, key) => sum + gases[key] - (cup.gases[key] ?? 0), 0);
  const happened = [...fired].filter((rule) => {
    const solid = rule.outputs[0]?.formula;
    return !rule.soluble || (moles[solid] ?? 0) > (cup.moles[solid] ?? 0) + TINY;
  });
  if (happened.length === 0 && isQuiet && cooled === cup.temperature && !cup.moles['CO₂'] && solidRate < TINY) {
    return cup;
  }
  const fresh = happened.filter((rule) => !cup.history.includes(rule));
  return {
    ...cup,
    moles,
    gases,
    temperature: Math.min(100, cooled + (heat * 1000) / (4.18 * cup.ml)),
    history: fresh.length > 0 ? [...cup.history, ...fresh] : cup.history,
    gasRate: seconds > 0 && gasRate > TINY ? gasRate / seconds : 0,
    solidRate: seconds > 0 && solidRate > TINY ? solidRate / seconds : 0,
  };
}

/** Chờ tới khi mọi phản ứng dừng hẳn. */
export function settle(cup: Cup): Cup {
  let current = cup;
  for (let i = 0; i < 600; i += 1) {
    const next = advance(current, 1);
    if (next.gasRate === 0 && next.solidRate === 0 && i > 0) {
      return next;
    }
    current = next;
  }
  return current;
}

const PIECE_FORMULA = new Map(SHELF.filter((item) => item.kind === 'piece').map((item) => [item.id, item]));

/** Từng viên còn lại bao nhiêu phần, viên thả trước tan trước; phần dư là chất rắn mới sinh ra. */
export function piecesOf(cup: Cup): { looks: { color: string; left: number }[]; solids: Record<string, number> } {
  const solids: Record<string, number> = {};
  for (const formula of Object.keys(SOLIDS)) {
    if ((cup.moles[formula] ?? 0) > TINY) {
      solids[formula] = cup.moles[formula];
    }
  }
  const looks = cup.pieces.map(() => ({ color: '#FFFFFF', left: 0 }));
  for (let i = cup.pieces.length - 1; i >= 0; i -= 1) {
    const reagent = PIECE_FORMULA.get(cup.pieces[i]);
    if (!reagent) {
      continue;
    }
    const whole = reagent.gives[reagent.formula];
    const taken = Math.min(whole, solids[reagent.formula] ?? 0);
    looks[i] = { color: reagent.color, left: taken / whole };
    solids[reagent.formula] = (solids[reagent.formula] ?? 0) - taken;
  }
  return { looks, solids: Object.fromEntries(Object.entries(solids).filter(([, mol]) => mol > TINY)) };
}

/** pH gần đúng; null khi cốc chưa có nước. */
export function phOf(cup: Cup): number | null {
  if (cup.ml === 0) {
    return null;
  }
  const at = (formula: string) => ((cup.moles[formula] ?? 0) / cup.ml) * 1000;
  const inRange = (value: number) => Math.min(14, Math.max(0, value));
  const ratio = (base: number, acid: number, pKa: number) => pKa + Math.log10(base / acid);
  if (at('H⁺') > 1e-6) {
    return inRange(-Math.log10(at('H⁺')));
  }
  if (at('OH⁻') > 1e-6) {
    return inRange(14 + Math.log10(at('OH⁻')));
  }
  const ammonia = at('NH₃');
  if (ammonia > 1e-4) {
    const alone = 14 - 0.5 * (4.75 - Math.log10(ammonia));
    return at('NH₄⁺') > 1e-3 ? Math.min(alone, ratio(ammonia, at('NH₄⁺'), 9.25)) : alone;
  }
  const carbonate = at('CO₃²⁻');
  if (carbonate > 1e-4) {
    const alone = 14 - 0.5 * (3.67 - Math.log10(carbonate));
    return at('HCO₃⁻') > 1e-4 ? Math.min(alone, Math.max(8.3, ratio(carbonate, at('HCO₃⁻'), 10.33))) : alone;
  }
  if (at('[Al(OH)₄]⁻') > 1e-4 || at('[Zn(OH)₄]²⁻') > 1e-4) {
    return 11;
  }
  if (at('HCO₃⁻') > 1e-4) {
    return 8.3;
  }
  // Muối của kim loại yếu bị thủy phân nên hơi chua.
  const acidic = [['Fe³⁺', 2.2], ['Al³⁺', 4.9], ['Cu²⁺', 7.5], ['Zn²⁺', 9], ['Fe²⁺', 9.5], ['NH₄⁺', 9.25]] as const;
  return acidic.reduce((ph, [ion, pKa]) => (at(ion) > 1e-4 ? Math.min(ph, Math.max(1.5, 0.5 * (pKa - Math.log10(at(ion))))) : ph), 7);
}

function toHex(rgb: string): string {
  return `#${(rgb.match(/\d+/g) ?? []).map((value) => Number(value).toString(16).padStart(2, '0')).join('')}`;
}

function isPink(cup: Cup): boolean {
  return cup.hasIndicator && (phOf(cup) ?? 0) >= 8.6;
}

export function liquidColor(cup: Cup): string {
  let color = CLEAR;
  for (const tint of TINTS) {
    const molar = cup.ml > 0 ? ((cup.moles[tint.formula] ?? 0) / cup.ml) * 1000 : 0;
    // Căn bậc hai để dung dịch loãng vẫn thấy màu.
    color = toHex(mixColor(color, tint.color, Math.sqrt(molar / tint.full)));
  }
  return isPink(cup) ? toHex(mixColor(color, '#EE4C9B', 0.75)) : color;
}

export function liquidLook(cup: Cup): string {
  if (cup.ml === 0) {
    return 'chưa có dung dịch';
  }
  const seen = TINTS.filter(({ formula, full }) => ((cup.moles[formula] ?? 0) / cup.ml) * 1000 > full * 0.03).map(({ look }) => look);
  return [...seen, ...(isPink(cup) ? ['hồng'] : [])].join(' lẫn ') || 'không màu';
}

/** Khối lượng và màu trung bình của phần chất rắn mới sinh ra. */
export function sedimentOf(cup: Cup): { grams: number; color: string } {
  let grams = 0;
  let color = '#FFFFFF';
  for (const [formula, mol] of Object.entries(piecesOf(cup).solids)) {
    const mass = mol * molarMass(formula);
    grams += mass;
    color = toHex(mixColor(color, SOLIDS[formula].color, mass / grams));
  }
  return { grams, color };
}

/** Hiện tượng của một phản ứng, suy ra từ chất tham gia và chất tạo thành. */
export function describe(rule: Rule): string {
  const inputs = rule.inputs.map((term) => term.formula);
  const outputs = rule.outputs.map((term) => term.formula);
  const parts: string[] = [];
  const lost = inputs.filter((formula) => SOLIDS[formula]);
  const made = outputs.filter((formula) => SOLIDS[formula]);
  if (lost.length > 0) {
    parts.push(`${lost.join(', ')} ${made.length > 0 ? 'chuyển dần thành chất khác' : 'tan dần'}`);
  }
  parts.push(...made.map((formula) => `có ${SOLIDS[formula].look} (${formula})`));
  parts.push(...outputs.filter((item) => item.endsWith('↑')).map((item) => `sủi bọt ${GASES[plain(item)]}`));
  const tintOf = (formulas: string[]) => TINTS.filter((tint) => formulas.includes(tint.formula));
  parts.push(...tintOf(outputs).map(({ look }) => `dung dịch có màu ${look}`));
  parts.push(...tintOf(inputs).map(({ look }) => `màu ${look} nhạt đi`));
  if (parts.length === 0) {
    return (rule.heat ?? 0) > 0 ? 'Cốc ấm lên, mắt thường không thấy gì khác.' : 'Mắt thường không thấy thay đổi.';
  }
  const text = parts.join(', ');
  return `${text[0].toUpperCase()}${text.slice(1)}.`;
}
