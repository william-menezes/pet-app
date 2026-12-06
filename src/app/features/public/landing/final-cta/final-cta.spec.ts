import { TestBed } from '@angular/core/testing';

import { FinalCta } from './final-cta';

describe('FinalCta', () => {
  it('tem o texto, a foto com alt e o botão', () => {
    const fixture = TestBed.createComponent(FinalCta);
    fixture.detectChanges();
    const el = fixture.nativeElement as HTMLElement;
    expect(el.querySelector('h2')?.textContent).toContain('Coloque o Faro na coleira hoje.');
    const photo = el.querySelector('[data-testid="landing-final-photo"]');
    expect(photo?.getAttribute('alt')).toBe(
      'Cachorro caramelo sorrindo, com a tag do Faro na coleira.',
    );
    const cta = el.querySelector('[data-testid="landing-final-cta"]');
    expect(cta?.getAttribute('data-cta')).toBe('quero-a-tag');
    expect(cta?.getAttribute('href')).toBe('/auth/criar-conta');
    expect(cta?.textContent).toContain('Quero a tag');
  });
});
