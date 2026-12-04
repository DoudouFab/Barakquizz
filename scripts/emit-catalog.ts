import fs from 'fs';
import path from 'path';
import { getCatalogSummary } from '../shared/questionEngine';

const distDir = path.resolve(process.cwd(), 'dist');
if (!fs.existsSync(distDir)) {
  fs.mkdirSync(distDir, { recursive: true });
}

const summary = getCatalogSummary(0, 3000);
fs.writeFileSync(
  path.join(distDir, 'catalog.json'),
  JSON.stringify(summary),
  'utf8'
);
fs.writeFileSync(path.join(distDir, '.nojekyll'), '', 'utf8');
console.log(`[ApéroQuiz] Static catalog.json emitted (${summary.totalCount} questions).`);
