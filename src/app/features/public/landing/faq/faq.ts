import { ChangeDetectionStrategy, Component } from '@angular/core';
import { NgIcon } from '@ng-icons/core';

interface Question {
  readonly question: string;
  readonly answer: string;
}

/**
 * Perguntas frequentes (spec US4; research R11). `<details>`/`<summary>` nativos: abrem sem JavaScript, pelo
 * teclado (Enter e Espaço), expõem aberto/fechado ao leitor de tela e mantêm a resposta na página para a busca.
 * Vários podem ficar abertos; só a primeira abre já aberta. Os valores seguem "em definição" (prévia de planos, constituição v2.2.0).
 */
@Component({
  selector: 'app-landing-faq',
  imports: [NgIcon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'block' },
  template: `
    <section
      id="perguntas"
      class="scroll-mt-20 bg-card px-4 pt-16 pb-28 md:px-6 md:pt-24 md:pb-32 xl:pb-36"
      data-testid="landing-faq"
    >
      <div
        class="mx-auto max-w-[1200px] xl:grid xl:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] xl:gap-24"
      >
        <h2
          class="font-display text-[1.75rem] leading-[1.04] font-bold tracking-[-0.02em] text-balance text-foreground md:text-4xl xl:pt-3"
          data-reveal-item
          i18n
        >
          Perguntas
        </h2>

        <div class="mt-6 max-w-[48rem] border-t border-border md:mt-10 xl:mt-0">
          @for (item of questions; track item.question; let i = $index) {
            <details
              class="group border-b border-border"
              data-reveal-item
              data-testid="landing-faq-item"
              [attr.open]="i === 0 ? '' : null"
              [style.--reveal-i]="i"
            >
              <summary
                class="flex min-h-14 cursor-pointer list-none items-center justify-between gap-4 -mx-3 rounded-lg px-3 py-4 font-display text-lg leading-[1.25] font-semibold text-foreground marker:hidden md:text-xl [&::-webkit-details-marker]:hidden"
              >
                <span>{{ item.question }}</span>
                <span
                  class="grid size-6 shrink-0 place-items-center text-foreground"
                  aria-hidden="true"
                >
                  <span class="group-open:hidden"><ng-icon name="plus" size="24" /></span>
                  <span class="hidden group-open:block"><ng-icon name="minus" size="24" /></span>
                </span>
              </summary>
              <p class="max-w-[60ch] pr-12 pb-6 text-base leading-[1.5] text-text">
                {{ item.answer }}
              </p>
            </details>
          }
        </div>
      </div>
    </section>
  `,
})
export class Faq {
  protected readonly questions: readonly Question[] = [
    {
      question: $localize`Quem escaneia vê meu endereço?`,
      answer: $localize`Não. Só aparece o que você liberar, e o endereço nem é cadastrado.`,
    },
    {
      question: $localize`Quem encontra precisa baixar algum app?`,
      answer: $localize`Não. A câmera do celular abre a página.`,
    },
    {
      question: $localize`A tag tem GPS?`,
      answer: $localize`Não. Ela não tem bateria nem rastreia em tempo real. Quando alguém abre a página do seu pet, você recebe a região aproximada da leitura e, se a pessoa permitir, o ponto exato.`,
    },
    {
      question: $localize`E se o QR arranhar?`,
      answer: $localize`Embaixo do QR há um código de 9 caracteres. É só digitar em tagfaro.com.br, no campo "Achou um pet?".`,
    },
    {
      question: $localize`E se eu perder a tag?`,
      answer: $localize`Você pede uma segunda via com código novo, e a antiga deixa de funcionar na hora.`,
    },
    {
      question: $localize`Posso passar a tag para outro pet ou outra pessoa?`,
      answer: $localize`Sim. Você libera a tag no app e recebe um PIN novo. Com ele, a tag é ativada de novo, para outro pet seu ou de outro tutor.`,
    },
    {
      question: $localize`O que acontece se eu cancelar o plano?`,
      answer: $localize`A tag e a página de resgate continuam funcionando. Você perde só os recursos do plano.`,
    },
    {
      question: $localize`Quanto custa?`,
      answer: $localize`Os valores estão em definição.`,
    },
  ];
}
