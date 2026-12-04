// Ratchet for the CSS migration (docs/css-migration-plan.md): inline style={{}}
// blocks may only go down. If this fails, move the new styling into CSS. After a
// migration step lowers the counts, lock them in with:
//   node tools/style-report.mjs --write-baseline
import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { styleArea, countInlineStyles } from '../../tools/styleAreas.js';
import baseline from './inlineStyles.baseline.json';

const SRC = fileURLToPath(new URL('..', import.meta.url));

function countByArea() {
  const counts = {};
  const walk = (dir) => {
    for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
      const p = path.join(dir, e.name);
      if (e.isDirectory()) { if (e.name !== 'tests') walk(p); }
      else if (p.endsWith('.jsx')) {
        const area = styleArea(path.relative(path.resolve(SRC, '..'), p));
        counts[area] = (counts[area] || 0) + countInlineStyles(fs.readFileSync(p, 'utf8'));
      }
    }
  };
  walk(SRC);
  return counts;
}

describe('inline style ratchet', () => {
  const counts = countByArea();
  for (const area of Object.keys(baseline)) {
    it(`${area}: no more inline style={{}} blocks than the baseline (${baseline[area]})`, () => {
      expect(counts[area] || 0).toBeLessThanOrEqual(baseline[area]);
    });
  }
  it('every area has a baseline', () => {
    expect(Object.keys(counts).filter((a) => !(a in baseline))).toEqual([]);
  });
});
