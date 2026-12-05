import { DOCUMENT } from '@angular/common';
import { DestroyRef, Injectable, computed, inject, signal } from '@angular/core';

/**
 * Movimento da landing (data-model MotionState; research R9 e R10). Fornecido pela página (`providers` do
 * `Landing`), não é global. Nada é gravado no aparelho.
 *
 * Sem JS nada fica escondido: `revealOn` só vira `true` depois de `init()`, que roda após a hidratação, e só
 * com movimento permitido. Com "reduzir movimento" (acompanhado ao vivo) nada se liga.
 */
@Injectable()
export class LandingMotion {
  private readonly doc = inject(DOCUMENT);
  private readonly destroyRef = inject(DestroyRef);

  /** `prefers-reduced-motion: reduce`, acompanhado ao vivo. */
  readonly reduced = signal(false);
  /** Botão "Pausar animações" (faixa rolante e elementos flutuantes). */
  readonly paused = signal(false);
  /** Botão do vídeo da primeira tela (só o vídeo). */
  readonly videoPaused = signal(false);
  /** `navigator.connection.saveData`: só decide se o vídeo baixa. */
  readonly saveData = signal(false);
  /** O sentinela do topo saiu de vista: o cabeçalho ganha fundo e sombra. */
  readonly scrolled = signal(false);

  private readonly started = signal(false);
  private readonly revealSupported = signal(false);

  /** Valor de `data-motion` na raiz da landing. */
  readonly mode = computed<'reduced' | 'paused' | 'on'>(() =>
    this.reduced() ? 'reduced' : this.paused() ? 'paused' : 'on',
  );
  /** Liga a revelação ao rolar (`data-reveal="on"`): só depois do `init`, com movimento permitido. */
  readonly revealOn = computed(() => this.started() && this.revealSupported() && !this.reduced());
  /** O vídeo pode baixar e tocar: depois do `init`, sem "reduzir movimento" nem economia de dados. */
  readonly videoAllowed = computed(() => this.started() && !this.reduced() && !this.saveData());

  togglePaused(): void {
    this.paused.update((v) => !v);
  }

  toggleVideo(): void {
    this.videoPaused.update((v) => !v);
  }

  /** Só no navegador, depois da hidratação. `root` é a raiz da landing; `sentinel`, o marcador do topo. */
  init(root: HTMLElement, sentinel: HTMLElement): void {
    if (this.started()) return;
    const win = this.doc.defaultView;
    if (!win) return;

    const mq =
      typeof win.matchMedia === 'function'
        ? win.matchMedia('(prefers-reduced-motion: reduce)')
        : null;
    if (mq) {
      this.reduced.set(mq.matches);
      const onChange = (e: MediaQueryListEvent) => this.reduced.set(e.matches);
      mq.addEventListener('change', onChange);
      this.destroyRef.onDestroy(() => mq.removeEventListener('change', onChange));
    }

    const connection = (win.navigator as Navigator & { connection?: { saveData?: boolean } })
      .connection;
    this.saveData.set(connection?.saveData === true);

    if (typeof win.IntersectionObserver === 'function') {
      const sentinelObserver = new win.IntersectionObserver((entries) => {
        const last = entries[entries.length - 1];
        if (last) this.scrolled.set(!last.isIntersecting);
      });
      sentinelObserver.observe(sentinel);

      // O que já está na tela vale como visto na hora; o resto aparece uma vez ao entrar.
      const items = Array.from(root.querySelectorAll<HTMLElement>('[data-reveal-item]'));
      const height = win.innerHeight;
      const pending = items.filter((el) => {
        if (el.getBoundingClientRect().top < height) {
          el.setAttribute('data-seen', '');
          return false;
        }
        return true;
      });
      const revealObserver = new win.IntersectionObserver((entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          entry.target.setAttribute('data-seen', '');
          revealObserver.unobserve(entry.target);
        }
      });
      pending.forEach((el) => revealObserver.observe(el));
      this.revealSupported.set(true);

      this.destroyRef.onDestroy(() => {
        sentinelObserver.disconnect();
        revealObserver.disconnect();
      });
    }

    this.started.set(true);
  }
}
