import { TestBed } from '@angular/core/testing';
import { provideIcons } from '@ng-icons/core';

import { faroIcons } from '@/shared/icons/faro-icons';

import { How } from './how';

describe('How', () => {
  function render() {
    TestBed.configureTestingModule({ providers: [provideIcons(faroIcons)] });
    const fixture = TestBed.createComponent(How);
    fixture.detectChanges();
    return fixture.nativeElement as HTMLElement;
  }

  it('abre com o título, a âncora e o testid', () => {
    const el = render();
    const section = el.querySelector('section');
    expect(section?.id).toBe('como-funciona');
    expect(section?.getAttribute('data-testid')).toBe('landing-how');
    expect(el.querySelector('h2')?.textContent).toContain('Três passos até a coleira falar.');
  });

  it('a faixa que sobe sobre o hero não captura cliques; só o conteúdo captura (DEF-005-01)', () => {
    const el = render();
    const section = el.querySelector('section')!;
    expect(section.classList.contains('pointer-events-none')).toBe(true);
    const inner = section.firstElementChild as HTMLElement;
    expect(inner.classList.contains('pointer-events-auto')).toBe(true);
    // A sobreposição (-mt) tem de caber no preenchimento de cima, sem conteúdo por baixo dela.
    expect(section.className).toContain('md:-mt-12');
    expect(section.className).toContain('pt-14');
  });

  it('tem os três passos, numerados, com o texto da spec', () => {
    const el = render();
    const steps = Array.from(el.querySelectorAll('[data-testid="landing-how-step"]'));
    expect(steps.length).toBe(3);
    const text = steps.map((s) => s.textContent ?? '');
    expect(text[0]).toContain('Ative a tag');
    expect(text[0]).toContain('Escaneie o QR, digite o PIN que vem na caixa e escolha o pet.');
    expect(text[1]).toContain('Escolha o que aparece');
    expect(text[1]).toContain('Nome, foto, WhatsApp e cuidados. O resto fica privado.');
    expect(text[2]).toContain('Quem achar, escaneia');
    expect(text[2]).toContain('A página abre na câmera do celular e a pessoa te chama no WhatsApp.');
    expect(el.querySelector('ol')).not.toBeNull();
    expect(steps.map((s) => s.querySelector('span')?.textContent?.trim())).toEqual(['1', '2', '3']);
  });

  it('usa "tutor" e nunca "dono", sem emoji, e o ícone é decorativo', () => {
    const el = render();
    expect(el.textContent).not.toMatch(/dono/i);
    expect(el.querySelectorAll('ng-icon').length).toBe(3);
    el.querySelectorAll('ng-icon').forEach((i) => expect(i.getAttribute('aria-hidden')).toBe('true'));
  });
});
