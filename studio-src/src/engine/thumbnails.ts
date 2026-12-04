import * as THREE from 'three';
import { PRESET_DEFS, SHAPE_DEFS } from '../data/catalog';
import { buildPreset, makeObj } from './presets';
import { getObjectGeometry } from './geometry';
import { buildMaterialForObject } from './materials';
import { sceneObjToThreeMatrix } from './exporters';
import type { SceneObject } from '../types';

interface ThumbJob {
  key: string;
  priority?: boolean;
  run: (r: THREE.WebGLRenderer, s: THREE.Scene, g: THREE.Group, c: THREE.PerspectiveCamera) => string;
}

const thumbCache = new Map<string, string>();
let activeRun = false;
let pendingQueue: ThumbJob[] = [];
const listeners = new Set<(snap: Record<string, string>) => void>();

const TEST_THUMB_IDS = [
  'test-atelier-mini',
  'test-cube',
  'test-overhang',
  'test-bridge',
  'test-tolerance',
  'test-stringing',
  'test-temptower',
  'test-firstlayer',
  'test-flow',
  'test-thread',
];

const PAINT_THUMB_SAMPLES: Array<[string, string]> = [
  ['preset:paint-crystal', 'a1841'],
  ['preset:paint-trees', 'a1877'],
  ['preset:paint-village', 'a1911'],
  ['preset:paint-trophy', 'a1943'],
  ['preset:paint-crest', 'a1971'],
];

function enqueueOrPromote(job: ThumbJob, toFront: boolean): void {
  if (thumbCache.has(job.key)) return;
  const idx = pendingQueue.findIndex((j) => j.key === job.key);
  if (idx !== -1) {
    if (!toFront) return;
    const [existing] = pendingQueue.splice(idx, 1);
    existing.priority = true;
    pendingQueue.unshift(existing);
    return;
  }
  if (toFront) {
    pendingQueue.unshift({ ...job, priority: true });
  } else {
    pendingQueue.push(job);
  }
}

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

  if (!objects.length) {
    const plate = new THREE.Mesh(
      new THREE.BoxGeometry(64, 2.5, 64),
      new THREE.MeshStandardMaterial({ color: '#d8dce2', roughness: 0.55 }),
    );
    root.add(plate);
    const grid = new THREE.GridHelper(60, 6, '#b89352', '#9ea6b2');
    grid.position.y = 1.4;
    root.add(grid);
  } else {
    for (const o of objects) {
      const geo = getObjectGeometry(o);
      const mat = buildMaterialForObject(o, amsSlots, 'pbr', null, false, false);
      const m = new THREE.Mesh(geo, mat);
      m.matrixAutoUpdate = false;
      m.matrix.copy(sceneObjToThreeMatrix(o));
      root.add(m);
    }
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
  // Crisp lightweight 4-light studio rig (20x faster than second PMREM RoomEnvironment!)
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
      if (pendingQueue.length > 0) pumpQueue();
      return;
    }

    if (!thumbCache.has(job.key)) {
      try {
        thumbCache.set(job.key, job.run(renderer, scene, root, cam));
        renderedSinceEmit++;
      } catch { /* ignore */ }
    }

    if (job.priority || renderedSinceEmit >= 2 || pendingQueue.length === 0) {
      renderedSinceEmit = 0;
      emitUpdate();
    }

    // Yield so UI & main viewport stay silky responsive on every GPU
    const delay = pendingQueue[0]?.priority ? 12 : 30;
    setTimeout(step, delay);
  };

  setTimeout(step, pendingQueue[0]?.priority ? 20 : 120);
}

export function subscribeThumbnails(onUpdate: (snap: Record<string, string>) => void): () => void {
  listeners.add(onUpdate);
  if (thumbCache.size > 0) onUpdate(Object.fromEntries(thumbCache));
  return () => { listeners.delete(onUpdate); };
}

export function requestPresetThumbnails(): void {
  for (const preset of PRESET_DEFS) {
    enqueueOrPromote(
      {
        key: `preset:${preset.id}`,
        run: (r, s, g, c) => {
          const built = buildPreset(preset.id);
          return renderSnapshot(r, s, g, c, built.objects, built.amsSlots || ['wood', 'pearl', 'berry', 'gold']);
        },
      },
      false,
    );
  }
  // Quietly pre-render the 10 print-test archetypes & 5 paint-blank sculptures inside the same WebGL pass
  for (const id of TEST_THUMB_IDS) {
    enqueueOrPromote(
      {
        key: `preset:${id}`,
        run: (r, s, g, c) => {
          const built = buildPreset(id);
          return renderSnapshot(r, s, g, c, built.objects, built.amsSlots || ['pearl', 'gold', 'berry', 'obsidian']);
        },
      },
      false,
    );
  }
  for (const [key, sampleId] of PAINT_THUMB_SAMPLES) {
    enqueueOrPromote(
      {
        key,
        run: (r, s, g, c) => {
          const built = buildPreset(sampleId);
          return renderSnapshot(r, s, g, c, built.objects, built.amsSlots || ['pearl', 'marble', 'gold', 'wood']);
        },
      },
      false,
    );
  }
  pumpQueue();
}

export function requestTestThumbnails(): void {
  // Promote uncached print-test thumbnails right to the front of the active queue with per-card streaming!
  for (let i = TEST_THUMB_IDS.length - 1; i >= 0; i--) {
    const id = TEST_THUMB_IDS[i];
    enqueueOrPromote(
      {
        key: `preset:${id}`,
        run: (r, s, g, c) => {
          const built = buildPreset(id);
          return renderSnapshot(r, s, g, c, built.objects, built.amsSlots || ['pearl', 'gold', 'berry', 'obsidian']);
        },
      },
      true,
    );
  }
  pumpQueue();
}

export function requestPaintThumbnails(): void {
  for (let i = PAINT_THUMB_SAMPLES.length - 1; i >= 0; i--) {
    const [key, sampleId] = PAINT_THUMB_SAMPLES[i];
    enqueueOrPromote(
      {
        key,
        run: (r, s, g, c) => {
          const built = buildPreset(sampleId);
          return renderSnapshot(r, s, g, c, built.objects, built.amsSlots || ['pearl', 'marble', 'gold', 'wood']);
        },
      },
      true,
    );
  }
  pumpQueue();
}

export function requestShapeThumbnails(): void {
  const existing = new Set(pendingQueue.map((j) => j.key));
  for (const shape of SHAPE_DEFS) {
    const k = `shape:${shape.kind}:${shape.isHole ? 'h' : 's'}`;
    if (thumbCache.has(k) || existing.has(k)) continue;
    pendingQueue.push({
      key: k,
      run: (r, s, g, c) => {
        const o = makeObj({
          name: shape.name,
          kind: shape.kind,
          params: shape.params,
          filamentId: shape.defaultFilament,
          isHole: !!shape.isHole,
        });
        return renderSnapshot(r, s, g, c, [o], []);
      },
    });
  }
  pumpQueue();
}
