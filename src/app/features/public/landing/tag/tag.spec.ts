import { TestBed } from '@angular/core/testing';
import { provideIcons } from '@ng-icons/core';

import { faroIcons } from '@/shared/icons/faro-icons';

import { TAG_IMAGE, Tag } from './tag';

describe('Tag', () => {
  function render() {
    TestBed.configureTestingModule({ providers: [provideIcons(faroIcons)] });
    const fixture = TestBed.createComponent(Tag);
    fixture.detectChanges();
    return fixture.nativeElement as HTMLElement;
  }

  it('abre com h2, âncora e testid', () => {
    const el = render();
    const section = el.querySelector('section');
    expect(section?.id).toBe('a-tag');
    expect(section?.getAttribute('data-testid')).toBe('landing-tag');
    expect(el.querySelector('h2')?.textContent).toContain('Pequena na coleira. Fácil para quem acha.');
  });

  it('tem os quatro diferenciais com o texto da spec', () => {
    const el = render();
    const items = Array.from(el.querySelectorAll('[data-testid="landing-tag-feature"]'));
    expect(items.length).toBe(4);
    const text = items.map((i) => i.textContent ?? '');
    expect(text[0]).toContain('Sem app para quem encontra.');
    expect(text[0]).toContain('Qualquer celular com câmera abre a página.');
    expect(text[1]).toContain('Sem bateria, sem recarga.');
    expect(text[1]).toContain('Não tem o que carregar nem o que desligar.');
    expect(text[2]).toContain('Código de reserva.');
    expect(text[2]).toContain('Se o QR arranhar, o código impresso embaixo abre a mesma página.');
    expect(text[3]).toContain('Aviso a cada leitura.');
    expect(text[3]).toContain('ou o ponto exato, se a pessoa permitir.');
    expect(text.join(' ')).not.toContain('Você escolhe o que aparece');
  });

  it('não mostra dados físicos nem os elementos flutuantes antigos', () => {
    const el = render();
    expect(el.textContent).not.toMatch(/material|resist|água|milímetro|\bmm\b|\bcm\b|silicone|metal/i);
    expect(el.querySelector('.landing-float')).toBeNull();
    expect(el.querySelector('#por-que')).toBeNull();
  });

  it('mostra a foto da tag em picture (AVIF, WebP, JPEG), preguiçosa e com dimensões', () => {
    const el = render();
    const img = el.querySelector('img[data-testid="landing-tag-image"]');
    expect(img?.getAttribute('src')).toBe(TAG_IMAGE.src);
    expect(img?.getAttribute('alt')).toBe(
      'Tag do Faro de frente, com o logo, e de verso, com o QR Code e o código impresso embaixo.',
    );
    expect(img?.getAttribute('width')).toBe('1600');
    expect(img?.getAttribute('height')).toBe('1194');
    expect(img?.getAttribute('loading')).toBe('lazy');
    expect(img?.getAttribute('decoding')).toBe('async');
    expect(img?.getAttribute('srcset')).toContain('/landing/tag-640.jpg 640w');
    expect(img?.getAttribute('srcset')).toContain('/landing/tag-1600.jpg 1600w');
    const sources = Array.from(el.querySelectorAll('picture source'));
    expect(sources.map((s) => s.getAttribute('type'))).toEqual(['image/avif', 'image/webp']);
    expect(sources[0].getAttribute('srcset')).toContain('/landing/tag-1080.avif 1080w');
  });

  it('não sobra placeholder nem texto entre colchetes', () => {
    const el = render();
    expect(el.querySelector('[data-testid="landing-tag-placeholder"]')).toBeNull();
    expect(el.textContent).not.toMatch(/\[[^\]]*\]/);
  });
});
