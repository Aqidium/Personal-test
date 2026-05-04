import { writeFileSync } from 'node:fs';
import { deflateSync, crc32 } from 'node:zlib';
import { Buffer } from 'node:buffer';

function chunk(type, data) {
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length, 0);
  const tb = Buffer.from(type, 'ascii');
  const body = Buffer.concat([tb, data]);
  const c = Buffer.alloc(4);
  c.writeUInt32BE(crc32(body), 0);
  return Buffer.concat([len, body, c]);
}

const S_GLYPH = [
  '..########..',
  '.##########.',
  '###......###',
  '###.........',
  '###.........',
  '.##########.',
  '..#########.',
  '.........###',
  '.........###',
  '###......###',
  '.##########.',
  '..########..',
];

function isInsideS(px, py, size) {
  const margin = size * 0.18;
  const inner = size - margin * 2;
  const gx = (px - margin) / inner;
  const gy = (py - margin) / inner;
  if (gx < 0 || gx >= 1 || gy < 0 || gy >= 1) return false;
  const col = Math.floor(gx * S_GLYPH[0].length);
  const row = Math.floor(gy * S_GLYPH.length);
  return S_GLYPH[row][col] === '#';
}

function makePng(size, bg, fg) {
  const sig = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(size, 0);
  ihdr.writeUInt32BE(size, 4);
  ihdr[8] = 8;
  ihdr[9] = 2;
  ihdr[10] = 0;
  ihdr[11] = 0;
  ihdr[12] = 0;

  const stride = 1 + size * 3;
  const raw = Buffer.alloc(size * stride);
  for (let y = 0; y < size; y++) {
    const off = y * stride;
    raw[off] = 0;
    for (let x = 0; x < size; x++) {
      const inS = isInsideS(x, y, size);
      const c = inS ? fg : bg;
      raw[off + 1 + x * 3] = c[0];
      raw[off + 1 + x * 3 + 1] = c[1];
      raw[off + 1 + x * 3 + 2] = c[2];
    }
  }

  const idat = deflateSync(raw);
  return Buffer.concat([
    sig,
    chunk('IHDR', ihdr),
    chunk('IDAT', idat),
    chunk('IEND', Buffer.alloc(0)),
  ]);
}

const bg = [16, 185, 129];
const fg = [15, 23, 42];

writeFileSync(new URL('../public/icon-192.png', import.meta.url), makePng(192, bg, fg));
writeFileSync(new URL('../public/icon-512.png', import.meta.url), makePng(512, bg, fg));
console.log('Wrote public/icon-192.png and public/icon-512.png');
