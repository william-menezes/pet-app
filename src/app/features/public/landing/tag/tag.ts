import { ChangeDetectionStrategy, Component } from '@angular/core';
import { NgIcon } from '@ng-icons/core';

import type { FaroIconName } from '@/shared/icons/faro-icons';

/**
 * Imagem da tag (frente com o logo, verso com QR e código). Enquanto `src` for `null` a seção mostra um
 * placeholder rotulado de proporção fixa. Ligar a imagem é trocar só `src` (e o `alt`), sem mexer no texto.
 * A imagem tem de usar um código SINTÉTICO: o mockup com código real em `design/landing/` nunca é publicado
 * (FR-048A).
 */
export const TAG_IMAGE: { src: string | null; alt: string } = {
  src: null,
  alt: $localize`Frente e verso da tag do Faro: de um lado o logo, do outro o QR e o código impresso.`,
};

interface Feature {
  readonly icon: FaroIconName;
  readonly title: string;
  readonly text: string;
}

/**
 * "A tag" (spec, Revisão 2 item 7). Imagem ao lado dos diferenciais no desktop; no celular, título, imagem e
 * diferenciais em uma coluna. Os diferenciais são uma lista com ícone e divisor, não quatro cartões iguais:
 * são frases curtas de mesmo peso, e a lista deixa o olho descer sem a repetição de caixas. Sem dados
 * físicos (material, tamanho, resistência) até serem confirmados.
 */
@Component({
  selector: 'app-landing-tag',
  imports: [NgIcon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'block' },
  template: `
    <section
      id="a-tag"
      class="relative -mt-8 rounded-t-[32px] bg-card px-4 pt-14 pb-24 md:-mt-12 md:rounded-t-[48px] md:px-6 md:pt-20 md:pb-32 xl:pb-36"
      data-testid="landing-tag"
    >
      <div
        class="mx-auto grid max-w-[1200px] gap-8 lg:grid-cols-[minmax(0,6fr)_minmax(0,5fr)] lg:grid-rows-[auto_1fr] lg:gap-x-16 xl:gap-x-24"
      >
        <h2
          class="max-w-[20ch] font-display text-[1.75rem] leading-[1.04] font-bold tracking-[-0.02em] text-balance text-foreground md:text-4xl lg:col-start-2 lg:row-start-1"
          data-reveal-item
          i18n
        >
          Pequena na coleira. Fácil para quem acha.
        </h2>

        <div
          class="aspect-[5/4] w-full overflow-hidden rounded-3xl bg-background md:aspect-[16/9] lg:col-start-1 lg:row-span-2 lg:row-start-1 lg:aspect-[5/4] lg:self-start"
          data-reveal-item
          data-testid="landing-tag-image"
        >
          @if (image.src; as src) {
            <img
              [src]="src"
              [alt]="image.alt"
              width="1000"
              height="800"
              loading="lazy"
              decoding="async"
              class="size-full object-cover"
            />
          } @else {
            <div
              role="img"
              [attr.aria-label]="image.alt"
              class="grid size-full place-items-center p-6 text-center"
              data-testid="landing-tag-placeholder"
            >
              <span class="font-display text-lg font-semibold text-text md:text-xl" i18n>
                [FOTO DA TAG FRENTE/VERSO]
              </span>
            </div>
          }
        </div>

        <ul class="lg:col-start-2 lg:row-start-2">
          @for (feature of features; track feature.icon; let i = $index) {
            <li
              class="flex gap-4 border-t border-border py-5 md:gap-5 md:py-6"
              data-reveal-item
              data-testid="landing-tag-feature"
              [style.--reveal-i]="i"
            >
              <ng-icon
                [name]="feature.icon"
                size="28"
                class="mt-0.5 shrink-0 text-foreground"
                aria-hidden="true"
              />
              <div>
                <h3 class="font-display text-xl leading-[1.15] font-semibold text-foreground">
                  {{ feature.title }}
                </h3>
                <p class="mt-1 max-w-[44ch] text-base leading-[1.45] text-text">
                  {{ feature.text }}
                </p>
              </div>
            </li>
          }
        </ul>
      </div>
    </section>
  `,
})
export class Tag {
  protected readonly image = TAG_IMAGE;

  protected readonly features: readonly Feature[] = [
    {
      icon: 'camera',
      title: $localize`Sem app para quem encontra.`,
      text: $localize`Qualquer celular com câmera abre a página.`,
    },
    {
      icon: 'battery',
      title: $localize`Sem bateria, sem recarga.`,
      text: $localize`Não tem o que carregar nem o que desligar.`,
    },
    {
      icon: 'keyboard',
      title: $localize`Código de reserva.`,
      text: $localize`Se o QR arranhar, o código impresso embaixo abre a mesma página.`,
    },
    {
      icon: 'bell',
      title: $localize`Aviso a cada leitura.`,
      text: $localize`Você recebe um e-mail quando alguém abre a página, com a região aproximada, ou o ponto exato, se a pessoa permitir.`,
    },
  ];
}
