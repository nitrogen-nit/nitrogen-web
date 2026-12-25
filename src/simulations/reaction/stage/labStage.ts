import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { chemicalsOf, type Experiment } from '../reactionData';
import {
  ADD_END,
  ADD_START,
  BLAST_AT,
  DURATION_MS,
  sampleBeaker,
  type BeakerFrame,
} from '../reactionEngine';
import type { Additive, Solution } from '../chemicals';
import type { AddKind } from '../amount/amounts';
import type { Mood } from '../professor';
import { BURNER_TOP, BurningRod, buildBurner, Crucible, CRUCIBLE_TOP, GasTank } from './apparatus';
import { approachFace, FACES, GESTURES, type Gesture } from './expression';
import { Blackboard, buildRoom, glassMaterial } from './lab';
import { Scientist } from './scientist';
import {
  clamp01,
  lathe,
  placeInstance,
  pulse,
  scatter,
  shadowed,
  smoothRange,
  stretchBetween,
} from './stageMath';

export interface StageState {
  experiment: Experiment;
  progress: number;
  mood: Mood;
  /** Độ lớn giọng nói lúc này, 0 → 1. */
  voiceLevel: () => number;
  /** Có khi học sinh tự chọn lượng: cảnh đi theo lượng đã rót, không theo `progress`. */
  amount?: AmountPose;
}

export interface AmountPose {
  kind: AddKind;
  isPouring: boolean;
  /** Phần đã dùng của lượng tối đa, 0 → 1. */
  share: number;
  /** Số viên đã thả và số viên đã tan. */
  pieces: number;
  reacted: number;
  /** Lượng kết tủa so với lúc nhiều nhất; null nếu thí nghiệm không có kết tủa. */
  solid: number | null;
  solidColor?: string;
  /** Kết tủa đang bị khuấy lên mạnh cỡ nào, 0 → 1. */
  stir: number;
  fizz: number;
  liquidColor: string;
  temperature: number;
  boardLines: string[];
  /** Có khi học sinh tự pha chế: hóa chất và mực nước không theo thí nghiệm nào. */
  bench?: {
    solution: Solution;
    additive: Additive;
    /** Mực nước so với lúc đầy nhất, 0 → 1. */
    fill: number;
    /** Mọi viên chất rắn đã thả và phần còn lại của từng viên. */
    pieces: { color: string; left: number }[];
  };
}

export interface ScreenPoint {
  x: number;
  y: number;
}

/** Vị trí trên màn hình (px) của món đang cầm và đường kéo nó tới cốc. */
export interface GrabAnchors {
  item: ScreenPoint;
  from: ScreenPoint;
  to: ScreenPoint;
}

/** Mọi thứ các hiệu ứng cần biết về khung hình hiện tại. */
interface Frame {
  experiment: Experiment;
  solution: Solution;
  additive: Additive;
  beaker: BeakerFrame;
  p: number;
  clock: number;
  /** Thời gian thí nghiệm, tính bằng giây. */
  seconds: number;
  /** Số giây sau cú nổ; âm nếu chưa nổ hoặc không nổ. */
  sinceBlast: number;
  /** Mức sôi nổi: mạnh nhất ở giữa phản ứng, bằng 0 ở hai đầu. */
  activity: number;
  surface: number;
  hand: THREE.Vector3;
  amount?: AmountPose;
  /** 0 → 1: tay đã đưa tới chỗ cho hóa chất vào. */
  reach: number;
  /** 0 → 1: bình đã nghiêng, hoặc van khí đã mở. */
  tilt: number;
  isFlowing: boolean;
  /** 0 → 1: máy quay áp sát cốc. */
  near: number;
}

const BEAKER_X = 0.55;
const FLOOR = 0.29;
const RADIUS = 0.53;
const RIM = 1.72;
const LOOK_AT = new THREE.Vector3(-0.05, 1.44, -0.3);
/** Màn hình rộng: đẩy cảnh sang trái, nhường bên phải cho bảng điều khiển. */
const WIDE_ASPECT = 1.5;
const WIDE_SHIFT = 0.13;
const HOME_ZOOM = 1.08;
const HOME_CAMERA = new THREE.Vector3(0.8, 2.35, 6.4);

const HAND_REST = new THREE.Vector3(-0.45, 1.05, 0.1);
const HAND_POUR = new THREE.Vector3(0.02, 2.0, 0);
const HAND_DROP = new THREE.Vector3(0.42, 2.12, -0.08);
const HAND_VALVE = new THREE.Vector3(-0.42, 1.06, 0.26);
const HAND_FLAME = new THREE.Vector3(-0.11, 1.62, 0.0);
/** Kéo sợi nylon lên khỏi cốc. */
const HAND_PULL = new THREE.Vector3(0.12, 2.3, 0);
const HAND_FRIGHT = new THREE.Vector3(-0.42, 2.8, -0.55);
const FREE_REST = new THREE.Vector3(-1.9, 0.42, -0.35);
const TANK_X = -0.42;
const FREE_CHEER = new THREE.Vector3(-2.2, 2.75, -0.7);
/** Chỗ đặt bàn tay rảnh cho từng cử chỉ. */
const FREE_HAND: Record<Gesture, THREE.Vector3> = {
  rest: FREE_REST,
  raise: new THREE.Vector3(-2.05, 1.75, -0.35),
  cheer: FREE_CHEER,
  chin: new THREE.Vector3(-1.27, 2.14, -0.46),
  nose: new THREE.Vector3(-1.2, 2.5, -0.42),
  temple: new THREE.Vector3(-1.72, 2.85, -0.78),
  shield: new THREE.Vector3(-1.62, 2.98, -0.52),
  fist: new THREE.Vector3(-1.95, 2.2, -0.35),
};
const FREE_FRIGHT = new THREE.Vector3(-2.15, 2.6, -0.7);

const PUFFS = 70;
const FLAMES = 44;
const BUBBLES = 170;
const DROPS = 170;
const GRAINS = 90;
const SPARKS = 220;
const FLAKES = 110;
const FOAM = 300;
const PLATING = 130;
const PIECES = 12;
/** Độ dày thật của lớp chất lỏng nổi khi `size` bằng 1. */
const LAYER_HEIGHT = 0.34;
const PIECE_FALL_SECONDS = 0.45;
/** Mực nước cao nhất khi tự pha chế. */
const BENCH_DEPTH = 1.2;
/** Lúc tự chọn lượng, máy quay lại gần vừa đủ để vẫn thấy bình đang rót. */
const AMOUNT_CLOSE_UP = 0.4;

function needsRoom(effect: Experiment['effect']): boolean {
  return effect === 'rope' || effect === 'explosion' || effect === 'boil' || effect === 'foam' || effect === 'thermite' || effect === 'carbon';
}

/** 0 → 1: máy quay áp sát cốc; xong thì lùi lại một phần để thấy cả bảng. */
function closeUp(effect: Experiment['effect'], p: number): number {
  return needsRoom(effect) ? 0 : smoothRange(p, 0.2, 0.34) * (1 - smoothRange(p, 0.92, 1) * 0.65);
}

/** Phương trình dài thì xuống dòng ở mũi tên để chữ trên bảng đủ to. */
function splitEquation(text: string): string[] {
  const [left, arrow, right] = text.split(/ (→|⇌) /);
  return right && text.length > 30 ? [left, `${arrow} ${right}`] : [text];
}

/** Chỗ bàn tay cần tới để cho hóa chất vào. */
function handTarget(form: Additive['form']): THREE.Vector3 {
  switch (form) {
    case 'solution':
    case 'powder':
      return HAND_POUR;
    case 'gas':
      return HAND_VALVE;
    case 'wire':
      return HAND_FLAME;
    default:
      return HAND_DROP;
  }
}

function softDot(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const context = canvas.getContext('2d');
  if (context) {
    const gradient = context.createRadialGradient(64, 64, 0, 64, 64, 64);
    gradient.addColorStop(0, 'rgba(255,255,255,1)');
    gradient.addColorStop(0.45, 'rgba(255,255,255,0.45)');
    gradient.addColorStop(1, 'rgba(255,255,255,0)');
    context.fillStyle = gradient;
    context.fillRect(0, 0, 128, 128);
  }
  return new THREE.CanvasTexture(canvas);
}

function sprites(
  count: number,
  map: THREE.Texture,
  blending: THREE.Blending,
  parent: THREE.Object3D,
): THREE.Sprite[] {
  return Array.from({ length: count }, (_, i) => {
    const sprite = new THREE.Sprite(
      new THREE.SpriteMaterial({ map, blending, transparent: true, depthWrite: false, opacity: 0 }),
    );
    sprite.material.rotation = scatter(i, 9) * 6.28;
    sprite.renderOrder = 5;
    parent.add(sprite);
    return sprite;
  });
}

/**
 * Cảnh 3D. Mọi hiệu ứng là hàm của `progress`, nên tua lui vẫn đúng;
 * `clock` chỉ dùng cho cử động nhỏ của nhân vật.
 */
export class LabStage {
  private readonly renderer: THREE.WebGLRenderer;
  private pixelRatio = 1;
  private isCompiled = false;
  private readonly scene = new THREE.Scene();
  private readonly camera = new THREE.PerspectiveCamera(34, 1.4, 0.1, 60);
  private readonly controls: OrbitControls;
  /** Mọi vật nằm trong nhóm này để rung cảnh mà không đụng tới camera. */
  private readonly world = new THREE.Group();
  private readonly scientist = new Scientist(-1.25, -1.1);
  private readonly face = { ...FACES.sly };
  private readonly freeHand = FREE_HAND.raise.clone();
  private voice = 0;
  private lastClock = 0;
  private elapsed = 0;
  private tilt = 0;
  /** Thời điểm thả từng viên, theo `clock`. */
  private readonly pieceColor = new THREE.Color();
  private readonly dropTimes: number[] = [];
  private readonly board = new Blackboard();

  private readonly liquid: THREE.Mesh<THREE.CylinderGeometry, THREE.MeshPhysicalMaterial>;
  private readonly layer: THREE.Mesh<THREE.CylinderGeometry, THREE.MeshPhysicalMaterial>;
  /** Đũa thủy tinh cuốn sợi nylon. */
  private readonly reel = new THREE.Group();
  private readonly spool: THREE.Mesh<THREE.CylinderGeometry, THREE.MeshStandardMaterial>;
  private readonly thread: THREE.Mesh<THREE.CylinderGeometry, THREE.MeshStandardMaterial>;
  private readonly hotRing: THREE.MeshStandardMaterial;
  private readonly blastLight = new THREE.PointLight('#FFC35A', 0, 14);
  private readonly stream: THREE.Mesh<THREE.CylinderGeometry, THREE.MeshPhysicalMaterial>;
  private readonly vessel = new THREE.Group();
  private readonly vesselFill: THREE.Mesh<THREE.LatheGeometry, THREE.MeshPhysicalMaterial>;
  private readonly scoop = new THREE.Group();
  private readonly scoopSugar: THREE.Mesh;
  private readonly strip: THREE.Mesh<THREE.BoxGeometry, THREE.MeshStandardMaterial>;
  private readonly nugget: THREE.Mesh<THREE.IcosahedronGeometry, THREE.MeshStandardMaterial>;
  private readonly heap: THREE.Mesh<THREE.LatheGeometry, THREE.MeshStandardMaterial>;
  private readonly thermometer = new THREE.Group();
  private readonly mercury: THREE.Mesh;
  /** Bếp, cốc và vạch chia: ẩn khi dùng đèn khí hoặc chén nung. */
  private readonly beakerSet: THREE.Object3D[] = [];
  private readonly burner = buildBurner();
  private readonly crucible = new Crucible();
  private readonly tank = new GasTank(TANK_X, BEAKER_X);
  private readonly rod = new BurningRod();
  private readonly mirror: THREE.Mesh<THREE.CylinderGeometry, THREE.MeshStandardMaterial>;
  private readonly powder = new THREE.MeshStandardMaterial({ color: '#FFFFFF', roughness: 0.75 });
  private readonly lights: { light: THREE.Light; base: number }[] = [];
  private readonly focus = new THREE.Vector3();
  private readonly hand = HAND_REST.clone();
  private width = 1;
  private height = 1;
  private foamKey = '';

  private readonly bubbles: THREE.InstancedMesh;
  private readonly drops: THREE.InstancedMesh;
  private readonly grains: THREE.InstancedMesh;
  private readonly flakes: THREE.InstancedMesh;
  private readonly foam: THREE.InstancedMesh;
  private readonly sparks: THREE.InstancedMesh;
  private readonly plating: THREE.InstancedMesh;
  private readonly pieces: THREE.InstancedMesh<THREE.IcosahedronGeometry, THREE.MeshStandardMaterial>;
  private readonly puffs: THREE.Sprite[];
  private readonly flames: THREE.Sprite[];

  constructor(canvas: HTMLCanvasElement) {
    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
    this.pixelRatio = Math.min(window.devicePixelRatio, 2);
    this.renderer.setPixelRatio(this.pixelRatio);
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.05;
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFShadowMap;

    this.scene.background = new THREE.Color('#22303A');
    this.scene.add(this.world);
    const generator = new THREE.PMREMGenerator(this.renderer);
    this.scene.environment = generator.fromScene(new RoomEnvironment(), 0.04).texture;
    this.scene.environmentIntensity = 0.36;
    generator.dispose();

    this.camera.position.copy(HOME_CAMERA);
    this.camera.zoom = HOME_ZOOM;
    this.controls = new OrbitControls(this.camera, canvas);
    this.controls.target.copy(LOOK_AT);
    this.controls.enableZoom = false;
    this.controls.enablePan = false;
    this.controls.enableDamping = true;
    this.controls.minAzimuthAngle = -0.75;
    this.controls.maxAzimuthAngle = 0.95;
    this.controls.minPolarAngle = 0.95;
    this.controls.maxPolarAngle = 1.55;
    this.controls.saveState();
    // Vuốt dọc trên điện thoại vẫn cuộn trang.
    canvas.style.touchAction = 'pan-y';

    this.buildLights();
    this.world.add(buildRoom(), this.scientist.group);
    this.board.group.position.set(1.8, 2.5, -3.1);
    this.world.add(this.board.group);

    // Bếp điện và cốc.
    const plate = new THREE.Mesh(
      new THREE.CylinderGeometry(0.78, 0.86, 0.17, 56),
      new THREE.MeshStandardMaterial({ color: '#C3CBD1', metalness: 0.7, roughness: 0.35 }),
    );
    plate.position.set(BEAKER_X, 0.085, 0);
    this.hotRing = new THREE.MeshStandardMaterial({
      color: '#2B2F33',
      emissive: '#FF4A0A',
      emissiveIntensity: 0,
      roughness: 0.6,
    });
    const ring = new THREE.Mesh(new THREE.CylinderGeometry(0.68, 0.68, 0.05, 56), this.hotRing);
    ring.position.set(BEAKER_X, 0.19, 0);
    this.blastLight.position.set(BEAKER_X, 2.0, 0.4);
    this.world.add(shadowed(plate), shadowed(ring), this.blastLight);
    this.beakerSet.push(plate, ring);

    this.liquid = new THREE.Mesh(
      new THREE.CylinderGeometry(RADIUS, RADIUS, 1, 56),
      new THREE.MeshPhysicalMaterial({
        transparent: true,
        opacity: 0.72,
        roughness: 0.06,
        clearcoat: 1,
        depthWrite: false,
      }),
    );
    this.liquid.renderOrder = 2;
    this.layer = new THREE.Mesh(
      new THREE.CylinderGeometry(RADIUS, RADIUS, 1, 56),
      new THREE.MeshPhysicalMaterial({ transparent: true, roughness: 0.08, clearcoat: 1, depthWrite: false }),
    );
    this.layer.renderOrder = 3;
    const nylon = new THREE.MeshStandardMaterial({ color: '#FBFAF4', roughness: 0.55, flatShading: true });
    this.spool = new THREE.Mesh(new THREE.CylinderGeometry(1, 1, 0.3, 9), nylon);
    this.spool.rotation.z = Math.PI / 2;
    const rod = new THREE.Mesh(new THREE.CapsuleGeometry(0.028, 0.85, 6, 14), glassMaterial());
    rod.rotation.z = Math.PI / 2;
    this.reel.add(shadowed(this.spool), rod);
    this.thread = shadowed(new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.034, 1, 10), nylon));
    this.world.add(this.layer, this.reel, this.thread);
    const beaker = new THREE.Mesh(
      lathe([
        [0, 0], [0.54, 0], [0.58, 0.04], [0.58, 1.44], [0.65, 1.5], [0.63, 1.52],
        [0.55, 1.46], [0.545, 0.06], [0, 0.06],
      ], 72),
      glassMaterial(),
    );
    beaker.position.set(BEAKER_X, 0.22, 0);
    beaker.renderOrder = 4;
    this.world.add(this.liquid, beaker);
    this.beakerSet.push(this.liquid, beaker);
    const markMaterial = new THREE.MeshBasicMaterial({ color: '#FFFFFF' });
    for (let i = 1; i <= 5; i += 1) {
      const mark = new THREE.Mesh(
        new THREE.CylinderGeometry(0.586, 0.586, 0.012, 24, 1, true, -0.62, i % 2 ? 0.2 : 0.34),
        markMaterial,
      );
      mark.position.set(BEAKER_X, 0.3 + i * 0.21, 0);
      mark.renderOrder = 6;
      this.world.add(mark);
      this.beakerSet.push(mark);
    }

    // Bình tam giác bác học cầm trên tay. Gốc tọa độ là chỗ tay nắm.
    const flaskShell = new THREE.Mesh(
      lathe([
        [0, -0.38], [0.27, -0.37], [0.29, -0.33], [0.11, 0.08], [0.1, 0.36], [0.13, 0.38],
      ]),
      glassMaterial(),
    );
    flaskShell.renderOrder = 4;
    this.vesselFill = new THREE.Mesh(
      lathe([[0, -0.36], [0.265, -0.35], [0.27, -0.32], [0.17, -0.1], [0, -0.1]]),
      new THREE.MeshPhysicalMaterial({ transparent: true, opacity: 0.8, roughness: 0.08, clearcoat: 1 }),
    );
    this.vessel.add(this.vesselFill, flaskShell);
    this.stream = new THREE.Mesh(
      new THREE.CylinderGeometry(0.026, 0.04, 1, 14),
      new THREE.MeshPhysicalMaterial({ transparent: true, opacity: 0.8, roughness: 0.05, clearcoat: 1 }),
    );

    const steel = new THREE.MeshStandardMaterial({
      color: '#D5DBE0',
      metalness: 0.9,
      roughness: 0.25,
      side: THREE.DoubleSide,
    });
    const bowl = new THREE.Mesh(new THREE.SphereGeometry(0.22, 32, 18, 0, 6.29, Math.PI / 2, Math.PI / 2), steel);
    bowl.position.set(0.32, 0.02, 0);
    const handle = new THREE.Mesh(new THREE.CapsuleGeometry(0.025, 0.4, 6, 12), steel);
    handle.rotation.z = Math.PI / 2;
    handle.position.x = -0.05;
    this.scoopSugar = new THREE.Mesh(new THREE.SphereGeometry(0.2, 28, 16, 0, 6.29, 0, Math.PI / 2), this.powder);
    this.scoopSugar.position.copy(bowl.position);
    this.scoop.add(shadowed(bowl), shadowed(handle), shadowed(this.scoopSugar));

    this.strip = shadowed(
      new THREE.Mesh(
        new THREE.BoxGeometry(0.24, 1.15, 0.05),
        new THREE.MeshStandardMaterial({ metalness: 0.85, roughness: 0.34 }),
      ),
    );
    this.nugget = shadowed(
      new THREE.Mesh(
        new THREE.IcosahedronGeometry(0.12, 1),
        new THREE.MeshStandardMaterial({ metalness: 0.75, roughness: 0.4, emissive: '#FF8A1F', emissiveIntensity: 0 }),
      ),
    );
    this.heap = new THREE.Mesh(
      lathe([[0.525, 0], [0.525, 0.35], [0.42, 0.62], [0.22, 0.9], [0, 1]]),
      new THREE.MeshStandardMaterial({ roughness: 0.95 }),
    );
    this.heap.position.set(BEAKER_X, FLOOR, 0);
    this.world.add(this.vessel, this.stream, this.scoop, this.strip, this.nugget, this.heap);

    const tube = new THREE.Mesh(new THREE.CapsuleGeometry(0.036, 1.45, 8, 16), glassMaterial());
    tube.position.y = 0.76;
    tube.renderOrder = 4;
    const red = new THREE.MeshStandardMaterial({ color: '#D32F2F', emissive: '#7A0F0F', roughness: 0.4 });
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.056, 20, 16), red);
    this.mercury = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 1, 12), red);
    this.thermometer.add(tube, bulb, this.mercury);
    this.thermometer.position.set(BEAKER_X + 0.3, 0.38, 0.12);
    this.thermometer.rotation.z = -0.12;
    this.world.add(this.thermometer);

    this.burner.position.x = BEAKER_X;
    this.crucible.group.position.x = BEAKER_X;
    this.mirror = new THREE.Mesh(
      new THREE.CylinderGeometry(0.542, 0.542, 1, 64, 1, true),
      new THREE.MeshStandardMaterial({
        color: '#FFFFFF', metalness: 0.92, roughness: 0.13, envMapIntensity: 4.2,
        emissive: '#8E979F', emissiveIntensity: 0.35,
        transparent: true, opacity: 0, side: THREE.DoubleSide,
      }),
    );
    this.mirror.renderOrder = 3;
    this.world.add(this.burner, this.crucible.group, this.tank.group, this.rod.group, this.mirror);

    const instanced = (geometry: THREE.BufferGeometry, material: THREE.Material, count: number) => {
      const mesh = new THREE.InstancedMesh(geometry, material, count);
      mesh.frustumCulled = false;
      this.world.add(mesh);
      return mesh;
    };
    const droplet = new THREE.SphereGeometry(1, 14, 10);
    this.bubbles = instanced(
      droplet,
      new THREE.MeshPhysicalMaterial({
        color: '#FFFFFF', transparent: true, opacity: 0.45, roughness: 0.02, clearcoat: 1, depthWrite: false,
      }),
      BUBBLES,
    );
    this.bubbles.renderOrder = 3;
    this.drops = instanced(
      droplet,
      new THREE.MeshPhysicalMaterial({ color: '#F6E7B0', roughness: 0.05, clearcoat: 1 }),
      DROPS,
    );
    this.grains = instanced(new THREE.BoxGeometry(1, 1, 1), this.powder, GRAINS);
    this.flakes = instanced(
      new THREE.IcosahedronGeometry(1, 0),
      new THREE.MeshStandardMaterial({ roughness: 0.9 }),
      FLAKES,
    );
    // Dùng chung cho cột than và bọt voi; màu từng khối đặt trong paintFoam.
    this.foam = shadowed(
      instanced(
        new THREE.IcosahedronGeometry(1, 2),
        new THREE.MeshStandardMaterial({ color: '#FFFFFF', roughness: 0.62 }),
        FOAM,
      ),
    );
    this.foam.setColorAt(0, new THREE.Color('#FFFFFF'));
    this.sparks = instanced(
      new THREE.SphereGeometry(1, 6, 5),
      new THREE.MeshBasicMaterial({ color: '#FFD98A', toneMapped: false }),
      SPARKS,
    );
    this.plating = instanced(
      new THREE.IcosahedronGeometry(1, 1),
      new THREE.MeshStandardMaterial({ color: '#96401D', roughness: 0.7, metalness: 0.35 }),
      PLATING,
    );
    this.pieces = new THREE.InstancedMesh(
      new THREE.IcosahedronGeometry(1, 1),
      new THREE.MeshStandardMaterial({ roughness: 0.45 }),
      PIECES,
    );
    this.pieces.frustumCulled = false;
    this.world.add(shadowed(this.pieces));

    const dot = softDot();
    this.puffs = sprites(PUFFS, dot, THREE.NormalBlending, this.world);
    this.flames = sprites(FLAMES, dot, THREE.AdditiveBlending, this.world);

    this.renderer.debug.checkShaderErrors = import.meta.env.DEV;
  }

  private buildLights(): void {
    const sky = new THREE.HemisphereLight('#CFE6F5', '#3A2E25', 0.5);
    this.world.add(sky);
    const key = new THREE.SpotLight('#FFF1DC', 120, 20, 0.62, 0.6);
    key.position.set(-3.6, 6.4, 5);
    key.target.position.set(0, 1, -0.4);
    key.castShadow = true;
    key.shadow.mapSize.set(1024, 1024);
    key.shadow.bias = -0.0004;
    key.shadow.normalBias = 0.03;
    key.shadow.radius = 5;
    const rim = new THREE.SpotLight('#6FD3FF', 70, 16, 0.8, 0.8);
    rim.position.set(4.6, 4.4, -2.2);
    rim.target.position.set(-0.6, 1.6, -0.8);
    const board = new THREE.SpotLight('#FFF6E0', 26, 9, 0.6, 0.9);
    board.position.set(2, 5, 0.6);
    board.target.position.set(2, 2.4, -3.1);
    this.world.add(key, key.target, rim, rim.target, board, board.target);
    for (const light of [sky, key, rim, board]) {
      this.lights.push({ light, base: light.intensity });
    }
  }

  resize(width: number, height: number): void {
    if (width === 0 || height === 0) {
      return;
    }
    const aspect = width / height;
    this.width = width;
    this.height = height;
    this.renderer.setSize(width, height, false);
    this.camera.aspect = aspect;
    // Khung hẹp: mở rộng góc nhìn để không cắt mất nhân vật.
    const base = Math.tan(THREE.MathUtils.degToRad(17));
    this.camera.fov = THREE.MathUtils.radToDeg(2 * Math.atan(base * Math.max(1, 1.3 / aspect)));
    if (aspect > WIDE_ASPECT) {
      this.camera.setViewOffset(width, height, width * WIDE_SHIFT, 0, width, height);
    } else {
      this.camera.clearViewOffset();
    }
    this.camera.updateProjectionMatrix();
  }

  /** Giảm độ phân giải một nấc cho máy yếu. Trả về false khi đã ở mức thấp nhất. */
  lowerQuality(): boolean {
    if (this.pixelRatio <= 0.75) {
      return false;
    }
    this.pixelRatio = Math.max(0.75, this.pixelRatio - 0.25);
    this.renderer.setPixelRatio(this.pixelRatio);
    return true;
  }

  private toScreen(point: THREE.Vector3): ScreenPoint {
    const { x, y } = point.clone().project(this.camera);
    return { x: ((x + 1) / 2) * this.width, y: ((1 - y) / 2) * this.height };
  }

  grabAnchors(form: Additive['form']): GrabAnchors {
    const drop = form === 'strip' ? -0.4 : 0;
    const offset = new THREE.Vector3(form === 'wire' ? 0.3 : 0.08, drop, 0.15);
    const at = (point: THREE.Vector3) => this.toScreen(point.clone().add(offset));
    return { item: at(this.hand), from: at(HAND_REST), to: at(handTarget(form)) };
  }

  resetView(): void {
    this.controls.reset();
    this.focus.set(0, 0, 0);
  }

  /** Hệ số để một giá trị đuổi theo đích; bằng 1 khi người dùng tắt chuyển động. */
  private blend(rate: number): number {
    return this.elapsed > 0 ? 1 - Math.exp(-rate * this.elapsed) : 1;
  }

  render({ experiment, progress, mood, voiceLevel, amount }: StageState, clock: number): void {
    if (!this.isCompiled) {
      // Biên dịch sẵn mọi shader để không khựng hình khi hiệu ứng vừa hiện ra.
      this.renderer.compile(this.scene, this.camera);
      this.isCompiled = true;
    }
    this.elapsed = clock - this.lastClock;
    this.lastClock = clock;
    const { solution, additive } = amount?.bench ?? chemicalsOf(experiment);
    const { effect } = experiment;
    const p = amount ? 0 : progress;
    const beaker = amount
      ? { added: amount.share, extent: 0, liquidColor: amount.liquidColor, temperature: amount.temperature, turbidity: 0, layer: null }
      : sampleBeaker(experiment, p);
    const seconds = amount ? clock : (p * DURATION_MS) / 1000;
    const blastAt = BLAST_AT[effect];
    const sinceBlast = blastAt === undefined ? -1 : ((p - blastAt) * DURATION_MS) / 1000;

    const violent = effect === 'boil' ? pulse(p, 0.32, 0.36, 0.6, 0.92) : 0;
    const rise = additive.form === 'solution' ? (effect === 'boil' ? 0.18 : 0.42) : 0.05;
    const level = amount?.bench
      ? Math.max(0.001, amount.bench.fill * BENCH_DEPTH)
      : 0.56 + rise * beaker.added + violent * Math.sin(seconds * 23) * 0.025;

    this.tilt += ((amount?.isPouring ? 1 : 0) - this.tilt) * this.blend(13);
    const { form } = additive;
    // Que đốt phải giữ trong lửa suốt thí nghiệm, van khí mở lâu hơn một lần rót.
    // Kéo sợi nylon thì tay không về chỗ cũ.
    const holdUntil = effect === 'rope' ? 2 : form === 'wire' ? 0.86 : form === 'gas' ? 0.3 : ADD_END + 0.01;
    const motion = amount
      ? { reach: 1, tilt: this.tilt, isFlowing: this.tilt > 0.6, near: AMOUNT_CLOSE_UP }
      : {
          reach: pulse(p, 0, ADD_START - 0.01, holdUntil, holdUntil + 0.07),
          tilt: form === 'gas'
            ? smoothRange(p, ADD_START, ADD_END)
            : pulse(p, ADD_START - 0.03, ADD_START + 0.01, ADD_END, ADD_END + 0.05),
          isFlowing: p > ADD_START && p < ADD_END,
          near: closeUp(effect, p),
        };

    const frame: Frame = {
      experiment, solution, additive, beaker, p, clock, seconds, sinceBlast, amount,
      activity: amount ? amount.stir : 4 * beaker.extent * (1 - beaker.extent),
      surface: FLOOR + level,
      hand: new THREE.Vector3(),
      ...motion,
    };
    this.updateScientist(frame, blastAt, mood, voiceLevel());
    this.updateVessels(frame, level);
    this.updateSolids(frame);
    this.updatePieces(frame);
    this.updateRope(frame);
    this.updateBubbles(frame);
    this.updateDebris(frame);
    this.updateFoam(frame);
    this.updateSmoke(frame);
    this.updateFire(frame);
    this.updateCamera(frame);

    this.board.write(
      amount ? amount.boardLines : p >= 1
        ? splitEquation(experiment.equation ?? experiment.title)
        : [solution.formula, `+ ${additive.formula}`, '→ ?'],
    );
    this.controls.update();
    this.renderer.render(this.scene, this.camera);
  }

  private updateScientist(frame: Frame, blastAt: number | undefined, mood: Mood, voice: number): void {
    const { experiment: { effect }, additive: { form }, p, clock, hand, reach, near: crouch } = frame;
    const fright = blastAt === undefined ? 0 : pulse(p, blastAt, blastAt + 0.018, blastAt + 0.2, blastAt + 0.34);
    const joyFrom = blastAt === undefined ? 0.48 : blastAt + 0.3;
    const joy = effect === 'none' ? 0 : smoothRange(p, joyFrom, joyFrom + 0.1);
    const soot = effect === 'explosion' ? smoothRange(p, 0.5, 0.53) : 0;

    hand.copy(HAND_REST).lerp(handTarget(form), reach).lerp(HAND_FRIGHT, fright);
    if (effect === 'rope') {
      hand.lerp(HAND_PULL, smoothRange(p, 0.22, 0.34));
    }
    this.hand.copy(hand);
    hand.y += Math.sin(clock * 1.7) * 0.012;

    // Nét mặt chuyển dần theo thời gian thật. Đồng hồ đứng yên khi người dùng tắt chuyển động.
    approachFace(this.face, FACES[mood], this.blend(mood === 'terror' ? 24 : 8));
    this.voice += (voice - this.voice) * this.blend(voice > this.voice ? 32 : 16);
    const gesture = GESTURES[mood];
    this.freeHand.lerp(FREE_HAND[gesture], this.blend(6));
    const free = this.freeHand.clone();
    if (gesture === 'raise' || gesture === 'fist' || gesture === 'cheer') {
      // Vung tay theo nhịp nói.
      free.y += this.voice * 0.12 + Math.sin(clock * 2.3) * 0.03;
      free.x -= Math.sin(clock * 3.1) * this.voice * 0.1;
    } else if (gesture === 'temple') {
      free.x += Math.sin(clock * 8) * 0.03;
    }
    free.y += joy * (gesture === 'cheer' ? Math.sin(clock * 9) * 0.07 : 0);
    free.lerp(FREE_FRIGHT, fright);
    this.scientist.update({
      workHand: hand, freeHand: free, fright, joy: gesture === 'cheer' ? joy : 0, soot,
      // Ông cúi xuống nhìn khi máy quay áp sát cốc.
      face: this.face, voice: this.voice, crouch, clock,
    });
  }

  private updateVessels({ experiment, solution, additive, beaker, p, clock, hand, surface, tilt, isFlowing }: Frame, level: number): void {
    const { effect } = experiment;
    const hasBeaker = !solution.apparatus;
    for (const part of this.beakerSet) {
      part.visible = hasBeaker;
    }
    this.burner.visible = solution.apparatus === 'burner';
    this.crucible.group.visible = solution.apparatus === 'crucible';

    const top = (beaker.layer?.size ?? 0) * LAYER_HEIGHT;
    this.liquid.scale.y = level - top;
    this.liquid.position.set(BEAKER_X, FLOOR + (level - top) / 2, 0);
    this.layer.visible = hasBeaker && top > 0.004;
    if (beaker.layer && this.layer.visible) {
      this.layer.scale.y = top;
      this.layer.position.set(BEAKER_X, FLOOR + level - top / 2, 0);
      this.layer.material.color.setStyle(beaker.layer.color);
      this.layer.material.opacity = 0.62 + 0.36 * beaker.layer.solidity;
      this.layer.material.roughness = 0.08 + 0.8 * beaker.layer.solidity;
      this.layer.material.clearcoat = 1 - beaker.layer.solidity;
    }
    const { color } = this.liquid.material;
    color.setStyle(beaker.liquidColor);
    // Dung dịch càng đậm màu hoặc càng tối thì càng ít trong suốt.
    const hsl = color.getHSL({ h: 0, s: 0, l: 0 }, THREE.SRGBColorSpace);
    const depth = Math.max(hsl.s * (1 - Math.abs(2 * hsl.l - 1)) * 0.9, 1 - hsl.l * 1.25);
    this.liquid.material.opacity = 0.2 + 0.72 * Math.max(clamp01(depth), beaker.turbidity);

    this.hotRing.emissiveIntensity = solution.hot ? 1.5 + Math.sin(clock * 3) * 0.12 : 0;

    const isLiquid = additive.form === 'solution';
    this.vessel.visible = isLiquid && !(effect === 'rope' && p > 0.25);
    this.vessel.position.set(hand.x + 0.02, hand.y, hand.z + 0.17);
    this.vessel.rotation.z = -tilt * 1.95;
    this.vesselFill.scale.setScalar(Math.max(0.001, 1 - beaker.added * 0.999));
    this.vesselFill.position.y = -0.36 * beaker.added;
    this.vesselFill.material.color.set(additive.color);
    this.stream.visible = isLiquid && isFlowing;
    if (this.stream.visible) {
      const mouth = this.vessel.localToWorld(new THREE.Vector3(0.05, 0.38, 0));
      this.world.worldToLocal(mouth);
      stretchBetween(this.stream, new THREE.Vector3(mouth.x, surface, mouth.z * 0.9), mouth);
      this.stream.material.color.set(additive.color);
    }

    const isPowder = additive.form === 'powder';
    this.scoop.visible = isPowder;
    this.powder.color.set(additive.color);
    this.scoop.position.set(hand.x + 0.05, hand.y, hand.z + 0.14);
    this.scoop.rotation.set(tilt * 0.2, 0, -tilt * 1.25);
    this.scoopSugar.scale.set(1, Math.max(0.001, 0.75 * (1 - beaker.added)), 1);
    this.scoopSugar.visible = beaker.added < 0.98;

    this.tank.group.visible = additive.form === 'gas';
    this.tank.update(additive.color, tilt);

    this.rod.group.visible = additive.form === 'wire';
    this.rod.group.position.set(hand.x, hand.y, hand.z + 0.13);
    this.rod.sample.color.set(additive.color);
    const isGlowing = effect === 'burn' ? pulse(p, 0.14, 0.22, 0.8, 0.9) : 0;
    this.rod.sample.emissive.set(experiment.flame ?? '#FFFFFF');
    this.rod.sample.emissiveIntensity = isGlowing * 4;

    this.thermometer.visible = effect === 'heat';
    const column = 0.62 + (beaker.temperature - 25) * 0.055;
    this.mercury.scale.y = column;
    this.mercury.position.y = column / 2;

    this.mirror.visible = effect === 'mirror' && beaker.extent > 0.01;
    this.mirror.scale.y = level;
    this.mirror.position.set(BEAKER_X, FLOOR + level / 2, 0);
    this.mirror.material.opacity = beaker.extent * 0.96;
  }

  /** Thanh kim loại, mẩu nổi, cục chìm và lớp kim loại bám lên. */
  private updateSolids({ experiment, additive, beaker: { extent }, p, seconds, surface, hand, amount }: Frame): void {
    const { effect } = experiment;
    const release = 0.11;
    const fall = clamp01((p - release) / (ADD_END - release));
    const landed = fall * fall;

    this.strip.visible = additive.form === 'strip' && !amount;
    if (this.strip.visible) {
      const start = p < release
        ? new THREE.Vector3(hand.x + 0.03, hand.y - 0.5, hand.z + 0.15)
        : new THREE.Vector3(HAND_DROP.x + 0.03, HAND_DROP.y - 0.5, 0.13);
      this.strip.position.copy(start).lerp(new THREE.Vector3(BEAKER_X, FLOOR + 0.57, 0), landed);
      this.strip.rotation.set(0, 0, -0.24 * landed);
      const dissolve = effect === 'gas' ? extent * 0.5 : 0;
      this.strip.scale.set(1 - dissolve, 1, 1 - dissolve);
      this.strip.material.color.set(additive.color);
    }

    const isFloating = additive.form === 'nugget';
    const isLump = additive.form === 'lump';
    this.nugget.visible = !amount && ((isFloating && (effect !== 'explosion' || p < 0.5) && p < 0.84) || isLump);
    if (this.nugget.visible) {
      const heat = isFloating ? smoothRange(p, 0.2, 0.34) : 0;
      // Kim loại phản ứng càng mạnh thì chạy càng nhanh và càng rộng.
      const isCalm = additive.lattice === 'Li' || experiment.solution === 'ethanol';
      const angle = seconds * (isCalm ? 1.3 : 4.2);
      const wander = heat * (isCalm ? 0.16 : 0.3);
      const target = isFloating
        ? new THREE.Vector3(
            BEAKER_X + Math.cos(angle) * wander, surface + 0.05, Math.sin(angle * 1.3) * wander,
          )
        : new THREE.Vector3(BEAKER_X, FLOOR + 0.13, 0.05);
      if (p < release) {
        this.nugget.position.set(hand.x + 0.02, hand.y + 0.02, hand.z + 0.24);
      } else {
        this.nugget.position.set(HAND_DROP.x + 0.02, HAND_DROP.y + 0.02, 0.2).lerp(target, landed);
      }
      const left = effect === 'explosion' ? 1 - heat * 0.2 : 1 - smoothRange(p, 0.3, 0.84) * 0.92;
      this.nugget.scale.setScalar(isLump ? 1.55 * (1 - extent * 0.72) : left);
      this.nugget.rotation.set(isLump ? 0.4 : 0, isLump ? 0.8 : seconds * 3 * heat, 0);
      this.nugget.material.color.set(additive.color);
      this.nugget.material.metalness = isLump ? 0.05 : 0.75;
      this.nugget.material.roughness = isLump ? 0.92 : 0.4;
      this.nugget.material.emissiveIntensity = experiment.flame ? heat * 1.6 : 0;
    }

    this.plating.visible = effect === 'plating';
    if (this.plating.visible) {
      const material = this.plating.material as THREE.MeshStandardMaterial;
      const isSilver = additive.lattice === 'Cu';
      material.color.set(experiment.solidColor ?? '#96401D');
      material.metalness = isSilver ? 0.9 : 0.35;
      material.roughness = isSilver ? 0.25 : 0.7;
      const wet = surface - FLOOR;
      const local = new THREE.Vector3();
      this.strip.updateMatrix();
      for (let i = 0; i < PLATING; i += 1) {
        const side = i % 3;
        // Tinh thể bạc mọc chĩa ra ngoài, copper chỉ bám sát bề mặt.
        const reach = isSilver ? scatter(i, 7) * 0.13 * extent : 0;
        local.set(
          side === 0 ? (scatter(i, 1) - 0.5) * 0.24 : (side === 1 ? -1 : 1) * (0.12 + reach),
          -0.56 + scatter(i, 2) * (wet - 0.03),
          side === 0 ? 0.03 + reach : (scatter(i, 3) - 0.5) * 0.06,
        );
        local.applyMatrix4(this.strip.matrix);
        const grow = clamp01(extent * 1.8 - scatter(i, 4) * 0.8);
        placeInstance(this.plating, i, local.x, local.y, local.z, grow * (0.025 + scatter(i, 5) * 0.035));
      }
      this.plating.instanceMatrix.needsUpdate = true;
    }
  }

  /** Sợi nylon hình thành ở mặt phân cách, kéo tới đâu cuốn vào đũa tới đó. */
  private updateRope({ experiment: { effect }, p, hand, surface }: Frame): void {
    const isPulling = effect === 'rope' && p > 0.25;
    this.reel.visible = isPulling;
    this.thread.visible = isPulling;
    if (!isPulling) {
      return;
    }
    const wound = smoothRange(p, 0.3, 0.98);
    const radius = 0.032 + wound * 0.1;
    this.reel.position.set(BEAKER_X - 0.08, hand.y, hand.z + 0.17);
    this.spool.position.x = 0.08;
    this.spool.scale.set(radius, 1, radius);
    this.reel.rotation.x = wound * 46;
    const from = new THREE.Vector3(BEAKER_X, surface - 0.1, 0);
    stretchBetween(this.thread, from, new THREE.Vector3(BEAKER_X, hand.y, this.reel.position.z + radius * 0.8));
  }

  /** Các viên chất rắn học sinh thả từng cái: viên thả trước tan trước. */
  private updatePieces({ additive, amount, clock, hand }: Frame): void {
    const bench = amount?.bench;
    this.pieces.visible = amount?.kind === 'piece' || bench !== undefined;
    if (!amount || !this.pieces.visible) {
      this.dropTimes.length = 0;
      return;
    }
    this.dropTimes.length = Math.min(this.dropTimes.length, amount.pieces);
    while (this.dropTimes.length < amount.pieces) {
      this.dropTimes.push(clock);
    }
    const isMetal = additive.form !== 'lump';
    // Tự pha chế thì mỗi viên một chất, nên màu nằm ở từng viên.
    this.pieces.material.color.set(bench ? '#FFFFFF' : additive.color);
    this.pieces.material.metalness = bench ? 0.35 : isMetal ? 0.75 : 0.05;
    this.pieces.material.roughness = bench ? 0.5 : isMetal ? 0.4 : 0.92;
    if (bench) {
      for (let i = 0; i < PIECES; i += 1) {
        this.pieces.setColorAt(i, this.pieceColor.set(bench.pieces[i]?.color ?? additive.color));
      }
      if (this.pieces.instanceColor) {
        this.pieces.instanceColor.needsUpdate = true;
      }
    }
    const held = new THREE.Vector3(hand.x + 0.04, hand.y - 0.02, hand.z + 0.22);
    const lastDrop = this.dropTimes[this.dropTimes.length - 1] ?? -1;
    for (let i = 0; i < PIECES; i += 1) {
      if (i > amount.pieces || (i === amount.pieces && (amount.share >= 1 || amount.kind !== 'piece'))) {
        placeInstance(this.pieces, i, 0, 0, 0, 0);
        continue;
      }
      if (i === amount.pieces) {
        // Viên kế tiếp hiện ra trên tay sau khi viên trước đã rơi.
        const ready = clock === 0 ? 1 : smoothRange(clock - lastDrop, 0.3, 0.55);
        placeInstance(this.pieces, i, held.x, held.y, held.z, 0.1 * ready);
        continue;
      }
      const fall = clock === 0 ? 1 : clamp01((clock - this.dropTimes[i]) / PIECE_FALL_SECONDS);
      const angle = i * 2.4;
      const spread = i === 0 ? 0.05 : 0.16 + (i % 3) * 0.08;
      const rest = new THREE.Vector3(
        BEAKER_X + Math.cos(angle) * spread, FLOOR + 0.08 + (i > 5 ? 0.12 : 0), Math.sin(angle) * spread,
      );
      const at = held.clone().lerp(rest, fall * fall);
      const left = bench ? bench.pieces[i].left : clamp01(1 - (amount.reacted - i));
      placeInstance(this.pieces, i, at.x, at.y, at.z, 0.1 * Math.cbrt(left));
    }
    this.pieces.instanceMatrix.needsUpdate = true;
  }

  private updateBubbles({ experiment: { effect }, solution, additive, p, activity, seconds, surface, amount }: Frame): void {
    const wet = surface - FLOOR;
    const isGasFeed = additive.form === 'gas' && (!amount?.bench || amount.isPouring);
    const isPile = amount?.kind === 'piece' || (amount?.bench !== undefined && !isGasFeed);
    const fizz = amount ? amount.fizz : solution.apparatus ? 0
      : isGasFeed ? pulse(p, ADD_START, ADD_END, 0.8, 0.95) * 0.7
        : effect === 'gas' ? activity
          : effect === 'boil' ? pulse(p, 0.3, 0.35, 0.65, 0.95)
            : effect === 'carbon' || effect === 'foam' ? pulse(p, 0.2, 0.28, 0.4, 0.5)
              : effect === 'explosion' ? pulse(p, 0.17, 0.24, 0.5, 0.53)
                : effect === 'float' ? pulse(p, 0.19, 0.26, 0.78, 0.86) * 0.8
                  : 0;
    this.bubbles.visible = fizz > 0.01;
    if (!this.bubbles.visible) {
      return;
    }
    const nearSurface = effect === 'explosion' || effect === 'float';
    const center = !isPile && (nearSurface || additive.form === 'lump') ? this.nugget.position : null;
    for (let i = 0; i < BUBBLES; i += 1) {
      const rise = (seconds * (0.45 + scatter(i, 1) * 0.7) + scatter(i, 2)) % 1;
      const angle = scatter(i, 3) * 6.28;
      const radius = isPile ? Math.sqrt(scatter(i, 4)) * 0.36
        : isGasFeed ? 0.02 + rise * 0.2 * scatter(i, 4)
        : nearSurface ? 0.06 + scatter(i, 4) * 0.12
          : effect === 'gas' ? 0.13 + rise * 0.2 * scatter(i, 4)
            : Math.sqrt(scatter(i, 4)) * 0.47;
      const bottom = isGasFeed || isPile ? 0.12
        : nearSurface ? wet * 0.8
          : wet * scatter(i, 5) * (additive.form === 'lump' ? 0.25 : 0.8);
      const x = (center?.x ?? BEAKER_X) + Math.cos(angle) * radius;
      const z = (center?.z ?? 0) + Math.sin(angle) * radius;
      const inside = Math.hypot(x - BEAKER_X, z) < 0.5;
      const isShown = inside && scatter(i, 6) < fizz * 1.3;
      placeInstance(
        this.bubbles, i, x, FLOOR + bottom + (wet - bottom) * rise, z,
        isShown ? 0.008 + scatter(i, 8) * 0.011 + rise * (effect === 'boil' ? 0.055 : 0.019) : 0,
      );
    }
    this.bubbles.instanceMatrix.needsUpdate = true;
  }

  /** Giọt bắn, bột rơi, kết tủa và tia lửa. */
  private updateDebris(frame: Frame): void {
    const { experiment, additive, beaker: { extent, added }, p, seconds, sinceBlast, activity, surface, amount } = frame;
    const { effect } = experiment;
    const wet = surface - FLOOR;

    this.drops.visible = effect !== 'thermite' && sinceBlast >= 0 && sinceBlast < 4.5;
    if (this.drops.visible) {
      (this.drops.material as THREE.MeshPhysicalMaterial).color.set(effect === 'boil' ? '#F6E7B0' : '#CFE6F2');
      for (let i = 0; i < DROPS; i += 1) {
        const time = sinceBlast - (effect === 'boil' ? scatter(i, 1) * 2.6 : scatter(i, 1) * 0.12);
        const angle = scatter(i, 2) * 6.28;
        const out = 0.35 + scatter(i, 3) * 1.5;
        const y = RIM - 0.25 + (2.1 + scatter(i, 4) * 2.9) * time - 4.4 * time * time;
        const radius = 0.2 * scatter(i, 6) + out * Math.max(0, time);
        placeInstance(
          this.drops, i,
          BEAKER_X + Math.cos(angle) * radius, y, Math.sin(angle) * radius * 0.8,
          time > 0 && y > 0.02 ? 0.014 + scatter(i, 5) * 0.032 : 0,
        );
      }
      this.drops.instanceMatrix.needsUpdate = true;
    }

    this.grains.visible = additive.form === 'powder' && p > ADD_START && p < ADD_END + 0.05;
    if (this.grains.visible) {
      const floor = effect === 'thermite' ? CRUCIBLE_TOP : surface;
      for (let i = 0; i < GRAINS; i += 1) {
        const time = ((p - ADD_START - scatter(i, 1) * (ADD_END - ADD_START)) * DURATION_MS) / 1000;
        const y = 1.82 - 4.4 * time * time;
        placeInstance(
          this.grains, i,
          HAND_POUR.x + 0.26 + scatter(i, 2) * 0.16 + time * 0.3, y, 0.1 + (scatter(i, 3) - 0.5) * 0.16,
          time > 0 && y > floor ? 0.016 + scatter(i, 4) * 0.014 : 0,
        );
      }
      this.grains.instanceMatrix.needsUpdate = true;
    }

    // Kết tủa lơ lửng rồi dồn thành lớp dưới đáy. Đường và bột xúc tác cũng nằm ở đáy.
    const settled = amount ? amount.solid : effect === 'precipitate' ? extent : null;
    const isPrecipitate = settled !== null;
    this.flakes.visible = isPrecipitate && activity > 0.01;
    if (isPrecipitate) {
      const color = amount?.solidColor ?? experiment.solidColor ?? '#FFFFFF';
      (this.flakes.material as THREE.MeshStandardMaterial).color.set(color);
      this.heap.material.color.set(color).multiplyScalar(0.82);
      for (let i = 0; i < FLAKES; i += 1) {
        const drop = (seconds * (0.12 + scatter(i, 1) * 0.16) + scatter(i, 2)) % 1;
        const angle = scatter(i, 3) * 6.28 + Math.sin(seconds + i) * 0.2;
        const radius = Math.sqrt(scatter(i, 4)) * 0.47;
        placeInstance(
          this.flakes, i,
          BEAKER_X + Math.cos(angle) * radius, surface - 0.03 - drop * (wet - 0.05), Math.sin(angle) * radius,
          scatter(i, 5) < activity * 1.4 ? 0.016 + scatter(i, 6) * 0.032 : 0,
        );
      }
      this.flakes.instanceMatrix.needsUpdate = true;
    }
    const isSediment = additive.form === 'powder' && effect !== 'thermite';
    const sediment = isSediment ? added * (effect === 'carbon' ? 0.24 : 0.1) * (effect === 'heat' ? 1 - extent : 1) : 0;
    this.heap.visible = isPrecipitate ? settled > 0.02 : sediment > 0.005;
    this.heap.scale.y = Math.max(0.001, isPrecipitate ? settled * 0.3 : sediment);
    if (isSediment) {
      this.heap.material.color.set(additive.color);
      if (effect === 'carbon') {
        this.heap.material.color.lerp(new THREE.Color('#1B1512'), smoothRange(p, 0.24, 0.38));
      }
    }

    // Tia lửa: sắt cháy bắn quanh que đốt, nhiệt nhôm phun lên từ chén.
    const isThermite = effect === 'thermite';
    const strength = isThermite ? pulse(p, 0.33, 0.37, 0.62, 0.8)
      : experiment.additive === 'feBurn' ? pulse(p, 0.16, 0.24, 0.78, 0.88) : 0;
    this.sparks.visible = strength > 0.01;
    if (this.sparks.visible) {
      const origin = isThermite ? new THREE.Vector3(BEAKER_X, CRUCIBLE_TOP, 0) : this.sampleTip();
      for (let i = 0; i < SPARKS; i += 1) {
        const lifetime = isThermite ? 0.9 + scatter(i, 1) * 0.6 : 0.35 + scatter(i, 1) * 0.45;
        const time = (seconds * 0.9 + scatter(i, 2) * lifetime) % lifetime;
        // Mỗi vòng đời một hướng bay khác để tia lửa không lặp lại.
        const life = i + Math.floor((seconds * 0.9 + scatter(i, 2) * lifetime) / lifetime) * 7.3;
        const angle = scatter(life, 3) * 6.28;
        const out = (isThermite ? 0.25 + scatter(life, 4) * 0.95 : 0.5 + scatter(life, 4) * 1.5) * time;
        const up = isThermite ? 2.2 + scatter(life, 5) * 2.1 : (scatter(life, 5) - 0.35) * 2.6;
        const y = origin.y + up * time - 2.6 * time * time;
        placeInstance(
          this.sparks, i,
          origin.x + Math.cos(angle) * out, y, origin.z + Math.sin(angle) * out,
          scatter(i, 6) < strength && y > 0.01 ? (0.009 + scatter(i, 7) * 0.013) * (1 - time / lifetime) : 0,
        );
      }
      this.sparks.instanceMatrix.needsUpdate = true;
    }
  }

  private sampleTip(): THREE.Vector3 {
    return this.rod.group.position.clone().add(BurningRod.TIP);
  }

  /** Cột than cứng đen, hoặc bọt voi trào qua miệng cốc rồi đổ xuống bàn. */
  private updateFoam({ experiment, p }: Frame): void {
    const { effect } = experiment;
    const isFoam = effect === 'foam';
    this.foam.visible = (effect === 'carbon' && p > 0.3) || (isFoam && p > 0.24);
    if (!this.foam.visible) {
      return;
    }
    if (this.foamKey !== effect) {
      this.foamKey = effect;
      const tint = new THREE.Color(isFoam ? experiment.solidColor : '#17181A');
      const pale = new THREE.Color('#FFF4F7');
      for (let i = 0; i < FOAM; i += 1) {
        // Bọt có vân màu xoắn như kem đánh răng.
        this.foam.setColorAt(i, isFoam && Math.sin(i * 0.42) > 0.1 ? pale : tint);
      }
      if (this.foam.instanceColor) {
        this.foam.instanceColor.needsUpdate = true;
      }
    }
    const growth = isFoam ? smoothRange(p, 0.24, 0.56) : smoothRange(p, 0.3, 0.88);
    const spill = isFoam ? smoothRange(p, 0.4, 0.95) : 0;
    const core = isFoam ? 120 : FOAM;
    const height = isFoam ? 0.5 + growth * 1.75 - spill * 0.35 : 0.4 + growth * 2.0;
    for (let i = 0; i < FOAM; i += 1) {
      const angle = i * 2.39996;
      if (i >= core) {
        // Phần tràn: bò ra ngoài miệng cốc, chảy dọc thành rồi loang trên bàn.
        const along = clamp01(spill * 1.5 - scatter(i, 3) * 0.5) * (0.25 + scatter(i, 5) * 0.75);
        const down = smoothRange(along, 0.18, 0.72);
        const flat = smoothRange(along, 0.68, 1);
        const radius = 0.4 + smoothRange(along, 0, 0.25) * 0.3 + flat * (0.1 + scatter(i, 6) * 0.55);
        placeInstance(
          this.foam, i,
          BEAKER_X + Math.cos(angle) * radius,
          RIM + 0.14 - down * (RIM + 0.06) + scatter(i, 7) * 0.05,
          Math.sin(angle) * radius,
          along > 0.02 ? (0.14 + scatter(i, 2) * 0.1) * smoothRange(along, 0, 0.12) : 0,
        );
        continue;
      }
      const y = FLOOR + 0.1 + Math.pow((i + 0.5) / core, 0.9) * height;
      const above = Math.max(0, y - RIM);
      const wide = y < RIM ? 0.4
        : isFoam ? 0.46 + Math.sin(above * 3.2) * 0.16
          : 0.42 + Math.sin(above * 5 + 0.6) * 0.07 - above * 0.14;
      const radius = wide * Math.sqrt(0.3 + scatter(i, 1) * 0.7);
      const size = ((isFoam ? 0.14 : 0.1) + scatter(i, 2) * 0.1) * smoothRange(p, isFoam ? 0.24 : 0.3, isFoam ? 0.3 : 0.36);
      const reachOut = Math.min(radius, y < RIM ? 0.52 - size : 1);
      placeInstance(
        this.foam, i,
        BEAKER_X + Math.cos(angle) * reachOut + Math.sin(above * 2.1) * (isFoam ? 0.05 : 0.13),
        y,
        Math.sin(angle) * reachOut + above * 0.06,
        size,
      );
    }
    this.foam.instanceMatrix.needsUpdate = true;
  }

  private updateSmoke({ experiment, solution, p, activity, seconds, sinceBlast, surface }: Frame): void {
    const { effect, fumes } = experiment;
    const isDark = effect === 'explosion' || effect === 'thermite';
    const isDense = fumes === '#A8501E' || experiment.id === 'nh3-hcl';
    const steady =
      effect === 'boil' ? pulse(p, 0.32, 0.36, 0.72, 1.05) * 0.55
        : effect === 'carbon' || effect === 'foam' ? pulse(p, 0.3, 0.42, 0.85, 1.1) * 0.3
          : effect === 'burn' && fumes ? pulse(p, 0.2, 0.32, 0.8, 0.95) * 0.4
            : effect === 'float' ? pulse(p, 0.22, 0.3, 0.75, 0.86) * 0.16
              : fumes ? pulse(p, 0.28, 0.42, 0.85, 1.08) * (isDense ? 0.8 : 0.24)
                : solution.hot ? 0.05 + activity * 0.08
                  : 0;
    const grown = smoothRange(p, 0.3, 0.88) * 2;
    const sourceY =
      effect === 'carbon' ? FLOOR + 0.5 + grown
        : effect === 'foam' ? RIM + 0.3
          : effect === 'burn' ? this.sampleTip().y + 0.15
            : isDense ? surface + 0.05
              : surface + 0.25;

    this.puffs.forEach((puff, i) => {
      const { material } = puff;
      // Một phần khói dành cho cú nổ, phần còn lại bốc đều.
      if (sinceBlast >= 0 && i < 44) {
        const life = clamp01(sinceBlast / (3 + scatter(i, 1) * 2.4));
        const spreadOut = 1 - Math.exp(-sinceBlast * (1.6 + scatter(i, 2)));
        const angle = scatter(i, 3) * 6.28;
        const radius = spreadOut * (0.25 + scatter(i, 4) * (isDark ? 1.35 : 0.95));
        puff.position.set(
          BEAKER_X + Math.cos(angle) * radius,
          RIM - 0.2 + spreadOut * (0.3 + scatter(i, 5) * 1.9) + sinceBlast * 0.12,
          Math.sin(angle) * radius * 0.7,
        );
        puff.scale.setScalar(0.35 + spreadOut * (0.8 + scatter(i, 6) * 0.8));
        material.opacity = (1 - life) * (effect === 'thermite' ? 0.3 : isDark ? 0.62 : 0.5);
        const shade = isDark ? 0.16 + scatter(i, 7) * 0.24 : 0.86 + scatter(i, 7) * 0.14;
        material.color.setRGB(shade, shade * 0.98, shade * 0.95);
        if (isDark) {
          // Lõi khói còn cháy đỏ trong tích tắc đầu.
          material.color.lerp(new THREE.Color('#FF9A2E'), Math.exp(-sinceBlast * 4.5));
        }
      } else {
        const rise = (seconds * (0.16 + scatter(i, 1) * 0.12) + scatter(i, 2)) % 1;
        const width = effect === 'burn' ? 0.2 : 0.7;
        puff.position.set(
          BEAKER_X + (scatter(i, 3) - 0.5) * width + Math.sin(seconds * 0.7 + i) * rise * 0.25,
          sourceY + rise * 1.7,
          (scatter(i, 4) - 0.5) * 0.6,
        );
        puff.scale.setScalar(0.4 + rise * 0.95);
        material.color.set(fumes ?? '#EAF0F2');
        material.opacity = steady * Math.sin(rise * Math.PI);
      }
      puff.visible = material.opacity > 0.004;
    });
  }

  /** Lửa, ánh sáng của lửa và độ tối của phòng. */
  private updateFire({ experiment, p, clock, seconds, sinceBlast }: Frame): void {
    const { effect, flame = '#FFA21F' } = experiment;
    const isBurner = effect === 'flame' || effect === 'burn';
    const burning =
      effect === 'explosion' ? pulse(p, 0.27, 0.33, 0.5, 0.505)
        : effect === 'float' && experiment.flame ? pulse(p, 0.22, 0.28, 0.76, 0.84) : 0;
    const fireball = effect === 'explosion' && sinceBlast >= 0 ? Math.exp(-sinceBlast * 4) : 0;
    const eruption = effect === 'thermite' ? pulse(p, 0.3, 0.37, 0.6, 0.78) : 0;
    /** 0 → 1: ngọn lửa đèn khí đã nhuốm màu của mẫu thử. */
    const tint = effect === 'flame' ? pulse(p, 0.1, 0.24, 0.86, 0.93) : 0;
    const ablaze = effect === 'burn' ? pulse(p, 0.14, 0.22, 0.8, 0.9) : 0;

    const base = new THREE.Color(flame);
    const pale = base.clone().lerp(new THREE.Color('#FFFFFF'), 0.45);
    const gasBlue = new THREE.Color('#2F6BFF');
    const tip = isBurner ? this.sampleTip() : null;
    // Cộng sáng làm mọi màu cháy thành trắng; lửa cần đúng màu thì phải trộn thường.
    const keepsColor = effect === 'flame' || effect === 'float' || experiment.id === 's-o2' || experiment.id === 'c2h5oh-o2';

    this.flames.forEach((sprite, i) => {
      const { material } = sprite;
      const rise = (clock * (1.1 + scatter(i, 1)) + scatter(i, 2)) % 1;
      material.color.copy(i % 3 === 0 && !keepsColor ? pale : base);
      material.blending = THREE.AdditiveBlending;
      if (fireball > 0.01) {
        const angle = scatter(i, 1) * 6.28;
        const radius = (1 - fireball) * (0.3 + scatter(i, 2) * 0.9);
        sprite.position.set(
          BEAKER_X + Math.cos(angle) * radius,
          RIM + (1 - fireball) * scatter(i, 3) * 1.5,
          Math.sin(angle) * radius + 0.1,
        );
        sprite.scale.setScalar(0.6 + (1 - fireball) * 1.3);
        material.opacity = i < 26 ? fireball * 0.8 : 0;
      } else if (isBurner && tip) {
        if (ablaze > 0 && i < 12) {
          // Mẩu chất đang cháy ở đầu que.
          sprite.position.copy(tip);
          sprite.position.x += (scatter(i, 3) - 0.5) * 0.16 * (1 - rise);
          sprite.position.y += rise * 0.5;
          sprite.scale.setScalar((i < 3 ? 0.95 : 0.36) * (1 - rise * 0.5));
          material.blending = keepsColor ? THREE.NormalBlending : THREE.AdditiveBlending;
          material.opacity = ablaze * (i < 3 ? 0.5 + Math.sin(clock * 37 + i) * 0.12 : 0.75 * (1 - rise));
        } else {
          // Ngọn lửa thon dần; chỉ phần phía trên mẫu thử đổi màu.
          const outer = i % 3 !== 0;
          const height = outer ? 1.25 : 0.6;
          const width = (outer ? 0.13 : 0.06) * (1 - rise) + 0.01;
          sprite.position.set(
            BEAKER_X + (scatter(i, 3) - 0.5) * width + Math.sin(clock * 7 + i) * 0.02 * rise,
            BURNER_TOP + 0.04 + rise * height,
            (scatter(i, 4) - 0.5) * width,
          );
          sprite.scale.setScalar((outer ? 0.34 : 0.2) * (1 - rise * 0.72) * (1 + tint * 0.75));
          material.color.copy(gasBlue);
          if (outer) {
            const colored = tint * smoothRange(rise, 0.08, 0.3);
            material.color.lerp(base, colored);
            material.blending = colored > 0.05 ? THREE.NormalBlending : THREE.AdditiveBlending;
            material.opacity = (1 - rise * 0.8) * (0.3 + colored * 0.45);
          } else {
            material.opacity = (1 - rise) * 0.34;
          }
        }
      } else if (eruption > 0) {
        const width = 0.2 + rise * 0.3;
        sprite.position.set(
          BEAKER_X + (scatter(i, 3) - 0.5) * width,
          CRUCIBLE_TOP - 0.05 + rise * 1.5 * eruption,
          (scatter(i, 4) - 0.5) * width,
        );
        sprite.scale.setScalar(0.75 * (1 - rise * 0.55));
        material.opacity = eruption * (1 - rise) * 0.26;
      } else {
        sprite.position.set(
          this.nugget.position.x + (scatter(i, 3) - 0.5) * 0.2 * (1 - rise),
          this.nugget.position.y + rise * 0.75,
          this.nugget.position.z + (scatter(i, 4) - 0.5) * 0.2 * (1 - rise),
        );
        sprite.scale.setScalar(0.34 * (1 - rise * 0.7));
        material.blending = keepsColor ? THREE.NormalBlending : THREE.AdditiveBlending;
        material.opacity = i < 26 ? burning * (1 - rise) * 0.7 : 0;
      }
      sprite.visible = material.opacity > 0.004;
    });

    const flash = sinceBlast >= 0 && effect === 'explosion' ? Math.exp(-sinceBlast * 5) : 0;
    const flicker = 1 + Math.sin(clock * 31) * 0.1 + Math.sin(clock * 47) * 0.06;
    this.blastLight.color.set(flame).lerp(new THREE.Color('#FFFFFF'), 0.15);
    this.blastLight.position.set(BEAKER_X, isBurner ? 1.7 : 2.0, 0.55);
    this.blastLight.intensity =
      flash * 130 + (burning * 9 + tint * 16 + ablaze * 30 + eruption * 60) * flicker;

    // Hạ đèn phòng để lửa nổi bật.
    const dim = isBurner ? 0.72 : Math.max(eruption * 0.72, burning * 0.35);
    for (const { light, base: intensity } of this.lights) {
      light.intensity = intensity * (1 - dim);
    }
    this.scene.environmentIntensity = 0.42 * (1 - dim * 0.8);
    this.crucible.molten.emissiveIntensity = effect === 'thermite' ? smoothRange(p, 0.3, 0.37) * (3.4 - smoothRange(p, 0.75, 1) * 1.6) : 0;

    const strength = effect === 'explosion' ? 0.075 : effect === 'boil' ? 0.04 : 0.03;
    const shake = sinceBlast >= 0 ? Math.exp(-sinceBlast * 3.2) * strength : 0;
    this.world.position.set(Math.sin(seconds * 71) * shake, Math.cos(seconds * 83) * shake, 0);
  }

  /** Lia máy vào cốc lúc phản ứng, lùi ra ở cuối. Không đụng tới góc người xem đã xoay. */
  private updateCamera({ experiment: { effect }, p, near }: Frame): void {
    // Phản ứng dữ dội cần chỗ, chỉ tiến lại gần một chút.
    const amount = needsRoom(effect) ? pulse(p, 0.22, 0.36, 0.9, 1) * 0.3 : near;
    const wanted = new THREE.Vector3(0.5, -0.12, 0).multiplyScalar(amount);
    const delta = wanted.clone().sub(this.focus);
    this.camera.position.add(delta);
    this.controls.target.add(delta);
    this.focus.copy(wanted);
    const zoom = HOME_ZOOM + amount * 0.5;
    if (Math.abs(this.camera.zoom - zoom) > 0.0005) {
      this.camera.zoom = zoom;
      this.camera.updateProjectionMatrix();
    }
  }

  dispose(): void {
    this.controls.dispose();
    this.scene.traverse((object) => {
      const { geometry, material } = object as Partial<THREE.Mesh>;
      geometry?.dispose();
      for (const item of [material].flat()) {
        if (item) {
          (item as THREE.MeshBasicMaterial).map?.dispose();
          item.dispose();
        }
      }
    });
    this.scene.environment?.dispose();
    this.renderer.dispose();
  }
}
