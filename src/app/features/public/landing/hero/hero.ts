import { ChangeDetectionStrategy, Component } from '@angular/core';

/** Primeira tela: painel noturno emoldurado. Imagem, vídeo, ações e rabiscos: T009 e T010. */
@Component({
  selector: 'app-landing-hero',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'block' },
  template: `
    <section class="mx-4 rounded-[28px] bg-navy-900 px-6 py-12 md:mx-6 md:rounded-[32px]" data-testid="landing-hero">
      <h1 class="font-display text-4xl font-bold text-white md:text-5xl" data-testid="landing-hero-title" i18n>
        Se ele se perder, a coleira fala por ele.
      </h1>
    </section>
  `,
})
export class Hero {}
