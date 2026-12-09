# Data Model: Landing page do Faro

**Feature**: `005-landing-page` | **Data**: 2026-12-01

Não há dados persistidos. Nenhuma tabela, RPC, Edge Function, cookie ou armazenamento no aparelho. Os "dados"
desta feature são o estado da tela, as constantes de exemplo e a configuração da página.

---

## DemoState (estado da demonstração)

Signal do componente da demonstração. Vive só na aba. Recarregar volta aos valores padrão.

| Campo | Tipo | Padrão | Regra |
|---|---|---|---|
| `name` | `string` | `'Paçoca'` | No máximo `PET_NAME_MAX` (40) caracteres, o mesmo limite do cadastro (`models/pet-limits.ts`). Sempre exibido como texto (interpolação, nunca HTML). |
| `whatsapp` | `boolean` | `true` | Liga o botão do WhatsApp na prévia. |
| `phone` | `boolean` | `false` | Liga o telefone na prévia. |
| `temperament` | `boolean` | `true` | Liga as etiquetas de temperamento. |
| `care` | `boolean` | `false` | Liga o cartão de cuidados. |
| `lost` | `boolean` | `false` | Liga o bloco do modo perdido. |

## DEMO_BASE (perfil de exemplo, constante)

Base fixa que `toDemoProfile(state)` combina com o estado. **Todos os valores são fictícios** (FR-029, FR-048A).

| Campo de `PublicRescueProfile` | Valor |
|---|---|
| `code` | `'7K3M-Q9XA-C'` (sintético: dígito válido, fora do lote-001; o teste confere contra os lotes locais) |
| `pet.photo_url` | `'/landing/pacoca-demo.webp'` |
| `whatsapp_url` | `'#demonstracao'` (nunca `wa.me`; a prévia é inerte de qualquer forma) |
| `phone_display` | `'(20) 90000-0000'` (DDD 20 não existe no Brasil) |
| `temperament` | `['Dócil', 'Brincalhão']` |
| `care_notes` | `'Tomo remédio para o coração duas vezes por dia.'` (na voz do pet, como na página real) |
| `tutor_first_name` | ausente (os textos ficam neutros: "Avisar a família no WhatsApp") |
| `lost` | `{ since: <data fixa>, reward: true, message: 'Sumiu perto da praça. Qualquer notícia, me chame no WhatsApp.' }` |
| `lostElapsed` (entrada à parte da `RescueView`) | `{ unit: 'days', amount: 2 }` |

## toDemoProfile(state) → PublicRescueProfile

Função pura (`features/public/landing/demo/demo-profile.ts`):

- `pet.name` = `state.name.trim()`; **se vazio, `'Paçoca'`** (a prévia nunca fica sem nome).
- Cada campo opcional entra só se a chave correspondente estiver ligada, exatamente como a projeção pública da
  `003`: campo ausente = item não aparece.
- `lost` entra só com `state.lost`; `lostElapsed` acompanha.

## DemoSummary (texto acessível da prévia)

Função pura que gera o parágrafo `sr-only` ao lado da moldura (a prévia é `inert` e fica fora da árvore de
acessibilidade). Exemplo:

> "Exemplo da página de Paçoca. Aparecem: botão do WhatsApp e temperamento. Modo perdido desligado."

Não é `aria-live`: quem usa leitor de tela já ouve o estado de cada chave ao mudá-la.

## CtaLabel (ação do fim da demonstração)

- Nome (depois de `trim`) não vazio: `"Quero a tag para {nome}"` (sem artigo, FR-033).
- Vazio: `"Quero a tag"`.

## CodeEntryResult (campo do código)

Saída do analisador puro (`features/public/landing/code-entry/code-entry.parse.ts`):

```ts
type CodeEntryResult =
  | { ok: true; code: string }                                  // 9 caracteres normalizados, dígito válido
  | { ok: false; reason: 'empty' | 'format' | 'check' | 'url' };
```

| Entrada | Resultado |
|---|---|
| vazia ou só espaços | `empty` |
| contém `/` ou `.` → `codeFromQr` (com `https://` acrescentado se faltar) | `ok` ou `url` (outro domínio, mais de um segmento, dígito errado) |
| normalizada com tamanho diferente de 9 ou caractere fora do alfabeto | `format` |
| 9 caracteres do alfabeto com dígito errado | `check` |
| válida | `ok` → navegação completa para `/{code}` |

Mensagens: as do contrato da landing (§ Textos novos). `check` e `format` usam a mesma mensagem ("Esse código
não confere…"); `url` diz que o endereço não é de uma tag do Faro.

## LandingCta (destino do "Quero a tag")

```ts
export const LANDING_CTA: { href: string | null } = { href: null }; // TODO(CTA_DESTINATION)
```

- `null` → `<button type="button">` sem ação (FR-012).
- endereço → `<a href>`; endereço externo ganha `rel="noopener"`.

## MotionState (movimento da página)

Signal do serviço de movimento da landing (`landing-motion.ts`), sem persistência:

| Campo | Origem |
|---|---|
| `reduced` | `matchMedia('(prefers-reduced-motion: reduce)')`, acompanhando mudanças |
| `paused` | botão "Pausar animações" (faixa e elementos flutuantes) |
| `videoPaused` | botão do vídeo (só o vídeo) |
| `saveData` | `navigator.connection?.saveData === true` (só decide se o vídeo baixa) |

## Endereços reservados

Primeiros segmentos que nunca podem ter cara de código (Princípio VIII): os das rotas fixas, `api` e **todas as
entradas do primeiro nível de `public/`** (lidas pelo teste). Detalhe em
`contracts/routes-and-assets.contract.md`.
