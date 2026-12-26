import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';

const envPath = resolve(process.cwd(), '.env');
const targetPath = resolve(process.cwd(), 'src/environments/environment.ts');

let apiBaseUrl = 'http://localhost:8080/api';

if (existsSync(envPath)) {
  const lines = readFileSync(envPath, 'utf8').split(/\r?\n/);
  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (!line || line.startsWith('#')) continue;
    const eqIndex = line.indexOf('=');
    if (eqIndex === -1) continue;
    const key = line.slice(0, eqIndex).trim();
    const value = line.slice(eqIndex + 1).trim().replace(/^['"]|['"]$/g, '');
    if (key === 'API_BASE_URL' && value) {
      apiBaseUrl = value;
    }
  }
}

mkdirSync(dirname(targetPath), { recursive: true });
writeFileSync(
  targetPath,
  `// Auto-generated from .env by scripts/set-env.mjs\nexport const environment = {\n  apiBaseUrl: '${apiBaseUrl.replace(/'/g, "\\'")}',\n};\n`,
  'utf8'
);
