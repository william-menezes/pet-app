import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { provideIcons } from '@ng-icons/core';

import { faroIcons } from '@/shared/icons/faro-icons';

import { LandingMotion } from '../landing-motion';
import { SiteHeader } from './site-header';

describe('SiteHeader', () => {
  function render() {
    TestBed.configureTestingModule({
      providers: [LandingMotion, provideRouter([]), provideIcons(faroIcons)],
    });
    const fixture = TestBed.createComponent(SiteHeader);
    fixture.detectChanges();
    return {
      fixture,
      el: fixture.nativeElement as HTMLElement,
      motion: TestBed.inject(LandingMotion),
    };
  }
  const q = (el: HTMLElement, id: string) => el.querySelector<HTMLElement>(`[data-testid="${id}"]`);

  it('desktop: tem os três links de seção e "Achei um pet", com as âncoras da Revisão 2', () => {
    const { el } = render();
    expect(q(el, 'landing-nav-how')?.getAttribute('href')).toBe('#como-funciona');
    expect(q(el, 'landing-nav-plans')?.getAttribute('href')).toBe('#planos');
    expect(q(el, 'landing-nav-faq')?.getAttribute('href')).toBe('#perguntas');
    expect(q(el, 'landing-nav-found')?.getAttribute('href')).toBe('#achou-um-pet');
    expect(q(el, 'landing-nav-how')?.textContent).toContain('Como funciona');
    expect(q(el, 'landing-nav-plans')?.textContent).toContain('Planos');
    expect(q(el, 'landing-nav-found')?.textContent).toContain('Achei um pet');
    expect(q(el, 'landing-nav-why')).toBeNull();
  });

  it('a ordem do desktop é logo, links, achei um pet, entrar e quero a tag', () => {
    const { el } = render();
    const order = [
      'landing-nav-how',
      'landing-nav-found',
      'landing-header-login',
      'landing-header-cta',
    ];
    const nodes = order.map((id) => q(el, id) as Element);
    for (let i = 1; i < nodes.length; i++) {
      expect(
        nodes[i - 1].compareDocumentPosition(nodes[i]) & Node.DOCUMENT_POSITION_FOLLOWING,
        order[i],
      ).toBeTruthy();
    }
  });

  it('"Entrar" leva a /auth/login e "Quero a tag" é o botão da landing', () => {
    const { el } = render();
    expect(q(el, 'landing-header-login')?.getAttribute('href')).toBe('/auth/login');
    expect(q(el, 'landing-header-cta')?.getAttribute('data-cta')).toBe('quero-a-tag');
    expect(q(el, 'landing-header-cta')?.getAttribute('href')).toBe('/auth/criar-conta');
  });

  it('abaixo de lg a barra tem "Entrar" de contorno (sem lima) e "Quero a tag" fica só de lg em diante', () => {
    const { el } = render();
    const compact = q(el, 'landing-header-login-compact') as HTMLElement;
    expect(compact.tagName).toBe('A');
    expect(compact.getAttribute('href')).toBe('/auth/login');
    expect(compact.textContent?.trim()).toBe('Entrar');
    expect(compact.classList.contains('lg:hidden')).toBe(true);
    expect(compact.className).not.toContain('bg-primary');
    expect(q(el, 'landing-menu-login')).toBeNull();
    const cta = q(el, 'landing-header-cta') as HTMLElement;
    const wrapper = cta.closest('div.hidden');
    expect(wrapper?.classList.contains('lg:flex')).toBe(true);
    const login = q(el, 'landing-header-login') as HTMLElement;
    expect(login.closest('div.hidden')?.classList.contains('lg:flex')).toBe(true);
  });

  it('celular: o menu é um <details> fechado, com botão de 44 px e rótulo, e a mesma lista de links', () => {
    const { el } = render();
    const menu = q(el, 'landing-header-menu') as HTMLDetailsElement;
    expect(menu.tagName).toBe('DETAILS');
    expect(menu.open).toBe(false);
    const toggle = menu.querySelector('summary') as HTMLElement;
    expect(toggle.classList.contains('size-11')).toBe(true);
    expect(toggle.getAttribute('aria-label')).toBe('Menu');
    const list = q(el, 'landing-header-menu-list') as HTMLElement;
    expect(menu.contains(list)).toBe(true);
    const hrefs = Array.from(list.querySelectorAll('a')).map((a) => a.getAttribute('href'));
    expect(hrefs).toEqual([
      '#como-funciona',
      '#planos',
      '#perguntas',
      '#achou-um-pet',
    ]);
  });

  it('Esc fecha o menu aberto e devolve o foco ao botão', () => {
    const { fixture, el } = render();
    document.body.appendChild(el);
    const menu = q(el, 'landing-header-menu') as HTMLDetailsElement;
    menu.open = true;
    menu.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    fixture.detectChanges();
    expect(menu.open).toBe(false);
    expect(document.activeElement).toBe(menu.querySelector('summary'));
    el.remove();
  });

  it('tocar num link da lista fecha o menu; tocar fora de um link não', () => {
    const { el } = render();
    const menu = q(el, 'landing-header-menu') as HTMLDetailsElement;
    const list = q(el, 'landing-header-menu-list') as HTMLElement;
    menu.open = true;
    list.dispatchEvent(new MouseEvent('click', { bubbles: true }));
    expect(menu.open).toBe(true);
    const link = q(el, 'landing-menu-plans') as HTMLAnchorElement;
    link.addEventListener('click', (e) => e.preventDefault());
    link.click();
    expect(menu.open).toBe(false);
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

  it('não tem camada sobreposta: nada de dialog, popover nem aria-haspopup', () => {
    const { el } = render();
    expect(el.querySelector('[role="dialog"], [aria-haspopup], [popover], dialog')).toBeNull();
  });
});
