import { TestBed } from '@angular/core/testing';

import { RescueBand } from './rescue-band';

describe('RescueBand', () => {
  it('diz que a página não depende de pagamento, sem preço nem plano', () => {
    const fixture = TestBed.createComponent(RescueBand);
    fixture.detectChanges();
    const el = fixture.nativeElement as HTMLElement;
    expect(el.querySelector('h2')?.textContent).toContain(
      'A página do seu pet não depende de pagamento.',
    );
    expect(el.textContent).toContain('Nenhuma cobrança desliga uma tag ativa');
    expect(el.textContent).not.toMatch(/R\$|mensalidade|assinatura|plano/i);
  });
});
