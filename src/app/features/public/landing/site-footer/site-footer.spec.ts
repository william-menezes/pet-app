import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';

import { SiteFooter } from './site-footer';

describe('SiteFooter', () => {
  function render() {
    TestBed.configureTestingModule({ providers: [provideRouter([])] });
    const fixture = TestBed.createComponent(SiteFooter);
    fixture.detectChanges();
    return fixture.nativeElement as HTMLElement;
  }

  it('usa o logo branco e tem os cinco links', () => {
    const el = render();
    expect(el.querySelector('img')?.getAttribute('src')).toBe('/logos/logo-full-dark.svg');
    const hrefs = Array.from(el.querySelectorAll('a')).map((a) => a.getAttribute('href'));
    expect(hrefs).toEqual([
      '#demonstracao',
      '#perguntas',
      '/auth/login',
      '/legal/termos',
      '/legal/privacidade',
    ]);
    expect(el.textContent).toContain('Termos de uso');
    expect(el.textContent).toContain('Política de privacidade');
  });

  it('não tem contato nem redes', () => {
    const el = render();
    expect(el.querySelector('a[href^="mailto:"], a[href^="tel:"], a[href*="wa.me"]')).toBeNull();
    expect(el.textContent).not.toMatch(/instagram|facebook|tiktok|whatsapp|contato|@/i);
  });
});
