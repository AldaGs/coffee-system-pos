// A component that imports a CSS Module (import css from './X.module.css') must not
// declare another variable with that name: inside its scope `css.x` would read the
// local value and the class would silently vanish. (The migration codemods once
// named the import `s`, which collided with `.map(s => …)` and `const s = …`.)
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

// Names bound by a declaration or parameter pattern.
function boundNames(pattern, out) {
  if (!pattern) return;
  if (pattern.type === 'Identifier') out.push(pattern);
  else if (pattern.type === 'ObjectPattern') pattern.properties.forEach((p) => boundNames(p.type === 'RestElement' ? p.argument : p.value, out));
  else if (pattern.type === 'ArrayPattern') pattern.elements.forEach((p) => boundNames(p, out));
  else if (pattern.type === 'AssignmentPattern') boundNames(pattern.left, out);
  else if (pattern.type === 'RestElement') boundNames(pattern.argument, out);
}

function shadows(src) {
  const ast = parse(src, { sourceType: 'module', plugins: ['jsx'] });
  const modules = new Set(ast.program.body
    .filter((n) => n.type === 'ImportDeclaration' && /\.module\.css$/.test(n.source.value))
    .flatMap((n) => n.specifiers.map((s) => s.local.name)));
  if (!modules.size) return [];
  const found = [];
  const visit = (n) => {
    if (!n || typeof n !== 'object') return;
    if (Array.isArray(n)) { n.forEach(visit); return; }
    const ids = [];
    if (n.type === 'VariableDeclarator') boundNames(n.id, ids);
    if (/Function|ArrowFunction/.test(n.type) && n.params) n.params.forEach((p) => boundNames(p, ids));
    if (n.type === 'CatchClause') boundNames(n.param, ids);
    for (const id of ids) if (modules.has(id.name)) found.push(`line ${id.loc.start.line}: ${id.name}`);
    for (const k in n) if (k !== 'loc') visit(n[k]);
  };
  visit(ast.program);
  return found;
}

describe('CSS Module imports', () => {
  it('no local variable shadows a CSS Module import', () => {
    const problems = jsxFiles(SRC).flatMap((f) =>
      shadows(fs.readFileSync(f, 'utf8')).map((d) => `${path.relative(SRC, f)} ${d}`));
    expect(problems).toEqual([]);
  });
});
