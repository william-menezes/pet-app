/**
 * Máscara de exibição `XXXX-XXXX-X` do campo do código (T041). Só mexe no que a pessoa vê: o analisador
 * (`parseCodeEntry`) continua recebendo o texto do campo e normaliza por conta própria.
 *
 * - Só formata o que parece um código: letras, números, espaço e hífen. Qualquer outro caractere (`/`, `.`, `:`)
 *   indica um endereço colado e o texto fica como está.
 * - Maiúsculas; espaços e hífens viram os hífens da máscara (4-4-resto). Mais de 9 caracteres não são cortados:
 *   o erro "não confere" explica.
 */
export interface MaskedValue {
  readonly value: string;
  /** Posição do cursor no valor formatado. */
  readonly caret: number;
}

const CODE_LIKE = /^[A-Za-z0-9\s-]*$/;
const SEPARATORS = /[\s-]/g;

function group(chars: string): string {
  const parts = [chars.slice(0, 4), chars.slice(4, 8), chars.slice(8)].filter((p) => p !== '');
  return parts.join('-');
}

/**
 * Formata `raw`; `caret` é a posição do cursor em `raw`. Texto que não parece código volta intacto. `forward` é falso
 * ao apagar: o cursor não atravessa o hífen, senão o apagar nunca passaria dele.
 */
export function maskCode(raw: string, caret: number, forward = true): MaskedValue {
  if (!CODE_LIKE.test(raw)) return { value: raw, caret };

  const before = raw.slice(0, caret).replace(SEPARATORS, '').length;
  const chars = raw.replace(SEPARATORS, '').toUpperCase();
  const value = group(chars);

  // O cursor fica depois do mesmo número de caracteres do código que já estavam à sua esquerda.
  let seen = 0;
  let position = 0;
  while (position < value.length && seen < before) {
    if (value[position] !== '-') seen++;
    position++;
  }
  // Se o próximo for o hífen da máscara, o cursor o atravessa (quem digitou o 4º caractere segue para o 5º).
  if (position < value.length && value[position] === '-' && seen === before && before > 0 && forward) position++;
  return { value, caret: position };
}
