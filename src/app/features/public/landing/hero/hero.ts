import { DOCUMENT } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  afterNextRender,
  effect,
  inject,
  signal,
  untracked,
  viewChild,
} from '@angular/core';
import { NgIcon } from '@ng-icons/core';

import { LandingCta } from '../landing-cta';
import { LandingMotion } from '../landing-motion';

/** Voltas do vídeo antes de parar no último quadro. */
export const LOOPS = 3;

const posterSet = (ext: string) =>
  [720, 1080, 1280].map((w) => `/landing/hero-poster-${w}.${ext} ${w}w`).join(', ');

/**
 * Primeira tela (DESIGN.md "Landing"; research R6): painel noturno emoldurado. Texto à esquerda no desktop e
 * acima da mídia no celular e no tablet; nenhum texto fica atrás do vídeo (FR-019).
 *
 * Mídia: o quadro 0 do vídeo é a imagem da primeira tela (`fetchpriority="high"`). O `<video>` sai do HTML sem
 * `src` e sem `autoplay`: as fontes entram depois da hidratação, depois que a imagem chegou, e só sem "reduzir
 * movimento" nem economia de dados. O vídeo aparece por cima da imagem no evento `playing`. Se falhar, a imagem
 * fica e nada aparece.
 *
 * Voltas: `loop` fica desligado e o `ended` religa o `play()` do início até `LOOPS` voltas (Revisão 2; WCAG 2.2.2).
 * Escolhido no lugar de `loop` + `timeupdate` porque o `ended` é exato (nenhum quadro de uma 4a volta chega a
 * aparecer) e o vídeo já para sozinho no último quadro, que é o quadro 0 (o fim é fundido no início na geração da
 * mídia). Depois da última volta o controle vira "Retomar vídeo" e, ao tocar, recomeça do início por mais `LOOPS`
 * voltas.
 */
@Component({
  selector: 'app-landing-hero',
  imports: [LandingCta, NgIcon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'block' },
  template: `
    <section class="mx-auto max-w-[1440px] px-4 md:px-6" data-testid="landing-hero">
      <div
        class="relative overflow-hidden rounded-[28px] bg-navy-900 text-white md:rounded-[32px] xl:grid xl:min-h-[680px] xl:grid-cols-[minmax(0,5fr)_minmax(0,6fr)]"
      >
        <div
          class="relative z-10 flex flex-col px-5 pt-8 pb-6 md:px-12 md:pt-14 md:pb-8 xl:justify-center xl:py-16 xl:pr-0 xl:pl-16"
        >
          <h1
            class="max-w-[16ch] font-display text-[clamp(2.5rem,2.15rem+1.8vw,2.875rem)] leading-none font-bold tracking-[-0.03em] text-balance text-white md:max-w-[12ch] md:text-[3.5rem] xl:max-w-[13ch] xl:text-[4.5rem]"
            data-testid="landing-hero-title"
            i18n
          >
            Se ele se perder, a coleira fala por ele.
          </h1>
          <p
            class="mt-4 max-w-[34rem] text-base text-pretty leading-[1.45] text-navy-100 md:mt-5 md:text-lg"
            i18n
          >
            Uma tag com QR Code. Quem encontrar seu pet escaneia com a câmera do celular e fala com
            você na hora, sem precisar de app.
          </p>

          <div
            class="mt-6 flex flex-col items-stretch gap-1 md:mt-8 md:flex-row md:items-center md:gap-6"
          >
            <app-landing-cta [testId]="'landing-hero-cta'" [fullOnMobile]="true" />
            <a
              href="#como-funciona"
              class="inline-flex min-h-11 items-center font-sans text-base font-medium text-white underline underline-offset-[5px]"
              data-testid="landing-hero-how"
              i18n
            >
              Ver como funciona
            </a>
          </div>

          <a
            href="#achou-um-pet"
            class="mt-3 inline-flex min-h-11 items-center gap-1.5 self-start border-t border-navy-700 pt-3 text-[15px] font-medium text-navy-100 hover:text-white md:mt-5 md:pt-4"
            data-testid="landing-hero-code-link"
          >
            <span i18n>Achou um pet? Digite o código</span>
            <ng-icon name="chev" size="18" aria-hidden="true" />
          </a>
        </div>

        <div
          class="relative aspect-[4/3] [mask-image:linear-gradient(to_bottom,transparent,#000_24%)] md:aspect-[16/10] xl:aspect-auto xl:[mask-image:linear-gradient(to_right,transparent,#000_20%)]"
        >
          <picture>
            <source type="image/avif" [attr.srcset]="srcset.avif" [attr.sizes]="sizes" />
            <source type="image/webp" [attr.srcset]="srcset.webp" [attr.sizes]="sizes" />
            <img
              #poster
              src="/landing/hero-poster-1080.jpg"
              [attr.srcset]="srcset.jpg"
              [attr.sizes]="sizes"
              width="1280"
              height="720"
              fetchpriority="high"
              loading="eager"
              decoding="async"
              alt="Cachorro caramelo com a tag do Faro pendurada na coleira."
              i18n-alt
              class="absolute inset-0 size-full object-cover"
              data-testid="landing-hero-poster"
            />
          </picture>

          <video
            #video
            muted
            playsinline
            [attr.preload]="'none'"
            tabindex="-1"
            aria-hidden="true"
            class="absolute inset-0 size-full object-cover transition-opacity duration-300"
            [class.opacity-0]="!hasVideo()"
            data-testid="landing-hero-video"
            (playing)="onPlaying()"
            (ended)="onEnded()"
          ></video>

          <svg
            viewBox="0 0 200 200"
            fill="none"
            stroke="currentColor"
            aria-hidden="true"
            class="landing-doodle [stroke-linecap:round] [stroke-linejoin:round] pointer-events-none absolute top-0 left-1/2 aspect-square h-full -translate-x-1/2 text-primary [&_path]:[stroke-width:3] md:[&_path]:[stroke-width:2] xl:[&_path]:[stroke-width:1.2]"
          >
            <path pathLength="1" style="--i: 0" d="M33 64c-9 11-9 25 0 36" />
            <path pathLength="1" style="--i: 1" d="M20 56c-15 18-15 36 0 54" />
            <path pathLength="1" style="--i: 2" d="M167 64c9 11 9 25 0 36" />
            <path pathLength="1" style="--i: 3" d="M180 56c15 18 15 36 0 54" />
            <path pathLength="1" style="--i: 4" d="M150 22c5-12 11-12 16 0s11 12 16 0" />
          </svg>

          @if (hasVideo()) {
            <button
              type="button"
              class="absolute right-3 bottom-11 z-10 grid size-11 place-items-center rounded-full bg-navy-900/80 text-white hover:bg-navy-700 md:right-5 md:bottom-17"
              [attr.aria-pressed]="motion.videoPaused()"
              [attr.aria-label]="motion.videoPaused() ? labelResume : labelPause"
              data-testid="landing-hero-video-toggle"
              (click)="motion.toggleVideo()"
            >
              <ng-icon
                [name]="motion.videoPaused() ? 'play' : 'pause'"
                size="20"
                aria-hidden="true"
              />
            </button>
          }
        </div>
      </div>
    </section>
  `,
})
export class Hero {
  protected readonly motion = inject(LandingMotion);
  private readonly doc = inject(DOCUMENT);

  private readonly video = viewChild<ElementRef<HTMLVideoElement>>('video');
  private readonly poster = viewChild<ElementRef<HTMLImageElement>>('poster');

  /** A imagem da primeira tela chegou (ou falhou): só então o vídeo começa a baixar. */
  private readonly posterReady = signal(false);
  /** O vídeo já tocou: ele aparece sobre a imagem e o botão de pausa existe. */
  protected readonly hasVideo = signal(false);

  protected readonly labelPause = $localize`Pausar vídeo`;
  protected readonly labelResume = $localize`Retomar vídeo`;

  /** Larguras reais do quadro: 720, 1080 e 1280. O `sizes` sai da área que a imagem ocupa em cada largura. */
  protected readonly sizes = '(min-width: 1280px) 1210px, (min-width: 768px) 800px, 480px';
  protected readonly srcset = {
    avif: posterSet('avif'),
    webp: posterSet('webp'),
    jpg: posterSet('jpg'),
  };

  private sourcesSet = false;
  private loops = 0;
  private finished = false;

  constructor() {
    afterNextRender(() => {
      const img = this.poster()?.nativeElement;
      if (!img || img.complete) {
        this.posterReady.set(true);
        return;
      }
      const done = () => this.posterReady.set(true);
      img.addEventListener('load', done, { once: true });
      img.addEventListener('error', done, { once: true });
    });

    effect(() => {
      const allowed = this.motion.videoAllowed() && this.posterReady();
      untracked(() => (allowed ? this.start() : this.stop()));
    });

    effect(() => {
      const paused = this.motion.videoPaused();
      untracked(() => this.applyPause(paused));
    });
  }

  protected onPlaying(): void {
    this.hasVideo.set(true);
  }

  protected onEnded(): void {
    const video = this.video()?.nativeElement;
    if (!video || !this.sourcesSet) return;
    this.loops++;
    if (this.loops < LOOPS) {
      video.currentTime = 0;
      this.play(video);
      return;
    }
    // Parado no último quadro; o controle passa a oferecer "Retomar vídeo".
    this.finished = true;
    this.motion.videoPaused.set(true);
  }

  private start(): void {
    const video = this.video()?.nativeElement;
    if (!video || this.sourcesSet) return;
    const wide = this.doc.defaultView?.matchMedia?.('(min-width: 768px)').matches === true;
    const size = wide ? 1080 : 720;
    const sources: [string, string][] = [
      ['video/webm; codecs="vp9"', 'webm'],
      ['video/mp4', 'mp4'],
    ];
    for (const [type, ext] of sources) {
      const source = this.doc.createElement('source');
      source.type = type;
      source.src = `/landing/hero-loop-${size}.${ext}`;
      video.appendChild(source);
    }
    this.sourcesSet = true;
    // Falha em qualquer fonte que seja a última tentada: a imagem fica e nada aparece.
    video.lastElementChild?.addEventListener('error', () => this.stop());
    video.muted = true;
    video.load();
    this.play(video);
  }

  private stop(): void {
    const video = this.video()?.nativeElement;
    this.hasVideo.set(false);
    this.motion.videoPaused.set(false);
    if (!video || !this.sourcesSet) return;
    this.sourcesSet = false;
    this.loops = 0;
    this.finished = false;
    video.pause();
    video.querySelectorAll('source').forEach((s) => s.remove());
    video.removeAttribute('src');
    video.load();
  }

  private applyPause(paused: boolean): void {
    const video = this.video()?.nativeElement;
    if (!video || !this.sourcesSet || !this.hasVideo()) return;
    if (paused) {
      video.pause();
      return;
    }
    if (this.finished) {
      this.finished = false;
      this.loops = 0;
      video.currentTime = 0;
    }
    this.play(video);
  }

  private play(video: HTMLVideoElement): void {
    try {
      void video.play()?.catch(() => this.stop());
    } catch {
      this.stop();
    }
  }
}
