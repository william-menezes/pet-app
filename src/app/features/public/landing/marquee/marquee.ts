import { ChangeDetectionStrategy, Component } from '@angular/core';

/** Faixa rolante noturna do topo. Conteúdo e botão "Pausar animações": T007. */
@Component({
  selector: 'app-landing-marquee',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'block' },
  template: `<div class="h-9 bg-navy-900 md:h-10" data-testid="landing-marquee"></div>`,
})
export class Marquee {}
