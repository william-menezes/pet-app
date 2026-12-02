# Contrato: a página de resgate dentro da demonstração

**Regra de ouro (FR-027, Princípio I)**: nada do que quem achou um pet vê pode mudar. Toda tarefa que toca
estes arquivos só termina com a prova de pixels da §4.

## 1. Arquivos que mudam e o que muda

| Arquivo | Mudança permitida |
|---|---|
| `src/styles.css` | + `@custom-variant pub-md`, `pub-xl`, `in-preview` (texto exato em `research.md` R3). Valores de quebra iguais aos de `md` e `xl` do tema. |
| `src/app/features/public/tag-page/rescue-view/rescue-view.html` | Cada `md:` → `pub-md:` e cada `xl:` → `pub-xl:`, inclusive em classes compostas (`md:hidden`, `xl:block`). Foto: `loading` e `fetchpriority` passam a vir de `photoPriority`. **Nada mais.** |
| `src/app/features/public/tag-page/rescue-view/rescue-view.ts` | + `readonly photoPriority = input<'high' \| 'low'>('high')`. `'high'` → `loading="eager"`, `fetchpriority="high"` (como hoje). `'low'` → `loading="lazy"`, `fetchpriority="low"`. |
| `src/app/shared/shells/public-layout/public-layout.ts` | `md:`/`xl:` → `pub-md:`/`pub-xl:` (inclusive nas strings de `MEDIA_CLASSES` e `sheetClass`); `min-h-dvh` ganha `in-preview:min-h-0` ao lado. |
| `src/app/shared/shells/public-layout/public-footer.ts` | `md:`/`xl:` → `pub-md:`/`pub-xl:`. |

Nenhuma outra mudança de texto, estrutura, `data-testid` ou lógica nesses arquivos. Os demais componentes
dentro da prévia (`BrandMark`, `Focinho`, `IconTile`, `InfoCard`, botão do ZardUI) não têm classes de quebra
hoje. Se algum passar a ter, entra nesta regra.

## 2. A moldura (lado da landing)

```html
<div data-preview-frame data-testid="landing-demo-frame">   <!-- moldura: corpo noturno, raio 44px -->
  <div class="(rolável: overflow-y-auto; contain: layout paint)">  <!-- rola por toque e roda do mouse -->
    <div inert>
      <app-rescue-view [profile]="profile()" [lostElapsed]="elapsed()" [photoPriority]="'low'" />
    </div>
  </div>
</div>
<p class="sr-only" data-testid="landing-demo-summary">…</p>
```

- `data-preview-frame` fica na moldura, acima de toda a `RescueView`.
- Largura da tela da moldura: 390 px no tablet e no desktop; no celular, a largura disponível (mínimo 320 px).
  Altura fixa por largura, com o conteúdo rolando dentro.
- `contain: layout paint` na área rolável: um elemento `fixed` dentro da prévia, se um dia existir, fica preso à
  moldura e não à janela.
- `inert` vai no HTML (vale antes da hidratação).
- `ownerView` fica `false`; `locationStatus` no padrão (`'unavailable'`, "Enviar onde estou" escondido).

## 3. O que continua igual

- Página da tag (`/<código>`) nos seis estados: resgate, modo perdido, sem foto, visão do dono, não ativada e
  não encontrada.
- Prévia "como estranhos verão" do app (`features/pets/visibility/visibility-preview.ts`), que mostra a
  `RescueView` em tela cheia, sem `data-preview-frame`.
- Páginas legais e qualquer outra tela que use `PublicLayout`.
- Todos os testes atuais desses componentes, sem edição.

## 4. Prova de que nada mudou (gate)

1. **Antes** de trocar qualquer classe, existe a página de desenvolvimento `/dev/ui/public/rescue` (só em
   desenvolvimento, como o resto de `/dev/ui`). Ela mostra os seis estados com perfis fixos, um por âncora ou
   parâmetro, e usa `public/landing/pacoca-demo.webp` como foto.
2. `e2e/rescue-pixels.spec.ts` captura cada estado em 390, 768 e 1440 px com `toHaveScreenshot` (página
   inteira, animações desligadas) e captura também `/legal/termos` nas três larguras. A primeira execução, **antes
   da troca**, grava as referências.
3. **Depois** da troca, a mesma especificação roda na mesma máquina e tem de passar com **diferença de pixels
   zero** (`maxDiffPixels: 0`).
4. As referências são da plataforma local (Windows) e ficam versionadas. O e2e local é o guarda para mudanças
   futuras. O CI não roda `e2e/`.
5. Teste unitário (`rescue-view-variants.spec.ts`): lê os três arquivos e reprova `md:` ou `xl:` "soltos"
   (fora de `pub-md:`/`pub-xl:`).
