import * as THREE from 'three';
import type { Face } from './expression';
import { Mouth } from './mouth';
import { lathe, scatter, shadowed, stretchBetween } from './stageMath';

export interface ScientistPose {
  /** Vị trí bàn tay cầm hóa chất và bàn tay còn lại, theo tọa độ cảnh. */
  workHand: THREE.Vector3;
  freeHand: THREE.Vector3;
  /** 0 → 1: giật mình ngả về sau. */
  fright: number;
  /** 0 → 1: cười khoái chí. */
  joy: number;
  /** 0 → 1: mặt ám khói. */
  soot: number;
  face: Face;
  /** Độ lớn giọng nói 0 → 1, để miệng mấp máy theo. */
  voice: number;
  /** 0 → 1: cúi người nhìn sát cốc. */
  crouch: number;
  clock: number;
}

const UPPER_ARM = 0.86;
const FOREARM = 0.84;

const SKIN = new THREE.Color('#E8B08C');
const SKIN_DUSTY = new THREE.Color('#D3A689');
const BLUSH = new THREE.Color('#E8806B');
const LENS_CLEAR = new THREE.Color('#D7F5E8');
const LENS_DARK = new THREE.Color('#0E1A16');
const HAIR = new THREE.Color('#F1F0EA');
const HAIR_SOOT = new THREE.Color('#77716A');

interface Eye {
  pupil: THREE.Group;
  upperLid: THREE.Mesh;
  lowerLid: THREE.Mesh;
  lids: THREE.Group;
}

interface Arm {
  shoulder: THREE.Vector3;
  pole: THREE.Vector3;
  upper: THREE.Mesh;
  fore: THREE.Mesh;
  elbow: THREE.Mesh;
  cuff: THREE.Mesh;
  hand: THREE.Group;
}

export class Scientist {
  readonly group = new THREE.Group();
  private readonly body = new THREE.Group();
  private readonly head = new THREE.Group();
  private readonly hair = new THREE.Group();
  private readonly mouth = new Mouth();
  private readonly jaw: THREE.Mesh;
  private readonly cheeks: THREE.Mesh[] = [];
  private readonly moustache: THREE.Mesh[] = [];
  private readonly eyes: Eye[] = [];
  private readonly sweat: THREE.Mesh;
  private readonly brows: THREE.Mesh[] = [];
  private readonly sootMarks: THREE.Mesh[] = [];
  private readonly skin = new THREE.MeshStandardMaterial({ color: SKIN, roughness: 0.55 });
  private readonly hairMaterial = new THREE.MeshStandardMaterial({ color: HAIR, roughness: 0.9 });
  private readonly coat = new THREE.MeshStandardMaterial({ color: '#EDF1F4', roughness: 0.85 });
  private readonly lidSkin = new THREE.MeshStandardMaterial({ color: '#D99E7A', roughness: 0.6, side: THREE.DoubleSide });
  private readonly blush = new THREE.MeshStandardMaterial({ color: SKIN, roughness: 0.6 });
  private readonly lens = new THREE.MeshPhysicalMaterial({
    color: LENS_CLEAR,
    transparent: true,
    opacity: 0.2,
    roughness: 0.02,
    clearcoat: 1,
    depthWrite: false,
  });
  private readonly glove = new THREE.MeshPhysicalMaterial({
    color: '#E2701F',
    roughness: 0.35,
    clearcoat: 0.6,
  });
  private readonly workArm: Arm;
  private readonly freeArm: Arm;
  private readonly baseX: number;
  private readonly baseZ: number;

  constructor(x: number, z: number) {
    this.baseX = x;
    this.baseZ = z;
    this.body.position.set(x, 0, z);
    this.group.add(this.body);
    this.buildTorso();
    this.jaw = this.buildHead();
    this.sweat = this.buildSweat();
    this.buildSoot();
    this.workArm = this.buildArm(1);
    this.freeArm = this.buildArm(-1);
    shadowed(this.group);
  }

  private buildTorso(): void {
    const torso = new THREE.Mesh(
      lathe([
        [0.72, -0.5], [0.66, 0.2], [0.6, 0.8], [0.6, 1.25], [0.61, 1.6],
        [0.55, 1.83], [0.4, 1.98], [0.2, 2.06], [0.0, 2.08],
      ]),
      this.coat,
    );
    torso.scale.z = 0.66;
    this.body.add(torso);

    const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.18, 0.34, 24), this.skin);
    neck.position.y = 2.12;
    this.body.add(neck);

    // Áo sơ mi, cà vạt và ve áo, ghép thành các lớp mỏng ôm theo ngực.
    const patch = (
      shape: [number, number][],
      color: string,
      depth: number,
      lift: number,
    ) => {
      const outline = new THREE.Shape(shape.map(([px, py]) => new THREE.Vector2(px, py)));
      const geometry = new THREE.ExtrudeGeometry(outline, {
        depth,
        bevelEnabled: true,
        bevelSize: 0.008,
        bevelThickness: 0.008,
        bevelSegments: 2,
      });
      const mesh = new THREE.Mesh(
        geometry,
        new THREE.MeshStandardMaterial({ color, roughness: 0.8 }),
      );
      mesh.position.set(0, 0, lift);
      mesh.rotation.x = -0.08;
      this.body.add(mesh);
    };
    patch([[-0.2, 1.98], [0.2, 1.98], [0, 1.2]], '#9CC3DF', 0.02, 0.53);
    patch([[-0.05, 1.93], [0.05, 1.93], [0.075, 1.45], [0, 1.34], [-0.075, 1.45]], '#7A1F2B', 0.02, 0.56);
    patch([[-0.2, 2.0], [0, 1.2], [-0.07, 1.1], [-0.33, 1.62], [-0.3, 1.94]], '#DDE4E9', 0.03, 0.54);
    patch([[0.2, 2.0], [0, 1.2], [0.07, 1.1], [0.33, 1.62], [0.3, 1.94]], '#DDE4E9', 0.03, 0.54);
    patch([[-0.42, 1.3], [-0.18, 1.3], [-0.18, 1.04], [-0.42, 1.04]], '#E3E9ED', 0.02, 0.47);

    ['#1F5F99', '#C83737'].forEach((color, i) => {
      const pen = new THREE.Mesh(
        new THREE.CapsuleGeometry(0.018, 0.16, 4, 10),
        new THREE.MeshStandardMaterial({ color, roughness: 0.3 }),
      );
      pen.position.set(-0.35 + i * 0.07, 1.33, 0.37);
      this.body.add(pen);
    });
  }

  private buildHead(): THREE.Mesh {
    this.head.position.set(0, 2.62, 0.08);
    this.body.add(this.head);

    const skull = new THREE.Mesh(new THREE.SphereGeometry(0.42, 48, 36), this.skin);
    skull.scale.set(0.92, 1.12, 0.94);
    const jaw = new THREE.Mesh(new THREE.SphereGeometry(0.3, 36, 24), this.skin);
    jaw.position.set(0, -0.26, 0.08);
    jaw.scale.set(0.95, 0.8, 0.95);
    const nose = new THREE.Mesh(new THREE.SphereGeometry(0.095, 24, 18), this.skin);
    nose.position.set(0, -0.06, 0.46);
    nose.scale.set(0.85, 1.15, 1.25);
    this.head.add(skull, jaw, nose);
    for (const side of [-1, 1]) {
      const cheek = new THREE.Mesh(new THREE.SphereGeometry(0.105, 24, 18), this.blush);
      cheek.position.set(side * 0.235, -0.13, 0.27);
      cheek.scale.set(1, 0.85, 0.7);
      this.cheeks.push(cheek);
      this.head.add(cheek);
      const ear = new THREE.Mesh(new THREE.SphereGeometry(0.1, 20, 16), this.skin);
      ear.position.set(side * 0.4, -0.02, 0);
      ear.scale.set(0.45, 1.1, 0.8);
      this.head.add(ear);
    }

    // Kính bảo hộ: hai mắt to nhỏ không đều cho ra vẻ điên.
    const brass = new THREE.MeshStandardMaterial({ color: '#B98A3E', metalness: 0.9, roughness: 0.28 });
    const white = new THREE.MeshStandardMaterial({ color: '#FFFFFF', roughness: 0.25 });
    const glow = new THREE.MeshBasicMaterial({ color: '#FFFFFF' });
    const black = new THREE.MeshStandardMaterial({ color: '#14181C', roughness: 0.15 });
    [-1, 1].forEach((side) => {
      const radius = side < 0 ? 0.165 : 0.145;
      const eye = new THREE.Group();
      eye.position.set(side * 0.172, 0.09, 0.36);
      eye.rotation.y = side * 0.2;
      const ball = new THREE.Mesh(new THREE.SphereGeometry(radius * 0.86, 28, 20), white);
      ball.scale.z = 0.5;
      const pupil = new THREE.Group();
      const size = side < 0 ? 0.046 : 0.056;
      const dot = new THREE.Mesh(new THREE.SphereGeometry(size, 18, 14), black);
      dot.scale.z = 0.15;
      const glint = new THREE.Mesh(new THREE.SphereGeometry(size * 0.3, 10, 8), glow);
      glint.scale.z = 0.2;
      glint.position.set(size * 0.35, size * 0.4, size * 0.12);
      pupil.add(dot, glint);
      pupil.position.z = 0.07;

      // Hai mí là hai nửa vỏ cầu xoay quanh trục ngang của mắt.
      const lids = new THREE.Group();
      lids.scale.z = 0.7;
      const lidGeometry = new THREE.SphereGeometry(radius * 0.95, 32, 14, 0, Math.PI * 2, 0, Math.PI / 2);
      const upperLid = new THREE.Mesh(lidGeometry, this.lidSkin);
      const lowerLid = new THREE.Mesh(lidGeometry, this.lidSkin);
      // Đường mi chạy theo mép mí trên, nhờ nó mà mắt nhắm vẫn có nét.
      const lash = new THREE.Mesh(new THREE.TorusGeometry(radius * 0.955, 0.009, 8, 48), black);
      lash.rotation.x = Math.PI / 2;
      upperLid.add(lash);
      lids.add(upperLid, lowerLid);
      this.eyes.push({ pupil, upperLid, lowerLid, lids });
      const rim = new THREE.Mesh(new THREE.TorusGeometry(radius, 0.032, 16, 40), brass);
      rim.position.z = 0.06;
      const glass = new THREE.Mesh(new THREE.SphereGeometry(radius, 28, 16), this.lens);
      glass.position.z = 0.06;
      glass.scale.z = 0.35;
      eye.add(ball, pupil, lids, rim, glass);
      this.head.add(eye);

      const brow = new THREE.Mesh(new THREE.CapsuleGeometry(0.036, 0.17, 6, 12), this.hairMaterial);
      brow.position.set(side * 0.18, 0.32, 0.4);
      this.brows.push(brow);
      this.head.add(brow);
    });
    const strap = new THREE.Mesh(
      new THREE.TorusGeometry(0.405, 0.03, 10, 48),
      new THREE.MeshStandardMaterial({ color: '#3A2A20', roughness: 0.8 }),
    );
    strap.rotation.x = Math.PI / 2;
    strap.position.y = 0.09;
    strap.scale.set(0.98, 0.96, 1.5);
    this.head.add(strap);

    this.head.add(this.mouth.group);

    for (const side of [-1, 1]) {
      const moustache = new THREE.Mesh(new THREE.ConeGeometry(0.062, 0.32, 14), this.hairMaterial);
      moustache.position.set(side * 0.13, -0.165, 0.43);
      moustache.rotation.z = side * -1.32;
      moustache.scale.z = 0.7;
      this.moustache.push(moustache);
      this.head.add(moustache);
    }

    // Tóc: các lọn nhọn xù ra hai bên và phía sau, trán hói.
    const tuft = new THREE.ConeGeometry(0.085, 1, 9, 4);
    const position = tuft.getAttribute('position');
    for (let i = 0; i < position.count; i += 1) {
      const y = position.getY(i) + 0.5;
      position.setY(i, y);
      position.setX(i, position.getX(i) + Math.sin(y * 2.4) * 0.12);
    }
    tuft.computeVertexNormals();
    const up = new THREE.Vector3(0, 1, 0);
    const strands = new THREE.InstancedMesh(tuft, this.hairMaterial, 150);
    const strand = new THREE.Object3D();
    for (let i = 0; i < 150; i += 1) {
      const angle = scatter(i, 11) * Math.PI * 2;
      const height = -0.35 + scatter(i, 12) * 1.33;
      const ring = Math.sqrt(Math.max(0, 1 - height * height));
      const normal = new THREE.Vector3(Math.sin(angle) * ring, height, Math.cos(angle) * ring);
      if (normal.z > 0.12 && height < 0.86) {
        normal.z *= -1;
      }
      strand.position.set(normal.x * 0.35, normal.y * 0.42, normal.z * 0.36);
      const outward = normal.clone();
      outward.x += (scatter(i, 13) - 0.5) * 0.7 + Math.sign(normal.x) * 0.35;
      outward.y += scatter(i, 14) * 0.55;
      strand.quaternion.setFromUnitVectors(up, outward.normalize());
      strand.rotateY(scatter(i, 15) * 6.28);
      strand.scale.set(1, 0.24 + scatter(i, 16) * 0.3, 1);
      strand.updateMatrix();
      strands.setMatrixAt(i, strand.matrix);
    }
    this.hair.add(strands);
    this.head.add(this.hair);
    return jaw;
  }

  private buildSweat(): THREE.Mesh {
    const drop = new THREE.Mesh(
      lathe([[0, -0.045], [0.03, -0.03], [0.036, -0.005], [0.022, 0.03], [0, 0.075]]),
      new THREE.MeshPhysicalMaterial({ color: '#7CC8F2', roughness: 0.05, clearcoat: 1 }),
    );
    this.head.add(drop);
    return drop;
  }

  private updateFace(face: Face, voice: number, clock: number): void {
    // Chớp mắt vài giây một lần, trừ khi đang trợn mắt sợ hãi.
    const cycle = (clock + 1.3) % 3.7;
    const blink = cycle < 0.16 && face.pupil > 0.55 ? Math.sin((cycle / 0.16) * Math.PI) : 0;
    this.eyes.forEach(({ pupil, upperLid, lowerLid, lids }, i) => {
      const side = i === 0 ? -1 : 1;
      const lid = Math.max(i === 0 ? face.leftLid : face.rightLid, blink);
      // Góc 0 là mép mí nằm ngang giữa mắt.
      upperLid.rotation.x = -1.25 + lid * 1.35;
      lowerLid.rotation.x = Math.PI + 1.25 - Math.max(face.squint * 1.56, lid ** 3 * 1.3);
      lids.rotation.z = side * face.frown * 0.28;
      const spin = clock * 7 * side;
      pupil.position.x = (0.012 + face.lookX * 0.045) * (1 - face.swirl) + Math.cos(spin) * 0.045 * face.swirl;
      pupil.position.y = face.lookY * 0.045 * (1 - face.swirl) + Math.sin(spin) * 0.045 * face.swirl;
      // Đồng tử nằm trên mặt cầu dẹt nên lùi vào khi nhìn lệch.
      pupil.position.z = 0.071 - (pupil.position.x ** 2 + pupil.position.y ** 2) * 2;
      pupil.scale.setScalar(face.pupil);
    });
    this.brows.forEach((brow, i) => {
      const side = i === 0 ? -1 : 1;
      const lift = (i === 0 ? face.leftBrow : face.rightBrow) + voice * 0.18;
      brow.position.set(side * (0.18 - face.frown * 0.012), 0.315 + lift * 0.085, 0.4 - Math.max(0, lift) * 0.035);
      brow.rotation.z = Math.PI / 2 + side * (0.08 + face.frown * 0.5);
    });

    const drop = this.mouth.update(face, voice, clock);
    this.jaw.position.y = -0.26 - drop;
    this.jaw.scale.y = 0.8 + drop * 1.6;
    this.moustache.forEach((half, i) => {
      const side = i === 0 ? -1 : 1;
      half.rotation.z = side * (-1.32 - face.smile * 0.2 - voice * 0.12);
      half.position.y = -0.165 + face.smile * 0.012;
    });
    this.cheeks.forEach((cheek, i) => {
      const side = i === 0 ? -1 : 1;
      const lift = Math.max(0, face.smile);
      cheek.position.set(side * (0.235 + lift * 0.012), -0.15 + lift * 0.045, 0.265 + lift * 0.025);
    });
    this.blush.color.copy(this.skin.color).lerp(BLUSH, face.blush * 0.6);
    this.sweat.visible = face.sweat > 0.05;
    const slide = (clock * 0.9) % 1;
    this.sweat.position.set(-0.27, 0.33 - slide * 0.2, 0.27 + slide * 0.06);
    this.sweat.scale.setScalar(Math.max(0.001, face.sweat * Math.sin(slide * Math.PI)));
    this.lens.color.lerpColors(LENS_CLEAR, LENS_DARK, face.shade);
    this.lens.opacity = 0.2 + face.shade * 0.68;
  }

  /** Vệt muội than loang lổ trên mặt và áo, chỉ hiện sau vụ nổ. */
  private buildSoot(): void {
    const canvas = document.createElement('canvas');
    canvas.width = 128;
    canvas.height = 128;
    const context = canvas.getContext('2d');
    if (context) {
      for (let i = 0; i < 46; i += 1) {
        const angle = scatter(i, 31) * 6.28;
        const distance = scatter(i, 32) * 38;
        const x = 64 + Math.cos(angle) * distance;
        const y = 64 + Math.sin(angle) * distance;
        const radius = 6 + scatter(i, 33) * 17;
        const gradient = context.createRadialGradient(x, y, 0, x, y, radius);
        gradient.addColorStop(0, 'rgba(38, 36, 36, 0.36)');
        gradient.addColorStop(1, 'rgba(38, 36, 36, 0)');
        context.fillStyle = gradient;
        context.fillRect(0, 0, 128, 128);
      }
    }
    const material = new THREE.MeshBasicMaterial({
      map: new THREE.CanvasTexture(canvas),
      transparent: true,
      depthWrite: false,
      polygonOffset: true,
      polygonOffsetFactor: -4,
    });
    const add = (parent: THREE.Object3D, size: number, at: [number, number, number], yaw: number, pitch = 0) => {
      const mark = new THREE.Mesh(new THREE.PlaneGeometry(size, size), material);
      mark.position.set(...at);
      mark.rotation.set(pitch, yaw, this.sootMarks.length * 1.3);
      this.sootMarks.push(mark);
      parent.add(mark);
    };
    add(this.head, 0.3, [-0.25, -0.12, 0.39], -0.5);
    add(this.head, 0.26, [0.26, -0.13, 0.385], 0.55);
    add(this.head, 0.3, [0.07, 0.36, 0.33], 0.1, -0.75);
    add(this.head, 0.17, [0.02, -0.05, 0.585], 0);
    add(this.head, 0.24, [0.1, -0.42, 0.35], 0.2, 0.4);
    add(this.body, 0.55, [0.36, 1.4, 0.44], 0.5);
    add(this.body, 0.6, [0.12, 0.95, 0.47], 0.15);
    add(this.body, 0.42, [-0.25, 0.7, 0.45], -0.3);
  }

  private buildArm(side: 1 | -1): Arm {
    const upper = new THREE.Mesh(new THREE.CylinderGeometry(0.145, 0.19, 1, 24), this.coat);
    const fore = new THREE.Mesh(new THREE.CylinderGeometry(0.135, 0.145, 1, 24), this.coat);
    const elbow = new THREE.Mesh(new THREE.SphereGeometry(0.147, 24, 18), this.coat);
    const shoulderCap = new THREE.Mesh(new THREE.SphereGeometry(0.195, 24, 18), this.coat);
    shoulderCap.position.set(side * 0.52, 1.74, 0);
    this.body.add(shoulderCap);
    const cuff = new THREE.Mesh(new THREE.CylinderGeometry(0.115, 0.125, 1, 24), this.glove);

    const hand = new THREE.Group();
    const palm = new THREE.Mesh(new THREE.SphereGeometry(0.125, 24, 18), this.glove);
    palm.scale.set(0.85, 1.05, 0.7);
    hand.add(palm);
    for (let i = 0; i < 4; i += 1) {
      const finger = new THREE.Mesh(new THREE.CapsuleGeometry(0.034, 0.14, 6, 12), this.glove);
      finger.position.set(side * 0.055, 0.085 - i * 0.062, 0.11);
      finger.rotation.set(1.25, 0, side * -0.55);
      hand.add(finger);
    }
    const thumb = new THREE.Mesh(new THREE.CapsuleGeometry(0.038, 0.11, 6, 12), this.glove);
    thumb.position.set(side * -0.095, 0.05, 0.09);
    thumb.rotation.set(1.1, 0, side * 0.5);
    hand.add(thumb);

    this.group.add(upper, fore, elbow, cuff, hand);
    return {
      shoulder: new THREE.Vector3(side * 0.52, 1.74, 0),
      pole: new THREE.Vector3(side * 0.75, -1, 0.1).normalize(),
      upper,
      fore,
      elbow,
      cuff,
      hand,
    };
  }

  /** Tay hai khớp: từ vai và bàn tay suy ra vị trí khuỷu bằng định lí cosin. */
  private solveArm(arm: Arm, target: THREE.Vector3): void {
    const shoulder = this.body.localToWorld(arm.shoulder.clone());
    this.group.worldToLocal(shoulder);
    const reach = target.clone().sub(shoulder);
    const distance = Math.min(reach.length(), UPPER_ARM + FOREARM - 0.01);
    reach.normalize();
    const hand = shoulder.clone().addScaledVector(reach, distance);
    const along = (UPPER_ARM ** 2 - FOREARM ** 2 + distance ** 2) / (2 * distance);
    const height = Math.sqrt(Math.max(0, UPPER_ARM ** 2 - along ** 2));
    const bend = arm.pole.clone().addScaledVector(reach, -arm.pole.dot(reach)).normalize();
    const elbow = shoulder.clone().addScaledVector(reach, along).addScaledVector(bend, height);
    const wrist = hand.clone().lerp(elbow, 0.12 / FOREARM);
    const cuffEnd = hand.clone().lerp(elbow, 0.34 / FOREARM);

    stretchBetween(arm.upper, elbow, shoulder);
    stretchBetween(arm.fore, cuffEnd, elbow);
    stretchBetween(arm.cuff, wrist, cuffEnd);
    arm.elbow.position.copy(elbow);
    arm.hand.position.copy(hand);
  }

  update(pose: ScientistPose): void {
    const { fright, joy, soot, face, voice, crouch, clock } = pose;
    const breathe = Math.sin(clock * 1.7);
    const laugh = joy * Math.abs(Math.sin(clock * 9)) * 0.035;

    this.body.position.set(
      this.baseX - fright * 0.16 + crouch * 0.1,
      breathe * 0.008 + laugh - fright * 0.05 - crouch * 0.42,
      this.baseZ - fright * 0.32,
    );
    this.body.rotation.x = 0.07 - fright * 0.3;
    this.body.rotation.y = 0.16;

    this.head.rotation.set(
      0.1 - fright * 0.18 + face.nod + laugh + voice * 0.07,
      0.26 + face.turn + Math.sin(clock * 0.7) * 0.04 + voice * Math.sin(clock * 2.6) * 0.08,
      Math.sin(clock * 1.1) * 0.03 + face.tilt + face.swirl * Math.sin(clock * 3) * 0.09,
    );
    this.hair.scale.setScalar(1 + fright * 0.16 + soot * 0.07);
    this.hair.rotation.x = -fright * 0.2;

    this.skin.color.lerpColors(SKIN, SKIN_DUSTY, soot);
    this.updateFace(face, voice, clock);
    this.sootMarks.forEach((mark, i) => {
      mark.visible = soot > 0;
      mark.scale.setScalar(0.001 + soot * (0.75 + scatter(i, 22) * 0.6));
    });
    this.hairMaterial.color.lerpColors(HAIR, HAIR_SOOT, soot);

    this.group.updateWorldMatrix(true, true);
    this.solveArm(this.workArm, pose.workHand);
    this.solveArm(this.freeArm, pose.freeHand);
  }
}
