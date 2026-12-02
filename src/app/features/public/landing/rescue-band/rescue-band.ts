import { ChangeDetectionStrategy, Component } from '@angular/core';

/** Faixa de resgate. Conteúdo: T012. */
@Component({
  selector: 'app-rescue-band',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'block' },
  template: `<section data-testid="landing-rescue-band"></section>`,
})
export class RescueBand {}
