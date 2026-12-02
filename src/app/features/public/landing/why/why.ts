import { ChangeDetectionStrategy, Component } from '@angular/core';

/** "Por que o Faro". Conteúdo: T011. */
@Component({
  selector: 'app-landing-why',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'block' },
  template: `<section id="por-que" data-testid="landing-why"></section>`,
})
export class Why {}
