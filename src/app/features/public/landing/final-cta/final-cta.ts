import { ChangeDetectionStrategy, Component } from '@angular/core';

import { LandingCta } from '../landing-cta';

const ctaSet = (ext: string) =>
  [640, 1080].map((w) => `/landing/cta-caramelo-${w}.${ext} ${w}w`).join(', ');

/**
 * Chamada final: texto e "Quero a tag" ao lado da foto em retrato do caramelo, recortada com a borda de cima
 * em arco. A foto encosta no fim da seção e o rodapé sobe sobre ela.
 */
@Component({
  selector: 'app-final-cta',
  imports: [LandingCta],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'block' },
  template: `
    <section
      class="relative -mt-8 overflow-hidden rounded-t-[32px] bg-navy-700 px-4 pt-20 text-white md:-mt-12 md:rounded-t-[48px] md:px-6 md:pt-24"
      data-testid="landing-final"
    >
      <div class="mx-auto grid max-w-[1200px] items-end gap-10 md:grid-cols-2 md:gap-12">
        <div class="pb-2 md:pb-24" data-reveal-item>
          <h2
            class="max-w-[16ch] font-display text-[1.75rem] leading-[1.04] font-bold tracking-[-0.02em] text-balance text-white md:text-4xl"
            i18n
          >
            Coloque o Faro na coleira hoje.
          </h2>
          <div class="mt-8">
            <app-landing-cta [testId]="'landing-final-cta'" />
          </div>
        </div>

        <div
          class="mx-auto aspect-[4/5] w-full max-w-[320px] overflow-hidden rounded-t-[999px] md:max-w-[380px]"
          data-reveal-item
        >
          <picture>
            <source type="image/avif" [attr.srcset]="srcset.avif" [attr.sizes]="sizes" />
            <source type="image/webp" [attr.srcset]="srcset.webp" [attr.sizes]="sizes" />
            <img
              src="/landing/cta-caramelo-640.jpg"
              [attr.srcset]="srcset.jpg"
              [attr.sizes]="sizes"
              width="640"
              height="800"
              loading="lazy"
              decoding="async"
              alt="Cachorro caramelo sorrindo, com a tag do Faro na coleira."
              i18n-alt
              class="size-full object-cover object-top"
              data-testid="landing-final-photo"
            />
          </picture>
        </div>
      </div>
    </section>
  `,
})
export class FinalCta {
  protected readonly sizes = '(min-width: 768px) 380px, 320px';
  protected readonly srcset = {
    avif: ctaSet('avif'),
    webp: ctaSet('webp'),
    jpg: ctaSet('jpg'),
  };
}
