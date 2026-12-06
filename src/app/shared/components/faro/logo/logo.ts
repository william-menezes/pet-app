import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';

import { LOGO } from './brand-assets';

/**
 * Wordmark do Faro (contrato §5.1). A largura sai da proporção do arquivo.
 * Com `homeLink`, o logo vira um link comum para a página inicial (`/`, a landing), como nas telas de entrada e
 * cadastro. É `<a href>` (navegação completa), sem roteador: funciona antes do JavaScript e em páginas públicas.
 */
@Component({
  selector: 'app-logo',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'inline-block leading-none' },
  template: `
    @if (homeLink()) {
      <a
        href="/"
        class="inline-block rounded-md"
        aria-label="Faro, ir para a página inicial"
        i18n-aria-label
        data-testid="logo-home-link"
      >
        <img
          [src]="src()"
          alt=""
          [attr.width]="width()"
          [attr.height]="height()"
          decoding="async"
          class="block max-w-none"
        />
      </a>
    } @else {
      <img
        [src]="src()"
        alt="Faro"
        i18n-alt
        [attr.width]="width()"
        [attr.height]="height()"
        decoding="async"
        class="block max-w-none"
      />
    }
  `,
})
export class Logo {
  /** `on-light`: letras navy. `on-dark`: letras brancas (sobre navy ou sobre o tema escuro). */
  readonly tone = input<'on-light' | 'on-dark'>('on-light');
  /** Altura em px; a largura é `round(height * LOGO.width / LOGO.height)`. */
  readonly height = input(48);
  /** O logo leva à página inicial (`/`). Desligado por padrão: no painel e no app o logo é só marca. */
  readonly homeLink = input(false);

  protected readonly src = computed(() => (this.tone() === 'on-dark' ? LOGO.onDark : LOGO.onLight));
  protected readonly width = computed(() => Math.round((this.height() * LOGO.width) / LOGO.height));
}
