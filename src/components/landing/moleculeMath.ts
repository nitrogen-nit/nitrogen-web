export type MoleculeId = 'nh3' | 'h2o' | 'co2' | 'ch4';

export type ElementSymbol = 'N' | 'H' | 'O' | 'C';

export interface Vec3 {
  x: number;
  y: number;
  z: number;
}

export interface ViewAngles {
  /** Rotation in the screen plane (Z axis) in radians */
  rotZ: number;
  /** Pitch toward side view (X axis) in radians */
  rotX: number;
  /** Yaw around vertical axis (Y axis) in radians */
  rotY: number;
}

export interface AtomSpec {
  id: string;
  element: ElementSymbol;
  position: Vec3;
  radius: number;
  openingLabel?: string;
}

export interface BondSpec {
  from: number;
  to: number;
  order: 1 | 2;
}

export interface LonePairSpec {
  dots: [Vec3, Vec3];
}

export interface MoleculeDefinition {
  id: MoleculeId;
  formulaLabel: string;
  ariaName: string;
  heading: string;
  headingBreakAfter?: string;
  headingHighlight: string;
  headingHighlightColor: string;
  openingPrompt: string;
  explanationTitle: string;
  explanationBody: string;
  atoms: AtomSpec[];
  bonds: BondSpec[];
  lonePairs: LonePairSpec[];
  hydrogenPlaneIndices?: [number, number, number];
  angleAnnotation?: {
    text: string;
    atomA: number;
    vertex: number;
    atomB: number;
  };
  introStartView?: ViewAngles;
  defaultView: ViewAngles;
  revealView: ViewAngles;
}

export const LOGICAL_WIDTH = 640;
export const LOGICAL_HEIGHT = 490;

export function degToRad(deg: number): number {
  return (deg * Math.PI) / 180;
}

function normalize(v: Vec3): Vec3 {
  const len = Math.hypot(v.x, v.y, v.z);
  if (len === 0) {
    return { x: 0, y: 0, z: 0 };
  }
  return { x: v.x / len, y: v.y / len, z: v.z / len };
}

// Tọa độ hình học NH3: c = sqrt((cos(106.7°) + 0.5) / 1.5), r = sqrt(1 - c^2)
const NH3_C = Math.sqrt((Math.cos(degToRad(106.7)) + 0.5) / 1.5);
const NH3_R = Math.sqrt(1 - NH3_C * NH3_C);
const NH3_AZIMUTHS = [-55, 65, 185].map(degToRad);

// Tọa độ hình học H2O: (±sin(52.25°), cos(52.25°), 0)
const H2O_HALF_ANGLE = degToRad(52.25);
const H2O_X = Math.sin(H2O_HALF_ANGLE);
const H2O_Y = Math.cos(H2O_HALF_ANGLE);

// Tọa độ hình học CH4: các đỉnh tứ diện đều đã chuẩn hóa
const CH4_VERTICES: Vec3[] = [
  normalize({ x: 1, y: 1, z: 1 }),
  normalize({ x: -1, y: -1, z: 1 }),
  normalize({ x: 1, y: -1, z: -1 }),
  normalize({ x: -1, y: 1, z: -1 }),
];

export const MOLECULES: Record<MoleculeId, MoleculeDefinition> = {
  nh3: {
    id: 'nh3',
    formulaLabel: 'NH₃',
    ariaName: 'Amoniac (NH3)',
    heading: 'Vì sao amoniac không phẳng?',
    headingBreakAfter: 'amoniac',
    headingHighlight: 'amoniac',
    headingHighlightColor: '#157A4B',
    openingPrompt:
      'Ba nguyên tử hydrogen trong amoniac (NH₃) nằm trên một tam giác. Hãy xoay mô hình để xem nguyên tử nitrogen nằm ở đâu.',
    explanationTitle: 'Hình chóp tam giác',
    explanationBody:
      'Một cặp electron tự do đẩy ba liên kết N–H hướng xuống dưới, khiến nguyên tử nitrogen nhô lên khỏi mặt phẳng tam giác của ba nguyên tử hydrogen.',
    atoms: [
      { id: 'n', element: 'N', position: { x: 0, y: 0, z: 0 }, radius: 34, openingLabel: 'N' },
      {
        id: 'h1',
        element: 'H',
        position: {
          x: NH3_R * Math.cos(NH3_AZIMUTHS[0]),
          y: NH3_R * Math.sin(NH3_AZIMUTHS[0]),
          z: -NH3_C,
        },
        radius: 22,
        openingLabel: 'H',
      },
      {
        id: 'h2',
        element: 'H',
        position: {
          x: NH3_R * Math.cos(NH3_AZIMUTHS[1]),
          y: NH3_R * Math.sin(NH3_AZIMUTHS[1]),
          z: -NH3_C,
        },
        radius: 22,
      },
      {
        id: 'h3',
        element: 'H',
        position: {
          x: NH3_R * Math.cos(NH3_AZIMUTHS[2]),
          y: NH3_R * Math.sin(NH3_AZIMUTHS[2]),
          z: -NH3_C,
        },
        radius: 22,
      },
    ],
    bonds: [
      { from: 0, to: 1, order: 1 },
      { from: 0, to: 2, order: 1 },
      { from: 0, to: 3, order: 1 },
    ],
    lonePairs: [
      {
        dots: [
          { x: -0.13, y: 0, z: 0.56 },
          { x: 0.13, y: 0, z: 0.56 },
        ],
      },
    ],
    hydrogenPlaneIndices: [1, 2, 3],
    introStartView: {
      rotZ: degToRad(14),
      rotX: degToRad(10),
      rotY: degToRad(-12),
    },
    defaultView: {
      rotZ: degToRad(25),
      rotX: degToRad(24),
      rotY: degToRad(8),
    },
    revealView: {
      rotZ: degToRad(25),
      rotX: degToRad(73),
      rotY: degToRad(0),
    },
  },
  h2o: {
    id: 'h2o',
    formulaLabel: 'H₂O',
    ariaName: 'Nước (H2O)',
    heading: 'Vì sao phân tử nước bị gấp khúc?',
    headingBreakAfter: 'nước',
    headingHighlight: 'nước',
    headingHighlightColor: '#1F5F99',
    openingPrompt:
      'Phân tử nước có hai nguyên tử hydrogen liên kết với oxygen. Hãy xoay mô hình để quan sát góc liên kết gấp khúc của nước.',
    explanationTitle: 'Gấp khúc ở góc khoảng 104,5°',
    explanationBody:
      'Hai cặp electron tự do trên nguyên tử oxygen đẩy nhau mạnh hơn, ép hai liên kết O–H khép lại gần nhau và tạo góc liên kết khoảng 104,5°.',
    atoms: [
      { id: 'o', element: 'O', position: { x: 0, y: 0, z: 0 }, radius: 34, openingLabel: 'O' },
      {
        id: 'h1',
        element: 'H',
        position: { x: -H2O_X, y: H2O_Y, z: 0 },
        radius: 22,
        openingLabel: 'H',
      },
      {
        id: 'h2',
        element: 'H',
        position: { x: H2O_X, y: H2O_Y, z: 0 },
        radius: 22,
      },
    ],
    bonds: [
      { from: 0, to: 1, order: 1 },
      { from: 0, to: 2, order: 1 },
    ],
    lonePairs: [
      {
        dots: [
          { x: -0.1, y: -0.5, z: 0.36 },
          { x: 0.1, y: -0.5, z: 0.36 },
        ],
      },
      {
        dots: [
          { x: -0.1, y: -0.5, z: -0.36 },
          { x: 0.1, y: -0.5, z: -0.36 },
        ],
      },
    ],
    angleAnnotation: {
      text: '104,5°',
      atomA: 1,
      vertex: 0,
      atomB: 2,
    },
    defaultView: {
      rotZ: 0,
      rotX: degToRad(14),
      rotY: degToRad(-16),
    },
    revealView: {
      rotZ: 0,
      rotX: degToRad(16),
      rotY: degToRad(-24),
    },
  },
  co2: {
    id: 'co2',
    formulaLabel: 'CO₂',
    ariaName: 'Carbon dioxide (CO2)',
    heading: 'Vì sao CO₂ thẳng hàng?',
    headingBreakAfter: 'CO₂',
    headingHighlight: 'CO₂',
    headingHighlightColor: '#B83232',
    openingPrompt:
      'Carbon dioxide có hai nguyên tử oxygen liên kết đôi với carbon. Hãy xoay mô hình để xem các nguyên tử sắp xếp như thế nào.',
    explanationTitle: 'Thẳng hàng ở góc 180°',
    explanationBody:
      'Nguyên tử carbon không có cặp electron tự do và tạo hai liên kết đôi đối diện nhau ở góc 180°, giữ phân tử O=C=O nằm trên một đường thẳng.',
    atoms: [
      { id: 'c', element: 'C', position: { x: 0, y: 0, z: 0 }, radius: 33, openingLabel: 'C' },
      { id: 'o1', element: 'O', position: { x: -1, y: 0, z: 0 }, radius: 30, openingLabel: 'O' },
      { id: 'o2', element: 'O', position: { x: 1, y: 0, z: 0 }, radius: 30 },
    ],
    bonds: [
      { from: 0, to: 1, order: 2 },
      { from: 0, to: 2, order: 2 },
    ],
    lonePairs: [],
    angleAnnotation: {
      text: '180°',
      atomA: 1,
      vertex: 0,
      atomB: 2,
    },
    defaultView: {
      rotZ: degToRad(-8),
      rotX: degToRad(12),
      rotY: degToRad(-18),
    },
    revealView: {
      rotZ: 0,
      rotX: 0,
      rotY: 0,
    },
  },
  ch4: {
    id: 'ch4',
    formulaLabel: 'CH₄',
    ariaName: 'Metan (CH4)',
    heading: 'Vì sao metan không phải hình vuông?',
    headingBreakAfter: 'metan',
    headingHighlight: 'metan',
    headingHighlightColor: '#0F766E',
    openingPrompt:
      'Metan có bốn nguyên tử hydrogen bao quanh carbon. Hãy xoay mô hình để thấy chúng phân bố đều trong không gian ba chiều.',
    explanationTitle: 'Hình tứ diện đều 109,5°',
    explanationBody:
      'Bốn liên kết C–H đẩy nhau xa nhất có thể trong không gian ba chiều thay vì ép trên một mặt phẳng, tạo góc liên kết khoảng 109,5°.',
    atoms: [
      { id: 'c', element: 'C', position: { x: 0, y: 0, z: 0 }, radius: 33, openingLabel: 'C' },
      { id: 'h1', element: 'H', position: CH4_VERTICES[0], radius: 22, openingLabel: 'H' },
      { id: 'h2', element: 'H', position: CH4_VERTICES[1], radius: 22 },
      { id: 'h3', element: 'H', position: CH4_VERTICES[2], radius: 22 },
      { id: 'h4', element: 'H', position: CH4_VERTICES[3], radius: 22 },
    ],
    bonds: [
      { from: 0, to: 1, order: 1 },
      { from: 0, to: 2, order: 1 },
      { from: 0, to: 3, order: 1 },
      { from: 0, to: 4, order: 1 },
    ],
    lonePairs: [],
    angleAnnotation: {
      text: '109,5°',
      atomA: 1,
      vertex: 0,
      atomB: 3,
    },
    defaultView: {
      rotZ: degToRad(-12),
      rotX: degToRad(18),
      rotY: degToRad(-24),
    },
    revealView: {
      rotZ: degToRad(-14),
      rotX: degToRad(20),
      rotY: degToRad(-28),
    },
  },
};

export const MOLECULE_ORDER: MoleculeId[] = ['nh3', 'h2o', 'co2', 'ch4'];

/**
 * Phép quay Z (trong mặt phẳng màn hình) -> X (nghiêng sang mặt bên) -> Y (xoay ngang).
 */
export function transformPoint(point: Vec3, view: ViewAngles): Vec3 {
  const cz = Math.cos(view.rotZ);
  const sz = Math.sin(view.rotZ);
  const x1 = point.x * cz - point.y * sz;
  const y1 = point.x * sz + point.y * cz;
  const z1 = point.z;

  const cx = Math.cos(view.rotX);
  const sx = Math.sin(view.rotX);
  const x2 = x1;
  const y2 = y1 * cx - z1 * sx;
  const z2 = y1 * sx + z1 * cx;

  const cy = Math.cos(view.rotY);
  const sy = Math.sin(view.rotY);
  return {
    x: x2 * cy + z2 * sy,
    y: y2,
    z: -x2 * sy + z2 * cy,
  };
}

export interface ProjectedPoint {
  x: number;
  y: number;
  z: number;
  perspective: number;
}

export function projectPoint(
  point: Vec3,
  view: ViewAngles,
  width = LOGICAL_WIDTH,
  height = LOGICAL_HEIGHT,
  scale = 148,
): ProjectedPoint {
  const transformed = transformPoint(point, view);
  const cameraDistance = 5.4;
  const perspective = cameraDistance / (cameraDistance - transformed.z);

  return {
    x: width / 2 + transformed.x * scale * perspective,
    y: height / 2 + transformed.y * scale * perspective,
    z: transformed.z,
    perspective,
  };
}

export function computeBondAngleDegrees(a: Vec3, vertex: Vec3, b: Vec3): number {
  const va = { x: a.x - vertex.x, y: a.y - vertex.y, z: a.z - vertex.z };
  const vb = { x: b.x - vertex.x, y: b.y - vertex.y, z: b.z - vertex.z };
  const dot = va.x * vb.x + va.y * vb.y + va.z * vb.z;
  const mag = Math.hypot(va.x, va.y, va.z) * Math.hypot(vb.x, vb.y, vb.z);
  if (mag === 0) {
    return 0;
  }
  const clamped = Math.max(-1, Math.min(1, dot / mag));
  return (Math.acos(clamped) * 180) / Math.PI;
}

export function easeOutCubic(t: number): number {
  const clamped = Math.max(0, Math.min(1, t));
  return 1 - Math.pow(1 - clamped, 3);
}

export function easeInOutCubic(t: number): number {
  const clamped = Math.max(0, Math.min(1, t));
  return clamped < 0.5
    ? 4 * clamped * clamped * clamped
    : 1 - Math.pow(-2 * clamped + 2, 3) / 2;
}

export interface ViewTransition {
  from: ViewAngles;
  to: ViewAngles;
  startTimeMs: number;
  durationMs: number;
}

export function sampleViewTransition(
  transition: ViewTransition,
  nowMs: number,
  reducedMotion: boolean,
): { view: ViewAngles; progress: number; done: boolean } {
  if (reducedMotion || transition.durationMs <= 0) {
    return { view: { ...transition.to }, progress: 1, done: true };
  }

  const elapsed = nowMs - transition.startTimeMs;
  if (elapsed >= transition.durationMs) {
    return { view: { ...transition.to }, progress: 1, done: true };
  }

  const progress = easeOutCubic(elapsed / transition.durationMs);
  return {
    view: {
      rotX: transition.from.rotX + (transition.to.rotX - transition.from.rotX) * progress,
      rotY: transition.from.rotY + (transition.to.rotY - transition.from.rotY) * progress,
      rotZ: transition.from.rotZ + (transition.to.rotZ - transition.from.rotZ) * progress,
    },
    progress,
    done: false,
  };
}

/**
 * Tính bước quán tính giảm chấn ngắn sau khi người dùng thả tay kéo mô hình 3D.
 */
export function sampleDragInertia(
  startView: ViewAngles,
  velocityX: number,
  velocityY: number,
  elapsedMs: number,
  durationMs: number,
  reducedMotion: boolean,
): { view: ViewAngles; done: boolean } {
  if (reducedMotion || durationMs <= 0) {
    return { view: { ...startView }, done: true };
  }

  const clamped = Math.max(0, Math.min(1, elapsedMs / durationMs));
  const eased = easeOutCubic(clamped);
  const maxTravelScale = 12;

  return {
    view: {
      rotZ: startView.rotZ,
      rotX: startView.rotX + velocityX * maxTravelScale * eased,
      rotY: startView.rotY + velocityY * maxTravelScale * eased,
    },
    done: clamped >= 1,
  };
}

export interface RectBox {
  left: number;
  top: number;
  width: number;
  height: number;
}

export interface FlipTransform {
  dx: number;
  dy: number;
  scale: number;
}

/**
 * Tính phép biến đổi FLIP (dịch chuyển tâm-đến-tâm + tỷ lệ scale) từ khung nguồn sang khung đích.
 */
export function computeFlipTransform(from: RectBox, to: RectBox): FlipTransform {
  const fromCenterX = from.left + from.width / 2;
  const fromCenterY = from.top + from.height / 2;
  const toCenterX = to.left + to.width / 2;
  const toCenterY = to.top + to.height / 2;
  const scale = from.width > 0 ? to.width / from.width : 1;

  return {
    dx: toCenterX - fromCenterX,
    dy: toCenterY - fromCenterY,
    scale,
  };
}

/**
 * Tính phép FLIP đưa khung mô hình từ vị trí Hero lên chính giữa màn hình mở màn,
 * tự giới hạn tỷ lệ phóng để không bao giờ tràn viền trên màn hình nhỏ.
 */
export function computeCenterStageFlip(
  slotRect: RectBox,
  viewportWidth: number,
  viewportHeight: number,
): FlipTransform {
  const desiredScale = viewportWidth >= 760 ? 1.18 : 1.06;
  const maxScaleW = slotRect.width > 0 ? (viewportWidth - 32) / slotRect.width : 1;
  const maxScaleH =
    slotRect.height > 0 ? (viewportHeight - 170) / slotRect.height : 1;
  const scale = Math.max(0.75, Math.min(desiredScale, maxScaleW, maxScaleH));

  const slotCenterX = slotRect.left + slotRect.width / 2;
  const slotCenterY = slotRect.top + slotRect.height / 2;

  return {
    dx: viewportWidth / 2 - slotCenterX,
    dy: viewportHeight / 2 - 14 - slotCenterY,
    scale,
  };
}

export type IntroTimelinePhase =
  | 'logo-reveal'
  | 'logo-fly'
  | 'molecule-showcase'
  | 'transfer'
  | 'done';

export interface IntroTimelineSample {
  phase: IntroTimelinePhase;
  logoFlightProgress: number;
  moleculeOpacity: number;
  moleculeFlightProgress: number;
  captionOpacity: number;
  curtainOpacity: number;
  heroRevealed: boolean;
  done: boolean;
}

export const INTRO_TIMINGS = {
  logoFlyStartMs: 950,
  logoFlyEndMs: 1780,
  moleculeStartMs: 1900,
  moleculeFadeMs: 620,
  captionStartMs: 2100,
  captionFadeMs: 380,
  transferStartMs: 2950,
  transferDurationMs: 1050,
  curtainDissolveMs: 940,
  totalDurationMs: 4050,
} as const;

/**
 * Hàm thuần tính toàn bộ trạng thái hình ảnh của chuỗi mở màn theo thời gian chạy thật (rAF).
 * Ràng buộc bất biến: chừng nào logoFlightProgress < 1 (logo chưa đậu xong tại Navbar),
 * moleculeOpacity luôn bằng 0 để tuyệt đối không bao giờ đè lên logo Nitrogen.
 */
export function sampleIntroTimeline(elapsedMs: number): IntroTimelineSample {
  const t = Math.max(0, elapsedMs);

  if (t >= INTRO_TIMINGS.totalDurationMs) {
    return {
      phase: 'done',
      logoFlightProgress: 1,
      moleculeOpacity: 1,
      moleculeFlightProgress: 1,
      captionOpacity: 0,
      curtainOpacity: 0,
      heroRevealed: true,
      done: true,
    };
  }

  if (t < INTRO_TIMINGS.logoFlyStartMs) {
    return {
      phase: 'logo-reveal',
      logoFlightProgress: 0,
      moleculeOpacity: 0,
      moleculeFlightProgress: 0,
      captionOpacity: 0,
      curtainOpacity: 1,
      heroRevealed: false,
      done: false,
    };
  }

  if (t < INTRO_TIMINGS.logoFlyEndMs) {
    const raw =
      (t - INTRO_TIMINGS.logoFlyStartMs) /
      (INTRO_TIMINGS.logoFlyEndMs - INTRO_TIMINGS.logoFlyStartMs);
    return {
      phase: 'logo-fly',
      logoFlightProgress: easeInOutCubic(raw),
      moleculeOpacity: 0,
      moleculeFlightProgress: 0,
      captionOpacity: 0,
      curtainOpacity: 1,
      heroRevealed: false,
      done: false,
    };
  }

  if (t < INTRO_TIMINGS.moleculeStartMs) {
    return {
      phase: 'logo-fly',
      logoFlightProgress: 1,
      moleculeOpacity: 0,
      moleculeFlightProgress: 0,
      captionOpacity: 0,
      curtainOpacity: 1,
      heroRevealed: false,
      done: false,
    };
  }

  if (t < INTRO_TIMINGS.transferStartMs) {
    const molOpacity = easeOutCubic(
      (t - INTRO_TIMINGS.moleculeStartMs) / INTRO_TIMINGS.moleculeFadeMs,
    );
    const capOpacity =
      t < INTRO_TIMINGS.captionStartMs
        ? 0
        : easeOutCubic(
            (t - INTRO_TIMINGS.captionStartMs) / INTRO_TIMINGS.captionFadeMs,
          );
    return {
      phase: 'molecule-showcase',
      logoFlightProgress: 1,
      moleculeOpacity: molOpacity,
      moleculeFlightProgress: 0,
      captionOpacity: capOpacity,
      curtainOpacity: 1,
      heroRevealed: false,
      done: false,
    };
  }

  const transferElapsed = t - INTRO_TIMINGS.transferStartMs;
  const moleculeFlightProgress = easeInOutCubic(
    transferElapsed / INTRO_TIMINGS.transferDurationMs,
  );
  const curtainOpacity =
    1 - easeInOutCubic(transferElapsed / INTRO_TIMINGS.curtainDissolveMs);
  const captionOpacity = Math.max(0, 1 - transferElapsed / 260);

  return {
    phase: 'transfer',
    logoFlightProgress: 1,
    moleculeOpacity: 1,
    moleculeFlightProgress,
    captionOpacity,
    curtainOpacity,
    heroRevealed: true,
    done: false,
  };
}
