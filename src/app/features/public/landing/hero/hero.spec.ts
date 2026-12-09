import { TestBed } from '@angular/core/testing';
import { provideIcons } from '@ng-icons/core';

import { faroIcons } from '@/shared/icons/faro-icons';

import { LandingMotion } from '../landing-motion';
import { Hero } from './hero';

class FakeMediaQuery {
  constructor(public matches: boolean) {}
  addEventListener(): void {
    /* sem ouvintes */
  }
  removeEventListener(): void {
    /* sem ouvintes */
  }
}
class FakeObserver {
  observe(): void {
    /* sem alvo */
  }
  unobserve(): void {
    /* sem alvo */
  }
  disconnect(): void {
    /* sem alvo */
  }
}

describe('Hero', () => {
  const win = window as unknown as Record<string, unknown>;
  const media = HTMLMediaElement.prototype as unknown as Record<string, unknown>;
  const original = { play: media['play'], pause: media['pause'], load: media['load'] };
  let reducedMotion = false;
  let wide = false;
  let saveData = false;

  beforeEach(() => {
    reducedMotion = false;
    wide = false;
    saveData = false;
    win['matchMedia'] = (q: string) =>
      new FakeMediaQuery(q.includes('reduce') ? reducedMotion : wide);
    win['IntersectionObserver'] = FakeObserver;
    Object.defineProperty(window.navigator, 'connection', {
      configurable: true,
      get: () => ({ saveData }),
    });
    media['play'] = () => Promise.resolve();
    media['pause'] = () => undefined;
    media['load'] = () => undefined;
  });

  afterEach(() => {
    delete win['matchMedia'];
    delete win['IntersectionObserver'];
    delete (window.navigator as unknown as Record<string, unknown>)['connection'];
    Object.assign(media, original);
  });

  async function render() {
    TestBed.configureTestingModule({ providers: [LandingMotion, provideIcons(faroIcons)] });
    const fixture = TestBed.createComponent(Hero);
    fixture.detectChanges();
    const motion = TestBed.inject(LandingMotion);
    motion.init(document.createElement('div'), document.createElement('div'));
    (fixture.nativeElement as HTMLElement)
      .querySelector('[data-testid="landing-hero-poster"]')
      ?.dispatchEvent(new Event('load'));
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();
    const el = fixture.nativeElement as HTMLElement;
    return { fixture, el, motion, video: el.querySelector('video') as HTMLVideoElement };
  }
  const q = (el: HTMLElement, id: string) => el.querySelector<HTMLElement>(`[data-testid="${id}"]`);

  it('traz o título, o subtítulo, as ações e o atalho do código', async () => {
    const { el } = await render();
    expect(q(el, 'landing-hero-title')?.tagName).toBe('H1');
    expect(q(el, 'landing-hero-title')?.textContent).toContain(
      'Se ele se perder, a coleira fala por ele.',
    );
    expect(el.textContent).toContain('sem precisar de app');
    expect(q(el, 'landing-hero-cta')?.getAttribute('data-cta')).toBe('quero-a-tag');
    expect(q(el, 'landing-hero-cta')?.getAttribute('href')).toBe('/auth/criar-conta');
    expect(q(el, 'landing-hero-how')?.getAttribute('href')).toBe('#como-funciona');
    expect(q(el, 'landing-hero-code-link')?.getAttribute('href')).toBe('#achou-um-pet');
  });

  it('a imagem tem prioridade, tamanho e texto alternativo; o vídeo sai sem src nem autoplay', async () => {
    const { el } = await render();
    const poster = q(el, 'landing-hero-poster') as HTMLImageElement;
    expect(poster.getAttribute('fetchpriority')).toBe('high');
    expect(poster.getAttribute('width')).toBe('1280');
    expect(poster.getAttribute('height')).toBe('720');
    expect(poster.getAttribute('alt')).toContain('Cachorro caramelo');
    expect(el.querySelectorAll('picture source').length).toBe(2);
    const video = q(el, 'landing-hero-video') as HTMLVideoElement;
    expect(video.hasAttribute('autoplay')).toBe(false);
    expect(video.hasAttribute('src')).toBe(false);
  });

  it('os rabiscos são decorativos', async () => {
    const { el } = await render();
    expect(el.querySelector('svg.landing-doodle')?.getAttribute('aria-hidden')).toBe('true');
  });

  it('liga o vídeo depois da hidratação: WebM antes do MP4, 720 no celular', async () => {
    const { video } = await render();
    const sources = Array.from(video.querySelectorAll('source'));
    expect(sources.map((s) => s.getAttribute('src'))).toEqual([
      '/landing/hero-loop-720.webm',
      '/landing/hero-loop-720.mp4',
    ]);
  });

  it('usa o arquivo de 1080 numa viewport de tablet ou maior', async () => {
    wide = true;
    const { video } = await render();
    expect(video.querySelector('source')?.getAttribute('src')).toBe('/landing/hero-loop-1080.webm');
  });

  it('não liga com "reduzir movimento"', async () => {
    reducedMotion = true;
    const { video, el } = await render();
    expect(video.querySelectorAll('source').length).toBe(0);
    expect(q(el, 'landing-hero-video-toggle')).toBeNull();
  });

  it('não liga com economia de dados', async () => {
    saveData = true;
    const { video } = await render();
    expect(video.querySelectorAll('source').length).toBe(0);
  });

  it('o botão só existe depois de "playing" e alterna rótulo e aria-pressed', async () => {
    const { fixture, el, video, motion } = await render();
    expect(q(el, 'landing-hero-video-toggle')).toBeNull();
    expect(video.classList.contains('opacity-0')).toBe(true);

    video.dispatchEvent(new Event('playing'));
    fixture.detectChanges();
    expect(video.classList.contains('opacity-0')).toBe(false);
    const button = q(el, 'landing-hero-video-toggle') as HTMLButtonElement;
    expect(button.getAttribute('aria-pressed')).toBe('false');
    expect(button.getAttribute('aria-label')).toBe('Pausar vídeo');
    expect(button.textContent?.trim()).toBe('');

    button.click();
    fixture.detectChanges();
    expect(motion.videoPaused()).toBe(true);
    expect(button.getAttribute('aria-pressed')).toBe('true');
    expect(button.getAttribute('aria-label')).toBe('Retomar vídeo');

    button.click();
    fixture.detectChanges();
    expect(button.getAttribute('aria-pressed')).toBe('false');
    expect(button.getAttribute('aria-label')).toBe('Pausar vídeo');
  });

  it('o vídeo não tem loop e dá 3 voltas: o play() recomeça duas vezes e para no fim', async () => {
    let plays = 0;
    media['play'] = () => {
      plays++;
      return Promise.resolve();
    };
    const { fixture, el, video, motion } = await render();
    video.dispatchEvent(new Event('playing'));
    fixture.detectChanges();
    expect(video.loop).toBe(false);
    expect(plays).toBe(1);

    video.dispatchEvent(new Event('ended'));
    video.dispatchEvent(new Event('ended'));
    expect(plays).toBe(3);
    expect(motion.videoPaused()).toBe(false);

    video.dispatchEvent(new Event('ended'));
    fixture.detectChanges();
    await fixture.whenStable();
    expect(plays).toBe(3);
    expect(motion.videoPaused()).toBe(true);
    const button = q(el, 'landing-hero-video-toggle') as HTMLButtonElement;
    expect(button.getAttribute('aria-label')).toBe('Retomar vídeo');
    // O vídeo continua à vista, parado no último quadro.
    expect(video.classList.contains('opacity-0')).toBe(false);
  });

  it('depois de parado no fim, o controle recomeça do início por mais 3 voltas', async () => {
    let plays = 0;
    media['play'] = () => {
      plays++;
      return Promise.resolve();
    };
    const { fixture, el, video, motion } = await render();
    video.dispatchEvent(new Event('playing'));
    fixture.detectChanges();
    for (let i = 0; i < 3; i++) video.dispatchEvent(new Event('ended'));
    fixture.detectChanges();
    await fixture.whenStable();
    const before = plays;

    (q(el, 'landing-hero-video-toggle') as HTMLButtonElement).click();
    fixture.detectChanges();
    await fixture.whenStable();
    expect(motion.videoPaused()).toBe(false);
    expect(plays).toBe(before + 1);
    video.dispatchEvent(new Event('ended'));
    video.dispatchEvent(new Event('ended'));
    expect(plays).toBe(before + 3);
    expect(motion.videoPaused()).toBe(false);
    video.dispatchEvent(new Event('ended'));
    expect(motion.videoPaused()).toBe(true);
  });

  it('o controle é um ícone de 44px, sem texto visível', async () => {
    const { fixture, el, video } = await render();
    video.dispatchEvent(new Event('playing'));
    fixture.detectChanges();
    const button = q(el, 'landing-hero-video-toggle') as HTMLButtonElement;
    expect(button.classList.contains('size-11')).toBe(true);
    expect(button.textContent?.trim()).toBe('');
  });

  it('o título usa clamp() e os botões principais ocupam a largura no celular', async () => {
    const { el } = await render();
    expect(q(el, 'landing-hero-title')?.className).toContain('clamp(2.5rem');
    expect(q(el, 'landing-hero-cta')?.className).toContain('max-md:w-full');
  });

  it('se a preferência mudar com a página aberta, o vídeo para e some', async () => {
    const { fixture, el, video, motion } = await render();
    video.dispatchEvent(new Event('playing'));
    fixture.detectChanges();
    expect(q(el, 'landing-hero-video-toggle')).not.toBeNull();

    motion.reduced.set(true);
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();
    expect(video.querySelectorAll('source').length).toBe(0);
    expect(video.classList.contains('opacity-0')).toBe(true);
    expect(q(el, 'landing-hero-video-toggle')).toBeNull();
  });

  it('se o play() for recusado, a imagem fica e nada aparece', async () => {
    media['play'] = () => Promise.reject(new Error('recusado'));
    const { fixture, el, video } = await render();
    await fixture.whenStable();
    fixture.detectChanges();
    expect(video.classList.contains('opacity-0')).toBe(true);
    expect(q(el, 'landing-hero-video-toggle')).toBeNull();
  });
});
