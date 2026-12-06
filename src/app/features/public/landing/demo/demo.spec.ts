import { TestBed } from '@angular/core/testing';
import { provideIcons } from '@ng-icons/core';

import { faroIcons } from '@/shared/icons/faro-icons';

import { Demo } from './demo';

describe('Demo', () => {
  async function setup() {
    TestBed.configureTestingModule({ providers: [provideIcons(faroIcons)] });
    const fixture = TestBed.createComponent(Demo);
    fixture.detectChanges();
    await fixture.whenStable();
    const el = fixture.nativeElement as HTMLElement;
    const q = <T extends HTMLElement>(sel: string) => el.querySelector<T>(sel);
    const toggle = (key: string) =>
      q<HTMLButtonElement>(`[data-testid="landing-demo-toggle-${key}"] button[role="switch"]`)!;
    const flip = async (key: string) => {
      toggle(key).click();
      fixture.detectChanges();
      await fixture.whenStable();
      fixture.detectChanges();
    };
    return { fixture, el, q, toggle, flip };
  }

  it('abre com o exemplo pronto: Paçoca, WhatsApp e temperamento ligados', async () => {
    const { el, q, toggle } = await setup();
    expect(q('[data-testid="public-rescue-title"]')?.textContent).toContain('Paçoca');
    expect(q('[data-testid="public-rescue-whatsapp"]')).not.toBeNull();
    expect(q('[data-testid="public-rescue-temperament"]')).not.toBeNull();
    expect(q('[data-testid="public-rescue-phone"]')).toBeNull();
    expect(q('[data-testid="public-rescue-care"]')).toBeNull();
    expect(q('[data-testid="public-rescue-lost"]')).toBeNull();
    expect(toggle('whatsapp').getAttribute('aria-checked')).toBe('true');
    expect(toggle('phone').getAttribute('aria-checked')).toBe('false');
    expect(el.querySelector('h2')?.textContent).toContain(
      'Veja o que aparece quando alguém escaneia',
    );
    expect(el.textContent).toContain('Exemplo');
  });

  it('a moldura é marcada, a prévia fica em um div inert e a foto tem prioridade baixa', async () => {
    const { q } = await setup();
    const frame = q('[data-testid="landing-demo-frame"]')!;
    expect(frame.hasAttribute('data-preview-frame')).toBe(true);
    const inert = frame.querySelector('[inert]');
    expect(inert).not.toBeNull();
    expect(inert?.querySelector('app-rescue-view')).not.toBeNull();
    // O elemento rolável fica fora da parte inerte.
    // DEF-005-02: sem rolagem do usuário (a prévia só rola por código), logo sem região rolável sem teclado.
    const scroller = inert?.closest('.overflow-y-hidden');
    expect(scroller).not.toBeNull();
    expect(scroller?.classList.contains('overflow-y-auto')).toBe(false);
    expect(frame.querySelector('.overflow-y-auto, .overflow-auto, .overflow-scroll')).toBeNull();
    const photo = inert?.querySelector('[data-testid="public-rescue-photo"]');
    expect(photo?.getAttribute('fetchpriority')).toBe('low');
    expect(photo?.getAttribute('loading')).toBe('lazy');
    expect(q('[data-testid="public-owner-banner"]')).toBeNull();
  });

  it('a moldura fica num contêiner de tamanho fixo escalado por transform, e os interruptores são um grupo', async () => {
    const { q, el } = await setup();
    const stage = q('[data-testid="landing-demo-stage"]')!;
    expect(stage.contains(q('[data-testid="landing-demo-frame"]'))).toBe(true);
    expect(q('[data-testid="landing-demo-frame"]')!.className).toContain('scale(');
    const group = el.querySelector('[role="group"]')!;
    expect(group.querySelectorAll('button[role="switch"]').length).toBe(5);
    // Ordem do DOM = ordem visual: interruptores, prévia, nome, ação.
    const pos = (sel: string) => q(sel)!.compareDocumentPosition(group);
    expect(pos('[data-testid="landing-demo-name"]') & Node.DOCUMENT_POSITION_PRECEDING).toBeTruthy();
    expect(group.compareDocumentPosition(stage) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  });

  it('o nome muda a prévia a cada letra, respeita o limite e o vazio volta a Paçoca', async () => {
    const { fixture, q } = await setup();
    const input = q<HTMLInputElement>('[data-testid="landing-demo-name"]')!;
    expect(input.getAttribute('maxlength')).toBe('40');
    input.value = 'Thor';
    input.dispatchEvent(new Event('input'));
    fixture.detectChanges();
    expect(q('[data-testid="public-rescue-title"]')?.textContent).toContain('Thor');
    // Sempre texto: marcação digitada não vira elemento.
    input.value = '<b>x</b>';
    input.dispatchEvent(new Event('input'));
    fixture.detectChanges();
    expect(q('[data-testid="public-rescue-title"] b')).toBeNull();
    expect(q('[data-testid="public-rescue-title"]')?.textContent).toContain('<b>x</b>');
    input.value = '   ';
    input.dispatchEvent(new Event('input'));
    fixture.detectChanges();
    expect(q('[data-testid="public-rescue-title"]')?.textContent).toContain('Paçoca');
  });

  it('cada interruptor muda o DOM da prévia', async () => {
    const { q, flip } = await setup();

    await flip('whatsapp');
    expect(q('[data-testid="public-rescue-whatsapp"]')).toBeNull();
    await flip('whatsapp');
    expect(q('[data-testid="public-rescue-whatsapp"]')).not.toBeNull();

    await flip('phone');
    expect(q('[data-testid="public-rescue-phone"]')?.textContent).toContain('(20) 90000-0000');
    await flip('phone');
    expect(q('[data-testid="public-rescue-phone"]')).toBeNull();

    await flip('temperament');
    expect(q('[data-testid="public-rescue-temperament"]')).toBeNull();
    await flip('temperament');
    expect(q('[data-testid="public-rescue-temperament"]')).not.toBeNull();

    await flip('care');
    expect(q('[data-testid="public-rescue-care"]')?.textContent).toContain('remédio');
    await flip('care');
    expect(q('[data-testid="public-rescue-care"]')).toBeNull();

    await flip('lost');
    expect(q('[data-testid="public-rescue-lost"]')).not.toBeNull();
    expect(q('[data-testid="public-rescue-elapsed"]')).not.toBeNull();
    expect(q('[data-testid="public-rescue-reward"]')).not.toBeNull();
    expect(q('[data-testid="public-rescue-message"]')).not.toBeNull();
    await flip('lost');
    expect(q('[data-testid="public-rescue-lost"]')).toBeNull();
  });

  it('o botão do WhatsApp da prévia aponta para a própria página, nunca para wa.me', async () => {
    const { q } = await setup();
    const href = q('[data-testid="public-rescue-whatsapp"]')?.getAttribute('href');
    expect(href).toBe('#demonstracao');
  });

  it('o resumo sr-only acompanha o estado e não é aria-live', async () => {
    const { q, flip } = await setup();
    const summary = q('[data-testid="landing-demo-summary"]')!;
    expect(summary.className).toContain('sr-only');
    expect(summary.hasAttribute('aria-live')).toBe(false);
    expect(summary.textContent).toContain('Exemplo da página de Paçoca.');
    expect(summary.textContent).toContain('Modo perdido desligado.');
    await flip('lost');
    expect(summary.textContent).toContain('Modo perdido ligado.');
  });

  it('a ação do fim diz "Quero a tag para [nome]" e "Quero a tag" com o nome vazio', async () => {
    const { fixture, q } = await setup();
    const cta = () => q('[data-testid="landing-demo-cta"]')!;
    expect(cta().getAttribute('data-cta')).toBe('quero-a-tag');
    expect(cta().getAttribute('href')).toBe('/auth/criar-conta');
    expect(cta().textContent).toContain('Quero a tag para Paçoca');
    const input = q<HTMLInputElement>('[data-testid="landing-demo-name"]')!;
    input.value = 'Thor';
    input.dispatchEvent(new Event('input'));
    fixture.detectChanges();
    expect(cta().textContent).toContain('Quero a tag para Thor');
    input.value = '';
    input.dispatchEvent(new Event('input'));
    fixture.detectChanges();
    expect(cta().textContent?.trim()).toBe('Quero a tag');
  });

  it('não guarda nada no aparelho', async () => {
    window.localStorage.clear();
    window.sessionStorage.clear();
    const { flip, q } = await setup();
    const input = q<HTMLInputElement>('[data-testid="landing-demo-name"]')!;
    input.value = 'Thor';
    input.dispatchEvent(new Event('input'));
    await flip('lost');
    expect(window.localStorage.length).toBe(0);
    expect(window.sessionStorage.length).toBe(0);
    expect(document.cookie).toBe('');
  });
});
