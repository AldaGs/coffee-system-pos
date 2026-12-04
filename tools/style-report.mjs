// Inline-style report for the CSS migration (docs/css-migration-plan.md).
//
//   node tools/style-report.mjs                    summary by area, kind, and top files
//   node tools/style-report.mjs --repeats          also list the most repeated style objects
//   node tools/style-report.mjs --write-baseline   update src/tests/inlineStyles.baseline.json
import fs from 'node:fs';
import path from 'node:path';
import { parse } from '@babel/parser';
import { styleArea, countInlineStyles } from './styleAreas.js';

const ROOT = path.resolve(import.meta.dirname, '..');
const BASELINE = path.join(ROOT, 'src/tests/inlineStyles.baseline.json');
const args = new Set(process.argv.slice(2));

function walkFiles(dir, out = []) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) { if (e.name !== 'tests') walkFiles(p, out); }
    else if (p.endsWith('.jsx')) out.push(p);
  }
  return out;
}

const KIND = [
  ['layout', /^(display|flex(Direction|Wrap|Shrink|Grow|Basis)?|align(Items|Self|Content)|justify(Content|Items|Self)|(row|column)?[gG]ap|grid\w*|placeItems|order)$/],
  ['spacing', /^(margin|padding)\w*$|^--pad$/],
  ['sizing', /^((min|max)?(Width|Height)|width|height|aspectRatio|boxSizing|overflow[XY]?)$/],
  ['type', /^(font\w*|lineHeight|letterSpacing|text\w*|whiteSpace|wordBreak|overflowWrap)$/],
  ['color', /^(color|background\w*|opacity|boxShadow|filter|--tone|--accent)$/],
  ['border', /^(border\w*|outline\w*)$/],
  ['position/interaction', /^(position|top|left|right|bottom|inset|zIndex|transform\w*|transition|cursor|pointerEvents|userSelect|animation\w*)$/],
];
const kindOf = (k) => (KIND.find(([, re]) => re.test(k)) || ['other'])[0];

// Visit every style={{...}} object in a JSX AST without a traverse dependency.
function eachStyleObject(node, fn) {
  if (!node || typeof node !== 'object') return;
  if (Array.isArray(node)) { node.forEach((n) => eachStyleObject(n, fn)); return; }
  if (node.type === 'JSXAttribute' && node.name?.name === 'style'
    && node.value?.type === 'JSXExpressionContainer' && node.value.expression.type === 'ObjectExpression') {
    fn(node.value.expression);
  }
  for (const k in node) if (k !== 'loc' && k !== 'start' && k !== 'end') eachStyleObject(node[k], fn);
}

const files = walkFiles(path.join(ROOT, 'src'));
const byArea = {}; const byKind = {}; const perFile = []; const repeats = new Map();
let props = 0; let dynamic = 0;

for (const file of files) {
  const src = fs.readFileSync(file, 'utf8');
  const rel = path.relative(ROOT, file).replace(/\\/g, '/');
  const area = styleArea(rel);
  const count = countInlineStyles(src);
  byArea[area] = (byArea[area] || 0) + count;
  if (count) perFile.push([rel, count]);
  let ast; try { ast = parse(src, { sourceType: 'module', plugins: ['jsx'] }); } catch { continue; }
  eachStyleObject(ast.program, (obj) => {
    const parts = []; let isStatic = true;
    for (const p of obj.properties) {
      if (p.type !== 'ObjectProperty') { isStatic = false; continue; }
      const key = p.key.name ?? p.key.value; props++;
      byKind[kindOf(key)] = (byKind[kindOf(key)] || 0) + 1;
      if (p.value.type === 'StringLiteral' || p.value.type === 'NumericLiteral') parts.push(`${key}: ${p.value.value}`);
      else { dynamic++; isStatic = false; }
    }
    if (isStatic && parts.length) { const k = parts.sort().join('; '); repeats.set(k, (repeats.get(k) || 0) + 1); }
  });
}

const total = Object.values(byArea).reduce((a, b) => a + b, 0);
console.log(`style={{}} blocks: ${total}   properties: ${props}   runtime-valued: ${dynamic} (${Math.round((dynamic / props) * 100)}%)\n`);
console.log('By area:'); for (const [a, n] of Object.entries(byArea).sort((x, y) => y[1] - x[1])) console.log(`  ${a.padEnd(10)} ${n}`);
console.log('\nBy kind of property:'); for (const [k, n] of Object.entries(byKind).sort((x, y) => y[1] - x[1])) console.log(`  ${k.padEnd(22)} ${n}`);
console.log('\nTop files:'); for (const [f, n] of perFile.sort((x, y) => y[1] - x[1]).slice(0, 15)) console.log(`  ${String(n).padStart(4)}  ${f}`);
if (args.has('--repeats')) {
  console.log('\nMost repeated static style objects:');
  for (const [k, n] of [...repeats].sort((x, y) => y[1] - x[1]).slice(0, 30)) console.log(`  ${String(n).padStart(4)}  ${k.slice(0, 150)}`);
}
if (args.has('--write-baseline')) {
  const sorted = Object.fromEntries(Object.entries(byArea).sort(([a], [b]) => a.localeCompare(b)));
  fs.writeFileSync(BASELINE, JSON.stringify(sorted, null, 2) + '\n');
  console.log(`\nWrote ${path.relative(ROOT, BASELINE)}`);
}
