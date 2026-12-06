import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';

import { Focinho } from '@/shared/components/faro/focinho/focinho';
import { Logo } from '@/shared/components/faro/logo/logo';

/** Links do rodapé: navy 100 sobre o noturno, sem sublinhado permanente (sublinha no hover e no foco). */
const LINK =
  'inline-flex min-h-11 items-center rounded-sm text-[15px] text-navy-100 hover:text-white hover:underline hover:underline-offset-4 focus-visible:underline focus-visible:underline-offset-4';
const TITLE = 'font-display text-base font-semibold text-white';

/**
 * Rodapé noturno (Revisão 2, item 11): logo e tagline, colunas Produto, Conta e Legal (empilham no celular) e a
 * linha final. Sem coluna de contato e sem CNPJ até haver contato, redes e CNPJ confirmados (FR-009). O focinho gigante em navy 600 é só decoração e sangra pela borda, uma vez. Sobe sobre a faixa
 * clara "Achou um pet?" com a borda de cima curva.
 */
@Component({
  selector: 'app-site-footer',
  imports: [RouterLink, Logo, Focinho],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'block' },
  template: `
    <footer
      class="relative -mt-8 overflow-hidden rounded-t-[32px] bg-navy-900 px-4 pt-14 pb-10 text-navy-100 md:-mt-12 md:rounded-t-[48px] md:px-6 md:pt-16 md:pb-12"
      data-testid="landing-footer"
    >
      <app-focinho
        aria-hidden="true"
        class="pointer-events-none absolute -right-20 -bottom-16 w-[260px] text-navy-600 md:-right-24 md:-bottom-40 md:w-[340px] xl:-right-32 xl:w-[420px]"
        data-testid="landing-footer-mark"
      />

      <div class="relative mx-auto max-w-[1200px]">
        <div class="grid gap-10 md:grid-cols-[minmax(0,1.3fr)_repeat(3,minmax(0,1fr))] md:gap-8">
          <div>
            <app-logo tone="on-dark" [height]="40" />
            <p class="mt-4 max-w-[16rem] text-base leading-[1.45] text-navy-100" i18n>
              O caminho de volta para casa.
            </p>
          </div>

          <nav aria-labelledby="landing-footer-product">
            <p id="landing-footer-product" [class]="title" i18n>Produto</p>
            <ul class="mt-2">
              <li>
                <a href="#como-funciona" [class]="link" data-testid="landing-footer-how" i18n>
                  Como funciona
                </a>
              </li>
              <li>
                <a href="#planos" [class]="link" data-testid="landing-footer-plans" i18n>Planos</a>
              </li>
              <li>
                <a href="#perguntas" [class]="link" data-testid="landing-footer-faq" i18n>
                  Perguntas
                </a>
              </li>
            </ul>
          </nav>

          <nav aria-labelledby="landing-footer-account">
            <p id="landing-footer-account" [class]="title" i18n>Conta</p>
            <ul class="mt-2">
              <li>
                <a routerLink="/auth/login" [class]="link" data-testid="landing-footer-login" i18n>
                  Entrar
                </a>
              </li>
              <li>
                <a href="#achou-um-pet" [class]="link" data-testid="landing-footer-found" i18n>
                  Achei um pet
                </a>
              </li>
            </ul>
          </nav>

          <nav aria-labelledby="landing-footer-legal">
            <p id="landing-footer-legal" [class]="title" i18n>Legal</p>
            <ul class="mt-2">
              <li>
                <a routerLink="/legal/termos" [class]="link" data-testid="landing-footer-terms" i18n>
                  Termos de uso
                </a>
              </li>
              <li>
                <a
                  routerLink="/legal/privacidade"
                  [class]="link"
                  data-testid="landing-footer-privacy"
                  i18n
                >
                  Política de privacidade
                </a>
              </li>
            </ul>
          </nav>
        </div>

        <p class="mt-12 border-t border-navy-700 pt-6 text-sm text-navy-100 md:mt-14" i18n>
          © 2026 Faro · tagfaro.com.br
        </p>
      </div>
    </footer>
  `,
})
export class SiteFooter {
  protected readonly link = LINK;
  protected readonly title = TITLE;
}
