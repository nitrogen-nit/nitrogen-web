import type { Mood } from '../professor';

/** Các thông số của khuôn mặt; mọi nét mặt là một bộ số nên chuyển qua lại mượt được. */
export interface Face {
  /** Mí mắt: 0 mở to, 1 nhắm. Riêng từng mắt để nháy được một bên. */
  leftLid: number;
  rightLid: number;
  /** Mí dưới đẩy lên khi cười hoặc nheo. */
  squint: number;
  /** Hướng nhìn, -1 → 1. */
  lookX: number;
  lookY: number;
  pupil: number;
  /** Mắt đảo vòng khi choáng. */
  swirl: number;
  leftBrow: number;
  rightBrow: number;
  /** Dương: chau mày; âm: mày xếch buồn, sợ. */
  frown: number;
  mouthWidth: number;
  mouthOpen: number;
  /** Dương: cười; âm: mếu. */
  smile: number;
  /** Miệng méo sang một bên. */
  skew: number;
  teeth: number;
  tongue: number;
  blush: number;
  sweat: number;
  /** Kính bảo hộ sẫm lại. */
  shade: number;
  nod: number;
  turn: number;
  tilt: number;
}

/** Cử chỉ của bàn tay rảnh. */
export type Gesture = 'rest' | 'raise' | 'cheer' | 'chin' | 'nose' | 'temple' | 'shield' | 'fist';

const CALM: Face = {
  leftLid: 0.2, rightLid: 0.24, squint: 0.03, lookX: 0, lookY: 0, pupil: 1, swirl: 0,
  leftBrow: 0.15, rightBrow: 0, frown: 0.1,
  mouthWidth: 0.6, mouthOpen: 0.08, smile: 0.35, skew: 0, teeth: 1, tongue: 0,
  blush: 0, sweat: 0, shade: 0, nod: 0, turn: 0, tilt: 0,
};

export const FACES: Record<Mood, Face> = {
  // Cười ranh mãnh, một bên mày nhướng lên.
  sly: { ...CALM, leftLid: 0.12, rightLid: 0.42, squint: 0.16, leftBrow: 0.75, rightBrow: -0.25, frown: 0.35, mouthWidth: 0.75, mouthOpen: 0.1, smile: 0.85, skew: 0.6, tilt: -0.1 },
  // Nheo mắt nhìn cốc, lưỡi thè ra khóe miệng.
  focus: { ...CALM, leftLid: 0.4, rightLid: 0.4, squint: 0.25, lookX: 0.75, lookY: -0.7, pupil: 0.85, leftBrow: -0.35, rightBrow: -0.35, frown: 0.6, mouthWidth: 0.4, mouthOpen: 0.16, smile: 0.05, skew: 0.5, teeth: 0, tongue: 0.9, nod: 0.1, turn: 0.14 },
  curious: { ...CALM, leftLid: 0.02, rightLid: 0.08, lookX: 0.8, lookY: -0.45, pupil: 1.2, leftBrow: 0.65, rightBrow: 0.4, frown: -0.15, mouthWidth: 0.35, mouthOpen: 0.4, smile: 0.1, teeth: 0.4, nod: 0.08, turn: 0.2, tilt: 0.12 },
  amazed: { ...CALM, leftLid: 0, rightLid: 0, squint: 0, lookX: 0.35, lookY: -0.2, pupil: 1.45, leftBrow: 1, rightBrow: 0.95, frown: -0.2, mouthWidth: 0.85, mouthOpen: 0.75, smile: 0.85, tongue: 0.5, blush: 0.6, nod: -0.08, turn: 0.06 },
  // Cười đến nhắm tịt mắt.
  laugh: { ...CALM, leftLid: 0.7, rightLid: 0.7, squint: 1, leftBrow: 0.6, rightBrow: 0.6, frown: 0.15, mouthWidth: 1, mouthOpen: 0.95, smile: 1, tongue: 0.8, blush: 1, nod: -0.2, tilt: 0.08 },
  terror: { ...CALM, leftLid: 0, rightLid: 0, squint: 0, lookX: 0.2, pupil: 0.45, leftBrow: 1, rightBrow: 1, frown: -0.9, mouthWidth: 0.7, mouthOpen: 1, smile: -0.5, tongue: 0.3, sweat: 1, nod: -0.05 },
  // Mắt lờ đờ quay vòng, miệng méo xệch.
  dazed: { ...CALM, leftLid: 0.15, rightLid: 0.48, squint: 0.06, pupil: 0.7, swirl: 1, leftBrow: 0.7, rightBrow: -0.15, frown: -0.6, mouthWidth: 0.6, mouthOpen: 0.28, smile: -0.35, skew: -0.8, tongue: 1, tilt: 0.2, nod: 0.06 },
  waiting: { ...CALM, leftLid: 0.5, rightLid: 0.5, lookX: 0.75, lookY: -0.4, leftBrow: 0.1, rightBrow: 0.1, frown: 0.15, mouthWidth: 0.4, mouthOpen: 0.03, smile: -0.2, skew: 0.5, tilt: 0.06, turn: 0.1 },
  puzzled: { ...CALM, leftLid: 0, rightLid: 0.35, lookX: 0.2, lookY: 0.35, leftBrow: 1, rightBrow: -0.4, frown: 0.05, mouthWidth: 0.45, mouthOpen: 0.12, smile: -0.45, skew: -0.7, tilt: 0.24 },
  // Nhăn nhó, quay mặt tránh mùi.
  disgust: { ...CALM, leftLid: 0.62, rightLid: 0.55, squint: 0.47, lookX: 0.9, lookY: -0.3, pupil: 0.8, leftBrow: -0.45, rightBrow: -0.4, frown: 0.9, mouthWidth: 0.7, mouthOpen: 0.22, smile: -0.9, skew: 0.35, tongue: 1, teeth: 0.3, turn: -0.22, nod: -0.1, tilt: -0.1 },
  dazzled: { ...CALM, leftLid: 0.45, rightLid: 0.45, squint: 0.38, leftBrow: 0.3, rightBrow: 0.3, frown: 0.3, mouthWidth: 0.95, mouthOpen: 0.5, smile: 0.95, shade: 1, nod: -0.05, turn: 0.08 },
  // Nháy mắt.
  proud: { ...CALM, leftLid: 0.05, rightLid: 1, squint: 0.32, pupil: 1.2, leftBrow: 0.7, rightBrow: -0.1, frown: -0.05, mouthWidth: 0.95, mouthOpen: 0.42, smile: 1, blush: 0.8, tilt: -0.14 },
  comfort: { ...CALM, leftLid: 0.2, rightLid: 0.2, squint: 0.16, pupil: 1.25, leftBrow: 0.5, rightBrow: 0.5, frown: -0.7, mouthWidth: 0.6, mouthOpen: 0.1, smile: 0.6, blush: 0.3, tilt: 0.16 },
};

export const GESTURES: Record<Mood, Gesture> = {
  sly: 'raise', focus: 'rest', curious: 'chin', amazed: 'cheer', laugh: 'cheer', terror: 'cheer',
  dazed: 'temple', waiting: 'chin', puzzled: 'temple', disgust: 'nose', dazzled: 'shield',
  proud: 'fist', comfort: 'raise',
};

/** Đưa khuôn mặt hiện tại tiến dần tới nét mặt mới. */
export function approachFace(current: Face, target: Face, amount: number): void {
  for (const key of Object.keys(current) as (keyof Face)[]) {
    current[key] += (target[key] - current[key]) * amount;
  }
}
