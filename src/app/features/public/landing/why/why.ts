import { ChangeDetectionStrategy, Component } from '@angular/core';

import { Focinho } from '@/shared/components/faro/focinho/focinho';
import { IconTile } from '@/shared/components/faro/icon-tile/icon-tile';
import type { FaroIconName } from '@/shared/icons/faro-icons';

import { QrPiece } from './qr-piece';

interface Benefit {
  readonly icon: FaroIconName;
  readonly title: string;
  readonly text: string;
}

/**
 * "Por que o Faro" (DESIGN.md "Landing"): quatro cartões de benefício (brancos, sem borda e sem sombra) e,
 * ao lado do título, o focinho e pedaços de QR flutuando em navy 200. Nunca atrás de texto. Os pedaços param
 * com "reduzir movimento". A seção sai na T039 (Revisão 2), junto com a flutuação.
 */
@Component({
  selector: 'app-landing-why',
  imports: [Focinho, IconTile, QrPiece],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'block' },
  template: `
    <section
      id="por-que"
      class="relative -mt-8 rounded-t-[32px] bg-background px-4 pt-16 pb-24 md:-mt-12 md:rounded-t-[48px] md:px-6 md:pt-24 md:pb-32"
      data-testid="landing-why"
    >
      <div class="mx-auto max-w-[1200px]">
        <div class="relative min-h-16">
          <h2
            class="font-display text-[1.75rem] leading-[1.04] font-bold tracking-[-0.02em] md:text-4xl"
            data-reveal-item
            i18n
          >
            Por que o Faro
          </h2>

          <div
            aria-hidden="true"
            class="pointer-events-none absolute -top-4 right-0 h-24 w-44 text-navy-200 md:-top-8 md:h-28 md:w-72"
          >
            <app-focinho
              class="landing-float absolute top-2 right-24 w-10 md:right-40 md:w-14"
              style="--float-t: 9s; --float-d: -2s"
            />
            <app-qr-piece
              class="landing-float absolute top-0 right-0 size-16 md:size-24"
              [variant]="0"
              style="--float-t: 7s"
            />
            <app-qr-piece
              class="landing-float absolute top-12 right-28 hidden size-12 md:block"
              [variant]="1"
              style="--float-t: 10s; --float-d: -4s"
            />
          </div>
        </div>

        <div class="mt-8 grid gap-4 md:mt-12 md:grid-cols-2 xl:grid-cols-4">
          @for (benefit of benefits; track benefit.icon) {
            <article
              class="rounded-3xl bg-card p-6"
              data-reveal-item
              data-testid="landing-why-card"
            >
              <app-icon-tile [icon]="benefit.icon" />
              <h3 class="mt-5 font-display text-xl leading-[1.15] font-semibold">
                {{ benefit.title }}
              </h3>
              <p class="mt-2 text-base leading-[1.45] text-text">{{ benefit.text }}</p>
            </article>
          }
        </div>
      </div>
    </section>
  `,
})
export class Why {
  protected readonly benefits: readonly Benefit[] = [
    {
      icon: 'camera',
      title: $localize`Sem app para quem encontra.`,
      text: $localize`Qualquer celular com câmera abre a página.`,
    },
    {
      icon: 'battery',
      title: $localize`Sem bateria, sem recarga.`,
      text: $localize`A tag funciona sempre.`,
    },
    {
      icon: 'eye',
      title: $localize`Você escolhe o que aparece.`,
      text: $localize`Nome, foto, WhatsApp, cuidados: o resto fica privado.`,
    },
    {
      icon: 'bell',
      title: $localize`Aviso a cada leitura.`,
      text: $localize`Você recebe um e-mail quando alguém abre a página do seu pet, com a região aproximada, ou o ponto exato se a pessoa permitir.`,
    },
  ];
}
