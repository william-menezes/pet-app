import { isValid, normalize } from '../../../../core/tag-code/tag-code';

/** Resultado do analisador do campo do código (data-model.md, CodeEntryResult). */
export type CodeEntryResult =
  | { ok: true; code: string }
  | { ok: false; reason: 'empty' | 'format' | 'check' | 'url' };

/** `codeFromQr` de `core/tag-code/qr-payload`: endereço da etiqueta para o código, ou `null`. */
export type CodeFromQr = (text: string) => string | null;

const ALPHABET_9 = /^[0-9A-HJKMNP-TV-Z]{9}$/;
const HAS_SCHEME = /^[a-z][a-z0-9+.-]*:\/\//i;

/** O texto parece um endereço (tem `/` ou `.`) e precisa de `codeFromQr`. */
export function looksLikeAddress(raw: string): boolean {
  return /[/.]/.test(raw.trim());
}

/**
 * Lê o que a pessoa digitou ou colou. Nada do contrato do código é reimplementado aqui: o texto passa por
 * `normalize`/`isValid` (ou por `codeFromQr`, quando parece um endereço).
 *
 * - vazio: `empty`;
 * - tem `/` ou `.`: é tratado como endereço (acrescenta `https://` se faltar); só vale `tagfaro.com.br/<código>`.
 *   `fromQr` é injetado porque o fecho estático da página pública não pode conter `qr-payload` (check:bundle,
 *   003 T072): o componente o carrega sob demanda, só quando alguém cola um endereço. Sem `fromQr`, endereço é `url`;
 * - senão: 9 caracteres do alfabeto com o dígito certo, ou `format` (tamanho ou caractere) e `check` (dígito).
 */
export function parseCodeEntry(raw: string, fromQr?: CodeFromQr): CodeEntryResult {
  const text = raw.trim();
  if (text === '') return { ok: false, reason: 'empty' };

  if (looksLikeAddress(text)) {
    const code = fromQr?.(HAS_SCHEME.test(text) ? text : `https://${text}`) ?? null;
    return code === null ? { ok: false, reason: 'url' } : { ok: true, code };
  }

  const code = normalize(text);
  if (!ALPHABET_9.test(code)) return { ok: false, reason: 'format' };
  return isValid(code) ? { ok: true, code } : { ok: false, reason: 'check' };
}
