// Copies the catalogue in src/data into public/api so Vite serves it as a mock REST API:
//   GET /api/products.json   GET /api/categories.json
// Runs automatically before `npm run dev` and `npm run build` (see "predev"/"prebuild").
import { mkdir, copyFile } from 'node:fs/promises';

const files = ['products.json', 'categories.json'];
await mkdir('public/api', { recursive: true });
await Promise.all(files.map((file) => copyFile(`src/data/${file}`, `public/api/${file}`)));
console.log(`[sync-api] copied ${files.join(', ')} → public/api/`);
