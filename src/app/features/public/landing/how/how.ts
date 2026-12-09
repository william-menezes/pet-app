import { ChangeDetectionStrategy, Component } from '@angular/core';
import { NgIcon } from '@ng-icons/core';

import type { FaroIconName } from '@/shared/icons/faro-icons';

interface Step {
  readonly icon: FaroIconName;
  readonly title: string;
  readonly text: string;
}

/**
 * "Como funciona" (spec, Revisão 2 item 5). Três passos numerados, cada um com um filete no topo: lista
 * vertical no celular e no tablet, três colunas a partir de `lg` (1024px), onde cada coluna passa de 300px e a
 * frase quebra em poucas linhas (a 768px seriam ~220px e cinco linhas). O número vai em tinta (nunca lima
 * sobre branco) e o ícone, em tinta, fica na ponta oposta. A ordem é a do uso, por isso os números ficam.
 */
@Component({
  selector: 'app-landing-how',
  imports: [NgIcon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'block' },
  template: `
    <section
      id="como-funciona"
      class="pointer-events-none relative -mt-8 rounded-t-[32px] bg-card px-4 pt-14 pb-28 md:-mt-12 md:rounded-t-[48px] md:px-6 md:pt-20 md:pb-32 xl:pb-36"
      data-testid="landing-how"
    >
      <div class="pointer-events-auto mx-auto max-w-[1200px]">
        <h2
          class="max-w-[22ch] font-display text-[1.75rem] leading-[1.04] font-bold tracking-[-0.02em] text-balance text-foreground md:text-4xl"
          data-reveal-item
          i18n
        >
          Três passos até a coleira falar.
        </h2>

        <ol class="mt-8 grid gap-8 md:mt-12 lg:grid-cols-3 lg:gap-12">
          @for (step of steps; track step.title; let i = $index) {
            <li
              class="border-t border-border pt-6"
              data-reveal-item
              data-testid="landing-how-step"
              [style.--reveal-i]="i"
            >
              <div class="flex items-center justify-between">
                <span
                  class="grid size-11 place-items-center rounded-full bg-ink font-display text-lg font-semibold text-ink-foreground"
                  aria-hidden="true"
                >
                  {{ i + 1 }}
                </span>
                <ng-icon [name]="step.icon" size="32" class="text-foreground" aria-hidden="true" />
              </div>
              <h3
                class="mt-6 font-display text-xl leading-[1.15] font-semibold text-foreground md:text-2xl"
              >
                {{ step.title }}
              </h3>
              <p class="mt-2 max-w-[34ch] text-base leading-[1.45] text-text">{{ step.text }}</p>
            </li>
          }
        </ol>
      </div>
    </section>
  `,
})
export class How {
  protected readonly steps: readonly Step[] = [
    {
      icon: 'qr',
      title: $localize`Ative a tag`,
      text: $localize`Escaneie o QR, digite o PIN que vem na caixa e escolha o pet.`,
    },
    {
      icon: 'eye',
      title: $localize`Escolha o que aparece`,
      text: $localize`Nome, foto, WhatsApp e cuidados. O resto fica privado.`,
    },
    {
      icon: 'scan',
      title: $localize`Quem achar, escaneia`,
      text: $localize`A página abre na câmera do celular e a pessoa te chama no WhatsApp.`,
    },
  ];
}
