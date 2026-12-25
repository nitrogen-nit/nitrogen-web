import { chemicalsOf, type Effect, type Experiment } from './reactionData';
import { parseMixture, parseParticles, particle, type ParticleKind } from './particles';

/**
 * Toàn bộ mô phỏng là hàm thuần của `progress` (0 → 1), nên tua tới, tua lui
 * hay tạm dừng đều cho đúng một khung hình.
 */
export const DURATION_MS = 14000;
export const BOX_WIDTH = 480;
export const BOX_HEIGHT = 340;

export const ADD_START = 0.07;
export const ADD_END = 0.18;
const APPROACH = 0.18;
const SETTLE = 0.2;
const TRANSFER = 0.07;

/** Thời điểm bùng nổ của các thí nghiệm có tiếng nổ. */
export const BLAST_AT: Partial<Record<Effect, number>> = {
  boil: 0.34,
  explosion: 0.5,
  thermite: 0.36,
};

interface Point {
  x: number;
  y: number;
}

interface Track {
  id: string;
  kind: ParticleKind;
  home: Point;
  phase: number;
  /** Hạt thuộc chất cho thêm, đi từ trên xuống. */
  added: boolean;
  fixed?: boolean;
  /** Sản phẩm phụ, chỉ xuất hiện từ lúc `change.at`. */
  spawned?: boolean;
  change?: {
    at: number;
    meet: Point;
    /** null: hạt đã nhập vào sản phẩm. */
    product: ParticleKind | null;
    end: Point;
  };
  /** Electron chỉ tồn tại trong khoảng này. */
  life?: { from: number; to: number; target: Point };
}

export interface ParticleFrame extends Point {
  id: string;
  kind: ParticleKind;
}

export interface FlashFrame extends Point {
  id: string;
  strength: number;
}

export interface Scene {
  tracks: Track[];
  flashes: { at: number; point: Point }[];
}

export function clamp01(value: number): number {
  return Math.min(1, Math.max(0, value));
}

export function smoothRange(value: number, from: number, to: number): number {
  const t = clamp01((value - from) / (to - from));
  return t * t * (3 - 2 * t);
}

function mix(a: Point, b: Point, t: number): Point {
  return { x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t };
}

/** Bàn cờ: chất trong cốc dùng ô chẵn, chất cho thêm dùng ô lẻ. */
function gridSpots(parity: 0 | 1, count: number): Point[] {
  const isDense = count > 9;
  const cols = isDense ? 8 : 6;
  const rows = isDense ? 4 : 3;
  const spots: Point[] = [];
  for (let row = 0; row < rows; row += 1) {
    for (let col = 0; col < cols; col += 1) {
      if (count > 16 || (row + col) % 2 === parity) {
        spots.push({ x: 48 + (col * 384) / (cols - 1), y: 44 + (row * 156) / (rows - 1) });
      }
    }
  }
  return Array.from(
    { length: count },
    (_, i) => spots[Math.floor((i * spots.length) / count) % spots.length],
  );
}

function clampToBox(point: Point): Point {
  return {
    x: Math.min(BOX_WIDTH - 34, Math.max(34, point.x)),
    y: Math.min(BOX_HEIGHT - 34, Math.max(34, point.y)),
  };
}

/** `'2 H^+ > H2 x2'` */
export function parseStep(text: string) {
  const [, left, right, repeat] = /^(.+) > (.+) x(\d+)$/.exec(text) ?? [];
  if (!repeat) {
    throw new Error(`Bước phản ứng viết sai: "${text}"`);
  }
  return { inputs: parseParticles(left), products: parseParticles(right), repeat: Number(repeat) };
}

/** `'2 Na > Na^+ 2e'` */
export function parseDonor(text: string) {
  const [, atoms, from, to, electrons] = /^(?:(\d+) )?(\S+) > (\S+) (\d+)e$/.exec(text) ?? [];
  if (!to) {
    throw new Error(`Chất rắn tham gia viết sai: "${text}"`);
  }
  return { atoms: Number(atoms) || 1, from, to, electrons: Number(electrons) };
}

export function buildScene(experiment: Experiment): Scene {
  const { additive } = chemicalsOf(experiment);
  const tracks: Track[] = [];
  const flashes: Scene['flashes'] = [];

  const cup = parseMixture(experiment.cup);
  const adds = parseMixture(experiment.adds ?? '');
  gridSpots(0, cup.length).forEach((home, i) => {
    tracks.push({ id: `s${i}`, kind: cup[i], home, phase: i * 1.7, added: false });
  });
  gridSpots(1, adds.length).forEach((home, i) => {
    tracks.push({ id: `a${i}`, kind: adds[i], home, phase: i * 2.3 + 1, added: true });
  });
  if (additive.lattice) {
    for (let i = 0; i < 16; i += 1) {
      tracks.push({
        id: `m${i}`,
        kind: additive.lattice,
        home: { x: 86 + (i % 8) * 44, y: BOX_HEIGHT - (i < 8 ? 70 : 27) },
        phase: 0,
        added: true,
        fixed: true,
      });
    }
  }

  // Thử màu ngọn lửa: không có chất mới, các ion kim loại lần lượt phát sáng.
  if (experiment.effect === 'flame') {
    const metals = tracks.filter((track) => particle(track.kind).charge > 0);
    for (let i = 0; i < 14; i += 1) {
      flashes.push({ at: 0.24 + i * 0.045, point: metals[i % metals.length].home });
    }
  }
  if (!experiment.step) {
    return { tracks, flashes };
  }

  const step = parseStep(experiment.step);
  const donorSpec = experiment.donor ? parseDonor(experiment.donor) : null;
  const firstAt = step.repeat > 2 ? 0.38 : 0.44;
  const gap = step.repeat > 2 ? 0.12 : 0.24;
  const isPlating = experiment.effect === 'plating';
  const phases = step.products.map((kind) => particle(kind).phase);
  const countOf = (phase: string) => phases.filter((item) => item === phase).length;
  /** Thứ tự của sản phẩm thứ i trong số các sản phẩm cùng trạng thái. */
  const rankOf = (i: number) => phases.slice(0, i).filter((item) => item === phases[i]).length;

  for (let round = 0; round < step.repeat; round += 1) {
    const at = firstAt + round * gap;
    const donors = donorSpec
      ? Array.from({ length: donorSpec.atoms }, (_, i) =>
          tracks.find((t) => t.id === `m${(round === 0 ? 2 : 5) + i}`),
        ).filter((t): t is Track => t !== undefined)
      : [];
    const donor = donors[0];
    const inputs: Track[] = [];

    for (const kind of step.inputs) {
      const anchor = donor?.home ?? inputs[0]?.home;
      const free = tracks.filter((t) => t.kind === kind && !t.change && !inputs.includes(t));
      free.sort((a, b) =>
        anchor
          ? Math.hypot(a.home.x - anchor.x, a.home.y - anchor.y) -
            Math.hypot(b.home.x - anchor.x, b.home.y - anchor.y)
          : 0,
      );
      if (free[0]) {
        inputs.push(free[0]);
      }
    }

    const spacing = Math.min(
      260 / inputs.length,
      Math.max(...inputs.map((track) => particle(track.kind).radius)) * 1.7,
    );
    const halfWidth = (spacing * (inputs.length - 1)) / 2 + 24;
    const middle = donor
      ? donor.home.x - 6
      : inputs.reduce((sum, t) => sum + t.home.x, 0) / inputs.length;
    const center = {
      x: Math.min(BOX_WIDTH - halfWidth, Math.max(halfWidth, middle)),
      y: donor
        ? donor.home.y - 44
        : inputs.reduce((sum, t) => sum + t.home.y, 0) / inputs.length,
    };

    const endOf = (i: number): Point => {
      const rank = rankOf(i);
      const total = countOf(phases[i]);
      const { radius } = particle(step.products[i]);
      if (phases[i] === 'gas') {
        return { x: center.x + (rank - (total - 1) / 2) * 46, y: -radius - 30 };
      }
      if (phases[i] === 'solid') {
        if (isPlating && donor) {
          return { x: donor.home.x + rank * 22, y: donor.home.y - rank * 40 };
        }
        const slot = round * total + rank;
        return {
          x: 34 + ((slot + 0.5) * (BOX_WIDTH - 68)) / (total * step.repeat),
          y: BOX_HEIGHT - radius - 5,
        };
      }
      if (total === 1) {
        return clampToBox({ x: center.x, y: center.y + (donor ? -90 : 12) });
      }
      if (total > 8) {
        return { x: 50 + (rank % 6) * 76, y: rank < 6 ? 120 : 220 };
      }
      const angle = (rank / total) * Math.PI * 2;
      return clampToBox({
        x: center.x + Math.cos(angle) * (30 + total * 9),
        y: center.y - (donor ? 78 : 0) + Math.sin(angle) * (26 + total * 6),
      });
    };

    inputs.forEach((track, i) => {
      const product = step.products[i] ?? null;
      track.change = {
        at,
        meet: { x: center.x + (i - (inputs.length - 1) / 2) * spacing, y: center.y },
        product,
        end: product ? endOf(i) : center,
      };
    });
    step.products.slice(inputs.length).forEach((product, i) => {
      const index = inputs.length + i;
      tracks.push({
        id: `p${round}-${index}`,
        kind: product,
        home: center,
        phase: index * 1.9,
        added: false,
        spawned: true,
        change: { at, meet: center, product, end: endOf(index) },
      });
    });

    if (donorSpec) {
      const { electrons, to } = donorSpec;
      donors.forEach((atom, i) => {
        atom.change = {
          at: electrons > 0 ? at - TRANSFER : at,
          meet: atom.home,
          product: to,
          // Kim loại vừa sinh ra nằm lại trên thanh; ion thì tan vào dung dịch.
          end: particle(to).phase === 'solid'
            ? atom.home
            : { x: atom.home.x + 52, y: atom.home.y - 92 - i * 44 },
        };
      });
      for (let i = 0; i < electrons; i += 1) {
        const source = donors[i % donors.length];
        const receiver = inputs[i % inputs.length].change?.meet ?? center;
        const perAtom = electrons / donors.length;
        const side = (Math.floor(i / donors.length) - (perAtom - 1) / 2) * 18;
        tracks.push({
          id: `e${round}-${i}`,
          kind: 'e',
          home: { x: source.home.x + side, y: source.home.y },
          phase: 0,
          added: false,
          life: {
            from: at - TRANSFER,
            to: at,
            target: { x: receiver.x + (inputs.length === 1 ? side : 0), y: receiver.y },
          },
        });
      }
    }
    flashes.push({ at, point: center });
  }

  return { tracks, flashes };
}

function wobble(track: Track, progress: number, amount: number): Point {
  if (track.fixed) {
    return { x: 0, y: 0 };
  }
  const seconds = (progress * DURATION_MS) / 1000;
  return {
    x: Math.sin(seconds * 1.5 + track.phase) * 11 * amount,
    y: Math.cos(seconds * 1.9 + track.phase * 1.3) * 9 * amount,
  };
}

export function sampleParticles(scene: Scene, progress: number): ParticleFrame[] {
  const frames: ParticleFrame[] = [];
  // Sản phẩm và electron vẽ sau cùng để không bị ion khác che.
  const onTop: ParticleFrame[] = [];
  for (const track of scene.tracks) {
    const { id, kind, home, change, life } = track;

    if (life) {
      if (progress >= life.from && progress < life.to) {
        const t = (progress - life.from) / (life.to - life.from);
        onTop.push({ id, kind, ...mix(home, life.target, t) });
      }
      continue;
    }

    if (change && progress >= change.at) {
      if (change.product) {
        const t = smoothRange(progress, change.at, change.at + SETTLE);
        const base = mix(change.meet, change.end, t);
        // Chất rắn nằm yên; ion và phân tử nước vẫn chuyển động.
        const drift = wobble({ ...track, fixed: particle(change.product).phase !== 'dissolved' }, progress, t);
        onTop.push({ id, kind: change.product, x: base.x + drift.x, y: base.y + drift.y });
      }
      continue;
    }

    if (track.spawned) {
      continue;
    }

    const near =
      change && !track.fixed
        ? smoothRange(progress, change.at - APPROACH, change.at - TRANSFER)
        : 0;
    const base = change ? mix(home, change.meet, near) : home;
    const drift = wobble(track, progress, 1 - near);
    const drop = track.added
      ? (1 - smoothRange(progress, ADD_START, ADD_END)) * (BOX_HEIGHT + 60)
      : 0;
    frames.push({ id, kind, x: base.x + drift.x, y: base.y + drift.y - drop });
  }
  return [...frames, ...onTop];
}

export function sampleFlashes(scene: Scene, progress: number): FlashFrame[] {
  return scene.flashes
    .map((flash, i) => ({
      id: `f${i}`,
      ...flash.point,
      strength: progress < flash.at ? 0 : 1 - clamp01((progress - flash.at) / 0.08),
    }))
    .filter((flash) => flash.strength > 0);
}

export function mixColor(from: string, to: string, t: number): string {
  const channel = (hex: string, i: number) => parseInt(hex.slice(1 + i * 2, 3 + i * 2), 16);
  const parts = [0, 1, 2].map((i) =>
    Math.round(channel(from, i) + (channel(to, i) - channel(from, i)) * clamp01(t)),
  );
  return `rgb(${parts.join(', ')})`;
}

export interface BeakerFrame {
  /** 0 → 1: mức độ đã cho chất thứ hai vào cốc. */
  added: number;
  /** 0 → 1: mức độ phản ứng. Luôn bằng 0 nếu không phản ứng. */
  extent: number;
  liquidColor: string;
  temperature: number;
  /** 0 → 1: độ đục. */
  turbidity: number;
  layer: { size: number; color: string; solidity: number } | null;
}

export function sampleBeaker(experiment: Experiment, progress: number): BeakerFrame {
  const { solution } = chemicalsOf(experiment);
  const { effect, color = solution.color, temperature = 0, turbidity = [0, 0], layer } = experiment;
  const added = smoothRange(progress, ADD_START, ADD_END);
  // Than hóa đen rất nhanh, các phản ứng khác đổi màu từ từ.
  const extent = effect === 'none' ? 0 : smoothRange(progress, 0.26, 0.9);
  const tinted = effect === 'carbon' ? smoothRange(progress, 0.24, 0.38) : extent;
  return {
    added,
    extent,
    liquidColor: mixColor(solution.color, color, tinted),
    temperature: 25 + temperature * extent,
    turbidity: turbidity[0] + (turbidity[1] - turbidity[0]) * extent,
    layer: layer
      ? {
          size: (layer.size[0] + (layer.size[1] - layer.size[0]) * extent) * (layer.isPoured ? added : 1),
          color: mixColor(layer.color, layer.endColor ?? layer.color, extent),
          solidity: layer.isSolid ? extent : 0,
        }
      : null,
  };
}
