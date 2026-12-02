import { ChangeDetectionStrategy, Component } from '@angular/core';

/** Chamada final com a foto em arco. Conteúdo: T013. */
@Component({
  selector: 'app-final-cta',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'block' },
  template: `<section data-testid="landing-final"></section>`,
})
export class FinalCta {}
