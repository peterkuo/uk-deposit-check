// Crisp geometric ledger & pound-shield app icon for UK Deposit Cap Auditor.
import { deflateSync, crc32 } from 'node:zlib';
import { mkdirSync, writeFileSync } from 'node:fs';

function number(n) {
  const b = Buffer.alloc(4);
  b.writeUInt32BE(n);
  return b;
}

function chunk(type, data) {
  const input = Buffer.concat([Buffer.from(type), data]);
  return Buffer.concat([number(data.length), input, number(crc32(input))]);
}

function inRoundedRect(px, py, x0, y0, w, h, r) {
  const cx = Math.max(x0 + r, Math.min(px, x0 + w - r));
  const cy = Math.max(y0 + r, Math.min(py, y0 + h - r));
  return Math.hypot(px - cx, py - cy) <= r;
}

mkdirSync('icons', { recursive: true });

for (const n of [180, 192, 512]) {
  const data = Buffer.alloc((n * 3 + 1) * n);
  for (let y = 0; y < n; y++) {
    for (let x = 0; x < n; x++) {
      const u = (x + 0.5) / n;
      const v = (y + 0.5) / n;

      // Outer ledger card border in warm paper (#f5f3ec) on deep heritage green (#2f5241)
      const outer = inRoundedRect(u, v, 0.20, 0.16, 0.60, 0.68, 0.08);
      const inner = inRoundedRect(u, v, 0.26, 0.22, 0.48, 0.56, 0.045);

      // Top header rule & three clean horizontal audit bars inside the ledger
      const bar1 = u >= 0.33 && u <= 0.67 && v >= 0.31 && v <= 0.365;
      const bar2 = u >= 0.33 && u <= 0.58 && v >= 0.44 && v <= 0.49;
      const bar3 = u >= 0.33 && u <= 0.52 && v >= 0.565 && v <= 0.615;

      // Clean geometric checkmark / cap-seal badge at bottom-right inside card
      const d1 = Math.abs((u - 0.575) + (v - 0.645)) < 0.032 && u >= 0.54 && u <= 0.60 && v >= 0.61 && v <= 0.67;
      const d2 = Math.abs((u - 0.635) - (v - 0.635) * -0.95) < 0.032 && u >= 0.58 && u <= 0.69 && v >= 0.55 && v <= 0.67;

      const ink = (outer && !inner) || bar1 || bar2 || bar3 || d1 || d2;
      data.writeUIntBE(ink ? 0xf5f3ec : 0x2f5241, y * (n * 3 + 1) + 1 + x * 3, 3);
    }
  }
  const png = Buffer.concat([
    Buffer.from('89504e470d0a1a0a', 'hex'),
    chunk('IHDR', Buffer.concat([number(n), number(n), Buffer.from([8, 2, 0, 0, 0])])),
    chunk('IDAT', deflateSync(data)),
    chunk('IEND', Buffer.alloc(0))
  ]);
  writeFileSync('icons/app-' + n + '.png', png);
}
