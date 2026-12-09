import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';

import { Landing } from './landing';

describe('Landing', () => {
  async function render() {
    await TestBed.configureTestingModule({
      imports: [Landing],
      providers: [provideRouter([])],
    }).compileComponents();
    const fixture = TestBed.createComponent(Landing);
    await fixture.whenStable();
    return fixture.nativeElement as HTMLElement;
  }
  const byId = (el: HTMLElement, id: string) => el.querySelector(`[data-testid="${id}"]`);

  it('tem os marcos, o atalho e um único h1', async () => {
    const el = await render();
    expect(el.querySelector('main#conteudo')).not.toBeNull();
    expect(el.querySelector('header')).not.toBeNull();
    expect(el.querySelector('footer')).not.toBeNull();
    // A prévia da demonstração (RescueView, dentro de um <div inert>) traz o h1 dela; fora da árvore de acessibilidade.
    expect(el.querySelectorAll('h1:not([inert] h1)').length).toBe(1);
    expect(byId(el, 'landing-skip')?.getAttribute('href')).toBe('#conteudo');
  });

  it('segue a ordem do contrato e as âncoras', async () => {
    const el = await render();
    const order = [
      'landing-header',
      'landing-hero',
      'landing-how',
      'landing-demo',
      'landing-tag',
      'landing-plans',
      'landing-rescue-band',
      'landing-faq',
      'landing-final',
      'landing-code',
      'landing-footer',
    ];
    const nodes = order.map((id) => byId(el, id) as Element);
    nodes.forEach((n, i) => expect(n, order[i]).not.toBeNull());
    for (let i = 1; i < nodes.length; i++) {
      expect(
        nodes[i - 1].compareDocumentPosition(nodes[i]) & Node.DOCUMENT_POSITION_FOLLOWING,
        order[i],
      ).toBeTruthy();
    }
    expect(byId(el, 'landing-code')?.id).toBe('achou-um-pet');
    expect(byId(el, 'landing-how')?.id).toBe('como-funciona');
    expect(byId(el, 'landing-demo')?.id).toBe('demonstracao');
    expect(byId(el, 'landing-tag')?.id).toBe('a-tag');
    expect(byId(el, 'landing-plans')?.id).toBe('planos');
    expect(byId(el, 'landing-faq')?.id).toBe('perguntas');
  });

  it('a raiz é sempre clara e nada fica escondido antes da hidratação', async () => {
    const el = await render();
    const root = el.querySelector('.landing-root') as HTMLElement;
    expect(root.classList.contains('faro-light')).toBe(true);
    expect(root.hasAttribute('data-reveal')).toBe(false);
  });
});
