// ep1.js replik listesini TTS için JSON'a döker: node tools/export_lines.mjs <çıktı.json> [ep=ep1]
import fs from 'fs'; import path from 'path'; import { fileURLToPath, pathToFileURL } from 'url';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'); const ep = process.argv[3] || 'ep1';
const m = (await import(pathToFileURL(path.join(root, 'js/episodes', ep + '.js')).href)).default;
const out = Object.entries(m.lines).map(([id, l]) => ({ id, who: l.who, text: l.text, emo: l.emo }));
fs.writeFileSync(process.argv[2], JSON.stringify({ id: m.id, lines: out }, null, 1)); console.log(out.length, 'replik');
