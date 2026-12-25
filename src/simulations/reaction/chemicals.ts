export interface Solution {
  formula: string;
  name: string;
  color: string;
  hot?: boolean;
  /** Mặc định là cốc thủy tinh. */
  apparatus?: 'burner' | 'crucible';
  /** Công thức để suy ra nguyên tố khi thí nghiệm không có phương trình. */
  parse?: string;
}

export interface Additive {
  formula: string;
  name: string;
  color: string;
  /** strip: thanh kim loại · nugget: mẩu nổi trên mặt nước · lump: cục rắn chìm · wire: que đốt */
  form: 'strip' | 'nugget' | 'lump' | 'solution' | 'powder' | 'gas' | 'wire';
  /** Hạt xếp thành mạng chất rắn trong khung phóng to. */
  lattice?: string;
  parse?: string;
}

const CLEAR = '#DCEBF5';

const solutions = {
  h2so4: { formula: 'H₂SO₄ đặc, nóng', name: 'Sulfuric acid', color: '#F0E2B4', hot: true },
  hcl: { formula: 'HCl', name: 'Hydrochloric acid', color: CLEAR, parse: 'HCl' },
  hno3: { formula: 'HNO₃ đặc', name: 'Nitric acid', color: '#EFEFD6' },
  ch3cooh: { formula: 'CH₃COOH', name: 'Giấm ăn', color: '#F3EEDC' },
  cuso4: { formula: 'CuSO₄', name: 'Copper(II) sulfate', color: '#5BB0EA', parse: 'CuSO4' },
  naoh: { formula: 'NaOH', name: 'Sodium hydroxide', color: CLEAR },
  agno3: { formula: 'AgNO₃', name: 'Silver nitrate', color: CLEAR },
  naf: { formula: 'NaF', name: 'Sodium fluoride', color: CLEAR, parse: 'NaF' },
  nacl: { formula: 'NaCl', name: 'Muối ăn', color: CLEAR },
  nabr: { formula: 'NaBr', name: 'Sodium bromide', color: CLEAR },
  nai: { formula: 'NaI', name: 'Sodium iodide', color: CLEAR },
  ki: { formula: 'KI', name: 'Potassium iodide', color: CLEAR },
  water: { formula: 'H₂O', name: 'Nước', color: CLEAR },
  waterPh: { formula: 'H₂O + phenolphthalein', name: 'Nước pha chất chỉ thị', color: CLEAR },
  h2o2: { formula: 'H₂O₂', name: 'Oxy già + nước rửa bát', color: CLEAR },
  fecl3: { formula: 'FeCl₃', name: 'Iron(III) chloride', color: '#E2A23A' },
  feso4: { formula: 'FeSO₄', name: 'Iron(II) sulfate', color: '#CFE5CC' },
  feso4acid: { formula: 'FeSO₄ + H₂SO₄ loãng', name: 'Iron(II) sulfate', color: '#CFE5CC' },
  alcl3: { formula: 'AlCl₃', name: 'Aluminium chloride', color: CLEAR },
  caoh2: { formula: 'Ca(OH)₂', name: 'Nước vôi trong', color: CLEAR },
  nh3: { formula: 'NH₃ đặc', name: 'Ammonia', color: CLEAR },
  nh4cl: { formula: 'NH₄Cl, đun nóng', name: 'Ammonium chloride', color: CLEAR, hot: true },
  br2: { formula: 'Nước Br₂', name: 'Nước bromine', color: '#E08A2E' },
  kmno4: { formula: 'KMnO₄', name: 'Thuốc tím', color: '#8A2A8C' },
  ethanol: { formula: 'C₂H₅OH', name: 'Ethanol', color: CLEAR },
  cuoh2: { formula: 'Cu(OH)₂', name: 'Copper(II) hydroxide', color: '#6DB9EC' },
  cuoh2hot: { formula: 'Cu(OH)₂/NaOH, đun nóng', name: 'Copper(II) hydroxide', color: '#6DB9EC', hot: true },
  phenol: { formula: 'C₆H₅OH', name: 'Phenol', color: CLEAR },
  aniline: { formula: 'C₆H₅NH₂', name: 'Aniline', color: '#EFE9D6' },
  tollens: { formula: '[Ag(NH₃)₂]OH, đun nóng', name: 'Thuốc thử Tollens', color: CLEAR, hot: true },
  starch: { formula: 'Hồ tinh bột', name: 'Từ gạo hoặc khoai', color: '#EEF1EC', parse: 'C6H10O5' },
  protein: { formula: 'Lòng trắng trứng + NaOH', name: 'Protein', color: '#EFE9CF', parse: 'CHON' },
  agnh3: { formula: '[Ag(NH₃)₂]OH', name: 'AgNO₃ trong ammonia', color: CLEAR },
  kmno4hot: { formula: 'KMnO₄, đun nóng', name: 'Thuốc tím', color: '#8A2A8C', hot: true },
  nitrating: { formula: 'HNO₃ + H₂SO₄ đặc, đun nóng', name: 'Hỗn hợp nitro hóa', color: '#EFE9C8', hot: true },
  ethanolHot: { formula: 'C₂H₅OH, đun nóng', name: 'Ethanol', color: CLEAR, hot: true },
  phenolWater: { formula: 'C₆H₅OH + H₂O', name: 'Phenol khuấy trong nước lạnh', color: '#FFFFFF' },
  iodineBase: { formula: 'I₂ + NaOH', name: 'Iodine trong kiềm', color: '#D9A24A' },
  aceticHot: { formula: 'CH₃COOH + H₂SO₄ đặc, đun nóng', name: 'Acetic acid', color: CLEAR, hot: true },
  esterHot: { formula: 'CH₃COOC₂H₅ + H₂O, đun nóng', name: 'Ethyl acetate', color: CLEAR, hot: true },
  fatHot: { formula: 'Dầu ăn + H₂O, đun nóng', name: 'Chất béo', color: CLEAR, hot: true },
  soap: { formula: 'Nước xà phòng', name: 'Sodium stearate', color: '#E6EEF0' },
  anilineWater: { formula: 'C₆H₅NH₂ + H₂O', name: 'Aniline lắc với nước', color: '#FFF9EA' },
  egg: { formula: 'Lòng trắng trứng', name: 'Protein', color: '#EFE9CF', parse: 'CHON' },
  diamine: { formula: 'H₂N(CH₂)₆NH₂', name: 'Hexamethylenediamine trong nước', color: CLEAR },
  burner: { formula: 'Ngọn lửa đèn khí', name: 'Đèn khí', color: '#3F7BFF', apparatus: 'burner' },
  oxygen: { formula: 'O₂', name: 'Khí oxygen', color: '#CFE3F0', apparatus: 'burner' },
  crucible: { formula: 'Fe₂O₃', name: 'Iron(III) oxide', color: '#A33B22', apparatus: 'crucible' },
} satisfies Record<string, Solution>;

const additives = {
  h2o: { formula: 'H₂O', name: 'Nước', color: '#BFE0F5', form: 'solution' },
  sugar: { formula: 'C₁₂H₂₂O₁₁', name: 'Đường kính', color: '#FFFFFF', form: 'powder' },
  li: { formula: 'Li', name: 'Mẩu lithium', color: '#C9CDD6', form: 'nugget', lattice: 'Li' },
  na: { formula: 'Na', name: 'Mẩu sodium', color: '#C9CDD6', form: 'nugget', lattice: 'Na' },
  k: { formula: 'K', name: 'Mẩu potassium', color: '#BFC3D2', form: 'nugget', lattice: 'K' },
  ca: { formula: 'Ca', name: 'Mẩu calcium', color: '#C8C4BA', form: 'lump', lattice: 'Ca' },
  mg: { formula: 'Mg', name: 'Dải magnesium', color: '#C5CCD2', form: 'strip', lattice: 'Mg' },
  al: { formula: 'Al', name: 'Lá nhôm', color: '#D0D6DB', form: 'strip', lattice: 'Al' },
  zn: { formula: 'Zn', name: 'Thanh zinc', color: '#94A1AE', form: 'strip', lattice: 'Zn' },
  fe: { formula: 'Fe', name: 'Đinh sắt', color: '#7B8086', form: 'strip', lattice: 'Fe' },
  cu: { formula: 'Cu', name: 'Thanh copper', color: '#B5602F', form: 'strip', lattice: 'Cu', parse: 'Cu' },
  naoh: { formula: 'NaOH', name: 'Sodium hydroxide', color: CLEAR, form: 'solution' },
  bacl2: { formula: 'BaCl₂', name: 'Barium chloride', color: CLEAR, form: 'solution', parse: 'BaCl2' },
  agno3: { formula: 'AgNO₃', name: 'Silver nitrate', color: CLEAR, form: 'solution', parse: 'AgNO3' },
  kscn: { formula: 'KSCN', name: 'Potassium thiocyanate', color: CLEAR, form: 'solution' },
  phph: { formula: 'Phenolphthalein', name: 'Chất chỉ thị', color: '#F3F3F3', form: 'solution' },
  glycerol: { formula: 'C₃H₅(OH)₃', name: 'Glycerol', color: '#EEF3EA', form: 'solution' },
  br2: { formula: 'Nước Br₂', name: 'Nước bromine', color: '#E08A2E', form: 'solution' },
  kmno4: { formula: 'KMnO₄', name: 'Thuốc tím', color: '#8A2A8C', form: 'solution' },
  ch3cho: { formula: 'CH₃CHO', name: 'Ethanal', color: CLEAR, form: 'solution' },
  glucose: { formula: 'C₆H₁₂O₆', name: 'Glucose', color: '#F6F1E1', form: 'solution' },
  iodine: { formula: 'Dung dịch I₂', name: 'Iodine', color: '#A8561A', form: 'solution', parse: 'I2' },
  nh3: { formula: 'NH₃', name: 'Ammonia', color: CLEAR, form: 'solution' },
  cuso4: { formula: 'CuSO₄', name: 'Copper(II) sulfate', color: '#5BB0EA', form: 'solution', parse: 'CuSO4' },
  caco3: { formula: 'CaCO₃', name: 'Đá vôi, vỏ trứng', color: '#EFEAE0', form: 'lump', lattice: 'CaCO3' },
  cac2: { formula: 'CaC₂', name: 'Đất đèn', color: '#77736E', form: 'lump', lattice: 'CaC2' },
  mno2: { formula: 'MnO₂', name: 'Bột xúc tác', color: '#2B2422', form: 'powder' },
  nh4cl: { formula: 'NH₄Cl', name: 'Ammonium chloride', color: '#FFFFFF', form: 'powder' },
  cl2: { formula: 'Cl₂', name: 'Khí chlorine', color: '#C9D94E', form: 'gas' },
  co2: { formula: 'CO₂', name: 'Khí carbon dioxide', color: '#C9D1D8', form: 'gas' },
  so2: { formula: 'SO₂', name: 'Khí sulfur dioxide', color: '#D8D27A', form: 'gas' },
  hclGas: { formula: 'HCl', name: 'Khí hydrogen chloride', color: '#DDE8D6', form: 'gas' },
  c2h4: { formula: 'C₂H₄', name: 'Khí ethylene', color: '#B9C4CC', form: 'gas' },
  c2h2: { formula: 'C₂H₂', name: 'Khí acetylene', color: '#B9C4CC', form: 'gas' },
  ch4: { formula: 'CH₄', name: 'Khí methane', color: '#C4CDD3', form: 'gas', parse: 'CH4' },
  toluene: { formula: 'C₆H₅CH₃', name: 'Toluene', color: '#EEE9DC', form: 'solution' },
  benzene: { formula: 'C₆H₆', name: 'Benzene', color: '#EEE9DC', form: 'solution' },
  cuo: { formula: 'CuO', name: 'Dây đồng nung đen', color: '#2A2625', form: 'strip', lattice: 'CuO' },
  ethanol: { formula: 'C₂H₅OH', name: 'Ethanol', color: CLEAR, form: 'solution' },
  sucrose: { formula: 'C₁₂H₂₂O₁₁', name: 'Nước đường', color: '#F2F1EA', form: 'solution' },
  cacl2: { formula: 'CaCl₂', name: 'Nước cứng', color: CLEAR, form: 'solution' },
  methylamine: { formula: 'CH₃NH₂', name: 'Methylamine', color: CLEAR, form: 'solution' },
  hcl: { formula: 'HCl', name: 'Hydrochloric acid', color: CLEAR, form: 'solution' },
  hno3: { formula: 'HNO₃ đặc', name: 'Nitric acid', color: '#EFEFD6', form: 'solution' },
  acylChloride: { formula: 'ClCO(CH₂)₄COCl', name: 'Adipoyl chloride trong hexane', color: '#EFEBDD', form: 'solution' },
  ethanolBurn: { formula: 'C₂H₅OH', name: 'Bông tẩm cồn', color: '#F4F4F0', form: 'wire' },
  mgBurn: { formula: 'Mg', name: 'Dải magnesium', color: '#D7DDE2', form: 'wire' },
  sBurn: { formula: 'S', name: 'Bột lưu huỳnh', color: '#F2D545', form: 'wire' },
  feBurn: { formula: 'Fe', name: 'Bùi nhùi thép', color: '#6E7378', form: 'wire' },
  alPowder: { formula: 'Al', name: 'Bột nhôm', color: '#C7CDD3', form: 'powder' },
  liSalt: { formula: 'LiCl', name: 'Muối lithium', color: '#FFFFFF', form: 'wire', parse: 'LiCl' },
  naSalt: { formula: 'NaCl', name: 'Muối sodium', color: '#FFFFFF', form: 'wire', parse: 'NaCl' },
  kSalt: { formula: 'KCl', name: 'Muối potassium', color: '#FFFFFF', form: 'wire', parse: 'KCl' },
  caSalt: { formula: 'CaCl₂', name: 'Muối calcium', color: '#FFFFFF', form: 'wire', parse: 'CaCl2' },
  srSalt: { formula: 'SrCl₂', name: 'Muối strontium', color: '#FFFFFF', form: 'wire', parse: 'SrCl2' },
  baSalt: { formula: 'BaCl₂', name: 'Muối barium', color: '#FFFFFF', form: 'wire', parse: 'BaCl2' },
  cuSalt: { formula: 'CuCl₂', name: 'Muối copper(II)', color: '#4BA99A', form: 'wire', parse: 'CuCl2' },
} satisfies Record<string, Additive>;

export type SolutionId = keyof typeof solutions;
export type AdditiveId = keyof typeof additives;
export const SOLUTIONS: Record<SolutionId, Solution> = solutions;
export const ADDITIVES: Record<AdditiveId, Additive> = additives;
