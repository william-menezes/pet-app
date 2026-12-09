import { DOCUMENT } from '@angular/common';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';

import { Landing } from './landing';

describe('Landing · cabeça do HTML', () => {
  const metaContent = (doc: Document, sel: string) =>
    doc.head.querySelector(`meta[${sel}]`)?.getAttribute('content');

  async function render() {
    await TestBed.configureTestingModule({
      imports: [Landing],
      providers: [provideRouter([])],
    }).compileComponents();
    const fixture = TestBed.createComponent(Landing);
    await fixture.whenStable();
    return { fixture, doc: TestBed.inject(DOCUMENT) };
  }

  it('publica título, descrição, canônico, Open Graph, Twitter e JSON-LD', async () => {
    const { doc } = await render();
    expect(doc.title).toBe('Faro · Tag com QR Code para a coleira do seu pet');
    expect(metaContent(doc, 'name="description"')).toContain('Uma tag com QR Code.');
    expect(doc.head.querySelector('link[rel="canonical"]')?.getAttribute('href')).toBe(
      'https://tagfaro.com.br/',
    );
    expect(metaContent(doc, 'property="og:type"')).toBe('website');
    expect(metaContent(doc, 'property="og:url"')).toBe('https://tagfaro.com.br/');
    expect(metaContent(doc, 'property="og:site_name"')).toBe('Faro');
    expect(metaContent(doc, 'property="og:locale"')).toBe('pt_BR');
    expect(metaContent(doc, 'property="og:title"')).toBe(
      'Se ele se perder, a coleira fala por ele.',
    );
    expect(metaContent(doc, 'property="og:image"')).toBe(
      'https://tagfaro.com.br/landing/og-caramelo.jpg',
    );
    expect(metaContent(doc, 'property="og:image:width"')).toBe('1200');
    expect(metaContent(doc, 'property="og:image:height"')).toBe('630');
    expect(metaContent(doc, 'property="og:image:alt"')).toBeTruthy();
    expect(metaContent(doc, 'name="twitter:card"')).toBe('summary_large_image');

    const ld = doc.head.querySelector('script[type="application/ld+json"]');
    expect(JSON.parse(ld?.textContent ?? '')).toEqual({
      '@context': 'https://schema.org',
      '@type': 'Organization',
      name: 'Faro',
      url: 'https://tagfaro.com.br/',
      logo: 'https://tagfaro.com.br/icons/icon-512x512.png',
    });
  });

  it('com canonical e JSON-LD já no head (HTML do servidor), sobra um de cada (DEF-005-03)', async () => {
    await TestBed.configureTestingModule({
      imports: [Landing],
      providers: [provideRouter([])],
    }).compileComponents();
    const doc = TestBed.inject(DOCUMENT);
    const link = doc.createElement('link');
    link.setAttribute('rel', 'canonical');
    link.setAttribute('href', 'https://tagfaro.com.br/');
    link.setAttribute('data-landing-head', '');
    const ld = doc.createElement('script');
    ld.setAttribute('type', 'application/ld+json');
    ld.setAttribute('data-landing-head', '');
    ld.textContent = '{}';
    doc.head.append(link, ld);

    const fixture = TestBed.createComponent(Landing);
    await fixture.whenStable();
    expect(doc.head.querySelectorAll('link[rel="canonical"]').length).toBe(1);
    expect(doc.head.querySelectorAll('script[type="application/ld+json"]').length).toBe(1);
    expect(doc.head.querySelector('link[rel="canonical"]')).not.toBe(link);

    fixture.destroy();
    expect(doc.head.querySelector('link[rel="canonical"]')).toBeNull();
    expect(doc.head.querySelector('script[type="application/ld+json"]')).toBeNull();
  });

  it('remove tudo ao sair da rota', async () => {
    const { fixture, doc } = await render();
    fixture.destroy();
    expect(doc.head.querySelector('link[rel="canonical"]')).toBeNull();
    expect(doc.head.querySelector('script[type="application/ld+json"]')).toBeNull();
    expect(doc.head.querySelector('meta[property^="og:"]')).toBeNull();
    expect(doc.head.querySelector('meta[name="twitter:card"]')).toBeNull();
    expect(doc.head.querySelector('meta[name="description"]')).toBeNull();
  });
});
