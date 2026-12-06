import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  afterNextRender,
  computed,
  inject,
  signal,
  viewChild,
} from '@angular/core';

import { ZardButtonComponent } from '@/shared/components/button';
import { ZardInputComponent } from '@/shared/components/input';

import { CodeEntryNavigator } from './code-entry.navigator';
import { maskCode } from './code-entry.mask';
import { type CodeEntryResult, looksLikeAddress, parseCodeEntry } from './code-entry.parse';

type CodeEntryError = 'empty' | 'format' | 'check' | 'url';

/**
 * Campo do código da tag (spec US2; research R5). Formulário `GET /` com `name="codigo"`: sem JavaScript (ou
 * antes da hidratação) o envio recarrega `/?codigo=…`; depois da hidratação a landing lê o parâmetro e faz o
 * mesmo que o envio com JS: navegação completa para `/{código}` se válido, mensagem e foco no campo se não.
 * Toda a leitura do código passa por `core/tag-code` (via `parseCodeEntry`).
 */
@Component({
  selector: 'app-code-entry',
  imports: [ZardButtonComponent, ZardInputComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'block' },
  template: `
    <section
      id="achou-um-pet"
      class="relative -mt-8 rounded-t-[32px] bg-background px-4 pt-14 pb-24 md:-mt-12 md:rounded-t-[48px] md:px-6 md:pt-16 md:pb-28"
      data-testid="landing-code"
    >
      <div
        class="mx-auto grid max-w-[1200px] gap-6 md:grid-cols-[minmax(0,1fr)_minmax(0,24rem)] md:items-center md:gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,28rem)] lg:gap-16"
      >
        <div data-reveal-item>
          <h2
            class="max-w-[20ch] font-display text-[1.75rem] leading-[1.04] font-bold tracking-[-0.02em] text-balance text-foreground md:text-4xl"
            i18n
          >
            Achou um pet com a tag do Faro?
          </h2>
          <p class="mt-3 max-w-[34rem] text-base leading-[1.45] text-muted-foreground md:text-lg" i18n>
            Obrigado por parar para ajudar. Digite o código de 9 caracteres impresso embaixo do QR.
          </p>
        </div>

        <form [attr.method]="'get'" action="/" novalidate data-reveal-item (submit)="onSubmit($event)">
          <label for="landing-code-input" class="block text-sm font-medium text-foreground" i18n>
            Código da tag
          </label>
          <input
            #field
            z-input
            id="landing-code-input"
            name="codigo"
            type="text"
            inputmode="text"
            [attr.autocapitalize]="'characters'"
            [attr.autocorrect]="'off'"
            autocomplete="off"
            spellcheck="false"
            maxlength="80"
            placeholder="7K3M-Q9XA-C"
            class="mt-2 text-[1.0625rem] font-medium tracking-[0.06em] uppercase placeholder:font-normal placeholder:tracking-[0.06em] placeholder:normal-case"
            [attr.aria-invalid]="error() ? 'true' : null"
            aria-describedby="landing-code-error"
            data-testid="landing-code-input"
            (input)="onInput($event)"
          />
          <button
            z-button
            zSize="lg"
            type="submit"
            class="mt-3 w-full"
            data-testid="landing-code-submit"
            i18n
          >
            Abrir a página do pet
          </button>
          <p
            id="landing-code-error"
            role="status"
            aria-live="polite"
            class="mt-3 min-h-0 text-[15px] font-medium text-danger-foreground"
            data-testid="landing-code-error"
          >
            {{ message() }}
          </p>
        </form>
      </div>
    </section>
  `,
})
export class CodeEntry {
  private readonly navigator = inject(CodeEntryNavigator);
  private readonly field = viewChild.required('field', {
    read: ElementRef<HTMLInputElement>,
  });

  /** O campo do ZardUI devolve ao DOM o valor do próprio modelo: o texto mascarado também vai para ele. */
  private readonly zInput = viewChild.required('field', { read: ZardInputComponent });
  private lastValue = '';

  protected readonly error = signal<CodeEntryError | null>(null);

  protected readonly message = computed(() => {
    switch (this.error()) {
      case 'empty':
        return $localize`Digite o código que aparece embaixo do QR.`;
      case 'url':
        return $localize`Esse endereço não é de uma tag do Faro. Digite só o código que aparece embaixo do QR.`;
      case 'format':
      case 'check':
        return $localize`Esse código não confere. Veja se digitou os 9 caracteres que aparecem embaixo do QR.`;
      default:
        return '';
    }
  });

  constructor() {
    afterNextRender(() => {
      const param = this.navigator.initialParam();
      if (param === null) return;
      this.field().nativeElement.value = param;
      this.lastValue = param;
      this.submit(param);
    });
  }

  protected onInput(event: Event): void {
    if (this.error()) this.error.set(null);
    const input = this.field().nativeElement;
    const inputType = (event as InputEvent).inputType ?? '';
    const deleting = inputType.startsWith('delete');
    let raw = input.value;
    let caret = input.selectionStart ?? raw.length;
    // Apagar só o hífen da máscara: leva junto o caractere que vem antes dele.
    if (inputType === 'deleteContentBackward' && caret > 0 && raw.length < this.lastValue.length) {
      const removed = this.lastValue.slice(caret, caret + (this.lastValue.length - raw.length));
      if (removed === '-') {
        raw = raw.slice(0, caret - 1) + raw.slice(caret);
        caret -= 1;
      }
    }
    const masked = maskCode(raw, caret, !deleting);
    if (masked.value !== input.value) input.value = masked.value;
    this.zInput().value.set(masked.value);
    input.setSelectionRange(masked.caret, masked.caret);
    this.lastValue = masked.value;
  }

  protected onSubmit(event: Event): void {
    event.preventDefault();
    this.submit(this.field().nativeElement.value);
  }

  private submit(raw: string): void {
    if (looksLikeAddress(raw)) {
      // qr-payload fica fora do pacote público (check:bundle): só baixa quando alguém cola um endereço.
      void import('../../../../core/tag-code/qr-payload').then(
        ({ codeFromQr }) => this.finish(parseCodeEntry(raw, codeFromQr)),
        () => this.finish(parseCodeEntry(raw)),
      );
      return;
    }
    this.finish(parseCodeEntry(raw));
  }

  private finish(result: CodeEntryResult): void {
    if (result.ok) {
      this.error.set(null);
      this.navigator.open(result.code);
      return;
    }
    this.error.set(result.reason);
    this.field().nativeElement.focus();
  }
}
