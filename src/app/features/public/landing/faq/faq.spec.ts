import { TestBed } from '@angular/core/testing';
import { provideIcons } from '@ng-icons/core';

import { faroIcons } from '@/shared/icons/faro-icons';

import { Faq } from './faq';

describe('Faq', () => {
  function render() {
    TestBed.configureTestingModule({ providers: [provideIcons(faroIcons)] });
    const fixture = TestBed.createComponent(Faq);
    fixture.detectChanges();
    return fixture.nativeElement as HTMLElement;
  }

  it('abre com h2 "Perguntas" e a âncora', () => {
    const el = render();
    expect(el.querySelector('section')?.id).toBe('perguntas');
    expect(el.querySelector('h2')?.textContent).toContain('Perguntas');
  });

  it('tem as oito perguntas, em details/summary nativos, só a primeira aberta e com a resposta no HTML', () => {
    const el = render();
    const items = Array.from(el.querySelectorAll('details[data-testid="landing-faq-item"]'));
    expect(items.length).toBe(8);
    const questions = items.map((i) => i.querySelector('summary')?.textContent ?? '');
    expect(questions[0]).toContain('Quem escaneia vê meu endereço?');
    expect(questions[1]).toContain('Quem encontra precisa baixar algum app?');
    expect(questions[2]).toContain('A tag tem GPS?');
    expect(questions[3]).toContain('E se o QR arranhar?');
    expect(questions[4]).toContain('E se eu perder a tag?');
    expect(questions[5]).toContain('Posso passar a tag para outro pet ou outra pessoa?');
    expect(questions[6]).toContain('O que acontece se eu cancelar o plano?');
    expect(questions[7]).toContain('Quanto custa?');
    items.forEach((item, i) => {
      expect((item as HTMLDetailsElement).open, questions[i]).toBe(i === 0);
      expect(item.querySelector('p')?.textContent?.trim().length).toBeGreaterThan(10);
    });
    expect(items[2].textContent).toContain('o ponto exato');
    expect(items[6].textContent).toContain('A tag e a página de resgate continuam funcionando. Você perde só os recursos do plano.');
    expect(items[7].textContent).toContain('Os valores estão em definição.');
  });

  it('não tem "Funciona para gatos?" nem texto a confirmar', () => {
    const text = render().textContent ?? '';
    expect(text).not.toMatch(/gatos/i);
    expect(text).not.toContain('A CONFIRMAR');
    expect(text).not.toMatch(/R$/);
  });

  it('cada pergunta é um alvo de 56px ou mais', () => {
    const summary = render().querySelector('summary');
    expect(summary?.className).toContain('min-h-14');
  });
});
