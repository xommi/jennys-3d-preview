import * as THREE from 'three';
import Module, { type ManifoldToplevel } from 'manifold-3d';
import type { SceneObject, SerializedMesh } from '../types';
import { getObjectGeometry, normalizeGeometry } from './geometry';
import { sceneObjToThreeMatrix } from './exporters';

let manifoldPromise: Promise<ManifoldToplevel> | null = null;
let manifoldReady = false;

export function isManifoldReady(): boolean {
  return manifoldReady;
}

export async function initManifold(): Promise<ManifoldToplevel> {
  if (!manifoldPromise) {
    manifoldPromise = (async () => {
      const wasm = await Module({
        locateFile: () => './wasm/manifold.wasm',
      });
      wasm.setup();
      manifoldReady = true;
      return wasm;
    })();
  }
  return manifoldPromise;
}

function bufferGeoToManifold(
  wasm: ManifoldToplevel,
  geo: THREE.BufferGeometry,
  worldMatrix: THREE.Matrix4,
) {
  const ni = geo.index ? geo.toNonIndexed() : geo;
  const posAttr = ni.getAttribute('position');
  const v = new THREE.Vector3();

  // Weld near-identical vertices so Manifold sees a strictly watertight closed mesh
  const vMap = new Map<string, number>();
  const vertProps: number[] = [];
  const triVerts: number[] = [];
  const QUANT = 1000; // 0.001 mm precision

  for (let i = 0; i + 2 < posAttr.count; i += 3) {
    const tri: [number, number, number] = [0, 0, 0];
    for (let k = 0; k < 3; k++) {
      v.fromBufferAttribute(posAttr, i + k).applyMatrix4(worldMatrix);
      const qx = Math.round(v.x * QUANT);
      const qy = Math.round(v.y * QUANT);
      const qz = Math.round(v.z * QUANT);
      const key = `${qx},${qy},${qz}`;
      let idx = vMap.get(key);
      if (idx === undefined) {
        idx = vertProps.length / 3;
        vMap.set(key, idx);
        vertProps.push(qx / QUANT, qy / QUANT, qz / QUANT);
      }
      tri[k] = idx;
    }
    if (tri[0] !== tri[1] && tri[1] !== tri[2] && tri[0] !== tri[2]) {
      triVerts.push(tri[0], tri[1], tri[2]);
    }
  }
  if (ni !== geo) ni.dispose();

  const mesh = new wasm.Mesh({
    numProp: 3,
    vertProperties: new Float32Array(vertProps),
    triVerts: new Uint32Array(triVerts),
  });
  mesh.merge();
  return new wasm.Manifold(mesh);
}

function manifoldToSerializedCentered(
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  manifold: any,
): { bakedMesh: SerializedMesh; pos: [number, number, number]; triCount: number } {
  const m = manifold.getMesh();
  const vp: Float32Array = m.vertProperties;
  const tv: Uint32Array = m.triVerts;
  const np: number = m.numProp || 3;

  const rawPos = new Float32Array(tv.length * 3);
  let minX = Infinity, maxX = -Infinity;
  let minY = Infinity, maxY = -Infinity;
  let minZ = Infinity, maxZ = -Infinity;

  for (let i = 0; i < tv.length; i++) {
    const vi = tv[i] * np;
    const x = vp[vi], y = vp[vi + 1], z = vp[vi + 2];
    rawPos[i * 3] = x;
    rawPos[i * 3 + 1] = y;
    rawPos[i * 3 + 2] = z;
    minX = Math.min(minX, x); maxX = Math.max(maxX, x);
    minY = Math.min(minY, y); maxY = Math.max(maxY, y);
    minZ = Math.min(minZ, z); maxZ = Math.max(maxZ, z);
  }

  const cx = Number.isFinite(minX) ? (minX + maxX) * 0.5 : 0;
  const cy = Number.isFinite(minY) ? minY : 0;
  const cz = Number.isFinite(minZ) ? (minZ + maxZ) * 0.5 : 0;

  for (let i = 0; i < rawPos.length; i += 3) {
    rawPos[i] -= cx;
    rawPos[i + 1] -= cy;
    rawPos[i + 2] -= cz;
  }

  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(rawPos, 3));
  const clean = normalizeGeometry(g, false, false);
  const posArr = Array.from(clean.getAttribute('position').array as Float32Array);
  const normArr = Array.from(clean.getAttribute('normal').array as Float32Array);
  clean.dispose();

  return {
    bakedMesh: { positions: posArr, normals: normArr },
    // Back to SceneObject CAD Z-up pos [x, depth_z, height_y]
    pos: [Number(cx.toFixed(2)), Number(cz.toFixed(2)), Number(Math.max(0, cy).toFixed(2))],
    triCount: Math.floor(tv.length / 3),
  };
}

export async function runManifoldBoolean(
  target: SceneObject,
  tools: SceneObject[],
  op: 'subtract' | 'union' | 'intersect',
): Promise<{ bakedMesh: SerializedMesh; pos: [number, number, number]; triCount: number }> {
  const wasm = await initManifold();
  let acc = bufferGeoToManifold(wasm, getObjectGeometry(target), sceneObjToThreeMatrix(target));
  try {
    for (const tool of tools) {
      const tm = bufferGeoToManifold(wasm, getObjectGeometry(tool), sceneObjToThreeMatrix(tool));
      try {
        const next =
          op === 'subtract' ? acc.subtract(tm)
            : op === 'union' ? acc.add(tm)
            : acc.intersect(tm);
        acc.delete();
        acc = next;
      } finally {
        tm.delete();
      }
    }
    if (acc.isEmpty()) {
      throw new Error('Ergebnis ist leer — Objekte überschneiden sich nicht');
    }
    return manifoldToSerializedCentered(acc);
  } finally {
    acc.delete();
  }
}

export async function runManifoldPlaneCut(
  target: SceneObject,
  axis: 'x' | 'y' | 'z',
  ratio = 0.5,
): Promise<{
  partA: { bakedMesh: SerializedMesh; pos: [number, number, number]; triCount: number };
  partB: { bakedMesh: SerializedMesh; pos: [number, number, number]; triCount: number };
}> {
  const wasm = await initManifold();
  const geo = getObjectGeometry(target);
  const mat = sceneObjToThreeMatrix(target);
  geo.computeBoundingBox();
  const wbb = geo.boundingBox!.clone().applyMatrix4(mat);
  const t = Math.max(0.08, Math.min(0.92, ratio));

  // CAD Z = Three Y (height), CAD Y = Three Z (depth)
  let normal: [number, number, number];
  let offset: number;
  if (axis === 'x') {
    normal = [1, 0, 0];
    offset = wbb.min.x + (wbb.max.x - wbb.min.x) * t;
  } else if (axis === 'y') {
    normal = [0, 0, 1];
    offset = wbb.min.z + (wbb.max.z - wbb.min.z) * t;
  } else {
    normal = [0, 1, 0];
    offset = wbb.min.y + (wbb.max.y - wbb.min.y) * t;
  }

  const src = bufferGeoToManifold(wasm, geo, mat);
  try {
    const [hi, lo] = src.splitByPlane(normal, offset);
    try {
      if (hi.isEmpty() || lo.isEmpty()) {
        throw new Error('Schnittebene liegt außerhalb des Objekts');
      }
      const partA = manifoldToSerializedCentered(lo);
      const partB = manifoldToSerializedCentered(hi);
      // Slight separation so the user immediately sees both clean capped halves
      if (axis === 'x') { partA.pos[0] -= 6; partB.pos[0] += 6; }
      else if (axis === 'y') { partA.pos[1] -= 6; partB.pos[1] += 6; }
      else { partB.pos[0] += Number(((wbb.max.x - wbb.min.x) * 0.6 + 16).toFixed(1)); partB.pos[2] = 0; }
      return { partA, partB };
    } finally {
      hi.delete();
      lo.delete();
    }
  } finally {
    src.delete();
  }
}

export async function runManifoldHollow(
  target: SceneObject,
  wallMm = 3.2,
): Promise<{ bakedMesh: SerializedMesh; pos: [number, number, number]; triCount: number }> {
  const wasm = await initManifold();
  const geo = getObjectGeometry(target);
  const mat = sceneObjToThreeMatrix(target);
  geo.computeBoundingBox();
  const wbb = geo.boundingBox!.clone().applyMatrix4(mat);
  const size = new THREE.Vector3();
  const center = new THREE.Vector3();
  wbb.getSize(size);
  wbb.getCenter(center);

  const sx = Math.max(0.2, (size.x - wallMm * 2) / Math.max(1, size.x));
  const sz = Math.max(0.2, (size.z - wallMm * 2) / Math.max(1, size.z));
  const sy = Math.max(0.2, (size.y - wallMm) / Math.max(1, size.y));

  // Inner scaled copy lifted by wallMm & slightly taller through the top so it hollows cleanly like a vessel!
  const innerMat = new THREE.Matrix4()
    .makeTranslation(center.x, wbb.min.y + wallMm, center.z)
    .multiply(new THREE.Matrix4().makeScale(sx, sy * 1.18, sz))
    .multiply(new THREE.Matrix4().makeTranslation(-center.x, -wbb.min.y, -center.z))
    .multiply(mat);

  const outer = bufferGeoToManifold(wasm, geo, mat);
  const inner = bufferGeoToManifold(wasm, geo, innerMat);
  try {
    const res = outer.subtract(inner);
    try {
      if (res.isEmpty()) throw new Error('Wandstärke ist zu groß für dieses Objekt');
      return manifoldToSerializedCentered(res);
    } finally {
      res.delete();
    }
  } finally {
    outer.delete();
    inner.delete();
  }
}

export async function runManifoldHull(
  objects: SceneObject[],
): Promise<{ bakedMesh: SerializedMesh; pos: [number, number, number]; triCount: number }> {
  const wasm = await initManifold();
  const list = objects.map((o) => bufferGeoToManifold(wasm, getObjectGeometry(o), sceneObjToThreeMatrix(o)));
  try {
    const union = wasm.Manifold.union(list);
    try {
      const hull = union.hull();
      try {
        return manifoldToSerializedCentered(hull);
      } finally {
        hull.delete();
      }
    } finally {
      union.delete();
    }
  } finally {
    list.forEach((m) => m.delete());
  }
}

export function serializeObjectMesh(obj: SceneObject): SerializedMesh {
  const geo = getObjectGeometry(obj);
  const ni = geo.index ? geo.toNonIndexed() : geo;
  const pos = Array.from(ni.getAttribute('position').array as Float32Array);
  const normAttr = ni.getAttribute('normal');
  const norm = normAttr ? Array.from(normAttr.array as Float32Array) : undefined;
  if (ni !== geo) ni.dispose();
  return { positions: pos, normals: norm };
}
