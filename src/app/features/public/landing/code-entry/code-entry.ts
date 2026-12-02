import { ChangeDetectionStrategy, Component } from '@angular/core';

/** Campo do código da tag. Conteúdo: T016 e T017. */
@Component({
  selector: 'app-code-entry',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'block' },
  template: `<section id="achou-um-pet" data-testid="landing-code"></section>`,
})
export class CodeEntry {}
