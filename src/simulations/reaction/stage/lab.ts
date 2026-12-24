import * as THREE from 'three';
import { lathe, scatter, shadowed } from './stageMath';

function boardTexture(canvas: HTMLCanvasElement): THREE.CanvasTexture {
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 8;
  return texture;
}

export class Blackboard {
  readonly group = new THREE.Group();
  private readonly canvas = document.createElement('canvas');
  private readonly texture: THREE.CanvasTexture;
  private current = '';

  constructor() {
    this.canvas.width = 1024;
    this.canvas.height = 560;
    this.texture = boardTexture(this.canvas);
    const face = new THREE.Mesh(
      new THREE.PlaneGeometry(2.9, 1.586),
      new THREE.MeshStandardMaterial({ map: this.texture, roughness: 0.95 }),
    );
    face.position.z = 0.045;
    const frame = new THREE.Mesh(
      new THREE.BoxGeometry(3.04, 1.73, 0.08),
      new THREE.MeshStandardMaterial({ color: '#6B4A2E', roughness: 0.6 }),
    );
    this.group.add(shadowed(frame), face);
    face.receiveShadow = true;
  }

  write(lines: string[]): void {
    const key = lines.join('|');
    const context = this.canvas.getContext('2d');
    if (key === this.current || !context) {
      return;
    }
    this.current = key;
    const { width, height } = this.canvas;
    context.fillStyle = '#1D3A33';
    context.fillRect(0, 0, width, height);
    for (let i = 0; i < 26; i += 1) {
      context.fillStyle = `rgba(255, 255, 255, ${0.012 + scatter(i, 1) * 0.018})`;
      context.beginPath();
      context.ellipse(
        scatter(i, 2) * width, scatter(i, 3) * height,
        120 + scatter(i, 4) * 160, 30 + scatter(i, 5) * 50, -0.4, 0, Math.PI * 2,
      );
      context.fill();
    }
    context.fillStyle = '#EEF4EE';
    context.textAlign = 'center';
    context.textBaseline = 'middle';
    lines.forEach((line, i) => {
      let size = i === 0 ? 84 : 72;
      do {
        context.font = `600 ${size}px 'IBM Plex Sans', system-ui, sans-serif`;
        size -= 2;
      } while (context.measureText(line).width > width - 90 && size > 20);
      context.fillText(line, width / 2, (height * (i + 1)) / (lines.length + 1));
    });
    this.texture.needsUpdate = true;
  }
}

export function glassMaterial(): THREE.MeshPhysicalMaterial {
  return new THREE.MeshPhysicalMaterial({
    color: '#7FA6B5',
    transparent: true,
    opacity: 0.1,
    roughness: 0.03,
    clearcoat: 1,
    clearcoatRoughness: 0.02,
    envMapIntensity: 3,
    side: THREE.DoubleSide,
    depthWrite: false,
  });
}

function liquidMaterial(color: string): THREE.MeshPhysicalMaterial {
  return new THREE.MeshPhysicalMaterial({ color, roughness: 0.12, clearcoat: 1 });
}

/** Phòng lab: tường, bàn, kệ hóa chất. Các vật ở đây không đổi theo thí nghiệm. */
export function buildRoom(): THREE.Group {
  const room = new THREE.Group();
  const glass = glassMaterial();

  const wall = new THREE.Mesh(
    new THREE.PlaneGeometry(46, 16),
    new THREE.MeshStandardMaterial({ color: '#38525F', roughness: 0.95 }),
  );
  wall.position.set(0, 2.5, -3.2);
  wall.receiveShadow = true;
  room.add(wall);

  // Quầng sáng trên tường sau cốc, để thủy tinh và dung dịch nổi khỏi nền.
  const halo = document.createElement('canvas');
  halo.width = 256;
  halo.height = 256;
  const context = halo.getContext('2d');
  if (context) {
    const gradient = context.createRadialGradient(128, 128, 0, 128, 128, 128);
    gradient.addColorStop(0, 'rgba(190, 236, 242, 0.62)');
    gradient.addColorStop(0.5, 'rgba(120, 190, 205, 0.24)');
    gradient.addColorStop(1, 'rgba(120, 190, 205, 0)');
    context.fillStyle = gradient;
    context.fillRect(0, 0, 256, 256);
  }
  const glow = new THREE.Mesh(
    new THREE.PlaneGeometry(4.6, 4.2),
    new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(halo), transparent: true, depthWrite: false }),
  );
  glow.position.set(0.42, 0.9, -3.17);
  room.add(glow);

  const top = new THREE.Mesh(
    new THREE.BoxGeometry(9, 0.14, 2.5),
    new THREE.MeshPhysicalMaterial({ color: '#23292F', roughness: 0.32, clearcoat: 0.35 }),
  );
  top.position.set(0, -0.07, 0.35);
  const cabinet = new THREE.Mesh(
    new THREE.BoxGeometry(8.8, 2, 2.2),
    new THREE.MeshStandardMaterial({ color: '#7A5638', roughness: 0.7 }),
  );
  cabinet.position.set(0, -1.14, 0.3);
  room.add(shadowed(top), shadowed(cabinet));

  // Kệ hóa chất phía sau, bên trái.
  const wood = new THREE.MeshStandardMaterial({ color: '#5F432C', roughness: 0.7 });
  const colors = ['#C83737', '#2F8F6B', '#E0A526', '#2C78B8', '#8250C4', '#D9682B', '#3BA7A0'];
  [1.55, 2.75].forEach((y, row) => {
    const shelf = new THREE.Mesh(new THREE.BoxGeometry(2.7, 0.08, 0.55), wood);
    shelf.position.set(-3.1, y, -2.85);
    room.add(shadowed(shelf));
    for (let i = 0; i < 6; i += 1) {
      const seed = row * 6 + i;
      const height = 0.46 + scatter(seed, 1) * 0.3;
      const radius = 0.13 + scatter(seed, 2) * 0.04;
      const bottle = new THREE.Group();
      const fill = new THREE.Mesh(
        new THREE.CylinderGeometry(radius * 0.92, radius * 0.92, height * 0.62, 24),
        liquidMaterial(colors[seed % colors.length]),
      );
      fill.position.y = height * 0.33;
      const shell = new THREE.Mesh(
        lathe([
          [0, 0], [radius, 0.01], [radius, height * 0.72], [radius * 0.45, height * 0.88], [radius * 0.45, height],
        ], 28),
        glass,
      );
      const cap = new THREE.Mesh(
        new THREE.CylinderGeometry(radius * 0.55, radius * 0.55, 0.09, 20),
        new THREE.MeshStandardMaterial({ color: '#1E2429', roughness: 0.5 }),
      );
      cap.position.y = height + 0.03;
      const tag = new THREE.Mesh(
        new THREE.CylinderGeometry(radius * 1.01, radius * 1.01, height * 0.24, 20, 1, true, -0.8, 1.6),
        new THREE.MeshStandardMaterial({ color: '#F3EEDF', roughness: 0.9 }),
      );
      tag.position.y = height * 0.34;
      bottle.add(shadowed(fill), shell, shadowed(cap), tag);
      bottle.position.set(-4.2 + i * 0.43, y + 0.04, -2.82);
      room.add(bottle);
    }
  });

  // Giá ống nghiệm và bình cầu trên bàn, bên phải.
  const rack = new THREE.Group();
  for (const y of [0.06, 0.42]) {
    const plank = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.05, 0.26), wood);
    plank.position.y = y;
    rack.add(shadowed(plank));
  }
  for (const x of [-0.55, 0.55]) {
    const post = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.46, 0.26), wood);
    post.position.set(x, 0.23, 0);
    rack.add(shadowed(post));
  }
  for (let i = 0; i < 5; i += 1) {
    const tube = new THREE.Group();
    const fill = new THREE.Mesh(
      new THREE.CapsuleGeometry(0.056, 0.18 + scatter(i, 7) * 0.22, 8, 18),
      liquidMaterial(colors[(i + 1) % colors.length]),
    );
    fill.position.y = 0.17 + scatter(i, 7) * 0.11;
    const shell = new THREE.Mesh(
      lathe([[0, 0], [0.045, 0.015], [0.07, 0.07], [0.07, 0.72], [0.085, 0.73]], 24),
      glass,
    );
    tube.add(shadowed(fill), shell);
    tube.position.set(-0.4 + i * 0.2, 0.08, 0);
    rack.add(tube);
  }
  rack.position.set(2.35, 0, -0.35);
  rack.rotation.y = -0.22;
  room.add(rack);

  const flask = new THREE.Group();
  const bulb = new THREE.Mesh(
    lathe([[0, 0], [0.2, 0.02], [0.34, 0.2], [0.34, 0.36], [0.2, 0.55], [0.08, 0.64], [0.08, 0.95], [0.11, 0.97]]),
    glass,
  );
  const potion = new THREE.Mesh(
    lathe([[0, 0.02], [0.19, 0.04], [0.32, 0.2], [0.32, 0.34], [0, 0.34]]),
    liquidMaterial('#3FC98A'),
  );
  flask.add(shadowed(potion), bulb);
  flask.position.set(1.75, 0, 0.5);
  room.add(flask);
  return room;
}
