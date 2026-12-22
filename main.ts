import { copyFileSync, mkdirSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { extname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';

const root = fileURLToPath(new URL('.', import.meta.url));
const output = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
const caps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

function copyTree(source: string, destination: string): void {
  mkdirSync(destination, { recursive: true });
  const entries = readdirSync(source, { withFileTypes: true }).sort((a, b) => a.name.localeCompare(b.name));
  for (const entry of entries) {
    const from = join(source, entry.name);
    const to = join(destination, entry.name);
    if (entry.isDirectory()) copyTree(from, to);
    else if (entry.isFile()) copyFileSync(from, to);
  }
}

function assertInputs(): void {
  const game = join(root, 'game');
  const shots = join(root, 'screenshots');
  const screenshotFiles = readdirSync(shots).filter((name) => !name.startsWith('.'));
  if (screenshotFiles.length < 3 || screenshotFiles.length > caps.screenshots.max) {
    throw new Error('screenshots/ must contain three or four captures.');
  }
  for (const name of screenshotFiles) {
    const file = join(shots, name);
    const bytes = statSync(file).size;
    const ext = extname(name).toLowerCase();
    if (!statSync(file).isFile() || !['.png', '.jpg', '.jpeg'].includes(ext)) {
      throw new Error('Only regular PNG or JPEG captures belong in screenshots/.');
    }
    if (bytes > caps.screenshots.max_bytes) {
      throw new Error(name + ' exceeds the 256 KiB screenshot limit.');
    }
  }
  if (statSync(join(game, 'index.html')).size > 1048576) {
    throw new Error('game/index.html exceeds its 1 MiB limit.');
  }
}

assertInputs();
mkdirSync(output, { recursive: true });
copyTree(join(root, 'game'), join(output, 'game'));
copyTree(join(root, 'screenshots'), join(output, 'screenshots'));
writeFileSync(join(output, 'dossier.json'), buildDossier(output, caps));
console.log("The Tidekeeper's Observatory entry packaged.");
