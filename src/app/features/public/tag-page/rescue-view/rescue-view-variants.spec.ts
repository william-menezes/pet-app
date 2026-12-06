/// <reference types="node" />
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

/**
 * Spec 005 (R3, FR-027): dentro da demonstração da landing a página de resgate tem de seguir a largura da moldura,
 * e não a da janela. Por isso, nestes arquivos, as quebras são `pub-md:` e `pub-xl:`. Um `md:` ou `xl:` solto
 * quebraria a prévia e passaria despercebido na página real.
 */
const FILES = [
  'src/app/features/public/tag-page/rescue-view/rescue-view.html',
  'src/app/shared/shells/public-layout/public-layout.ts',
  'src/app/shared/shells/public-layout/public-footer.ts',
];

/** `md:` ou `xl:` que não são o fim de `pub-md:`/`pub-xl:` (nem de outro prefixo composto). */
const LOOSE = /(^|[^A-Za-z0-9_-])(md|xl):/g;

describe('variantes de largura da página de resgate', () => {
  for (const file of FILES) {
    it(`${file} não tem md: ou xl: soltos`, () => {
      const text = readFileSync(resolve(process.cwd(), file), 'utf8');
      const found = [...text.matchAll(LOOSE)].map((m) => m[2] + ':');
      expect(found).toEqual([]);
    });
  }

  it('o detector reprova md: e xl: soltos e aceita pub-md: e pub-xl:', () => {
    expect('class="md:hidden"'.match(LOOSE)).not.toBeNull();
    expect('a xl:flex-row'.match(LOOSE)).not.toBeNull();
    expect('class="pub-md:hidden pub-xl:block"'.match(LOOSE)).toBeNull();
  });
});
