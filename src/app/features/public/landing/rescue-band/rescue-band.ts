import { ChangeDetectionStrategy, Component } from '@angular/core';

import { Focinho } from '@/shared/components/faro/focinho/focinho';

/**
 * Faixa de resgate: a promessa sobre cobrança (spec, "Texto da página"). Painel navy de marca que sobe sobre
 * "Por que o Faro"; o focinho gigante, em lima, sangra pela borda e só aparece onde não passa atrás do texto.
 */
@Component({
  selector: 'app-rescue-band',
  imports: [Focinho],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'block' },
  template: `
    <section
      class="relative -mt-8 overflow-hidden rounded-t-[32px] bg-navy-700 px-4 py-16 text-white md:-mt-12 md:rounded-t-[48px] md:px-6 md:py-20"
      data-testid="landing-rescue-band"
    >
      <div class="mx-auto max-w-[1200px]">
        <div class="max-w-[34rem]" data-reveal-item>
          <h2
            class="font-display text-[1.75rem] leading-[1.04] font-bold tracking-[-0.02em] text-balance text-white md:text-4xl"
            i18n
          >
            A página do seu pet não depende de pagamento.
          </h2>
          <p class="mt-4 text-base leading-[1.45] text-navy-100 md:text-lg" i18n>
            Nenhuma cobrança desliga uma tag ativa: a página de resgate e o aviso de cada leitura
            continuam valendo.
          </p>
        </div>
      </div>
      <app-focinho
        aria-hidden="true"
        class="pointer-events-none absolute -right-24 -bottom-24 hidden w-[420px] text-primary xl:block"
      />
    </section>
  `,
})
export class RescueBand {}
