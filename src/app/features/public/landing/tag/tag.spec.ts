import { TestBed } from '@angular/core/testing';
import { provideIcons } from '@ng-icons/core';

import { faroIcons } from '@/shared/icons/faro-icons';

import { TAG_IMAGE, Tag } from './tag';

describe('Tag', () => {
  afterEach(() => {
    TAG_IMAGE.src = null;
  });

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

  it('sem imagem, mostra o placeholder rotulado com role=img e proporção fixa', () => {
    const el = render();
    const placeholder = el.querySelector('[data-testid="landing-tag-placeholder"]');
    expect(placeholder?.getAttribute('role')).toBe('img');
    expect(placeholder?.getAttribute('aria-label')).toBeTruthy();
    expect(placeholder?.textContent).toContain('[FOTO DA TAG FRENTE/VERSO]');
    expect(el.querySelector('[data-testid="landing-tag-image"]')?.className).toContain('aspect-');
    expect(el.querySelector('img')).toBeNull();
  });

  it('com TAG_IMAGE.src definido, troca o placeholder pela imagem', () => {
    TAG_IMAGE.src = '/landing/tag.png';
    const el = render();
    expect(el.querySelector('img')?.getAttribute('src')).toBe('/landing/tag.png');
    expect(el.querySelector('[data-testid="landing-tag-placeholder"]')).toBeNull();
  });
});
