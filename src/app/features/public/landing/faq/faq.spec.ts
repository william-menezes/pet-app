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

  it('tem as seis perguntas da spec, em details/summary nativos, fechadas e com a resposta no HTML', () => {
    const el = render();
    const items = Array.from(el.querySelectorAll('details[data-testid="landing-faq-item"]'));
    expect(items.length).toBe(6);
    const questions = items.map((i) => i.querySelector('summary')?.textContent ?? '');
    expect(questions[0]).toContain('Quem escaneia vê meu endereço?');
    expect(questions[1]).toContain('Quem encontra precisa baixar algum app?');
    expect(questions[2]).toContain('A tag tem GPS?');
    expect(questions[3]).toContain('E se o QR arranhar?');
    expect(questions[4]).toContain('E se eu perder a tag?');
    expect(questions[5]).toContain('Posso passar a tag para outro pet ou outra pessoa?');
    for (const item of items) {
      expect((item as HTMLDetailsElement).open).toBe(false);
      expect(item.querySelector('p')?.textContent?.trim().length).toBeGreaterThan(10);
    }
    expect(items[2].textContent).toContain('o ponto exato');
  });

  it('não tem a pergunta de mensalidade (TODO BILLING_MODEL)', () => {
    const text = render().textContent ?? '';
    expect(text).not.toMatch(/mensalidade/i);
    expect(text).not.toMatch(/pagar/i);
  });

  it('cada pergunta é um alvo de 56px ou mais', () => {
    const summary = render().querySelector('summary');
    expect(summary?.className).toContain('min-h-14');
  });
});
