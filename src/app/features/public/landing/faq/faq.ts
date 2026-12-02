import { ChangeDetectionStrategy, Component } from '@angular/core';

/** Perguntas frequentes. Conteúdo: T025. */
@Component({
  selector: 'app-landing-faq',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'block' },
  template: `<section id="perguntas" data-testid="landing-faq"></section>`,
})
export class Faq {}
