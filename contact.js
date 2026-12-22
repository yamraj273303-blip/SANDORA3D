// Renders a contact sheet of all levels (PPM) so the artwork can be reviewed visually.
import { LEVEL_COUNT, getLevel, GRID } from '../app/src/main/assets/www/js/levels.js';
import fs from 'node:fs';
const cols = 10, S = 8, pad = 6, tile = GRID * S + pad;
const rows = Math.ceil(LEVEL_COUNT / cols);
const W = cols * tile + pad, H = rows * tile + pad;
const img = Buffer.alloc(W * H * 3, 28);
const hex = (h) => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
for (let n = 1; n <= LEVEL_COUNT; n++) {
  const L = getLevel(n), ox = pad + ((n - 1) % cols) * tile, oy = pad + Math.floor((n - 1) / cols) * tile;
  for (let j = 0; j < GRID; j++) for (let i = 0; i < GRID; i++) {
    const c = L.cellColor[j * GRID + i]; if (!c) continue;
    const full = L.prefill[j * GRID + i];
    const [r, g, b] = hex(c);
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      const p = ((oy + j * S + y) * W + ox + i * S + x) * 3;
      const f = full ? 1 : 1; img[p] = r * f; img[p + 1] = g * f; img[p + 2] = b * f;
    }
  }
}
fs.writeFileSync(process.argv[2] || '/tmp/sheet.ppm', Buffer.concat([Buffer.from(`P6\n${W} ${H}\n255\n`), img]));
