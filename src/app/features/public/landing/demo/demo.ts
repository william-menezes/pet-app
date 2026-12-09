import {
  ChangeDetectionStrategy,
  Component,
  Injector,
  afterNextRender,
  computed,
  inject,
  signal,
  viewChild,
} from '@angular/core';
import type { ElementRef } from '@angular/core';
import { DOCUMENT } from '@angular/common';

import { ZardInputComponent } from '@/shared/components/input';
import { ZardSwitchComponent } from '@/shared/components/switch';

import { RescueView } from '../../tag-page/rescue-view/rescue-view';
import { LandingCta } from '../landing-cta';
import {
  DEMO_DEFAULT_STATE,
  DEMO_NAME_MAX,
  type DemoKey,
  type DemoState,
  demoCtaLabel,
  demoLostElapsed,
  demoSummary,
  toDemoProfile,
} from './demo-profile';

interface DemoToggle {
  readonly key: DemoKey;
  readonly label: string;
}

/** `data-testid` do item da `RescueView` que cada chave liga ou desliga (a prévia rola até ele). */
const PREVIEW_TARGET: Record<DemoKey, string> = {
  whatsapp: 'public-rescue-whatsapp',
  phone: 'public-rescue-phone',
  temperament: 'public-rescue-temperament',
  care: 'public-rescue-care',
  lost: 'public-rescue-lost',
};

/**
 * Demonstração ao vivo (spec US3; contrato da prévia §2). A prévia é a própria `RescueView`, dentro de uma
 * moldura de celular (`data-preview-frame`, que desliga as variantes `pub-md`/`pub-xl`) e de um `<div inert class="bg-background">`:
 * nada nela recebe toque, clique, foco nem entra na árvore de acessibilidade, nem antes da hidratação.
 *
 * O estado vive só em signals: nada vai para o aparelho (storage, cookies) e nada sai pela rede. Recarregar
 * volta ao exemplo (Paçoca, WhatsApp e temperamento ligados).
 */
@Component({
  selector: 'app-landing-demo',
  imports: [ZardInputComponent, ZardSwitchComponent, RescueView, LandingCta],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'block' },
  template: `
    <section
      id="demonstracao"
      class="relative -mt-8 scroll-mt-20 rounded-t-[32px] bg-background px-4 pt-10 pb-24 md:-mt-12 md:rounded-t-[48px] md:px-6"
      data-testid="landing-demo"
    >
      <!--
        Celular e tablet: uma coluna (título, interruptores em chips, prévia, nome, ação). A partir de md: duas
        colunas, com o celular de exemplo fixo (sticky) à direita. A ordem do DOM é a ordem visual nas duas.
      -->
      <div
        class="mx-auto grid max-w-[1200px] grid-cols-[minmax(0,1fr)] gap-x-12 gap-y-4 md:grid-cols-[minmax(0,1fr)_auto] md:grid-rows-[auto_auto_auto_1fr] md:gap-x-8 md:gap-y-5 lg:gap-x-24"
      >
        <div class="max-w-[34rem] md:col-start-1 md:row-start-1" data-reveal-item>
          <h2
            class="font-display text-[1.75rem] leading-[1.04] font-bold tracking-[-0.02em] text-balance text-foreground md:text-4xl"
            i18n
          >
            Veja o que aparece quando alguém escaneia
          </h2>
          <p class="mt-3 text-base leading-[1.45] text-muted-foreground md:text-lg" i18n>
            Teste com o nome do seu pet. Nada aqui é salvo nem enviado.
          </p>
        </div>

        <!-- Chips rolando na horizontal no celular; lista vertical a partir de md. -->
        <div
          class="-mx-4 flex gap-2 overflow-x-auto px-4 [scrollbar-width:none] md:col-start-1 md:row-start-2 md:mx-0 md:max-w-[34rem] md:flex-col md:gap-0 md:overflow-visible md:px-0 [&::-webkit-scrollbar]:hidden [&>z-switch]:block [&>z-switch]:shrink-0 [&>z-switch>span]:relative [&>z-switch>span]:h-11 [&>z-switch>span]:flex-row-reverse [&>z-switch>span]:gap-3 [&>z-switch>span]:space-x-0 [&>z-switch>span]:rounded-full [&>z-switch>span]:border [&>z-switch>span]:border-border [&>z-switch>span]:bg-card [&>z-switch>span]:pr-3 [&>z-switch>span]:pl-4 [&>z-switch>span[data-checked]]:border-ink md:[&>z-switch>span]:h-auto md:[&>z-switch>span]:w-full md:[&>z-switch>span]:justify-between md:[&>z-switch>span]:rounded-none md:[&>z-switch>span]:border-0 md:[&>z-switch>span]:bg-transparent md:[&>z-switch>span]:p-0 [&_button]:relative [&_button]:z-10 [&_label]:flex [&_label]:min-h-11 [&_label]:cursor-pointer [&_label]:items-center [&_label]:text-[15px] [&_label]:leading-tight [&_label]:font-semibold [&_label]:whitespace-nowrap [&_label]:after:absolute [&_label]:after:inset-0 [&_label]:after:content-[''] md:[&_label]:flex-1 md:[&_label]:py-3 md:[&_label]:text-base md:[&_label]:whitespace-normal"
          role="group"
          aria-label="O que a página mostra"
          i18n-aria-label
          data-reveal-item
        >
          @for (toggle of toggles; track toggle.key) {
            <z-switch
              [zId]="'landing-demo-switch-' + toggle.key"
              [zChecked]="state()[toggle.key]"
              (zCheckedChange)="onToggle(toggle.key, $event)"
              [attr.data-testid]="'landing-demo-toggle-' + toggle.key"
            >
              {{ toggle.label }}
            </z-switch>
          }
        </div>

        <!--
          Celular de exemplo. Tamanho natural 414 x 824 (tela de 390 x 800: a RescueView renderiza em 390 px).
          Escala por transform num contêiner de tamanho fixo: --h é a altura visível; a escala é h / 824
          (tan(atan2) divide dois comprimentos sem JavaScript, então vale antes da hidratação).
        -->
        <div
          class="flex flex-col items-center md:sticky md:top-[calc(var(--landing-header-h)+1.5rem)] md:col-start-2 md:row-span-4 md:row-start-1 md:self-start"
          data-reveal-item
        >
          <span
            class="mb-2 inline-flex min-h-7 items-center rounded-full bg-card px-3 text-[13px] font-semibold text-text"
            i18n
          >
            Exemplo
          </span>

          <div
            class="relative h-[var(--h)] w-[calc(var(--h)*414/824)] [--h:min(70svh,640px)] md:[--h:clamp(480px,calc(100svh-15rem),716px)] lg:[--h:clamp(480px,calc(100svh-15rem),824px)]"
            data-testid="landing-demo-stage"
          >
            <!-- Moldura: corpo noturno, sem entalhe e sem botões laterais. Decorativa. -->
            <div
              data-preview-frame
              class="absolute top-0 left-0 h-[824px] w-[414px] origin-top-left rounded-[44px] bg-navy-900 p-3 shadow-[0_12px_34px_rgba(19,32,30,.14),0_3px_10px_rgba(19,32,30,.06)] [transform:scale(tan(atan2(var(--h),824px)))]"
              data-testid="landing-demo-frame"
            >
              <div class="h-full overflow-hidden rounded-[32px] bg-brand">
                <div
                  #scroller
                  class="h-full overflow-y-hidden [contain:layout_paint] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
                >
                  <div inert>
                    <app-rescue-view
                      [profile]="profile()"
                      [lostElapsed]="lostElapsed()"
                      [photoPriority]="'low'"
                      [ownerView]="false"
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>
          <p class="sr-only" data-testid="landing-demo-summary">{{ summary() }}</p>
        </div>

        <div class="max-w-[34rem] md:col-start-1 md:row-start-3" data-reveal-item>
          <label for="landing-demo-name" class="block text-sm font-medium text-foreground" i18n>
            Nome do pet
          </label>
          <input
            z-input
            id="landing-demo-name"
            class="mt-2"
            type="text"
            name="demo-name"
            autocomplete="off"
            spellcheck="false"
            [attr.maxlength]="nameMax"
            [value]="state().name"
            data-testid="landing-demo-name"
            (input)="onName($event)"
          />
        </div>

        <div
          class="md:col-start-1 md:row-start-4 md:self-start [&_[data-cta]]:h-auto [&_[data-cta]]:min-h-14 [&_[data-cta]]:max-w-full [&_[data-cta]]:min-w-0 [&_[data-cta]]:py-2 [&_[data-cta]]:text-left [&_[data-cta]]:whitespace-normal [&_[data-cta]]:break-words"
          data-reveal-item
        >
          <app-landing-cta class="max-w-full" [testId]="'landing-demo-cta'" [label]="ctaLabel()" />
        </div>
      </div>
    </section>
  `,
})
export class Demo {
  private readonly injector = inject(Injector);
  private readonly doc = inject(DOCUMENT);
  private readonly scroller = viewChild.required<ElementRef<HTMLElement>>('scroller');

  protected readonly nameMax = DEMO_NAME_MAX;
  protected readonly state = signal<DemoState>({ ...DEMO_DEFAULT_STATE });
  protected readonly profile = computed(() => toDemoProfile(this.state()));
  protected readonly lostElapsed = computed(() => demoLostElapsed(this.state()));
  protected readonly summary = computed(() => demoSummary(this.state()));
  protected readonly ctaLabel = computed(() => demoCtaLabel(this.state()));

  protected readonly toggles: readonly DemoToggle[] = [
    { key: 'whatsapp', label: $localize`Botão do WhatsApp` },
    { key: 'phone', label: $localize`Telefone` },
    { key: 'temperament', label: $localize`Temperamento` },
    { key: 'care', label: $localize`Cuidados importantes` },
    { key: 'lost', label: $localize`Modo perdido` },
  ];

  protected onName(event: Event): void {
    const value = (event.target as HTMLInputElement).value.slice(0, DEMO_NAME_MAX);
    this.state.update((s) => ({ ...s, name: value }));
  }

  protected onToggle(key: DemoKey, on: boolean): void {
    if (this.state()[key] === on) return;
    this.state.update((s) => ({ ...s, [key]: on }));
    // Depois de a prévia redesenhar, leva a janela da moldura até o item que mudou.
    afterNextRender(() => this.revealInPreview(key, on), { injector: this.injector });
  }

  /**
   * Rola só o elemento rolável da moldura (nunca `scrollIntoView`, que rolaria a página). Suave só sem "reduzir
   * movimento". Ao desligar, o item já saiu: o modo perdido volta ao topo; os demais mantêm o lugar.
   */
  private revealInPreview(key: DemoKey, on: boolean): void {
    const scroller = this.scroller().nativeElement;
    if (typeof scroller.scrollTo !== 'function') return;
    const reduced =
      this.doc.defaultView?.matchMedia?.('(prefers-reduced-motion: reduce)').matches === true;
    const behavior: ScrollBehavior = reduced ? 'auto' : 'smooth';

    if (!on) {
      if (key === 'lost') scroller.scrollTo({ top: 0, behavior });
      return;
    }
    const target = scroller.querySelector<HTMLElement>(`[data-testid="${PREVIEW_TARGET[key]}"]`);
    if (!target) return;
    const offset =
      target.getBoundingClientRect().top -
      scroller.getBoundingClientRect().top +
      scroller.scrollTop;
    const centered = offset - (scroller.clientHeight - target.offsetHeight) / 2;
    const max = scroller.scrollHeight - scroller.clientHeight;
    scroller.scrollTo({ top: Math.max(0, Math.min(centered, max)), behavior });
  }
}
