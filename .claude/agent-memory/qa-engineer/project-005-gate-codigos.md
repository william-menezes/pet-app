---
name: project-005-gate-codigos
description: Gate permanente check:landing-codes (FR-048A): como funciona, excecao por arquivo, armadilhas de teste e de execucao
metadata:
  type: project
---

- `scripts/security/check-landing-codes.mjs`: QR legivel (jsQR + ffmpeg para decodificar) e codigo do lote em texto. Leva ~2 min (nao rode no limite de 180 s junto de outra coisa). CI instala ffmpeg por apt; sem ffmpeg o gate da erro.
- Excecao so por caminho `public/landing/tag-*.{avif,webp,jpg}`. Capturas de tela de specs/ que mostrem a foto da tag com o QR legivel reprovam (aconteceu com `r3-tag-*.png`, T044): recapturar borrando o QR, nao ampliar a excecao.
- Sem o lote (CI) so da para reprovar padrao em `public/`: o repo tem centenas de codigos sinteticos validos em testes/specs/telas.
- Testes de controle usam um QR PNG sintetico embutido em base64 (o ffmpeg do CI nao tem `qrencode`). O arquivo do lote do teste fica FORA da raiz varrida, senao o gate acusa o proprio arquivo.
- E2E de producao local: config temporaria precisa estar DENTRO do repo (fora dele nao resolve `@playwright/test`); apague depois. `a11y-screens` inteiro precisa de Supabase: rode so `-g T030`.
- Nunca cite codigo real nem o da foto em log/commit/relatorio.
