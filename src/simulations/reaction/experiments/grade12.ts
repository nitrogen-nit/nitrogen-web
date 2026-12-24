import type { ExperimentSpec } from '../reactionData';

const CARBOHYDRATE = 'Carbohydrate';
const PROTEIN = 'Amine và protein';
const S_BLOCK = 'Kim loại nhóm IA và IIA';
const FLAME = 'Màu ngọn lửa';
const TRANSITION = 'Nhôm, kim loại chuyển tiếp và phức chất';

type FlameSpec = Pick<
  ExperimentSpec,
  'id' | 'additive' | 'title' | 'wrong' | 'quip' | 'flame' | 'adds' | 'observation' | 'explanation'
>;

const flameTest = (spec: FlameSpec): ExperimentSpec => ({
  chapter: FLAME, solution: 'burner', effect: 'flame', cup: '', ...spec,
});

const LIGHT =
  'Nhiệt đẩy electron lên mức năng lượng cao. Khi rơi về, electron phát ra ánh sáng có màu riêng của từng nguyên tố.';

export const GRADE_12: ExperimentSpec[] = [
  {
    id: 'glucose-tollens', chapter: CARBOHYDRATE, solution: 'tollens', additive: 'glucose', effect: 'mirror',
    title: 'Bạc bám sáng như gương', wrong: ['Dung dịch hóa tím', 'Glucose hóa than'],
    quip: 'Nước đường mà làm ra gương soi, tin nổi không?',
    observation: 'Một lớp bạc sáng loáng bám lên thành cốc.',
    equation: 'C₆H₁₂O₆ + 2[Ag(NH₃)₂]OH → CH₂OH(CHOH)₄COONH₄ + 2Ag↓ + 3NH₃ + H₂O',
    explanation: 'Glucose dạng mạch hở có nhóm –CHO nên khử được Ag⁺ thành Ag. Saccharose không có nhóm này nên không tráng bạc.',
    cup: '4 [Ag(NH3)2]^+ 4 OH^-', adds: '2 C6H12O6',
    step: 'C6H12O6 2 [Ag(NH3)2]^+ 2 OH^- > 2 Ag C6H11O7^- NH4^+ 3 NH3 H2O x2',
  },
  {
    id: 'glucose-cuoh2', chapter: CARBOHYDRATE, solution: 'cuoh2hot', additive: 'glucose', effect: 'precipitate',
    title: 'Kết tủa đỏ gạch', wrong: ['Kết tủa trắng', 'Dung dịch hóa vàng rồi trong suốt'],
    quip: 'Ngày trước bác sĩ thử đường trong nước tiểu bằng cách này.',
    observation: 'Màu xanh biến mất, xuất hiện kết tủa đỏ gạch.',
    equation: 'CH₂OH(CHOH)₄CHO + 2Cu(OH)₂ + NaOH → CH₂OH(CHOH)₄COONa + Cu₂O↓ + 3H₂O',
    explanation: 'Nhóm –CHO của glucose khử Cu²⁺ xuống Cu⁺, tạo Cu₂O màu đỏ gạch.',
    cup: '4 Cu(OH)2 2 Na^+ 2 OH^-', adds: '2 C6H12O6', step: 'C6H12O6 2 Cu(OH)2 OH^- > C6H11O7^- Cu2O 3 H2O x2',
    color: '#F1DFD2', solidColor: '#B8371F',
  },
  {
    id: 'starch-i2', chapter: CARBOHYDRATE, solution: 'starch', additive: 'iodine', effect: 'color',
    title: 'Hóa xanh tím đậm', wrong: ['Hóa đỏ tươi', 'Mất màu nâu của iodine'],
    quip: 'Nhỏ lên lát khoai hay miếng chuối xanh cũng được!',
    observation: 'Hồ tinh bột chuyển ngay sang màu xanh tím đậm.',
    explanation: 'Mạch amylose cuộn thành hình xoắn ốc, phân tử I₂ chui vào bên trong tạo hợp chất màu xanh tím. Đun nóng thì mất màu, để nguội màu trở lại.',
    cup: '4 St 3 H2O', adds: '4 I2', step: 'St I2 > StI2 x4', color: '#2A1A6B',
  },
  {
    id: 'aniline-br2', chapter: PROTEIN, solution: 'aniline', additive: 'br2', effect: 'precipitate',
    title: 'Kết tủa trắng, bromine mất màu', wrong: ['Kết tủa xanh lam', 'Sủi bọt khí nâu'],
    quip: 'Quen không? Nó giống phenol đến kì lạ.',
    observation: 'Nước bromine mất màu và xuất hiện kết tủa trắng.',
    equation: 'C₆H₅NH₂ + 3Br₂ → C₆H₂Br₃NH₂↓ + 3HBr',
    explanation: 'Nhóm –NH₂ đẩy electron vào vòng benzene, giúp Br thế dễ dàng vào ba vị trí 2, 4, 6.',
    safety: 'Aniline độc, thấm được qua da. Phải đeo găng tay.',
    cup: '2 C6H5NH2 2 H2O', adds: '6 Br2', step: 'C6H5NH2 3 Br2 > C6H2Br3NH2 3 H^+ 3 Br^- x2', solidColor: '#FFFFFF',
  },
  {
    id: 'biuret', chapter: PROTEIN, solution: 'protein', additive: 'cuso4', effect: 'color',
    title: 'Dung dịch hóa tím', wrong: ['Dung dịch hóa vàng', 'Trứng đông cứng, hóa đen'],
    quip: 'Bữa sáng của ta… à không, thí nghiệm của ta!',
    observation: 'Dung dịch chuyển sang màu tím đặc trưng.',
    explanation: 'Cu²⁺ trong môi trường kiềm tạo phức màu tím với các liên kết peptide của protein. Đây là phản ứng màu biuret, dùng để nhận biết protein.',
    cup: '4 Px 2 Na^+ 2 OH^-', adds: '2 Cu^2+ 2 SO4^2-', step: 'Cu^2+ 2 Px > Px2Cu^2+ x2', color: '#7A3FA8',
  },
  {
    id: 'li-h2o', chapter: S_BLOCK, solution: 'waterPh', additive: 'li', effect: 'float',
    title: 'Nổi, sủi bọt đều, nước hóa hồng', wrong: ['Chìm và không phản ứng', 'Nổ ngay lập tức'],
    quip: 'Ba anh em kim loại kiềm xuống nước. Em út đi trước!',
    observation: 'Mẩu lithium nổi trên mặt nước, sủi bọt đều đặn, để lại vệt hồng.',
    equation: '2Li + 2H₂O → 2LiOH + H₂↑', secondary: '2Li + 2H₂O → 2Li⁺ + 2OH⁻ + H₂↑',
    explanation: 'Li nhường electron cho nước, tạo LiOH làm phenolphthalein hóa hồng. Li phản ứng êm nhất trong nhóm IA.',
    cup: '6 H2O', donor: '2 Li > Li^+ 2e', step: '2 H2O > 2 OH^- H2 x2', color: '#F49AC2',
  },
  {
    id: 'na-h2o', chapter: S_BLOCK, solution: 'waterPh', additive: 'na', effect: 'float',
    title: 'Nóng chảy, chạy vòng trên mặt nước', wrong: ['Chìm xuống đáy và sủi bọt', 'Nước hóa xanh lam'],
    quip: 'Người anh thứ hai. Bắt được nó thì ta thưởng!',
    observation: 'Sodium nóng chảy thành giọt tròn, chạy nhanh trên mặt nước, nước hóa hồng.',
    equation: '2Na + 2H₂O → 2NaOH + H₂↑', secondary: '2Na + 2H₂O → 2Na⁺ + 2OH⁻ + H₂↑',
    explanation: 'Na dễ nhường electron hơn Li nên phản ứng mạnh hơn. Nhiệt làm Na nóng chảy, còn H₂ thoát ra đẩy giọt kim loại chạy.',
    safety: 'Chỉ dùng mẩu nhỏ bằng hạt đậu xanh, đứng sau kính chắn. Mẩu lớn có thể nổ.',
    cup: '6 H2O', donor: '2 Na > Na^+ 2e', step: '2 H2O > 2 OH^- H2 x2', color: '#F06CAA',
  },
  {
    id: 'k-h2o', chapter: S_BLOCK, solution: 'waterPh', additive: 'k', effect: 'float',
    title: 'Bốc cháy lửa tím trên mặt nước', wrong: ['Sủi bọt êm dịu', 'Bốc cháy lửa xanh lục'],
    quip: 'Còn đây là anh cả nóng tính. Lửa cháy trên mặt nước!',
    observation: 'Potassium bốc cháy ngay với ngọn lửa tím, chạy loạn trên mặt nước, nước hóa hồng.',
    equation: '2K + 2H₂O → 2KOH + H₂↑', secondary: '2K + 2H₂O → 2K⁺ + 2OH⁻ + H₂↑',
    explanation: 'Từ Li đến K, bán kính nguyên tử tăng nên electron ngoài cùng càng dễ mất. Phản ứng của K tỏa nhiệt đủ để đốt cháy H₂.',
    safety: 'Chỉ giáo viên làm, với mẩu rất nhỏ, sau kính chắn.',
    cup: '6 H2O', donor: '2 K > K^+ 2e', step: '2 H2O > 2 OH^- H2 x2', color: '#EE4F9B', flame: '#B98CFF',
  },
  {
    id: 'ca-h2o', chapter: S_BLOCK, solution: 'waterPh', additive: 'ca', effect: 'gas',
    title: 'Chìm, sủi bọt, nước hồng và đục', wrong: ['Nổi và bốc cháy', 'Không có gì xảy ra'],
    quip: 'Hàng xóm nhóm IIA điềm đạm hơn nhiều.',
    observation: 'Calcium chìm xuống, bọt khí thoát ra mạnh, nước hóa hồng và hơi vẩn đục.',
    equation: 'Ca + 2H₂O → Ca(OH)₂ + H₂↑',
    explanation: 'Ca phải nhường 2 electron nên phản ứng êm hơn Na và K. Nước đục vì Ca(OH)₂ ít tan.',
    cup: '6 H2O', donor: 'Ca > Ca^2+ 2e', step: '2 H2O > 2 OH^- H2 x2', color: '#F4A3C8',
  },
  {
    id: 'na-hcl', chapter: S_BLOCK, solution: 'hcl', additive: 'na', effect: 'explosion',
    title: 'Nổ, có lửa vàng', wrong: ['Sủi bọt nhẹ nhàng', 'Có kết tủa trắng'],
    quip: 'Bà nội ta bảo đừng làm thí nghiệm này. Nên ta làm!',
    observation: 'Mẩu sodium nóng chảy, chạy trên mặt dung dịch, bốc lửa vàng rồi nổ.',
    equation: '2Na + 2HCl → 2NaCl + H₂↑', secondary: '2Na + 2H⁺ → 2Na⁺ + H₂↑',
    explanation: 'Na phản ứng với acid cực nhanh, nhanh hơn cả với nước. Nhiệt tỏa ra làm H₂ bốc cháy và gây nổ. Lửa vàng là màu đặc trưng của sodium.',
    safety: 'Không bao giờ thả sodium vào dung dịch acid. Thí nghiệm này chỉ nên xem mô phỏng.',
    cup: '4 H^+ 4 Cl^-', donor: '2 Na > Na^+ 2e', step: '2 H^+ > H2 x2', flame: '#FFA21F',
  },
  {
    id: 'co2-caoh2', chapter: S_BLOCK, solution: 'caoh2', additive: 'co2', effect: 'precipitate',
    title: 'Nước vôi trong vẩn đục', wrong: ['Nước vôi hóa hồng', 'Nước vôi sôi lên'],
    quip: 'Dùng ống hút thổi hơi thở của em vào cũng ra kết quả này!',
    observation: 'Nước vôi trong vẩn đục, có kết tủa trắng lắng xuống.',
    equation: 'CO₂ + Ca(OH)₂ → CaCO₃↓ + H₂O', secondary: 'CO₂ + Ca²⁺ + 2OH⁻ → CaCO₃↓ + H₂O',
    explanation: 'CO₂ tạo CaCO₃ không tan. Thổi tiếp thì kết tủa lại tan do tạo Ca(HCO₃)₂, chính là chất gây nước cứng tạm thời.',
    cup: '3 Ca^2+ 6 OH^-', adds: '3 CO2', step: 'CO2 Ca^2+ 2 OH^- > CaCO3 H2O x3', solidColor: '#FFFFFF',
  },
  flameTest({
    id: 'flame-li', additive: 'liSalt', title: 'Lửa đỏ tía', wrong: ['Lửa vàng', 'Lửa lục'],
    quip: 'Nào, họa sĩ lửa ra tay! Màu đầu tiên…', flame: '#FF1F4B', adds: '4 Li^+ 4 Cl^-',
    observation: 'Ngọn lửa chuyển sang màu đỏ tía.', explanation: LIGHT,
  }),
  flameTest({
    id: 'flame-na', additive: 'naSalt', title: 'Lửa vàng', wrong: ['Lửa tím nhạt', 'Lửa lam'],
    quip: 'Canh trào ra bếp ga, lửa hóa màu gì nhỉ?', flame: '#FFB400', adds: '4 Na^+ 4 Cl^-',
    observation: 'Ngọn lửa chuyển sang màu vàng rực.',
    explanation: `${LIGHT} Canh mặn trào ra bếp ga làm lửa vàng cũng vì có sodium.`,
  }),
  flameTest({
    id: 'flame-k', additive: 'kSalt', title: 'Lửa tím nhạt', wrong: ['Lửa vàng', 'Lửa đỏ cam'],
    quip: 'Chuối có nhiều potassium. Đừng đốt chuối nhé.', flame: '#B06CFF', adds: '4 K^+ 4 Cl^-',
    observation: 'Ngọn lửa chuyển sang màu tím nhạt.', explanation: LIGHT,
  }),
  flameTest({
    id: 'flame-ca', additive: 'caSalt', title: 'Lửa đỏ cam', wrong: ['Lửa lục', 'Lửa tím nhạt'],
    quip: 'Xương và răng của em cũng chứa nguyên tố này.', flame: '#FF5A1F', adds: '3 Ca^2+ 6 Cl^-',
    observation: 'Ngọn lửa chuyển sang màu đỏ cam.', explanation: LIGHT,
  }),
  flameTest({
    id: 'flame-sr', additive: 'srSalt', title: 'Lửa đỏ tươi', wrong: ['Lửa lam', 'Lửa vàng'],
    quip: 'Màu của pháo hoa đêm giao thừa!', flame: '#FF1414', adds: '3 Sr^2+ 6 Cl^-',
    observation: 'Ngọn lửa chuyển sang màu đỏ tươi.',
    explanation: `${LIGHT} Muối strontium là thứ tạo màu đỏ cho pháo hoa.`,
  }),
  flameTest({
    id: 'flame-ba', additive: 'baSalt', title: 'Lửa lục', wrong: ['Lửa đỏ tía', 'Lửa tím nhạt'],
    quip: 'Pháo hoa màu lục thì cần đến anh bạn này.', flame: '#5BE03A', adds: '3 Ba^2+ 6 Cl^-',
    observation: 'Ngọn lửa chuyển sang màu lục.', explanation: LIGHT,
  }),
  flameTest({
    id: 'flame-cu', additive: 'cuSalt', title: 'Lửa xanh lục pha lam', wrong: ['Lửa đỏ cam', 'Lửa vàng'],
    quip: 'Ngọn lửa phù thủy mà ta thích nhất!', flame: '#19E0A0', adds: '3 Cu^2+ 6 Cl^-',
    observation: 'Ngọn lửa chuyển sang màu xanh lục pha lam.', explanation: LIGHT,
  }),
  {
    id: 'thermite', chapter: TRANSITION, solution: 'crucible', additive: 'alPowder', effect: 'thermite',
    title: 'Phun lửa, chảy ra sắt lỏng', wrong: ['Hỗn hợp chuyển trắng dần', 'Không có gì xảy ra'],
    quip: 'Phản ứng này hàn được cả đường ray xe lửa!',
    observation: 'Hỗn hợp cháy sáng chói, tia lửa phun lên và sắt nóng chảy đọng lại dưới đáy.',
    equation: '2Al + Fe₂O₃ → Al₂O₃ + 2Fe',
    explanation: 'Al có tính khử mạnh nên giành lấy oxygen của Fe₂O₃. Nhiệt độ vượt 2 000 °C, đủ làm sắt nóng chảy: đây là phản ứng nhiệt nhôm.',
    safety: 'Rất nguy hiểm, không dập được bằng nước. Chỉ xem mô phỏng hoặc video.',
    cup: '2 Fe2O3', adds: '4 Al', step: 'Fe2O3 2 Al > Al2O3 2 Fe x2', flame: '#FFD27A',
  },
  {
    id: 'alcl3-naoh', chapter: TRANSITION, solution: 'alcl3', additive: 'naoh', effect: 'precipitate',
    title: 'Kết tủa keo trắng', wrong: ['Kết tủa nâu đỏ', 'Sủi bọt khí'],
    quip: 'Thứ này lưỡng tính, chiều ai cũng được.',
    observation: 'Kết tủa keo trắng xuất hiện.',
    equation: 'AlCl₃ + 3NaOH → Al(OH)₃↓ + 3NaCl', secondary: 'Al³⁺ + 3OH⁻ → Al(OH)₃↓',
    explanation: 'Al(OH)₃ lưỡng tính: thêm tiếp NaOH dư, kết tủa sẽ tan thành Na[Al(OH)₄]. Nó cũng tan trong acid.',
    cup: '2 Al^3+ 6 Cl^-', adds: '6 Na^+ 6 OH^-', step: 'Al^3+ 3 OH^- > Al(OH)3 x2', solidColor: '#F4F7F9',
  },
  {
    id: 'cuso4-naoh', chapter: TRANSITION, solution: 'cuso4', additive: 'naoh', effect: 'precipitate',
    title: 'Kết tủa xanh lơ', wrong: ['Kết tủa đỏ nâu', 'Dung dịch hóa tím'],
    quip: 'Một cốc thạch rau câu vị… thôi đừng nếm!',
    observation: 'Kết tủa xanh lơ xuất hiện rồi lắng xuống, dung dịch mất màu xanh.',
    equation: 'CuSO₄ + 2NaOH → Cu(OH)₂↓ + Na₂SO₄', secondary: 'Cu²⁺ + 2OH⁻ → Cu(OH)₂↓',
    explanation: 'Mỗi ion Cu²⁺ kết hợp với hai ion OH⁻ thành Cu(OH)₂ không tan. Na⁺ và SO₄²⁻ ở lại trong dung dịch.',
    cup: '2 Cu^2+ 2 SO4^2-', adds: '4 Na^+ 4 OH^-', step: 'Cu^2+ 2 OH^- > Cu(OH)2 x2', color: '#E1EEF6', solidColor: '#2C86D8',
  },
  {
    id: 'fecl3-naoh', chapter: TRANSITION, solution: 'fecl3', additive: 'naoh', effect: 'precipitate',
    title: 'Kết tủa nâu đỏ', wrong: ['Kết tủa trắng xanh', 'Kết tủa vàng tươi'],
    quip: 'Màu của gỉ sắt, nhưng tươi mới hơn!',
    observation: 'Kết tủa nâu đỏ xuất hiện, dung dịch nhạt màu.',
    equation: 'FeCl₃ + 3NaOH → Fe(OH)₃↓ + 3NaCl', secondary: 'Fe³⁺ + 3OH⁻ → Fe(OH)₃↓',
    explanation: 'Fe³⁺ kết hợp với OH⁻ thành Fe(OH)₃ nâu đỏ. Màu này giúp phân biệt Fe³⁺ với Fe²⁺.',
    cup: '2 Fe^3+ 6 Cl^-', adds: '6 Na^+ 6 OH^-', step: 'Fe^3+ 3 OH^- > Fe(OH)3 x2', color: '#EFE6D8', solidColor: '#9C4A1E',
  },
  {
    id: 'feso4-naoh', chapter: TRANSITION, solution: 'feso4', additive: 'naoh', effect: 'precipitate',
    title: 'Kết tủa trắng xanh', wrong: ['Kết tủa nâu đỏ ngay', 'Kết tủa đen'],
    quip: 'Nhìn nhanh lên, màu này không ở lại lâu đâu!',
    observation: 'Kết tủa trắng hơi xanh xuất hiện, để ngoài không khí sẽ dần hóa nâu đỏ.',
    equation: 'FeSO₄ + 2NaOH → Fe(OH)₂↓ + Na₂SO₄', secondary: 'Fe²⁺ + 2OH⁻ → Fe(OH)₂↓',
    explanation: 'Fe(OH)₂ dễ bị oxygen trong không khí oxi hóa thành Fe(OH)₃ nâu đỏ: 4Fe(OH)₂ + O₂ + 2H₂O → 4Fe(OH)₃.',
    cup: '2 Fe^2+ 2 SO4^2-', adds: '4 Na^+ 4 OH^-', step: 'Fe^2+ 2 OH^- > Fe(OH)2 x2', color: '#E6EEE6', solidColor: '#B9D6B4',
  },
  {
    id: 'feso4-kmno4', chapter: TRANSITION, solution: 'feso4acid', additive: 'kmno4', effect: 'color',
    title: 'Thuốc tím mất màu', wrong: ['Dung dịch hóa tím đậm', 'Có kết tủa đen'],
    quip: 'Nhỏ từng giọt. Giọt nào còn hồng là dừng!',
    observation: 'Thuốc tím nhỏ vào bị mất màu ngay, dung dịch dần có màu vàng nhạt.',
    equation: '10FeSO₄ + 2KMnO₄ + 8H₂SO₄ → 5Fe₂(SO₄)₃ + K₂SO₄ + 2MnSO₄ + 8H₂O',
    secondary: '5Fe²⁺ + MnO₄⁻ + 8H⁺ → 5Fe³⁺ + Mn²⁺ + 4H₂O',
    explanation: 'Fe²⁺ khử MnO₄⁻ màu tím thành Mn²⁺ gần như không màu. Đo lượng KMnO₄ đã dùng sẽ tính được lượng sắt: đây là phép chuẩn độ.',
    cup: '5 Fe^2+ 8 H^+ 9 SO4^2-', adds: '1 K^+ 1 MnO4^-',
    step: '5 Fe^2+ MnO4^- 8 H^+ > 5 Fe^3+ Mn^2+ 4 H2O x1', color: '#F0DF9E',
  },
  {
    id: 'cuso4-nh3', chapter: TRANSITION, solution: 'cuso4', additive: 'nh3', effect: 'color',
    title: 'Dung dịch xanh lam thẫm', wrong: ['Dung dịch mất màu', 'Dung dịch hóa đỏ'],
    quip: 'Xanh này mới gọi là xanh! Xanh hoàng gia!',
    observation: 'Khi NH₃ dư, dung dịch xanh nhạt chuyển sang xanh lam thẫm rất đậm.',
    equation: 'CuSO₄ + 4NH₃ → [Cu(NH₃)₄]SO₄', secondary: 'Cu²⁺ + 4NH₃ → [Cu(NH₃)₄]²⁺',
    explanation: 'Bốn phân tử NH₃ cho cặp electron vào Cu²⁺ tạo ion phức. Thay phối tử nước bằng NH₃ làm màu đậm hẳn lên.',
    cup: '2 Cu^2+ 2 SO4^2-', adds: '8 NH3', step: 'Cu^2+ 4 NH3 > [Cu(NH3)4]^2+ x2', color: '#1B2F9E',
  },
];
