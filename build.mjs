import { cpSync, existsSync, mkdirSync, rmSync } from 'node:fs';

const outDir = 'dist';
const entries = ['index.html', 'css', 'js', 'assets'];

if (!existsSync('index.html')) {
  console.error('Error: index.html not found in project root.');
  process.exit(1);
}

rmSync(outDir, { recursive: true, force: true });
mkdirSync(outDir, { recursive: true });

for (const entry of entries) {
  if (existsSync(entry)) {
    cpSync(entry, `${outDir}/${entry}`, { recursive: true });
  }
}

console.log(`Built static site into ${outDir}/`);
