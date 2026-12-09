---
name: project-005-lighthouse-e-gate
description: Landing 005: Lighthouse so passa com compressao (server.mjs nao comprime), TBT instavel, menu do celular e axe, e nunca escrever codigo real no log
metadata:
  type: project
---

- `server.mjs` nao comprime: Lighthouse no servidor cru da LCP 5,4 s / perf 0,78. Com proxy brotli (job `lighthouse` do ci.yml) LCP simulado 2,43 s (teto 2,5, margem ~70 ms) e TBT 134-300 ms (teto 200; 1 de 3 invocacoes reprovou).
- lhci local: `npx --yes @lhci/cli@0.16.1 autorun --config=lighthouserc.json`; Chrome do Windows serve. Apague `.lighthouseci/` (nao esta no .gitignore).
- axe com menu do celular aberto: a lista cobre a pagina; clicar no demo com o menu aberto cai num link e fecha o menu. Faca a demo primeiro, abra o menu no topo e afirme `details.open`.
- QR em imagens: jsqr (ja no node_modules) via Playwright + controle positivo gerado com `ffmpeg -vf qrencode=...:qrcode_width=250`; jsQR da falso positivo com payload vazio.
- **Nunca escreva um codigo real do lote-001 (nem o da foto do William) em log/commit**: o classificador bloqueia; cite so "o codigo da foto".
- Comandos longos em PowerShell viram segundo plano apos ~180 s: mantenha cada chamada abaixo disso.
