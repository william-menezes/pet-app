import { ChangeDetectionStrategy, Component } from '@angular/core';

/** Rodapé noturno. Conteúdo: T014. */
@Component({
  selector: 'app-site-footer',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'block' },
  template: `<footer class="bg-navy-900" data-testid="landing-footer"></footer>`,
})
export class SiteFooter {}
