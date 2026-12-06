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
      class="scroll-mt-20 px-4 pt-14 pb-28 md:px-6 md:pt-20 md:pb-32 xl:pb-36"
      data-testid="landing-code"
    >
      <div class="mx-auto max-w-[1200px]">
        <div class="max-w-[40rem]" data-reveal-item>
          <h2
            class="font-display text-[1.75rem] leading-[1.04] font-bold tracking-[-0.02em] text-balance text-foreground md:text-4xl"
            i18n
          >
            Achou um pet com a tag do Faro?
          </h2>
          <p class="mt-3 text-base leading-[1.45] text-muted-foreground md:text-lg" i18n>
            Digite o código de 9 caracteres impresso embaixo do QR.
          </p>

          <form
            [attr.method]="'get'"
            action="/"
            class="mt-6 md:mt-8"
            novalidate
            (submit)="onSubmit($event)"
          >
            <label for="landing-code-input" class="block text-sm font-medium text-foreground" i18n>
              Código da tag
            </label>
            <div class="mt-2 flex flex-col gap-3 md:flex-row md:items-start">
              <div class="md:flex-1">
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
                  class="uppercase placeholder:normal-case"
                  [attr.aria-invalid]="error() ? 'true' : null"
                  [attr.aria-describedby]="'landing-code-help landing-code-error'"
                  data-testid="landing-code-input"
                  (input)="onInput()"
                />
              </div>
              <button
                z-button
                zSize="lg"
                type="submit"
                class="md:shrink-0"
                data-testid="landing-code-submit"
                i18n
              >
                Abrir a página do pet
              </button>
            </div>
            <p
              id="landing-code-error"
              role="status"
              aria-live="polite"
              class="mt-3 min-h-0 text-[15px] font-medium text-danger-foreground"
              data-testid="landing-code-error"
            >
              {{ message() }}
            </p>
            <p id="landing-code-help" class="mt-3 text-sm text-muted-foreground" i18n>
              Também serve para ativar a sua tag.
            </p>
          </form>
        </div>
      </div>
    </section>
  `,
})
export class CodeEntry {
  private readonly navigator = inject(CodeEntryNavigator);
  private readonly field = viewChild.required('field', {
    read: ElementRef<HTMLInputElement>,
  });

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
      this.submit(param);
    });
  }

  protected onInput(): void {
    if (this.error()) this.error.set(null);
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
