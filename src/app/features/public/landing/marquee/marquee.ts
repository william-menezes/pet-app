import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { NgIcon } from '@ng-icons/core';

import { LandingMotion } from '../landing-motion';

/**
 * Faixa rolante noturna do topo (DESIGN.md "Landing"; research R9). O trilho tem seis grupos iguais: só o
 * primeiro é lido por leitores de tela, os outros cinco são cópias com `aria-hidden` para a volta do loop.
 * Para com o ponteiro ou o foco em cima e com o botão "Pausar animações"; parada com "reduzir movimento"
 * (aí o botão some, porque nada se move).
 */
@Component({
  selector: 'app-landing-marquee',
  imports: [NgIcon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'block' },
  template: `
    <div
      class="landing-marquee relative flex h-9 items-center overflow-hidden bg-navy-900 md:h-10"
      data-testid="landing-marquee"
    >
      <div
        class="landing-marquee-track flex w-max shrink-0 items-center motion-reduce:w-full motion-reduce:justify-center"
      >
        @for (group of groups; track group) {
          <ul
            class="flex shrink-0 items-center font-display text-[15px] leading-none font-semibold text-primary"
            [class]="group > 0 ? 'motion-reduce:hidden' : ''"
            [attr.aria-hidden]="group > 0 ? 'true' : null"
          >
            @for (item of items; track item) {
              <li class="whitespace-nowrap">
                {{ item }}<span aria-hidden="true" class="px-3">·</span>
              </li>
            }
          </ul>
        }
      </div>

      <button
        type="button"
        class="absolute inset-y-0 right-0 flex items-center gap-2 bg-navy-900 pr-3 pl-6 font-sans text-[13px] font-semibold text-navy-100 shadow-[-16px_0_14px_-4px_var(--color-navy-900)] hover:text-white motion-reduce:hidden md:pr-6"
        [attr.aria-pressed]="motion.paused()"
        data-testid="landing-motion-toggle"
        (click)="motion.togglePaused()"
      >
        <ng-icon [name]="motion.paused() ? 'play' : 'pause'" size="16" aria-hidden="true" />
        <span class="max-md:sr-only">{{ motion.paused() ? labelResume : labelPause }}</span>
        <span class="absolute inset-x-0 -inset-y-1" aria-hidden="true"></span>
      </button>
    </div>
  `,
})
export class Marquee {
  protected readonly motion = inject(LandingMotion);

  protected readonly groups = [0, 1, 2, 3, 4, 5];
  protected readonly items = [
    $localize`faro`,
    $localize`o caminho de volta para casa`,
    $localize`sem app para quem encontra`,
    $localize`sem bateria`,
    $localize`você escolhe o que aparece`,
  ];
  protected readonly labelPause = $localize`Pausar animações`;
  protected readonly labelResume = $localize`Retomar animações`;
}
