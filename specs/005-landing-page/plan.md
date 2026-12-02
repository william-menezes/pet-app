# Implementation Plan: Landing page do Faro

**Branch**: `005-landing-page` | **Date**: 2026-12-01 | **Spec**: [spec.md](spec.md)
**Input**: Feature specification from `specs/005-landing-page/spec.md` (aprovada pelo William em 2026-12-01)

## Summary

Trocar a página inicial provisória da `002` (rota `/`, pré-renderizada) pela landing do Faro, com estas seções:
- faixa rolante e cabeçalho fixo;
- primeira tela emoldurada, com o vídeo do caramelo;
- campo "Achou um pet? Digite o código";
- demonstração ao vivo da página de resgate;
- "Por que o Faro", faixa de resgate e perguntas frequentes;
- chamada final e rodapé.

A seção "Como funciona" foi adiada. A página é estática, não fala com o backend e não coleta dados.

A técnica central é a demonstração. Ela mostra a **própria `RescueView` da `003`** dentro de uma moldura de
celular. Para isso, a página de resgate passa a usar variantes de quebra que valem igual a `md:`/`xl:` fora da
moldura e se desligam dentro dela (research R3). O resultado é o mesmo layout de celular em qualquer tela, sem
iframe, sem afrouxar a CSP e sem mudar nada do que quem achou um pet vê.

## Technical Context

**Language/Version**: TypeScript 5 (estrito), Angular 21 (standalone, signals, zoneless), Node 24 no servidor SSR
**Primary Dependencies**: `@angular/ssr` (prerender), ZardUI + Tailwind CSS v4 (tema único em `src/styles.css`),
`@ng-icons/core` (Boxicons), `@angular/localize` (i18n). **Nenhuma dependência nova de runtime.** Ferramentas
novas fora do pacote: **ffmpeg** (gerar mídia, uma vez, local) e `@lhci/cli` (só no CI, versão fixa).
**Storage**: N/A. Nenhuma tabela, RPC ou Edge Function. Nada é guardado no aparelho.
**Testing**: Vitest (`ng test`), Playwright (`e2e/` local e `e2e-real/` no CI), `@axe-core/playwright`, Lighthouse CI
**Target Platform**: navegadores modernos de celular e desktop; Vercel (prerender + função SSR)
**Project Type**: web app (Angular com SSR híbrido); só frontend nesta feature
**Performance Goals**: ver "Orçamento de desempenho"
**Constraints**: CSP `script-src 'self'` sem exceção (sem script em linha, sem replay de eventos); sem
terceiros; sem overlay; tema claro; três larguras; WCAG 2.1 AA; a página de resgate não muda
**Scale/Scope**: 1 rota, cerca de 10 componentes novos, 3 arquivos da página de resgate com classes trocadas,
2 arquivos estáticos (`robots.txt`, `sitemap.xml`), cerca de 20 arquivos de mídia

## Constitution Check

*GATE: antes da pesquisa e de novo depois do desenho. Constituição v2.1.0.*

| Princípio | Como o plano cumpre | Status |
|---|---|---|
| **I. Rescue-First** | A página de resgate não muda de comportamento: a troca de classes gera o mesmo CSS fora da moldura (R3), com comparação de pixels antes e depois em 6 estados e 3 larguras. A entrada nova (`photoPriority`) tem padrão igual ao atual. O campo do código **acrescenta** um caminho até a página da tag. A landing não depende do backend (FR-005). | ✅ |
| **II. LGPD** | Nenhum dado pessoal coletado; sem cookies, sem armazenamento, sem terceiros (FR-048, FR-049). A demonstração roda na memória da aba. | ✅ |
| **III. Segurança / RLS** | Nenhuma tabela, RPC, rota de servidor ou cabeçalho novo. CSP intacta (mídia própria; os dados estruturados são um bloco de dados). O campo valida o dígito antes de sair da página e não revela nada além do que a página da tag já mostra. Nenhum código real em imagem ou exemplo (FR-048A), com teste. | ✅ |
| **IV. Spec-Driven** | Spec aprovada; plano e tarefas antes do código. | ✅ |
| **V. Mobile-first, desempenho, a11y, i18n** | Prerender; orçamento explícito; WCAG 2.1 AA com axe e Lighthouse no CI; textos com `$localize`; tema claro; sem service worker. | ✅ |
| **VI. Simplicidade / MVP** | Sem lista de espera, sem medição, sem preço. Três complexidades justificadas abaixo. | ✅ com justificativa |
| **VII. Auditoria** | Nada sensível acontece na landing. | N/A |
| **VIII. Contrato físico** | O casador do código e a normalização não mudam. O campo reutiliza `core/tag-code` (idêntico ao gerador). O teste de rotas reservadas passa a incluir os arquivos de `public/`. | ✅ |

**Reavaliação depois do desenho**: sem mudança. O único ponto que toca a página de resgate (R3) tem a proteção
de pixels como critério de "Feito quando".

## Conflito de rotas (explícito)

**Como é hoje** (`app.routes.ts`, `tag-matcher.ts`, `app.routes.spec.ts`, `security-headers.ts`):
1. A rota `''` (landing) e as rotas fixas vêm primeiro. Depois vem `tagCodeMatcher`, que casa **um** segmento
   que, normalizado, tem 9 caracteres do alfabeto. Por último, `**` ("não encontrada").
2. Um teste reprova qualquer primeiro segmento fixo (e `api`, do Express) com cara de código.
3. Os cabeçalhos (`vercel.json` = `securityHeaders`) usam a política da tag para `/:code([0-9A-Za-z-]{9,11})` e o
   caso com `%20`, e a política do app para o resto. `check:headers` reprova regras sobrepostas.

**O que esta feature acrescenta**, e a regra para cada caso:

| Caminho novo | Risco | Regra |
|---|---|---|
| `/robots.txt`, `/sitemap.xml` | ser lido como código | Têm `.`, que não está no alfabeto e não casa a regra de cabeçalho da tag. Entram no teste. |
| `/landing/*` (mídia) | — | Dois segmentos: o casador só aceita um. |
| `/?codigo=…` | a raiz abrir a página da tag | Parâmetro na raiz: continua sendo a landing, e quem navega é o JS (R5). |
| `#demonstracao`, `#por-que`, `#perguntas`, `#achou-um-pet` | — | Fragmentos não são caminho. |

**Testes**:
- `app.routes.spec.ts` passa a ler as entradas do primeiro nível de `public/` (pastas e arquivos) e acrescentá-las
  aos segmentos reservados. Um arquivo novo na raiz com cara de código reprova o teste.
- `scripts/security/check-headers.mjs`: as amostras ganham `/robots.txt`, `/sitemap.xml`,
  `/landing/hero-loop-1080.mp4` e `/landing/og-caramelo.jpg` (devem cair na política do app). O parâmetro
  `?codigo=` não entra: a escolha da política olha só o caminho.
- e2e: `/` abre a landing e não a página da tag; `/7K3MQ9XAC` e `/7k3m-q9xa-c` abrem a página da tag e não a
  landing; `/robots.txt` e `/sitemap.xml` respondem 200 com o tipo certo.

## Orçamento de desempenho (explícito)

Medido com o build de produção. A coluna "Como medir" diz onde o número é conferido.

| Item | Teto | Como medir |
|---|---|---|
| LCP (celular, Lighthouse padrão) | ≤ 2,5 s | Lighthouse CI, mediana de 3 |
| CLS | < 0,1 | Lighthouse CI |
| TBT | ≤ 200 ms | Lighthouse CI |
| Notas Lighthouse (desempenho, acessibilidade, boas práticas, SEO) | ≥ 0,90 cada | Lighthouse CI |
| JS da rota `/` no primeiro carregamento | ≤ 170 kB gzip | `check:bundle` (saída por rota), anotado no execution log |
| CSS global | ≤ 30 kB gzip | build |
| Imagem da primeira tela (AVIF, 720 px) | ≤ 90 KB | script de mídia (falha se passar) |
| Imagens no primeiro carregamento (tudo acima da dobra) | ≤ 250 KB | Lighthouse "Network payload" |
| Vídeo | não baixa antes de a página aparecer; ≤ 1,5 MB (até 767 px) e ≤ 3 MB (acima); não baixa com "reduzir movimento" ou economia de dados | e2e (requisições) + script de mídia |
| Página da tag (`/<código>`) | no máximo +1 kB gzip em relação ao valor antes da feature | `check:bundle` antes e depois |
| Requisições a terceiros e cookies | 0 | e2e de produção |

Se algum teto não fechar na implementação, a tarefa para e relata. O teto não se ajusta sozinho.

## Project Structure

### Documentation (this feature)

```text
specs/005-landing-page/
├── spec.md
├── plan.md                 # este arquivo
├── research.md             # decisões R1–R14
├── data-model.md           # estado da demonstração, campo do código, CTA, mídia
├── quickstart.md           # como verificar
├── contracts/
│   ├── landing-page.contract.md        # seções, âncoras, testids, comportamento, cabeça HTML
│   ├── rescue-view-embedding.contract.md # mudanças na página de resgate e a prova de que nada muda
│   └── routes-and-assets.contract.md   # rotas reservadas, arquivos públicos, mídia e tetos
├── checklists/requirements.md
└── tasks.md                # /speckit.tasks
```

### Source Code (repository root)

```text
src/
├── styles.css                                   # + variantes pub-md, pub-xl, in-preview; + estilos de movimento da landing
├── app/
│   ├── app.routes.ts                            # título da rota '' atualizado (estrutura igual)
│   ├── app.routes.spec.ts                       # + segmentos de public/ na regra do Princípio VIII
│   ├── models/pet-limits.ts                     # NOVO: PET_NAME_MAX (puro), reexportado por core/pets
│   ├── core/pets/pet.service.ts                 # reexporta PET_NAME_MAX de models/pet-limits
│   ├── shared/shells/public-layout/
│   │   ├── public-layout.ts                     # md:/xl: → pub-md:/pub-xl:; in-preview:min-h-0
│   │   └── public-footer.ts                     # md:/xl: → pub-md:/pub-xl:
│   └── features/public/
│       ├── tag-page/rescue-view/
│       │   ├── rescue-view.html                 # md:/xl: → pub-md:/pub-xl:; foto com prioridade configurável
│       │   └── rescue-view.ts                   # + input photoPriority ('high' padrão)
│       └── landing/                             # SUBSTITUI o componente provisório
│           ├── landing.ts|html|css              # página: seções, cabeça HTML, dados estruturados, ?codigo
│           ├── landing-cta.ts                   # LANDING_CTA { href: null } + componente do botão
│           ├── landing-motion.ts                # estado de pausa, revelação ao rolar, sombra do cabeçalho
│           ├── marquee/                         # faixa rolante + "Pausar animações"
│           ├── site-header/                     # cabeçalho fixo
│           ├── hero/                            # painel, imagem, vídeo, rabiscos, botão de pausa
│           ├── code-entry/                      # campo do código + analisador puro (code-entry.parse.ts)
│           ├── demo/                            # formulário, moldura, estado → perfil (demo-profile.ts)
│           ├── why/                             # "Por que o Faro" + focinho e pedaços de QR
│           ├── rescue-band/                     # faixa de resgate
│           ├── faq/                             # perguntas em <details>
│           ├── final-cta/                       # chamada final com a foto em arco
│           └── site-footer/                     # rodapé noturno
public/
├── robots.txt                                   # NOVO
├── sitemap.xml                                  # NOVO
└── landing/                                     # NOVO: mídia gerada (R7)
scripts/
├── landing-assets/build.mjs                     # NOVO: gera public/landing/ a partir de design/landing/ (ffmpeg)
└── security/check-headers.mjs                   # + amostras de caminho
e2e/landing.spec.ts                              # NOVO (dev server)
e2e-real/landing-prod.spec.ts                    # NOVO (servidor de produção, CI)
e2e-real/a11y-screens.spec.ts                    # + landing nas três larguras
.github/workflows/ci.yml                         # + job lighthouse
lighthouserc.json                                # NOVO
```

**Structure Decision**: tudo dentro de `features/public/landing/`, com um subdiretório por seção (R1). A única
mudança fora dela que afeta outra tela é a troca de variantes nos três arquivos da página de resgate (R3), com
contrato próprio.

## Complexity Tracking

| Complexidade | Por que é necessária | Alternativa mais simples descartada porque |
|---|---|---|
| Variantes `pub-md`/`pub-xl`/`in-preview` na página de resgate | Mostrar a página real em layout de celular dentro da moldura (FR-026) | iframe exige afrouxar `frame-ancestors`/`X-Frame-Options` e carrega o app duas vezes; container queries mudam as quebras da página real; cópia é proibida pelo FR-026 |
| Job de Lighthouse no CI | Pedido do William; segura o orçamento contra regressão | Rodar à mão deixa a regressão passar sem ninguém ver |
| Script de mídia com ffmpeg | Formatos e tamanhos reproduzíveis (AVIF/WebP/MP4/WebM, sem áudio) com teto conferido | Conversão manual ou on-line não é reproduzível nem conferida |

## Pendências que não bloqueiam a implementação

- `TODO(CTA_DESTINATION)`: "Quero a tag" sai sem ação. Recomendação registrada: definir antes de ir ao ar.
- `TODO(CONTATO)`, `TODO(REDES)`, `TODO(ANALYTICS)`, `TODO(WAITLIST)`, `TODO(BILLING_MODEL)`: nada aparece até a
  decisão.
- `TODO(LEGAL_TEXTS)`: o rodapé liga para as páginas legais da `004`, que existem com texto provisório.
- Seção "Como funciona" adiada (o rascunho está no "Out of Scope" da spec).
- Instalar o ffmpeg na máquina (pede autorização).
