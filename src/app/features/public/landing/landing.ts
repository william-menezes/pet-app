import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  afterNextRender,
  inject,
  viewChild,
} from '@angular/core';

import { CodeEntry } from './code-entry/code-entry';
import { Demo } from './demo/demo';
import { Faq } from './faq/faq';
import { FinalCta } from './final-cta/final-cta';
import { Hero } from './hero/hero';
import { LandingHead } from './landing-head';
import { LandingMotion } from './landing-motion';
import { Marquee } from './marquee/marquee';
import { RescueBand } from './rescue-band/rescue-band';
import { SiteFooter } from './site-footer/site-footer';
import { SiteHeader } from './site-header/site-header';
import { Why } from './why/why';

/**
 * Landing pública (rota `/`, prerender). Estrutura e ordem fixas de `contracts/landing-page.contract.md` §1.
 * Sempre clara (`faro-light`), mesmo com o aparelho no escuro. Cada seção vive em seu próprio componente.
 */
@Component({
  selector: 'app-landing',
  imports: [Marquee, SiteHeader, Hero, CodeEntry, Demo, Why, RescueBand, Faq, FinalCta, SiteFooter],
  providers: [LandingMotion, LandingHead],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'block' },
  template: `
    <div
      #root
      class="landing-root faro-light relative bg-background"
      [attr.data-motion]="motion.mode()"
      [attr.data-reveal]="motion.revealOn() ? 'on' : null"
    >
      <div
        #sentinel
        aria-hidden="true"
        class="pointer-events-none absolute inset-x-0 top-0 h-px"
      ></div>

      <a
        href="#conteudo"
        class="absolute top-2 left-2 z-50 -translate-y-20 rounded-full bg-ink px-5 py-3 font-display font-semibold text-ink-foreground focus-visible:translate-y-0"
        data-testid="landing-skip"
        i18n
      >
        Pular para o conteúdo
      </a>

      <app-landing-marquee />
      <app-site-header />

      <main id="conteudo" tabindex="-1" class="outline-none">
        <app-landing-hero />
        <app-code-entry />
        <app-landing-demo />
        <app-landing-why />
        <app-rescue-band />
        <app-landing-faq />
        <app-final-cta />
      </main>

      <app-site-footer />
    </div>
  `,
})
export class Landing {
  protected readonly motion = inject(LandingMotion);

  private readonly root = viewChild.required<ElementRef<HTMLElement>>('root');
  private readonly sentinel = viewChild.required<ElementRef<HTMLElement>>('sentinel');

  constructor() {
    inject(LandingHead).apply();
    afterNextRender(() =>
      this.motion.init(this.root().nativeElement, this.sentinel().nativeElement),
    );
  }
}
