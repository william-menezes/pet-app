import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';

import { ZardButtonComponent } from '@/shared/components/button';
import { Logo } from '@/shared/components/faro/logo/logo';

import { LandingCta } from '../landing-cta';
import { LandingMotion } from '../landing-motion';

/**
 * Cabeçalho fixo (FR-010; contrato §2): sem fundo no topo; ao rolar, fundo branco e sombra Flutuante (pelo
 * sentinela, sem ouvir a rolagem). Celular: logo, "Entrar" e "Quero a tag". A partir de `md`, mais os três
 * links para as âncoras. Sem menu sobreposto.
 */
@Component({
  selector: 'app-site-header',
  imports: [RouterLink, ZardButtonComponent, Logo, LandingCta],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'sticky top-0 z-40 block' },
  template: `
    <header
      class="transition-shadow duration-200"
      [class.bg-card]="motion.scrolled()"
      [class.shadow-pop]="motion.scrolled()"
      data-testid="landing-header"
    >
      <div
        class="mx-auto flex h-[var(--landing-header-h)] max-w-[1440px] items-center justify-between gap-3 px-4 md:px-6"
      >
        <a routerLink="/" class="inline-flex min-h-11 items-center rounded-md">
          <app-logo [height]="32" />
        </a>

        <nav
          class="hidden items-center gap-1 md:flex"
          aria-label="Seções da página"
          i18n-aria-label
        >
          <a
            href="#demonstracao"
            class="inline-flex min-h-11 items-center rounded-full px-3 text-[15px] whitespace-nowrap xl:px-4 font-medium text-foreground hover:bg-foreground/5"
            data-testid="landing-nav-how"
            i18n
          >
            Como funciona
          </a>
          <a
            href="#por-que"
            class="inline-flex min-h-11 items-center rounded-full px-3 text-[15px] whitespace-nowrap xl:px-4 font-medium text-foreground hover:bg-foreground/5"
            data-testid="landing-nav-why"
            i18n
          >
            Por que o Faro
          </a>
          <a
            href="#perguntas"
            class="inline-flex min-h-11 items-center rounded-full px-3 text-[15px] whitespace-nowrap xl:px-4 font-medium text-foreground hover:bg-foreground/5"
            data-testid="landing-nav-faq"
            i18n
          >
            Perguntas
          </a>
        </nav>

        <div class="flex items-center gap-1 md:gap-2">
          <a
            z-button
            zType="ghost"
            zSize="md"
            routerLink="/auth/login"
            class="px-4"
            data-testid="landing-header-login"
            i18n
          >
            Entrar
          </a>
          <app-landing-cta [testId]="'landing-header-cta'" [compact]="true" />
        </div>
      </div>
    </header>
  `,
})
export class SiteHeader {
  protected readonly motion = inject(LandingMotion);
}
