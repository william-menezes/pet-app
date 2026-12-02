import { ChangeDetectionStrategy, Component } from '@angular/core';

/** Demonstração ao vivo da página de resgate. Conteúdo: T022 e T023. */
@Component({
  selector: 'app-landing-demo',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'block' },
  template: `<section id="demonstracao" data-testid="landing-demo"></section>`,
})
export class Demo {}
