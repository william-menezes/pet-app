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

  it('usa o logo branco e a frase da marca', () => {
    const el = render();
    expect(el.querySelector('img')?.getAttribute('src')).toBe('/logos/logo-full-dark.svg');
    expect(el.textContent).toContain('O caminho de volta para casa.');
  });

  it('tem as colunas Produto, Conta e Legal com os sete links', () => {
    const el = render();
    const columns = Array.from(el.querySelectorAll('nav')).map((nav) => ({
      title: nav.querySelector('p')?.textContent?.trim(),
      links: Array.from(nav.querySelectorAll('a')).map((a) => [a.textContent?.trim(), a.getAttribute('href')]),
    }));
    expect(columns).toEqual([
      {
        title: 'Produto',
        links: [
          ['Como funciona', '#como-funciona'],
          ['Planos', '#planos'],
          ['Perguntas', '#perguntas'],
        ],
      },
      {
        title: 'Conta',
        links: [
          ['Entrar', '/auth/login'],
          ['Achei um pet', '#achou-um-pet'],
        ],
      },
      {
        title: 'Legal',
        links: [
          ['Termos de uso', '/legal/termos'],
          ['Política de privacidade', '/legal/privacidade'],
        ],
      },
    ]);
  });

  it('os links não têm sublinhado permanente: só no hover e no foco', () => {
    const el = render();
    for (const a of Array.from(el.querySelectorAll('a'))) {
      expect(a.className.split(/\s+/)).not.toContain('underline');
      expect(a.className).toContain('hover:underline');
      expect(a.className).toContain('focus-visible:underline');
      expect(a.className).toContain('min-h-11');
    }
  });

  it('fecha com a linha de direitos e um focinho decorativo', () => {
    const el = render();
    expect(el.textContent).toContain('© 2026 Faro · tagfaro.com.br');
    const marks = el.querySelectorAll('app-focinho');
    expect(marks.length).toBe(1);
    expect(marks[0].getAttribute('aria-hidden')).toBe('true');
  });

  it('não tem contato, redes nem CNPJ', () => {
    const el = render();
    expect(el.querySelector('a[href^="mailto:"], a[href^="tel:"], a[href*="wa.me"]')).toBeNull();
    expect(el.textContent).not.toMatch(/instagram|facebook|tiktok|whatsapp|contato|cnpj|@|\[|\]/i);
  });
});
