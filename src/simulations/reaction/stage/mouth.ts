import * as THREE from 'three';
import type { Face } from './expression';
import { clamp01 } from './stageMath';

const COLUMNS = 24;
const ROWS = 8;

/** Mặt trước của hàm: miệng được vẽ ôm sát theo khối cầu này. */
const JAW = { y: -0.26, z: 0.08, rx: 0.285, ry: 0.25, rz: 0.285 };

type Edge = (u: number) => number;

/** Một mảnh cong nằm giữa hai đường biên trên và dưới. */
class Patch {
  readonly mesh: THREE.Mesh<THREE.BufferGeometry, THREE.MeshStandardMaterial>;
  private readonly position: THREE.BufferAttribute;
  private readonly normal: THREE.BufferAttribute;

  constructor(color: string, private readonly lift: number, roughness = 0.6) {
    const geometry = new THREE.BufferGeometry();
    const count = (COLUMNS + 1) * (ROWS + 1);
    this.position = new THREE.BufferAttribute(new Float32Array(count * 3), 3);
    this.normal = new THREE.BufferAttribute(new Float32Array(count * 3), 3);
    const index: number[] = [];
    for (let i = 0; i < COLUMNS; i += 1) {
      for (let j = 0; j < ROWS; j += 1) {
        const a = i * (ROWS + 1) + j;
        const b = a + ROWS + 1;
        index.push(a, a + 1, b, b, a + 1, b + 1);
      }
    }
    geometry.setAttribute('position', this.position);
    geometry.setAttribute('normal', this.normal);
    geometry.setIndex(index);
    this.mesh = new THREE.Mesh(
      geometry,
      new THREE.MeshStandardMaterial({ color, roughness, side: THREE.DoubleSide }),
    );
    this.mesh.frustumCulled = false;
  }

  shape(width: number, top: Edge, bottom: Edge, drop: number): void {
    for (let i = 0; i <= COLUMNS; i += 1) {
      const u = (i / COLUMNS) * 2 - 1;
      const x = u * width;
      const from = top(u);
      const to = Math.min(from, bottom(u));
      for (let j = 0; j <= ROWS; j += 1) {
        const y = from + ((to - from) * j) / ROWS;
        const nx = x / JAW.rx;
        const ny = (y - JAW.y + drop) / (JAW.ry + drop);
        const nz = Math.sqrt(Math.max(0.06, 1 - nx * nx - ny * ny));
        const k = i * (ROWS + 1) + j;
        this.position.setXYZ(k, x, y, JAW.z + JAW.rz * nz + this.lift);
        this.normal.setXYZ(k, nx, ny * 0.6, nz);
      }
    }
    this.position.needsUpdate = true;
    this.normal.needsUpdate = true;
  }
}

/** Miệng thay đổi được hình dạng: môi, khoang miệng, lưỡi và hai hàm răng. */
export class Mouth {
  readonly group = new THREE.Group();
  private readonly lip = new Patch('#B4604F', 0.012);
  private readonly cavity = new Patch('#3D0D13', 0.017);
  private readonly tongue = new Patch('#D9606B', 0.021, 0.35);
  private readonly lower = new Patch('#F4F1E8', 0.024, 0.3);
  private readonly upper = new Patch('#FFFFFF', 0.026, 0.3);

  constructor() {
    for (const patch of [this.lip, this.cavity, this.tongue, this.lower, this.upper]) {
      this.group.add(patch.mesh);
    }
  }

  /** `voice` là độ lớn giọng nói 0 → 1. Trả về độ hạ của hàm dưới. */
  update(face: Face, voice: number, clock: number): number {
    // Khi nói, miệng mở theo tiếng và lúc tròn lúc bẹt.
    const open = clamp01(Math.max(face.mouthOpen * (1 - voice * 0.35), 0) + voice * 0.62);
    const width = (0.06 + face.mouthWidth * 0.115) * (1 - voice * 0.16 * (1 + Math.sin(clock * 11)));
    const drop = open * 0.09;
    const height = 0.008 + open * 0.2;
    const centre: Edge = (u) =>
      -0.285 + face.smile * 0.075 * (u * u - 0.45) + face.skew * u * 0.028;
    // Cười thì môi trên phẳng, môi dưới cong sâu; ngạc nhiên thì tròn đều.
    const upperShare = 0.42 - Math.max(0, face.smile) * 0.27;
    const arch: Edge = (u) => Math.sqrt(Math.max(0, 1 - u * u));
    const top: Edge = (u) => centre(u) + height * upperShare * arch(u);
    const bottom: Edge = (u) => centre(u) - height * (1 - upperShare) * arch(u);

    this.lip.shape(width + 0.012, (u) => top(u) + 0.012, (u) => bottom(u) - 0.014, drop);
    this.cavity.shape(width, top, bottom, drop);
    const teeth = 0.042 * face.teeth;
    this.upper.shape(width * 0.88, top, (u) => Math.max(bottom(u), top(u) - teeth * arch(u * 0.92)), drop);
    // Cười rộng thì hàm dưới khuất sau môi.
    const lowerTeeth = 0.026 * face.teeth * open * Math.max(0, 1 - Math.max(0, face.smile) * 1.6);
    this.lower.shape(
      width * 0.7,
      (u) => Math.min(top(u), bottom(u) + lowerTeeth * arch(u)),
      bottom,
      drop,
    );
    // Lưỡi nằm ở nửa dưới của miệng, lệch theo phía miệng méo.
    const shift = face.skew * 0.3;
    this.tongue.shape(
      width * 0.8,
      (u) => bottom(u) + (top(u) - bottom(u)) * 0.62 * face.tongue * Math.max(0, 1 - ((u - shift) / 0.75) ** 2),
      bottom,
      drop,
    );
    return drop;
  }
}
