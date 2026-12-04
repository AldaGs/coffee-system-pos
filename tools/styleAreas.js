// Shared by tools/style-report.mjs and src/tests/inlineStyles.test.js: which
// "area" of the app a source file belongs to, for tracking inline styles.
export function styleArea(file) {
  const f = file.replace(/\\/g, '/');
  if (/\/components\/(menuCanvas|floor)\//.test(f)) return 'canvas';
  if (/\/components\/admin\/|\/src\/Admin\.jsx$/.test(f)) return 'admin';
  if (/\/components\/register\/|\/src\/Register\.jsx$/.test(f)) return 'register';
  if (/\/components\/(publicMenu|publicOrder)\/|\/components\/(Public\w*|LandingPage|RecipeCostCalculator)\.jsx$/.test(f)) return 'public';
  return 'shared';
}

// Counts style={{ ... }} object literals in a source string.
export function countInlineStyles(src) {
  return (src.match(/style=\{\{/g) || []).length;
}
