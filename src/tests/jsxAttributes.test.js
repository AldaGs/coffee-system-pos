// Guards the CSS migration codemods: a JSX element must not repeat an attribute.
// React keeps only the last one, so a second className silently drops the first
// (this happened once: the loyalty phone input lost its error-shake class).
import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { parse } from '@babel/parser';

const SRC = fileURLToPath(new URL('..', import.meta.url));

function jsxFiles(dir, out = []) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) jsxFiles(p, out);
    else if (p.endsWith('.jsx')) out.push(p);
  }
  return out;
}

function duplicates(src) {
  const found = [];
  const visit = (n) => {
    if (!n || typeof n !== 'object') return;
    if (Array.isArray(n)) { n.forEach(visit); return; }
    if (n.type === 'JSXOpeningElement') {
      const names = n.attributes.filter((a) => a.type === 'JSXAttribute').map((a) => a.name.name);
      const dup = names.filter((x, i) => names.indexOf(x) !== i);
      if (dup.length) found.push(`line ${n.loc.start.line}: ${dup.join(', ')}`);
    }
    for (const k in n) if (k !== 'loc') visit(n[k]);
  };
  visit(parse(src, { sourceType: 'module', plugins: ['jsx'] }).program);
  return found;
}

describe('JSX attributes', () => {
  it('no element repeats an attribute', () => {
    const problems = jsxFiles(SRC).flatMap((f) =>
      duplicates(fs.readFileSync(f, 'utf8')).map((d) => `${path.relative(SRC, f)} ${d}`));
    expect(problems).toEqual([]);
  });
});
