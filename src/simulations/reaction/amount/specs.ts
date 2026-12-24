import type { AmountSpec } from './amounts';

const BLUE = '#5BB0EA';

/** Các thí nghiệm mà lượng chất làm đổi hẳn kết quả. Khóa là id trong `experiments/`. */
export const AMOUNT_SPECS: Record<string, AmountSpec> = {
  'alcl3-naoh': {
    cup: { ml: 100, solutes: [{ formula: 'AlCl₃', molar: 1 }] },
    add: { formula: 'NaOH', kind: 'solution', molar: 2, max: 240, steps: [1, 10] },
    stages: ['AlCl₃ + 3NaOH → Al(OH)₃↓ + 3NaCl', 'Al(OH)₃ + NaOH → Na[Al(OH)₄]'],
    measure: { kind: 'solid', formula: 'Al(OH)₃', label: 'Kết tủa Al(OH)₃ (g)' },
    rows: ['AlCl₃', 'NaOH', 'Al(OH)₃', 'Na[Al(OH)₄]'],
    moments: [
      { from: 1, mood: 'curious', line: 'Kết tủa keo trắng kìa! Rót nữa thì sao nhỉ?', note: 'NaOH còn thiếu nên phản ứng hết ngay. Càng rót, kết tủa càng nhiều.' },
      { from: 151, mood: 'amazed', line: 'Ơ, kết tủa đang vơi đi!', note: 'AlCl₃ đã hết. NaOH rót thêm quay sang hòa tan Al(OH)₃, vì đây là hydroxide lưỡng tính.' },
      { from: 200, mood: 'laugh', line: 'Biến mất rồi! Ảo thuật đấy!', note: 'Kết tủa đã tan hết thành Na[Al(OH)₄] không màu. Từ đây NaOH rót vào là dư.' },
    ],
    goals: [
      { text: 'Rót sao cho kết tủa nhiều nhất', accept: [[145, 155]], why: '0,1 mol AlCl₃ cần 0,3 mol NaOH, tức 150 ml. Rót quá mức đó thì kết tủa bắt đầu tan.' },
      { text: 'Thu được đúng 3,9 g kết tủa', accept: [[72, 78], [172, 178]], why: 'Bài này có hai đáp án: 75 ml (NaOH còn thiếu) và 175 ml (NaOH dư, kết tủa tan bớt một nửa).' },
      { text: 'Dừng ngay khi kết tủa vừa tan hết', accept: [[197, 208]], why: 'Cần 0,3 mol NaOH để tạo kết tủa và 0,1 mol nữa để hòa tan: tổng 0,4 mol, tức 200 ml.' },
    ],
  },
  'cuso4-nh3': {
    cup: { ml: 100, solutes: [{ formula: 'CuSO₄', molar: 0.2 }] },
    add: { formula: 'NH₃', kind: 'solution', molar: 1, max: 160, steps: [1, 10] },
    stages: ['CuSO₄ + 2NH₃ + 2H₂O → Cu(OH)₂↓ + (NH₄)₂SO₄', 'Cu(OH)₂ + 4NH₃ → [Cu(NH₃)₄](OH)₂'],
    measure: { kind: 'solid', formula: 'Cu(OH)₂', label: 'Kết tủa Cu(OH)₂ (g)' },
    rows: ['CuSO₄', 'NH₃', 'Cu(OH)₂', '[Cu(NH₃)₄](OH)₂'],
    tints: [
      { formula: 'CuSO₄', color: BLUE, full: 0.02 },
      { formula: '[Cu(NH₃)₄](OH)₂', color: '#1B2F9E', full: 0.016 },
    ],
    solidColor: '#7DB9E8',
    moments: [
      { from: 1, mood: 'curious', line: 'Kết tủa xanh nhạt! Khoan, đừng dừng vội.', note: 'NH₃ còn ít, chỉ đủ tạo kết tủa Cu(OH)₂ xanh nhạt.' },
      { from: 41, mood: 'amazed', line: 'Kết tủa tan ra, màu xanh thẫm dần kìa!', note: 'NH₃ dư hòa tan Cu(OH)₂ thành ion phức [Cu(NH₃)₄]²⁺ màu xanh lam thẫm.' },
      { from: 120, mood: 'proud', line: 'Xanh hoàng gia! Không còn hạt kết tủa nào.', note: 'Mọi Cu(OH)₂ đã thành phức. NH₃ rót thêm chỉ làm dung dịch loãng ra.' },
    ],
    goals: [
      { text: 'Rót sao cho kết tủa nhiều nhất', accept: [[38, 42]], why: '0,02 mol CuSO₄ cần 0,04 mol NH₃, tức 40 ml.' },
      { text: 'Dừng ngay khi kết tủa vừa tan hết', accept: [[118, 126]], why: 'Thêm 0,08 mol NH₃ nữa để tạo phức, tổng cộng 0,12 mol, tức 120 ml.' },
    ],
  },
  'co2-caoh2': {
    cup: { ml: 500, solutes: [{ formula: 'Ca(OH)₂', molar: 0.02 }] },
    add: { formula: 'CO₂', kind: 'gas', max: 640, steps: [2, 20] },
    stages: ['Ca(OH)₂ + CO₂ → CaCO₃↓ + H₂O', 'CaCO₃ + CO₂ + H₂O → Ca(HCO₃)₂'],
    measure: { kind: 'solid', formula: 'CaCO₃', label: 'Kết tủa CaCO₃ (g)' },
    rows: ['Ca(OH)₂', 'CO₂', 'CaCO₃', 'Ca(HCO₃)₂'],
    moments: [
      { from: 2, mood: 'curious', line: 'Nước vôi vẩn đục rồi! Cứ sục tiếp đi!', note: 'CO₂ còn thiếu nên tạo muối trung hòa CaCO₃ không tan.' },
      { from: 250, mood: 'amazed', line: 'Lạ chưa, nước đang trong trở lại!', note: 'Ca(OH)₂ đã hết. CO₂ dư hòa tan CaCO₃ thành Ca(HCO₃)₂. Thạch nhũ trong hang động hình thành từ phản ứng ngược lại.' },
      { from: 496, mood: 'laugh', line: 'Trong veo như chưa có chuyện gì!', note: 'Chỉ còn muối Ca(HCO₃)₂ tan trong nước, chính là nước cứng tạm thời.' },
    ],
    goals: [
      { text: 'Sục sao cho kết tủa nhiều nhất', accept: [[238, 258]], why: '0,01 mol Ca(OH)₂ cần 0,01 mol CO₂, tức khoảng 248 ml ở điều kiện chuẩn.' },
      { text: 'Thu được khoảng 0,5 g kết tủa', accept: [[116, 132], [364, 380]], why: 'Hai đáp án: khoảng 124 ml (CO₂ thiếu) và khoảng 372 ml (CO₂ dư, kết tủa tan bớt một nửa).' },
      { text: 'Dừng ngay khi nước vừa trong trở lại', accept: [[488, 520]], why: 'Cần 0,02 mol CO₂, gấp đôi lượng cho kết tủa nhiều nhất.' },
    ],
  },
  'fecl3-naoh': {
    cup: { ml: 100, solutes: [{ formula: 'FeCl₃', molar: 0.5 }] },
    add: { formula: 'NaOH', kind: 'solution', molar: 1, max: 220, steps: [1, 10] },
    stages: ['FeCl₃ + 3NaOH → Fe(OH)₃↓ + 3NaCl'],
    measure: { kind: 'solid', formula: 'Fe(OH)₃', label: 'Kết tủa Fe(OH)₃ (g)' },
    rows: ['FeCl₃', 'NaOH', 'Fe(OH)₃'],
    tints: [{ formula: 'FeCl₃', color: '#E2A23A', full: 0.05 }],
    moments: [
      { from: 1, mood: 'curious', line: 'Kết tủa nâu đỏ như gỉ sắt!', note: 'NaOH phản ứng hết ngay, màu vàng nâu của Fe³⁺ nhạt dần.' },
      { from: 150, mood: 'puzzled', line: 'Rót nữa cũng chẳng thêm, chẳng bớt?', note: 'FeCl₃ đã hết. Fe(OH)₃ không lưỡng tính nên không tan trong NaOH dư, khác hẳn Al(OH)₃.' },
    ],
    goals: [
      { text: 'Rót vừa đủ để FeCl₃ hết, không dư NaOH', accept: [[146, 155]], why: '0,05 mol FeCl₃ cần 0,15 mol NaOH, tức 150 ml. Đồ thị gãy ngang đúng ở điểm này.' },
      { text: 'Chỉ kết tủa một nửa lượng Fe³⁺', accept: [[72, 78]], why: 'Một nửa là 0,025 mol FeCl₃, cần 0,075 mol NaOH, tức 75 ml.' },
    ],
  },
  'cuso4-naoh': {
    cup: { ml: 100, solutes: [{ formula: 'CuSO₄', molar: 0.5 }] },
    add: { formula: 'NaOH', kind: 'solution', molar: 1, max: 160, steps: [1, 10] },
    stages: ['CuSO₄ + 2NaOH → Cu(OH)₂↓ + Na₂SO₄'],
    measure: { kind: 'solid', formula: 'Cu(OH)₂', label: 'Kết tủa Cu(OH)₂ (g)' },
    rows: ['CuSO₄', 'NaOH', 'Cu(OH)₂'],
    tints: [{ formula: 'CuSO₄', color: BLUE, full: 0.05 }],
    moments: [
      { from: 1, mood: 'curious', line: 'Để ý xem màu xanh của nước nhạt đi thế nào!', note: 'Cu²⁺ rời dung dịch để vào kết tủa, nên dung dịch nhạt màu dần.' },
      { from: 100, mood: 'puzzled', line: 'Nước hết màu rồi, rót nữa cũng thế thôi.', note: 'CuSO₄ đã hết. NaOH rót thêm nằm lại trong dung dịch.' },
    ],
    goals: [
      { text: 'Rót vừa đủ để dung dịch mất hết màu xanh', accept: [[97, 104]], why: '0,05 mol CuSO₄ cần 0,1 mol NaOH, tức 100 ml.' },
      { text: 'Chỉ kết tủa một nửa lượng Cu²⁺', accept: [[48, 52]], why: '0,025 mol CuSO₄ cần 0,05 mol NaOH, tức 50 ml.' },
    ],
  },
  'cuso4-bacl2': {
    cup: { ml: 100, solutes: [{ formula: 'CuSO₄', molar: 0.5 }] },
    add: { formula: 'BaCl₂', kind: 'solution', molar: 0.5, max: 160, steps: [1, 10] },
    stages: ['CuSO₄ + BaCl₂ → BaSO₄↓ + CuCl₂'],
    measure: { kind: 'solid', formula: 'BaSO₄', label: 'Kết tủa BaSO₄ (g)' },
    rows: ['CuSO₄', 'BaCl₂', 'BaSO₄', 'CuCl₂'],
    tints: [
      { formula: 'CuSO₄', color: BLUE, full: 0.05 },
      { formula: 'CuCl₂', color: BLUE, full: 0.05 },
    ],
    moments: [
      { from: 1, mood: 'curious', line: 'Kết tủa trắng, mà nước vẫn xanh nhé!', note: 'Ba²⁺ chỉ bắt SO₄²⁻. Cu²⁺ đứng ngoài nên dung dịch vẫn xanh.' },
      { from: 100, mood: 'puzzled', line: 'Hết sulfate rồi, rót nữa cũng vô ích.', note: 'SO₄²⁻ đã hết, BaCl₂ rót thêm là dư.' },
    ],
    goals: [
      { text: 'Rót vừa đủ để kết tủa hết ion sulfate', accept: [[97, 104]], why: 'Tỉ lệ 1 : 1, nên 0,05 mol CuSO₄ cần 0,05 mol BaCl₂, tức 100 ml.' },
      { text: 'Thu được khoảng 5,8 g kết tủa', accept: [[48, 52]], why: '5,8 g BaSO₄ là 0,025 mol, cần 0,025 mol BaCl₂, tức 50 ml.' },
    ],
  },
  'hcl-naoh': {
    cup: { ml: 100, solutes: [{ formula: 'HCl', molar: 1 }] },
    add: { formula: 'NaOH', kind: 'solution', molar: 1, max: 160, steps: [1, 10] },
    stages: ['HCl + NaOH → NaCl + H₂O'],
    measure: { kind: 'temperature', formula: 'NaCl', label: 'Nhiệt độ (°C)' },
    rows: ['HCl', 'NaOH', 'NaCl'],
    heat: 57300,
    moments: [
      { from: 1, mood: 'curious', line: 'Nhìn nhiệt kế ấy, đang nhích lên!', note: 'Mỗi mol H⁺ gặp OH⁻ tỏa khoảng 57 kJ, nên càng rót càng nóng.' },
      { from: 101, mood: 'puzzled', line: 'Hết nóng thêm rồi, còn nguội đi nữa?', note: 'HCl đã hết nên không còn tỏa nhiệt. NaOH rót thêm còn mát, làm cả cốc nguội bớt.' },
    ],
    goals: [
      { text: 'Rót sao cho cốc nóng nhất', accept: [[95, 105]], why: 'Nóng nhất đúng lúc trung hòa vừa đủ: 0,1 mol HCl với 0,1 mol NaOH, tức 100 ml.' },
      { text: 'Chỉ trung hòa một nửa lượng acid', accept: [[48, 52]], why: '0,05 mol HCl cần 0,05 mol NaOH, tức 50 ml.' },
    ],
  },
  'feso4-kmno4': {
    cup: { ml: 100, solutes: [{ formula: 'FeSO₄', molar: 0.1 }, { formula: 'H₂SO₄', molar: 0.2 }] },
    add: { formula: 'KMnO₄', kind: 'solution', molar: 0.02, max: 140, steps: [1, 10] },
    stages: ['10FeSO₄ + 2KMnO₄ + 8H₂SO₄ → 5Fe₂(SO₄)₃ + K₂SO₄ + 2MnSO₄ + 8H₂O'],
    measure: { kind: 'left', formula: 'FeSO₄', label: 'FeSO₄ còn lại (mmol)' },
    rows: ['FeSO₄', 'KMnO₄', 'Fe₂(SO₄)₃'],
    tints: [
      { formula: 'FeSO₄', color: '#CFE5CC', full: 0.01 },
      { formula: 'Fe₂(SO₄)₃', color: '#EBD37C', full: 0.005 },
      // Thuốc tím nhuộm màu rất mạnh: dư 1 ml đã thấy hồng.
      { formula: 'KMnO₄', color: '#D24DB6', full: 0.00003 },
    ],
    moments: [
      { from: 1, mood: 'curious', line: 'Tím rót vào là mất màu ngay. Từ từ thôi!', note: 'Fe²⁺ còn nhiều nên khử hết MnO₄⁻ màu tím vừa rót vào.' },
      { from: 90, mood: 'focus', line: 'Sắp tới rồi… rót từng chút một!', note: 'Fe²⁺ gần hết. Dùng nút thêm 1 ml để không lỡ tay.' },
      { from: 101, mood: 'amazed', line: 'Hồng rồi! Dừng tay!', note: 'Fe²⁺ đã hết nên MnO₄⁻ dư giữ nguyên màu. Dung dịch vừa chớm hồng là điểm kết thúc của phép chuẩn độ.' },
    ],
    goals: [
      { text: 'Dừng ngay khi dung dịch vừa chớm hồng', accept: [[101, 106]], why: '0,01 mol FeSO₄ cần 0,002 mol KMnO₄, tức 100 ml. Dư thêm một chút là thấy màu hồng.' },
      { text: 'Chỉ oxi hóa một nửa lượng Fe²⁺', accept: [[48, 52]], why: '0,005 mol FeSO₄ cần 0,001 mol KMnO₄, tức 50 ml.' },
    ],
  },
  'zn-hcl': {
    cup: { ml: 100, solutes: [{ formula: 'HCl', molar: 1 }] },
    add: { formula: 'Zn', kind: 'piece', molPerPiece: 0.01, max: 9, steps: [1] },
    stages: ['Zn + 2HCl → ZnCl₂ + H₂↑'],
    measure: { kind: 'gas', formula: 'H₂', label: 'Khí H₂ thoát ra (L)' },
    rows: ['HCl', 'Zn', 'H₂', 'ZnCl₂'],
    moments: [
      { from: 1, mood: 'curious', line: 'Tan rồi! Thả thêm viên nữa đi!', note: 'Acid còn dư nên viên zinc nào thả vào cũng tan hết.' },
      { from: 5, mood: 'focus', line: 'Vừa đúng! Acid hết sạch rồi.', note: '0,05 mol Zn phản ứng vừa hết với 0,1 mol HCl.' },
      { from: 6, mood: 'puzzled', line: 'Viên này nằm im. Hết acid rồi còn gì!', note: 'HCl đã hết nên zinc thả thêm nằm lại dưới đáy, khí cũng không tăng nữa.' },
    ],
    goals: [
      { text: 'Dùng vừa hết acid, không thừa zinc', accept: [[5, 5]], why: '0,1 mol HCl phản ứng với 0,05 mol Zn, tức 5 viên (mỗi viên 0,01 mol).' },
      { text: 'Thu được khoảng 0,74 lít khí H₂', accept: [[3, 3]], why: '0,74 lít ở điều kiện chuẩn là 0,03 mol H₂, cần 0,03 mol Zn, tức 3 viên.' },
    ],
  },
  'caco3-hcl': {
    cup: { ml: 100, solutes: [{ formula: 'HCl', molar: 1 }] },
    add: { formula: 'CaCO₃', kind: 'piece', molPerPiece: 0.01, max: 9, steps: [1] },
    stages: ['CaCO₃ + 2HCl → CaCl₂ + CO₂↑ + H₂O'],
    measure: { kind: 'gas', formula: 'CO₂', label: 'Khí CO₂ thoát ra (L)' },
    rows: ['HCl', 'CaCO₃', 'CO₂', 'CaCl₂'],
    moments: [
      { from: 1, mood: 'curious', line: 'Sủi bọt kìa! Còn tan được mấy viên nữa nhỉ?', note: 'Acid còn dư nên đá vôi tan hết.' },
      { from: 5, mood: 'focus', line: 'Vừa đúng! Acid hết sạch rồi.', note: '0,05 mol CaCO₃ phản ứng vừa hết với 0,1 mol HCl.' },
      { from: 6, mood: 'puzzled', line: 'Viên này nằm im. Hết acid rồi còn gì!', note: 'HCl đã hết nên đá vôi thả thêm nằm lại dưới đáy.' },
    ],
    goals: [
      { text: 'Dùng vừa hết acid, không thừa đá vôi', accept: [[5, 5]], why: '0,1 mol HCl phản ứng với 0,05 mol CaCO₃, tức 5 viên (mỗi viên 1 g).' },
      { text: 'Thu được khoảng 0,5 lít khí CO₂', accept: [[2, 2]], why: '0,5 lít ở điều kiện chuẩn là 0,02 mol CO₂, cần 0,02 mol CaCO₃, tức 2 viên.' },
    ],
  },
};
