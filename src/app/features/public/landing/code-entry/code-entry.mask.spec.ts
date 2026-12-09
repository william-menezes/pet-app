import { maskCode } from './code-entry.mask';

describe('maskCode', () => {
  it('agrupa 4-4-1, em maiúsculas', () => {
    expect(maskCode('7k3m', 4).value).toBe('7K3M');
    expect(maskCode('7k3mq', 5).value).toBe('7K3M-Q');
    expect(maskCode('7k3mq9xac', 9).value).toBe('7K3M-Q9XA-C');
  });

  it('colar o código com espaços ou hífens fora do lugar arruma a máscara', () => {
    expect(maskCode('7k3m q9xa c', 11).value).toBe('7K3M-Q9XA-C');
    expect(maskCode('7K-3MQ9-XAC', 11).value).toBe('7K3M-Q9XA-C');
  });

  it('endereço e qualquer texto com / . : ficam como estão', () => {
    const url = 'https://tagfaro.com.br/7K3M-Q9XA-C';
    expect(maskCode(url, url.length)).toEqual({ value: url, caret: url.length });
    expect(maskCode('tagfaro.com.br/7k3mq9xac', 5).value).toBe('tagfaro.com.br/7k3mq9xac');
  });

  it('não corta o que passa de 9 caracteres', () => {
    expect(maskCode('7K3MQ9XACZZ', 11).value).toBe('7K3M-Q9XA-CZZ');
  });

  it('o cursor atravessa o hífen ao digitar o 4º caractere', () => {
    // "7K3MQ" digitado: o cursor fica depois do Q, no valor formatado "7K3M-Q".
    expect(maskCode('7K3MQ', 5)).toEqual({ value: '7K3M-Q', caret: 6 });
    // Digitou o 4º caractere: o cursor ainda não vê o hífen (ele só aparece com o 5º).
    expect(maskCode('7K3M', 4)).toEqual({ value: '7K3M', caret: 4 });
  });

  it('digitar no meio mantém o cursor depois do que foi digitado', () => {
    // Valor "7K3M-Q9XA-C", digitou "Z" depois do 2º caractere: raw "7KZ3M-Q9XA-C", cursor 3.
    expect(maskCode('7KZ3M-Q9XA-C', 3)).toEqual({ value: '7KZ3-MQ9X-AC', caret: 3 });
  });

  it('ao apagar, o cursor não atravessa o hífen', () => {
    // "7K3M-Q9" com o cursor logo depois do M (apagou o hífen e o Q ficou colado): fica antes do hífen.
    expect(maskCode('7K3MQ9', 4, false)).toEqual({ value: '7K3M-Q9', caret: 4 });
  });
});
