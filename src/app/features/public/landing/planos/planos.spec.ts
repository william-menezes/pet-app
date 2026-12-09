import { TestBed } from '@angular/core/testing';
import { provideIcons } from '@ng-icons/core';

import { faroIcons } from '@/shared/icons/faro-icons';

import { Plans } from './planos';

describe('Plans', () => {
  function render() {
    TestBed.configureTestingModule({ providers: [provideIcons(faroIcons)] });
    const fixture = TestBed.createComponent(Plans);
    fixture.detectChanges();
    return fixture.nativeElement as HTMLElement;
  }
  const cards = (el: HTMLElement) =>
    Array.from(el.querySelectorAll<HTMLElement>('[data-testid="landing-plan-card"]'));

  it('abre com título, âncora e o selo de prévia', () => {
    const el = render();
    const section = el.querySelector('section');
    expect(section?.id).toBe('planos');
    expect(section?.getAttribute('data-testid')).toBe('landing-plans');
    expect(el.querySelector('h2')?.textContent).toContain('Escolha o plano. O resgate vem nos dois.');
    expect(el.querySelector('[data-testid="landing-plans-preview"]')?.textContent).toContain(
      'Prévia · valores em definição',
    );
  });

  it('tem Essencial à esquerda no HTML e Família primeiro só visualmente no celular', () => {
    const [essencial, familia] = cards(render());
    expect(essencial.dataset['plan']).toBe('essencial');
    expect(familia.dataset['plan']).toBe('familia');
    expect(familia.className).toContain('max-md:order-first');
    expect(essencial.className).not.toContain('max-md:order-first');
  });

  it('Essencial: itens, "Em breve" e botão de contorno', () => {
    const [essencial] = cards(render());
    const text = essencial.textContent ?? '';
    expect(text).toContain('Para um pet');
    expect(text).toContain('1 pet e 1 tag');
    expect(text).toContain('Página de resgate e modo perdido');
    expect(text).toContain('Aviso a cada leitura');
    expect(text).toContain('Carteira de saúde com limite mensal de lançamentos (vacinas, consultas, remédios)');
    expect(essencial.querySelectorAll('[data-testid="landing-plan-soon"]').length).toBe(1);
    expect(essencial.querySelector('[data-testid="landing-plan-badge"]')).toBeNull();
    const button = essencial.querySelector('a[data-cta]') as HTMLAnchorElement;
    expect(button.textContent).toContain('Começar com o Essencial');
    expect(button.getAttribute('data-cta')).toBe('comecar-essencial');
    expect(button.className).toContain('border-foreground');
  });

  it('Família: selo "Mais completo", itens, dois "Em breve" e botão lima', () => {
    const [, familia] = cards(render());
    const text = familia.textContent ?? '';
    expect(familia.querySelector('[data-testid="landing-plan-badge"]')?.textContent).toContain(
      'Mais completo',
    );
    expect(text).toContain('Vários pets, uma tag para cada');
    expect(text).toContain('Tudo do Essencial');
    expect(text).toContain('Carteira de saúde com limite mensal de lançamentos maior');
    expect(text).toContain('Compartilhar pets com a família ou um cuidador');
    expect(familia.querySelectorAll('[data-testid="landing-plan-soon"]').length).toBe(2);
    const button = familia.querySelector('a[data-cta]') as HTMLAnchorElement;
    expect(button.textContent).toContain('Começar com o Família');
    expect(button.getAttribute('data-cta')).toBe('comecar-familia');
    expect(button.className).toContain('bg-primary');
  });

  it('todo "R$ [PREÇO]" tem o selo de prévia ao lado, e [N] e [A CONFIRMAR] nunca aparecem', () => {
    const el = render();
    for (const card of cards(el)) {
      const price = card.querySelector('[data-testid="landing-plan-price"]') as HTMLElement;
      expect(price.textContent).toContain('R$ [PREÇO]/mês');
      expect(price.nextElementSibling?.getAttribute('data-testid')).toBe(
        'landing-plan-price-preview',
      );
    }
    expect(el.textContent).not.toContain('[N]');
    expect(el.textContent).not.toContain('[A CONFIRMAR]');
    expect(el.textContent).not.toMatch(/\d{1,2}\s*(\/|de)\s*(jan|fev|mar|abr)/i);
  });

  it('"Começar com…" são links para criar conta', () => {
    const el = render();
    const links = Array.from(el.querySelectorAll<HTMLAnchorElement>('a[data-cta]'));
    expect(links.map((a) => a.getAttribute('data-cta'))).toEqual(['comecar-essencial', 'comecar-familia']);
    for (const link of links) {
      expect(link.getAttribute('href')).toBe('/auth/criar-conta');
      expect(link.hasAttribute('target')).toBe(false);
    }
    expect(el.querySelector('button')).toBeNull();
  });
});
