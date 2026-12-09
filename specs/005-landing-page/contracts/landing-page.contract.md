# Contrato: página da landing (`/`)

**Fonte dos textos**: a tabela "Texto da página" da spec, mais os "Textos novos" abaixo. **Fonte do visual**:
`DESIGN.md`, incluindo a seção "Landing". Em conflito, a spec e o `DESIGN.md` vencem este contrato; relate.

## 1. Estrutura, âncoras e testids (Revisão 2, conforme construído em 2026-12-06)

Ordem fixa (FR-006). Marcos: `<header>` (banner), `<main id="conteudo">`, `<footer>` (contentinfo). Um único
`<h1>` fora da prévia inerte; cada seção abre com `<h2>`. A prévia da demonstração (`[inert]`) tem `h1` e
landmarks próprios da página de resgate: contagens e axe ignoram `[inert]`.

| # | Seção | `id` | `data-testid` principais |
|---|---|---|---|
| 0 | Atalho "Pular para o conteúdo" | — | `landing-skip` |
| 1 | Cabeçalho | — | `landing-header`, `landing-nav-{how,plans,faq,found}`, `landing-header-login`, `landing-header-cta`, `landing-header-menu`, `landing-header-menu-toggle`, `landing-header-menu-list`, `landing-menu-{how,plans,faq,found,login}` |
| 2 | Primeira tela | — | `landing-hero`, `landing-hero-title`, `landing-hero-cta`, `landing-hero-how`, `landing-hero-code-link`, `landing-hero-poster`, `landing-hero-video`, `landing-hero-video-toggle` |
| 3 | Como funciona | `como-funciona` | `landing-how`, `landing-how-step` (3) |
| 4 | Demonstração | `demonstracao` | `landing-demo`, `landing-demo-name`, `landing-demo-toggle-{whatsapp,phone,temperament,care,lost}`, `landing-demo-frame`, `landing-demo-summary`, `landing-demo-cta` |
| 5 | A tag | `a-tag` | `landing-tag`, `landing-tag-feature` (4) |
| 6 | Planos (prévia) | `planos` | `landing-plans`, `landing-plan-card` (2) |
| 7 | Faixa de resgate | — | `landing-rescue-band` |
| 8 | Perguntas | `perguntas` | `landing-faq`, `landing-faq-item` (8; só o primeiro com `open`) |
| 9 | Chamada final | — | `landing-final`, `landing-final-cta` |
| 10 | Faixa clara "Achou um pet?" | `achou-um-pet` | `landing-code`, `landing-code-input`, `landing-code-submit`, `landing-code-error` |
| 11 | Rodapé | — | `landing-footer`, `landing-footer-{how,plans,faq,login,found,terms,privacy}` |

- Faixa rolante, `landing-motion-toggle`, "Por que o Faro" e `#por-que` **não existem mais**.
- "Como funciona" e "Ver como funciona" apontam para `#como-funciona`; "Achei um pet" e o atalho do hero
  (`landing-hero-code-link`) para `#achou-um-pet`.
- Os botões sem destino são o mesmo componente (`landing-cta`, `data-cta`): `quero-a-tag` (cabeçalho, hero,
  demonstração, chamada final) e `comecar-essencial`/`comecar-familia` (planos). Nenhum navega nem gera erro.
- "Entrar" é `routerLink="/auth/login"`. `GET /` tem `public-rescue-page` **só dentro** de
  `landing-demo-frame`.

## 2. Comportamento (Revisão 2)

| Item | Regra |
|---|---|
| Quero a tag / Começar com… | `LANDING_CTA.href === null` → `<button type="button">` sem ação; clicar não navega, não muda a URL e não gera erro no console. Com endereço vira `<a href>`. |
| Cabeçalho | `sticky`; sombra quando o sentinela do topo sai de vista; âncoras com `scroll-margin-top` igual à altura do cabeçalho. A partir de 1024 px: logo, três links, "Achei um pet", "Entrar", "Quero a tag". Abaixo: logo, "Quero a tag" compacto e menu `<details>` que expande abaixo do cabeçalho e empurra o conteúdo (sem overlay, sem prender o foco, Esc fecha e devolve o foco, tocar num link fecha, funciona sem JS). |
| Vídeo | Sem `src` nem `autoplay` no HTML; as fontes entram depois de hidratar e da imagem carregada, sem "reduzir movimento" nem economia de dados. 3 voltas (evento `ended`) e para no primeiro quadro. Controle de 44 px sem texto, `aria-pressed`, `aria-label` "Pausar vídeo"/"Retomar vídeo"; depois de parar, retoma por mais 3 voltas. O controle nunca fica coberto pela seção seguinte. |
| Rabiscos | SVG decorativo (`aria-hidden`), desenhado até 2 s; já desenhado com "reduzir movimento". |
| Campo do código | `research.md` R5 e `data-model.md` (CodeEntryResult). Máscara de exibição `XXXX-XXXX-X`; endereço colado fica intacto. `?codigo=` na chegada é processado depois da hidratação. Erro: `aria-invalid="true"`, mensagem em `landing-code-error` (`role="status"`, `aria-live="polite"`), foco no campo. |
| Demonstração | `data-model.md`. Nome já vem "Paçoca". Celular: prévia primeiro (até ~70svh) e os cinco interruptores em chips rolantes (`role="switch"`, 44 px) acima dela; a seção rola. Do tablet (768 px) em diante: duas colunas, celular de exemplo fixo (`sticky`) e escalado para caber em `calc(100svh - 15rem)`; a seção cabe na altura da tela. Moldura `overflow-y: hidden` (a rolagem é só por código), `inert`, `photoPriority="low"`. Texto da prévia: o da página real. |
| A tag | Foto da tag (frente e verso) em `<picture>` AVIF/WebP/JPEG, `landing-tag-image`, `loading="lazy"`, `width`/`height` fixos (`TAG_IMAGE`). A foto mostra o código real queimado do lote-001: **só vale com ele `void`** (`docs/importar-lote-001.md`, "Passo final"). Quatro diferenciais em lista. Sem dados físicos. |
| Planos | Prévia (constituição v2.2.0): selo "Prévia · valores em definição", preço "R$ [PREÇO]/mês" sempre com o selo "Prévia" ao lado, itens do backlog com "Em breve" sem data, sem números de pets nem de lançamentos. Celular: Família primeiro (visual); desktop: Essencial à esquerda. |
| Perguntas | `<details>`/`<summary>` nativos; oito itens; só o primeiro aberto; vários podem ficar abertos. |
| Movimento | Revelação ao rolar (uma vez, 300–400 ms, 60–80 ms entre itens), rabiscos e vídeo. O hero não anima na entrada. Não há faixa rolante nem elementos flutuantes. "Reduzir movimento": nada se move. |
| Revelação | Conteúdo visível por padrão; só depois da hidratação e com movimento permitido os blocos fora da tela esperam para aparecer. |
| Tema | Sempre claro (a raiz da landing força a paleta clara). |

## 3. Cabeça do HTML (sai no HTML pré-renderizado)

| Tag | Valor |
|---|---|
| `<title>` | `Faro · Tag com QR Code para a coleira do seu pet` |
| `meta description` | o subtítulo da primeira tela |
| `link rel=canonical` | `https://tagfaro.com.br/` |
| `og:type` / `og:url` / `og:site_name` / `og:locale` | `website` / `https://tagfaro.com.br/` / `Faro` / `pt_BR` |
| `og:title` | `Se ele se perder, a coleira fala por ele.` |
| `og:description` | o subtítulo da primeira tela |
| `og:image` (+ `:width`, `:height`, `:alt`) | `https://tagfaro.com.br/landing/og-caramelo.jpg`, 1200, 630, texto alternativo da foto |
| `twitter:card` | `summary_large_image` |
| JSON-LD | `{"@context":"https://schema.org","@type":"Organization","name":"Faro","url":"https://tagfaro.com.br/","logo":"https://tagfaro.com.br/icons/icon-512x512.png"}`. Sem preço, `sameAs` ou `contactPoint`. |

Criadas pelos serviços `Title`/`Meta` e, no caso do JSON-LD, por `Renderer2` com `type="application/ld+json"`.
São removidas ao sair da rota. `<html lang="pt-BR">` já existe em `src/index.html`.

## 4. Textos novos (além da tabela da spec)

| Onde | Texto |
|---|---|
| Atalho | Pular para o conteúdo |
| Faixa: botão | Pausar animações / Retomar animações |
| Vídeo: botão | Pausar vídeo / Retomar vídeo |
| Primeira tela, celular | Achou um pet? Digite o código |
| Campo do código: rótulo | Código da tag |
| Campo do código: erro de formato ou dígito | Esse código não confere. Veja se digitou os 9 caracteres que aparecem embaixo do QR. |
| Campo do código: erro de endereço | Esse endereço não é de uma tag do Faro. Digite só o código que aparece embaixo do QR. |
| Campo do código: vazio | Digite o código que aparece embaixo do QR. |
| Demonstração: selo da moldura | Exemplo |
| Demonstração: resumo | ver `data-model.md` (DemoSummary) |
| Foto da chamada final: texto alternativo | Cachorro caramelo sorrindo, com a tag do Faro na coleira. |
| Imagem da primeira tela: texto alternativo | Cachorro caramelo com a tag do Faro pendurada na coleira. |

Todos com `i18n`/`$localize`. Sem emoji.

## 5. Acessibilidade (verificada por axe e à mão)

- Foco visível (anel do `DESIGN.md`) em todo controle, inclusive o `<summary>`.
- Ordem do teclado: atalho → faixa (pausa) → cabeçalho → primeira tela → campo → demonstração (nome,
  interruptores, ação) → perguntas → chamada final → rodapé. Nada dentro da prévia recebe foco.
- Alvos de toque de 44 px ou mais (56 px nas linhas das perguntas).
- Imagens informativas com `alt`; rabiscos, focinho, pedaços de QR e a moldura são decorativos.
- Zoom liberado; sem rolagem horizontal a partir de 320 px; reflow a 200%.
