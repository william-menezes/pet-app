#!/usr/bin/env node
// Gate FR-048A (spec 005, T033/T045): nenhum codigo real de tag e nenhum QR legivel em arquivo versionado
// ou em dist/faro. Roda com `npm run check:landing-codes`.
//
// Regras:
//  1. QR legivel (jsQR) em toda imagem rastreada (e em toda imagem de public/) e em quadros de todo video de
//     public/: reprova.
//  2. Com o lote presente (tools/tag-generator/lote*/codes.txt, so na maquina do William): qualquer codigo do
//     lote em arquivo de texto rastreado ou em dist/faro reprova.
//  3. Sem o lote (CI): nao ha como saber qual codigo e real. O padrao (codigo com digito Luhn mod 32 valido)
//     so reprova dentro de public/, onde nenhum codigo, nem sintetico, tem motivo de existir. No resto do
//     repositorio ha centenas de codigos sinteticos validos (testes, specs, telas): so a contagem e informada.
//  4. EXCECAO (decisao de 2026-12-06, docs/decisoes-pivo.md "Codigo queimado do lote-001"): as imagens
//     public/landing/tag-*.{avif,webp,jpg} sao ignoradas pelo leitor de QR e pela busca de codigo. A excecao e
//     por ARQUIVO, nunca por valor de codigo. A producao so sai com o codigo dessa foto anulado (void).
//
// NUNCA imprime um codigo, nem o conteudo de um QR: so caminhos e contagens.
import { spawnSync } from 'node:child_process';
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { dirname, join, relative, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import jsQR from 'jsqr';

const here = dirname(fileURLToPath(import.meta.url));
const ALPHABET = '0123456789ABCDEFGHJKMNPQRSTVWXYZ';
const CB = '[0-9A-HJKMNP-TV-Za-hjkmnp-tv-z]'; // Crockford, sem I, L, O, U

/** Excecao pontual do codigo queimado: so estes arquivos, por caminho. */
export const TAG_PHOTO_EXCEPTION = /^public\/landing\/tag-[^/]*\.(avif|webp|jpg)$/;

const IMAGE_EXT = /\.(png|jpe?g|webp|avif|gif|bmp|ico)$/i;
const VIDEO_EXT = /\.(mp4|webm|mov|m4v)$/i;
const BINARY_EXT = /\.(png|jpe?g|webp|avif|gif|bmp|ico|mp4|webm|mov|m4v|woff2?|ttf|otf|pdf|zip|gz|br|wasm|pptx?|docx?|xlsx?)$/i;
const MAX_TEXT_BYTES = 8 * 1024 * 1024;

export function luhnMod32Check(payload) {
  let factor = 2;
  let total = 0;
  for (const ch of [...payload.toUpperCase()].reverse()) {
    const addend = factor * ALPHABET.indexOf(ch);
    factor = factor === 2 ? 1 : 2;
    total += Math.floor(addend / 32) + (addend % 32);
  }
  return ALPHABET[(32 - (total % 32)) % 32];
}

export function isValidTagCode(code) {
  const c = code.toUpperCase();
  return c.length === 9 && [...c].every((ch) => ALPHABET.includes(ch)) && luhnMod32Check(c.slice(0, 8)) === c[8];
}

// ---------------------------------------------------------------- texto

const display = (c) => `${c.slice(0, 4)}-${c.slice(4, 8)}-${c.slice(8)}`;

/** Regex (sem flag g) que acha qualquer codigo do conjunto, em 5 formas. Nunca devolve o valor ao chamador. */
export function buildLoteMatcher(codes) {
  const forms = new Set();
  for (const raw of codes) {
    const c = raw.toUpperCase();
    forms.add(c);
    forms.add(display(c));
    forms.add(`${c.slice(0, 4)} ${c.slice(4, 8)} ${c.slice(8)}`);
    forms.add(c.slice(0, 8));
    forms.add(`${c.slice(0, 4)}-${c.slice(4, 8)}`);
  }
  if (forms.size === 0) return null;
  return new RegExp(`(?<![0-9A-Za-z])(?:${[...forms].join('|')})(?![0-9A-Za-z])`, 'i');
}

/** Quantos codigos do lote aparecem no texto (so a contagem). */
export function countLoteHits(text, matcher) {
  if (!matcher) return 0;
  const g = new RegExp(matcher.source, 'gi');
  let n = 0;
  while (g.exec(text)) n++;
  return n;
}

const PATTERN_DISPLAY = new RegExp(`(?<![0-9A-Za-z])(${CB}{4})-(${CB}{4})-(${CB})(?![0-9A-Za-z])`, 'g');
const PATTERN_URL = new RegExp(`TAGFARO\\.COM\\.BR/(${CB}{9})(?![0-9A-Za-z])`, 'gi');

/** Quantos trechos no formato de codigo de tag com digito verificador valido (so a contagem). */
export function countPatternHits(text) {
  let n = 0;
  for (const m of text.matchAll(PATTERN_DISPLAY)) if (isValidTagCode(m[1] + m[2] + m[3])) n++;
  for (const m of text.matchAll(PATTERN_URL)) if (isValidTagCode(m[1])) n++;
  return n;
}

// ---------------------------------------------------------------- QR

const FFMPEG = process.env.FFMPEG || 'ffmpeg';
const FFPROBE = process.env.FFPROBE || 'ffprobe';

export function toolsAvailable() {
  const a = spawnSync(FFMPEG, ['-version'], { encoding: 'utf8' });
  const b = spawnSync(FFPROBE, ['-version'], { encoding: 'utf8' });
  return a.status === 0 && b.status === 0;
}

function dims(file) {
  const r = spawnSync(FFPROBE, ['-v', 'error', '-select_streams', 'v:0', '-show_entries', 'stream=width,height', '-of', 'csv=s=x:p=0', file], { encoding: 'utf8' });
  const m = /^(\d+)x(\d+)/.exec((r.stdout || '').trim());
  return r.status === 0 && m ? [Number(m[1]), Number(m[2])] : null;
}

function rawFrames(file, w, h, vf) {
  const r = spawnSync(FFMPEG, ['-v', 'error', '-i', file, '-vf', `${vf}scale=${w}:${h}:flags=bicubic,format=rgba`, '-f', 'rawvideo', '-'], { maxBuffer: 1 << 30 });
  if (r.status !== 0) return null;
  const size = w * h * 4;
  const out = [];
  for (let o = 0; o + size <= r.stdout.length; o += size) out.push(r.stdout.subarray(o, o + size));
  return out;
}

const WINDOW = 900;
const STEP = 600;

/** Procura QR nos quadros; devolve {hits, empty}: `empty` e o falso positivo de payload vazio (ignorado). */
function scanRgba(buf, w, h) {
  const px = new Uint8ClampedArray(buf.buffer, buf.byteOffset, buf.length);
  const tryWin = (x0, y0, ww, hh) => {
    let data;
    if (x0 === 0 && y0 === 0 && ww === w && hh === h) data = px;
    else {
      data = new Uint8ClampedArray(ww * hh * 4);
      for (let y = 0; y < hh; y++) data.set(px.subarray(((y0 + y) * w + x0) * 4, ((y0 + y) * w + x0 + ww) * 4), y * ww * 4);
    }
    return jsQR(data, ww, hh, { inversionAttempts: 'attemptBoth' });
  };
  let empty = 0;
  const xs = w <= WINDOW ? [0] : range(w - WINDOW, STEP);
  const ys = h <= WINDOW ? [0] : range(h - WINDOW, STEP);
  for (const y0 of ys) {
    for (const x0 of xs) {
      const q = tryWin(x0, y0, Math.min(WINDOW, w), Math.min(WINDOW, h));
      if (q) {
        if (q.data && q.data.length > 0) return { hit: true, empty };
        empty++;
      }
    }
  }
  return { hit: false, empty };
}

function range(last, step) {
  const r = [];
  for (let v = 0; v < last; v += step) r.push(v);
  r.push(last);
  return r;
}

const MAX_SIDE = 4000;

/** true se algum QR legivel (payload nao vazio) aparece na imagem/video, em escalas 0,5, 1 e 2. */
export function fileHasReadableQr(file, { video = false } = {}) {
  const d = dims(file);
  if (!d) throw new Error(`nao consegui ler as dimensoes de ${file}`);
  // Ampliar 2x so ajuda imagem pequena; em imagem grande so custa tempo (um QR nela ja tem muitos pixels).
  const scales = video || Math.max(d[0], d[1]) > 1200 ? [0.5, 1] : [0.5, 1, 2];
  let empties = 0;
  for (const s of scales) {
    const w = Math.max(32, Math.round(d[0] * s));
    const h = Math.max(32, Math.round(d[1] * s));
    if (Math.max(w, h) > MAX_SIDE) continue;
    const frames = rawFrames(file, w, h, video ? 'fps=3,' : '');
    if (!frames) throw new Error(`ffmpeg nao decodificou ${file}`);
    for (const f of frames) {
      const r = scanRgba(f, w, h);
      empties += r.empty;
      if (r.hit) return { hit: true, empties };
    }
  }
  return { hit: false, empties };
}

// ---------------------------------------------------------------- arquivos

const posix = (p) => p.split(sep).join('/');

function walk(dir, root, out = []) {
  for (const e of readdirSync(dir, { withFileTypes: true })) {
    if (e.name === 'node_modules' || e.name === '.git') continue;
    const full = join(dir, e.name);
    if (e.isDirectory()) walk(full, root, out);
    else out.push(posix(relative(root, full)));
  }
  return out;
}

function listFiles(root) {
  const tracked = existsSync(join(root, '.git'))
    ? spawnSync('git', ['ls-files', '-z'], { cwd: root, encoding: 'utf8', maxBuffer: 1 << 28 }).stdout.split('\0').filter(Boolean)
    : null;
  const all = tracked ?? walk(root, root);
  const set = new Set(all);
  // Imagens e videos de public/ contam mesmo antes do `git add`.
  if (tracked && existsSync(join(root, 'public'))) for (const f of walk(join(root, 'public'), root)) set.add(f);
  return [...set].filter((f) => existsSync(join(root, f)));
}

function loadLote(root, explicit) {
  const files = [...explicit];
  const base = join(root, 'tools', 'tag-generator');
  if (!explicit.length && existsSync(base)) {
    for (const d of readdirSync(base, { withFileTypes: true })) {
      const f = join(base, d.name, 'codes.txt');
      if (d.isDirectory() && /^lote/i.test(d.name) && existsSync(f)) files.push(f);
    }
  }
  const codes = new Set();
  for (const f of files) {
    for (const line of readFileSync(f, 'utf8').split(/\r?\n/)) {
      const c = line.trim().toUpperCase();
      if (!c) continue;
      if (!isValidTagCode(c)) throw new Error(`${posix(relative(root, f))}: linha que nao e um codigo valido (formato inesperado)`);
      codes.add(c);
    }
  }
  return { files: files.length, codes: [...codes] };
}

function* textFiles(root, rels) {
  for (const rel of rels) {
    if (BINARY_EXT.test(rel) || TAG_PHOTO_EXCEPTION.test(rel)) continue;
    if (/^tools\/tag-generator\/lote[^/]*\//i.test(rel)) continue; // o proprio lote (ja fora do git)
    const full = join(root, rel);
    const st = statSync(full);
    if (!st.isFile() || st.size > MAX_TEXT_BYTES) continue;
    const buf = readFileSync(full);
    if (buf.subarray(0, 8000).includes(0)) continue;
    yield [rel, buf.toString('utf8')];
  }
}

// ---------------------------------------------------------------- execucao

export function runGate({ root, codesFiles = [], noLote = false, log = console.log }) {
  const failures = [];
  const files = listFiles(root);
  const lote = noLote ? { files: 0, codes: [] } : loadLote(root, codesFiles);
  const matcher = buildLoteMatcher(lote.codes);

  // 1. QR legivel
  if (!toolsAvailable()) {
    throw new Error('ffmpeg/ffprobe nao encontrados (defina FFMPEG e FFPROBE ou instale no PATH): o leitor de QR nao pode ser pulado');
  }
  const images = files.filter((f) => IMAGE_EXT.test(f));
  const videos = files.filter((f) => VIDEO_EXT.test(f) && f.startsWith('public/'));
  let skipped = 0;
  let scannedImages = 0;
  let scannedVideos = 0;
  let empties = 0;
  for (const rel of images) {
    if (TAG_PHOTO_EXCEPTION.test(rel)) { skipped++; continue; }
    const r = fileHasReadableQr(join(root, rel));
    scannedImages++;
    empties += r.empties;
    if (r.hit) failures.push(`QR legivel na imagem ${rel}`);
  }
  for (const rel of videos) {
    const r = fileHasReadableQr(join(root, rel), { video: true });
    scannedVideos++;
    empties += r.empties;
    if (r.hit) failures.push(`QR legivel em quadro do video ${rel}`);
  }
  log(`QR: ${scannedImages} imagens e ${scannedVideos} videos varridos, ${skipped} imagem(ns) da excecao da foto da tag ignorada(s), ${empties} falso(s) positivo(s) de payload vazio ignorado(s)`);

  // 2/3. codigo em texto
  const dist = join(root, 'dist', 'faro');
  const distFiles = existsSync(dist) ? walk(dist, root) : [];
  let nText = 0;
  let loteHits = 0;
  let patternAll = 0;
  let patternPublic = 0;
  const scanText = (rel, text) => {
    nText++;
    if (matcher) {
      const n = countLoteHits(text, matcher);
      if (n) { loteHits += n; failures.push(`${n} codigo(s) do lote em ${rel}`); }
    } else {
      const n = countPatternHits(text);
      patternAll += n;
      if (n && rel.startsWith('public/')) {
        patternPublic += n;
        failures.push(`${n} trecho(s) no formato de codigo de tag valido em ${rel}`);
      }
    }
  };
  for (const [rel, text] of textFiles(root, files)) scanText(rel, text);
  for (const [rel, text] of textFiles(root, distFiles)) scanText(rel, text);
  if (matcher) {
    log(`Texto: ${lote.codes.length} codigos do lote (${lote.files} arquivo(s)), 5 formas cada; ${nText} arquivos de texto varridos (${files.length} rastreados/publicos + ${distFiles.length} em dist/faro${distFiles.length ? '' : ' [dist/faro ausente: rode npm run build]'}): ${loteHits} ocorrencia(s)`);
  } else {
    log(`Texto: sem lote nesta maquina (modo CI): ${nText} arquivos varridos; trechos no formato de codigo com digito valido: ${patternAll} no total (sinteticos de testes/specs/telas, so informativo), ${patternPublic} em public/ (reprova)`);
  }
  return failures;
}

function parseArgs(argv) {
  const o = { root: resolve(here, '..', '..'), codesFiles: [], noLote: false };
  for (let i = 0; i < argv.length; i++) {
    if (argv[i] === '--root') o.root = resolve(argv[++i]);
    else if (argv[i] === '--codes') o.codesFiles.push(resolve(argv[++i]));
    else if (argv[i] === '--no-lote') o.noLote = true;
  }
  return o;
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  try {
    const failures = runGate(parseArgs(process.argv.slice(2)));
    if (failures.length) {
      console.error('check:landing-codes: REPROVADO');
      for (const f of failures) console.error(`  - ${f}`);
      process.exit(1);
    }
    console.log('check:landing-codes: ok');
  } catch (e) {
    console.error(`check:landing-codes: erro: ${e.message}`);
    process.exit(2);
  }
}
