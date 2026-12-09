import { checkDigit } from '../../../../core/tag-code/tag-code';

import { codeFromQr } from '../../../../core/tag-code/qr-payload';
import { parseCodeEntry as parse } from './code-entry.parse';

const parseCodeEntry = (raw: string) => parse(raw, codeFromQr);

describe('parseCodeEntry', () => {
  it('sem codeFromQr, endereço não é aceito', () => {
    expect(parse('tagfaro.com.br/7K3MQ9XAC')).toEqual({ ok: false, reason: 'url' });
  });

  const ok = { ok: true, code: '7K3MQ9XAC' };

  it('vazio ou só espaços', () => {
    expect(parseCodeEntry('')).toEqual({ ok: false, reason: 'empty' });
    expect(parseCodeEntry('   ')).toEqual({ ok: false, reason: 'empty' });
  });

  it('minúsculas, hífens e espaços', () => {
    expect(parseCodeEntry('7K3M-Q9XA-C')).toEqual(ok);
    expect(parseCodeEntry('7k3m q9xa c')).toEqual(ok);
    expect(parseCodeEntry('  7k3mq9xac  ')).toEqual(ok);
  });

  it('O, I e L são lidos como 0, 1 e 1', () => {
    const digit = checkDigit('01101ZZ0');
    const expected = { ok: true, code: `01101ZZ0${digit}` };
    expect(parseCodeEntry(`OIL01ZZO${digit}`)).toEqual(expected);
    expect(parseCodeEntry(`oil01zzo-${digit.toLowerCase()}`)).toEqual(expected);
  });

  it('8 e 10 caracteres', () => {
    expect(parseCodeEntry('7K3MQ9XA')).toEqual({ ok: false, reason: 'format' });
    expect(parseCodeEntry('7K3MQ9XACX')).toEqual({ ok: false, reason: 'format' });
  });

  it('caractere fora do alfabeto', () => {
    expect(parseCodeEntry('7K3MQ9XA#')).toEqual({ ok: false, reason: 'format' });
    expect(parseCodeEntry('7K3MQ9XAU')).toEqual({ ok: false, reason: 'format' });
  });

  it('dígito errado', () => {
    expect(parseCodeEntry('7K3MQ9XAD')).toEqual({ ok: false, reason: 'check' });
  });

  it('endereço com e sem https://', () => {
    expect(parseCodeEntry('https://tagfaro.com.br/7K3M-Q9XA-C')).toEqual(ok);
    expect(parseCodeEntry('tagfaro.com.br/7K3MQ9XAC')).toEqual(ok);
    expect(parseCodeEntry('HTTPS://TAGFARO.COM.BR/7K3MQ9XAC')).toEqual(ok);
  });

  it('endereço com dígito errado, de outro domínio ou com http', () => {
    expect(parseCodeEntry('https://tagfaro.com.br/7K3MQ9XAD')).toEqual({
      ok: false,
      reason: 'url',
    });
    expect(parseCodeEntry('https://exemplo.com/7K3MQ9XAC')).toEqual({ ok: false, reason: 'url' });
    expect(parseCodeEntry('http://tagfaro.com.br/7K3MQ9XAC')).toEqual({ ok: false, reason: 'url' });
  });

  it('dois segmentos', () => {
    expect(parseCodeEntry('https://tagfaro.com.br/7K3MQ9XAC/extra')).toEqual({
      ok: false,
      reason: 'url',
    });
  });

  it('entrada de 80 caracteres', () => {
    expect(parseCodeEntry('7'.repeat(80))).toEqual({ ok: false, reason: 'format' });
    expect(parseCodeEntry(`tagfaro.com.br/${'A'.repeat(65)}`)).toEqual({
      ok: false,
      reason: 'url',
    });
  });
});
