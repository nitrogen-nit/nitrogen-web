export type Category =
  | 'nonmetal' | 'noble' | 'alkali' | 'alkaline' | 'metalloid' | 'halogen'
  | 'transition' | 'post' | 'lanthanide' | 'actinide' | 'unknown';

export const CATEGORIES: Record<Category, { label: string; color: string }> = {
  alkali: { label: 'Kim loại kiềm', color: '#F7C2BA' },
  alkaline: { label: 'Kim loại kiềm thổ', color: '#F9D9A8' },
  transition: { label: 'Kim loại chuyển tiếp', color: '#F4E7A1' },
  post: { label: 'Kim loại khác', color: '#CFDCE6' },
  metalloid: { label: 'Á kim', color: '#BFE3D6' },
  nonmetal: { label: 'Phi kim', color: '#BFE3A8' },
  halogen: { label: 'Halogen', color: '#A9DDEB' },
  noble: { label: 'Khí hiếm', color: '#D3C6F2' },
  lanthanide: { label: 'Họ lanthanide', color: '#F3C9E0' },
  actinide: { label: 'Họ actinide', color: '#E7C4F0' },
  unknown: { label: 'Chưa rõ tính chất', color: '#E3E6E9' },
};

export interface ChemicalElement {
  z: number;
  symbol: string;
  name: string;
  mass: string;
  category: Category;
  /** Giữ nguyên số chữ số của số liệu gốc; null khi chưa có. */
  electronegativity: string | null;
  fact: string;
  period: number;
  /** null với họ lanthanide và actinide. */
  group: number | null;
  /** Hàng và cột trên bảng; hai họ f nằm ở hàng 8 và 9. */
  row: number;
  column: number;
  /** Số electron trên từng lớp. */
  shells: number[];
  configuration: string;
  state: 'Rắn' | 'Lỏng' | 'Khí' | 'Chưa rõ';
}

const CODES: Record<string, Category> = {
  n: 'nonmetal', g: 'noble', a: 'alkali', e: 'alkaline', m: 'metalloid', h: 'halogen',
  t: 'transition', p: 'post', l: 'lanthanide', c: 'actinide', u: 'unknown',
};

/** Kí hiệu | tên | nguyên tử khối | loại | độ âm điện Pauling | điều thú vị */
const TABLE = `
H|Hydrogen|1.008|n|2.20|Nguyên tố nhiều nhất vũ trụ, nhiên liệu của Mặt Trời.
He|Helium|4.003|g||Làm bóng bay bay lên và làm giọng nói cao vút.
Li|Lithium|6.94|a|0.98|Kim loại nhẹ nhất, nằm trong pin điện thoại của bạn.
Be|Beryllium|9.012|e|1.57|Làm gương cho kính thiên văn James Webb.
B|Boron|10.81|m|2.04|Có trong thủy tinh chịu nhiệt của cốc thí nghiệm.
C|Carbon|12.011|n|2.55|Vừa là than chì mềm, vừa là kim cương cứng nhất.
N|Nitrogen|14.007|n|3.04|Chiếm 78% không khí bạn đang thở.
O|Oxygen|15.999|n|3.44|Nguyên tố nhiều nhất trong vỏ Trái Đất.
F|Fluorine|18.998|h|3.98|Phi kim mạnh nhất, độ âm điện lớn nhất bảng.
Ne|Neon|20.180|g||Cho ánh sáng đỏ cam của biển hiệu đèn neon.
Na|Sodium|22.990|a|0.93|Mềm đến mức cắt được bằng dao, cháy lửa vàng.
Mg|Magnesium|24.305|e|1.31|Nằm ở trung tâm phân tử diệp lục của mọi chiếc lá.
Al|Aluminium|26.982|p|1.61|Từng đắt hơn vàng vào thế kỉ 19.
Si|Silicon|28.085|m|1.90|Vật liệu làm chip máy tính, lấy từ cát.
P|Phosphorus|30.974|n|2.19|Được tìm ra khi một nhà giả kim cô đặc nước tiểu.
S|Sulfur|32.06|n|2.58|Bột màu vàng, có trong thuốc súng và lưu hóa cao su.
Cl|Chlorine|35.45|h|3.16|Khử trùng nước máy và hồ bơi.
Ar|Argon|39.95|g||Khí bảo vệ dây tóc bóng đèn khỏi bị cháy.
K|Potassium|39.098|a|0.82|Giúp dây thần kinh truyền tín hiệu, có nhiều trong chuối.
Ca|Calcium|40.078|e|1.00|Khoảng 1 kg calcium nằm trong xương của người lớn.
Sc|Scandium|44.956|t|1.36|Pha vào nhôm để làm khung xe đạp siêu nhẹ.
Ti|Titanium|47.867|t|1.54|Bền như thép mà nhẹ, dùng làm khớp xương nhân tạo.
V|Vanadium|50.942|t|1.63|Muối của nó có đủ màu tím, lục, lam, vàng.
Cr|Chromium|51.996|t|1.66|Tạo màu đỏ cho hồng ngọc và lớp mạ sáng bóng.
Mn|Manganese|54.938|t|1.55|Có trong thuốc tím và pin con thỏ.
Fe|Iron|55.845|t|1.83|Làm máu có màu đỏ và làm lõi Trái Đất.
Co|Cobalt|58.933|t|1.88|Tạo màu xanh cho gốm sứ, có trong vitamin B12.
Ni|Nickel|58.693|t|1.91|Có trong tiền xu, pin sạc và cả thiên thạch.
Cu|Copper|63.546|t|1.90|Dẫn điện trong hầu hết dây điện quanh bạn.
Zn|Zinc|65.38|t|1.65|Phủ lên tôn để sắt khỏi gỉ.
Ga|Gallium|69.723|p|1.81|Tan chảy ngay trong lòng bàn tay, ở 30 °C.
Ge|Germanium|72.630|m|2.01|Mendeleev đoán đúng tính chất trước khi nó được tìm ra.
As|Arsenic|74.922|m|2.18|Chất độc nổi tiếng trong truyện trinh thám.
Se|Selenium|78.971|n|2.55|Tên đặt theo Mặt Trăng, dẫn điện tốt hơn khi có ánh sáng.
Br|Bromine|79.904|h|2.96|Phi kim duy nhất ở thể lỏng tại nhiệt độ phòng.
Kr|Krypton|83.798|g|3.00|Có thật, và không liên quan tới Siêu nhân.
Rb|Rubidium|85.468|a|0.82|Dùng trong đồng hồ nguyên tử, bốc cháy khi gặp nước.
Sr|Strontium|87.62|e|0.95|Tạo màu đỏ tươi cho pháo hoa.
Y|Yttrium|88.906|t|1.22|Một trong bốn nguyên tố mang tên ngôi làng Ytterby.
Zr|Zirconium|91.224|t|1.33|Đá zirconia lấp lánh giống kim cương.
Nb|Niobium|92.906|t|1.6|Làm nam châm siêu dẫn trong máy chụp MRI.
Mo|Molybdenum|95.95|t|2.16|Giúp vi khuẩn rễ cây đậu biến N₂ thành phân đạm.
Tc|Technetium|(97)|t|1.9|Nguyên tố nhân tạo đầu tiên, dùng để chụp ảnh y khoa.
Ru|Ruthenium|101.07|t|2.2|Làm đầu ngòi bút máy cao cấp chống mòn.
Rh|Rhodium|102.91|t|2.28|Một trong những kim loại đắt nhất thế giới.
Pd|Palladium|106.42|t|2.20|Hút được lượng khí hydrogen gấp 900 lần thể tích của nó.
Ag|Silver|107.87|t|1.93|Dẫn điện tốt nhất trong mọi kim loại.
Cd|Cadmium|112.41|t|1.69|Cho màu vàng rực trong tranh của Van Gogh.
In|Indium|114.82|p|1.78|Có trong màn hình cảm ứng, kêu "rắc" khi bị uốn.
Sn|Tin|118.71|p|1.96|Tráng bên trong vỏ hộp thực phẩm.
Sb|Antimony|121.76|m|2.05|Người Ai Cập cổ dùng hợp chất của nó để kẻ mắt.
Te|Tellurium|127.60|m|2.1|Hiếm trong vỏ Trái Đất gần như platinum.
I|Iodine|126.90|h|2.66|Có trong muối ăn để ngừa bướu cổ.
Xe|Xenon|131.29|g|2.6|Nhiên liệu cho động cơ ion của tàu vũ trụ.
Cs|Caesium|132.91|a|0.79|Dùng để định nghĩa độ dài của một giây.
Ba|Barium|137.33|e|0.89|Tạo màu lục cho pháo hoa.
La|Lanthanum|138.91|l|1.10|Có trong ống kính máy ảnh chất lượng cao.
Ce|Cerium|140.12|l|1.12|Có trong đá lửa của bật lửa, tóe tia lửa khi quẹt.
Pr|Praseodymium|140.91|l|1.13|Nhuộm kính của thợ hàn để bảo vệ mắt.
Nd|Neodymium|144.24|l|1.14|Làm nam châm mạnh nhất, có trong tai nghe.
Pm|Promethium|(145)|l||Phóng xạ, tên lấy từ vị thần đánh cắp lửa.
Sm|Samarium|150.36|l|1.17|Làm nam châm chịu được nhiệt độ cao.
Eu|Europium|151.96|l||Phát quang đỏ trên tờ tiền euro để chống giả.
Gd|Gadolinium|157.25|l|1.20|Tiêm vào người để ảnh MRI rõ hơn.
Tb|Terbium|158.93|l||Tạo ánh sáng lục trong đèn huỳnh quang.
Dy|Dysprosium|162.50|l|1.22|Có trong động cơ xe điện.
Ho|Holmium|164.93|l|1.23|Laser holmium dùng để tán sỏi thận.
Er|Erbium|167.26|l|1.24|Khuếch đại tín hiệu trong cáp quang Internet.
Tm|Thulium|168.93|l|1.25|Dùng trong máy X-quang xách tay.
Yb|Ytterbium|173.05|l||Dùng trong những đồng hồ chính xác nhất.
Lu|Lutetium|174.97|l|1.27|Đồng vị phóng xạ của nó được dùng để trị ung thư.
Hf|Hafnium|178.49|t|1.3|Làm thanh điều khiển lò phản ứng hạt nhân.
Ta|Tantalum|180.95|t|1.5|Có trong tụ điện của mọi chiếc điện thoại.
W|Tungsten|183.84|t|2.36|Nóng chảy ở 3 422 °C, cao nhất trong các kim loại.
Re|Rhenium|186.21|t|1.9|Có trong cánh tuabin động cơ phản lực.
Os|Osmium|190.23|t|2.2|Đặc nhất: một lít nặng hơn 22 kg.
Ir|Iridium|192.22|t|2.20|Dấu vết của thiên thạch thời khủng long tuyệt chủng.
Pt|Platinum|195.08|t|2.28|Chất xúc tác trong ống xả ô tô.
Au|Gold|196.97|t|2.54|Một gam kéo được thành sợi dài khoảng 2 km.
Hg|Mercury|200.59|t|2.00|Kim loại duy nhất ở thể lỏng tại nhiệt độ phòng, rất độc.
Tl|Thallium|204.38|p|1.62|Rất độc, từng dùng làm thuốc chuột.
Pb|Lead|207.2|p|2.33|Tấm chắn tia X, nhưng độc cho não.
Bi|Bismuth|208.98|p|2.02|Kết tinh thành hình bậc thang óng ánh cầu vồng.
Po|Polonium|(209)|p|2.0|Marie Curie đặt tên theo quê hương Ba Lan.
At|Astatine|(210)|h|2.2|Hiếm nhất tự nhiên: cả vỏ Trái Đất chưa tới 30 gam.
Rn|Radon|(222)|g||Khí phóng xạ rò lên từ lòng đất.
Fr|Francium|(223)|a|0.7|Một nửa biến mất chỉ sau 22 phút.
Ra|Radium|(226)|e|0.9|Từng được sơn lên mặt đồng hồ để phát sáng.
Ac|Actinium|(227)|c|1.1|Phát ánh sáng xanh lam trong bóng tối.
Th|Thorium|232.04|c|1.3|Có thể là nhiên liệu hạt nhân của tương lai.
Pa|Protactinium|231.04|c|1.5|Giúp xác định tuổi của trầm tích biển.
U|Uranium|238.03|c|1.38|Nhiên liệu của nhà máy điện hạt nhân.
Np|Neptunium|(237)|c|1.36|Đứng sau uranium như sao Hải Vương sau Thiên Vương.
Pu|Plutonium|(244)|c|1.28|Cấp điện cho xe tự hành trên Sao Hỏa.
Am|Americium|(243)|c|1.3|Có trong một số máy báo khói.
Cm|Curium|(247)|c|1.3|Đặt tên theo Marie và Pierre Curie.
Bk|Berkelium|(247)|c|1.3|Đặt tên theo thành phố Berkeley.
Cf|Californium|(251)|c|1.3|Dùng để khởi động lò phản ứng hạt nhân.
Es|Einsteinium|(252)|c|1.3|Tìm thấy trong bụi của vụ thử bom nhiệt hạch.
Fm|Fermium|(257)|c|1.3|Đặt tên theo nhà vật lí Enrico Fermi.
Md|Mendelevium|(258)|c|1.3|Tôn vinh Mendeleev, cha đẻ bảng tuần hoàn.
No|Nobelium|(259)|c|1.3|Đặt tên theo Alfred Nobel.
Lr|Lawrencium|(262)|c|1.3|Đặt tên theo người phát minh máy gia tốc cyclotron.
Rf|Rutherfordium|(267)|t||Đặt tên theo người tìm ra hạt nhân nguyên tử.
Db|Dubnium|(268)|t||Đặt tên theo thành phố Dubna của Nga.
Sg|Seaborgium|(269)|t||Đặt theo tên Seaborg khi ông vẫn còn sống.
Bh|Bohrium|(270)|t||Đặt tên theo Niels Bohr, tác giả mô hình nguyên tử.
Hs|Hassium|(269)|t||Đặt tên theo bang Hessen của Đức.
Mt|Meitnerium|(278)|u||Tôn vinh Lise Meitner, người lí giải sự phân hạch.
Ds|Darmstadtium|(281)|u||Đặt tên theo thành phố Darmstadt.
Rg|Roentgenium|(282)|u||Đặt tên theo người tìm ra tia X.
Cn|Copernicium|(285)|u||Đặt tên theo nhà thiên văn Copernicus.
Nh|Nihonium|(286)|u||Nguyên tố đầu tiên được tìm ra ở châu Á, tại Nhật Bản.
Fl|Flerovium|(289)|u||Đặt tên theo phòng thí nghiệm Flerov.
Mc|Moscovium|(290)|u||Đặt tên theo vùng Moscow.
Lv|Livermorium|(293)|u||Đặt tên theo phòng thí nghiệm Livermore.
Ts|Tennessine|(294)|u||Đặt tên theo bang Tennessee của Mỹ.
Og|Oganesson|(294)|u||Nguyên tố cuối bảng, mới chỉ tạo được vài nguyên tử.
`;

const NOBLE = [2, 10, 18, 36, 54, 86, 118];
const CAPACITY = { s: 2, p: 6, d: 10, f: 14 };
type Orbital = keyof typeof CAPACITY;
const FILL_ORDER = '1s 2s 2p 3s 3p 4s 3d 4p 5s 4d 5p 6s 4f 5d 6p 7s 5f 6d 7p'.split(' ');

/** Các nguyên tố không theo đúng thứ tự điền thông thường: phần electron ngoài lõi khí hiếm. */
const EXCEPTIONS: Record<string, string> = {
  Cr: '3d5 4s1', Cu: '3d10 4s1', Nb: '4d4 5s1', Mo: '4d5 5s1', Ru: '4d7 5s1', Rh: '4d8 5s1',
  Pd: '4d10', Ag: '4d10 5s1', La: '5d1 6s2', Ce: '4f1 5d1 6s2', Gd: '4f7 5d1 6s2', Pt: '4f14 5d9 6s1',
  Au: '4f14 5d10 6s1', Ac: '6d1 7s2', Th: '6d2 7s2', Pa: '5f2 6d1 7s2', U: '5f3 6d1 7s2',
  Np: '5f4 6d1 7s2', Cm: '5f7 6d1 7s2', Lr: '5f14 7s2 7p1',
};
const SUPERSCRIPT = '⁰¹²³⁴⁵⁶⁷⁸⁹';

function fill(count: number): Map<string, number> {
  const result = new Map<string, number>();
  let left = count;
  for (const orbital of FILL_ORDER) {
    if (left <= 0) {
      break;
    }
    const amount = Math.min(left, CAPACITY[orbital[1] as Orbital]);
    result.set(orbital, amount);
    left -= amount;
  }
  return result;
}

function electronsOf(z: number, symbol: string): { all: Map<string, number>; core: number } {
  const core = [...NOBLE].reverse().find((noble) => noble < z) ?? 0;
  const exception = EXCEPTIONS[symbol];
  if (!exception) {
    return { all: fill(z), core };
  }
  const all = fill(core);
  for (const part of exception.split(' ')) {
    all.set(part.slice(0, 2), Number(part.slice(2)));
  }
  return { all, core };
}

function place(z: number, period: number): Pick<ChemicalElement, 'group' | 'row' | 'column'> {
  const start = NOBLE[period - 2] ?? 0;
  const offset = z - start;
  if (period >= 6 && offset >= 3 && offset <= 17) {
    return { group: null, row: period + 2, column: offset };
  }
  let group: number;
  if (z === 2) {
    group = 18;
  } else if (offset <= 2) {
    group = offset;
  } else {
    group = 18 - (NOBLE[period - 1] - z);
  }
  return { group, row: period, column: group };
}

const GASES = new Set(['H', 'He', 'N', 'O', 'F', 'Ne', 'Cl', 'Ar', 'Kr', 'Xe', 'Rn']);

export const ELEMENTS: ChemicalElement[] = TABLE.trim()
  .split('\n')
  .map((line, index) => {
    const [symbol, name, mass, code, electronegativity, fact] = line.split('|');
    const z = index + 1;
    const period = NOBLE.findIndex((noble) => z <= noble) + 1;
    const { all, core } = electronsOf(z, symbol);
    const shells: number[] = [];
    for (const [orbital, amount] of all) {
      const level = Number(orbital[0]) - 1;
      shells[level] = (shells[level] ?? 0) + amount;
    }
    const inner = fill(core);
    const outer = [...all]
      .filter(([orbital, amount]) => inner.get(orbital) !== amount)
      .sort(([a], [b]) => Number(a[0]) - Number(b[0]) || 'spdf'.indexOf(a[1]) - 'spdf'.indexOf(b[1]))
      .map(([orbital, amount]) => orbital + [...String(amount)].map((d) => SUPERSCRIPT[Number(d)]).join(''));
    const coreSymbol = core > 0 ? `[${TABLE.trim().split('\n')[core - 1].split('|')[0]}] ` : '';
    return {
      z, symbol, name, mass, fact, period,
      category: CODES[code],
      electronegativity: electronegativity || null,
      ...place(z, period),
      shells,
      configuration: coreSymbol + outer.join(' '),
      state: z >= 100 ? 'Chưa rõ' : GASES.has(symbol) ? 'Khí' : symbol === 'Br' || symbol === 'Hg' ? 'Lỏng' : 'Rắn',
    };
  });

export function findElement(symbol: string | null): ChemicalElement | undefined {
  return ELEMENTS.find((item) => item.symbol === symbol);
}
