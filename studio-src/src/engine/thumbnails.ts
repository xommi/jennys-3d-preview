import * as THREE from 'three';
import { SHAPE_DEFS } from '../data/catalog';
import { makeObj } from './presets';
import { getObjectGeometry } from './geometry';
import { buildMaterialForObject } from './materials';
import { sceneObjToThreeMatrix } from './exporters';
import type { SceneObject } from '../types';

/**
 * Öffentlicher Kunden-Build: Rendert ausschließlich Offscreen-3D-Vorschaubilder
 * für die neutralen Grundformen im Tab „Formen“. Keine fertigen Atelier-Vorlagen.
 */

interface ThumbJob {
  key: string;
  run: (r: THREE.WebGLRenderer, s: THREE.Scene, g: THREE.Group, c: THREE.PerspectiveCamera) => string;
}

const thumbCache = new Map<string, string>();
let activeRun = false;
const pendingQueue: ThumbJob[] = [];
const listeners = new Set<(snap: Record<string, string>) => void>();

function renderSnapshot(
  renderer: THREE.WebGLRenderer,
  scene: THREE.Scene,
  root: THREE.Group,
  cam: THREE.PerspectiveCamera,
  objects: SceneObject[],
  amsSlots: string[],
): string {
  while (root.children.length) {
    const c = root.children.pop() as THREE.Mesh;
    if (c.material) {
      if (Array.isArray(c.material)) c.material.forEach((m) => m.dispose());
      else c.material.dispose();
    }
  }

  for (const o of objects) {
    const geo = getObjectGeometry(o);
    const mat = buildMaterialForObject(o, amsSlots, 'pbr', null, false, false);
    const m = new THREE.Mesh(geo, mat);
    m.matrixAutoUpdate = false;
    m.matrix.copy(sceneObjToThreeMatrix(o));
    root.add(m);
  }

  const box = new THREE.Box3().setFromObject(root);
  const size = new THREE.Vector3();
  const center = new THREE.Vector3();
  box.getSize(size);
  box.getCenter(center);
  const maxDim = Math.max(size.x, size.y, size.z, 18);
  const dist = maxDim * 1.92;
  cam.position.set(center.x + dist * 0.50, center.y + dist * 0.42, center.z + dist * 0.80);
  cam.lookAt(center.x, center.y - maxDim * 0.03, center.z);
  cam.near = Math.max(0.5, dist * 0.05);
  cam.far = dist * 8;
  cam.updateProjectionMatrix();

  renderer.render(scene, cam);
  return renderer.domElement.toDataURL('image/png');
}

function emitUpdate() {
  const snap = Object.fromEntries(thumbCache);
  listeners.forEach((fn) => fn(snap));
}

function pumpQueue() {
  if (activeRun || !pendingQueue.length) return;
  activeRun = true;

  const renderer = new THREE.WebGLRenderer({
    antialias: true,
    alpha: true,
    preserveDrawingBuffer: true,
    powerPreference: 'low-power',
  });
  renderer.setSize(148, 130);
  renderer.setPixelRatio(1);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.18;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.setClearColor(0x000000, 0);

  const scene = new THREE.Scene();
  scene.add(new THREE.HemisphereLight('#ffffff', '#c5bfb5', 1.25));
  const key = new THREE.DirectionalLight('#fffaf2', 1.85);
  key.position.set(160, 260, 220);
  scene.add(key);
  const fill = new THREE.DirectionalLight('#dce8f8', 0.95);
  fill.position.set(-190, 120, 90);
  scene.add(fill);
  const rim = new THREE.DirectionalLight('#ffeecd', 0.85);
  rim.position.set(-60, 190, -240);
  scene.add(rim);

  const root = new THREE.Group();
  scene.add(root);
  const cam = new THREE.PerspectiveCamera(32, 148 / 130, 1, 2000);

  let renderedSinceEmit = 0;

  const step = () => {
    const job = pendingQueue.shift();
    if (!job) {
      if (renderedSinceEmit > 0) emitUpdate();
      while (root.children.length) {
        const c = root.children.pop() as THREE.Mesh;
        if (c.material) {
          if (Array.isArray(c.material)) c.material.forEach((m) => m.dispose());
          else c.material.dispose();
        }
      }
      renderer.dispose();
      activeRun = false;
      return;
    }

    if (!thumbCache.has(job.key)) {
      try {
        thumbCache.set(job.key, job.run(renderer, scene, root, cam));
        renderedSinceEmit++;
      } catch { /* ignore */ }
    }

    if (renderedSinceEmit >= 2 || pendingQueue.length === 0) {
      renderedSinceEmit = 0;
      emitUpdate();
    }
    setTimeout(step, 24);
  };

  setTimeout(step, 80);
}

export function subscribeThumbnails(onUpdate: (snap: Record<string, string>) => void): () => void {
  listeners.add(onUpdate);
  if (thumbCache.size > 0) onUpdate(Object.fromEntries(thumbCache));
  return () => { listeners.delete(onUpdate); };
}

export function requestShapeThumbnails(): void {
  const existing = new Set(pendingQueue.map((j) => j.key));
  for (const shape of SHAPE_DEFS) {
    if (shape.isHole) continue;
    const k = `shape:${shape.kind}:s`;
    if (thumbCache.has(k) || existing.has(k)) continue;
    pendingQueue.push({
      key: k,
      run: (r, s, g, c) => {
        const o = makeObj({
          name: shape.name,
          kind: shape.kind,
          params: shape.params,
          filamentId: shape.defaultFilament,
        });
        return renderSnapshot(r, s, g, c, [o], []);
      },
    });
  }
  pumpQueue();
}
