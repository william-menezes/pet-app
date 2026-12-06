# Tasks: Landing page do Faro

**Input**: `specs/005-landing-page/` (spec.md, plan.md, research.md, data-model.md, contracts/, quickstart.md)
**Prerequisites**: branch `005-landing-page` (parte da `003-tag-qr`, que traz a `002` e a `004`).
**Executor**: agente **Sonnet**, pelos subagentes `frontend-angular` (**FE**) e `qa-engineer` (**QA**). Não há
tarefa de backend. Quem executa não tem memória da conversa que gerou este arquivo.

## Regras para quem executa

1. **Leia antes de começar**: `CLAUDE.md`, `.specify/memory/constitution.md`, `DESIGN.md` (inclusive a seção
   **"Landing"**), a spec, o plano, `research.md`, `data-model.md` e os três arquivos de `contracts/`.
2. **Uma tarefa por vez**, na ordem. Marque `[x]` ao concluir. Não pule o "Feito quando".
3. **Não improvise.** Se um contrato for ambíguo ou contradisser a constituição ou o `DESIGN.md`, **pare e
   relate**.
4. **A página de resgate não pode mudar (FR-027).** Os arquivos `rescue-view.html`, `rescue-view.ts`,
   `public-layout.ts` e `public-footer.ts` só mudam como manda `contracts/rescue-view-embedding.contract.md`, e só
   depois de T020. Diferença de pixels diferente de zero em T021 = pare e relate.
5. **Sem backend**: nenhuma migration, RPC, Edge Function, rota do Express ou mudança de cabeçalho de segurança
   (`vercel.json` e `src/security-headers.ts` ficam iguais). **Nenhuma dependência nova no `package.json`.**
6. **Repositório público**: nenhum código de tag real em arquivo versionado. Exemplo único: `7K3M-Q9XA-C`.
   **Nunca abra nem copie** `design/landing/mockup-tag-REFERENCIA-codigo-real-NAO-PUBLICAR.png`.
7. **CSP**: nada de `<script>` em linha (exceto o bloco de dados JSON-LD da T027), nada de replay de eventos ou
   hidratação incremental, nenhuma URL de terceiro.
8. **UI**: ZardUI + Tailwind v4 com os tokens de `src/styles.css`; sem PrimeNG; três larguras (base, `md`,
   `xl`); sem overlay; tema claro; textos em PT-BR com `i18n`/`$localize`; sem emoji. Não há tela de
   referência da landing em `design/telas-v2/`: o visual sai do `DESIGN.md` ("Landing") e passa pela revisão
   da T032.
9. **Fronteira**: `features/public/` não importa `core/auth`, `core/account`, `core/pets` (serviço) nem
   `features/pets|activation|scans|admin`. `check:boundary` e `check:bundle` não se afrouxam.
10. `data-testid` exatamente como em `contracts/landing-page.contract.md` §1.
11. **Depois de cada fase**: `npm run lint`, `npm test -- --watch=false`, `npm run build`, `npm run check:ui`,
    `npm run check:bundle`, `npm run check:headers`, `npm run check:templates`, e os e2e locais da fase. Tudo
    verde antes de seguir.
12. **Git**: branch `005-landing-page`; nunca commitar em `homolog` ou `master`; mensagens no padrão do
    repositório (`:sparkles: feat: …`).
13. Não edite outras specs, `tools/tag-generator/` nem os originais em `design/landing/`.
14. Registre números, medições e decisões em `specs/005-landing-page/execution-log.md` (criado na T004).

## Format: `- [ ] ID [P?] [Story] [FE|QA] Descrição`

- **[P]**: pode rodar em paralelo com outras [P] da mesma fase (arquivos diferentes, sem dependência).
- **🔒**: depende do William.
- **Feito quando**: verificação que precisa passar.

---

## Phase 1: Setup

- [x] T001 🔒 Instalar o ffmpeg na máquina (`winget install Gyan.FFmpeg`) **com autorização do William**.
  **Feito quando**: `ffmpeg -version` e `ffprobe -version` respondem num terminal novo.
  *Feito em 2026-12-01 (ffmpeg 9.1, full build). O winget não atualiza o PATH de sessões já abertas: o
  executável está em `%LOCALAPPDATA%\Microsoft\WinGet\Packages\Gyan.FFmpeg_Microsoft.Winget.Source_8wekyb3d8bbwe\ffmpeg-9.1-full_build\bin\`.
  O script da T002 aceita `FFMPEG` e `FFPROBE` como variáveis de ambiente, com o `PATH` como alternativa.*
- [x] T002 [FE] `scripts/landing-assets/build.mjs`: gera `public/landing/` a partir de `design/landing/`
  (`caramelo-loop.mp4`, `caramelo-retrato.jpg`), com a lista, os formatos e os tetos de `research.md` R7 e
  `contracts/routes-and-assets.contract.md` §3. Vídeos com `-an` e `+faststart`. Falha se um arquivo passar do
  teto. Commit dos arquivos gerados. **Depende de T001.**
  **Feito quando**: todos os arquivos existem dentro do teto; `ffprobe` mostra **nenhuma** trilha de áudio nos
  quatro vídeos; rodar o script duas vezes não muda nada (`git status` limpo).
- [x] T003 [P] [FE] `src/app/models/pet-limits.ts` com `PET_NAME_MAX = 40`; `core/pets/pet.service.ts` passa a
  reexportá-lo (research R12). **Feito quando**: testes atuais verdes, sem nenhuma edição neles.
- [x] T004 [P] [QA] Criar `execution-log.md` e registrar as linhas de base: saída do `check:bundle` (tamanho gzip
  da rota da tag e da rota `/` atual) e o commit medido. **Feito quando**: números anotados.

**Checkpoint**: mídia gerada, linha de base anotada.

---

## Phase 2: Foundational (bloqueia todas as histórias)

- [x] T005 [FE] Esqueleto da landing em `features/public/landing/` substituindo o componente provisório:
  - estrutura e ordem das seções, `id` de âncora, marcos e o atalho "Pular para o conteúdo" (contrato §1),
    com cada seção como componente vazio;
  - tema claro forçado na raiz;
  - `landing-cta.ts` com `LANDING_CTA = { href: null }` e o componente do botão (`<button type="button">` sem
    ação quando `null`; `<a href>` quando houver endereço; disco de seta do `DESIGN.md`);
  - `landing-motion.ts` (data-model MotionState): "reduzir movimento" acompanhado ao vivo, `paused`, revelação
    ao rolar e sombra do cabeçalho por sentinela (research R9 e R10), com conteúdo visível sem JS;
  - `e2e/smoke.spec.ts` atualizado para o novo testid (`landing-hero`).

  **Feito quando**: teste unitário do botão (sem destino: clicar não navega e não lança erro; com destino: vira
  link) e do serviço de movimento (reduzido não liga nada; pausa reflete em `data-motion`); `/` pré-renderiza.
- [x] T006 [P] [QA] Rotas reservadas e cabeçalhos (`contracts/routes-and-assets.contract.md` §1):
  - `app.routes.spec.ts` lê o primeiro nível de `public/` e acrescenta as entradas à regra do Princípio VIII;
  - `scripts/security/check-headers.mjs` ganha as amostras novas.

  **Feito quando**: os dois verdes; prova manual registrada no log de que um arquivo temporário
  `public/ABCDEFGHJ` faz o teste reprovar (o arquivo é apagado depois).

**Checkpoint**: `/` abre o esqueleto; checagens verdes.

---

## Phase 3: User Story 1 — Visitante entende o que é o Faro e pede a tag (P1) 🎯 MVP

**Goal**: primeira tela, cabeçalho, faixa, "Por que o Faro", faixa de resgate, chamada final e rodapé.
**Independent Test**: abrir `/` num celular, seguir os links do cabeçalho e tocar nos quatro "Quero a tag".

- [x] T007 [US1] [FE] Faixa rolante com o botão "Pausar animações" (`DESIGN.md` "Landing"; research R9):
  - cópia duplicada com `aria-hidden`;
  - para com `:hover` e `:focus-within`;
  - parada com "reduzir movimento".

  **Feito quando**: teste de componente cobre o botão (`aria-pressed`, rótulo) e o `aria-hidden` da cópia.
- [x] T008 [US1] [FE] Cabeçalho (FR-010; contrato §2): logo oficial, três links para as âncoras (a partir de
  `md`), "Entrar" (`/auth/login`) e "Quero a tag"; `sticky`; sombra pelo sentinela; `scroll-margin-top` nas
  seções. **Feito quando**: teste de componente cobre os links e o destino de "Entrar".
- [x] T009 [US1] [FE] Primeira tela, parte estática (FR-014, FR-015, FR-019, FR-020):
  - painel noturno emoldurado;
  - `<picture>` com `hero-poster-*` (`fetchpriority="high"`, `width`/`height`);
  - título (`<h1>`), subtítulo, "Quero a tag" e "Ver como funciona" (`#demonstracao`);
  - atalho "Achou um pet? Digite o código" no celular;
  - rabiscos em SVG (`pathLength="1"`, até 2 s, já desenhados com "reduzir movimento").

  **Feito quando**: em 390×844, título, subtítulo, "Quero a tag", "Ver como funciona" e o atalho do código
  aparecem sem rolar (teste e2e da T015).
- [x] T010 [US1] [FE] Vídeo da primeira tela (research R6):
  - fontes só depois da hidratação, se não houver "reduzir movimento" nem economia de dados;
  - 720 ou 1080 conforme a largura;
  - aparece no `playing`;
  - botão de pausar e retomar;
  - para e some se a preferência mudar;
  - falha deixa a imagem.

  **Feito quando**: teste de componente cobre o "não liga com reduzido/economia" e os estados do botão.
- [x] T011 [P] [US1] [FE] "Por que o Faro": quatro cartões (texto da spec), focinho e pedaços de QR flutuando,
  com pontos e olhos arredondados como na etiqueta, em navy 200 sobre fundo claro; parados com a pausa e com
  "reduzir movimento". **Feito quando**: teste de componente cobre os quatro cartões.
- [x] T012 [P] [US1] [FE] Faixa de resgate com o texto da spec. **Feito quando**: teste de componente cobre o
  texto.
- [x] T013 [P] [US1] [FE] Chamada final: `cta-caramelo-*` recortada com a borda de cima em arco, texto e "Quero a
  tag". **Feito quando**: teste de componente cobre o `alt` e o botão.
- [x] T014 [P] [US1] [FE] Rodapé noturno: `logo-full-dark.svg`, "Como funciona" (`#demonstracao`), "Perguntas",
  "Entrar", Termos (`/legal/termos`) e Privacidade (`/legal/privacidade`); **sem** contato e sem redes.
  **Feito quando**: teste de componente cobre os links e a ausência de contato.
- [x] T015 [US1] [QA] `e2e/landing.spec.ts`, parte US1, nas três larguras:
  - primeira tela sem rolar;
  - âncoras com o título visível abaixo do cabeçalho;
  - os quatro "Quero a tag" com `data-cta` e nenhuma navegação ou erro de console ao clicar;
  - "Entrar" leva a `/auth/login`;
  - sombra do cabeçalho ao rolar;
  - vídeo pausa e retoma;
  - com `reducedMotion: 'reduce'`: nenhuma requisição de vídeo, faixa parada;
  - a requisição do vídeo só começa depois da imagem da primeira tela;
  - o texto da página não contém `R$`, `mensalidade`, `assinatura`, `NFC`, `depoimento`.

  **Feito quando**: verde.

**Checkpoint**: US1 completa e testada sozinha.

---

## Phase 4: User Story 2 — Quem achou um pet digita o código (P1)

**Goal**: campo do código com validação antes de sair da página.
**Independent Test**: digitar códigos de cada tipo e conferir o destino.

- [x] T016 [US2] [FE] `code-entry/code-entry.parse.ts` puro (data-model CodeEntryResult), reutilizando
  `normalize`, `isValid` e `codeFromQr` de `core/tag-code`. **Feito quando**: teste unitário cobre:
  - vazio;
  - minúsculas, hífens e espaços;
  - `O`, `I` e `L`;
  - 8 e 10 caracteres;
  - caractere fora do alfabeto;
  - dígito errado (`7K3MQ9XAD`);
  - endereço com e sem `https://`;
  - outro domínio;
  - dois segmentos;
  - entrada de 80 caracteres.
- [x] T017 [US2] [FE] Componente do campo (research R5; contrato §2 e §4):
  - formulário `GET /` com `name="codigo"`;
  - envio interceptado e `location.assign('/' + código)` quando válido;
  - erro com `aria-invalid` e `aria-live`;
  - atributos do teclado;
  - leitura de `?codigo=` depois da hidratação.

  **Feito quando**: teste de componente cobre válido (navegação chamada uma vez), inválido (sem navegação,
  mensagem, foco) e `?codigo=`.
- [x] T018 [US2] [QA] `e2e/landing.spec.ts`, parte US2:
  - `7k3m q9xa c` e `https://tagfaro.com.br/7K3M-Q9XA-C` saem da landing para `/7K3MQ9XAC`;
  - `7K3MQ9XAD` mostra erro e **não** faz requisição a `/7K3MQ9XAD`;
  - `/?codigo=7K3MQ9XAC` navega depois de hidratar;
  - o atalho do celular está na primeira tela e leva ao campo.

  **Feito quando**: verde.

**Checkpoint**: US1 + US2 = landing publicável sem a demonstração.

---

## Phase 5: User Story 3 — Demonstração ao vivo (P2)

**Goal**: a própria página de resgate, em layout de celular, mudando com os controles.
**Independent Test**: com a rede monitorada, mexer em cada controle e conferir a prévia.

- [x] T019 [US3] [FE] Página de desenvolvimento `/dev/ui/public/rescue` (só em dev, como o resto de `/dev/ui`):
  seis estados da página da tag com perfis fixos (resgate, modo perdido, sem foto, visão do dono, não ativada,
  não encontrada), foto `public/landing/pacoca-demo.webp`. **Não mexe** em nenhum arquivo da página de resgate.
  **Feito quando**: `e2e/dev-gallery.spec.ts` confere que os seis estados aparecem.
- [x] T020 [US3] [QA] `e2e/rescue-pixels.spec.ts` (`contracts/rescue-view-embedding.contract.md` §4): seis
  estados + `/legal/termos` em 390, 768 e 1440 px, página inteira, animações desligadas, `maxDiffPixels: 0`.
  Rodar com `--update-snapshots` **antes** da T021 e commitar as referências.
  **Feito quando**: referências versionadas; uma segunda execução sem mudança passa.
- [x] T021 [US3] [FE] Variantes `pub-md`, `pub-xl` e `in-preview` em `src/styles.css`, troca de classes nos três
  arquivos e a entrada `photoPriority` (contrato §1); teste unitário `rescue-view-variants.spec.ts` (sem `md:` ou
  `xl:` soltos). **Feito quando**:
  - `e2e/rescue-pixels.spec.ts` passa com diferença zero **sem** atualizar referências;
  - os testes atuais da página de resgate e da prévia do app passam sem edição;
  - o `check:bundle` da rota da tag fica dentro de +1 kB da linha de base.
- [x] T022 [US3] [FE] `demo/demo-profile.ts`: `toDemoProfile`, `DEMO_BASE`, resumo acessível e rótulo da ação
  (data-model). Teste FR-048A: os códigos de exemplo do código-fonte da landing não estão em nenhum
  `tools/tag-generator/lote*/codes.txt` presente (o teste é pulado se não houver lote local). **Feito quando**:
  testes unitários cobrem cada chave, o nome vazio, o limite de 40 e o resumo.
- [x] T023 [US3] [FE] Componente da demonstração:
  - campo de nome e cinco interruptores;
  - moldura com `data-preview-frame`, área rolável e `inert` (contrato da prévia §2);
  - `photoPriority="low"`;
  - resumo `sr-only`;
  - rolagem até o item que mudou, dentro da moldura;
  - no celular, controles compactos acima da prévia;
  - "Quero a tag para [nome]".

  **Feito quando**: teste de componente cobre que cada controle muda o DOM da prévia, o `inert` e o rótulo da
  ação.
- [x] T024 [US3] [QA] `e2e/landing.spec.ts`, parte US3:
  - interruptores e nome mudam a prévia;
  - modo perdido mostra "Me perdi de casa.";
  - clicar no WhatsApp da prévia não abre nada;
  - nenhuma requisição de rede durante o uso (registrar requisições depois do carregamento);
  - Tab nunca entra na prévia;
  - em 390×844, depois de cada interruptor, o controle e o item da prévia estão na tela juntos;
  - recarregar volta ao exemplo;
  - nada em `localStorage`, `sessionStorage` ou cookies.

  **Feito quando**: verde.

**Checkpoint**: demonstração completa; página de resgate idêntica.

---

## Phase 6: User Story 4 — Perguntas frequentes (P2)

- [x] T025 [US4] [FE] Perguntas em `<details>`/`<summary>` (research R11; `DESIGN.md` "Landing"), seis perguntas
  da spec, sem a de mensalidade. **Feito quando**: teste de componente cobre as seis e a ausência da de
  mensalidade.
- [x] T026 [US4] [QA] `e2e/landing.spec.ts`, parte US4:
  - abrir e fechar por Enter e Espaço;
  - estado exposto (`open`);
  - com JavaScript desligado (`javaScriptEnabled: false`), as perguntas abrem e os links funcionam.

  **Feito quando**: verde.

---

## Phase 7: User Story 5 — Busca e compartilhamento (P3)

- [x] T027 [US5] [FE] Cabeça do HTML (contrato §3):
  - `Title`, `Meta`, canônico, Open Graph e Twitter;
  - JSON-LD `Organization` por `Renderer2`;
  - remoção no `ngOnDestroy`;
  - título da rota `''` atualizado.

  **Feito quando**: o HTML pré-renderizado em `dist/` contém todas as tags e o JSON-LD; `check:templates` verde.
- [x] T028 [P] [US5] [FE] `public/robots.txt` e `public/sitemap.xml` (contrato de rotas §2). **Feito quando**: o
  teste da T006 continua verde com as duas entradas novas.
- [x] T029 [US5] [QA] `e2e-real/landing-prod.spec.ts` (servidor de produção, CI):
  - tabela de pedidos do contrato de rotas §1;
  - HTML cru de `/` com as meta tags e o JSON-LD;
  - cabeçalhos de `/` na política `app`;
  - zero requisições fora da origem e zero cookies no carregamento;
  - zero eventos `securitypolicyviolation` (capturados por `addInitScript`);
  - a página da tag continua com `noindex` e título genérico.

  **Feito quando**: verde no CI.

---

## Phase 7B: Revisão 2 (pedido do William em 2026-12-05)

**Leia antes**: a seção "Revisão 2" da spec (vale sobre os FR), o `DESIGN.md` (seção "Landing", já atualizada),
a exceção da constituição v2.2.0 e o pedido de origem, resumido na spec. Decisões já tomadas: planos como
prévia; vídeo para sozinho após 3 voltas + controle pequeno; menu do celular **sem overlay**.
**Continuam valendo**: guarda de pixels da página de resgate (21 referências, nada em `rescue-view.*`,
`public-layout.ts`, `public-footer.ts`), teto de 170 kB gzip na rota `/` (hoje 156,5) e de 134,5 kB na rota da
tag, sem terceiros, sem storage, sem placeholder visível em página pública. Antes de cada tela: carregar a
skill `impeccable`. Teste em 320, 360, 390, 768, 1024 e 1440 px.

- [x] T035 [FE] Mídia e primeira tela:
  - atualizar `scripts/landing-assets/build.mjs` para a origem nova `design/landing/caramelo-loop-v2.mp4`
    (cópia de `C:\Users\willi\Downloads\gemini_generated_video_363d9fe0.mp4`, que fica fora do git);
  - medir o último e o primeiro quadro (ex.: PSNR/SSIM via ffmpeg) e registrar no log; se houver salto,
    fundir o fim com o início (~300 ms) **dentro do arquivo gerado**;
  - regenerar `hero-poster-*`, `hero-loop-*` e `og-caramelo.jpg` a partir do vídeo novo (tetos de R7;
    áudio fora; rodar duas vezes não muda nada);
  - remover a faixa rolante (`marquee/`, estilos, testes, o botão "Pausar animações" e o estado `paused`
    que só ela usava) e o botão de pausa grande do hero;
  - vídeo: **para no último quadro depois de 3 voltas**; controle pequeno (ícone 44 px, sem texto,
    `aria-pressed`, nome acessível) para pausar e retomar; com "reduzir movimento" só a imagem;
  - título do hero com `clamp()` (40–46 px no celular), botões principais em largura total no celular.

  **Feito quando**: testes de componente cobrem o fim após 3 voltas e o controle; nenhum resquício de
  faixa/`landing-marquee`/`landing-motion-toggle` no código; os tamanhos da mídia dentro dos tetos; capturas
  em 390, 768 e 1440.
- [x] T036 [FE] Cabeçalho (spec, revisão item 4): desktop com logo, Como funciona, Planos, Perguntas, espaço,
  Achei um pet, Entrar e Quero a tag; celular com logo, Quero a tag compacto e botão de menu que **expande uma
  lista abaixo do cabeçalho** (`<details>`, sem overlay, sem prender foco, fecha com Esc e ao tocar num link,
  funciona sem JS). Âncoras com `scroll-margin-top` igual à altura do cabeçalho. "Achei um pet" e o atalho do
  hero apontam para `#achou-um-pet` (no bloco final). **Feito quando**: teste de componente cobre links,
  Esc e o fechamento ao tocar; sem rolagem horizontal em 320.
- [x] T037 [P] [FE] Seção "Como funciona" (`how/`, `id="como-funciona"`), textos da revisão item 5, lista vertical
  numerada no celular e três colunas no desktop, ícones Boxicons já usados no projeto (acrescente nomes em
  `faro-icons.ts` sem trocar os existentes). `#demonstracao` deixa de ser o destino de "Como funciona" e
  "Ver como funciona" (agora `#como-funciona`). **Feito quando**: teste de componente cobre os três passos.
- [x] T038 [FE] Demonstração (revisão item 6): celular com a prévia **primeiro**, escalada a no máximo ~70svh e os
  controles abaixo (chips rolantes na horizontal se ficar longo); desktop em duas colunas com o celular de
  exemplo `sticky` e escalado para `max-height: calc(100svh - header - 48px)` mantendo a proporção, sem
  cortar; a seção nunca passa da altura da tela. Nada muda na `RescueView`. **Feito quando**: captura em 390×844,
  768×1024, 1024×768 e 1440×900 prova que a seção cabe na tela (teste e2e mede a altura); o guarda de pixels
  continua 21/21.
- [x] T039 [P] [FE] Seção "A tag" (`tag/`, `id="a-tag"`), no lugar de "Por que o Faro" (remover `why/`, os
  pedaços de QR flutuando e o `id="por-que"` e `landing-why-*`): título "Pequena na coleira. Fácil para quem
  acha.", imagem **placeholder** "[FOTO DA TAG FRENTE/VERSO]" (visível como placeholder só se o William aprovar
  assim; ver pergunta no relatório) e os quatro diferenciais da revisão item 7; celular em coluna única.
  **Feito quando**: teste de componente cobre os quatro textos e a ausência de "dados físicos".
- [x] T040 [FE] Planos e perguntas (revisão itens 8 e 9): seção "Planos" (`id="planos"`) com selo, dois cartões,
  recomendado primeiro no celular, sem os valores [N], botões "Começar com…" sem ação (mesmo componente do CTA),
  faixa navy "A página do seu pet não depende de pagamento" logo abaixo (mover a atual). Perguntas: todas
  fechadas menos a primeira, mais "O que acontece se eu cancelar o plano?" e "Quanto custa?"; **sem** "Funciona
  para gatos?". **Feito quando**: testes de componente; nenhuma string com `[PREÇO]` sem o selo de prévia ao
  lado e nenhum "[N]" ou "[A CONFIRMAR]" visível.
- [x] T041 [FE] Bloco final (revisão itens 10 e 11): chamada final sem a foto cortada, faixa clara "Achou um pet?"
  com o campo movido de `code-entry/` (`id="achou-um-pet"`, máscara `XXXX-XXXX-X`, a frase "Também serve para
  ativar a sua tag" removida, mesmos testids e mesma lógica) e o rodapé refeito (sem coluna de contato nem CNPJ).
  **Feito quando**: testes de componente; `e2e` do campo continua passando com o campo na nova posição.
- [x] T042 [QA] Atualizar `e2e/landing.spec.ts` (inclui o trabalho parcial sem commit do QA anterior) à nova estrutura
  e fechar T024 e T026: ordem das seções, cabeçalho nas três larguras, menu do celular, vídeo (3 voltas e
  controle), seção da demonstração cabendo na tela em 390×844/768×1024/1024×768/1440×900, `h1` e axe ignorando
  `[inert]`, cinco "Quero a tag"/"Começar com" sem ação e sem erro, primeira pergunta aberta e as demais
  fechadas, sem JS. **Feito quando**: três rodadas verdes.
- [x] T043 [sessão principal] Reescrever na spec os FR afetados pela revisão (FR-006, FR-008, FR-009, FR-010,
  FR-016, FR-019, FR-021, FR-036, FR-037) para a spec ficar uma fonte só, e atualizar `contracts/landing-page.contract.md`
  (seções, ids, testids, textos). **Feito quando**: revisado pelo William.

- [x] T044 [FE] Foto da tag na seção "A tag" (decisão de 2026-12-06: código queimado, ver `docs/decisoes-pivo.md`):
  - original em `design/landing/tag-frente-verso.jpg` (2400×1792, fora do git);
  - acrescentar ao `scripts/landing-assets/build.mjs` as versões `tag-{640,1080,1600}.{avif,webp,jpg}` (tetos:
    AVIF 640 ≤ 60 KB, AVIF 1080 ≤ 120 KB, AVIF 1600 ≤ 200 KB; WebP/JPG proporcionais), sem EXIF, determinístico;
  - ligar em `TAG_IMAGE` (`tag/tag.ts`) com `<picture>`, `width`/`height` (sem layout shift), `loading="lazy"`,
    `sizes` pela área real, e `alt` descritivo ("Tag do Faro de frente, com o logo, e de verso, com o QR Code e o
    código impresso embaixo."). **Remover o placeholder visível** e o rótulo "[FOTO DA TAG FRENTE/VERSO]";
  - **não ler, não citar e não copiar o código impresso na foto** para nenhum texto, teste ou commit;
  - capturas `screens/r3-tag-{390,1440}.png`.

  **Feito quando**: build e testes verdes, a rota `/` dentro de 170 kB gzip (imagens não contam no JS) e o
  Lighthouse local não piora (LCP, CLS 0); imagens dentro dos tetos.
- [x] T045 [QA] Ajustar o gate FR-048A (T033) para a exceção pontual: o leitor de QR e a busca de códigos reais
  passam a **ignorar apenas** a imagem `public/landing/tag-*` e o código queimado (sem imprimir nenhum código),
  e continuam reprovando qualquer outro código ou QR legível. Registrar no log que a produção só sai com o código
  `void` (`docs/importar-lote-001.md`, "Passo final"). **Feito quando**: gate verde com a exceção e vermelho se
  um segundo código real aparecer (teste de controle com um QR sintético).

---

## Phase 8: Polish & verificação

- [x] T030 [QA] `e2e-real/a11y-screens.spec.ts`: axe em `/` nas três larguras, com um interruptor da
  demonstração mudado e uma pergunta aberta. **Feito quando**: zero violações A/AA.
- [ ] T031 [QA] Lighthouse no CI (research R13):
  - `lighthouserc.json` e um job `lighthouse` em `.github/workflows/ci.yml`;
  - build, servidor de produção e `@lhci/cli` com versão fixa conferida por `npm view`;
  - celular, 3 execuções, ≥ 0,90 nas quatro categorias;
  - `canonical` pulado só no CI;
  - relatório como artefato.

  Conferir o orçamento do plano (JS de `/` ≤ 170 kB gzip; rota da tag ≤ +1 kB) e anotar tudo no log.
  **Feito quando**: job verde e números no log. Se um teto não fechar, **pare e relate**.
- [x] T032 [FE] Revisão visual com a skill `impeccable` nas três larguras, contra o `DESIGN.md` ("Landing").
  Corrigir o que estiver fora do sistema. Salvar capturas de 390, 768 e 1440 px em
  `specs/005-landing-page/screens/` para o William. **Feito quando**: capturas salvas e achados registrados no
  log.
- [x] T033 [QA] Gate de segurança e privacidade:
  - FR-048 (sem terceiros, cookies ou armazenamento) e FR-048A (nenhum código real em `public/landing/`,
    `src/` e testes; conferido com os lotes locais);
  - CTA sem ação;
  - `/dev/ui` fora do build de produção;
  - CSP e cabeçalhos iguais aos de antes (`git diff` vazio em `vercel.json` e `security-headers.ts`).

  **Feito quando**: relatório no log, sem pendência.
- [x] T034 [FE] Documentação: atualizar a linha da `005` em "Recent Changes" do `CLAUDE.md` com o resultado
  (a linha já existe desde o plano) e fechar o `execution-log.md`. **Feito quando**: revisado pela sessão
  principal.

---

## Dependencies & Execution Order

- **Setup → Foundational → histórias.** T002 depende de T001 (🔒). T019 usa a foto gerada em T002.
- **US1** e **US2** dependem só da Phase 2 e podem andar em paralelo.
- **US3** depende da Phase 2. Dentro dela, a ordem **T019 → T020 → T021** é obrigatória (referência de pixels
  antes da troca de classes).
- **US4** e **US5** dependem só da Phase 2.
- **Polish** depois de todas as histórias.

### Parallel Opportunities

- Phase 1: T003 e T004 enquanto T001/T002 esperam o ffmpeg.
- Phase 2: T006 em paralelo com T005.
- US1: T011, T012, T013 e T014 em paralelo depois de T009.
- US2, US4 e US5 podem andar ao lado de US1.

## Implementation Strategy

1. **MVP**: Phases 1 a 4 (US1 e US2). A landing já explica o produto e atende quem achou um pet.
2. **Segundo incremento**: US3, a demonstração, com o gate de pixels.
3. **Terceiro**: US4 e US5.
4. **Polish**: axe, Lighthouse, revisão visual e gate de segurança.
5. Pare em cada checkpoint, rode a verificação e relate antes de seguir.

## Verificação final

```bash
npm run lint
npm test -- --watch=false
npm run build
npm run check:ui && npm run check:bundle && npm run check:headers && npm run check:templates
npx playwright test e2e/landing.spec.ts e2e/rescue-pixels.spec.ts e2e/dev-gallery.spec.ts e2e/smoke.spec.ts
# CI: e2e-real (landing-prod, a11y-screens) e job lighthouse
```
