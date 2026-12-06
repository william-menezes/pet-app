import { ChangeDetectionStrategy, Component } from '@angular/core';
import { NgIcon } from '@ng-icons/core';

import { LandingCta } from '../landing-cta';

interface PlanItem {
  readonly text: string;
  /** Função do backlog: leva o selo "Em breve", sem data. */
  readonly soon?: boolean;
}

interface Plan {
  readonly id: 'essencial' | 'familia';
  readonly name: string;
  readonly audience: string;
  readonly badge: string | null;
  readonly items: readonly PlanItem[];
  readonly cta: string;
  readonly ctaVariant: 'primary' | 'outline';
}

/**
 * Planos, só como prévia de marketing (constituição v2.2.0, Princípio VI; spec Revisão 2 item 8). Nenhum plano,
 * tabela ou regra existe no app e `TODO(BILLING_MODEL)` segue aberto. O preço é sempre "R$ [PREÇO]/mês" e
 * nunca aparece sem o selo de prévia ao lado; os limites [N] não são publicados.
 *
 * Os cartões são brancos sobre o fundo da seção, sem borda e sem sombra. No celular o Família vem primeiro
 * (só visualmente: a ordem do HTML é a do desktop, Essencial à esquerda). "Começar com…" usa o botão do CTA,
 * sem destino (`TODO(CTA_DESTINATION)`).
 */
@Component({
  selector: 'app-landing-plans',
  imports: [NgIcon, LandingCta],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'block' },
  template: `
    <section
      id="planos"
      class="relative -mt-8 rounded-t-[32px] bg-background px-4 pt-14 pb-28 md:-mt-12 md:rounded-t-[48px] md:px-6 md:pt-20 md:pb-32 xl:pb-36"
      data-testid="landing-plans"
    >
      <div class="mx-auto max-w-[1200px]">
        <div data-reveal-item>
          <span
            class="inline-flex min-h-7 items-center rounded-full bg-card px-3 text-[13px] font-semibold text-text"
            data-testid="landing-plans-preview"
            i18n
          >
            Prévia · valores em definição
          </span>
          <h2
            class="mt-4 max-w-[30ch] font-display text-[1.75rem] leading-[1.04] font-bold tracking-[-0.02em] text-balance text-foreground md:text-4xl"
            i18n
          >
            Escolha o plano. O resgate vem nos dois.
          </h2>
        </div>

        <div
          class="mt-8 grid grid-cols-[minmax(0,1fr)] gap-4 md:mt-12 md:grid-cols-2 md:gap-6"
        >
          @for (plan of plans; track plan.id; let i = $index) {
            <article
              class="flex flex-col rounded-3xl bg-card p-5 md:p-8"
              [class.max-md:order-first]="plan.id === 'familia'"
              data-reveal-item
              data-testid="landing-plan-card"
              [attr.data-plan]="plan.id"
              [style.--reveal-i]="i"
            >
              <div class="flex min-h-7 items-start justify-between gap-3">
                <div>
                  <h3
                    class="font-display text-2xl leading-[1.1] font-semibold text-foreground md:text-[1.75rem]"
                  >
                    {{ plan.name }}
                  </h3>
                  <p class="mt-1 text-base text-muted-foreground">{{ plan.audience }}</p>
                </div>
                @if (plan.badge) {
                  <span
                    class="inline-flex min-h-7 shrink-0 items-center rounded-full bg-ink px-3 text-[13px] font-semibold text-ink-foreground"
                    data-testid="landing-plan-badge"
                  >
                    {{ plan.badge }}
                  </span>
                }
              </div>

              <p class="mt-6 flex flex-wrap items-center gap-x-3 gap-y-2">
                <span
                  class="font-display text-3xl leading-none font-bold tracking-[-0.02em] text-foreground"
                  data-testid="landing-plan-price"
                  i18n
                >
                  R$ [PREÇO]/mês
                </span>
                <span
                  class="inline-flex min-h-7 items-center rounded-full bg-inset px-3 text-[13px] font-semibold text-text"
                  data-testid="landing-plan-price-preview"
                  i18n
                >
                  Prévia
                </span>
              </p>

              <ul class="mt-6 flex-1 border-t border-border">
                @for (item of plan.items; track item.text) {
                  <li class="flex gap-3 border-b border-border py-3.5">
                    <ng-icon
                      name="check"
                      size="20"
                      class="mt-0.5 shrink-0 text-foreground"
                      aria-hidden="true"
                    />
                    <span class="text-base leading-[1.45] text-foreground">
                      {{ item.text }}
                      @if (item.soon) {
                        <span
                          class="ml-1 inline-flex min-h-6 items-center rounded-full bg-inset px-2.5 align-middle text-xs font-semibold whitespace-nowrap text-text"
                          data-testid="landing-plan-soon"
                          i18n
                        >
                          Em breve
                        </span>
                      }
                    </span>
                  </li>
                }
              </ul>

              <div class="mt-8">
                <app-landing-cta
                  [testId]="'landing-plan-cta-' + plan.id"
                  [cta]="'comecar-' + plan.id"
                  [label]="plan.cta"
                  [variant]="plan.ctaVariant"
                  [fullWidth]="true"
                />
              </div>
            </article>
          }
        </div>
      </div>
    </section>
  `,
})
export class Plans {
  protected readonly plans: readonly Plan[] = [
    {
      id: 'essencial',
      name: $localize`Essencial`,
      audience: $localize`Para um pet`,
      badge: null,
      items: [
        { text: $localize`1 pet e 1 tag` },
        { text: $localize`Página de resgate e modo perdido` },
        { text: $localize`Aviso a cada leitura` },
        {
          text: $localize`Carteira de saúde com limite mensal de lançamentos (vacinas, consultas, remédios)`,
          soon: true,
        },
      ],
      cta: $localize`Começar com o Essencial`,
      ctaVariant: 'outline',
    },
    {
      id: 'familia',
      name: $localize`Família`,
      audience: $localize`Para vários pets`,
      badge: $localize`Mais completo`,
      items: [
        { text: $localize`Vários pets, uma tag para cada` },
        { text: $localize`Tudo do Essencial` },
        {
          text: $localize`Carteira de saúde com limite mensal de lançamentos maior`,
          soon: true,
        },
        { text: $localize`Compartilhar pets com a família ou um cuidador`, soon: true },
      ],
      cta: $localize`Começar com o Família`,
      ctaVariant: 'primary',
    },
  ];
}
