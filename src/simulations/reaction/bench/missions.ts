import { liquidLook, type Cup } from './cup';

export interface Mission {
  id: string;
  text: string;
  hint: string;
  isDone: (cup: Cup) => boolean;
}

const has = (cup: Cup, formula: string, mol = 2e-4) => (cup.moles[formula] ?? 0) > mol;
const saw = (cup: Cup, start: string) => cup.history.some((rule) => rule.equation.startsWith(start));

export const MISSIONS: Mission[] = [
  {
    id: 'blue', text: 'Tạo kết tủa xanh lam', hint: 'Cần ion Cu²⁺ gặp OH⁻.',
    isDone: (cup) => has(cup, 'Cu(OH)₂'),
  },
  {
    id: 'deep', text: 'Pha dung dịch xanh thẫm, không còn vẩn đục', hint: 'Cu²⁺ tạo phức với một base có mùi khai. Nhớ rót dư.',
    isDone: (cup) => liquidLook(cup) === 'xanh thẫm' && !has(cup, 'Cu(OH)₂', 1e-5),
  },
  {
    id: 'yellow', text: 'Tạo kết tủa vàng', hint: 'Ag⁺ với một halide, nhưng không phải Cl⁻.',
    isDone: (cup) => has(cup, 'AgI'),
  },
  {
    id: 'amphoteric', text: 'Làm kết tủa keo trắng hiện ra rồi tan hết, chỉ bằng hai dung dịch', hint: 'Al(OH)₃ lưỡng tính, hãy rót kiềm dư.',
    isDone: (cup) => cup.pieces.length === 0 && saw(cup, 'Al³⁺ + 3OH⁻') && has(cup, '[Al(OH)₄]⁻') && !has(cup, 'Al(OH)₃', 1e-5),
  },
  {
    id: 'pink', text: 'Làm dung dịch hóa hồng rồi mất màu', hint: 'Phenolphthalein hồng trong base. Sau đó cho acid vào.',
    isDone: (cup) => cup.hasIndicator && saw(cup, 'H⁺ + OH⁻') && !has(cup, 'OH⁻', 1e-5) && !liquidLook(cup).includes('hồng'),
  },
  {
    id: 'cloud', text: 'Làm nước vôi trong vẩn đục rồi trong trở lại', hint: 'Sục CO₂ vào, đục rồi cứ sục tiếp.',
    isDone: (cup) => saw(cup, 'CaCO₃ + CO₂') && !has(cup, 'CaCO₃', 1e-5),
  },
  {
    id: 'silver', text: 'Lấy bạc kim loại ra khỏi dung dịch', hint: 'Thả một kim loại hoạt động mạnh hơn Ag vào AgNO₃.',
    isDone: (cup) => has(cup, 'Ag'),
  },
  {
    id: 'both', text: 'Vừa có kết tủa nâu đỏ, vừa có khí CO₂', hint: 'Fe³⁺ gặp muối carbonate.',
    isDone: (cup) => has(cup, 'Fe(OH)₃') && (cup.gases['CO₂'] ?? 0) > 2e-4,
  },
];

const STORAGE_KEY = 'nitrogen.lab.bench.v1';

export interface Notebook {
  /** Id các nhiệm vụ đã xong. */
  missions: string[];
  /** Phương trình đã tự tìm ra. */
  equations: string[];
}

export function loadNotebook(): Notebook {
  const strings = (value: unknown) => (Array.isArray(value) ? value.filter((item) => typeof item === 'string') : []);
  try {
    const raw = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? 'null') as Partial<Notebook> | null;
    return { missions: strings(raw?.missions), equations: strings(raw?.equations) };
  } catch {
    return { missions: [], equations: [] };
  }
}

/** Ghi thêm những gì cốc này vừa cho thấy. Trả lại sổ cũ nếu không có gì mới. */
export function noteDown(book: Notebook, cup: Cup): Notebook {
  const missions = MISSIONS.filter((item) => !book.missions.includes(item.id) && item.isDone(cup)).map((item) => item.id);
  const equations = cup.history.map((rule) => rule.equation).filter((item) => !book.equations.includes(item));
  if (missions.length === 0 && equations.length === 0) {
    return book;
  }
  const next = { missions: [...book.missions, ...missions], equations: [...book.equations, ...equations] };
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {
    // Trình duyệt chặn lưu trữ: vẫn chơi được, chỉ không nhớ sau khi tải lại.
  }
  return next;
}
