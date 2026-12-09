// Controle do gate FR-048A (spec 005, T045). Usa so QR e codigos SINTETICOS: nenhum codigo real do lote entra aqui.
// O QR abaixo (PNG de 1,5 KB) foi gerado uma vez com ffmpeg a partir de um texto sem sentido; ver QR_PNG_BASE64.
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { copyFileSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';

import { isValidTagCode, luhnMod32Check, TAG_PHOTO_EXCEPTION, toolsAvailable } from './check-landing-codes.mjs';

const here = dirname(fileURLToPath(import.meta.url));
const repo = join(here, '..', '..');
const needTools = toolsAvailable() ? false : 'ffmpeg/ffprobe ausentes';

const QR_PNG_BASE64 =
  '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';;

const gate = (root, extra = []) => spawnSync(process.execPath, ['--disable-warning=MODULE_TYPELESS_PACKAGE_JSON', join(here, 'check-landing-codes.mjs'), '--root', root, ...extra], { encoding: 'utf8' });
const tmpRoot = () => mkdtempSync(join(tmpdir(), 'landing-codes-'));
const put = (root, rel, data) => {
  const f = join(root, ...rel.split('/'));
  mkdirSync(dirname(f), { recursive: true });
  writeFileSync(f, data);
  return f;
};
const synthetic = (body) => body + luhnMod32Check(body);
const withRoot = (fn) => () => {
  const root = tmpRoot();
  try { fn(root); } finally { rmSync(root, { recursive: true, force: true }); }
};

test('Luhn mod 32 do gate bate com os vetores sinteticos versionados', () => {
  const v = JSON.parse(readFileSync(join(repo, 'specs', '003-tag-qr', 'contracts', 'tag-code.vectors.json'), 'utf8'));
  for (const c of v.valid) assert.equal(isValidTagCode(c.code), true, 'vetor valido recusado');
  const c = synthetic('0123ABCD');
  assert.equal(isValidTagCode(c), true);
  assert.equal(isValidTagCode(c.slice(0, 8) + (c.endsWith('0') ? '1' : '0')), false);
});

test('a excecao e por arquivo: so public/landing/tag-*.{avif,webp,jpg}', () => {
  for (const ok of ['public/landing/tag-640.avif', 'public/landing/tag-1080.webp', 'public/landing/tag-1600.jpg']) assert.equal(TAG_PHOTO_EXCEPTION.test(ok), true, ok);
  for (const bad of ['public/landing/tag-1600.png', 'public/landing/outra-tag-640.jpg', 'public/tag-640.jpg', 'public/landing/x/tag-640.jpg', 'src/tag-640.jpg', 'public/landing/hero-poster-720.jpg']) {
    assert.equal(TAG_PHOTO_EXCEPTION.test(bad), false, bad);
  }
});

test('controle: imagem com QR sintetico REPROVA', { skip: needTools }, withRoot((root) => {
  put(root, 'public/landing/qualquer.png', Buffer.from(QR_PNG_BASE64, 'base64'));
  const r = gate(root, ['--no-lote']);
  assert.equal(r.status, 1, r.stdout + r.stderr);
  assert.match(r.stderr, /QR legivel na imagem public\/landing\/qualquer\.png/);
}));

test('controle: QR em imagem fora da excecao (png de tag-*, ou tag-* fora de public/landing) REPROVA', { skip: needTools }, withRoot((root) => {
  put(root, 'public/landing/tag-1600.png', Buffer.from(QR_PNG_BASE64, 'base64'));
  assert.equal(gate(root, ['--no-lote']).status, 1);
  rmSync(join(root, 'public'), { recursive: true });
  put(root, 'src/tag-1600.png', Buffer.from(QR_PNG_BASE64, 'base64'));
  assert.equal(gate(root, ['--no-lote']).status, 1);
}));

test('controle: public/landing/tag-*.jpg com QR sintetico PASSA (excecao da foto da tag) e o QR e mesmo legivel fora dela', { skip: needTools }, withRoot((root) => {
  const png = put(root, 'tmp-fonte/q.png', Buffer.from(QR_PNG_BASE64, 'base64'));
  const jpg = join(root, 'tmp-fonte', 'q.jpg');
  const ff = spawnSync(process.env.FFMPEG || 'ffmpeg', ['-v', 'error', '-y', '-i', png, jpg], { encoding: 'utf8' });
  assert.equal(ff.status, 0, ff.stderr);
  mkdirSync(join(root, 'public', 'landing'), { recursive: true });
  copyFileSync(jpg, join(root, 'public', 'landing', 'tag-1600.jpg'));
  rmSync(join(root, 'tmp-fonte'), { recursive: true });
  const r = gate(root, ['--no-lote']);
  assert.equal(r.status, 0, r.stdout + r.stderr);
  assert.match(r.stdout, /1 imagem\(ns\) da excecao/);
  // prova de que o controle tem forca: o mesmo arquivo com outro nome reprova
  copyFileSync(join(root, 'public', 'landing', 'tag-1600.jpg'), join(root, 'public', 'landing', 'foto-1600.jpg'));
  assert.equal(gate(root, ['--no-lote']).status, 1);
}));

test('controle: codigo sintetico valido fora do lote em texto NAO reprova; so o do lote reprova, sem imprimir o codigo', { skip: needTools }, withRoot((root) => {
  const noLote = synthetic('0123ABCD');
  const inLote = synthetic('4567EFGH');
  put(root, 'docs/exemplo.md', `Exemplo ${noLote.slice(0, 4)}-${noLote.slice(4, 8)}-${noLote.slice(8)} e HTTPS://TAGFARO.COM.BR/${noLote}\n`);
  const outside = tmpRoot(); // o lote fica fora da raiz varrida, como na maquina real (gitignored)
  try {
    const codes = put(outside, 'codes.txt', `${inLote}\n`);
    let r = gate(root, ['--codes', codes]);
    assert.equal(r.status, 0, r.stdout + r.stderr);
    assert.match(r.stdout, /1 codigos do lote/);
    assert.match(r.stdout, /0 ocorrencia/);
    // o codigo do lote em qualquer das formas reprova
    for (const form of [inLote, `${inLote.slice(0, 4)}-${inLote.slice(4, 8)}-${inLote.slice(8)}`, `${inLote.slice(0, 4)} ${inLote.slice(4, 8)} ${inLote.slice(8)}`, inLote.slice(0, 8).toLowerCase()]) {
      put(root, 'src/x.ts', `const c = '${form}';\n`);
      r = gate(root, ['--codes', codes]);
      assert.equal(r.status, 1, `forma nao detectada: ${form.length} caracteres`);
      assert.match(r.stderr, /1 codigo\(s\) do lote em src\/x\.ts/);
      assert.equal((r.stdout + r.stderr).toUpperCase().includes(inLote.slice(0, 8)), false, 'o gate imprimiu o codigo');
    }
  } finally {
    rmSync(outside, { recursive: true, force: true });
  }
}));

test('sem lote (CI): padrao valido so reprova em public/; no resto e informativo', { skip: needTools }, withRoot((root) => {
  const c = synthetic('0123ABCD');
  put(root, 'docs/exemplo.md', `${c.slice(0, 4)}-${c.slice(4, 8)}-${c.slice(8)}\n`);
  let r = gate(root, ['--no-lote']);
  assert.equal(r.status, 0, r.stdout + r.stderr);
  assert.match(r.stdout, /1 no total/);
  put(root, 'public/x.txt', `HTTPS://TAGFARO.COM.BR/${c}\n`);
  r = gate(root, ['--no-lote']);
  assert.equal(r.status, 1);
  assert.match(r.stderr, /public\/x\.txt/);
  assert.equal(r.stderr.toUpperCase().includes(c.slice(0, 8)), false);
}));
