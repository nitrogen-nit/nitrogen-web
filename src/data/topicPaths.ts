/**
 * Chuỗi mô phỏng đi kèm từng chủ đề luyện tập, khóa theo mã chủ đề.
 * Chủ đề không có trong bảng này thì giao diện tự ẩn phần mô phỏng.
 */
export interface PathStep {
  kind: 'element' | 'experiment';
  /** Kí hiệu nguyên tố hoặc mã thí nghiệm. */
  id: string;
  label: string;
  /** Điều cần để ý khi xem. Không nói trước kết quả, vì học sinh còn phải đoán. */
  goal: string;
  /** Tô bảng tuần hoàn theo độ âm điện. */
  byElectronegativity?: boolean;
}

const TOPIC_PATHS: Record<string, PathStep[]> = {
  'atomic-structure': [
    { kind: 'element', id: 'K', label: 'Nguyên tử K', goal: 'Đếm số lớp electron và số electron ở lớp ngoài cùng.' },
    { kind: 'element', id: 'Cl', label: 'Nguyên tử Cl', goal: 'So với K: lớp ngoài cùng khác nhau thế nào?' },
    { kind: 'experiment', id: 'flame-k', label: 'Đốt muối K', goal: 'Electron bị nung nóng thì phát ra ánh sáng màu gì?' },
    { kind: 'experiment', id: 'flame-na', label: 'Đốt muối Na', goal: 'Vì sao mỗi nguyên tố lại cho một màu riêng?' },
  ],
  'periodic-table': [
    { kind: 'element', id: 'F', label: 'Độ âm điện', goal: 'Màu đậm dần về phía nào của bảng?', byElectronegativity: true },
    { kind: 'experiment', id: 'li-h2o', label: 'Li gặp nước', goal: 'Nguyên tố đầu tiên trong ba kim loại nhóm IA. Nhớ mức độ mạnh yếu.' },
    { kind: 'experiment', id: 'na-h2o', label: 'Na gặp nước', goal: 'Cùng nhóm với Li nhưng ở chu kì sau. Mạnh hơn hay yếu hơn?' },
    { kind: 'experiment', id: 'k-h2o', label: 'K gặp nước', goal: 'Tính kim loại thay đổi thế nào khi đi xuống trong nhóm?' },
    { kind: 'experiment', id: 'cl2-ki', label: 'Cl₂ gặp KI', goal: 'Với halogen, tính phi kim thay đổi thế nào khi đi xuống trong nhóm?' },
  ],
  'chemical-bonding': [
    { kind: 'element', id: 'O', label: 'Độ âm điện của O', goal: 'So độ âm điện của O với H: cặp electron chung lệch về phía nào?', byElectronegativity: true },
    { kind: 'experiment', id: 'mg-o2', label: 'Mg cháy', goal: 'Kim loại gặp phi kim: nguyên tử nào nhường, nguyên tử nào nhận electron?' },
    { kind: 'experiment', id: 'agno3-nacl', label: 'Ag⁺ gặp Cl⁻', goal: 'Hai ion trái dấu gặp nhau thì sao?' },
  ],
};

export function pathOf(topicId: string | null): PathStep[] {
  return (topicId && Object.hasOwn(TOPIC_PATHS, topicId) && TOPIC_PATHS[topicId]) || [];
}

export function stepUrl(topicId: string, step: PathStep): string {
  const query = new URLSearchParams(
    step.kind === 'element' ? { e: step.id } : { exp: step.id },
  );
  if (step.byElectronegativity) {
    query.set('color', 'electronegativity');
  }
  query.set('topic', topicId);
  return `/${step.kind === 'element' ? 'elements' : 'lab'}?${query}`;
}

export const TOPIC_IDS = Object.keys(TOPIC_PATHS);
