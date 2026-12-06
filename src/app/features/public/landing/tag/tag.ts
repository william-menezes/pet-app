import { ChangeDetectionStrategy, Component } from '@angular/core';
import { NgIcon } from '@ng-icons/core';

import type { FaroIconName } from '@/shared/icons/faro-icons';

const TAG_WIDTHS = [640, 1080, 1600] as const;
const tagSet = (ext: string) => TAG_WIDTHS.map((w) => `/landing/tag-${w}.${ext} ${w}w`).join(', ');

/**
 * Foto da tag (frente com o logo, verso com QR e código), gerada por `scripts/landing-assets/build.mjs`.
 * Proporção do original: 2400:1792 (a maior versão tem 1600x1194).
 */
export const TAG_IMAGE = {
  src: '/landing/tag-1080.jpg',
  width: 1600,
  height: 1194,
  alt: $localize`Tag do Faro de frente, com o logo, e de verso, com o QR Code e o código impresso embaixo.`,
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
          class="mx-auto w-full max-w-xl overflow-hidden rounded-3xl bg-background lg:col-start-1 lg:row-span-2 lg:row-start-1 lg:max-w-none lg:self-start"
          data-reveal-item
        >
          <picture>
            <source type="image/avif" [attr.srcset]="srcset.avif" [attr.sizes]="sizes" />
            <source type="image/webp" [attr.srcset]="srcset.webp" [attr.sizes]="sizes" />
            <img
              [src]="image.src"
              [attr.srcset]="srcset.jpg"
              [attr.sizes]="sizes"
              [alt]="image.alt"
              [attr.width]="image.width"
              [attr.height]="image.height"
              loading="lazy"
              decoding="async"
              class="block h-auto w-full"
              data-testid="landing-tag-image"
            />
          </picture>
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
  /**
   * Área real da imagem: coluna inteira no celular, 576 px no tablet (max-w-xl) e, ao lado da lista, 6/11 da
   * largura útil descontado o vão (64 px em lg, 96 px em xl; contêiner de até 1200 px).
   */
  protected readonly sizes =
    '(min-width: 1280px) 602px, (min-width: 1024px) min(620px, calc((100vw - 112px) * 6 / 11)), (min-width: 768px) 576px, calc(100vw - 32px)';
  protected readonly srcset = { avif: tagSet('avif'), webp: tagSet('webp'), jpg: tagSet('jpg') };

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
