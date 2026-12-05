import { expect, test, type Page } from '@playwright/test';

/**
 * E2E da landing (`/`), spec 005. Um `test.describe` por história, para as próximas tarefas
 * acrescentarem o seu bloco sem mexer nos outros:
 *   - US1 (T015): este bloco.
 *   - US2 (T018): campo do código.
 *   - US3 (T024): demonstração.
 *   - US4 (T026): perguntas.
 *
 * Roda no dev server (`playwright.config.ts`). O vídeo da primeira tela só liga depois da hidratação, então
 * os testes esperam `data-reveal="on"` (movimento permitido) ou `data-motion="reduced"` na raiz.
 */

const VIEWPORTS = [
  { name: 'celular 390', width: 390, height: 844 },
  { name: 'tablet 768', width: 768, height: 1024 },
  { name: 'desktop 1440', width: 1440, height: 900 },
] as const;

const ROOT = '.landing-root';

/** Hidratou com movimento permitido (`LandingMotion.init` rodou). */
async function waitHydrated(page: Page): Promise<void> {
  await expect(page.locator(ROOT)).toHaveAttribute('data-reveal', 'on');
}

/** Erros de console e de página, acumulados desde a chamada. */
function collectErrors(page: Page): string[] {
  const errors: string[] = [];
  page.on('console', (msg) => {
    if (msg.type() === 'error') errors.push(`console: ${msg.text()}`);
  });
  page.on('pageerror', (err) => errors.push(`pageerror: ${err.message}`));
  return errors;
}

for (const vp of VIEWPORTS) {
  test.describe(`landing US1 · ${vp.name}`, () => {
    test.use({ viewport: { width: vp.width, height: vp.height } });

    test('cabeçalho: "Entrar" leva a /auth/login', async ({ page }) => {
      await page.goto('/');
      await waitHydrated(page);
      await page.getByTestId('landing-header-login').click();
      await expect(page).toHaveURL(/\/auth\/login$/);
    });

    test('cabeçalho: links das âncoras só a partir de md', async ({ page }) => {
      await page.goto('/');
      await waitHydrated(page);
      const links = ['landing-nav-how', 'landing-nav-why', 'landing-nav-faq'];
      for (const id of links) {
        if (vp.width >= 768) await expect(page.getByTestId(id)).toBeVisible();
        else await expect(page.getByTestId(id)).toBeHidden();
      }
    });

    test('quatro (hoje três) "Quero a tag": clicar não navega, não muda a URL e não gera erro', async ({
      page,
    }) => {
      const errors = collectErrors(page);
      await page.goto('/');
      await waitHydrated(page);
      const urlBefore = page.url();
      let navigations = 0;
      page.on('framenavigated', (frame) => {
        if (frame === page.mainFrame()) navigations++;
      });

      // TODO(T024): a demonstração (US3) traz o quarto botão, `landing-demo-cta`. Acrescentar aqui.
      const ids = ['landing-header-cta', 'landing-hero-cta', 'landing-final-cta'];
      // Todo botão com `data-cta` tem de estar na lista (nenhum "Quero a tag" fica sem teste).
      await expect(page.locator('[data-cta="quero-a-tag"]')).toHaveCount(ids.length);

      for (const id of ids) {
        const cta = page.getByTestId(id);
        await expect(cta).toHaveAttribute('data-cta', 'quero-a-tag');
        await expect(cta).toHaveJSProperty('tagName', 'BUTTON');
        await expect(cta).toHaveAttribute('type', 'button');
        await cta.scrollIntoViewIfNeeded();
        await cta.click();
        expect(page.url()).toBe(urlBefore);
      }
      expect(navigations).toBe(0);
      expect(errors).toEqual([]);
    });

    test('sombra do cabeçalho aparece ao rolar e some no topo', async ({ page }) => {
      await page.goto('/');
      await waitHydrated(page);
      const header = page.getByTestId('landing-header');
      const shadow = () => header.evaluate((el) => getComputedStyle(el).boxShadow);
      expect(await shadow()).toBe('none');

      await page.evaluate(() => window.scrollTo(0, 800));
      await expect.poll(shadow).not.toBe('none');
      // O cabeçalho é fixo: continua colado no topo da janela.
      const box = await header.boundingBox();
      expect(box?.y).toBeLessThanOrEqual(1);

      await page.evaluate(() => window.scrollTo(0, 0));
      await expect.poll(shadow).toBe('none');
    });

    test('links da primeira tela levam às âncoras', async ({ page }) => {
      await page.goto('/');
      await waitHydrated(page);
      await page.getByTestId('landing-hero-how').click();
      await expect(page).toHaveURL(/#demonstracao$/);
      await page.evaluate(() => window.scrollTo(0, 0));
      await page.getByTestId('landing-hero-code-link').click();
      await expect(page).toHaveURL(/#achou-um-pet$/);
    });

    test('texto visível não promete preço, assinatura, NFC, depoimento', async ({ page }) => {
      await page.goto('/');
      await waitHydrated(page);
      const text = await page.locator('body').innerText();
      expect(text.length).toBeGreaterThan(200);
      expect(text).not.toMatch(/R\$/);
      expect(text).not.toMatch(/mensalidade/i);
      expect(text).not.toMatch(/assinatura/i);
      expect(text).not.toMatch(/\bNFC\b/);
      expect(text).not.toMatch(/depoimento/i);
      // TODO(T026): a pergunta "A tag tem GPS?" entra na fase US4 e nega o GPS; aí a regra vira
      // "GPS só dentro das perguntas". Hoje a página inteira não pode falar de GPS.
      // expect(text).not.toMatch(/\bGPS\b/);
      expect(text).not.toMatch(/\bGPS\b/);
    });
  });
}

// Âncoras do cabeçalho: só existem a partir de `md`.
for (const vp of VIEWPORTS.filter((v) => v.width >= 768)) {
  test.describe(`landing US1 âncoras · ${vp.name}`, () => {
    test.use({ viewport: { width: vp.width, height: vp.height } });

    const anchors = [
      { nav: 'landing-nav-how', id: 'demonstracao' },
      { nav: 'landing-nav-why', id: 'por-que' },
      { nav: 'landing-nav-faq', id: 'perguntas' },
    ];

    for (const { nav, id } of anchors) {
      test(`${nav} leva a #${id} com o título abaixo do cabeçalho fixo`, async ({ page }) => {
        await page.goto('/');
        await waitHydrated(page);
        await page.getByTestId(nav).click();
        await expect(page).toHaveURL(new RegExp(`#${id}$`));

        const header = page.getByTestId('landing-header');
        const section = page.locator(`#${id}`);
        const heading = section.locator('h2').first();
        // As seções da demonstração (US3) e das perguntas (US4) ainda estão vazias (altura zero): sem título
        // para conferir, e a página pode não rolar até o topo delas.
        // TODO(T024, T026): quando existirem, remover este desvio e exigir título e posição.
        if ((await heading.count()) === 0) {
          expect(['demonstracao', 'perguntas']).toContain(id);
          return;
        }

        // Espera a rolagem (possivelmente suave) assentar.
        await expect
          .poll(async () => (await section.boundingBox())?.y ?? 9999, { timeout: 5000 })
          .toBeLessThan(200);
        const hbox = (await header.boundingBox())!;
        const headerBottom = hbox.y + hbox.height;
        // scroll-margin-top: a seção para logo abaixo do cabeçalho, não atrás dele.
        expect((await section.boundingBox())!.y).toBeGreaterThanOrEqual(headerBottom - 1);
        await expect(heading).toBeInViewport();
        expect((await heading.boundingBox())!.y).toBeGreaterThanOrEqual(headerBottom - 1);
      });
    }
  });
}

test.describe('landing US1 · primeira tela (390×844)', () => {
  test.use({ viewport: { width: 390, height: 844 } });

  test('título, subtítulo, "Quero a tag", "Ver como funciona" e o atalho do código cabem sem rolar', async ({
    page,
  }) => {
    await page.goto('/');
    await waitHydrated(page);
    const hero = page.getByTestId('landing-hero');
    const targets = [
      page.getByTestId('landing-hero-title'),
      hero.locator('p').first(),
      page.getByTestId('landing-hero-cta'),
      page.getByTestId('landing-hero-how'),
      page.getByTestId('landing-hero-code-link'),
    ];
    for (const target of targets) {
      await expect(target).toBeVisible();
      await expect(target).toBeInViewport({ ratio: 1 });
    }
    expect(await page.evaluate(() => window.scrollY)).toBe(0);
  });
});

for (const vp of VIEWPORTS) {
  test.describe(`landing US1 vídeo · ${vp.name}`, () => {
    test.use({ viewport: { width: vp.width, height: vp.height } });

    test('o vídeo toca no dev server e pausa e retoma pelo botão', async ({ page }) => {
      await page.goto('/');
      await waitHydrated(page);
      const toggle = page.getByTestId('landing-hero-video-toggle');
      // O botão só existe depois do evento `playing`.
      await expect(toggle).toBeVisible({ timeout: 15_000 });
      const video = page.getByTestId('landing-hero-video');
      const paused = () => video.evaluate((v: HTMLVideoElement) => v.paused);
      expect(await paused()).toBe(false);
      await expect(toggle).toHaveAttribute('aria-pressed', 'false');
      await expect(toggle).toContainText('Pausar vídeo');

      await toggle.click();
      await expect(toggle).toHaveAttribute('aria-pressed', 'true');
      await expect(toggle).toContainText('Retomar vídeo');
      await expect.poll(paused).toBe(true);
      const t1 = await video.evaluate((v: HTMLVideoElement) => v.currentTime);
      await page.waitForTimeout(400);
      expect(await video.evaluate((v: HTMLVideoElement) => v.currentTime)).toBe(t1);

      await toggle.click();
      await expect(toggle).toHaveAttribute('aria-pressed', 'false');
      await expect.poll(paused).toBe(false);
      await expect
        .poll(() => video.evaluate((v: HTMLVideoElement) => v.currentTime), { timeout: 5000 })
        .toBeGreaterThan(t1);
    });

    test('o botão de pausar animações para e retoma a faixa', async ({ page }) => {
      await page.goto('/');
      await waitHydrated(page);
      const track = page.locator('.landing-marquee-track');
      const state = () => track.evaluate((el) => getComputedStyle(el).animationPlayState);
      // Tira o ponteiro de cima da faixa (hover também pausa).
      await page.mouse.move(vp.width / 2, vp.height - 5);
      await expect.poll(state).toBe('running');
      await page.getByTestId('landing-motion-toggle').click();
      await expect(page.locator(ROOT)).toHaveAttribute('data-motion', 'paused');
      await expect(page.getByTestId('landing-motion-toggle')).toHaveAttribute(
        'aria-pressed',
        'true',
      );
      await expect.poll(state).toBe('paused');
      await page.getByTestId('landing-motion-toggle').click();
      // O botão focado também pausa a faixa (`:focus-within`, de propósito): tira o foco e o ponteiro.
      await page.evaluate(() => (document.activeElement as HTMLElement | null)?.blur());
      await page.mouse.move(vp.width / 2, vp.height - 5);
      await expect(page.locator(ROOT)).toHaveAttribute('data-motion', 'on');
      await expect.poll(state).toBe('running');
    });

    test('a requisição do vídeo só começa depois de a imagem da primeira tela carregar', async ({
      page,
    }) => {
      const events: string[] = [];
      page.on('request', (req) => {
        if (/\/landing\/hero-loop-/.test(req.url())) events.push('video-start');
      });
      page.on('requestfinished', (req) => {
        if (/\/landing\/hero-poster-/.test(req.url())) events.push('poster-done');
      });
      page.on('requestfailed', (req) => {
        if (/\/landing\/hero-poster-/.test(req.url())) events.push('poster-done');
      });
      await page.goto('/');
      await waitHydrated(page);
      await expect(page.getByTestId('landing-hero-video-toggle')).toBeVisible({ timeout: 15_000 });
      expect(events).toContain('poster-done');
      expect(events).toContain('video-start');
      expect(events.indexOf('poster-done')).toBeLessThan(events.indexOf('video-start'));
      // Sem `src` nem `autoplay` no HTML servido.
      const raw = await (await page.request.get('/')).text();
      expect(raw).not.toMatch(/<video[^>]*\b(src|autoplay)\b/);
    });
  });
}

for (const vp of VIEWPORTS) {
  test.describe(`landing US1 reduzir movimento · ${vp.name}`, () => {
    test.use({ viewport: { width: vp.width, height: vp.height } });

    test('nenhuma requisição de vídeo, nenhuma fonte no DOM e a faixa parada', async ({ page }) => {
      const videoRequests: string[] = [];
      page.on('request', (req) => {
        if (/\/landing\/hero-loop-|\.(mp4|webm)(\?|$)/.test(req.url())) {
          videoRequests.push(req.url());
        }
      });
      await page.emulateMedia({ reducedMotion: 'reduce' });
      await page.goto('/');
      // Hidratou e leu a preferência.
      await expect(page.locator(ROOT)).toHaveAttribute('data-motion', 'reduced');
      await page.waitForLoadState('networkidle');
      // Dá tempo de um vídeo (indevido) começar depois da hidratação.
      await page.waitForTimeout(1500);

      expect(videoRequests).toEqual([]);
      await expect(page.locator('[data-testid="landing-hero-video"] source')).toHaveCount(0);
      expect(
        await page
          .getByTestId('landing-hero-video')
          .evaluate((v: HTMLVideoElement) => v.currentSrc === '' && !v.hasAttribute('src')),
      ).toBe(true);
      await expect(page.getByTestId('landing-hero-video-toggle')).toHaveCount(0);

      // Faixa parada: sem animação, sem botão de pausa e sem as cópias.
      const track = page.locator('.landing-marquee-track');
      expect(await track.evaluate((el) => getComputedStyle(el).animationName)).toBe('none');
      await expect(page.getByTestId('landing-motion-toggle')).toBeHidden();
      // A imagem da primeira tela continua lá.
      await expect(page.getByTestId('landing-hero-poster')).toBeVisible();
    });
  });
}

// ---------------------------------------------------------------------------------------------------------
// US2 (T018): campo do código.
test.describe('landing US2 · campo do código', () => {
  // TODO(T018)
});

// US3 (T024): demonstração ao vivo.
test.describe('landing US3 · demonstração', () => {
  // TODO(T024)
});

// US4 (T026): perguntas frequentes.
test.describe('landing US4 · perguntas', () => {
  // TODO(T026)
});
