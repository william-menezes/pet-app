import { TestBed } from '@angular/core/testing';

import { LANDING_CTA, LandingCta } from './landing-cta';

describe('LandingCta', () => {
  function render() {
    const fixture = TestBed.createComponent(LandingCta);
    fixture.componentRef.setInput('testId', 'landing-hero-cta');
    fixture.detectChanges();
    return fixture.nativeElement as HTMLElement;
  }
  const cta = (el: HTMLElement) =>
    el.querySelector<HTMLElement>('[data-testid="landing-hero-cta"]');

  it('é um link comum para criar conta: <a href>, sem alvo novo e sem rota do roteador', () => {
    expect(LANDING_CTA.href).toBe('/auth/criar-conta');
    const el = render();
    const link = cta(el) as HTMLAnchorElement;
    expect(link.tagName).toBe('A');
    expect(link.getAttribute('href')).toBe('/auth/criar-conta');
    expect(link.getAttribute('data-cta')).toBe('quero-a-tag');
    expect(link.hasAttribute('target')).toBe(false);
    expect(link.hasAttribute('rel')).toBe(false);
    expect(link.hasAttribute('routerlink')).toBe(false);
    expect(link.textContent).toContain('Quero a tag');
    expect(el.querySelector('button')).toBeNull();
  });

  it('o disco de seta é decorativo', () => {
    const disc = cta(render())?.querySelector('span[aria-hidden="true"]');
    expect(disc).not.toBeNull();
    expect(disc?.querySelector('svg')).not.toBeNull();
  });

  it('aceita data-cta próprio, contorno e largura total', () => {
    const fixture = TestBed.createComponent(LandingCta);
    fixture.componentRef.setInput('testId', 'landing-plan-cta-essencial');
    fixture.componentRef.setInput('cta', 'comecar-essencial');
    fixture.componentRef.setInput('variant', 'outline');
    fixture.componentRef.setInput('fullWidth', true);
    fixture.detectChanges();
    const el = fixture.nativeElement as HTMLElement;
    const button = el.querySelector('a') as HTMLAnchorElement;
    expect(button.getAttribute('data-cta')).toBe('comecar-essencial');
    expect(button.className).toContain('border-foreground');
    expect(button.className).not.toContain('bg-primary');
    expect(button.className).toContain('w-full');
    expect(el.className).toContain('w-full');
  });
});
