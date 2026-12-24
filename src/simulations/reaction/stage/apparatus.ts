import * as THREE from 'three';
import { glassMaterial } from './lab';
import { lathe, shadowed, stretchBetween } from './stageMath';

const metal = (color: string, roughness = 0.35) =>
  new THREE.MeshStandardMaterial({ color, metalness: 0.8, roughness });

/** Miệng đèn khí: gốc của ngọn lửa. */
export const BURNER_TOP = 1.02;
export const CRUCIBLE_TOP = 1.0;

export function buildBurner(): THREE.Group {
  const group = new THREE.Group();
  const base = new THREE.Mesh(
    lathe([[0, 0], [0.42, 0], [0.42, 0.06], [0.16, 0.14], [0.1, 0.2], [0, 0.2]]),
    metal('#4B555E', 0.5),
  );
  const tube = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.085, 0.82, 32), metal('#C8A25A'));
  tube.position.y = 0.6;
  const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.125, 0.125, 0.16, 32), metal('#8C6B34'));
  collar.position.y = 0.33;
  const inlet = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.5, 16), metal('#C8A25A'));
  inlet.rotation.z = Math.PI / 2;
  inlet.position.set(0.3, 0.17, 0);
  const curve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.5, 0.17, 0), new THREE.Vector3(0.85, 0.08, 0.15),
    new THREE.Vector3(1.2, 0.05, -0.2), new THREE.Vector3(1.7, 0.05, -0.75),
  ]);
  const hose = new THREE.Mesh(
    new THREE.TubeGeometry(curve, 40, 0.045, 12),
    new THREE.MeshStandardMaterial({ color: '#B5482A', roughness: 0.7 }),
  );
  group.add(base, tube, collar, inlet, hose);
  return shadowed(group);
}

export class Crucible {
  readonly group = new THREE.Group();
  readonly molten = new THREE.MeshStandardMaterial({
    color: '#7A2E1E', emissive: '#FF7A1A', emissiveIntensity: 0, roughness: 0.6,
  });

  constructor() {
    const pot = new THREE.Mesh(
      lathe([[0, 0], [0.2, 0], [0.36, 0.42], [0.38, 0.44], [0.33, 0.44], [0.17, 0.06], [0, 0.06]]),
      new THREE.MeshStandardMaterial({ color: '#D9D2C6', roughness: 0.8, side: THREE.DoubleSide }),
    );
    pot.position.y = 0.56;
    const fill = new THREE.Mesh(new THREE.CylinderGeometry(0.31, 0.27, 0.08, 40), this.molten);
    fill.position.y = 0.92;
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.33, 0.03, 12, 40), metal('#3C444B'));
    ring.rotation.x = Math.PI / 2;
    ring.position.y = 0.8;
    this.group.add(pot, fill, ring);
    for (let i = 0; i < 3; i += 1) {
      const angle = (i / 3) * Math.PI * 2 + 0.5;
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 1, 12), metal('#3C444B'));
      stretchBetween(
        leg,
        new THREE.Vector3(Math.cos(angle) * 0.5, 0, Math.sin(angle) * 0.5),
        new THREE.Vector3(Math.cos(angle) * 0.33, 0.8, Math.sin(angle) * 0.33),
      );
      this.group.add(leg);
    }
    shadowed(this.group);
  }
}

/** Bình khí đặt trên bàn, nối ống dẫn thủy tinh sục xuống đáy cốc. */
export class GasTank {
  readonly group = new THREE.Group();
  private readonly shell = new THREE.MeshPhysicalMaterial({ roughness: 0.3, clearcoat: 0.7 });
  readonly valve: THREE.Mesh;

  constructor(tankX: number, beakerX: number) {
    const tank = new THREE.Mesh(
      lathe([[0, 0], [0.2, 0], [0.23, 0.04], [0.23, 0.62], [0.16, 0.76], [0.06, 0.82], [0.06, 0.9], [0, 0.9]]),
      this.shell,
    );
    tank.position.set(tankX, 0, 0.3);
    this.valve = new THREE.Mesh(new THREE.TorusGeometry(0.085, 0.024, 10, 24), metal('#C83737', 0.5));
    this.valve.position.set(tankX, 0.97, 0.3);
    this.valve.rotation.x = Math.PI / 2;
    const rubber = new THREE.Mesh(
      new THREE.TubeGeometry(
        new THREE.CatmullRomCurve3([
          new THREE.Vector3(tankX + 0.06, 0.86, 0.3), new THREE.Vector3(tankX + 0.2, 1.25, 0.32),
          new THREE.Vector3(tankX + 0.28, 1.75, 0.2), new THREE.Vector3(beakerX - 0.2, 2.0, 0.05),
        ]),
        48, 0.032, 12,
      ),
      new THREE.MeshStandardMaterial({ color: '#5A3B2B', roughness: 0.75 }),
    );
    const pipe = new THREE.Mesh(
      new THREE.TubeGeometry(
        new THREE.CatmullRomCurve3([
          new THREE.Vector3(beakerX - 0.24, 2.0, 0.05), new THREE.Vector3(beakerX - 0.08, 2.02, 0.03),
          new THREE.Vector3(beakerX, 1.88, 0), new THREE.Vector3(beakerX, 1.4, 0),
          new THREE.Vector3(beakerX, 0.42, 0),
        ]),
        60, 0.034, 14,
      ),
      glassMaterial(),
    );
    pipe.renderOrder = 3;
    this.group.add(shadowed(tank), shadowed(this.valve), shadowed(rubber), pipe);
  }

  update(color: string, open: number): void {
    this.shell.color.set(color);
    this.valve.rotation.z = open * Math.PI * 1.5;
  }
}

/** Que đốt: tay cầm, dây kim loại và mẩu chất ở đầu. Gốc tọa độ là chỗ tay nắm. */
export class BurningRod {
  readonly group = new THREE.Group();
  readonly sample = new THREE.MeshStandardMaterial({
    roughness: 0.7, emissive: '#FFFFFF', emissiveIntensity: 0,
  });
  /** Vị trí mẩu chất so với bàn tay. */
  static readonly TIP = new THREE.Vector3(0.66, -0.24, 0.05);

  constructor() {
    const handle = new THREE.Mesh(
      new THREE.CylinderGeometry(0.036, 0.036, 1, 16),
      new THREE.MeshStandardMaterial({ color: '#3A2A20', roughness: 0.6 }),
    );
    stretchBetween(handle, new THREE.Vector3(-0.12, 0.045, 0), new THREE.Vector3(0.2, -0.07, 0.015));
    const wire = new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.011, 1, 10), metal('#D5DBE0', 0.25));
    stretchBetween(wire, new THREE.Vector3(0.2, -0.07, 0.015), BurningRod.TIP);
    const bead = new THREE.Mesh(new THREE.IcosahedronGeometry(0.055, 1), this.sample);
    bead.position.copy(BurningRod.TIP);
    this.group.add(handle, wire, bead);
    shadowed(this.group);
  }
}
