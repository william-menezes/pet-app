import { TestBed } from '@angular/core/testing';

import { LANDING_CTA, LandingCta } from './landing-cta';

describe('LandingCta', () => {
  afterEach(() => {
    LANDING_CTA.href = null;
  });

  function render() {
    const fixture = TestBed.createComponent(LandingCta);
    fixture.componentRef.setInput('testId', 'landing-hero-cta');
    fixture.detectChanges();
    return fixture.nativeElement as HTMLElement;
  }
  const cta = (el: HTMLElement) =>
    el.querySelector<HTMLElement>('[data-testid="landing-hero-cta"]');

  it('sem destino é um botão sem ação: clicar não navega e não lança erro', () => {
    expect(LANDING_CTA.href).toBeNull();
    const el = render();
    const button = cta(el) as HTMLButtonElement;
    expect(button.tagName).toBe('BUTTON');
    expect(button.type).toBe('button');
    expect(el.querySelector('a')).toBeNull();
    expect(button.getAttribute('data-cta')).toBe('quero-a-tag');
    expect(button.textContent).toContain('Quero a tag');

    const event = new MouseEvent('click', { bubbles: true, cancelable: true });
    expect(() => button.dispatchEvent(event)).not.toThrow();
    expect(event.defaultPrevented).toBe(false);
    expect(button.closest('form')).toBeNull();
  });

  it('com destino vira link', () => {
    LANDING_CTA.href = '/cadastro';
    const el = render();
    const link = cta(el) as HTMLAnchorElement;
    expect(link.tagName).toBe('A');
    expect(link.getAttribute('href')).toBe('/cadastro');
    expect(link.getAttribute('data-cta')).toBe('quero-a-tag');
    expect(link.hasAttribute('rel')).toBe(false);
    expect(el.querySelector('button')).toBeNull();
  });

  it('endereço externo ganha rel="noopener"', () => {
    LANDING_CTA.href = 'https://exemplo.com.br/lista';
    expect(cta(render())?.getAttribute('rel')).toBe('noopener');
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
    const button = el.querySelector('button') as HTMLButtonElement;
    expect(button.getAttribute('data-cta')).toBe('comecar-essencial');
    expect(button.className).toContain('border-foreground');
    expect(button.className).not.toContain('bg-primary');
    expect(button.className).toContain('w-full');
    expect(el.className).toContain('w-full');
  });
});
