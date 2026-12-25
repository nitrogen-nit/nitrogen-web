import { parseFormula, toLabel } from '../../chemistry/formula';

/** Mã hạt, ví dụ `Cu^2+`, `H2O`, `NH3(g)`. Riêng `e` là electron. */
export type ParticleKind = string;
type Phase = 'gas' | 'solid' | 'dissolved';

export interface ParticleSpec {
  label: string;
  charge: number;
  atoms: Record<string, number>;
  radius: number;
  fill: string;
  ink: string;
  phase: Phase;
}

const DARK = '#1F262D';
const LIGHT = '#FFFFFF';

/** Màu nền của từng hạt; nguyên tử, bán kính và nhãn được suy ra từ mã hạt. */
const DISSOLVED: Record<string, string> = {
  'H^+': '#FFFFFF', 'H3O^+': '#F4B4B0', 'OH^-': '#F4B4B0', H2O: '#A9D8F5',
  'Li^+': '#F7C6D0', 'Na^+': '#D9CCF3', 'K^+': '#C9B3EE', 'Mg^2+': '#CFE8C9', 'Ca^2+': '#F3CFA8',
  'Sr^2+': '#F4A7A0', 'Ba^2+': '#0F766E', 'Al^3+': '#D5DBE1', 'Zn^2+': '#DCE3EA',
  'Cu^2+': '#1F6FB2', 'Fe^2+': '#A9CFA0', 'Fe^3+': '#C9772B', 'Ag^+': '#C5CED6', 'Mn^2+': '#F3D6DC',
  'NH4^+': '#BFD0F7', 'Cl^-': '#BFE3B4', 'Br^-': '#E3B08A', 'I^-': '#C7B1DA', 'F^-': '#DDF0B8',
  'NO3^-': '#C3D3F5', 'SO4^2-': '#F6DC85', 'HSO4^-': '#F2C46B', 'SCN^-': '#F0E3A0', 'MnO4^-': '#8A2A8C',
  'CH3COO^-': '#F1D9B8', 'C2H5O^-': '#E3E7B9', 'C6H11O7^-': '#F1D9B8',
  H2SO4: '#F6DC85', H2O2: '#C6E6F7', HCl: '#D7F0CF', NH3: '#BFD0F7', Cl2: '#CFE36A', Br2: '#B5521B',
  I2: '#5B2A86', CH3COOH: '#F1D9B8', CH3CHO: '#F5E2B8', C6H12O6: '#FFF3D6', C12H22O11: '#FFFFFF',
  C2H5OH: '#E3E7B9', C3H8O3: '#DDEBC8', C2H6O2: '#DDEBC8', C2H4Br2: '#EBD3BF', C6H5OH: '#F3D3DA', C6H5NH2: '#DCD3F3',
  'Fe(SCN)3': '#A3141B', C20H14O4: '#F4F4F4', 'C20H12O4^2-': '#E23C8D',
  '[Ag(NH3)2]^+': '#CBD5E4', '[Cu(NH3)4]^2+': '#1B2F9E', '[C3H7O3]2Cu': '#1F47B5',
  HNO3: '#EFE3A6', C6H6: '#E6DCC8', C6H5NO2: '#EBCF6B', C7H8: '#E6DCC8', 'C7H5O2^-': '#F1D9B8', 'C6H5O^-': '#F3C3CF',
  'HCOO^-': '#F1D9B8', CH3COOC2H5: '#F6C98B', '(C17H35COO)3C3H5': '#F2D266', 'C17H35COO^-': '#FBE9B0',
  '[C12H21O11]2Cu': '#1F47B5', CH3NH2: '#CBBFF0', 'CH3NH3^+': '#CBBFF0', 'C6H5NH3^+': '#DCD3F3',
  C6H16N2: '#CBBFF0', C6H8O2Cl2: '#BFE3B4',
  St: '#F2EEDC', StI2: '#1E2A6B', Px: '#F3E7C4', 'Px2Cu^2+': '#7A3FA8', C2H4: '#D7DCE1',
};
const SOLID: Record<string, string> = {
  Li: '#A79BB0', Na: '#7E6BB0', K: '#6A4FB3', Mg: '#8CA08A', Ca: '#A98E6B', Al: '#8D99A5', Zn: '#7C8A98',
  Fe: '#6E7378', Cu: '#A8522A', Ag: '#B9C2CA', C: '#2B2F33', S: '#F2D545', MnO2: '#3A2E2A',
  'Cu(OH)2': '#3F97D6', 'Fe(OH)3': '#9C4A1E', 'Fe(OH)2': '#C9DEC7', 'Al(OH)3': '#F4F7F9',
  BaSO4: '#FFFFFF', CaCO3: '#F1EDE4', CaC2: '#8E8A86', AgCl: '#FFFFFF', AgBr: '#F3EBB9', AgI: '#F2DB55',
  MgO: '#FFFFFF', Fe3O4: '#3B3A40', Fe2O3: '#A33B22', Al2O3: '#EEF1F4', Cu2O: '#B8371F', NH4Cl: '#FFFFFF',
  C6H2Br3OH: '#FFFFFF', C6H2Br3NH2: '#FFFFFF', Ag2C2: '#F0E3A0', CuO: '#2E2B2A', CHI3: '#F2CF3A',
  '(C17H35COO)2Ca': '#FFFFFF', PxHNO3: '#F0C02E', C12H22N2O2: '#FBFAF4',
};
const GAS: Record<string, string> = {
  H2: '#FFFFFF', O2: '#F7B0AB', CO2: '#D3D8DD', SO2: '#E9EDC0', NO2: '#A8501E', 'NH3(g)': '#BFD0F7', C2H2: '#D7DCE1', CH4: '#E3E8EB',
};
const LABELS: Record<string, string> = {
  St: 'Tinh bột', StI2: 'Tinh bột·I₂', Px: 'Protein', 'Px2Cu^2+': 'Phức Cu²⁺', '[C3H7O3]2Cu': 'Phức Cu',
  'C6H11O7^-': 'C₆H₁₁O₇⁻', C20H14O4: 'HPh', 'C20H12O4^2-': 'Ph²⁻', C2H6O2: 'C₂H₄(OH)₂', C3H8O3: 'C₃H₅(OH)₃',
  C7H8: 'C₆H₅CH₃', 'C7H5O2^-': 'C₆H₅COO⁻', '(C17H35COO)3C3H5': 'Chất béo', 'C17H35COO^-': 'Xà phòng⁻',
  '(C17H35COO)2Ca': 'Cặn Ca', '[C12H21O11]2Cu': 'Phức Cu', PxHNO3: 'Protein–NO₂', C6H16N2: 'Diamine',
  C6H8O2Cl2: 'Acyl chloride', C12H22N2O2: 'Nylon',
};

function readableInk(fill: string): string {
  const channel = (i: number) => parseInt(fill.slice(1 + i * 2, 3 + i * 2), 16);
  return channel(0) * 0.299 + channel(1) * 0.587 + channel(2) * 0.114 > 140 ? DARK : LIGHT;
}

function labelWidth(label: string): number {
  return [...label].reduce((sum, char) => sum + (/[₀-₉⁰¹²³⁴-⁹⁺⁻]/.test(char) ? 0.62 : 1), 0);
}

const cache = new Map<ParticleKind, ParticleSpec>();

export function particle(kind: ParticleKind): ParticleSpec {
  const known = cache.get(kind);
  if (known) {
    return known;
  }
  let spec: ParticleSpec;
  if (kind === 'e') {
    spec = { label: 'e⁻', charge: -1, atoms: {}, radius: 8, fill: '#FFD43B', ink: '#3D3000', phase: 'dissolved' };
  } else {
    const phase: Phase = kind in GAS ? 'gas' : kind in SOLID ? 'solid' : 'dissolved';
    const fill = GAS[kind] ?? SOLID[kind] ?? DISSOLVED[kind];
    if (!fill) {
      throw new Error(`Chưa khai báo màu cho hạt ${kind}`);
    }
    const label = LABELS[kind] ?? toLabel(kind);
    const radius = Math.min(38, Math.max(13, 7 + labelWidth(label) * 4.6));
    spec = { ...parseFormula(kind), label, radius, fill, ink: readableInk(fill), phase };
  }
  cache.set(kind, spec);
  return spec;
}

/** `'2 H^+ SO4^2-'` → `['H^+', 'H^+', 'SO4^2-']` */
export function parseParticles(text: string): ParticleKind[] {
  const result: ParticleKind[] = [];
  let count = 1;
  for (const token of text.split(' ').filter(Boolean)) {
    if (/^\d+$/.test(token)) {
      count = Number(token);
    } else {
      result.push(...Array.from({ length: count }, () => token));
      count = 1;
    }
  }
  return result;
}

/** Như trên nhưng xen kẽ các loại, để ion trái dấu nằm cạnh nhau trong khung. */
export function parseMixture(text: string): ParticleKind[] {
  const all = parseParticles(text);
  const groups = [...new Set(all)].map((kind) => all.filter((item) => item === kind));
  return all
    .map((kind) => {
      const group = groups.find((items) => items[0] === kind) ?? [];
      const order = group.pop() ? group.length : 0;
      return { kind, rank: (order + 0.5) / all.filter((item) => item === kind).length };
    })
    .sort((a, b) => a.rank - b.rank)
    .map((item) => item.kind);
}
