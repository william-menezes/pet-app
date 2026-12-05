import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';

import { Logo } from '@/shared/components/faro/logo/logo';

/**
 * Rodapé noturno: logo branco e links. Sem contato e sem redes enquanto `TODO(CONTATO)` e `TODO(REDES)`
 * estiverem abertos (FR-009). Sobe sobre a chamada final com a borda de cima curva.
 */
@Component({
  selector: 'app-site-footer',
  imports: [RouterLink, Logo],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'block' },
  template: `
    <footer
      class="relative -mt-8 rounded-t-[32px] bg-navy-900 px-4 pt-14 pb-10 text-navy-100 md:-mt-12 md:rounded-t-[48px] md:px-6 md:pt-16 md:pb-12"
      data-testid="landing-footer"
    >
      <div
        class="mx-auto flex max-w-[1200px] flex-col gap-8 md:flex-row md:items-center md:justify-between"
      >
        <app-logo tone="on-dark" [height]="40" />
        <nav aria-label="Rodapé" i18n-aria-label>
          <ul class="flex flex-wrap gap-x-6 gap-y-1">
            <li>
              <a
                href="#demonstracao"
                class="inline-flex min-h-11 items-center text-[15px] underline underline-offset-4 hover:text-white"
                data-testid="landing-footer-how"
                i18n
                >Como funciona</a
              >
            </li>
            <li>
              <a
                href="#perguntas"
                class="inline-flex min-h-11 items-center text-[15px] underline underline-offset-4 hover:text-white"
                data-testid="landing-footer-faq"
                i18n
                >Perguntas</a
              >
            </li>
            <li>
              <a
                routerLink="/auth/login"
                class="inline-flex min-h-11 items-center text-[15px] underline underline-offset-4 hover:text-white"
                data-testid="landing-footer-login"
                i18n
                >Entrar</a
              >
            </li>
            <li>
              <a
                routerLink="/legal/termos"
                class="inline-flex min-h-11 items-center text-[15px] underline underline-offset-4 hover:text-white"
                data-testid="landing-footer-terms"
                i18n
                >Termos de uso</a
              >
            </li>
            <li>
              <a
                routerLink="/legal/privacidade"
                class="inline-flex min-h-11 items-center text-[15px] underline underline-offset-4 hover:text-white"
                data-testid="landing-footer-privacy"
                i18n
              >
                Política de privacidade
              </a>
            </li>
          </ul>
        </nav>
      </div>
    </footer>
  `,
})
export class SiteFooter {}
