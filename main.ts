// Pulau Rimba — main.ts
// Program penyerahan entry: menyalin game/ + screenshots/ ke /output (atau
// MAKEFUN_OUTPUT_DIR di luar grader) lalu menulis /output/dossier.json
// dengan buildDossier dari vendor/makefun-game.ts. Node 22, stdlib saja.
import { buildDossier } from './vendor/makefun-game.ts';
import { cpSync, existsSync, mkdirSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const REPO_ROOT = dirname(fileURLToPath(import.meta.url));
const OUT_DIR = process.env.MAKEFUN_OUTPUT_DIR || '/output';

function clearContents(dir: string): void {
  // Hapus isi direktori saja, jangan pernah direktori itu sendiri:
  // mount grader bisa menolak penghapusan direktori output.
  if (!existsSync(dir)) {
    mkdirSync(dir, { recursive: true });
    return;
  }
  for (const name of readdirSync(dir)) {
    rmSync(join(dir, name), { recursive: true, force: true });
  }
}

function copyTree(src: string, dest: string): void {
  mkdirSync(dest, { recursive: true });
  cpSync(src, dest, { recursive: true, dereference: true });
}

function main(): void {
  clearContents(OUT_DIR);
  copyTree(join(REPO_ROOT, 'game'), join(OUT_DIR, 'game'));
  copyTree(join(REPO_ROOT, 'screenshots'), join(OUT_DIR, 'screenshots'));
  const dossier = buildDossier(OUT_DIR, {
    text_max_bytes: 163840,
    screenshots: { max: 4, max_bytes: 262144 },
    game_max_files: 993,
    game_max_bytes: 50331648,
    game_path_max_bytes: 1000,
  });
  writeFileSync(join(OUT_DIR, 'dossier.json'), dossier);
  console.log('Pulau Rimba: wrote ' + OUT_DIR + '/dossier.json (' + dossier.length + ' bytes)');
}

main();
