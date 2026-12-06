import { expect, test, type Page } from '@playwright/test';

/**
 * Revisão 2, item 6 (T038): a demonstração cabe na tela. Mede o celular de exemplo e os controles em quatro
 * janelas. A demonstração não é a única coisa da landing: aqui só se confere a própria seção.
 *
 * - Em toda janela: a moldura visível cabe na altura da janela e dentro da largura; nenhum controle fica fora
 *   da tela (os chips rolam na horizontal dentro do próprio contêiner); a página não rola na horizontal.
 * - A partir de 768 (duas colunas): a seção inteira cabe na altura da janela. No celular (uma coluna) a seção é
 *   mais alta que a tela por desenho: título, chips, a prévia (até 70svh), nome e ação não cabem juntos.
 */

const WINDOWS = [
  { name: '390x844', width: 390, height: 844, wholeSection: false },
  { name: '768x1024', width: 768, height: 1024, wholeSection: true },
  { name: '1024x768', width: 1024, height: 768, wholeSection: true },
  { name: '1440x900', width: 1440, height: 900, wholeSection: true },
] as const;

const CONTROLS = [
  'landing-demo-toggle-whatsapp',
  'landing-demo-toggle-phone',
  'landing-demo-toggle-temperament',
  'landing-demo-toggle-care',
  'landing-demo-toggle-lost',
  'landing-demo-name',
  'landing-demo-cta',
] as const;

async function open(page: Page): Promise<void> {
  await page.goto('/');
  await expect(page.locator('.landing-root')).toHaveAttribute('data-reveal', 'on');
  // Os itens da seção revelam ao entrar na tela: já abre a seção para as medidas valerem.
  await page.getByTestId('landing-demo').scrollIntoViewIfNeeded();
}

for (const win of WINDOWS) {
  test.describe(`demonstração cabe em ${win.name}`, () => {
    test.use({ viewport: { width: win.width, height: win.height } });

    test('moldura, seção e controles', async ({ page }) => {
      await open(page);
      const section = page.getByTestId('landing-demo');
      const stage = page.getByTestId('landing-demo-stage');

      const frame = await stage.boundingBox();
      expect(frame, 'a moldura existe').not.toBeNull();
      expect(frame!.height).toBeLessThanOrEqual(win.height);
      expect(frame!.x).toBeGreaterThanOrEqual(0);
      expect(frame!.x + frame!.width).toBeLessThanOrEqual(win.width);
      // Mantém a proporção do aparelho (414 x 824).
      expect(frame!.width / frame!.height).toBeCloseTo(414 / 824, 2);
      if (win.width < 768) expect(frame!.height).toBeLessThanOrEqual(win.height * 0.7 + 1);

      const box = await section.boundingBox();
      if (win.wholeSection) expect(box!.height).toBeLessThanOrEqual(win.height);

      for (const id of CONTROLS) {
        const control = page.getByTestId(id);
        await control.scrollIntoViewIfNeeded();
        const b = await control.boundingBox();
        expect(b, `${id} existe`).not.toBeNull();
        expect(b!.x, `${id} dentro da largura`).toBeGreaterThanOrEqual(-0.5);
        expect(b!.x + b!.width, `${id} dentro da largura`).toBeLessThanOrEqual(win.width + 0.5);
        expect(b!.y, `${id} dentro da altura`).toBeGreaterThanOrEqual(-0.5);
        expect(b!.y + b!.height, `${id} dentro da altura`).toBeLessThanOrEqual(win.height + 0.5);
      }

      const overflowX = await page.evaluate(
        () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
      );
      expect(overflowX).toBeLessThanOrEqual(0);
    });

    test('a escala não altera o tamanho da prévia: ela renderiza em 390 px', async ({ page }) => {
      await open(page);
      const inner = await page
        .getByTestId('landing-demo-frame')
        .locator('[inert]')
        .evaluate((el) => el.clientWidth);
      expect(Math.round(inner)).toBe(390);
    });
  });
}
