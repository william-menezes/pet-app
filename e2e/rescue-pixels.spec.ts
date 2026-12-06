import { test, expect, type Page } from '@playwright/test';

/**
 * Rede de proteção da página de resgate (FR-027, Princípio I; contracts/rescue-view-embedding.contract.md §4).
 *
 * Seis estados da página da tag (galeria de desenvolvimento, perfis fixos) e `/legal/termos`, em 390, 768 e 1440 px,
 * página inteira, diferença zero. As referências (`rescue-pixels.spec.ts-snapshots/`) são da plataforma local e ficam
 * versionadas; foram gravadas ANTES da troca de classes da T021. O CI não roda `e2e/`.
 *
 * Gravar de novo (só com aprovação, a referência é o contrato): `npx playwright test e2e/rescue-pixels.spec.ts --update-snapshots`.
 */
const WIDTHS = [
  { name: '390', width: 390, height: 844 },
  { name: '768', width: 768, height: 1024 },
  { name: '1440', width: 1440, height: 900 },
] as const;

const PAGES = [
  { name: 'rescue', path: '/dev/ui/public/rescue/rescue' },
  { name: 'lost', path: '/dev/ui/public/rescue/lost' },
  { name: 'no-photo', path: '/dev/ui/public/rescue/no-photo' },
  { name: 'owner', path: '/dev/ui/public/rescue/owner' },
  { name: 'not-activated', path: '/dev/ui/public/rescue/not-activated' },
  { name: 'not-found', path: '/dev/ui/public/rescue/not-found' },
  { name: 'terms', path: '/legal/termos' },
] as const;

test.use({ reducedMotion: 'reduce', colorScheme: 'light', locale: 'pt-BR', timezoneId: 'America/Sao_Paulo' });

async function settle(page: Page): Promise<void> {
  await page.evaluate(async () => {
    await document.fonts.ready;
    await Promise.all(
      Array.from(document.images).map(async (img) => {
        if (img.loading === 'lazy') img.loading = 'eager';
        try {
          await img.decode();
        } catch {
          // imagem quebrada: o screenshot vai acusar a diferença
        }
      }),
    );
  });
  await page.waitForLoadState('networkidle');
  // Dois quadros, para o layout assentar depois das fontes e das imagens.
  await page.evaluate(() => new Promise<void>((resolve) => requestAnimationFrame(() => requestAnimationFrame(() => resolve()))));
}

for (const { name: pageName, path } of PAGES) {
  for (const { name: widthName, width, height } of WIDTHS) {
    test(`pixels: ${pageName} em ${widthName}px`, async ({ page }) => {
      await page.setViewportSize({ width, height });
      // A página é renderizada no servidor em dev: espera a hidratação para não capturar o meio da troca.
      const hydrated = page.waitForEvent('console', (message) => message.text().includes('Angular hydrated'), { timeout: 15_000 }).catch(() => null);
      await page.goto(path, { waitUntil: 'load' });
      await hydrated;
      await settle(page);
      await expect(page).toHaveScreenshot(`${pageName}-${widthName}.png`, {
        fullPage: true,
        animations: 'disabled',
        caret: 'hide',
        scale: 'css',
        maxDiffPixels: 0,
        threshold: 0,
      });
    });
  }
}
