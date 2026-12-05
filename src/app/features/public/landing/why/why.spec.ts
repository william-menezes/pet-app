import { TestBed } from '@angular/core/testing';
import { provideIcons } from '@ng-icons/core';

import { faroIcons } from '@/shared/icons/faro-icons';

import { Why } from './why';

describe('Why', () => {
  function render() {
    TestBed.configureTestingModule({ providers: [provideIcons(faroIcons)] });
    const fixture = TestBed.createComponent(Why);
    fixture.detectChanges();
    return fixture.nativeElement as HTMLElement;
  }

  it('tem os quatro cartões com o texto da spec', () => {
    const el = render();
    const cards = Array.from(el.querySelectorAll('[data-testid="landing-why-card"]'));
    expect(cards.length).toBe(4);
    const text = cards.map((c) => c.textContent ?? '');
    expect(text[0]).toContain('Sem app para quem encontra.');
    expect(text[0]).toContain('Qualquer celular com câmera abre a página.');
    expect(text[1]).toContain('Sem bateria, sem recarga.');
    expect(text[2]).toContain('Você escolhe o que aparece.');
    expect(text[3]).toContain('Aviso a cada leitura.');
    expect(text[3]).toContain('ou o ponto exato se a pessoa permitir');
  });

  it('abre com um h2 e a âncora; os elementos flutuantes são decorativos', () => {
    const el = render();
    expect(el.querySelector('section')?.id).toBe('por-que');
    expect(el.querySelector('h2')?.textContent).toContain('Por que o Faro');
    const decor = el.querySelector('.landing-float')?.closest('[aria-hidden="true"]');
    expect(decor).not.toBeNull();
  });
});
