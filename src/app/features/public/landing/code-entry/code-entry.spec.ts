import { TestBed } from '@angular/core/testing';

import { CodeEntry } from './code-entry';
import { CodeEntryNavigator } from './code-entry.navigator';

class FakeNavigator {
  opened: string[] = [];
  param: string | null = null;
  open(code: string): void {
    this.opened.push(code);
  }
  initialParam(): string | null {
    return this.param;
  }
}

describe('CodeEntry', () => {
  let nav: FakeNavigator;

  async function setup(param: string | null = null) {
    nav = new FakeNavigator();
    nav.param = param;
    TestBed.configureTestingModule({
      providers: [{ provide: CodeEntryNavigator, useValue: nav }],
    });
    const fixture = TestBed.createComponent(CodeEntry);
    document.body.appendChild(fixture.nativeElement);
    await fixture.whenStable();
    const el = fixture.nativeElement as HTMLElement;
    const input = el.querySelector<HTMLInputElement>('[data-testid="landing-code-input"]')!;
    const form = el.querySelector<HTMLFormElement>('form')!;
    const error = () => el.querySelector('[data-testid="landing-code-error"]')!.textContent!.trim();
    const submit = async (value: string) => {
      input.value = value;
      form.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
      await fixture.whenStable();
    };
    return { fixture, el, input, form, error, submit };
  }

  afterEach(() => document.body.replaceChildren());

  it('é um formulário GET para / com o campo codigo e os atributos do teclado', async () => {
    const { form, input } = await setup();
    expect(form.getAttribute('method')).toBe('get');
    expect(form.getAttribute('action')).toBe('/');
    expect(input.name).toBe('codigo');
    expect(input.getAttribute('autocapitalize')).toBe('characters');
    expect(input.getAttribute('autocorrect')).toBe('off');
    expect(input.getAttribute('autocomplete')).toBe('off');
    expect(input.getAttribute('spellcheck')).toBe('false');
    expect(input.getAttribute('maxlength')).toBe('80');
    expect(input.getAttribute('aria-invalid')).toBeNull();
  });

  it('tem o título, o apoio e o botão da faixa, sem a frase da ativação', async () => {
    const { el } = await setup();
    expect(el.querySelector('h2')?.textContent).toContain('Achou um pet com a tag do Faro?');
    expect(el.textContent).toContain(
      'Obrigado por parar para ajudar. Digite o código de 9 caracteres impresso embaixo do QR.',
    );
    expect(el.querySelector('label')?.textContent?.trim()).toBe('Código da tag');
    expect(el.querySelector('[data-testid="landing-code-submit"]')?.textContent?.trim()).toBe(
      'Abrir a página do pet',
    );
    expect(el.textContent).not.toContain('ativar a sua tag');
    expect(el.querySelector('#achou-um-pet')).not.toBeNull();
    expect(el.querySelector('section')?.className).toContain('bg-background');
  });

  it('a máscara XXXX-XXXX-X aparece enquanto digita e o envio ainda valida', async () => {
    const { input, fixture, form } = await setup();
    input.value = '7k3mq9xac';
    input.setSelectionRange(9, 9);
    input.dispatchEvent(new Event('input', { bubbles: true }));
    await fixture.whenStable();
    expect(input.value).toBe('7K3M-Q9XA-C');
    form.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
    await fixture.whenStable();
    expect(nav.opened).toEqual(['7K3MQ9XAC']);
  });

  it('colar um endereço não mexe no texto', async () => {
    const { input, fixture } = await setup();
    const url = 'https://tagfaro.com.br/7K3M-Q9XA-C';
    input.value = url;
    input.dispatchEvent(new Event('input', { bubbles: true }));
    await fixture.whenStable();
    expect(input.value).toBe(url);
  });

  it('código válido: navega uma vez, com o código normalizado', async () => {
    const { submit, error } = await setup();
    await submit('7k3m q9xa c');
    expect(nav.opened).toEqual(['7K3MQ9XAC']);
    expect(error()).toBe('');
  });

  it('endereço da tag: navega para o código', async () => {
    const { submit } = await setup();
    await submit('https://tagfaro.com.br/7K3M-Q9XA-C');
    await vi.waitFor(() => expect(nav.opened.length).toBe(1), { timeout: 5000 });
    expect(nav.opened).toEqual(['7K3MQ9XAC']);
  });

  it('dígito errado: não navega, mostra a mensagem e leva o foco ao campo', async () => {
    const { submit, error, input } = await setup();
    await submit('7K3MQ9XAD');
    expect(nav.opened).toEqual([]);
    expect(error()).toContain('Esse código não confere');
    expect(input.getAttribute('aria-invalid')).toBe('true');
    expect(document.activeElement).toBe(input);
  });

  it('vazio e endereço de outro domínio têm a própria mensagem', async () => {
    const { submit, error } = await setup();
    await submit('  ');
    expect(error()).toBe('Digite o código que aparece embaixo do QR.');
    await submit('https://exemplo.com/7K3MQ9XAC');
    await vi.waitFor(() => expect(error()).toContain('Esse endereço não é de uma tag do Faro'), {
      timeout: 5000,
    });
    expect(error()).toContain('Esse endereço não é de uma tag do Faro');
    expect(nav.opened).toEqual([]);
  });

  it('digitar de novo limpa o erro', async () => {
    const { submit, error, input, fixture } = await setup();
    await submit('x');
    expect(error()).not.toBe('');
    input.dispatchEvent(new Event('input', { bubbles: true }));
    await fixture.whenStable();
    expect(error()).toBe('');
    expect(input.getAttribute('aria-invalid')).toBeNull();
  });

  it('?codigo= válido navega depois da hidratação', async () => {
    await setup('7K3MQ9XAC');
    expect(nav.opened).toEqual(['7K3MQ9XAC']);
  });

  it('?codigo= inválido mostra a mensagem, mantém o texto e foca o campo', async () => {
    const { error, input } = await setup('7K3MQ9XAD');
    expect(nav.opened).toEqual([]);
    expect(error()).toContain('Esse código não confere');
    expect(input.value).toBe('7K3MQ9XAD');
    expect(document.activeElement).toBe(input);
  });
});
