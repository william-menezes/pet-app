import { ChangeDetectionStrategy, Component, inject } from '@angular/core';

import { LandingMotion } from '../landing-motion';

/**
 * Cabeçalho fixo: sem fundo no topo; ao rolar, fundo branco e sombra Flutuante (pelo sentinela, sem ouvir a
 * rolagem). Conteúdo: T008.
 */
@Component({
  selector: 'app-site-header',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'sticky top-0 z-40 block' },
  template: `
    <header
      class="h-[var(--landing-header-h)] transition-shadow duration-200"
      [class.bg-card]="motion.scrolled()"
      [class.shadow-pop]="motion.scrolled()"
      data-testid="landing-header"></header>
  `,
})
export class SiteHeader {
  protected readonly motion = inject(LandingMotion);
}
