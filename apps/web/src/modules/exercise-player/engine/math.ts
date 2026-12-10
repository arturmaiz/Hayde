/** Tiny 3D math kit (row-major 3×3 rotations) so the pose engine stays free of three.js. */
export type V3 = [number, number, number];
export type M3 = [number, number, number, number, number, number, number, number, number];

const RAD = Math.PI / 180;

export const IDENTITY: M3 = [1, 0, 0, 0, 1, 0, 0, 0, 1];

export function rotX(deg: number): M3 {
  const c = Math.cos(deg * RAD);
  const s = Math.sin(deg * RAD);
  return [1, 0, 0, 0, c, -s, 0, s, c];
}

export function rotY(deg: number): M3 {
  const c = Math.cos(deg * RAD);
  const s = Math.sin(deg * RAD);
  return [c, 0, s, 0, 1, 0, -s, 0, c];
}

export function rotZ(deg: number): M3 {
  const c = Math.cos(deg * RAD);
  const s = Math.sin(deg * RAD);
  return [c, -s, 0, s, c, 0, 0, 0, 1];
}

export function mul(a: M3, b: M3): M3 {
  const out = new Array<number>(9) as M3;
  for (let r = 0; r < 3; r++) {
    for (let c = 0; c < 3; c++) {
      out[r * 3 + c] = a[r * 3]! * b[c]! + a[r * 3 + 1]! * b[3 + c]! + a[r * 3 + 2]! * b[6 + c]!;
    }
  }
  return out;
}

export function mulAll(...ms: M3[]): M3 {
  return ms.reduce((acc, m) => mul(acc, m), IDENTITY);
}

export function apply(m: M3, v: readonly number[]): V3 {
  return [
    m[0] * v[0]! + m[1] * v[1]! + m[2] * v[2]!,
    m[3] * v[0]! + m[4] * v[1]! + m[5] * v[2]!,
    m[6] * v[0]! + m[7] * v[1]! + m[8] * v[2]!,
  ];
}

export function add(a: readonly number[], b: readonly number[]): V3 {
  return [a[0]! + b[0]!, a[1]! + b[1]!, a[2]! + b[2]!];
}

export function sub(a: readonly number[], b: readonly number[]): V3 {
  return [a[0]! - b[0]!, a[1]! - b[1]!, a[2]! - b[2]!];
}

export function lerp3(a: readonly number[], b: readonly number[], t: number): V3 {
  return [a[0]! + (b[0]! - a[0]!) * t, a[1]! + (b[1]! - a[1]!) * t, a[2]! + (b[2]! - a[2]!) * t];
}

export function length(v: readonly number[]): number {
  return Math.hypot(v[0]!, v[1]!, v[2]!);
}

/** Point offset from `origin` by `local` expressed in the frame `m`. */
export function at(origin: readonly number[], m: M3, local: readonly number[]): V3 {
  return add(origin, apply(m, local));
}
