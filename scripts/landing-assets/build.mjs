#!/usr/bin/env node
/**
 * Gera a mídia da landing (public/landing/) a partir dos originais em design/landing/ (fora do git).
 * Lista, formatos e tetos: specs/005-landing-page/research.md R7 e contracts/routes-and-assets.contract.md §3.
 *
 * Uso:   node scripts/landing-assets/build.mjs [--force]
 * Env:   FFMPEG e FFPROBE (caminho dos executáveis); sem elas, usa o PATH.
 *
 * Repetível: cada saída que já existe e é mais nova que a origem e que este script é pulada (use --force para
 * refazer). Além disso, os comandos são determinísticos (sem metadados, threads fixas), então refazer com os
 * mesmos originais dá os mesmos bytes. Só lê a foto da tag aprovada (tag-frente-verso.jpg); nunca o mockup antigo.
 */
import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, statSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..');
const FFMPEG = process.env.FFMPEG || 'ffmpeg';
const FFPROBE = process.env.FFPROBE || 'ffprobe';
const force = process.argv.includes('--force');

const VIDEO_SRC = join(root, 'design', 'landing', 'caramelo-loop-v2.mp4');
const PHOTO_SRC = join(root, 'design', 'landing', 'caramelo-retrato.jpg');
const TAG_SRC = join(root, 'design', 'landing', 'tag-frente-verso.jpg');
/** Origem dos vídeos: o original com o fim fundido no primeiro quadro (ver makeLoopSource). */
const LOOP_SRC = join(root, 'design', 'landing', '.caramelo-loop-v2-seam.mkv');
const OUT = join(root, 'public', 'landing');
const SELF = fileURLToPath(import.meta.url);
const selfTime0 = statSync(SELF).mtimeMs;

const KB = 1000;
const MB = 1000 * 1000;

/** Opções comuns: sem metadados, saída reproduzível. */
const BASE = ['-hide_banner', '-loglevel', 'error', '-y'];
const OUT_OPTS = ['-map_metadata', '-1', '-fflags', '+bitexact', '-flags:v', '+bitexact'];
const THREADS = ['-threads', '1'];

/** @type {{file: string, src: string, ceiling: number, args: string[], video?: boolean}[]} */
const jobs = [];

// Quadro 0 do vídeo, em 16:9, nas três larguras e três formatos.
for (const w of [720, 1080, 1280]) {
  const h = Math.round((w * 9) / 16);
  const scale = `scale=${w}:${h}:flags=lanczos`;
  jobs.push({
    file: `hero-poster-${w}.avif`,
    src: VIDEO_SRC,
    ceiling: w === 720 ? 90 * KB : 200 * KB,
    args: ['-frames:v', '1', '-vf', scale, '-c:v', 'libaom-av1', '-crf', '24', '-cpu-used', '4', '-still-picture', '1', '-pix_fmt', 'yuv420p', ...THREADS],
  });
  jobs.push({
    file: `hero-poster-${w}.webp`,
    src: VIDEO_SRC,
    ceiling: 200 * KB,
    args: ['-frames:v', '1', '-vf', scale, '-c:v', 'libwebp', '-quality', '88', '-compression_level', '6', ...THREADS],
  });
  jobs.push({
    file: `hero-poster-${w}.jpg`,
    src: VIDEO_SRC,
    ceiling: 250 * KB,
    args: ['-frames:v', '1', '-vf', scale, '-c:v', 'mjpeg', '-q:v', '2', '-pix_fmt', 'yuvj420p', ...THREADS],
  });
}

// Prévia de link: quadro 0 escalado para 1200 px e recortado a 630 de altura (y=22: não corta orelhas nem a tag).
jobs.push({
  file: 'og-caramelo.jpg',
  src: VIDEO_SRC,
  ceiling: 200 * KB,
  args: ['-frames:v', '1', '-vf', 'scale=1200:675:flags=lanczos,crop=1200:630:0:22', '-c:v', 'mjpeg', '-q:v', '2', '-pix_fmt', 'yuvj420p', ...THREADS],
});

// Foto da demonstração (800 px de largura).
jobs.push({
  file: 'pacoca-demo.webp',
  src: PHOTO_SRC,
  ceiling: 120 * KB,
  args: ['-frames:v', '1', '-vf', 'scale=800:-2:flags=lanczos', '-c:v', 'libwebp', '-quality', '86', '-compression_level', '6', ...THREADS],
});

// Chamada final, a partir do retrato.
for (const w of [640, 1080]) {
  const scale = `scale=${w}:-2:flags=lanczos`;
  jobs.push({
    file: `cta-caramelo-${w}.avif`,
    src: PHOTO_SRC,
    ceiling: w === 640 ? 150 * KB : 300 * KB,
    args: ['-frames:v', '1', '-vf', scale, '-c:v', 'libaom-av1', '-crf', '24', '-cpu-used', '4', '-still-picture', '1', '-pix_fmt', 'yuv420p', ...THREADS],
  });
  jobs.push({
    file: `cta-caramelo-${w}.webp`,
    src: PHOTO_SRC,
    ceiling: 300 * KB,
    args: ['-frames:v', '1', '-vf', scale, '-c:v', 'libwebp', '-quality', '84', '-compression_level', '6', ...THREADS],
  });
  jobs.push({
    file: `cta-caramelo-${w}.jpg`,
    src: PHOTO_SRC,
    ceiling: 400 * KB,
    args: ['-frames:v', '1', '-vf', scale, '-c:v', 'mjpeg', '-q:v', '3', '-pix_fmt', 'yuvj420p', ...THREADS],
  });
}

// Foto da tag (frente e verso), 2400x1792 na origem. Razão preservada, sem recorte; alturas pares (yuv420).
// Tetos AVIF fixados pela spec (T044); WebP e JPG ~1,5x e ~2x o AVIF.
const TAG_SIZES = [
  { w: 640, h: 478, avif: 60 * KB, webp: 90 * KB, jpg: 120 * KB },
  { w: 1080, h: 806, avif: 120 * KB, webp: 180 * KB, jpg: 240 * KB },
  { w: 1600, h: 1194, avif: 200 * KB, webp: 300 * KB, jpg: 400 * KB },
];
for (const { w, h, avif, webp, jpg } of TAG_SIZES) {
  const scale = `scale=${w}:${h}:flags=lanczos`;
  jobs.push({
    file: `tag-${w}.avif`,
    src: TAG_SRC,
    ceiling: avif,
    args: ['-frames:v', '1', '-vf', scale, '-c:v', 'libaom-av1', '-crf', '20', '-cpu-used', '4', '-still-picture', '1', '-pix_fmt', 'yuv420p', ...THREADS],
  });
  jobs.push({
    file: `tag-${w}.webp`,
    src: TAG_SRC,
    ceiling: webp,
    args: ['-frames:v', '1', '-vf', scale, '-c:v', 'libwebp', '-quality', '90', '-compression_level', '6', ...THREADS],
  });
  jobs.push({
    file: `tag-${w}.jpg`,
    src: TAG_SRC,
    ceiling: jpg,
    args: ['-frames:v', '1', '-vf', scale, '-c:v', 'mjpeg', '-q:v', '2', '-pix_fmt', 'yuvj420p', ...THREADS],
  });
}

// Vídeos sem áudio, com +faststart. Quadros em H.264/VP9; 720 e 1080 de largura.
for (const w of [720, 1080]) {
  const ceiling = w === 720 ? 1.5 * MB : 3 * MB;
  const scale = `scale=${w}:-2:flags=lanczos`;
  jobs.push({
    file: `hero-loop-${w}.mp4`,
    src: LOOP_SRC,
    ceiling,
    video: true,
    args: ['-an', '-vf', scale, '-c:v', 'libx264', '-preset', 'slow', '-crf', '21', '-profile:v', 'high', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', ...THREADS],
  });
  jobs.push({
    file: `hero-loop-${w}.webm`,
    src: LOOP_SRC,
    ceiling,
    video: true,
    args: ['-an', '-vf', scale, '-c:v', 'libvpx-vp9', '-b:v', '0', '-crf', '30', '-deadline', 'good', '-cpu-used', '2', '-row-mt', '0', '-pix_fmt', 'yuv420p', ...THREADS],
  });
}

function run(cmd, args) {
  const r = spawnSync(cmd, args, { encoding: 'utf8' });
  if (r.error) {
    throw new Error(`Não consegui rodar "${cmd}" (${r.error.message}). Defina FFMPEG/FFPROBE ou ponha o ffmpeg no PATH.`);
  }
  if (r.status !== 0) {
    throw new Error(`${cmd} saiu com código ${r.status}\n${r.stderr}`);
  }
  return r.stdout;
}

function fmt(bytes) {
  return bytes >= MB ? `${(bytes / MB).toFixed(2)} MB` : `${(bytes / KB).toFixed(1)} KB`;
}

/**
 * Fim do vídeo fundido no primeiro quadro. O último quadro do original difere do primeiro (SSIM 0,89 contra 0,987
 * entre quadros vizinhos), então a emenda do laço dava salto. Aqui os últimos 7 quadros (~290 ms) se misturam
 * linearmente com o quadro 0 parado: o clipe termina exatamente no quadro 0 e o laço fecha sem salto. Intermediário
 * sem perdas (FFV1), sem áudio, 24 fps: determinístico.
 */
const SEAM_FRAMES = 7;
function makeLoopSource() {
  if (!force && existsSync(LOOP_SRC) && statSync(LOOP_SRC).mtimeMs > Math.max(statSync(VIDEO_SRC).mtimeMs, selfTime0)) return;
  const total = Number(
    run(FFPROBE, ['-v', 'error', '-count_frames', '-select_streams', 'v', '-show_entries', 'stream=nb_read_frames', '-of', 'csv=p=0', VIDEO_SRC]).trim(),
  );
  const cut = total - SEAM_FRAMES;
  const n = SEAM_FRAMES - 1;
  const graph =
    '[0:v]fps=24,split=3[m][t][s];' +
    `[m]trim=end_frame=${cut},setpts=PTS-STARTPTS[m2];` +
    `[t]trim=start_frame=${cut},setpts=PTS-STARTPTS[t2];` +
    `[s]trim=end_frame=1,loop=loop=${n}:size=1,setpts=PTS-STARTPTS[s2];` +
    `[t2][s2]blend=all_expr='A*(1-N/${n})+B*(N/${n})'[t3];` +
    '[m2][t3]concat=n=2:v=1:a=0[v]';
  run(FFMPEG, [...BASE, '-i', VIDEO_SRC, '-filter_complex', graph, '-map', '[v]', '-an', '-map_metadata', '-1', '-fflags', '+bitexact', '-c:v', 'ffv1', '-level', '3', ...THREADS, LOOP_SRC]);
  console.log(`Fim do vídeo fundido no primeiro quadro (${SEAM_FRAMES} quadros).`);
}

for (const src of [VIDEO_SRC, PHOTO_SRC, TAG_SRC]) {
  if (!existsSync(src)) {
    console.error(`Original ausente: ${src}`);
    process.exit(1);
  }
}
mkdirSync(OUT, { recursive: true });

const selfTime = selfTime0;
makeLoopSource();
let failed = false;
let skipped = 0;
let built = 0;

for (const job of jobs) {
  const out = join(OUT, job.file);
  const fresh = existsSync(out) && statSync(out).mtimeMs > Math.max(statSync(job.src).mtimeMs, selfTime);
  if (fresh && !force) {
    skipped++;
  } else {
    run(FFMPEG, [...BASE, '-i', job.src, ...OUT_OPTS, ...job.args, out]);
    built++;
  }
  const size = statSync(out).size;
  const ok = size <= job.ceiling;
  if (!ok) failed = true;
  console.log(`${ok ? 'ok  ' : 'FALHA'} ${job.file.padEnd(26)} ${fmt(size).padStart(10)} / teto ${fmt(job.ceiling)}`);
}

// Nenhum vídeo pode ter trilha de áudio.
for (const job of jobs.filter((j) => j.video)) {
  const out = join(OUT, job.file);
  const streams = run(FFPROBE, ['-v', 'error', '-show_entries', 'stream=codec_type', '-of', 'csv=p=0', out])
    .split(/\r?\n/)
    .map((s) => s.trim())
    .filter(Boolean);
  if (streams.includes('audio')) {
    failed = true;
    console.log(`FALHA ${job.file}: tem trilha de áudio`);
  }
}

console.log(`\n${built} gerado(s), ${skipped} pulado(s).`);
if (failed) {
  console.error('Algum arquivo passou do teto ou tem áudio.');
  process.exit(1);
}
