import { DOCUMENT } from '@angular/common';
import { DestroyRef, Injectable, Renderer2, RendererFactory2, inject } from '@angular/core';
import { Meta, Title } from '@angular/platform-browser';

const SITE = 'https://tagfaro.com.br/';

/** Cabeça do HTML da landing (`contracts/landing-page.contract.md` §3). Sai no HTML pré-renderizado. */
@Injectable()
export class LandingHead {
  private readonly title = inject(Title);
  private readonly meta = inject(Meta);
  private readonly doc = inject(DOCUMENT);
  private readonly renderer: Renderer2 = inject(RendererFactory2).createRenderer(null, null);
  private readonly metaSelectors: string[] = [];
  private readonly nodes: HTMLElement[] = [];

  constructor() {
    inject(DestroyRef).onDestroy(() => this.clear());
  }

  apply(): void {
    const pageTitle = $localize`Faro · Tag com QR Code para a coleira do seu pet`;
    const description = $localize`Uma tag com QR Code. Quem encontrar seu pet escaneia com a câmera do celular e fala com você na hora, sem precisar de app.`;
    const ogTitle = $localize`Se ele se perder, a coleira fala por ele.`;
    const ogAlt = $localize`Cachorro caramelo com a tag do Faro pendurada na coleira.`;

    this.title.setTitle(pageTitle);
    this.setMeta('name', 'description', description);
    this.setMeta('property', 'og:type', 'website');
    this.setMeta('property', 'og:url', SITE);
    this.setMeta('property', 'og:site_name', 'Faro');
    this.setMeta('property', 'og:locale', 'pt_BR');
    this.setMeta('property', 'og:title', ogTitle);
    this.setMeta('property', 'og:description', description);
    this.setMeta('property', 'og:image', `${SITE}landing/og-caramelo.jpg`);
    this.setMeta('property', 'og:image:width', '1200');
    this.setMeta('property', 'og:image:height', '630');
    this.setMeta('property', 'og:image:alt', ogAlt);
    this.setMeta('name', 'twitter:card', 'summary_large_image');

    const head = this.doc.head;
    // DEF-005-03: o HTML do servidor já traz estes dois nós; no navegador a hidratação os deixa no lugar.
    // Remove os que já existem antes de criar, para sobrar exatamente um canonical e um JSON-LD.
    head.querySelectorAll('[data-landing-head]').forEach((n) => this.renderer.removeChild(head, n));
    const link: HTMLElement = this.renderer.createElement('link');
    this.renderer.setAttribute(link, 'rel', 'canonical');
    this.renderer.setAttribute(link, 'href', SITE);
    this.renderer.setAttribute(link, 'data-landing-head', '');
    this.renderer.appendChild(head, link);
    this.nodes.push(link);

    // Bloco de dados (não executa): `application/ld+json` não é script para a CSP.
    const ld: HTMLElement = this.renderer.createElement('script');
    this.renderer.setAttribute(ld, 'type', 'application/ld+json');
    this.renderer.setAttribute(ld, 'data-landing-head', '');
    this.renderer.setProperty(
      ld,
      'textContent',
      JSON.stringify({
        '@context': 'https://schema.org',
        '@type': 'Organization',
        name: 'Faro',
        url: SITE,
        logo: `${SITE}icons/icon-512x512.png`,
      }),
    );
    this.renderer.appendChild(head, ld);
    this.nodes.push(ld);
  }

  private setMeta(attr: 'name' | 'property', key: string, content: string): void {
    this.meta.updateTag({ [attr]: key, content }, `${attr}='${key}'`);
    this.metaSelectors.push(`${attr}='${key}'`);
  }

  private clear(): void {
    this.metaSelectors.forEach((s) => this.meta.removeTag(s));
    this.metaSelectors.length = 0;
    this.nodes.forEach((n) => this.renderer.removeChild(this.doc.head, n));
    this.nodes.length = 0;
  }
}
