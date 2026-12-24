import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

// Hai hệ số độc lập (dãy R2) để các hạt rải đều, không xếp thành đường xoắn.
const SPREAD_ANGLE = 0.7548776662 * Math.PI * 2;
const SPREAD_HEIGHT = 0.569840291;

/** Mô hình Bohr 3D: hạt nhân và electron chạy trên từng lớp. */
export class AtomStage {
  private readonly renderer: THREE.WebGLRenderer;
  private readonly scene = new THREE.Scene();
  private readonly camera = new THREE.PerspectiveCamera(38, 1, 0.1, 100);
  private readonly controls: OrbitControls;
  private readonly atom = new THREE.Group();
  private shells: { group: THREE.Group; speed: number }[] = [];

  constructor(canvas: HTMLCanvasElement) {
    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.scene.background = new THREE.Color('#16212B');
    this.scene.add(this.atom, new THREE.HemisphereLight('#DDEBFF', '#2A2230', 1.6));
    const key = new THREE.DirectionalLight('#FFFFFF', 2.4);
    key.position.set(3, 5, 6);
    this.scene.add(key);
    this.controls = new OrbitControls(this.camera, canvas);
    this.controls.enableZoom = false;
    this.controls.enablePan = false;
    this.controls.enableDamping = true;
    canvas.style.touchAction = 'pan-y';
  }

  show(protons: number, mass: number, electrons: number[]): void {
    this.clear();
    const nucleons = Math.max(protons, Math.round(mass));
    const size = 0.13;
    const nucleus = new THREE.InstancedMesh(
      new THREE.SphereGeometry(size, 16, 12),
      new THREE.MeshStandardMaterial({ roughness: 0.4 }),
      nucleons,
    );
    const matrix = new THREE.Matrix4();
    const red = new THREE.Color('#E5484D');
    const grey = new THREE.Color('#A9B4BE');
    for (let i = 0; i < nucleons; i += 1) {
      // Xếp hạt theo hình cầu, trộn đều proton và neutron.
      const radius = nucleons === 1 ? 0 : size * 0.92 * Math.cbrt(i + 0.4);
      const y = 1 - (2 * ((i * SPREAD_HEIGHT) % 1));
      const ring = Math.sqrt(1 - y * y);
      matrix.setPosition(Math.cos(i * SPREAD_ANGLE) * ring * radius, y * radius, Math.sin(i * SPREAD_ANGLE) * ring * radius);
      nucleus.setMatrixAt(i, matrix);
      const isProton = Math.floor(((i + 1) * protons) / nucleons) > Math.floor((i * protons) / nucleons);
      nucleus.setColorAt(i, isProton ? red : grey);
    }
    this.atom.add(nucleus);

    const core = size * Math.cbrt(nucleons) + 0.45;
    const gap = 0.52;
    const orbit = new THREE.MeshBasicMaterial({ color: '#5F8FB8', transparent: true, opacity: 0.55 });
    const inner = new THREE.MeshStandardMaterial({ color: '#59C2FF', emissive: '#1E7FC2', roughness: 0.3 });
    const valence = new THREE.MeshStandardMaterial({ color: '#FFD43B', emissive: '#C78A00', roughness: 0.3 });
    electrons.forEach((count, level) => {
      const group = new THREE.Group();
      const radius = core + level * gap;
      const track = new THREE.Mesh(new THREE.TorusGeometry(radius, 0.009, 8, 120), orbit);
      track.rotation.x = Math.PI / 2;
      group.add(track);
      const isOuter = level === electrons.length - 1;
      const dot = new THREE.SphereGeometry(isOuter ? 0.105 : 0.075, 16, 12);
      for (let i = 0; i < count; i += 1) {
        const angle = (i / count) * Math.PI * 2;
        const electron = new THREE.Mesh(dot, isOuter ? valence : inner);
        electron.position.set(Math.cos(angle) * radius, 0, Math.sin(angle) * radius);
        group.add(electron);
      }
      // Nghiêng nhẹ từng lớp để thấy chiều sâu mà vẫn đếm được electron.
      group.rotation.set(0.12 * Math.sin(level * 2.1), 0, 0.12 * Math.cos(level * 1.7), 'ZXY');
      this.atom.add(group);
      this.shells.push({ group, speed: 0.55 / (1 + level * 0.45) });
    });

    const extent = core + (electrons.length - 1) * gap + 0.25;
    const distance = extent / Math.sin(THREE.MathUtils.degToRad(19));
    this.controls.target.set(0, 0, 0);
    this.camera.position.set(0, distance * 0.72, distance * 0.7);
    this.controls.update();
  }

  private clear(): void {
    this.atom.traverse((object) => {
      const { geometry, material } = object as Partial<THREE.Mesh>;
      geometry?.dispose();
      for (const item of [material].flat()) {
        item?.dispose();
      }
    });
    this.atom.clear();
    this.shells = [];
  }

  resize(width: number, height: number): void {
    if (width > 0 && height > 0) {
      this.renderer.setSize(width, height, false);
      this.camera.aspect = width / height;
      const base = Math.tan(THREE.MathUtils.degToRad(19));
      this.camera.fov = THREE.MathUtils.radToDeg(2 * Math.atan(base * Math.max(1, height / width)));
      this.camera.updateProjectionMatrix();
    }
  }

  render(seconds: number): void {
    for (const { group, speed } of this.shells) {
      group.rotation.y = seconds * speed;
    }
    this.controls.update();
    this.renderer.render(this.scene, this.camera);
  }

  dispose(): void {
    this.clear();
    this.controls.dispose();
    this.renderer.dispose();
  }
}
