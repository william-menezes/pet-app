import { NgTemplateOutlet } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';

import { ZardButtonComponent } from '@/shared/components/button';

/**
 * Destino único de todo "Quero a tag" da landing (FR-012).
 * `null` = os botões aparecem e não fazem nada, sem erro. Ligar o destino depois é mudar só esta linha.
 * TODO(CTA_DESTINATION)
 */
export const LANDING_CTA: { href: string | null } = { href: null };

/**
 * "Quero a tag" (DESIGN.md, "Landing"): botão principal lima, texto tinta, Outfit 600, 56px, com um disco
 * tinta de 40px na ponta e uma seta lima dentro. O disco é decorativo; a seta anda 3px no hover, e não anda
 * com "reduzir movimento". Sem destino é um `<button type="button">` sem ação; com destino, um `<a href>`.
 */
@Component({
  selector: 'app-landing-cta',
  imports: [NgTemplateOutlet, ZardButtonComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { '[class]': 'hostClass()' },
  template: `
    @if (href(); as destination) {
      <a
        z-button
        [zSize]="compact() ? 'md' : 'lg'"
        [zType]="variant() === 'outline' ? 'outline' : 'default'"
        [class]="classes()"
        [href]="destination"
        [attr.rel]="external() ? 'noopener' : null"
        [attr.data-cta]="cta()"
        [attr.data-testid]="testId()"
      >
        {{ label() }}
        <ng-container *ngTemplateOutlet="disc" />
      </a>
    } @else {
      <button
        z-button
        [zSize]="compact() ? 'md' : 'lg'"
        type="button"
        [zType]="variant() === 'outline' ? 'outline' : 'default'"
        [class]="classes()"
        [attr.data-cta]="cta()"
        [attr.data-testid]="testId()"
      >
        {{ label() }}
        <ng-container *ngTemplateOutlet="disc" />
      </button>
    }

    <ng-template #disc>
      <span
        aria-hidden="true"
        class="grid place-items-center rounded-full bg-ink text-primary"
        [class]="compact() ? 'size-8' : 'size-10'"
      >
        <svg
          viewBox="0 0 20 20"
          [class]="compact() ? 'size-4' : 'size-5'"
          class="[stroke-linecap:round] [stroke-linejoin:round] transition-transform duration-150 group-hover:translate-x-[3px] motion-reduce:transition-none motion-reduce:group-hover:translate-x-0"
          fill="none"
          stroke="currentColor"
          stroke-width="2"
        >
          <path d="M4 10h11M11 5l5 5-5 5" />
        </svg>
      </span>
    </ng-template>
  `,
})
export class LandingCta {
  /** `data-testid` do botão (`landing-header-cta`, `landing-hero-cta`, `landing-demo-cta`, `landing-final-cta`). */
  readonly testId = input.required<string>();
  readonly label = input($localize`Quero a tag`);
  /** Versão de 44px para o cabeçalho (o disco de seta cai de 40 para 32px). */
  readonly compact = input(false);
  /** Largura total abaixo de `md` (botões principais da primeira tela); a partir de `md`, largura do conteúdo. */
  readonly fullOnMobile = input(false);
  /** Largura total em qualquer tela (botões dentro dos cartões de plano). */
  readonly fullWidth = input(false);
  /** `outline` é o botão de contorno (plano Essencial); o padrão é o lima. */
  readonly variant = input<'primary' | 'outline'>('primary');
  /** Valor de `data-cta`: cada botão sem destino tem o seu (`quero-a-tag`, `comecar-essencial`…). */
  readonly cta = input('quero-a-tag');

  protected readonly hostClass = computed(() =>
    this.fullWidth()
      ? 'flex w-full'
      : this.fullOnMobile()
        ? 'flex w-full md:inline-flex md:w-auto'
        : 'inline-flex',
  );
  protected readonly classes = computed(
    () =>
      (this.compact() ? 'group pr-1.5 pl-5' : 'group pr-2 pl-6') +
      (this.fullWidth()
        ? ' h-auto min-h-14 w-full justify-between py-2 text-left whitespace-normal'
        : this.fullOnMobile()
          ? ' max-md:w-full max-md:justify-between'
          : ''),
  );
  protected readonly href = computed(() => LANDING_CTA.href);
  protected readonly external = computed(() => /^https?:\/\//i.test(LANDING_CTA.href ?? ''));
}
