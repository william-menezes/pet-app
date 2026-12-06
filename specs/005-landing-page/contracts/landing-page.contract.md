# Contrato: página da landing (`/`)

**Fonte dos textos**: a tabela "Texto da página" da spec, mais os "Textos novos" abaixo. **Fonte do visual**:
`DESIGN.md`, incluindo a seção "Landing". Em conflito, a spec e o `DESIGN.md` vencem este contrato; relate.

## 1. Estrutura, âncoras e testids

Ordem fixa (FR-006). Marcos: `<header>` (banner), `<main id="conteudo">`, `<footer>` (contentinfo).
Um único `<h1>` (título da primeira tela); cada seção abre com `<h2>`.

| # | Seção | `id` (âncora) | `data-testid` principais |
|---|---|---|---|
| 0 | Atalho "Pular para o conteúdo" | — | `landing-skip` |
| 1 | Faixa rolante | — | `landing-marquee`, `landing-motion-toggle` |
| 2 | Cabeçalho | — | `landing-header`, `landing-nav-how`, `landing-nav-why`, `landing-nav-faq`, `landing-header-login`, `landing-header-cta` |
| 3 | Primeira tela | — | `landing-hero`, `landing-hero-title`, `landing-hero-cta`, `landing-hero-how`, `landing-hero-code-link`, `landing-hero-poster`, `landing-hero-video`, `landing-hero-video-toggle` |
| 4 | Achou um pet? | `achou-um-pet` | `landing-code`, `landing-code-input`, `landing-code-submit`, `landing-code-error` |
| 5 | Demonstração | `demonstracao` | `landing-demo`, `landing-demo-name`, `landing-demo-toggle-{whatsapp,phone,temperament,care,lost}`, `landing-demo-frame`, `landing-demo-summary`, `landing-demo-cta` |
| 6 | Por que o Faro | `por-que` | `landing-why`, `landing-why-card` (4) |
| 7 | Faixa de resgate | — | `landing-rescue-band` |
| 8 | Perguntas | `perguntas` | `landing-faq`, `landing-faq-item` (6) |
| 9 | Chamada final | — | `landing-final`, `landing-final-cta` |
| 10 | Rodapé | — | `landing-footer` |

- "Como funciona" (cabeçalho, `landing-nav-how`), "Ver como funciona" (`landing-hero-how`) e o link do rodapé
  apontam para `#demonstracao`.
- Os quatro "Quero a tag" (`landing-header-cta`, `landing-hero-cta`, `landing-demo-cta`, `landing-final-cta`)
  são o mesmo componente e têm também `data-cta="quero-a-tag"`.
- `landing-hero-code-link` ("Achou um pet? Digite o código") leva a `#achou-um-pet`. Ele existe para a regra
  "visível sem rolar": o campo fica logo abaixo da primeira tela, nunca dentro dela. O atalho aparece em todas
  as larguras (ajuste de 2026-12-05, conforme construído).
- "Entrar" é `routerLink="/auth/login"`.

## 2. Comportamento

| Item | Regra |
|---|---|
| Quero a tag | `LANDING_CTA.href === null` → `<button type="button">` sem ação; clicar não navega, não muda a URL e não gera erro no console. |
| Cabeçalho | `sticky`; sombra Flutuante quando o sentinela do topo sai de vista; âncoras com `scroll-margin-top`. Celular: logo, "Entrar", "Quero a tag". `md` em diante: + três links. Sem menu sobreposto. |
| Vídeo | Research R6. Sem `src` nem `autoplay` no HTML. Liga depois da hidratação, se não houver "reduzir movimento" nem economia de dados. Botão de pausa com `aria-pressed` e rótulo que muda. |
| Rabiscos | SVG decorativo (`aria-hidden`), desenhado até 2 s; já desenhado com "reduzir movimento". |
| Campo do código | Research R5 e `data-model.md` (CodeEntryResult). `?codigo=` na chegada é processado depois da hidratação. Erro: `aria-invalid="true"`, mensagem em `landing-code-error` com `aria-live="polite"`, foco no campo. |
| Demonstração | `data-model.md`. Controles: campo de nome (`maxlength=40`) e cinco interruptores (componente de interruptor do sistema, ligado em tinta). Prévia: `contracts/rescue-view-embedding.contract.md`. Mudou uma chave → a prévia rola dentro da moldura até o item (suave só sem "reduzir movimento"). No celular, os controles ficam compactos logo acima de uma janela de prévia mais baixa, para controle e efeito caberem juntos na tela. |
| Perguntas | `<details>`/`<summary>` nativos; vários podem ficar abertos; sem a pergunta de mensalidade. |
| Movimento | Research R9. "Pausar animações" (`aria-pressed`) para a faixa e os elementos flutuantes; nada é guardado. |
| Revelação | Conteúdo visível por padrão; só depois da hidratação e com movimento permitido os blocos fora da tela esperam para aparecer. |
| Tema | Sempre claro (a raiz da landing força a paleta clara mesmo com o aparelho no escuro). |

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
