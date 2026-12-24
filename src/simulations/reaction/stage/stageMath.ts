import * as THREE from 'three';
import { clamp01, smoothRange } from '../reactionEngine';

export { clamp01, smoothRange };

/** Số giả ngẫu nhiên cố định theo chỉ số: cùng một thời điểm luôn vẽ ra cùng một hình. */
export function scatter(index: number, salt: number): number {
  const value = Math.sin(index * 12.9898 + salt * 78.233) * 43758.5453;
  return value - Math.floor(value);
}

/** Tăng từ 0 lên 1 trong [a, b], giữ nguyên, rồi về 0 trong [c, d]. */
export function pulse(value: number, a: number, b: number, c: number, d: number): number {
  return smoothRange(value, a, b) * (1 - smoothRange(value, c, d));
}

const UP = new THREE.Vector3(0, 1, 0);
const direction = new THREE.Vector3();

/** Đặt một khối dài 1 đơn vị theo trục Y sao cho nó nối hai điểm. */
export function stretchBetween(
  object: THREE.Object3D,
  from: THREE.Vector3,
  to: THREE.Vector3,
): void {
  direction.subVectors(to, from);
  const length = Math.max(0.0001, direction.length());
  object.position.addVectors(from, to).multiplyScalar(0.5);
  object.quaternion.setFromUnitVectors(UP, direction.divideScalar(length));
  object.scale.y = length;
}

const matrix = new THREE.Matrix4();

export function placeInstance(
  mesh: THREE.InstancedMesh,
  index: number,
  x: number,
  y: number,
  z: number,
  scale: number,
): void {
  matrix.makeScale(scale, scale, scale);
  matrix.setPosition(x, y, z);
  mesh.setMatrixAt(index, matrix);
}

export function lathe(points: [number, number][], segments = 48): THREE.LatheGeometry {
  return new THREE.LatheGeometry(
    points.map(([x, y]) => new THREE.Vector2(x, y)),
    segments,
  );
}

export function shadowed<T extends THREE.Object3D>(object: T): T {
  object.traverse((child) => {
    child.castShadow = true;
    child.receiveShadow = true;
  });
  return object;
}
