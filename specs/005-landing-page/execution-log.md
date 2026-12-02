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

## T002 — mídia da landing

- Script: `scripts/landing-assets/build.mjs` (Node puro, chama o ffmpeg; `FFMPEG` e `FFPROBE` por variável de
  ambiente, com o `PATH` como alternativa). Lê só `caramelo-loop.mp4` e `caramelo-retrato.jpg`.
- **Repetição**: as duas formas. Saída determinística (`-map_metadata -1`, `-fflags +bitexact`, `-threads 1`; os
  hashes dos 21 arquivos ficaram idênticos depois de `--force`) e pulo da regeração quando a saída é mais nova
  que a origem e que o script (`--force` refaz).
- Quadros 0 do vídeo para os pôsteres. OG: escala para 1200×675 e recorte 1200×630 em y=22 (orelhas e tag
  inteiras, conferido abrindo a imagem). Os vídeos saem sem áudio (`-an`); o script confere com o `ffprobe` que
  nenhum tem trilha de áudio e falha se algo passar do teto.
- Tetos que a R7 não define (pôster 1080/1280, WebP e JPEG dos pôsteres, `cta-caramelo` 1080 e seus WebP/JPEG)
  foram fixados no script: pôster 1080/1280 em AVIF 200 KB, os outros formatos de pôster 200 KB (WebP) e 250 KB
  (JPEG), `cta` 1080 AVIF 300 KB, `cta` WebP 300 KB e JPEG 400 KB.

| Arquivo | Tamanho | Teto |
|---|---|---|
| hero-poster-720.avif / .webp / .jpg | 8,0 / 16,5 / 26,5 KB | 90 KB (AVIF) |
| hero-poster-1080.avif / .webp / .jpg | 12,7 / 27,6 / 45,8 KB | |
| hero-poster-1280.avif / .webp / .jpg | 15,3 / 36,2 / 58,7 KB | |
| og-caramelo.jpg (1200×630) | 51,5 KB | 200 KB |
| pacoca-demo.webp (800 px) | 77,5 KB | 120 KB |
| cta-caramelo-640.avif / .webp / .jpg | 34,2 / 44,3 / 61,5 KB | 150 KB (AVIF) |
| cta-caramelo-1080.avif / .webp / .jpg | 91,2 / 122,8 / 161,5 KB | |
| hero-loop-720.mp4 / .webm | 383,8 / 226,5 KB | 1,5 MB |
| hero-loop-1080.mp4 / .webm | 784,6 / 394,7 KB | 3 MB |

- Ferramentas: ffmpeg 9.1 com `libaom-av1` (AVIF), `libwebp`, `mjpeg`, `libx264`, `libvpx-vp9`.

## T003 — limite do nome do pet

- `src/app/models/pet-limits.ts` (puro) exporta `PET_NAME_MAX = 40`; `core/pets/pet.service.ts` importa e reexporta. Nenhum teste editado: os 3 arquivos de teste de pets/novo pet passam (57 testes).

## T005 — esqueleto da landing

- `features/public/landing/`: `landing.ts` (raiz `landing-root faro-light`, atalho "Pular para o conteúdo", `<main id="conteudo">`),
  `landing-cta.ts` (`LANDING_CTA = { href: null }` e o componente do botão com o disco de seta; `<button type="button">`
  sem destino, `<a href>` com destino, `rel="noopener"` se externo), `landing-motion.ts` (MotionState: `reduced` ao vivo,
  `paused`, `videoPaused`, `saveData`, `scrolled` por sentinela, revelação por `IntersectionObserver`; `data-motion`
  e `data-reveal` na raiz; nada gravado no aparelho) e um componente por seção (marquee, site-header, hero,
  code-entry, demo, why, rescue-band, faq, final-cta, site-footer), cada um só com o mínimo estrutural (`id` e
  `data-testid` do contrato §1).
- Mínimo de conteúdo que **não** é de uma tarefa futura: o `<h1>` da primeira tela leva provisoriamente o texto do
  `og:title` do contrato ("Se ele se perder, a coleira fala por ele."), para a página ter um h1 e `landing-hero`
  ficar visível no smoke. T009 define o título definitivo.
- `src/styles.css`: bloco "Landing (005)" (altura do cabeçalho em `--landing-header-h`, `scroll-margin-top` das
  âncoras, rolagem suave só com movimento permitido, revelação ao rolar, pausa de animações por `data-motion`).
- Substituídos: `landing.html`, `landing.css` e `landing.spec.ts` provisórios. `e2e/smoke.spec.ts` agora espera `landing-hero`.
- Não tocados: `rescue-view.*`, `public-layout.ts`, `public-footer.ts`.
- Testes novos: `landing-cta.spec.ts` (sem destino não navega nem lança erro; com destino vira link),
  `landing-motion.spec.ts` (reduzido não liga nada, acompanha ao vivo, pausa em `data-motion`, sentinela, nada no
  aparelho), `landing.spec.ts` (marcos, ordem, âncoras).
- Ajustes de lint: `data-cta` precisou de `[attr.data-cta]` (regra de i18n de atributos); o SVG usa classes
  `[stroke-linecap:round]`.

### Verificação da Fase 1/2 parcial (T002, T003, T005)

- `npm run lint`: ok. `npm test -- --watch=false` (PowerShell): 128 arquivos, 1340 testes passam (linha de base: 126 e 1325).
- `npm run build`, `check:ui` (stack, boundary), `check:bundle`, `check:headers`, `check:templates`: ok.
- `check:bundle` (gzip): pacote inicial 106,5 kB; **rota da tag 132,7 kB** (linha de base 133,5; teto 134,5);
  **rota `/` 108,5 kB** (linha de base 123,2 kB, com o provisório); não encontrada 123,5 kB.
- `npx playwright test e2e/smoke.spec.ts`: 1 passou.
- O HTML pré-renderizado de `/` traz todos os `data-testid` do contrato §1 que existem nesta fase e `data-motion="on"`,
  sem `data-reveal`.
