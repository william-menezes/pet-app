# Research: Landing page do Faro

**Feature**: `005-landing-page` | **Data**: 2026-12-01 | **Spec**: [spec.md](spec.md)

Cada item: **Decisão**, **Por quê**, **Alternativas descartadas**. O estado do código citado foi conferido na
branch `005-landing-page` (que parte da `003-tag-qr`).

---

## R1. Onde a landing mora

**Decisão**: continua em `src/app/features/public/landing/`, substituindo o componente provisório da `002`. A
rota `''` e o modo `Prerender` já existem (`app.routes.ts`, `app.routes.server.ts`).

**Por quê**: duas checagens que já rodam no CI valem para tudo o que está em `features/public/` e cobrem
exatamente o FR-004 (a landing não pode carregar o app autenticado nem a biblioteca de autenticação):
`check:boundary` (regra de ESLint que barra `core/auth`, `features/pets` etc.) e `check:bundle` (o fecho de
pacotes das rotas públicas não pode conter o supabase-js nem o app). Mudar de pasta obrigaria a estender as
duas.

**Alternativas**: `features/landing/` (sugestão do pedido). Não traz isolamento extra (a rota já é carregada
sob demanda) e tiraria a landing das checagens de fronteira.

## R2. Renderização e hidratação

**Decisão**: `/` continua em `RenderMode.Prerender`, com hidratação pura, como no resto do app. **Sem** replay
de eventos e **sem** hidratação incremental.

**Por quê**: `app.config.ts` registra que o replay de eventos (e a hidratação incremental, que o liga) embute
`<script>` que a CSP (`script-src 'self'`) bloqueia, e a CSP não se afrouxa. Por isso tudo o que precisa
funcionar antes da hidratação usa HTML nativo: links e âncoras, perguntas em `<details>`, formulário do código
com `method="get"` e a demonstração já renderizada com o exemplo.

**Alternativas**: hidratação incremental com `@defer (hydrate on viewport)` para a demonstração. Reduziria o JS
inicial, mas exige o replay de eventos (CSP).

## R3. A prévia da demonstração é a própria página de resgate

**Problema**: a `RescueView` e a casca `PublicLayout`/`PublicFooter` usam pontos de quebra de **viewport**
(`md:` e `xl:`, cerca de 70 classes). Dentro de uma moldura de celular de 390px num computador, ela mostraria o
layout de desktop.

**Decisão**: duas variantes próprias no `src/styles.css`, iguais a `md:` e `xl:` exceto dentro de um elemento
marcado como moldura de prévia, e uma variante para neutralizar a altura de tela cheia dentro dela:

```css
/* Iguais a md: e xl: (mesmos valores de quebra); desligadas dentro de [data-preview-frame]. */
@custom-variant pub-md {
  @media (width >= 48rem) { &:where(:not([data-preview-frame] *)) { @slot; } }
}
@custom-variant pub-xl {
  @media (width >= 80rem) { &:where(:not([data-preview-frame] *)) { @slot; } }
}
/* Só dentro da moldura. */
@custom-variant in-preview (&:where([data-preview-frame] *));
```

Em `rescue-view.html`, `public-layout.ts` e `public-footer.ts`, todo `md:` vira `pub-md:` e todo `xl:` vira
`pub-xl:`; o `min-h-dvh` da casca ganha `in-preview:min-h-0`. Fora da moldura o CSS resultante é a **mesma**
media query, e `:where()` não muda a especificidade: a página de resgate real fica idêntica (FR-027). Os valores
de quebra têm de ser os mesmos do tema; se o tema redefinir `--breakpoint-md`/`--breakpoint-xl`, as variantes
usam os mesmos valores.

**Proteção** (FR-027): (1) antes da troca de classes, capturar a página de resgate (normal, modo perdido, sem
foto, visão do dono, tag não ativada e não encontrada) em 390, 768 e 1440 px; depois da troca, capturar de novo
na mesma máquina e exigir diferença zero de pixels; (2) um teste unitário que reprova `md:` ou `xl:` "soltos"
nesses três arquivos, para a regra não se perder.

**Alternativas**:
- **iframe** com uma rota de prévia: a CSP do app tem `frame-ancestors 'none'` e `X-Frame-Options: DENY` em
  todas as rotas (`src/security-headers.ts`). Afrouxar seria uma mudança de cabeçalho de segurança, e o iframe
  carregaria uma segunda instância do app.
- **Container queries**: a quebra passaria a ser a largura do contêiner e não a do viewport. No desktop a
  barra de rolagem (cerca de 15px) desloca as quebras de 768 e 1280: a página real mudaria numa faixa de
  larguras. Também exigiria um contêiner na raiz do app.
- **Cópia** da página só para a demonstração: proibido pelo FR-026.
- **Imagem** da página: não muda ao vivo.

## R4. Prévia inerte, exemplo fictício e prioridade da foto

**Decisão**:
- A moldura tem um elemento rolável (fora da parte inerte) e, dentro dele, a `RescueView` num contêiner com o
  atributo HTML `inert`. Assim os botões não respondem a toque, clique ou teclado, ficam fora da ordem do
  teclado e fora da árvore de acessibilidade, **inclusive antes da hidratação**. Ao lado, um parágrafo
  `sr-only` resume o que a prévia mostra (FR-030).
- A prévia usa `ownerView = false` (sem a faixa "Você está vendo como um estranho"). O botão do WhatsApp aponta
  para `#demonstracao` (nunca para `wa.me`). Telefone `(20) 90000-0000` (DDD 20 não existe no Brasil). Código
  `7K3M-Q9XA-C` (sintético: dígito válido, fora do lote-001).
- **Entrada nova na `RescueView`**: `photoPriority: 'high' | 'low'`, padrão `'high'` (página real igual). Com
  `'low'`, a foto sai com `loading="lazy"` e `fetchpriority="low"`, para não disputar com a imagem da primeira
  tela.
- Quando uma chave muda, a prévia rola **dentro da moldura** até o item que mudou (cálculo do deslocamento no
  elemento rolável; nunca `scrollIntoView`, que rolaria a página). Rolagem suave só sem "reduzir movimento".

**Alternativas**: `ownerView = true` desativa os botões, mas mostra a faixa do dono, que não faz sentido na
landing. Interceptar cliques por código não funciona antes da hidratação.

## R5. Campo do código

**Decisão**: formulário com `method="get"`, `action="/"` e campo `name="codigo"`.
- **Com JS**: o envio é interceptado. A entrada passa por um analisador puro:
  1. se tiver `/` ou `.`, é tratada como endereço (acrescenta `https://` se faltar) e vai para `codeFromQr`
     (`core/tag-code/qr-payload.ts`), que aceita só `tagfaro.com.br/<código>`;
  2. senão, `normalize` + `isValid` (`core/tag-code`);
  3. válido: **navegação completa** com `location.assign('/' + código normalizado)`; inválido: mensagem na
     hora, sem sair da página.
- **Antes da hidratação**: o envio recarrega `/?codigo=…`. Depois de hidratar, a landing lê o parâmetro e faz o
  mesmo: navega se for válido, ou mostra a mensagem com o foco no campo se não for.
- Atributos: `autocapitalize="characters"`, `autocorrect="off"`, `autocomplete="off"`, `spellcheck="false"`,
  fonte de 16px ou mais (o iOS não dá zoom), `maxlength="80"` (cabe um endereço colado), `aria-invalid` e
  `aria-describedby` na mensagem, com `aria-live="polite"`.

**Por que navegação completa**: a página da tag busca os dados no servidor (`resolveTagRoute` →
`PublicTagService`, com o estado transferido pelo SSR) e registra o scan depois de abrir. Abrir pelo roteador do
cliente pularia o SSR da página da tag.

**Alternativas**: uma rota nova no Express (`/buscar`) que redireciona. Funcionaria sem JS, mas é uma superfície
nova no servidor e nos cabeçalhos para ganhar só os segundos antes da hidratação.

## R6. Primeira tela: imagem e vídeo

**Decisão**:
- `<picture>` com o **quadro 0 do MP4** (AVIF, WebP e JPEG; larguras 720, 1080 e 1280), `<img fetchpriority="high"
  loading="eager">` com `width`/`height`. É a imagem da primeira tela (e da prévia de link, recortada).
- `<video muted playsinline loop>` **sem `src` e sem `autoplay` no HTML**. Depois da hidratação, se não houver
  "reduzir movimento" nem economia de dados (`navigator.connection.saveData`), o código põe as fontes (WebM VP9 e
  MP4 H.264; 720 px de largura abaixo de 768 px de viewport, 1080 px acima) e chama `play()`. O vídeo aparece por
  cima da imagem no evento `playing`. Falha ou recusa do `play()`: a imagem fica e nada aparece.
- Botão de pausar e retomar sobre o painel (`aria-pressed`, rótulo "Pausar vídeo"/"Retomar vídeo"), visível
  enquanto há vídeo. Se a preferência "reduzir movimento" mudar com a página aberta, o vídeo para e some.

**Por quê**: `autoplay` faz o navegador baixar o vídeo na hora, disputando banda com a imagem principal em 4G.

## R7. Arquivos de mídia

**Decisão**: script `scripts/landing-assets/build.mjs` (Node chamando o **ffmpeg**), que lê os originais em
`design/landing/` (fora do git) e grava as versões finais em `public/landing/` (versionadas). O ffmpeg não está
instalado na máquina: a instalação (`winget install Gyan.FFmpeg`) é uma tarefa que pede autorização do William.

| Arquivo | Origem | Formato | Teto |
|---|---|---|---|
| `hero-poster-{720,1080,1280}.{avif,webp,jpg}` | quadro 0 de `caramelo-loop.mp4` | 16:9 | 90 KB (AVIF 720) |
| `hero-loop-720.{webm,mp4}` | `caramelo-loop.mp4` | sem áudio, `+faststart` | 1,5 MB |
| `hero-loop-1080.{webm,mp4}` | `caramelo-loop.mp4` | sem áudio, `+faststart` | 3 MB |
| `og-caramelo.jpg` | quadro 0, 1200×630 | JPEG | 200 KB |
| `pacoca-demo.webp` | `caramelo-retrato.jpg`, 800 px de largura | WebP | 120 KB |
| `cta-caramelo-{640,1080}.{avif,webp,jpg}` | `caramelo-retrato.jpg` | retrato | 150 KB (AVIF 640) |

- O vídeo original tem **trilha de áudio**: `-an` em todas as saídas.
- O script falha se algum arquivo passar do teto.
- A imagem da tag de frente e verso **não** entra (seção adiada; a referência tem um código real).

**Alternativas**: `sharp` para imagens e ffmpeg só para vídeo (duas ferramentas); conversores on-line (não
reproduzíveis).

## R8. Busca e compartilhamento

**Decisão**:
- `Title` e `Meta` do Angular no componente da landing: título, `description`, `canonical`
  (`https://tagfaro.com.br/`), Open Graph (`og:type`, `og:url`, `og:title`, `og:description`, `og:image`
  absoluto com largura, altura e `og:image:alt`, `og:locale=pt_BR`) e `twitter:card=summary_large_image`. Como
  a rota é pré-renderizada, tudo sai no HTML estático. As tags saem no `ngOnDestroy`, para não seguirem para
  outra rota numa navegação do cliente.
- **Dados estruturados** `Organization` (nome, url, logo PNG de 512 px), **sem** preço, `sameAs` ou
  `contactPoint` (dependem de `TODO(REDES)` e `TODO(CONTATO)`). O Angular remove `<script>` de templates:
  o bloco `application/ld+json` é criado com `DOCUMENT` e `Renderer2` durante a renderização. Um bloco de dados
  não é executado, e a CSP não o barra. O e2e confere que não há violação de CSP.
- `public/robots.txt` (libera tudo, aponta o mapa) e `public/sitemap.xml` (`/`, `/legal/termos`,
  `/legal/privacidade`). As páginas de tag continuam com `X-Robots-Tag: noindex` (já em `security-headers.ts`) e
  nunca entram no mapa.

## R9. Movimento

**Decisão**: só CSS e `IntersectionObserver`.
- **Revelação ao rolar**: os elementos são visíveis por padrão. Depois da hidratação, e só com movimento
  permitido, a raiz da landing ganha `data-reveal="on"`: o que já está na tela é marcado como visto na hora, e o
  resto aparece uma vez ao entrar na tela (opacidade e 16 px, 400 ms). Sem JS nada fica escondido. Opacidade e
  transformação não causam deslocamento de layout (CLS).
- **Rabiscos**: SVG em linha, `pathLength="1"` e animação de `stroke-dashoffset` até 2 s, decorativos
  (`aria-hidden`). Com "reduzir movimento", aparecem já desenhados.
- **Faixa rolante**: CSS `translateX` em loop sobre o conteúdo duplicado (a cópia com `aria-hidden`), parada com
  `:hover` e `:focus-within`.
- **Controle de pausa** (FR-037): um botão "Pausar animações" na faixa rolante, que para a faixa e os elementos
  flutuantes (`data-motion="paused"` na raiz → `animation-play-state: paused`). O vídeo tem o botão próprio. O
  estado não é guardado no aparelho.
- **Flutuação**: CSS `keyframes` (ciclo de 6 a 10 s, até 8 px) no focinho e nos pedaços de QR de "Por que o
  Faro".
- `@media (prefers-reduced-motion: reduce)`: nada se move, e o JS não liga nada.

**Alternativas**: bibliotecas de animação (peso e JS sem necessidade); parar a faixa só com o mouse (não atende
teclado nem toque).

## R10. Cabeçalho, âncoras e "Quero a tag"

**Decisão**:
- Cabeçalho `sticky` com o fundo da página; a sombra Flutuante entra quando um sentinela no topo sai de vista
  (`IntersectionObserver`, sem ouvir a rolagem). Sem JS, fica sem sombra, mas legível.
- Âncoras com `scroll-margin-top` igual à altura do cabeçalho; `scroll-behavior: smooth` só com
  `prefers-reduced-motion: no-preference`. Atalho "Pular para o conteúdo" como primeiro foco.
- Celular: logo, "Entrar" e "Quero a tag". A partir do tablet, também os três links. Nada sobreposto.
- **"Quero a tag"**: um único `LANDING_CTA` (`{ href: string | null }`) em `features/public/landing/`. Com
  `null` (hoje), o componente do botão renderiza `<button type="button">` sem ação. Com endereço, renderiza
  `<a href>`. Os quatro lugares usam o mesmo componente.

## R11. Perguntas frequentes

**Decisão**: `<details>`/`<summary>` nativos com o visual do `DESIGN.md` ("Landing").

**Por quê**: funcionam antes da hidratação e pelo teclado, expõem o estado aberto ou fechado aos leitores de
tela, e o conteúdo fechado continua na página (a busca do navegador abre o item no Chromium).

**Alternativas**: o acordeão do ZardUI (depende de hidratação).

## R12. Limite do nome do pet

**Decisão**: `PET_NAME_MAX` (40) sai de `core/pets/pet.service.ts`, que importa o supabase-js, para um módulo
puro, `src/app/models/pet-limits.ts`, reexportado pelo serviço (nada muda para quem já importa). A
demonstração importa do módulo puro.

**Por quê**: `features/public/` não pode importar `core/pets` (fronteira).

## R13. Testes e Lighthouse no CI

**Decisão**:
- **Unitários (Vitest)**: analisador do código, estado da demonstração → `PublicRescueProfile`, resumo
  acessível, `LANDING_CTA`, regra de classes da R3, códigos de exemplo fora do lote (pula quando
  `tools/tag-generator/lote*/codes.txt` não existe, como o teste cruzado da `003`).
- **E2E local (`e2e/`, `ng serve`)**: âncoras, demonstração, campo do código, vídeo e "reduzir movimento",
  CTA sem ação, rotas.
- **E2E de produção (`e2e-real/`, CI)**: HTML pré-renderizado com meta tags e dados estruturados, cabeçalhos de
  `/`, `robots.txt` e `sitemap.xml`, zero requisições de terceiros, zero cookies, zero violações de CSP, axe nas
  três larguras, rotas reservadas contra o servidor de produção.
- **Lighthouse no CI**: job novo em `.github/workflows/ci.yml`. Ele monta o build de produção, sobe o servidor e
  roda o `@lhci/cli` com versão fixa (conferida com `npm view` na tarefa) em `/`, perfil de celular, 3 execuções
  e mediana, exigindo 0,90 ou mais nas quatro categorias. O relatório fica como artefato. No CI a auditoria
  `canonical` é pulada (o canônico aponta para `tagfaro.com.br` e o teste roda em `localhost`); o e2e de
  produção confere o canônico.

## R14. Página de resgate: tamanho do pacote

**Decisão**: a landing importa a `RescueView`. O empacotador pode mover o componente para um pedaço
compartilhado, e a página da tag passa a baixar um arquivo a mais, com o mesmo conteúdo. O critério (SC-009) é
**no máximo 1 kB gzip a mais** na rota da tag, medido pelo `check:bundle` antes e depois.
