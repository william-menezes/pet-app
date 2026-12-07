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

## T007 a T014 — User Story 1 (faixa, cabeçalho, primeira tela, vídeo, "Por que o Faro", faixa de resgate, chamada final, rodapé)

- Arquivos: `marquee/marquee.ts`, `site-header/site-header.ts`, `hero/hero.ts`, `why/why.ts` (+ `why/qr-piece.ts`),
  `rescue-band/rescue-band.ts`, `final-cta/final-cta.ts`, `site-footer/site-footer.ts`, um `.spec.ts` por componente;
  `landing-cta.ts` ganhou a entrada `compact` (botão de 44px no cabeçalho); `faro-icons.ts` ganhou `battery`, `pause` e
  `play` (o teste de contagem de ícones passou de 32 para 35); `styles.css` ganhou os keyframes da faixa, dos rabiscos e
  da flutuação (todos com `animation: none` em "reduzir movimento").
- Vídeo (R6): `<video>` sai do HTML sem `src` e sem `autoplay`. As fontes entram depois da hidratação **e depois da
  imagem da primeira tela ter carregado** (evento `load` ou `error`), só sem "reduzir movimento" nem `saveData`: WebM
  antes do MP4, 720 abaixo de 768 px e 1080 acima. Aparece no `playing`; falha do `play()` ou da fonte volta à imagem.
  Se a preferência mudar com a página aberta, para, tira as fontes e some.
- Verificado no Chromium contra o servidor de produção (`dist/faro/server`): 390, 768 e 1440 px, sem rolagem
  horizontal; com "reduzir movimento" nenhuma fonte de vídeo é criada e o botão de pausa não existe.
  Primeira tela em 390x844: título, subtítulo, "Quero a tag" (base em y=441), "Ver como funciona" e o atalho do
  código (base em y=545) cabem sem rolar. Capturas em `screens/us1-{390,768,1440}.png` (página inteira, com movimento).
- Correções vindas das capturas: links do cabeçalho quebravam em duas linhas em 768 px (`whitespace-nowrap`, `px-3`);
  pedaços de QR se sobrepunham em "Por que o Faro"; cantos da chamada final mostravam o fundo da página (agora sobe
  sobre a faixa de resgate, como o rodapé sobe sobre a chamada); espaço vertical excessivo entre faixa e chamada.
- Verificação: `npm run lint`, `npm test -- --watch=false` (135 arquivos, 1362 testes), `npm run build`, `check:ui`,
  `check:headers`, `check:templates` e `npx playwright test e2e/smoke.spec.ts` passam.
- `check:bundle` (gzip): pacote inicial 106,8 kB; **rota `/` 128,0 kB** (teto 170); **rota da tag 133,0 kB**
  (linha de base 133,5; teto 134,5); não encontrada 123,8 kB.
- Desvios e pontos para o William: (1) o atalho "Achou um pet? Digite o código" aparece em **todas** as larguras, não
  some no desktop (o campo está logo abaixo da primeira tela, não dentro dela); (2) a faixa de resgate e a chamada
  final são navy 700 e o focinho gigante lima só aparece a partir de `xl` na faixa; (3) as seções que "sobem" usam
  margem negativa (-32/-48 px): a seção de **Perguntas (T025)** precisa manter `pb` de pelo menos 96 px, e a
  demonstração (T023) e o campo do código (T017), se forem brancos, precisam de `pb` para a faixa de cantos curvos
  de "Por que o Faro" não cobrir o conteúdo. `prettier --write` reformatou, por engano, `landing.ts`,
  `landing-motion.ts` e os specs `landing*.spec.ts` (só quebra de linha); sem mudança de comportamento.

## T015 — e2e da US1 (QA, 2026-12-05)

- `e2e/landing.spec.ts`: 37 testes no dev server, em 390x844, 768x1024 e 1440x900, verdes (`npx playwright test
  e2e/landing.spec.ts`). Um `test.describe` por história; os blocos US2, US3 e US4 estão vazios, com TODO(T018),
  TODO(T024) e TODO(T026).
- Cobre: primeira tela sem rolar (390); âncoras do cabeçalho (so a partir de `md`; escondidas no celular); "Entrar" para
  `/auth/login`; sombra do cabeçalho ao rolar e ao voltar ao topo; botões `data-cta` (sem navegação, sem mudança de URL,
  sem erro de console, `<button type="button">`); vídeo toca no Chromium e pausa/retoma pelo botão; faixa pausa e retoma;
  imagem da primeira tela termina antes da primeira requisição de vídeo; HTML servido sem `src` nem `autoplay` no
  `<video>`; `reducedMotion` (por `page.emulateMedia`): zero requisição de vídeo, zero `<source>`, sem botão do vídeo,
  `animation-name: none` na faixa; texto visível sem `R$`, mensalidade, assinatura, NFC, depoimento e GPS.
- Limites declarados no teste: (1) só **três** botões "Quero a tag" existem hoje (o `landing-demo-cta` vem na T023);
  o teste exige exatamente três e tem TODO(T024) para virar quatro. (2) `#demonstracao` e `#perguntas` ainda são
  seções vazias (altura zero), então o teste de âncora só confere a URL; título e posição abaixo do cabeçalho só são
  conferidos em `#por-que`. TODO(T024, T026). (3) `GPS` fica proibido na página inteira até a T026 (a pergunta "A
  tag tem GPS?" exigirá relaxar a regra; linha comentada no teste).
- Armadilha: o botão "Pausar animações" fica com foco depois do clique, e `:focus-within` pausa a faixa de propósito;
  o teste tira o foco antes de conferir que voltou a andar. `test.use({ reducedMotion })` não existe no nível do teste:
  usar `page.emulateMedia` antes do `goto`.
 
## Ajuste da fase 3 e T016 e T017 — User Story 2 (campo do código)

- Ajuste: na captura antiga, o "vazio" entre a faixa de resgate e a chamada final vinha em parte do texto ainda
  escondido pela revelação (a captura não rolava a página) e em parte de `pt-24` + `py-20`. Agora a chamada final é
  **navy 800** (`#1A2459`, passo da escala do `DESIGN.md`; o rodapé segue em navy 900) e o topo dela caiu para
  `pt-14` (celular) e `md:pt-16`. As capturas `screens/us1-{390,768,1440}.png` rolam a página até o fim antes de gravar.
- `code-entry/code-entry.parse.ts` (puro; `parseCodeEntry(raw, fromQr?)`), `code-entry.navigator.ts`
  (`CodeEntryNavigator`: `open(code)` = `location.assign('/' + código)` e `initialParam()`; trocável nos testes),
  `code-entry.ts` (formulário `GET /`, `name="codigo"`, `aria-invalid`, `aria-live="polite"`, foco no campo no erro,
  `?codigo=` lido em `afterNextRender`). Textos do contrato §4 e da spec; `7K3M-Q9XA-C` é o único exemplo.
- **Desvio (relatado):** `check:bundle` proíbe `core/tag-code/qr-payload` no fecho estático da página pública
  (003 T072, junto da câmera). Para reusar `codeFromQr` sem afrouxar o check, o componente o carrega por
  `import()` só quando o texto tem `/` ou `.` (endereço colado); o analisador recebe `fromQr` por parâmetro e
  continua puro. Sem o chunk, endereço cai em `url`. Se o William preferir liberar `qr-payload` no check, a mudança é
  só tirar o `import()`.
- Verificação: lint, `npm test -- --watch=false` (137 arquivos, 1381 testes), build, `check:ui`, `check:bundle`,
  `check:headers`, `check:templates` verdes. Chromium contra o servidor de produção: `7K3MQ9XAD` mostra o erro e não
  faz requisição; `7k3m q9xa c` navega para `/7K3MQ9XAC`; sem rolagem horizontal em 390, 768 e 1440.
- `check:bundle` (gzip): pacote inicial 106,8 kB; **rota `/` 141,8 kB** (teto 170); **rota da tag 133,0 kB** (teto 134,5).

## T018 (QA) — e2e da US2 (campo do código)

- `e2e/landing.spec.ts`, bloco "landing US2", em 390 e 1440 (o tablet não foi pedido) mais um bloco sem JavaScript: `7k3m q9xa c`, o endereço com `https://` e sem ele saem para `/7K3MQ9XAC`; `7K3MQ9XAD` mostra o erro, foco no campo, `aria-invalid="true"`, `role="status"`/`aria-live="polite"`, e nenhuma requisição a `/7K3MQ9XAD`; vazio; outro domínio; `/?codigo=` válido (navega) e inválido (erro, fica na landing, sem requisição); atalho `landing-hero-code-link` visível sem rolar e leva ao campo; landing não vira a página da tag e `/7K3MQ9XAC` não mostra `landing-hero`; sem JS o envio vai a `/?codigo=7k3m+q9xa+c` e a landing abre sem erro.
- Sem timing frágil: endereço colado (chunk `qr-payload`) espera `waitForURL`/mensagem com 20 s de folga.
- Armadilha: sem JavaScript, `click()` do Playwright no botão de envio nunca acha o botão "estável" no dev server (timeout). O teste envia com Enter no campo e confere `type="submit"` no botão. Causa não investigada (produto não foi alterado).
- Verde 3 vezes seguidas (58 testes do arquivo), lint verde.

## T020 (QA) — referências de pixels da página de resgate

- `e2e/rescue-pixels.spec.ts`: 7 páginas x 3 larguras (390x844, 768x1024, 1440x900) = **21 referências** em `e2e/rescue-pixels.spec.ts-snapshots/*-chromium-win32.png` (seis estados de `/dev/ui/public/rescue/<estado>` e `/legal/termos`). Total **3.783 KB (~3,7 MB)**, abaixo do teto de ~15 MB: versionadas no git.
- Gravadas ANTES da T021, com a árvore limpa (nenhum arquivo de `src/` tocado), no servidor de dev do projeto (`ng serve` do repo, porta 4200, PID conferido pela linha de comando) e `--workers=1`.
- Comando para gravar (só com aprovação): `npx playwright test e2e/rescue-pixels.spec.ts --update-snapshots --workers=1`. Comando do guarda: `npx playwright test e2e/rescue-pixels.spec.ts --workers=1`.
- Configuração da captura: `fullPage`, `animations: 'disabled'`, `caret: 'hide'`, `scale: 'css'`, `maxDiffPixels: 0`, `threshold: 0`; contexto com `reducedMotion: 'reduce'`, `colorScheme: 'light'`, locale `pt-BR`, fuso `America/Sao_Paulo`.
- Neutralização de variação: espera da hidratação do Angular (a página é renderizada no servidor em dev), `document.fonts.ready`, `img.decode()` de todas as imagens (imagens preguiçosas forçadas a `eager`), rede ociosa e dois quadros de animação. O estado "lost" usa tempo decorrido fixo (3 horas) e perfis fixos da galeria, sem relógio real.
- Três execuções seguidas sem atualizar: 21/21 com diferença zero nas três. Nenhuma variação observada entre as execuções, então nada além do acima precisou ser neutralizado.

## T023 e T025 (demonstracao e perguntas)

- Bundle (check:bundle): rota `/` 156,0 kB gzip (meta 170); rota da tag 133,1 kB gzip (meta 134,5); inicial 106,8 kB.
- Guarda de pixels da pagina de resgate: 21/21, diferenca zero.
- A `RescueView` dentro da moldura traz o `h1` dela (dentro de `<div inert>`, fora da arvore de acessibilidade):
  `landing.spec.ts` agora conta `h1:not([inert] h1)`. A `Why` ganhou `-mt-8 md:-mt-12` para subir sobre a demonstracao.
- Dev server: com HMR ligado, apos editar um componente o servidor reenvia a atualizacao ao abrir a pagina e recria
  o componente; os itens de revelacao novos ficam invisiveis. Artefato do `ng serve`; use `--no-hmr` para capturas.

## T035 (Revisão 2) — mídia e primeira tela

- Origem nova: `design/landing/caramelo-loop-v2.mp4` (10 s, 24 fps, 240 quadros, 1280x720). `scripts/landing-assets/build.mjs` aponta para ela; o vídeo antigo ficou no disco, sem uso.
- **Emenda do laço (medida com ffmpeg, quadro 0 contra quadro 239)**: PSNR 26,2 dB, SSIM 0,891. Como régua, o SSIM médio entre quadros vizinhos do mesmo vídeo é 0,987. Limiar adotado: SSIM < 0,97 entre o último e o primeiro quadro = salto perceptível (abaixo do SSIM de vizinhos, com margem). Deu salto de verdade: no quadro 0 a boca está fechada, no último está aberta com a língua de fora, e a cabeça mudou de posição.
- **Decisão**: fundir. O script gera um intermediário sem perdas (`design/landing/.caramelo-loop-v2-seam.mkv`, FFV1, fora do git) em que os últimos 7 quadros (~290 ms) se misturam linearmente com o quadro 0 parado; o clipe termina exatamente no quadro 0. Depois da fusão, último contra primeiro: PSNR 40,5 dB, SSIM 0,992 (acima do SSIM de vizinhos). Conferido nos quadros 230 a 239 extraídos: a boca fecha em dissolução sem fantasma forte. Efeito colateral útil: o quadro em que o vídeo para depois das 3 voltas é o quadro 0, igual à imagem da primeira tela.
- Pôsteres e prévia de link vêm do quadro 0 do original (igual ao do arquivo gerado). Prévia `og-caramelo.jpg`: recorte y=22 mantido; conferida (orelhas a ~55 px do topo, tag inteira a ~550 de 630).
- Tamanhos (teto): pôster 720 avif 6,7 kB (90) · webp 14,4 · jpg 23,1; 1080 avif 10,4 / webp 23,6 / jpg 39,0; 1280 avif 12,5 / webp 30,9 / jpg 49,4 (tetos 200/200/250); og 43,5 kB (200); `hero-loop-720` mp4 343,9 kB / webm 192,2 kB (1,5 MB); `hero-loop-1080` mp4 680,2 kB / webm 328,2 kB (3 MB); sem áudio. `cta-caramelo-*` e `pacoca-demo.webp` refeitos com `--force` e saíram idênticos aos do git. Nada em `public/landing/` ficou sem uso.
- Faixa rolante removida: `marquee/` (componente e spec), estilos (`landing-marquee*`, regra `data-motion='paused'`), `paused`/`togglePaused` do `LandingMotion` (`data-motion` agora é `reduced` ou `on`; a revelação ao rolar ficou como estava). Sai junto o botão "Pausar animações". Aviso: os elementos flutuantes de "Por que o Faro" (`.landing-float`) já não têm botão que os pause até a T039 removê-los; seguem parando com "reduzir movimento".
- Vídeo: `loop` desligado; o `ended` religa `play()` do início até `LOOPS = 3` (exportado de `hero.ts`). Escolhido no lugar de `loop` + `timeupdate` porque `ended` é exato (nenhum quadro de uma 4a volta chega a aparecer, e o vídeo para sozinho no último quadro). Controle: ícone de 44 px, sem texto visível, `aria-pressed` e `aria-label` "Pausar vídeo"/"Retomar vídeo". Depois do fim ele vira "Retomar vídeo" e, ao tocar, recomeça do início por mais 3 voltas (decisão: oferecer rever em vez de sumir). Sem `src`/`autoplay` no HTML e fontes só depois de hidratar + imagem; com "reduzir movimento" ou economia de dados, nenhuma fonte.
- Título do hero com `clamp(2.5rem, 2.15rem + 1.8vw, 2.875rem)` abaixo de `md` (41,4 px em 390; 40 px em 320; 46 px no teto); `LandingCta` ganhou `fullOnMobile` e o botão da primeira tela ocupa a largura abaixo de `md`. "Ver como funciona" aponta para `#como-funciona` (a seção chega na T037).
- Verificação num servidor de produção temporário (já encerrado): em 390, as 3 voltas terminam com `ended` = 3, vídeo pausado em t = 10 s, `aria-pressed="true"`, rótulo "Retomar vídeo"; ao tocar, volta a tocar do início. Sem rolagem horizontal em 390, 768 e 1440. Capturas: `screens/r2-hero-{390,768,1440}.png`.

## T036 (Revisão 2) — cabeçalho

- `site-header.ts` refeito. Desktop (a partir de `lg`, 1024): logo · Como funciona · Planos · Perguntas · espaço · Achei um pet · Entrar · Quero a tag (âncoras `#como-funciona`, `#planos`, `#perguntas`, `#achou-um-pet`; as três primeiras só existem depois das T037 e T040). Celular e tablet: logo · Quero a tag compacto · botão de menu de 44 px.
- **Desvio de largura (decidir com o William se quiser outro)**: a linha completa tem cerca de 790 px de conteúdo e não cabe em 768, então o menu `<details>` vale até `lg` (tablet inclui). Em 1024 a linha completa cabe (captura conferida) e em 1440 também.
- Menu: `<details>` sem overlay; o `summary` é absoluto na barra para a lista (`landing-header-menu-list`) cair abaixo dela e empurrar o conteúdo. Sem JS abre e fecha pelo botão. Com JS, Esc fecha e devolve o foco ao botão, e tocar num link fecha. Nada prende o foco. Aberto, o cabeçalho ganha o fundo sólido e a sombra (`has-[details[open]]`). Ícone alterna `menu`/`close` por `group-open`, dentro de `<span>` (a classe `hidden` direto no `ng-icon` era vencida pelo estilo do próprio host e mostrava os dois ícones). Ícone `menu` novo em `faro-icons.ts` (36 ícones; teste atualizado).
- Handlers de Esc e clique ficam no `host` do componente (a regra `interactive-supports-focus` do lint barra `(click)`/`(keydown)` em `<details>` e `<nav>`).
- Testids: `landing-header-menu`, `landing-header-menu-toggle`, `landing-header-menu-list`, `landing-nav-{how,plans,faq,found}` (desktop), `landing-menu-{how,plans,faq,found,login}` (lista do menu), `landing-header-login` e `landing-header-cta` (desktop; no celular o "Entrar" fica na lista). `landing-nav-why` saiu.
- Hero: "Ver como funciona" e o atalho do código apontam para `#como-funciona` e `#achou-um-pet`.
- `scroll-margin-top` das âncoras já usava `--landing-header-h` (4rem = altura da barra); com o menu aberto o clique fecha a lista antes de rolar.
- Capturas: `screens/r2-header-{390-aberto,768-aberto,1440}.png`; sem rolagem horizontal em 320, 390, 768, 1024 e 1440.
- Verificação final (T035 + T036): lint ok; `npm test -- --watch=false` 141 arquivos, 1426 testes; build ok; `check:ui`, `check:headers`, `check:templates` ok; `check:bundle` (gzip): inicial 106,9 kB, **rota `/` 156,9 kB** (teto 170), **rota da tag 133,1 kB** (teto 134,5); guarda de pixels da página de resgate 21/21.
- e2e antigos que a T042 precisa ajustar (`e2e/landing.spec.ts`, não tocado): faixa e botão (`.landing-marquee-track`, `landing-motion-toggle`, linhas ~269-281 e ~344-346); `landing-nav-why`/`#por-que` (86, 178, 1077); `#demonstracao` como destino de "Como funciona"/"Ver como funciona" (148, 177, 1073, 1077); `toContainText('Pausar vídeo')` no controle (248; agora é `aria-label`, sem texto); `landing-header-login` e links do cabeçalho em 390/768 (79, 1071, 1089: agora só no desktop, `lg`+); vídeo em loop contínuo (agora 3 voltas).

## T042 (QA) — e2e da landing na Revisão 2, fecha T024 e T026

- `e2e/landing.spec.ts` reescrito à estrutura da Revisão 2 (243 testes; com `landing-demo-fit.spec.ts`, 251). Aproveitou o trabalho parcial sem commit (US3 e US4), adaptado. Servidor: build de produção local (`NG_ALLOWED_HOSTS=localhost PORT=4300 node dist/faro/server/server.mjs`) e config temporária do Playwright fora do git (`baseURL` 4300, sem `webServer`); o dev server da 4200 foi parado antes (estava servindo código antigo).
- Cobertura: ordem das seções (DOM e posição, 11 marcos) em 390, 768, 1024 e 1440; faixa rolante, `landing-motion-toggle`, `landing-nav-why`, `#por-que` e "Por que o Faro" ausentes; textos de "Como funciona", "A tag" e rodapé (links e ausência de contato/CNPJ); cabeçalho por largura (links só de 1024; menu abaixo), âncoras com título abaixo do cabeçalho pelos links do desktop e do menu, "Entrar", sombra, links da primeira tela; menu do celular e do tablet (abre, empurra o conteúdo, `position` não é fixed/absolute, sem dialog nem backdrop, Esc fecha e devolve o foco, nada prende o Tab, tocar num link fecha); vídeo (controle de 44 px sem texto com `aria-pressed` e `aria-label`, 3 voltas e para, "Retomar vídeo" recomeça, poster antes do vídeo, `reducedMotion` sem vídeo); 4 "Quero a tag" e 2 "Começar com…" sem navegar, sem popup, sem erro de console; primeira tela sem rolar; planos (selo, dois cartões, `R$ [PREÇO]` só com o selo "Prévia", "Em breve" sem data, nenhum `R$` seguido de dígito, ordem no celular e no tablet, faixa de resgate); sem rolagem horizontal em 320, 360, 390, 768, 1024 e 1440 (inclui menu e perguntas abertos e nenhum elemento além da janela); nenhum `[N]`, `[A CONFIRMAR]`, `[E-MAIL]`, `[INSTAGRAM]`, e os únicos colchetes aceitos são `[PREÇO]` e `[FOTO DA TAG FRENTE/VERSO]`; axe A/AA ignorando `[inert]` e um `h1`/`main` fora dele; US2 com o campo na nova posição e a máscara; US3 completa e US4 (oito perguntas, só a primeira aberta, Enter/Espaço, sem JS, menu sem JS).
- **Tempo**: cerca de 3 min por rodada (4 workers). **Três rodadas seguidas verdes**: 251 passaram em cada uma (2,9, 3,2 e 3,3 min), nenhum instável. `npm run lint` verde.
- **Defeitos reais (testes com `test.fail`, que passam enquanto o defeito existe e avisam quando for corrigido)**:
  - **DEF-005-01**: a partir de 768 px a seção "Como funciona" (`-mt-12`, depois do hero no DOM) cobre os 48 px de baixo do hero, onde fica o controle do vídeo (`bottom-5`, 44 px). O centro do botão cai em `#como-funciona`: o clique não chega (em 390, com `-mt-8`, a metade de baixo fica coberta e o centro ainda funciona). Reproduzir: abrir `/` em 768x1024 ou 1440x900, esperar o botão aparecer e `document.elementFromPoint` no centro dele devolve a seção. Afeta WCAG 2.2.2 (o controle de pausa não pode ser usado com o mouse/toque).
  - **DEF-005-02**: com o modo perdido ligado na demonstração, o contêiner rolável da moldura (`.overflow-y-auto`, fora do `[inert]`) passa a transbordar e o axe acusa `scrollable-region-focusable` (serious, WCAG 2.1.1). Sugestão: `overflow-y: hidden`, já que a rolagem é só programática.
- Enfraquecimentos e adaptações: ver o relatório da tarefa (tolerância de 0,95 de área visível no chip rolável do celular; `[FOTO DA TAG FRENTE/VERSO]` aceito como único placeholder visível; chips da demonstração no celular conferidos acima da prévia, como a spec manda, e não abaixo como diz o tasks.md).

## T029 (QA) — `e2e-real/landing-prod.spec.ts` no servidor de produção

- 15 testes, só com `E2E_PROD_URL` (a instância da porta 4300 do job `e2e`; sem ela pulam). A landing não usa o backend. `bypassCSP: true` da config real é desligado nos testes de privacidade (`test.use({ bypassCSP: false })`), senão os `securitypolicyviolation` nunca disparariam.
- Cobertura: tabela de pedidos do contrato de rotas §1 (`/`, `/?codigo=7K3MQ9XAC` com navegação depois de hidratar, `/7K3MQ9XAC`, `/7k3m-q9xa-c`, `robots.txt`, `sitemap.xml` com exatamente 3 URLs e nenhum código); HTML cru de `/` (título, description, canonical, Open Graph completo, `twitter:card`, JSON-LD idêntico ao contrato, `lang`, nenhum script executável em linha); cabeçalhos da política `app`, CSP sem `unsafe-eval`; `og-caramelo.jpg` e `hero-loop-*` com o tipo certo; zero requisições fora da origem, zero cookies, zero storage e zero violações de CSP carregando `/` e usando os cinco interruptores, o nome e o campo do código; a página da tag com `noindex`, título genérico e sem nada da landing.
- Local: build de produção + `NG_ALLOWED_HOSTS=localhost PORT=4300 node dist/faro/server/server.mjs` e config temporária fora do git (sem `global-setup`). 3 rodadas seguidas verdes (15 passaram, ~17 s cada); lint verde.
- **Ambiguidade do contrato**: a linha "`GET /` sem `public-rescue-page`" não vale ao pé da letra: a demonstração (Revisão 2) embute a `rescue-view`, que traz `data-testid="public-rescue-page"` dentro de `landing-demo-frame`. O teste confere que nenhuma página de resgate existe fora da moldura (DOM do HTML cru, `javaScriptEnabled: false`).
- **DEF-005-03** (real, `test.fail`): depois de hidratar, `/` tem 2 `link rel=canonical` e 2 `script[type="application/ld+json"]`. `LandingHead.apply()` no navegador acrescenta os seus sem reaproveitar os `data-landing-head` do HTML pré-renderizado, e `clear()` só remove os que ele criou. O HTML cru está certo (1 de cada); o DOM hidratado, não. Sugestão: no `apply()`, remover `[data-landing-head]` existentes antes de criar. Ao navegar para a página da tag nada sobra (testado, verde).
- **Sem prova local**: a config real do CI (com `global-setup` e Supabase local) e a página da tag de `7K3MQ9XAC` em outro estado que não "contingência" (sem funções, aqui) ou "não encontrada". O teste só confere título genérico, `noindex` e ausência de landing, que valem em todos os estados.

## T030 (QA) — axe A/AA em `/` nas três larguras (`e2e-real/a11y-screens.spec.ts`)

- Três testes novos (390, 768, 1440), no servidor de **produção** construído (`E2E_PROD_URL`; sem ela pulam; a landing não usa o backend). Em cada largura: espera a hidratação, rola a página inteira (revelação), muda o interruptor "telefone" da demonstração, liga o **modo perdido**, abre a **segunda pergunta** (a primeira já nasce aberta) e roda o axe (`wcag2a/aa/21a/21aa`, `.exclude('[inert]')`, **qualquer** impacto, não só os graves). Confere também um único `h1` e um único `main` fora da prévia `[inert]` e ausência de rolagem horizontal. Em 390 e 768 repete o axe no mesmo estado com o **menu aberto** (`<details>` com `open=true` e a lista visível).
- Ordem importa: com o menu aberto a lista cobre a página e um clique no interruptor cai num link do menu (que fecha o menu). Primeira versão do teste abriu o menu antes e o axe "com menu aberto" rodou com o menu já fechado; corrigido (demonstração com o menu fechado; menu aberto no topo, com `open` e visibilidade afirmados antes do axe).
- Como o CI usa o stack Supabase e aqui não há Docker, rodei **localmente**: `npm run build`, `NG_ALLOWED_HOSTS=localhost PORT=4300 node dist/faro/server/server.mjs` e config temporária do Playwright fora do git (sem `global-setup`, `bypassCSP: false`, só estes testes). **3 rodadas seguidas: 3/3 verdes em cada (17,8 s, 15,3 s, 14,5 s), zero violações** (390, 768 e 1440; menu aberto e fechado). `eslint` e `tsc` do arquivo limpos.
- **Sem prova local**: a execução pela config real do CI (`playwright.e2e-real.config.ts`, com Supabase); o arquivo só acrescenta um `describe` que não depende do `global-setup`, mas o `global-setup` do CI roda antes dele.

## T031 (QA) — Lighthouse no CI (`lighthouserc.json` e job `lighthouse`)

- **Versão fixa**: `@lhci/cli@0.16.1` (`npm view`: última versão, publicada em 2026-11-11, 25 dias antes; traz Lighthouse 13.6.0; exige Node >= 22.19, o CI usa 24). Chamado com `npx --yes @lhci/cli@0.16.1 autorun` (as dependências transitivas do lhci não são fixadas por lockfile; limite aceito, o job não toca segredo nem Supabase).
- **Config** (`lighthouserc.json`): `/` em `localhost:4400`, `formFactor: mobile` (emulação padrão do Lighthouse: Moto G Power, 4G simulada, CPU 4x), 3 execuções, `aggregationMethod: median`, quatro categorias com `minScore` 0,9, `largest-contentful-paint` <= 2500, `cumulative-layout-shift` < 0,1 (`maxNumericValue` 0,0999), `total-blocking-time` <= 200. `canonical` entra em `skipAudits` (o canônico aponta para `tagfaro.com.br`; sai da conta da nota SEO, e o e2e de produção confere o canônico). `upload.target: filesystem` (`.lighthouseci/`), nada vai a terceiros; o job publica a pasta como artefato (`lighthouse-report`, 7 dias, `always()`).
- **Job**: `ubuntu-24.04` (Chrome instalado), `npm ci`, `npm run build`, servidor de produção (`NG_ALLOWED_HOSTS=localhost`, porta 4401), lhci. **Não depende do Supabase** (nenhum passo do stack local, nenhuma variável).
- **Achado de ambiente, vira parte do job**: `server.mjs` (Express) **não comprime** (sem gzip/brotli); a Vercel comprime. Medindo o servidor cru: **desempenho 0,75-0,78, LCP 5,41-5,45 s** (documento 84 KB, CSS 93 KB e ~560 KB de JS trafegando sem compressão; o Lighthouse aponta "document-latency" 55 KiB, render-blocking CSS 390 ms, JS não usado 126 KiB). Isso não é o que o visitante recebe. O job, por isso, sobe um proxy de compressão de 20 linhas (brotli/gzip para texto, escrito no passo a partir de um heredoc; porta 4400 -> servidor na 4401) e **falha se o proxy não estiver comprimindo** (`content-encoding: br` em `/`). Passo validado localmente com `bash` (saída 0, brotli confirmado, documento de 84 KB vira 11,8 KB). **Se o William preferir medir direto o servidor cru, o teto de LCP só fecha com compressão no servidor (`compression` no `server.ts`), o que é mudança de produto fora do QA.**
- **Números reais** (celular emulado, `/`, com o proxy; este PC, Windows, Chrome 158, três invocações do `lhci autorun` de 3 execuções cada):

  | invocação | desempenho | acessib. | boas práticas | SEO | FCP | LCP | TBT | CLS | veredito lhci |
  |---|---|---|---|---|---|---|---|---|---|
  | 1 | 0,91 / 0,94 / 0,97 | 1 | 1 | 1 | 941-995 ms | 2434-2446 ms | 135 / 205 / **300** ms (mediana **205**) | 0 | **FALHOU** em TBT (204,6 > 200) |
  | 2 | 0,95 / 0,96 / 0,97 | 1 | 1 | 1 | 927-937 ms | 2427-2437 ms | 134-170 ms (mediana 143) | 0 | passou |
  | 3 | 0,96 / 0,96 / 0,96 | 1 | 1 | 1 | 926-934 ms | 2426-2434 ms | 143-145 ms (mediana 143) | 0 | passou |

  Peso transferido 612 KB (brotli), 46 requisições; imagens até o LCP ~132 KB (teto 250 KB). O elemento LCP é o pôster do hero (`hero-poster-1080.avif`, 11 KB, `fetchpriority=high`, descoberto no HTML); no navegador real o LCP observado é 236 ms, o 2,43 s é a simulação de 4G lenta.
- **Riscos que o teto não esconde (não ajustei nenhum teto)**: (1) o LCP simulado fica em **2,43 s para 2,50 s de teto, margem de ~70 ms** (uma mudança de 10 KB no primeiro carregamento pode estourar); (2) o **TBT é instável**: uma execução chegou a 300 ms e fez a mediana de uma invocação passar de 200 ms (PC com outras cargas; o runner do GitHub tende a ser mais lento e mais ruidoso). Se o job ficar vermelho por TBT, é o orçamento de JS do hero/demonstração (`mainthread-work-breakdown` 2,4 s no cru; scripts 33 requisições, o maior chunk 194 KB cru) o que se deve reduzir, não o teto.
- **Orçamento do plano** (`npm run build:stats` + `npm run check:bundle`, gzip): inicial 107,0 kB; **rota `/` (landing) 159,7 kB (teto 170)**; **rota da tag 133,3 kB (teto 134,5; era 133,1 antes da Revisão 2)**.
- **Sem prova local**: o **job `lighthouse` rodando no GitHub** (não há push nem runner aqui); só o passo do proxy e o `lhci autorun` foram executados à mão com o mesmo comando e a mesma config. Por isso **T031 fica sem `[x]`**: o "Feito quando" é "job verde" e a primeira rodada no CI pode ficar vermelha por TBT/LCP pelas razões acima.

## T033 (QA) — gate de segurança e privacidade (relatório)

Build analisado: `npm run build:stats` do commit anterior às mudanças do frontend de 2026-12-06 (CTAs para criar conta, "Entrar" no menu do celular), que estavam sem commit durante a verificação. **Resultado: tudo verde, exceto um item que depende dessa mudança (abaixo); por isso T033 fica sem `[x]`.**

| Item | Resultado | Prova |
|---|---|---|
| FR-048: zero terceiros, cookies e armazenamento | OK | `e2e-real/landing-prod.spec.ts` (T029, servidor de produção): zero requisições fora da origem, cookies vazios, `localStorage`/`sessionStorage` com 0 itens, zero `securitypolicyviolation`. HTML pré-renderizado: único `href`/`src` absoluto é o canônico `https://tagfaro.com.br/`; `schema.org` só como `@context` do JSON-LD (não é requisição). Lighthouse de `/`: 46 requisições, todas na origem |
| FR-048A: nenhum código real em arquivo versionado | OK | 54 códigos lidos de `tools/tag-generator/lote-001/codes.txt`, 216 variantes (9 caracteres, `XXXX-XXXX-X`, com espaço, só 8): **0 ocorrências em 1442 arquivos rastreados** (inclui `public/landing/`, `src/`, `e2e*`, `specs/`, `docs/`, `design/`) e **0 em 348 arquivos de `dist/faro`**. O código real da foto da tag do William (confirmado como do lote-001 em `codes.txt`), em 4 variantes: **0 ocorrências versionadas**. Nenhum código impresso nesta verificação |
| FR-048A: nenhum QR legível em imagem/vídeo | OK | jsQR 1.4.0 no Chromium, janelas de 900 px a escalas 0,5/1/2, `attemptBoth`: **78 imagens rastreadas** (21 de `public/landing/`, 34 capturas de `specs/005-landing-page/screens/`, 21 referências de pixels, ícones) e **120 quadros** (3 por segundo dos 4 vídeos): **0 QR legível**. Controle positivo (QR gerado com o ffmpeg) detectado. Um falso positivo em `r2-plans-390.png` (payload vazio, nada visível na captura). Limite: não há OCR do texto impresso nos pixels da foto da tag; a busca textual cobre arquivos, não imagens |
| `git ls-files design/landing` | OK | vazio |
| `mockup-tag-REFERENCIA...` | OK | `git ls-files` inteiro: 0 correspondências (`public/landing` tem 21 arquivos) |
| Mídia sem áudio nem metadados pessoais | OK | `ffprobe`: os 4 vídeos (`hero-loop-720/1080`, mp4 e webm) têm **só stream de vídeo**; tags só de ferramenta (`encoder=Lavc libx264`/`libvpx-vp9`, `handler_name=VideoHandler`, marcas do contêiner). As 17 imagens (jpg, webp, avif): sem EXIF, XMP, ICC nem GPS (marcadores nos bytes e `ffprobe`); AVIF traz só `title=Color` |
| `/dev/ui` fora do build de produção | OK | `grep -rIl "dev-gallery\|/dev/ui" dist/faro`: 0 arquivos |
| Cabeçalhos e CSP iguais | OK | `git diff cc6f24f..HEAD -- vercel.json src/security-headers.ts`: vazio |
| `check:secrets` | OK | "ok (1652 arquivos varridos)"; busca de `service_role`, `sb_secret_`, `SUPABASE_SERVICE` e chave privada em `dist/faro/browser`: 0 |
| Nenhum `[N]`, `[A CONFIRMAR]`, `[E-MAIL]`, `[INSTAGRAM]` no HTML pré-renderizado | OK | `dist/faro/browser/index.html`: 0, 0, 0, 0 |
| Colchetes visíveis | OK, só os aceitos | Texto visível (sem tags, scripts, estilos): `[PREÇO]` ×2 (um por cartão de plano, cada um com o selo "Prévia" ao lado, conferido em `screens/r2-plans-390.png`) e `[FOTO DA TAG FRENTE/VERSO]` ×1 |
| Onde aparece `[FOTO DA TAG FRENTE/VERSO]` (decisão pendente do William) | registrado | seção "A tag" (`id="a-tag"`): `<div role="img" data-testid="landing-tag-placeholder">` com `aria-label` "Frente e verso da tag do Faro: de um lado o logo, do outro o QR e o código impresso.", e o texto do placeholder num `<span>` visível |
| **CTAs** | **PENDENTE (verificar depois da mudança do frontend)** | O item "CTAs sem ação" foi **substituído** por decisão do William em 2026-12-06: os seis CTAs (`data-cta` `quero-a-tag` ×4, `comecar-essencial`, `comecar-familia`) passam a `<a href="/auth/criar-conta">`, nunca domínio externo. No build analisado (anterior à mudança) os seis ainda são `<button>` sem `href`, como pedia a regra antiga: o critério novo **não pôde ser provado**. Rodar depois do commit do frontend: `npm run build` e, em `dist/faro/browser/index.html`, os seis `data-cta` com `<a href="/auth/criar-conta">` e nenhum `href` absoluto além do canônico; mais `e2e/landing.spec.ts` (o teste "sem ação" da T042 muda junto). No menu do celular, conferir "Entrar" no lugar do "Quero a tag" compacto |

Sem prova local: o job `e2e` real (Supabase) não rodou aqui (sem Docker); este gate é local e sobre o build de produção.

## T045 (QA): gate FR-048A permanente (2026-12-06)

- **O que é**: `scripts/security/check-landing-codes.mjs` (`npm run check:landing-codes`), passo no job `app` do `ci.yml` (com `ffmpeg` instalado por apt: o leitor decodifica imagem e vídeo com ele, sem ffmpeg o gate dá erro em vez de pular). Controles em `scripts/security/check-landing-codes.test.mjs` (`npm run test:scripts`: 16 testes verdes).
- **Regras**: (1) reprova QR legível (jsQR, janelas de 900 px, escalas 0,5/1/2) em toda imagem rastreada ou de `public/` e em quadros (3/s) dos vídeos de `public/`; payload vazio é ignorado e contado; (2) com o lote presente (`tools/tag-generator/lote*/codes.txt`, só na máquina do William) reprova qualquer código do lote, em 5 formas, em arquivo de texto rastreado ou em `dist/faro`; (3) sem o lote (CI) o padrão "código com dígito Luhn mod 32 válido" só reprova dentro de `public/`: no resto do repositório há centenas de códigos sintéticos válidos (testes, specs, telas), então ali só se informa a contagem. **O CI, portanto, não prova "nenhum código real em texto"; quem prova é a máquina com o lote.** Imprime só caminhos e contagens, nunca código nem conteúdo de QR.
- **Exceção (decisão de 2026-12-06)**: as imagens `public/landing/tag-*.{avif,webp,jpg}` (regex por caminho, nunca por valor de código) ficam fora do leitor de QR e da busca de código. `tag-*.png`, `tag-*` fora de `public/landing/` e qualquer outro nome continuam reprovando (testado).
- **Controles (vermelho/verde)**: QR sintético em PNG reprova; o mesmo QR em `public/landing/tag-1600.jpg` passa e, copiado como `foto-1600.jpg`, reprova; `tag-1600.png` e `src/tag-1600.png` reprovam; código sintético válido fora do lote não reprova, o do lote reprova nas formas `XXXXXXXXX`, `XXXX-XXXX-X`, `XXXX XXXX X` e só o corpo de 8 (minúsculas), sem o gate imprimir o código; sem lote, só `public/` reprova.
- **Contagens (build de 2026-12-06 com as fotos)**: 88 imagens e 4 vídeos varridos, 9 imagens da exceção ignoradas (`tag-{640,1080,1600}.{avif,webp,jpg}`), 2 falsos positivos de payload vazio ignorados; texto: 54 códigos do lote x 5 formas, 1671 arquivos de texto (1463 rastreados/públicos + 357 de `dist/faro`): **0 ocorrências**. Duração ~2 min.
- **Resultado: VERMELHO, e o gate está certo.** `specs/005-landing-page/screens/r3-tag-390.png` e `r3-tag-1440.png` (commit `884f90c`, T044) são capturas da seção "A tag" e têm o QR da foto **legível**. A exceção é só para `public/landing/tag-*`, então não foi ampliada. Correção (frontend, não QA): recapturar as duas telas sem a foto legível (por exemplo, borrando a região do QR) ou removê-las do git, e só então rodar o gate de novo. Por isso **T045 fica sem `[x]`**.
- **T030 refeita** (build novo com CTAs `<a href="/auth/criar-conta">`, "Entrar" na barra e a foto da tag; servidor de produção local, 3 rodadas): axe A/AA em 390/768/1440 com interruptor mudado, modo perdido, pergunta aberta e, abaixo de 1024 px, menu aberto: **9 de 9, zero violações**. `e2e-real/a11y-screens.spec.ts` não referenciava `landing-menu-login` nem contava itens do menu: **não precisou de edição**. `e2e-real/landing-prod.spec.ts`: **15 de 15** (duas rodadas completas; na primeira rodada 1 teste de navegação `/?codigo=` falhou por timeout e passou 3 de 3 isolado e na rodada seguinte: tratado como lentidão de partida a frio, não reproduzido), nada nele assume "sem ação".
- **Condição de produção**: a landing com a foto só vai ao ar depois que o código da foto estiver `void` (`docs/importar-lote-001.md`, "Passo final"). O gate não verifica isso (não conhece o código); é passo manual do William.

## Fechamento da T033, T043, T044 e T045 (2026-12-06, sessão principal)

Prova contra o build de produção feito no commit `98d48fa` (HTML pré-renderizado de `/`):

- Seis CTAs (`quero-a-tag` ×4, `comecar-essencial`, `comecar-familia`) como `<a href="/auth/criar-conta">`; nenhum
  `<button data-cta>`; único `href` absoluto: o canonical.
- `landing-tag-image` ×1, nenhum placeholder; `landing-header-login-compact` ×1; `landing-menu-login` ×0; nada de
  `/dev/ui` no pacote. Colchetes visíveis: só `[PREÇO]` ×2, cada um ao lado do selo "Prévia".
- `npm run check:landing-codes`: 86 imagens e 4 vídeos varridos, 9 da exceção da foto da tag ignoradas, 0 códigos
  do lote em 1671 arquivos de texto. Para chegar ao verde foram retiradas do git as duas capturas
  `r3-tag-{390,1440}.png`, que mostravam o QR da foto legível fora da exceção.
- **Condição de produção (não verificável pelo gate)**: o código da foto é de uma tag real do lote-001, queimada por
  decisão do William. **A landing só vai a produção depois de ele estar `void` no banco**
  (`docs/importar-lote-001.md`, "Passo final").
- **T031 (Lighthouse) segue sem `[x]`**: o job existe e as notas locais passam, mas o "Feito quando" pede o job
  verde no GitHub, e ele ainda não rodou lá. Risco conhecido: margem de ~70 ms no LCP e TBT instável.

## T032 e T034 (2026-12-06)

- **T032**: crítica da Impeccable em 320, 390, 768, 1024 e 1440 (sem achado P0). Aplicadas: controle de pausa do vídeo
  subido acima da sobreposição da seção seguinte (5/5 pontos recebem clique nas cinco larguras), título do hero sem
  "a" órfão em 768, foto da tag alinhada à coluna do texto em 768, faixa branca da moldura de celular trocada pelo navy
  do rodapé (só na landing), título da chamada final centrado com a foto em 1440 e alvo de "Entrar" de 44px. Medido
  sem mudança: botão do plano Essencial em 390 (artefato de captura). **Não aplicados, de propósito**: ordem dos
  planos no desktop (Essencial à esquerda é o pedido; "recomendado primeiro" vale só no celular) e o texto do
  `DESIGN.md` sobre o cabeçalho do celular, que foi atualizado em vez de a página mudar. Provas: 273 e2e da landing,
  guarda de pixels 21/21, `check:landing-codes`, rota `/` 159,6 kB gzip (teto 170), rota da tag 133,3 kB (teto 134,5).
  Capturas finais em `screens/r4-*.png`, com a foto da tag escondida (o gate reprova QR legível fora da exceção).
- **T034**: linha da 005 em "Recent Changes" do `CLAUDE.md` atualizada com o resultado.
- **Em aberto**: T031 (job do Lighthouse verde no GitHub: exige push); código queimado `void` antes de produção;
  `/security-review` e `/code-review` (gate humano).

## T031 fechada (2026-12-06, depois do push)

No PR nº 14 (run `47690151519`), todos os checks passaram: `app` (2m10s), `supabase` (4m14s), `e2e` com backend real (16m16s),
**`lighthouse` (1m33s, verde no GitHub)** e a Vercel. O "Feito quando" da T031 (job verde) está cumprido. O risco anotado antes
(LCP com ~70 ms de folga, TBT instável) continua valendo: se uma rodada futura ficar vermelha, o caminho é reduzir o JS do hero
e da demonstração, não subir o teto. O `e2e` verde também é a prova que faltava para o job `e2e-real` citado na T093 da 003.
