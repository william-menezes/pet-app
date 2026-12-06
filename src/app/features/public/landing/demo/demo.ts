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
 * moldura de celular (`data-preview-frame`, que desliga as variantes `pub-md`/`pub-xl`) e de um `<div inert>`:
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
      class="relative -mt-8 scroll-mt-20 rounded-t-[32px] bg-card px-4 pt-14 pb-28 md:-mt-12 md:rounded-t-[48px] md:px-6 md:pt-20 md:pb-32 xl:pb-36"
      data-testid="landing-demo"
    >
      <div
        class="mx-auto grid max-w-[1200px] grid-cols-[minmax(0,1fr)] gap-x-12 gap-y-6 md:grid-cols-[minmax(0,1fr)_auto] md:grid-rows-[auto_auto_1fr] md:gap-y-8 xl:gap-x-24"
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

        <div class="max-w-[34rem] md:col-start-1 md:row-start-2" data-reveal-item>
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

          <div
            class="mt-2 flex flex-col md:mt-4 [&_label]:min-h-11 [&_label]:flex-1 [&_label]:cursor-pointer [&_label]:py-3 [&_label]:text-base [&_label]:leading-tight [&_label]:font-semibold [&>z-switch>span]:w-full [&>z-switch>span]:flex-row-reverse [&>z-switch>span]:justify-between [&>z-switch>span]:space-x-reverse [&>z-switch>span]:gap-3"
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
        </div>

        <div
          class="flex flex-col items-center md:col-start-2 md:row-span-3 md:row-start-1 md:self-start"
          data-reveal-item
        >
          <span
            class="mb-3 inline-flex min-h-7 items-center rounded-full bg-background px-3 text-[13px] font-semibold text-text"
            i18n
          >
            Exemplo
          </span>

          <!-- Moldura: corpo noturno, sem entalhe e sem botões laterais. Decorativa. -->
          <div
            data-preview-frame
            class="w-full max-w-[420px] rounded-[44px] bg-navy-900 p-2.5 shadow-[0_12px_34px_rgba(19,32,30,.14),0_3px_10px_rgba(19,32,30,.06)] md:w-[414px] md:max-w-none md:p-3"
            data-testid="landing-demo-frame"
          >
            <div class="overflow-hidden rounded-[34px] bg-background md:rounded-[32px]">
              <div
                #scroller
                class="h-[380px] overflow-y-auto [contain:layout_paint] [scrollbar-width:none] md:h-[640px] xl:h-[700px] [&::-webkit-scrollbar]:hidden"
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
          <p class="sr-only" data-testid="landing-demo-summary">{{ summary() }}</p>
        </div>

        <div
          class="md:col-start-1 md:row-start-3 md:self-start [&_[data-cta]]:h-auto [&_[data-cta]]:min-h-14 [&_[data-cta]]:max-w-full [&_[data-cta]]:min-w-0 [&_[data-cta]]:py-2 [&_[data-cta]]:text-left [&_[data-cta]]:whitespace-normal [&_[data-cta]]:break-words"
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
