#!/usr/bin/env node
// Hikâye dosyasını çalıştırıp ses/montaj için gerekli olayları JSON'a döker (tarayıcı gerekmez).
import fs from 'fs'; import path from 'path'; import { fileURLToPath } from 'url';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'); const id = process.argv[2];
const T = JSON.parse(fs.readFileSync(path.join(root, 'output', id, 'timing.json'), 'utf8'));
const story = await import('file://' + path.join(root, 'stories', id, 'story.js'));
const world = {}, shots = [], overlays = [];
const chain = () => { const a = new Proxy(() => a, { get: (_, k) => (k === 'then' ? undefined : a), apply: () => a }); return a; };
const E = { T, meta: { ...story.meta }, actor: () => chain(), prop: () => chain(), world: { key(t, o) { for (const [k, v] of Object.entries(o)) (world[k] ??= []).push([+t.toFixed(3), v]); return E.world; } },
  shot(sid, t0, t1, o) { shots.push({ id: sid, t0: +t0.toFixed(3), t1: +t1.toFixed(3), split: !!o.split }); return E; }, overlay(o) { overlays.push({ t0: o.t0, t1: o.t1, cls: o.cls }); return E; }, sfxList: [], sfx(t, name, o = {}) { E.sfxList.push({ t: +t.toFixed(3), name, ...o }); return E; } };
story.build(E);
const out = { duration: E.meta.duration, fps: E.meta.fps, sfx: E.sfxList.sort((a, b) => a.t - b.t), world, shots, overlays };
fs.mkdirSync(path.join(root, 'output', id), { recursive: true }); fs.writeFileSync(path.join(root, 'output', id, 'events.json'), JSON.stringify(out, null, 1));
console.log('events.json yazıldı:', E.sfxList.length, 'ses olayı,', shots.length, 'plan, süre', E.meta.duration.toFixed(2));
