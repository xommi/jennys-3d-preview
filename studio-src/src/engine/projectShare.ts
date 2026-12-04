import { strFromU8, strToU8, unzlibSync, zlibSync } from 'fflate';
import type { BuildPlate, SlicerConfig } from '../types';

const HASH_PREFIX = '#p=';
const MAX_URL_LEN = 14000;

function toBase64Url(bytes: Uint8Array): string {
  let bin = '';
  for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
  return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function fromBase64Url(str: string): Uint8Array {
  const pad = str.length % 4 === 0 ? '' : '='.repeat(4 - (str.length % 4));
  const b64 = str.replace(/-/g, '+').replace(/_/g, '/') + pad;
  const bin = atob(b64);
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out;
}

export interface SharePayload {
  v: 7;
  t: string;
  ams: string[];
  ap: string;
  sl: SlicerConfig;
  pl: BuildPlate[];
}

/** Compress current parametric studio scene into a shareable URL hash */
export function buildShareProjectUrl(data: {
  projectTitle: string;
  plates: BuildPlate[];
  activePlateId: string;
  amsSlots: string[];
  slicer: SlicerConfig;
}): { ok: true; url: string; skippedBaked: number } | { ok: false; reason: string } {
  let skippedBaked = 0;
  const cleanPlates: BuildPlate[] = data.plates.map((pl) => ({
    id: pl.id,
    name: pl.name,
    objects: pl.objects
      .filter((o) => {
        if (o.kind === 'mesh-baked' && (o.bakedMesh?.positions?.length || 0) > 1200) {
          skippedBaked++;
          return false;
        }
        return true;
      })
      .map((o) => ({
        ...o,
        cadOps: o.cadOps.slice(-3),
      })),
  }));

  const payload: SharePayload = {
    v: 7,
    t: data.projectTitle,
    ams: data.amsSlots,
    ap: data.activePlateId,
    sl: data.slicer,
    pl: cleanPlates,
  };

  try {
    const json = JSON.stringify(payload);
    const compressed = zlibSync(strToU8(json), { level: 9 });
    const token = toBase64Url(compressed);
    const base = `${window.location.origin}${window.location.pathname}`;
    const url = `${base}${HASH_PREFIX}${token}`;
    if (url.length > MAX_URL_LEN) {
      return {
        ok: false,
        reason: 'Projekt ist zu groß für einen Kurz-Link — bitte als .j3d.json speichern.',
      };
    }
    return { ok: true, url, skippedBaked };
  } catch {
    return { ok: false, reason: 'Projekt-Link konnte nicht erzeugt werden.' };
  }
}

/** Read and decompress a shared project from window.location.hash if present */
export function parseShareProjectHash(hash: string): SharePayload | null {
  if (!hash || !hash.startsWith(HASH_PREFIX)) return null;
  try {
    const token = hash.slice(HASH_PREFIX.length).trim();
    if (!token || token.length > MAX_URL_LEN) return null;
    const raw = unzlibSync(fromBase64Url(token));
    const parsed = JSON.parse(strFromU8(raw)) as SharePayload;
    if (!parsed || !Array.isArray(parsed.pl) || !parsed.pl.length) return null;
    return parsed;
  } catch {
    return null;
  }
}
