# Execution log — 005-landing-page

## T004 — linha de base

- Commit medido: `bd3b0cd` (somente documentos; nenhum código da feature 005 ainda).
- Data: 2026-12-01.
- Comandos: `npm run build:stats` e depois `npm run check:bundle`.

| Item | Arquivos | Tamanho | gzip |
|---|---|---|---|
| Pacote inicial (main + polyfills) | 12 | 324,8 kB | 106,5 kB |
| Rota da tag (`features/public/tag-page/tag-page.ts`) | 28 | 396,1 kB | **133,5 kB** |
| Rota `/` atual (`features/public/landing/landing.ts`) | 22 | 368,6 kB | **123,2 kB** |
| Rota não encontrada (`not-found/not-found-page.ts`) | 23 | 369,9 kB | 123,8 kB |

Fecho público total (inicial + rotas públicas): 30 arquivos. O `check:bundle` termina `ok`; a rota da tag já
está acima da meta informativa de 100 kB (133,5 kB), antes desta feature.

**Uso**: SC-009 pede que a rota da tag não passe de 133,5 kB + 1 kB = 134,5 kB gzip depois da feature.

## T006 — rotas reservadas e cabeçalhos

- `src/app/app.routes.spec.ts`: o teste dos segmentos reservados passou a somar cada entrada do primeiro nível de
  `public/` (lida com `readdirSync` de `node:fs`; o Vitest do `ng test` permite).
- `scripts/security/check-headers.mjs`: amostras novas `/robots.txt`, `/sitemap.xml`, `/landing/hero-loop-1080.mp4`
  e `/landing/og-caramelo.jpg` (caem na política `app`). `vercel.json` e `src/security-headers.ts` não mudaram.
- Prova: com um arquivo vazio `public/ABCDEFGHJ` o teste reprovou (`"ABCDEFGHJ" parece um código de tag: expected
  true to be false`; 1 falha, 32 passam); apagado o arquivo, voltou a passar (33 de 33).
- Verificação: `npm run lint`, `npm run check:headers`, `npm run check:ui` ok; `npm test -- --watch=false`: 126
  arquivos, 1325 testes passam.
- Nota de ambiente: no Git Bash desta máquina o `npm test` falha em todos os arquivos com "Vitest failed to find the
  runner" (também sem as mudanças desta tarefa); no PowerShell passa. Use o PowerShell para os testes.
