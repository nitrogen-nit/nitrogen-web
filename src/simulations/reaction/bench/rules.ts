import { parseEquation } from '../../../chemistry/formula';

/**
 * Các phản ứng trong cốc tự pha chế, viết dạng ion rút gọn. Thứ tự trong danh sách
 * là thứ tự ưu tiên: phản ứng đứng trước giành chất trước.
 */
export interface Rule {
  equation: string;
  inputs: Term[];
  outputs: Term[];
  /** Có chất rắn dạng miếng tham gia: chạy dần theo thời gian, mol chất rắn mỗi giây. */
  slow?: { solid: string; rate: number };
  /** Chất ít tan: chỉ kết tủa phần vượt quá độ tan (mol/L) của từng ion. */
  soluble?: Record<string, number>;
  /** Phức chỉ tạo được tới một tỉ lệ so với lượng NH₃ còn tự do. */
  partial?: { of: string; ratio: number };
  /** Nhiệt tỏa ra, kJ ứng với phương trình đã viết. */
  heat?: number;
  note?: string;
}

export interface Term {
  count: number;
  formula: string;
}

type Extra = Omit<Rule, 'equation' | 'inputs' | 'outputs'>;

export const plain = (formula: string) => formula.replace(/[↑↓]/g, '');

function rule(equation: string, extra: Extra = {}): Rule {
  const { left, right } = parseEquation(equation);
  // Khí thoát ra giữ nguyên mũi tên để không lẫn với khí đang được sục vào.
  const outputs = right.map(({ count, formula }) => ({ count, formula: formula.replace('↓', '') }));
  return {
    equation,
    inputs: left.filter((term) => term.formula !== 'H₂O'),
    outputs: outputs.filter((term) => term.formula !== 'H₂O'),
    ...extra,
  };
}

const NITRATE_NOTE = 'Trong môi trường acid, NO₃⁻ oxi hóa được kim loại. Ở đây coi như sản phẩm khử chỉ là NO.';

/** Kim loại từ mạnh tới yếu. `heat`: nhiệt tạo thành của ion trong nước, kJ/mol. */
const METALS = [
  { symbol: 'Mg', ion: 'Mg²⁺', charge: 2, heat: -467, rate: 0.004 },
  { symbol: 'Al', ion: 'Al³⁺', charge: 3, heat: -531, rate: 0.002 },
  { symbol: 'Zn', ion: 'Zn²⁺', charge: 2, heat: -154, rate: 0.0022 },
  { symbol: 'Fe', ion: 'Fe²⁺', charge: 2, heat: -89, rate: 0.0014 },
  { symbol: 'Cu', ion: 'Cu²⁺', charge: 2, heat: 65, rate: 0.0016 },
];

/** Chất oxi hóa từ mạnh tới yếu. `beats`: số kim loại đầu dãy bị nó oxi hóa. */
const OXIDANTS: { takes: number; inputs: Term[]; outputs: Term[]; heat: number; beats: number; note?: string }[] = [
  { takes: 1, inputs: [t('Ag⁺')], outputs: [t('Ag↓')], heat: -106, beats: 5 },
  {
    takes: 3, inputs: [t('H⁺', 4), t('NO₃⁻')], outputs: [t('NO↑'), t('H₂O', 2)], heat: -275, beats: 5, note: NITRATE_NOTE,
  },
  { takes: 1, inputs: [t('Fe³⁺')], outputs: [t('Fe²⁺')], heat: -41, beats: 5 },
  { takes: 2, inputs: [t('I₂')], outputs: [t('I⁻', 2)], heat: -133, beats: 4 },
  { takes: 2, inputs: [t('Cu²⁺')], outputs: [t('Cu↓')], heat: -65, beats: 4 },
  { takes: 2, inputs: [t('H⁺', 2)], outputs: [t('H₂↑')], heat: 0, beats: 4 },
  { takes: 2, inputs: [t('Fe²⁺')], outputs: [t('Fe↓')], heat: 89, beats: 3 },
  { takes: 2, inputs: [t('Zn²⁺')], outputs: [t('Zn↓')], heat: 154, beats: 2 },
  { takes: 3, inputs: [t('Al³⁺')], outputs: [t('Al↓')], heat: 531, beats: 1 },
];

function t(formula: string, count = 1): Term {
  return { formula, count };
}

function side(terms: Term[]): string {
  const merged = new Map<string, number>();
  for (const { formula, count } of terms) {
    merged.set(formula, (merged.get(formula) ?? 0) + count);
  }
  return [...merged].map(([formula, count]) => `${count > 1 ? count : ''}${formula}`).join(' + ');
}

function gcd(a: number, b: number): number {
  return b ? gcd(b, a % b) : a;
}

function metalRules(): Rule[] {
  return OXIDANTS.flatMap(({ takes, inputs, outputs, heat, beats, note }) =>
    METALS.slice(0, beats).map(({ symbol, ion, charge, heat: ionHeat, rate }) => {
      const share = gcd(takes, charge);
      const atoms = takes / share;
      const times = charge / share;
      const scale = (terms: Term[]) => terms.map((term) => ({ ...term, count: term.count * times }));
      return rule(
        `${side([t(symbol, atoms), ...scale(inputs)])} → ${side([t(ion, atoms), ...scale(outputs)])}`,
        { slow: { solid: symbol, rate }, heat: -(atoms * ionHeat + times * heat), note },
      );
    }),
  );
}

export const RULES: Rule[] = [
  // Acid gặp base và các gốc giữ được H⁺
  rule('H⁺ + OH⁻ → H₂O', { heat: 56 }),
  rule('H⁺ + NH₃ → NH₄⁺', { heat: 52 }),
  rule('[Al(OH)₄]⁻ + H⁺ → Al(OH)₃↓ + H₂O', { note: 'Thêm acid từ từ thì kết tủa keo hiện lại, thêm nữa thì tan.' }),
  rule('[Zn(OH)₄]²⁻ + 2H⁺ → Zn(OH)₂↓ + 2H₂O'),
  rule('H⁺ + CO₃²⁻ → HCO₃⁻', { note: 'Acid còn ít nên mới tạo HCO₃⁻, chưa có khí. Rót tiếp sẽ thấy sủi bọt.' }),
  rule('HCO₃⁻ + OH⁻ → CO₃²⁻ + H₂O'),
  rule('H⁺ + HCO₃⁻ → CO₂↑ + H₂O'),
  rule('6H⁺ + 5I⁻ + IO₃⁻ → 3I₂ + 3H₂O'),
  rule('Mg(OH)₂ + 2H⁺ → Mg²⁺ + 2H₂O'),
  rule('Fe(OH)₂ + 2H⁺ → Fe²⁺ + 2H₂O'),
  rule('Zn(OH)₂ + 2H⁺ → Zn²⁺ + 2H₂O'),
  rule('Cu(OH)₂ + 2H⁺ → Cu²⁺ + 2H₂O'),
  rule('Al(OH)₃ + 3H⁺ → Al³⁺ + 3H₂O'),
  rule('Fe(OH)₃ + 3H⁺ → Fe³⁺ + 3H₂O'),
  rule('Ag₂O + 2H⁺ → 2Ag⁺ + H₂O'),
  rule('Cu₂(OH)₂CO₃ + 4H⁺ → 2Cu²⁺ + CO₂↑ + 3H₂O'),
  rule('MgCO₃ + 2H⁺ → Mg²⁺ + CO₂↑ + H₂O'),
  rule('ZnCO₃ + 2H⁺ → Zn²⁺ + CO₂↑ + H₂O'),
  rule('FeCO₃ + 2H⁺ → Fe²⁺ + CO₂↑ + H₂O'),
  rule('Ag₂CO₃ + 2H⁺ → 2Ag⁺ + CO₂↑ + H₂O'),
  rule('BaCO₃ + 2H⁺ → Ba²⁺ + CO₂↑ + H₂O'),
  rule('CaCO₃ + 2H⁺ → Ca²⁺ + CO₂↑ + H₂O', { slow: { solid: 'CaCO₃', rate: 0.003 } }),
  rule('[Cu(NH₃)₄]²⁺ + 4H⁺ → Cu²⁺ + 4NH₄⁺'),
  rule('[Zn(NH₃)₄]²⁺ + 4H⁺ → Zn²⁺ + 4NH₄⁺'),
  rule('[Ag(NH₃)₂]⁺ + 2H⁺ → Ag⁺ + 2NH₄⁺'),

  // Muối bạc, từ ít tan nhất
  rule('Ag⁺ + I⁻ → AgI↓'),
  rule('[Ag(NH₃)₂]⁺ + I⁻ → AgI↓ + 2NH₃', { note: 'AgI ít tan đến mức NH₃ cũng không giữ nổi Ag⁺.' }),
  rule('AgCl + I⁻ → AgI↓ + Cl⁻', { note: 'Kết tủa trắng hóa vàng, vì AgI còn ít tan hơn AgCl.' }),
  rule('Ag₂O + 2I⁻ + H₂O → 2AgI↓ + 2OH⁻'),
  rule('Ag₂CO₃ + 2I⁻ → 2AgI↓ + CO₃²⁻'),
  rule('Ag⁺ + Cl⁻ → AgCl↓'),
  rule('Ag₂O + 2Cl⁻ + H₂O → 2AgCl↓ + 2OH⁻'),
  rule('Ag₂CO₃ + 2Cl⁻ → 2AgCl↓ + CO₃²⁻'),

  // Ion kim loại oxi hóa I⁻, và Ag⁺ oxi hóa Fe²⁺
  rule('2Fe³⁺ + 2I⁻ → 2Fe²⁺ + I₂', { note: 'Fe³⁺ lấy electron của I⁻. Màu nâu là của I₂.' }),
  rule('2Cu²⁺ + 4I⁻ → 2CuI↓ + I₂', { note: 'Kết tủa CuI màu trắng, nhưng I₂ nhuộm cả cốc thành nâu.' }),

  // Kết tủa sulfate và hydroxide
  rule('Ba²⁺ + SO₄²⁻ → BaSO₄↓'),
  rule('BaCO₃ + SO₄²⁻ → BaSO₄↓ + CO₃²⁻'),
  rule('Fe³⁺ + 3OH⁻ → Fe(OH)₃↓'),
  rule('Al³⁺ + 3OH⁻ → Al(OH)₃↓', { note: 'Al(OH)₃ lưỡng tính: thêm NaOH nữa nó sẽ tan.' }),
  rule('Cu²⁺ + 2OH⁻ → Cu(OH)₂↓'),
  rule('Zn²⁺ + 2OH⁻ → Zn(OH)₂↓', { note: 'Zn(OH)₂ lưỡng tính: thêm NaOH nữa nó sẽ tan.' }),
  rule('Fe²⁺ + 2OH⁻ → Fe(OH)₂↓', { note: 'Để ngoài không khí, kết tủa này sẽ dần hóa nâu đỏ vì thành Fe(OH)₃.' }),
  rule('2Ag⁺ + 2OH⁻ → Ag₂O↓ + H₂O', { note: 'AgOH không bền, tách nước ngay thành Ag₂O.' }),
  rule('Mg²⁺ + 2OH⁻ → Mg(OH)₂↓'),
  rule('Ag⁺ + Fe²⁺ → Ag↓ + Fe³⁺'),

  // Muối carbonate
  rule('2Fe³⁺ + 3CO₃²⁻ + 3H₂O → 2Fe(OH)₃↓ + 3CO₂↑', { note: 'Muối carbonate của Fe³⁺ bị thủy phân ngay nên ra hydroxide và khí CO₂.' }),
  rule('2Al³⁺ + 3CO₃²⁻ + 3H₂O → 2Al(OH)₃↓ + 3CO₂↑', { note: 'Muối carbonate của Al³⁺ bị thủy phân ngay nên ra hydroxide và khí CO₂.' }),
  rule('Fe³⁺ + 3HCO₃⁻ → Fe(OH)₃↓ + 3CO₂↑'),
  rule('Al³⁺ + 3HCO₃⁻ → Al(OH)₃↓ + 3CO₂↑'),
  rule('2Cu²⁺ + 2CO₃²⁻ + H₂O → Cu₂(OH)₂CO₃↓ + CO₂↑'),
  rule('Ba²⁺ + CO₃²⁻ → BaCO₃↓'),
  rule('Ca²⁺ + CO₃²⁻ → CaCO₃↓'),
  rule('2Ag⁺ + CO₃²⁻ → Ag₂CO₃↓'),
  rule('Zn²⁺ + CO₃²⁻ → ZnCO₃↓'),
  rule('Fe²⁺ + CO₃²⁻ → FeCO₃↓'),
  rule('Mg²⁺ + CO₃²⁻ → MgCO₃↓'),
  rule('Cu₂(OH)₂CO₃ + 2OH⁻ → 2Cu(OH)₂↓ + CO₃²⁻'),
  rule('MgCO₃ + 2OH⁻ → Mg(OH)₂↓ + CO₃²⁻'),
  rule('ZnCO₃ + 2OH⁻ → Zn(OH)₂↓ + CO₃²⁻'),
  rule('FeCO₃ + 2OH⁻ → Fe(OH)₂↓ + CO₃²⁻'),
  rule('Ag₂CO₃ + 2OH⁻ → Ag₂O↓ + CO₃²⁻ + H₂O'),

  // Ammonia: làm kết tủa hydroxide, rồi hòa tan vài chất nhờ tạo phức
  rule('Fe³⁺ + 3NH₃ + 3H₂O → Fe(OH)₃↓ + 3NH₄⁺'),
  rule('Al³⁺ + 3NH₃ + 3H₂O → Al(OH)₃↓ + 3NH₄⁺', { note: 'NH₃ là base yếu nên dù dư cũng không hòa tan được Al(OH)₃.' }),
  rule('Cu²⁺ + 2NH₃ + 2H₂O → Cu(OH)₂↓ + 2NH₄⁺'),
  rule('Zn²⁺ + 2NH₃ + 2H₂O → Zn(OH)₂↓ + 2NH₄⁺'),
  rule('Fe²⁺ + 2NH₃ + 2H₂O → Fe(OH)₂↓ + 2NH₄⁺'),
  rule('Mg²⁺ + 2NH₃ + 2H₂O → Mg(OH)₂↓ + 2NH₄⁺'),
  rule('NH₄⁺ + OH⁻ → NH₃ + H₂O', { note: 'Có mùi khai của NH₃. Đun nóng thì khí bay ra nhiều.' }),
  rule('Cu(OH)₂ + 4NH₃ → [Cu(NH₃)₄]²⁺ + 2OH⁻', { note: 'NH₃ dư tạo phức với Cu²⁺, cho dung dịch xanh thẫm.' }),
  rule('Cu₂(OH)₂CO₃ + 8NH₃ → 2[Cu(NH₃)₄]²⁺ + CO₃²⁻ + 2OH⁻'),
  rule('Zn(OH)₂ + 4NH₃ → [Zn(NH₃)₄]²⁺ + 2OH⁻'),
  rule('ZnCO₃ + 4NH₃ → [Zn(NH₃)₄]²⁺ + CO₃²⁻'),
  rule('Ag₂O + 4NH₃ + H₂O → 2[Ag(NH₃)₂]⁺ + 2OH⁻', { note: 'Dung dịch này là thuốc thử Tollens.' }),
  rule('Ag₂CO₃ + 4NH₃ → 2[Ag(NH₃)₂]⁺ + CO₃²⁻'),
  rule('Ag⁺ + 2NH₃ → [Ag(NH₃)₂]⁺'),
  rule('AgCl + 2NH₃ → [Ag(NH₃)₂]⁺ + Cl⁻', {
    partial: { of: '[Ag(NH₃)₂]⁺', ratio: 0.05 },
    note: 'AgCl tan dần khi NH₃ thật dư. AgI thì không, nhờ vậy phân biệt được hai chất.',
  }),

  // Hydroxide lưỡng tính tan trong kiềm dư
  rule('Al(OH)₃ + OH⁻ → [Al(OH)₄]⁻', { note: 'Kiềm dư hòa tan Al(OH)₃, vì đây là hydroxide lưỡng tính.' }),
  rule('Zn(OH)₂ + 2OH⁻ → [Zn(OH)₄]²⁻', { note: 'Kiềm dư hòa tan Zn(OH)₂, vì đây là hydroxide lưỡng tính.' }),
  rule('[Al(OH)₄]⁻ + NH₄⁺ → Al(OH)₃↓ + NH₃ + H₂O'),
  rule('[Zn(OH)₄]²⁻ + 2NH₄⁺ → Zn(OH)₂↓ + 2NH₃ + 2H₂O'),
  rule('[Al(OH)₄]⁻ + HCO₃⁻ → Al(OH)₃↓ + CO₃²⁻ + H₂O'),
  rule('3I₂ + 6OH⁻ → 5I⁻ + IO₃⁻ + 3H₂O'),

  // CO₂ sục vào
  rule('CO₂ + 2OH⁻ → CO₃²⁻ + H₂O', { heat: 89 }),
  rule('[Al(OH)₄]⁻ + CO₂ → Al(OH)₃↓ + HCO₃⁻'),
  rule('[Zn(OH)₄]²⁻ + 2CO₂ → Zn(OH)₂↓ + 2HCO₃⁻'),
  rule('NH₃ + CO₂ + H₂O → NH₄⁺ + HCO₃⁻'),
  rule('CO₃²⁻ + CO₂ + H₂O → 2HCO₃⁻'),
  rule('CaCO₃ + CO₂ + H₂O → Ca²⁺ + 2HCO₃⁻', { note: 'Đá vôi tan trong nước có CO₂ như vậy, lâu ngày tạo thành hang động.' }),
  rule('BaCO₃ + CO₂ + H₂O → Ba²⁺ + 2HCO₃⁻'),

  // Chất ít tan
  rule('2Ag⁺ + SO₄²⁻ → Ag₂SO₄↓', { soluble: { 'Ag⁺': 0.03, 'SO₄²⁻': 0.015 }, note: 'Ag₂SO₄ ít tan, nên chỉ kết tủa khi hai dung dịch đủ đặc.' }),
  rule('Ca²⁺ + SO₄²⁻ → CaSO₄↓', { soluble: { 'Ca²⁺': 0.015, 'SO₄²⁻': 0.015 }, note: 'CaSO₄ (thạch cao) ít tan, nên chỉ kết tủa khi dung dịch đủ đặc.' }),
  rule('Ca²⁺ + 2OH⁻ → Ca(OH)₂↓', { soluble: { 'Ca²⁺': 0.02, 'OH⁻': 0.04 }, note: 'Ca(OH)₂ ít tan, phần dư làm nước vôi vẩn đục.' }),

  // Chất rắn dạng miếng
  rule('2Na + 2H₂O → 2Na⁺ + 2OH⁻ + H₂↑', { slow: { solid: 'Na', rate: 0.005 }, heat: 368, note: 'Kim loại kiềm phản ứng với nước rất mạnh. Ngoài đời chỉ được dùng mẩu bằng hạt đậu.' }),
  rule('Zn + 2[Ag(NH₃)₂]⁺ → [Zn(NH₃)₄]²⁺ + 2Ag↓', { slow: { solid: 'Zn', rate: 0.0022 } }),
  rule('Zn + [Cu(NH₃)₄]²⁺ → [Zn(NH₃)₄]²⁺ + Cu↓', { slow: { solid: 'Zn', rate: 0.0022 } }),
  rule('Cu + 2[Ag(NH₃)₂]⁺ → [Cu(NH₃)₄]²⁺ + 2Ag↓', { slow: { solid: 'Cu', rate: 0.0016 } }),
  ...metalRules(),
  rule('2Al + 2OH⁻ + 6H₂O → 2[Al(OH)₄]⁻ + 3H₂↑', { slow: { solid: 'Al', rate: 0.002 }, note: 'Nhôm tan được trong kiềm, nên không dùng xô chậu nhôm đựng nước vôi.' }),
  rule('Zn + 2OH⁻ + 2H₂O → [Zn(OH)₄]²⁻ + H₂↑', { slow: { solid: 'Zn', rate: 0.001 } }),
  rule('2Fe³⁺ + 3CaCO₃ + 3H₂O → 2Fe(OH)₃↓ + 3Ca²⁺ + 3CO₂↑', { slow: { solid: 'CaCO₃', rate: 0.001 } }),
  rule('2Al³⁺ + 3CaCO₃ + 3H₂O → 2Al(OH)₃↓ + 3Ca²⁺ + 3CO₂↑', { slow: { solid: 'CaCO₃', rate: 0.001 } }),
];
