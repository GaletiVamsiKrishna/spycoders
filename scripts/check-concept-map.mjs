// Verifies REACT_CONCEPT_MAP.md against the real code:
//  1. every file path mentioned in the document exists
//  2. in the mapping tables, every `identifier` in the "Component / Function" column
//     really appears in the file named in the "Exact File Path" column
// Run with: npm run check:docs
import { existsSync, readFileSync } from 'node:fs';

const doc = readFileSync('REACT_CONCEPT_MAP.md', 'utf8');
const problems = [];

// 1. Paths
const pathPattern = /(?:src|scripts|public|specs|\.specify)\/[\w./@-]+\.(?:jsx|json|js|css|mjs|svg|md)(?![\w])/g;
const paths = [...new Set(doc.match(pathPattern) ?? [])];
for (const path of paths) {
  if (!existsSync(path)) problems.push(`Missing file: ${path}`);
}
for (const root of ['package.json', 'vite.config.js', 'index.html', 'eslint.config.js']) {
  if (doc.includes(root) && !existsSync(root)) problems.push(`Missing file: ${root}`);
}

// 2. Mapping-table rows: | Topic | Subtopic | Feature | `Component` | `path` | Explanation |
let rows = 0;
for (const line of doc.split('\n')) {
  if (!line.startsWith('|')) continue;
  const cells = line.split('|').slice(1, -1).map((cell) => cell.trim());
  if (cells.length !== 6) continue;
  const fileMatch = cells[4].match(pathPattern);
  if (!fileMatch) continue;
  rows += 1;
  const sources = fileMatch.filter(existsSync).map((file) => readFileSync(file, 'utf8')).join('\n');
  const identifiers = [...cells[3].matchAll(/`([^`]+)`/g)].map((m) => m[1]);
  for (const identifier of identifiers) {
    // `useState` / `Route path="*"` / `cart.items` → check the meaningful token(s)
    const tokens = identifier.split(/[\s.()<>/=+,'"*]+/).filter((t) => /^[A-Za-z_$][\w$]*$/.test(t));
    for (const token of tokens) {
      if (!sources.includes(token)) problems.push(`Row "${cells[1]}": "${token}" not found in ${fileMatch.join(', ')}`);
    }
  }
}

console.log(`[check-concept-map] ${paths.length} paths and ${rows} mapping rows checked.`);
if (problems.length) {
  console.error(problems.map((p) => `  ✗ ${p}`).join('\n'));
  process.exit(1);
}
console.log('[check-concept-map] ✓ every path exists and every mapped identifier is present in its file.');
