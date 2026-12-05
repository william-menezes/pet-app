import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';

import { LandingMotion } from '../landing-motion';
import { SiteHeader } from './site-header';

describe('SiteHeader', () => {
  function render() {
    TestBed.configureTestingModule({ providers: [LandingMotion, provideRouter([])] });
    const fixture = TestBed.createComponent(SiteHeader);
    fixture.detectChanges();
    return {
      fixture,
      el: fixture.nativeElement as HTMLElement,
      motion: TestBed.inject(LandingMotion),
    };
  }
  const q = (el: HTMLElement, id: string) => el.querySelector<HTMLElement>(`[data-testid="${id}"]`);

  it('tem os três links para as âncoras', () => {
    const { el } = render();
    expect(q(el, 'landing-nav-how')?.getAttribute('href')).toBe('#demonstracao');
    expect(q(el, 'landing-nav-why')?.getAttribute('href')).toBe('#por-que');
    expect(q(el, 'landing-nav-faq')?.getAttribute('href')).toBe('#perguntas');
    expect(q(el, 'landing-nav-how')?.textContent).toContain('Como funciona');
  });

  it('"Entrar" leva a /auth/login e "Quero a tag" é o botão da landing', () => {
    const { el } = render();
    expect(q(el, 'landing-header-login')?.getAttribute('href')).toBe('/auth/login');
    expect(q(el, 'landing-header-cta')?.getAttribute('data-cta')).toBe('quero-a-tag');
  });

  it('ganha fundo e sombra só depois que o sentinela sai de vista', () => {
    const { fixture, el, motion } = render();
    const header = q(el, 'landing-header') as HTMLElement;
    expect(header.classList.contains('shadow-pop')).toBe(false);
    motion.scrolled.set(true);
    fixture.detectChanges();
    expect(header.classList.contains('shadow-pop')).toBe(true);
    expect(header.classList.contains('bg-card')).toBe(true);
  });

  it('não tem menu sobreposto', () => {
    const { el } = render();
    expect(el.querySelector('[role="dialog"], [aria-haspopup]')).toBeNull();
  });
});
