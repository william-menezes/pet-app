import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Locator, type Page } from '@playwright/test';

/**
 * E2E da landing (`/`), spec 005, já na estrutura da Revisão 2. Um `test.describe` por tema:
 *   - US1 (T015, T042): estrutura, cabeçalho, menu do celular, vídeo, botões para criar conta, textos.
 *   - US2 (T018): campo do código (agora na faixa clara "Achou um pet?", depois da chamada final).
 *   - US3 (T024): demonstração.
 *   - US4 (T026): perguntas.
 *   - Revisão 2: ordem das seções, planos, rolagem horizontal, placeholders, a11y.
 *
 * Roda contra o servidor de produção local ou o dev server (`baseURL` do Playwright). O vídeo da primeira tela só
 * liga depois da hidratação, então os testes esperam `data-reveal="on"` (movimento permitido) ou
 * `data-motion="reduced"` na raiz.
 */

const VIEWPORTS = [
  { name: 'celular 390', width: 390, height: 844 },
  { name: 'tablet 768', width: 768, height: 1024 },
  { name: 'desktop 1024', width: 1024, height: 768 },
  { name: 'desktop 1440', width: 1440, height: 900 },
] as const;
/** O cabeçalho completo (links, "Achei um pet", "Entrar") só existe de `lg` (1024) em diante. */
const DESKTOP_HEADER_MIN = 1024;
const SIDES = VIEWPORTS.filter((v) => v.width === 390 || v.width === 1440);

const ROOT = '.landing-root';

/** Hidratou com movimento permitido (`LandingMotion.init` rodou). */
async function waitHydrated(page: Page): Promise<void> {
  await expect(page.locator(ROOT)).toHaveAttribute('data-reveal', 'on');
}

/** Espera a rolagem (possivelmente suave) assentar: `scrollY` igual em três leituras seguidas. */
async function settleScroll(page: Page): Promise<void> {
  let same = 0;
  let last = -1;
  for (let i = 0; i < 60 && same < 3; i++) {
    const y = await page.evaluate(() => Math.round(window.scrollY));
    same = y === last ? same + 1 : 0;
    last = y;
    await page.waitForTimeout(100);
  }
}

/** Rola a página inteira aos poucos, para a revelação ao rolar mostrar tudo, e volta ao topo. */
async function revealAll(page: Page): Promise<void> {
  const step = await page.evaluate(() => window.innerHeight * 0.8);
  const height = await page.evaluate(() => document.documentElement.scrollHeight);
  for (let y = 0; y < height; y += step) {
    await page.evaluate((top) => window.scrollTo({ top, behavior: 'instant' }), y);
    await page.waitForTimeout(60);
  }
  await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }));
  await page.waitForTimeout(150);
}

/**
 * "GPS" só pode aparecer dentro de uma pergunta frequente cuja resposta começa com "Não" (a tag não tem GPS).
 * Confere o texto do DOM inteiro (respostas fechadas incluídas) e o texto visível, sem essas perguntas.
 */
async function expectGpsOnlyInFaqNegation(page: Page): Promise<void> {
  const faq = await page.getByTestId('landing-faq-item').evaluateAll((items) =>
    items.map((el) => ({
      all: el.textContent ?? '',
      answer: el.querySelector('p')?.textContent?.trim() ?? '',
    })),
  );
  for (const item of faq) {
    if (/\bGPS\b/.test(item.all)) expect(item.answer).toMatch(/^Não\b/);
  }
  const outside = await page.evaluate(() => {
    const clone = document.body.cloneNode(true) as HTMLElement;
    clone.querySelectorAll('script, style, template, noscript').forEach((n) => n.remove());
    clone.querySelectorAll('[data-testid="landing-faq-item"]').forEach((d) => {
      if (/^Não\b/.test(d.querySelector('p')?.textContent?.trim() ?? '')) d.remove();
    });
    return clone.textContent ?? '';
  });
  expect(outside).not.toMatch(/\bGPS\b/);
  const visibleOutside = await page.evaluate(() => {
    const keep = Array.from(
      document.querySelectorAll<HTMLElement>('[data-testid="landing-faq-item"]'),
    ).filter((d) => /^Não\b/.test(d.querySelector('p')?.textContent?.trim() ?? ''));
    let text = document.body.innerText;
    for (const d of keep) text = text.replace(d.innerText, '');
    return text;
  });
  expect(visibleOutside).not.toMatch(/\bGPS\b/);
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

const header = (page: Page) => page.getByTestId('landing-header');
const menuToggle = (page: Page) => page.getByTestId('landing-header-menu-toggle');
const menuList = (page: Page) => page.getByTestId('landing-header-menu-list');
const menuOpen = (page: Page) =>
  page.getByTestId('landing-header-menu').evaluate((d: HTMLDetailsElement) => d.open);

async function headerBottom(page: Page): Promise<number> {
  const box = (await header(page).boundingBox())!;
  return box.y + box.height;
}

// ---------------------------------------------------------------------------------------------------------
// Ordem das seções (Revisão 2, item 3).
const SECTION_ORDER = [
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
] as const;

for (const vp of VIEWPORTS) {
  test.describe(`landing estrutura · ${vp.name}`, () => {
    test.use({ viewport: { width: vp.width, height: vp.height } });

    test('as seções aparecem na ordem da revisão, no DOM e de cima para baixo', async ({
      page,
    }) => {
      await page.goto('/');
      await waitHydrated(page);
      const info = await page.evaluate(
        (ids) => {
          const els = ids.map((id) => document.querySelector(`[data-testid="${id}"]`));
          return {
            missing: ids.filter((_, i) => !els[i]),
            domOrder: els.every(
              (el, i) =>
                i === 0 ||
                !!(els[i - 1]!.compareDocumentPosition(el!) & Node.DOCUMENT_POSITION_FOLLOWING),
            ),
            tops: els.map((el) => Math.round(el!.getBoundingClientRect().top + window.scrollY)),
          };
        },
        SECTION_ORDER as unknown as string[],
      );
      expect(info.missing).toEqual([]);
      expect(info.domOrder).toBe(true);
      // As seções que "sobem" sobre a anterior (margem negativa) ainda começam abaixo do topo da anterior.
      for (let i = 1; i < info.tops.length; i++) {
        expect(
          info.tops[i],
          `${SECTION_ORDER[i]} acima de ${SECTION_ORDER[i - 1]}`,
        ).toBeGreaterThan(info.tops[i - 1]);
      }
    });

    test('a faixa rolante, "Por que o Faro" e o botão de pausar animações não existem mais', async ({
      page,
    }) => {
      await page.goto('/');
      await waitHydrated(page);
      await expect(page.locator('.landing-marquee-track, [class*="landing-marquee"]')).toHaveCount(
        0,
      );
      await expect(page.getByTestId('landing-motion-toggle')).toHaveCount(0);
      await expect(page.getByTestId('landing-nav-why')).toHaveCount(0);
      await expect(page.locator('#por-que, [data-testid^="landing-why-"]')).toHaveCount(0);
      await expect(page.getByText('Pausar animações')).toHaveCount(0);
      await expect(page.getByText('Por que o Faro')).toHaveCount(0);
    });

    test('"Como funciona", "A tag" e o rodapé trazem os textos da revisão', async ({ page }) => {
      await page.goto('/');
      await waitHydrated(page);
      await expect(page.locator('#como-funciona h2')).toHaveText(
        'Três passos até a coleira falar.',
      );
      const steps = page.getByTestId('landing-how-step');
      await expect(steps).toHaveCount(3);
      const stepText = (await steps.allInnerTexts()).join('\n');
      for (const t of ['Ative a tag', 'Escolha o que aparece', 'Quem achar, escaneia']) {
        expect(stepText).toContain(t);
      }

      await expect(page.locator('#a-tag h2')).toHaveText(
        'Pequena na coleira. Fácil para quem acha.',
      );
      const features = page.getByTestId('landing-tag-feature');
      await expect(features).toHaveCount(4);
      const featureText = (await features.allInnerTexts()).join('\n');
      for (const t of [
        'Sem app para quem encontra.',
        'Sem bateria, sem recarga.',
        'Código de reserva.',
        'Aviso a cada leitura.',
      ]) {
        expect(featureText).toContain(t);
      }
      expect(featureText).not.toMatch(/Você escolhe o que aparece/);

      const footer = page.getByTestId('landing-footer');
      const hrefs: [string, string][] = [
        ['landing-footer-how', '#como-funciona'],
        ['landing-footer-plans', '#planos'],
        ['landing-footer-faq', '#perguntas'],
        ['landing-footer-login', '/auth/login'],
        ['landing-footer-found', '#achou-um-pet'],
        ['landing-footer-terms', '/legal/termos'],
        ['landing-footer-privacy', '/legal/privacidade'],
      ];
      for (const [id, href] of hrefs)
        await expect(page.getByTestId(id)).toHaveAttribute('href', href);
      const footerText = (await footer.textContent()) ?? '';
      expect(footerText).toContain('© 2026 Faro');
      expect(footerText).toContain('tagfaro.com.br');
      // Sem contato, redes e CNPJ até `TODO(CONTATO)`/`TODO(REDES)` (FR-009).
      expect(footerText).not.toMatch(/instagram|@|CNPJ|\[E-MAIL\]|\[INSTAGRAM\]|Contato/i);
    });
  });
}

// ---------------------------------------------------------------------------------------------------------
// Cabeçalho e menu do celular (Revisão 2, item 4).
const ANCHORS = [
  { key: 'how', id: 'como-funciona' },
  { key: 'plans', id: 'planos' },
  { key: 'faq', id: 'perguntas' },
  { key: 'found', id: 'achou-um-pet' },
] as const;

for (const vp of VIEWPORTS) {
  const desktop = vp.width >= DESKTOP_HEADER_MIN;
  test.describe(`landing cabeçalho · ${vp.name}`, () => {
    test.use({ viewport: { width: vp.width, height: vp.height } });

    test(
      desktop
        ? 'links completos e botões visíveis; sem botão de menu'
        : 'só logo, "Entrar" e o botão de menu; links e "Quero a tag" escondidos',
      async ({ page }) => {
        await page.goto('/');
        await waitHydrated(page);
        if (desktop) {
          await expect(page.getByTestId('landing-header-cta')).toBeVisible();
          await expect(page.getByTestId('landing-header-cta')).toHaveAttribute(
            'data-cta',
            'quero-a-tag',
          );
          await expect(page.getByTestId('landing-header-login-compact')).toBeHidden();
        } else {
          await expect(page.getByTestId('landing-header-cta')).toBeHidden();
          await expect(page.getByTestId('landing-header-login')).toBeHidden();
          const entrar = page.getByTestId('landing-header-login-compact');
          await expect(entrar).toBeVisible();
          await expect(entrar).toHaveText('Entrar');
          await expect(entrar).toHaveAttribute('href', '/auth/login');
          const entrarBox = (await entrar.boundingBox())!;
          expect(entrarBox.height).toBeGreaterThanOrEqual(44);
          // Contorno, sem lima: o botão principal da página continua sendo o do hero.
          const bg = await entrar.evaluate((el) => getComputedStyle(el).backgroundColor);
          expect(bg).not.toBe('rgb(132, 195, 46)');
          // Cabe na barra: logo, Entrar e menu, sem rolagem horizontal e sem sobrepor o botão de menu.
          const toggleBox = (await menuToggle(page).boundingBox())!;
          expect(entrarBox.x + entrarBox.width).toBeLessThanOrEqual(toggleBox.x + 1);
          const logoBox = (await page.getByTestId('landing-header').locator('a').first().boundingBox())!;
          expect(logoBox.x + logoBox.width).toBeLessThanOrEqual(entrarBox.x + 1);
          expect(
            await page.evaluate(
              () => document.documentElement.scrollWidth <= document.documentElement.clientWidth,
            ),
          ).toBe(true);
        }
        const desktopIds = [
          'landing-nav-how',
          'landing-nav-plans',
          'landing-nav-faq',
          'landing-nav-found',
          'landing-header-login',
        ];
        for (const id of desktopIds) {
          if (desktop) await expect(page.getByTestId(id)).toBeVisible();
          else await expect(page.getByTestId(id)).toBeHidden();
        }
        if (desktop) {
          await expect(menuToggle(page)).toBeHidden();
          // Ordem: logo, Como funciona, Planos, Perguntas, ... Achei um pet, Entrar, Quero a tag.
          const xs = await Promise.all(
            [...desktopIds.slice(0, 4), 'landing-header-login', 'landing-header-cta'].map(
              async (id) => (await page.getByTestId(id).boundingBox())!.x,
            ),
          );
          for (let i = 1; i < xs.length; i++) expect(xs[i]).toBeGreaterThan(xs[i - 1]);
        } else {
          await expect(menuToggle(page)).toBeVisible();
          await expect(menuToggle(page)).toHaveAttribute('aria-label', 'Menu');
          const box = (await menuToggle(page).boundingBox())!;
          expect(box.width).toBeGreaterThanOrEqual(44);
          expect(box.height).toBeGreaterThanOrEqual(44);
          await expect(menuList(page)).toBeHidden();
        }
      },
    );

    for (const { key, id } of ANCHORS) {
      test(`"${key}" leva a #${id} com o título abaixo do cabeçalho fixo`, async ({ page }) => {
        await page.goto('/');
        await waitHydrated(page);
        if (desktop) {
          await page.getByTestId(`landing-nav-${key}`).click();
        } else {
          await menuToggle(page).click();
          await page.getByTestId(`landing-menu-${key}`).click();
        }
        await expect(page).toHaveURL(new RegExp(`#${id}$`));
        await settleScroll(page);

        const section = page.locator(`#${id}`);
        const heading = section.locator('h2').first();
        await expect(heading).toBeVisible();
        await expect(heading).toBeInViewport();
        const bottom = await headerBottom(page);
        expect((await heading.boundingBox())!.y).toBeGreaterThanOrEqual(bottom - 1);
        // Com `scroll-margin-top` a seção para colada no cabeçalho (exceto no fim da página, onde não há mais rolagem).
        const atEnd = await page.evaluate(
          () => window.scrollY >= document.documentElement.scrollHeight - window.innerHeight - 2,
        );
        const top = (await section.boundingBox())!.y;
        expect(top).toBeGreaterThanOrEqual(bottom - 50);
        if (!atEnd) expect(top).toBeLessThanOrEqual(bottom + 50);
      });
    }

    test('"Entrar" leva a /auth/login', async ({ page }) => {
      await page.goto('/');
      await waitHydrated(page);
      if (desktop) {
        await page.getByTestId('landing-header-login').click();
      } else {
        await page.getByTestId('landing-header-login-compact').click();
      }
      await expect(page).toHaveURL(/\/auth\/login$/);
    });

    test('sombra do cabeçalho aparece ao rolar e some no topo', async ({ page }) => {
      await page.goto('/');
      await waitHydrated(page);
      const shadow = () => header(page).evaluate((el) => getComputedStyle(el).boxShadow);
      expect(await shadow()).toBe('none');

      await page.evaluate(() => window.scrollTo(0, 800));
      await expect.poll(shadow).not.toBe('none');
      // O cabeçalho é fixo: continua colado no topo da janela.
      await expect
        .poll(async () => (await header(page).boundingBox())?.y ?? 9999)
        .toBeLessThanOrEqual(1);

      await page.evaluate(() => window.scrollTo(0, 0));
      await expect.poll(shadow).toBe('none');
    });

    test('links da primeira tela levam a #como-funciona e #achou-um-pet', async ({ page }) => {
      await page.goto('/');
      await waitHydrated(page);
      await page.getByTestId('landing-hero-how').click();
      await expect(page).toHaveURL(/#como-funciona$/);
      await settleScroll(page);
      await expect(page.locator('#como-funciona h2')).toBeInViewport();
      await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }));
      await page.getByTestId('landing-hero-code-link').click();
      await expect(page).toHaveURL(/#achou-um-pet$/);
      await settleScroll(page);
      await expect(page.locator('#achou-um-pet h2')).toBeInViewport();
    });
  });
}

// Menu do celular e do tablet (abaixo de `lg`).
for (const vp of VIEWPORTS.filter((v) => v.width < DESKTOP_HEADER_MIN)) {
  test.describe(`landing menu · ${vp.name}`, () => {
    test.use({ viewport: { width: vp.width, height: vp.height } });

    test('abre uma lista abaixo do cabeçalho e empurra o conteúdo, sem camada por cima', async ({
      page,
    }) => {
      await page.goto('/');
      await waitHydrated(page);
      const hero = page.getByTestId('landing-hero');
      const heroBefore = (await hero.boundingBox())!.y;
      expect(await menuOpen(page)).toBe(false);

      await menuToggle(page).click();
      await expect(menuList(page)).toBeVisible();
      expect(await menuOpen(page)).toBe(true);
      for (const key of ['how', 'plans', 'faq', 'found']) {
        await expect(page.getByTestId(`landing-menu-${key}`)).toBeVisible();
      }
      // "Entrar" fica na barra, não na lista.
      await expect(page.getByTestId('landing-menu-login')).toHaveCount(0);
      await expect(menuList(page).locator('a')).toHaveCount(4);

      const listBox = (await menuList(page).boundingBox())!;
      const heroAfter = (await hero.boundingBox())!.y;
      // O conteúdo desceu pelo menos a altura da lista (não ficou coberto) e a lista termina antes da primeira tela.
      expect(listBox.height).toBeGreaterThan(100);
      expect(heroAfter - heroBefore).toBeGreaterThanOrEqual(listBox.height - 2);
      expect(listBox.y + listBox.height).toBeLessThanOrEqual(heroAfter + 1);
      // A lista está abaixo da barra do cabeçalho.
      const bar = (await page.getByTestId('landing-header-login-compact').boundingBox())!;
      expect(listBox.y).toBeGreaterThanOrEqual(bar.y + bar.height - 1);

      // A lista e o `<details>` fazem parte do fluxo: nem `fixed` nem `absolute`.
      const positions = await page.evaluate(() => {
        const details = document.querySelector('[data-testid="landing-header-menu"]')!;
        const list = document.querySelector('[data-testid="landing-header-menu-list"]')!;
        return [details, list].map((el) => getComputedStyle(el).position);
      });
      for (const p of positions) expect(['fixed', 'absolute']).not.toContain(p);
      // Nada por cima do conteúdo: o ponto central do título da primeira tela ainda cai nele.
      const titleBox = (await page.getByTestId('landing-hero-title').boundingBox())!;
      const covered = await page.evaluate(
        ([x, y]) => !document.elementFromPoint(x, y)?.closest('[data-testid="landing-hero"]'),
        [titleBox.x + titleBox.width / 2, titleBox.y + 4],
      );
      expect(covered).toBe(false);
      await expect(page.locator('[role="dialog"], [aria-modal="true"], dialog[open]')).toHaveCount(
        0,
      );
      // Sem camada que escureça a página (backdrop).
      await expect(
        page.locator('body > [class*="backdrop"], body > [class*="overlay"]'),
      ).toHaveCount(0);

      // Tocar de novo no botão fecha e o conteúdo volta ao lugar.
      await menuToggle(page).click();
      expect(await menuOpen(page)).toBe(false);
      expect((await hero.boundingBox())!.y).toBe(heroBefore);
    });

    test('Esc fecha o menu e devolve o foco ao botão (também de dentro da lista)', async ({
      page,
    }) => {
      await page.goto('/');
      await waitHydrated(page);
      await menuToggle(page).click();
      expect(await menuOpen(page)).toBe(true);
      await page.keyboard.press('Escape');
      expect(await menuOpen(page)).toBe(false);
      await expect(menuToggle(page)).toBeFocused();

      await menuToggle(page).click();
      await page.getByTestId('landing-menu-plans').focus();
      await expect(page.getByTestId('landing-menu-plans')).toBeFocused();
      await page.keyboard.press('Escape');
      expect(await menuOpen(page)).toBe(false);
      await expect(menuToggle(page)).toBeFocused();

      // Esc com o menu fechado não faz nada de estranho.
      await page.keyboard.press('Escape');
      expect(await menuOpen(page)).toBe(false);
    });

    test('nada prende o foco: Tab sai da lista para o resto da página', async ({ page }) => {
      await page.goto('/');
      await waitHydrated(page);
      await menuToggle(page).click();
      await page.getByTestId('landing-menu-found').focus();
      await page.keyboard.press('Tab');
      const insideMenu = await page.evaluate(
        () => !!document.activeElement?.closest('[data-testid="landing-header-menu"]'),
      );
      expect(insideMenu).toBe(false);
    });

    test('tocar num link fecha o menu e leva à seção', async ({ page }) => {
      await page.goto('/');
      await waitHydrated(page);
      await menuToggle(page).click();
      await page.getByTestId('landing-menu-faq').click();
      expect(await menuOpen(page)).toBe(false);
      await expect(page).toHaveURL(/#perguntas$/);
      await settleScroll(page);
      await expect(page.locator('#perguntas h2')).toBeInViewport();
      expect((await page.locator('#perguntas h2').boundingBox())!.y).toBeGreaterThanOrEqual(
        (await headerBottom(page)) - 1,
      );
    });
  });
}

test.describe('landing menu · escondido no desktop', () => {
  test.use({ viewport: { width: 1280, height: 800 } });
  test('o botão e a lista não existem para o usuário a partir de lg', async ({ page }) => {
    await page.goto('/');
    await waitHydrated(page);
    await expect(menuToggle(page)).toBeHidden();
    await expect(menuList(page)).toBeHidden();
  });
});

// ---------------------------------------------------------------------------------------------------------
// Botões que levam a criar conta (Revisão 2: "Quero a tag" e "Começar com…").
for (const vp of VIEWPORTS) {
  test.describe(`landing botões para criar conta · ${vp.name}`, () => {
    test.use({ viewport: { width: vp.width, height: vp.height } });

    const desktop = vp.width >= DESKTOP_HEADER_MIN;
    // "Quero a tag" do cabeçalho só existe de lg em diante; abaixo, o cabeçalho tem "Entrar".
    const buttons: [string, string][] = [
      ...(desktop ? ([['landing-header-cta', 'quero-a-tag']] as [string, string][]) : []),
      ['landing-hero-cta', 'quero-a-tag'],
      ['landing-demo-cta', 'quero-a-tag'],
      ['landing-final-cta', 'quero-a-tag'],
      ['landing-plan-cta-essencial', 'comecar-essencial'],
      ['landing-plan-cta-familia', 'comecar-familia'],
    ];

    test('cada "Quero a tag" e "Começar com…" é um link comum para /auth/criar-conta, no HTML servido', async ({
      page,
    }) => {
      const errors = collectErrors(page);
      await page.goto('/');
      await waitHydrated(page);
      // O cabeçalho tem sempre um "Quero a tag" no HTML (escondido abaixo de lg): 6 no total, visíveis 5 ou 6.
      await expect(page.locator('[data-cta="quero-a-tag"]')).toHaveCount(4);
      await expect(page.locator('[data-cta="comecar-essencial"]')).toHaveCount(1);
      await expect(page.locator('[data-cta="comecar-familia"]')).toHaveCount(1);
      await expect(page.locator('[data-cta]')).toHaveCount(6);
      for (const [id, cta] of buttons) {
        const el = page.getByTestId(id);
        await expect(el).toHaveAttribute('data-cta', cta);
        await expect(el).toHaveJSProperty('tagName', 'A');
        await expect(el).toHaveAttribute('href', '/auth/criar-conta');
        await expect(el).not.toHaveAttribute('target', /.*/);
      }
      expect(errors).toEqual([]);
    });

    for (const [id, cta] of buttons) {
      test(`clicar em ${id} (${cta}) leva a /auth/criar-conta`, async ({ page }) => {
        await page.goto('/');
        await waitHydrated(page);
        const el = page.getByTestId(id);
        await el.scrollIntoViewIfNeeded();
        await el.click();
        await page.waitForURL(/\/auth\/criar-conta$/, { timeout: NAV_TIMEOUT });
      });
    }
  });
}

// ---------------------------------------------------------------------------------------------------------
// Primeira tela.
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
    // Botão principal em largura total no celular e título entre 40 e 46 px.
    const { ctaWidth, parentWidth } = await page.getByTestId('landing-hero-cta').evaluate((el) => ({
      ctaWidth: el.getBoundingClientRect().width,
      parentWidth: (el.parentElement as HTMLElement).clientWidth,
    }));
    expect(ctaWidth).toBeGreaterThanOrEqual(parentWidth - 1);
    expect(ctaWidth).toBeGreaterThan(300);
    const fontSize = await page
      .getByTestId('landing-hero-title')
      .evaluate((el) => parseFloat(getComputedStyle(el).fontSize));
    expect(fontSize).toBeGreaterThanOrEqual(40);
    expect(fontSize).toBeLessThanOrEqual(46);
  });
});

for (const vp of VIEWPORTS.filter((v) => v.width > 390)) {
  test.describe(`landing US1 · primeira tela (${vp.name})`, () => {
    test.use({ viewport: { width: vp.width, height: vp.height } });
    test('título e "Quero a tag" aparecem sem rolar', async ({ page }) => {
      await page.goto('/');
      await waitHydrated(page);
      for (const id of ['landing-hero-title', 'landing-hero-cta']) {
        await expect(page.getByTestId(id)).toBeInViewport({ ratio: 1 });
      }
      expect(await page.evaluate(() => window.scrollY)).toBe(0);
    });
  });
}

// ---------------------------------------------------------------------------------------------------------
// Vídeo da primeira tela: 3 voltas e para; controle de 44 px.
const videoOf = (page: Page) => page.getByTestId('landing-hero-video');
const videoToggle = (page: Page) => page.getByTestId('landing-hero-video-toggle');

for (const vp of VIEWPORTS) {
  test.describe(`landing US1 vídeo · ${vp.name}`, () => {
    test.use({ viewport: { width: vp.width, height: vp.height } });

    // DEF-005-01: a partir de `md` a seção "Como funciona" (`-mt-12`, `relative`, depois do hero no DOM) cobre os
    // 48 px de baixo do hero, onde fica o controle do vídeo (`bottom-5`, 44 px): o centro do botão cai na seção e o
    // clique não chega nele. No celular (`-mt-8`) só a metade de baixo fica coberta e o centro ainda recebe o clique.
    // Corrigido: a seção "Como funciona" não captura cliques na faixa que sobe sobre o hero.

    test('o controle é um ícone de 44 px, sem texto, com aria-pressed e nome acessível', async ({
      page,
    }) => {
      await page.goto('/');
      await waitHydrated(page);
      // O botão só existe depois do evento `playing`.
      await expect(videoToggle(page)).toBeVisible({ timeout: 15_000 });
      expect(await videoOf(page).evaluate((v: HTMLVideoElement) => v.paused)).toBe(false);
      const box = (await videoToggle(page).boundingBox())!;
      expect(box.width).toBeGreaterThanOrEqual(44);
      expect(box.height).toBeGreaterThanOrEqual(44);
      expect(((await videoToggle(page).innerText()) ?? '').trim()).toBe('');
      await expect(videoToggle(page)).toHaveAttribute('aria-pressed', 'false');
      await expect(videoToggle(page)).toHaveAttribute('aria-label', 'Pausar vídeo');
    });

    test('o centro do controle recebe o clique (nenhuma seção por cima)', async ({ page }) => {
      await page.goto('/');
      await waitHydrated(page);
      await expect(videoToggle(page)).toBeVisible({ timeout: 15_000 });
      await videoToggle(page).scrollIntoViewIfNeeded();
      const covered = await videoToggle(page).evaluate((el) => {
        const r = el.getBoundingClientRect();
        const hit = document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2);
        return hit === el || el.contains(hit)
          ? null
          : (hit?.closest('section')?.id ?? hit?.tagName ?? 'nada');
      });
      expect(covered, 'elemento que cobre o centro do controle').toBeNull();
    });

    test('pausa e retoma o vídeo pelo controle', async ({ page }) => {
      await page.goto('/');
      await waitHydrated(page);
      await expect(videoToggle(page)).toBeVisible({ timeout: 15_000 });
      const paused = () => videoOf(page).evaluate((v: HTMLVideoElement) => v.paused);
      expect(await paused()).toBe(false);

      await videoToggle(page).click({ timeout: 10_000 });
      await expect(videoToggle(page)).toHaveAttribute('aria-pressed', 'true');
      await expect(videoToggle(page)).toHaveAttribute('aria-label', 'Retomar vídeo');
      await expect.poll(paused).toBe(true);
      const t1 = await videoOf(page).evaluate((v: HTMLVideoElement) => v.currentTime);
      await page.waitForTimeout(400);
      expect(await videoOf(page).evaluate((v: HTMLVideoElement) => v.currentTime)).toBe(t1);

      await videoToggle(page).click({ timeout: 10_000 });
      await expect(videoToggle(page)).toHaveAttribute('aria-pressed', 'false');
      await expect(videoToggle(page)).toHaveAttribute('aria-label', 'Pausar vídeo');
      await expect.poll(paused).toBe(false);
      await expect
        .poll(() => videoOf(page).evaluate((v: HTMLVideoElement) => v.currentTime), {
          timeout: 5000,
        })
        .toBeGreaterThan(t1);
    });

    /** Abre a landing e deixa o vídeo (acelerado) chegar ao fim das 3 voltas. */
    async function playUntilEnd(page: Page): Promise<number> {
      await page.goto('/');
      await waitHydrated(page);
      // Conta os fins de volta e acelera o vídeo (a duração real, 3 x 10 s, não muda o que se testa).
      await videoOf(page).evaluate((v: HTMLVideoElement) => {
        const w = window as unknown as { __ended: number };
        w.__ended = 0;
        v.addEventListener('ended', () => w.__ended++);
        const fast = () => (v.playbackRate = 8);
        v.addEventListener('playing', fast);
        fast();
      });
      await expect(videoToggle(page)).toBeVisible({ timeout: 15_000 });
      await videoOf(page).evaluate((v: HTMLVideoElement) => (v.playbackRate = 8));
      await expect
        .poll(() => page.evaluate(() => (window as unknown as { __ended: number }).__ended), {
          timeout: 60_000,
        })
        .toBe(3);
      return videoOf(page).evaluate((v: HTMLVideoElement) => v.currentTime);
    }

    test('toca 3 voltas e para no último quadro; o controle vira "Retomar vídeo"', async ({
      page,
    }) => {
      test.setTimeout(90_000);
      await playUntilEnd(page);
      await expect(videoToggle(page)).toHaveAttribute('aria-pressed', 'true');
      await expect(videoToggle(page)).toHaveAttribute('aria-label', 'Retomar vídeo');
      expect(await videoOf(page).evaluate((v: HTMLVideoElement) => v.paused)).toBe(true);
      const tEnd = await videoOf(page).evaluate((v: HTMLVideoElement) => v.currentTime);
      expect(tEnd).toBeGreaterThan(9);
      // Sem 4ª volta.
      await page.waitForTimeout(1500);
      expect(await page.evaluate(() => (window as unknown as { __ended: number }).__ended)).toBe(3);
      expect(await videoOf(page).evaluate((v: HTMLVideoElement) => v.currentTime)).toBe(tEnd);
    });

    test('depois do fim, "Retomar vídeo" recomeça do início', async ({ page }) => {
      test.setTimeout(90_000);
      const tEnd = await playUntilEnd(page);
      await videoToggle(page).click({ timeout: 10_000 });
      await expect(videoToggle(page)).toHaveAttribute('aria-pressed', 'false');
      await expect(videoToggle(page)).toHaveAttribute('aria-label', 'Pausar vídeo');
      await expect
        .poll(() => videoOf(page).evaluate((v: HTMLVideoElement) => v.paused), { timeout: 5000 })
        .toBe(false);
      expect(await videoOf(page).evaluate((v: HTMLVideoElement) => v.currentTime)).toBeLessThan(
        tEnd,
      );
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
      await expect(videoToggle(page)).toBeVisible({ timeout: 15_000 });
      expect(events).toContain('poster-done');
      expect(events).toContain('video-start');
      expect(events.indexOf('poster-done')).toBeLessThan(events.indexOf('video-start'));
      // Sem `src` nem `autoplay` no HTML servido.
      const raw = await (await page.request.get('/')).text();
      expect(raw).not.toMatch(/<video[^>]*\b(src|autoplay)\b/);
    });
  });

  test.describe(`landing US1 reduzir movimento · ${vp.name}`, () => {
    test.use({ viewport: { width: vp.width, height: vp.height } });

    test('nenhuma requisição de vídeo, nenhuma fonte no DOM e só a imagem', async ({ page }) => {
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
        await videoOf(page).evaluate(
          (v: HTMLVideoElement) => v.currentSrc === '' && !v.hasAttribute('src'),
        ),
      ).toBe(true);
      await expect(videoToggle(page)).toHaveCount(0);
      // A imagem da primeira tela continua lá.
      await expect(page.getByTestId('landing-hero-poster')).toBeVisible();
    });
  });
}

// ---------------------------------------------------------------------------------------------------------
// Textos: placeholders, preço, palavras proibidas.
const FORBIDDEN_TOKENS =
  /\[N\]|\[A CONFIRMAR\]|\[E-MAIL\]|\[INSTAGRAM\]|\[RESPOSTA A CONFIRMAR\]|TODO\(/;
/** Único texto entre colchetes permitido: o preço (sempre com o selo "Prévia"). A foto da tag já está ligada. */
const ALLOWED_BRACKETS = new Set(['[PREÇO]']);

for (const vp of SIDES) {
  test.describe(`landing textos · ${vp.name}`, () => {
    test.use({ viewport: { width: vp.width, height: vp.height } });

    test('nenhum [N], [A CONFIRMAR], [E-MAIL] ou [INSTAGRAM], visível ou escondido', async ({
      page,
    }) => {
      await page.goto('/');
      await waitHydrated(page);
      await revealAll(page);
      const visible = await page.locator('body').innerText();
      const dom = await page.evaluate(() => {
        const clone = document.body.cloneNode(true) as HTMLElement;
        clone.querySelectorAll('script, style, template, noscript').forEach((n) => n.remove());
        return clone.textContent ?? '';
      });
      for (const text of [visible, dom]) {
        expect(text).not.toMatch(FORBIDDEN_TOKENS);
        const tokens = new Set(text.match(/\[[^\]\n]*\]/g) ?? []);
        for (const t of tokens)
          expect(ALLOWED_BRACKETS.has(t), `texto entre colchetes inesperado: ${t}`).toBe(true);
      }
      expect(visible).not.toMatch(/Também serve para ativar a sua tag/);
      expect(dom).not.toMatch(/Também serve para ativar a sua tag/);
      expect(visible).not.toMatch(/FOTO DA TAG/);
      await expect(page.getByTestId('landing-tag-image')).toHaveCount(1);
      await expect(page.getByTestId('landing-tag-placeholder')).toHaveCount(0);
    });

    test('texto visível não promete mensalidade, assinatura, NFC, depoimento nem número de preço', async ({
      page,
    }) => {
      await page.goto('/');
      await waitHydrated(page);
      const text = await page.locator('body').innerText();
      expect(text.length).toBeGreaterThan(200);
      expect(text).not.toMatch(/mensalidade/i);
      expect(text).not.toMatch(/assinatura/i);
      expect(text).not.toMatch(/\bNFC\b/);
      expect(text).not.toMatch(/depoimento/i);
      // `R$` só aparece como "R$ [PREÇO]"; nunca seguido de número.
      expect(text).not.toMatch(/R\$\s*\d/);
      expect(text.replace(/R\$\s*\[PREÇO\]/g, '')).not.toMatch(/R\$/);
      await expectGpsOnlyInFaqNegation(page);
    });
  });
}

// ---------------------------------------------------------------------------------------------------------
// Planos (Revisão 2, item 8) e faixa de resgate.
for (const vp of VIEWPORTS) {
  test.describe(`landing planos · ${vp.name}`, () => {
    test.use({ viewport: { width: vp.width, height: vp.height } });

    test('prévia: selo, dois cartões, preço só com o selo "Prévia", "Em breve" sem data e sem número de preço', async ({
      page,
    }) => {
      await page.goto('/');
      await waitHydrated(page);
      await page.locator('#planos').scrollIntoViewIfNeeded();
      await expect(page.locator('#planos h2')).toHaveText(
        'Escolha o plano. O resgate vem nos dois.',
      );
      await expect(page.getByTestId('landing-plans-preview')).toHaveText(
        'Prévia · valores em definição',
      );

      const cards = page.getByTestId('landing-plan-card');
      await expect(cards).toHaveCount(2);
      const essencial = page.locator('[data-testid="landing-plan-card"][data-plan="essencial"]');
      const familia = page.locator('[data-testid="landing-plan-card"][data-plan="familia"]');
      await expect(essencial.getByRole('heading', { level: 3 })).toHaveText('Essencial');
      await expect(familia.getByRole('heading', { level: 3 })).toHaveText('Família');
      await expect(page.getByTestId('landing-plan-badge')).toHaveCount(1);
      await expect(familia.getByTestId('landing-plan-badge')).toHaveText('Mais completo');

      for (let i = 0; i < 2; i++) {
        const card = cards.nth(i);
        // O preço sempre vem com o selo "Prévia" no mesmo cartão.
        await expect(card.getByTestId('landing-plan-price')).toHaveText('R$ [PREÇO]/mês');
        await expect(card.getByTestId('landing-plan-price-preview')).toHaveText('Prévia');
        await expect(card.getByTestId('landing-plan-price-preview')).toBeVisible();
        const text = await card.innerText();
        expect(text).not.toMatch(/R\$\s*\d/);
        expect(text).not.toMatch(/\[N\]/);
        expect(text).not.toMatch(/mensalidade|assinatura/i);
      }
      // Todo "[PREÇO]" da página está num cartão com o selo.
      const body = await page.locator('body').innerText();
      expect((body.match(/\[PREÇO\]/g) ?? []).length).toBe(2);
      await expect(page.getByTestId('landing-plan-price-preview')).toHaveCount(2);

      // "Em breve", sem data: itens de saúde (os dois) e de compartilhar (Família).
      await expect(essencial.getByTestId('landing-plan-soon')).toHaveCount(1);
      await expect(familia.getByTestId('landing-plan-soon')).toHaveCount(2);
      const soonItems = page.locator('li:has([data-testid="landing-plan-soon"])');
      await expect(soonItems).toHaveCount(3);
      for (const t of await soonItems.allInnerTexts()) {
        expect(t).toContain('Em breve');
        expect(t).not.toMatch(/\d/);
        expect(t).not.toMatch(
          /\b(janeiro|fevereiro|março|abril|maio|junho|julho|agosto|setembro|outubro|novembro|dezembro|trimestre|semestre)\b/i,
        );
      }
      await expect(
        familia
          .locator('li:has([data-testid="landing-plan-soon"])')
          .filter({ hasText: 'Compartilhar pets' }),
      ).toHaveCount(1);
      await expect(page.locator('#planos').getByText(/saúde/i).first()).toBeVisible();

      await expect(page.getByTestId('landing-plan-cta-essencial')).toHaveText(
        /Começar com o Essencial/,
      );
      await expect(page.getByTestId('landing-plan-cta-familia')).toHaveText(
        /Começar com o Família/,
      );
    });

    test(
      vp.width < 768
        ? 'celular: cartões empilhados, o Família (recomendado) primeiro'
        : 'a partir do tablet: dois cartões lado a lado, Essencial à esquerda',
      async ({ page }) => {
        await page.goto('/');
        await waitHydrated(page);
        await page.locator('#planos').scrollIntoViewIfNeeded();
        // Cada cartão revela com um pequeno deslocamento (atraso entre itens): mede depois que assentam.
        const boxes = async () => ({
          e: (await page.locator('[data-plan="essencial"]').boundingBox())!,
          f: (await page.locator('[data-plan="familia"]').boundingBox())!,
        });
        if (vp.width < 768) {
          await expect
            .poll(async () => Math.abs((await boxes()).e.x - (await boxes()).f.x))
            .toBeLessThan(2);
          const { e, f } = await boxes();
          expect(f.y).toBeLessThan(e.y);
        } else {
          await expect
            .poll(async () => Math.abs((await boxes()).e.y - (await boxes()).f.y))
            .toBeLessThan(2);
          const { e, f } = await boxes();
          expect(e.x).toBeLessThan(f.x);
        }
      },
    );

    test('a faixa "A página do seu pet não depende de pagamento" fica logo abaixo dos planos', async ({
      page,
    }) => {
      await page.goto('/');
      await waitHydrated(page);
      const band = page.getByTestId('landing-rescue-band');
      await band.scrollIntoViewIfNeeded();
      await expect(band).toContainText('A página do seu pet não depende de pagamento.');
      await expect(band).toContainText('Nenhuma cobrança desliga uma tag ativa');
      const plans = (await page.getByTestId('landing-plans').boundingBox())!;
      const b = (await band.boundingBox())!;
      expect(b.y).toBeGreaterThan(plans.y);
      // Abaixo dos planos e antes das perguntas.
      const faq = (await page.getByTestId('landing-faq').boundingBox())!;
      expect(b.y).toBeLessThan(faq.y);
    });
  });
}

// ---------------------------------------------------------------------------------------------------------
// Rolagem horizontal: nada passa da largura em 320, 360, 390, 768, 1024 e 1440.
const OVERFLOW_WIDTHS = [
  { width: 320, height: 700 },
  { width: 360, height: 780 },
  { width: 390, height: 844 },
  { width: 768, height: 1024 },
  { width: 1024, height: 768 },
  { width: 1440, height: 900 },
] as const;

for (const win of OVERFLOW_WIDTHS) {
  test.describe(`landing sem rolagem horizontal · ${win.width}`, () => {
    test.use({ viewport: win });

    test('a página inteira cabe na largura (com perguntas e menu abertos)', async ({ page }) => {
      await page.goto('/');
      await waitHydrated(page);
      const overflow = () =>
        page.evaluate(
          () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
        );
      expect(await overflow()).toBeLessThanOrEqual(0);

      if (win.width < DESKTOP_HEADER_MIN) {
        await menuToggle(page).click();
        expect(await overflow()).toBeLessThanOrEqual(0);
        await menuToggle(page).click();
      }
      await revealAll(page);
      await page.evaluate(() =>
        document
          .querySelectorAll('details')
          .forEach((d) => ((d as HTMLDetailsElement).open = true)),
      );
      expect(await overflow()).toBeLessThanOrEqual(0);
      // Nenhum elemento visível, fora de um contêiner rolável de propósito, ultrapassa a janela à direita.
      const wide = await page.evaluate(() => {
        const limit = document.documentElement.clientWidth + 1;
        const scrolls = (el: Element | null): boolean => {
          for (let n = el; n && n !== document.body; n = n.parentElement) {
            const ox = getComputedStyle(n).overflowX;
            if (ox === 'auto' || ox === 'scroll' || ox === 'hidden' || ox === 'clip') return true;
          }
          return false;
        };
        return Array.from(document.body.querySelectorAll('*'))
          .filter((el) => {
            const r = el.getBoundingClientRect();
            return r.width > 0 && r.right > limit && !scrolls(el.parentElement);
          })
          .map((el) => `${el.tagName}.${(el as HTMLElement).className?.toString().slice(0, 40)}`)
          .slice(0, 5);
      });
      expect(wide).toEqual([]);
    });
  });
}

// ---------------------------------------------------------------------------------------------------------
// Acessibilidade (axe A/AA), sem a prévia `[inert]`, que traz h1 e landmarks da página de resgate.
const axeRun = (page: Page) =>
  new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
    .exclude('[inert]')
    .analyze();
const formatViolations = (vs: Awaited<ReturnType<typeof axeRun>>['violations']) =>
  vs
    .map((v) => `${v.id} (${v.impact}): ${v.nodes.map((n) => n.target.join(' ')).join(' | ')}`)
    .join('\n');

async function prepareAxeWithLostMode(page: Page, width: number): Promise<void> {
  await page.goto('/');
  await waitHydrated(page);
  if (width < DESKTOP_HEADER_MIN) await menuToggle(page).click();
  await revealAll(page);
  await page.locator('#demonstracao').scrollIntoViewIfNeeded();
  await page.getByTestId('landing-demo-toggle-lost').locator('button[role=switch]').click();
  await expect(demoFrameLocator(page).getByTestId('public-rescue-lost')).toHaveCount(1);
  await page.waitForTimeout(500);
}
const demoFrameLocator = (page: Page) => page.getByTestId('landing-demo-frame');

for (const vp of VIEWPORTS.filter((v) => v.width !== 1024)) {
  test.describe(`landing a11y · ${vp.name}`, () => {
    test.use({ viewport: { width: vp.width, height: vp.height } });

    test('axe: zero violações A/AA fora da prévia [inert]; um único h1 fora dela', async ({
      page,
    }) => {
      await page.goto('/');
      await waitHydrated(page);
      await revealAll(page);
      await page.getByTestId('landing-faq-item').nth(1).locator('summary').click();
      const results = await axeRun(page);
      expect(results.violations, formatViolations(results.violations)).toEqual([]);
      await expect(page.locator('h1:not([inert] h1)')).toHaveCount(1);
      await expect(page.locator('main:not([inert] main)')).toHaveCount(1);
    });

    test('axe com o modo perdido ligado na demonstração (e o menu aberto, se houver): zero violações A/AA', async ({
      page,
    }) => {
      await prepareAxeWithLostMode(page, vp.width);
      const results = await axeRun(page);
      // A região rolável da moldura tem teste próprio (DEF-005-02, abaixo).
      const violations = results.violations.filter((v) => v.id !== 'scrollable-region-focusable');
      expect(violations, formatViolations(violations)).toEqual([]);
    });

    // DEF-005-02: com o modo perdido ligado a prévia passa a transbordar e o contêiner rolável da moldura
    // (WCAG 2.1.1, A). Corrigido com `overflow-y: hidden` (a rolagem é só programática).
    test('a região rolável da moldura tem acesso por teclado (DEF-005-02)', async ({ page }) => {
      await prepareAxeWithLostMode(page, vp.width);
      const results = await axeRun(page);
      const violations = results.violations.filter((v) => v.id === 'scrollable-region-focusable');
      expect(violations, formatViolations(violations)).toEqual([]);
    });
  });
}

// ---------------------------------------------------------------------------------------------------------
// US2 (T018): campo do código.
const MSG_CHECK =
  'Esse código não confere. Veja se digitou os 9 caracteres que aparecem embaixo do QR.';
const MSG_URL =
  'Esse endereço não é de uma tag do Faro. Digite só o código que aparece embaixo do QR.';
const MSG_EMPTY = 'Digite o código que aparece embaixo do QR.';
/** Folga para o chunk `qr-payload` (carregado sob demanda) e para a navegação completa. */
const NAV_TIMEOUT = 20_000;

/** Caminhos pedidos ao servidor que casam com o código (sem diferenciar maiúsculas). */
function trackCodeRequests(page: Page, code: string): string[] {
  const hits: string[] = [];
  page.on('request', (req) => {
    if (new URL(req.url()).pathname.toLowerCase() === `/${code.toLowerCase()}`)
      hits.push(req.url());
  });
  return hits;
}

for (const vp of SIDES) {
  test.describe(`landing US2 · campo do código · ${vp.name}`, () => {
    test.use({ viewport: { width: vp.width, height: vp.height } });

    const input = (page: Page) => page.getByTestId('landing-code-input');
    const error = (page: Page) => page.getByTestId('landing-code-error');

    async function openLanding(page: Page): Promise<void> {
      await page.goto('/');
      await waitHydrated(page);
    }

    test('o campo fica na faixa "Achou um pet?", depois da chamada final, e mantém o texto da revisão', async ({
      page,
    }) => {
      await openLanding(page);
      const code = page.getByTestId('landing-code');
      await expect(code.locator('h2')).toHaveText('Achou um pet com a tag do Faro?');
      await expect(code).toContainText('Digite o código de 9 caracteres impresso embaixo do QR.');
      await expect(code).not.toContainText('Também serve para ativar a sua tag');
      await expect(code.getByRole('button', { name: 'Abrir a página do pet' })).toHaveCount(1);
      const tops = await page.evaluate(() => {
        const top = (id: string) =>
          document.querySelector(`[data-testid="${id}"]`)!.getBoundingClientRect().top +
          window.scrollY;
        return {
          fin: top('landing-final'),
          code: top('landing-code'),
          footer: top('landing-footer'),
        };
      });
      expect(tops.code).toBeGreaterThan(tops.fin);
      expect(tops.code).toBeLessThan(tops.footer);
    });

    test('máscara de exibição XXXX-XXXX-X ao digitar', async ({ page }) => {
      await openLanding(page);
      await input(page).click();
      await input(page).pressSequentially('7k3mq9xac');
      await expect(input(page)).toHaveValue('7K3M-Q9XA-C');
    });

    for (const raw of ['7k3m q9xa c', 'https://tagfaro.com.br/7K3M-Q9XA-C']) {
      test(`"${raw}" sai da landing para /7K3MQ9XAC`, async ({ page }) => {
        await openLanding(page);
        await input(page).fill(raw);
        await page.getByTestId('landing-code-submit').click();
        await page.waitForURL(/\/7K3MQ9XAC$/, { timeout: NAV_TIMEOUT, waitUntil: 'commit' });
        expect(new URL(page.url()).pathname).toBe('/7K3MQ9XAC');
      });
    }

    test('endereço sem https:// também vale', async ({ page }) => {
      await openLanding(page);
      await input(page).fill('tagfaro.com.br/7K3M-Q9XA-C');
      await input(page).press('Enter');
      await page.waitForURL(/\/7K3MQ9XAC$/, { timeout: NAV_TIMEOUT, waitUntil: 'commit' });
    });

    test('dígito errado: erro, foco no campo, aria-invalid e nenhuma requisição ao código', async ({
      page,
    }) => {
      const hits = trackCodeRequests(page, '7K3MQ9XAD');
      await openLanding(page);
      await expect(error(page)).toHaveText('');
      await input(page).fill('7K3MQ9XAD');
      await page.getByTestId('landing-code-submit').click();

      await expect(error(page)).toHaveText(MSG_CHECK);
      await expect(input(page)).toHaveAttribute('aria-invalid', 'true');
      await expect(input(page)).toBeFocused();
      await expect(error(page)).toHaveAttribute('role', 'status');
      await expect(error(page)).toHaveAttribute('aria-live', 'polite');
      expect(new URL(page.url()).pathname).toBe('/');
      // Dá tempo de uma navegação indevida começar.
      await page.waitForTimeout(1000);
      expect(new URL(page.url()).pathname).toBe('/');
      expect(hits).toEqual([]);

      // Voltar a digitar limpa o erro.
      await input(page).fill('7K3M');
      await expect(input(page)).not.toHaveAttribute('aria-invalid', 'true');
      await expect(error(page)).toHaveText('');
    });

    test('campo vazio mostra a mensagem de vazio', async ({ page }) => {
      await openLanding(page);
      await page.getByTestId('landing-code-submit').click();
      await expect(error(page)).toHaveText(MSG_EMPTY);
      await expect(input(page)).toHaveAttribute('aria-invalid', 'true');
      await expect(input(page)).toBeFocused();
      expect(new URL(page.url()).pathname).toBe('/');
    });

    test('endereço de outro domínio mostra a mensagem de endereço', async ({ page }) => {
      await openLanding(page);
      await input(page).fill('https://exemplo.com.br/7K3M-Q9XA-C');
      await page.getByTestId('landing-code-submit').click();
      // O analisador do endereço vem de um chunk carregado sob demanda: espera a mensagem.
      await expect(error(page)).toHaveText(MSG_URL, { timeout: NAV_TIMEOUT });
      await expect(input(page)).toHaveAttribute('aria-invalid', 'true');
      await expect(input(page)).toBeFocused();
      expect(new URL(page.url()).pathname).toBe('/');
    });

    test('/?codigo= válido navega para a página da tag depois de hidratar', async ({ page }) => {
      await page.goto('/?codigo=7K3MQ9XAC');
      await page.waitForURL(/\/7K3MQ9XAC$/, { timeout: NAV_TIMEOUT, waitUntil: 'commit' });
      expect(new URL(page.url()).pathname).toBe('/7K3MQ9XAC');
    });

    test('/?codigo= com dígito errado mostra o erro, fica na landing e não pede o código', async ({
      page,
    }) => {
      const hits = trackCodeRequests(page, '7K3MQ9XAD');
      await page.goto('/?codigo=7K3MQ9XAD');
      await expect(error(page)).toHaveText(MSG_CHECK, { timeout: NAV_TIMEOUT });
      await expect(input(page)).toHaveAttribute('aria-invalid', 'true');
      await expect(input(page)).toBeFocused();
      await page.waitForTimeout(1000);
      expect(new URL(page.url()).pathname).toBe('/');
      expect(hits).toEqual([]);
    });

    test('o atalho da primeira tela está sem rolar e leva ao campo', async ({ page }) => {
      await openLanding(page);
      const link = page.getByTestId('landing-hero-code-link');
      await expect(link).toBeVisible();
      await expect(link).toBeInViewport({ ratio: 1 });
      await link.click();
      await expect(page).toHaveURL(/#achou-um-pet$/);
      await settleScroll(page);
      await expect(page.locator('#achou-um-pet')).toBeInViewport();
      await expect(input(page)).toBeInViewport({ ratio: 1 });
    });

    test('a landing continua sendo a landing e a página da tag não mostra a landing', async ({
      page,
    }) => {
      await openLanding(page);
      await expect(page.getByTestId('landing-hero')).toBeVisible();
      expect(new URL(page.url()).pathname).toBe('/');

      await page.goto('/7K3MQ9XAC');
      await expect(page.getByTestId('landing-hero')).toHaveCount(0);
      await expect(page.getByTestId('landing-code')).toHaveCount(0);
    });
  });
}

test.describe('landing US2 · sem JavaScript', () => {
  test.use({ javaScriptEnabled: false, viewport: { width: 390, height: 844 } });

  test('enviar o formulário vai a /?codigo=… e a landing continua abrindo', async ({ page }) => {
    const errors: string[] = [];
    page.on('pageerror', (err) => errors.push(err.message));
    await page.goto('/', { waitUntil: 'load' });
    await expect(page.getByTestId('landing-hero')).toBeVisible();
    await page.waitForLoadState('networkidle');
    await page.getByTestId('landing-code-input').fill('7k3m q9xa c');
    // Enter no campo dispara o envio nativo; o botão tem de ser o de envio do formulário. (O clique do Playwright
    // fica esperando o botão 'estável' sem JS, então o envio vai pelo teclado.)
    await expect(page.getByTestId('landing-code-submit')).toHaveAttribute('type', 'submit');
    await page.getByTestId('landing-code-input').press('Enter');

    await page.waitForURL(/\/\?codigo=/, { timeout: NAV_TIMEOUT });
    const url = new URL(page.url());
    expect(url.pathname).toBe('/');
    expect(url.searchParams.get('codigo')).toBe('7k3m q9xa c');
    // Sem JS não há navegação nem erro: a landing abre normalmente, com a mensagem vazia.
    await expect(page.getByTestId('landing-hero')).toBeVisible();
    await expect(page.getByTestId('landing-code')).toBeVisible();
    await expect(page.getByTestId('landing-code-error')).toHaveText('');
    expect(errors).toEqual([]);
  });
});

// ---------------------------------------------------------------------------------------------------------
// US3 (T024): demonstração ao vivo.
type DemoKey = 'whatsapp' | 'phone' | 'temperament' | 'care' | 'lost';
const DEMO_KEYS: readonly DemoKey[] = ['whatsapp', 'phone', 'temperament', 'care', 'lost'];
/** Estado inicial da demonstração (Paçoca, WhatsApp e temperamento ligados). */
const DEMO_DEFAULT_ON: Record<DemoKey, boolean> = {
  whatsapp: true,
  phone: false,
  temperament: true,
  care: false,
  lost: false,
};
/** `data-testid` do item da página de resgate que cada interruptor liga ou desliga. */
const DEMO_ITEM: Record<DemoKey, string> = {
  whatsapp: 'public-rescue-whatsapp',
  phone: 'public-rescue-phone',
  temperament: 'public-rescue-temperament',
  care: 'public-rescue-care',
  lost: 'public-rescue-lost',
};

const demoFrame = (page: Page) => page.getByTestId('landing-demo-frame');
const demoName = (page: Page) => page.getByTestId('landing-demo-name');
const demoSwitch = (page: Page, key: DemoKey) =>
  page.getByTestId(`landing-demo-toggle-${key}`).locator('button[role=switch]');
const demoItem = (page: Page, key: DemoKey) => demoFrame(page).getByTestId(DEMO_ITEM[key]);
const demoTitle = (page: Page) => demoFrame(page).getByTestId('public-rescue-title');
const demoScroller = (page: Page) => demoFrame(page).locator('.overflow-y-hidden');

/**
 * Abre a landing, leva a demonstração para a tela e espera a foto da prévia (carregamento preguiçoso) e a rede
 * assentarem, para que só as requisições do uso apareçam depois.
 */
async function openDemo(page: Page): Promise<void> {
  await page.goto('/');
  await waitHydrated(page);
  await page.locator('#demonstracao').scrollIntoViewIfNeeded();
  await expect(demoFrame(page)).toBeVisible();
  await expect(demoName(page)).toBeVisible();
  await expect
    .poll(() =>
      demoFrame(page)
        .locator('img')
        .evaluateAll((imgs) =>
          imgs.every(
            (i) => (i as HTMLImageElement).complete && (i as HTMLImageElement).naturalWidth > 0,
          ),
        ),
    )
    .toBe(true);
  await page.waitForLoadState('networkidle');
}

/** Registra toda requisição, de qualquer tipo, feita depois da chamada. */
function recordRequests(page: Page): string[] {
  const urls: string[] = [];
  page.on('request', (req) => urls.push(`${req.method()} ${req.url()}`));
  return urls;
}

const isOn = async (page: Page, key: DemoKey) =>
  (await demoSwitch(page, key).getAttribute('aria-checked')) === 'true';

/** Garante que o item (já ligado) está inteiro dentro da janela visível da moldura, não só da tela. */
async function expectItemInsideFrame(page: Page, item: Locator, label: string): Promise<void> {
  await expect(item, `${label}: item fora da tela`).toBeInViewport({ ratio: 0.5 });
  const scroller = (await demoScroller(page).boundingBox())!;
  const box = (await item.boundingBox())!;
  expect(box.y, `${label}: item acima da moldura`).toBeGreaterThanOrEqual(scroller.y - 1);
  expect(box.y + box.height, `${label}: item abaixo da moldura`).toBeLessThanOrEqual(
    scroller.y + scroller.height + 1,
  );
}

for (const vp of VIEWPORTS.filter((v) => v.width !== 1024)) {
  test.describe(`landing US3 · demonstração · ${vp.name}`, () => {
    test.use({ viewport: { width: vp.width, height: vp.height } });

    test('a seção está presente e interativa: título, moldura, cinco interruptores, nome e ação', async ({
      page,
    }) => {
      await openDemo(page);
      await expect(page.locator('#demonstracao h2')).toBeVisible();
      await expect(demoFrame(page)).toBeVisible();
      for (const key of DEMO_KEYS) await expect(demoSwitch(page, key)).toBeVisible();
      await expect(demoName(page)).toBeEnabled();
      await expect(page.getByTestId('landing-demo-cta')).toBeVisible();
      // A moldura (celular de exemplo) nunca é mais alta que a janela.
      const box = (await demoFrame(page).boundingBox())!;
      expect(box.height).toBeLessThanOrEqual(vp.height);
      expect(box.x).toBeGreaterThanOrEqual(0);
      expect(box.x + box.width).toBeLessThanOrEqual(vp.width);
      // E responde ao clique.
      await demoSwitch(page, 'care').click();
      await expect(demoItem(page, 'care')).toHaveCount(1);
    });

    test('estado inicial: Paçoca, WhatsApp e temperamento ligados, resto desligado', async ({
      page,
    }) => {
      await openDemo(page);
      for (const key of DEMO_KEYS) {
        await expect(demoSwitch(page, key)).toHaveAttribute(
          'aria-checked',
          String(DEMO_DEFAULT_ON[key]),
        );
        await expect(demoItem(page, key)).toHaveCount(DEMO_DEFAULT_ON[key] ? 1 : 0);
      }
      await expect(demoName(page)).toHaveValue('Paçoca');
      await expect(demoTitle(page)).toContainText('Paçoca');
      await expect(demoTitle(page)).toContainText('Oi, eu sou');
      await expect(page.getByTestId('landing-demo-cta')).toContainText('Quero a tag para Paçoca');
      await expect(page.getByTestId('landing-demo-summary')).toHaveText(
        /Exemplo da página de Paçoca\./,
      );
    });

    test('cada interruptor liga e desliga o seu item na prévia (e clicar no rótulo também)', async ({
      page,
    }) => {
      await openDemo(page);
      for (const key of DEMO_KEYS) {
        const start = DEMO_DEFAULT_ON[key];
        await demoSwitch(page, key).click();
        await expect(demoSwitch(page, key)).toHaveAttribute('aria-checked', String(!start));
        await expect(demoItem(page, key)).toHaveCount(start ? 0 : 1);

        // Clicar no rótulo do host alterna do mesmo jeito.
        await page.getByTestId(`landing-demo-toggle-${key}`).locator('label').click();
        await expect(demoSwitch(page, key)).toHaveAttribute('aria-checked', String(start));
        await expect(demoItem(page, key)).toHaveCount(start ? 1 : 0);
      }
    });

    test('o resumo acessível acompanha os interruptores', async ({ page }) => {
      await openDemo(page);
      const summary = page.getByTestId('landing-demo-summary');
      await expect(summary).toContainText('Modo perdido desligado.');
      await expect(summary).toContainText('Aparecem: botão do WhatsApp e temperamento.');
      await demoSwitch(page, 'phone').click();
      await expect(summary).toContainText('telefone');
      await demoSwitch(page, 'lost').click();
      await expect(summary).toContainText('Modo perdido ligado.');
      await demoSwitch(page, 'whatsapp').click();
      await demoSwitch(page, 'temperament').click();
      await demoSwitch(page, 'phone').click();
      await expect(summary).toContainText('Nenhum item opcional aparece.');
    });

    test('o nome muda a prévia, o resumo e a ação', async ({ page }) => {
      await openDemo(page);
      await demoName(page).fill('Thor');
      await expect(demoTitle(page)).toContainText('Thor');
      await expect(demoTitle(page)).not.toContainText('Paçoca');
      await expect(page.getByTestId('landing-demo-summary')).toContainText(
        'Exemplo da página de Thor.',
      );
      await expect(page.getByTestId('landing-demo-cta')).toContainText('Quero a tag para Thor');
    });

    test('modo perdido mostra "Me perdi de casa." e o bloco âmbar só dentro da moldura', async ({
      page,
    }) => {
      await openDemo(page);
      const ambarFora = () =>
        page.evaluate(
          () =>
            Array.from(document.querySelectorAll('.bg-lost')).filter(
              (el) => !el.closest('[data-testid="landing-demo-frame"]'),
            ).length,
        );
      const foraAntes = await ambarFora();
      await expect(page.getByTestId('public-rescue-lost')).toHaveCount(0);
      await expect(page.getByText('Me perdi de casa.')).toHaveCount(0);

      await demoSwitch(page, 'lost').click();
      await expect(demoTitle(page)).toContainText('Me perdi de casa.');
      await expect(demoTitle(page)).toContainText('Sou Paçoca.');
      await expect(demoItem(page, 'lost')).toHaveCount(1);
      // O mesmo `data-testid` só existe dentro da moldura; nada âmbar vaza para a página.
      await expect(page.getByTestId('public-rescue-lost')).toHaveCount(1);
      expect(await ambarFora()).toBe(foraAntes);

      await demoSwitch(page, 'lost').click();
      await expect(page.getByText('Me perdi de casa.')).toHaveCount(0);
      await expect(demoTitle(page)).toContainText('Oi, eu sou');
    });

    test('nome com mais de 40 caracteres é cortado em 40', async ({ page }) => {
      await openDemo(page);
      await demoName(page).fill('');
      await demoName(page).pressSequentially('B'.repeat(45));
      await expect(demoName(page)).toHaveValue('B'.repeat(40));
      await expect(demoTitle(page)).toContainText('B'.repeat(40));
      expect(await demoTitle(page).innerText()).not.toContain('B'.repeat(41));
      await expect(page.getByTestId('landing-demo-cta')).toContainText(
        `Quero a tag para ${'B'.repeat(40)}`,
      );

      // Colar (fill) um texto maior também termina em 40.
      await demoName(page).fill('C'.repeat(60));
      await expect
        .poll(async () => (await demoName(page).inputValue()).length)
        .toBeLessThanOrEqual(40);
      expect(await demoTitle(page).innerText()).not.toContain('C'.repeat(41));
    });

    test('HTML digitado no nome aparece como texto, sem virar elemento nem executar', async ({
      page,
    }) => {
      await openDemo(page);
      const raw = '<b>oi</b><img src=x onerror=window.__xss=1>';
      await demoName(page).fill(raw);
      await expect(demoTitle(page)).toContainText('<b>oi</b>');
      await expect(demoTitle(page)).toContainText(
        '<img src=x onerror=window.__xss=1>'.slice(0, 20),
      );
      await expect(demoTitle(page).locator('b, img')).toHaveCount(0);
      await expect(page.locator('img[src="x"]')).toHaveCount(0);
      expect(
        await page.evaluate(() => (window as unknown as { __xss?: number }).__xss),
      ).toBeUndefined();
      await expect(page.getByTestId('landing-demo-cta')).toContainText('<b>oi</b>');
      await expect(page.getByTestId('landing-demo-cta').locator('b')).toHaveCount(0);
    });

    test('nome vazio mostra "Paçoca" na prévia e a ação diz "Quero a tag"', async ({ page }) => {
      await openDemo(page);
      for (const empty of ['', '   ']) {
        await demoName(page).fill('Rex');
        await expect(demoTitle(page)).toContainText('Rex');
        await demoName(page).fill(empty);
        await expect(demoTitle(page)).toContainText('Paçoca');
        await expect(page.getByTestId('landing-demo-cta')).toHaveText(/^\s*Quero a tag\s*$/);
        await expect(page.getByTestId('landing-demo-summary')).toContainText(
          'Exemplo da página de Paçoca.',
        );
      }
    });

    test('clicar no WhatsApp e no telefone da prévia não abre nada', async ({ page }) => {
      await openDemo(page);
      const popups: string[] = [];
      page.on('popup', (p) => popups.push(p.url()));
      page.context().on('page', (p) => popups.push(p.url()));
      let navigations = 0;
      page.on('framenavigated', (f) => {
        if (f === page.mainFrame()) navigations++;
      });
      const requests = recordRequests(page);
      await demoSwitch(page, 'phone').click();
      await expect(demoItem(page, 'phone')).toHaveCount(1);
      const urlBefore = page.url();

      for (const key of ['whatsapp', 'phone'] as const) {
        const item = demoItem(page, key);
        await expect(item).toBeInViewport({ ratio: 0.5 });
        await demoFrame(page).scrollIntoViewIfNeeded();
        const box = (await item.boundingBox())!;
        const x = box.x + box.width / 2;
        const y = box.y + box.height / 2;
        // O ponto do clique cai na moldura, mas não no item: `inert` o tira do alcance do ponteiro.
        const hit = await page.evaluate(
          ([px, py, id]) => {
            const el = document.elementFromPoint(px as number, py as number);
            return {
              insideFrame: !!el?.closest('[data-testid="landing-demo-frame"]'),
              onItem: !!el?.closest(`[data-testid="${id}"]`),
            };
          },
          [x, y, DEMO_ITEM[key]] as const,
        );
        expect(hit.insideFrame).toBe(true);
        expect(hit.onItem).toBe(false);
        await page.mouse.click(x, y);
        // E mesmo à força o clique no elemento não faz nada.
        await item.click({ force: true });
        await page.waitForTimeout(300);
      }
      expect(popups).toEqual([]);
      expect(navigations).toBe(0);
      expect(page.url()).toBe(urlBefore);
      expect(requests).toEqual([]);
    });

    test('nenhuma requisição de rede durante o uso da demonstração', async ({ page }) => {
      await openDemo(page);
      const requests = recordRequests(page);
      const failures: string[] = [];
      page.on('requestfailed', (r) => failures.push(r.url()));
      for (const key of DEMO_KEYS) {
        await demoSwitch(page, key).click();
        await demoSwitch(page, key).click();
      }
      await demoSwitch(page, 'lost').click();
      await demoName(page).fill('Mel');
      await demoName(page).fill('');
      await demoName(page).fill('<b>x</b>');
      await page.waitForTimeout(1000);
      await page.waitForLoadState('networkidle');
      expect(requests).toEqual([]);
      expect(failures).toEqual([]);
    });

    test('Tab nunca entra na prévia (nada dentro de [inert] recebe foco)', async ({ page }) => {
      await openDemo(page);
      // Sanidade: a prévia tem mesmo itens focáveis, que só ficam de fora por causa do `inert`.
      await demoSwitch(page, 'phone').click();
      expect(await page.locator('[inert] a[href]').count()).toBeGreaterThan(0);
      expect(
        await page
          .locator('[inert]')
          .evaluateAll((els) => els.every((e) => e.closest('[data-testid="landing-demo-frame"]'))),
      ).toBe(true);

      const focusState = () =>
        page.evaluate(() => {
          const el = document.activeElement;
          return {
            inInert: !!el?.closest('[inert]'),
            inFrame: !!el?.closest('[data-testid="landing-demo-frame"]'),
            // O elemento rolável da moldura (fora do `inert`) vira parada de Tab no Chromium quando a prévia
            // transborda e ele não tem filho focável. Não é um botão da prévia: é tolerado, mas registrado.
            isScroller:
              !!el?.matches('div.overflow-y-hidden') &&
              !!el.closest('[data-testid="landing-demo-frame"]'),
            interactive: !!el?.matches(
              'a, button, input, select, textarea, summary, [tabindex]:not(div.overflow-y-hidden)',
            ),
            id: el?.closest('[data-testid]')?.getAttribute('data-testid') ?? '',
          };
        });
      /** Nada de dentro da prévia recebe foco, exceto (tolerado) o próprio rolável da moldura. */
      const expectNotInPreview = (s: Awaited<ReturnType<typeof focusState>>, label: string) => {
        expect(s.inInert, `${label} caiu em [inert] (${s.id})`).toBe(false);
        if (s.inFrame) {
          expect(
            s.isScroller,
            `${label} caiu em algo da moldura que não é o rolável (${s.id})`,
          ).toBe(true);
          expect(s.interactive).toBe(false);
        }
      };

      await demoName(page).focus();
      const visited = new Set<string>();
      for (let i = 0; i < 25; i++) {
        await page.keyboard.press('Tab');
        const s = await focusState();
        expectNotInPreview(s, `Tab ${i + 1}`);
        visited.add(s.id);
      }
      // O foco passou pela ação, por cima da moldura.
      expect(visited.has('landing-demo-cta')).toBe(true);

      await demoName(page).focus();
      for (let i = 0; i < 12; i++) {
        await page.keyboard.press('Shift+Tab');
        expectNotInPreview(await focusState(), `Shift+Tab ${i + 1}`);
      }
    });

    test('mexer na prévia pelo teclado não rouba o foco do interruptor', async ({ page }) => {
      await openDemo(page);
      for (const key of DEMO_KEYS) {
        const control = demoSwitch(page, key);
        await control.focus();
        await page.keyboard.press('Space');
        await expect(control).toHaveAttribute('aria-checked', String(!DEMO_DEFAULT_ON[key]));
        await page.waitForTimeout(300);
        await expect(control).toBeFocused();
      }
      await demoName(page).focus();
      await page.keyboard.press('x');
      await expect(demoTitle(page)).toContainText('Paçocax');
      await expect(demoName(page)).toBeFocused();
    });

    test('a prévia tem h1 e landmarks próprios, mas só um h1 e um main contam fora do [inert]', async ({
      page,
    }) => {
      await openDemo(page);
      await expect(page.locator('h1:not([inert] h1)')).toHaveCount(1);
      // A página de resgate dentro da moldura traz o `h1` e os marcos dela, mas nada disso conta para a landing.
      await expect(demoFrame(page).locator('h1')).toHaveCount(1);
      expect(await demoFrame(page).locator('[inert]').count()).toBe(1);
      await expect(page.locator('main:not([inert] main)')).toHaveCount(1);
    });

    test('rolar a prévia não rola a página e mexer nela também não', async ({ page }) => {
      await openDemo(page);
      const scrollY = () => page.evaluate(() => window.scrollY);
      for (const key of DEMO_KEYS) {
        const control = demoSwitch(page, key);
        await control.scrollIntoViewIfNeeded();
        await settleScroll(page);
        const y0 = await scrollY();
        await control.click();
        // Dá tempo da rolagem suave da moldura terminar.
        await page.waitForTimeout(900);
        expect(await scrollY(), `${key}: scrollY mudou`).toBe(y0);
        await control.click();
        await page.waitForTimeout(900);
        expect(await scrollY(), `${key} (desliga): scrollY mudou`).toBe(y0);
      }
      await demoName(page).scrollIntoViewIfNeeded();
      await settleScroll(page);
      const y1 = await scrollY();
      await demoName(page).pressSequentially('!!');
      await page.waitForTimeout(500);
      expect(await scrollY()).toBe(y1);
    });

    test('ligar um item o deixa visível dentro da moldura (e a moldura rola só se for preciso)', async ({
      page,
    }) => {
      await openDemo(page);
      const scrollTop = () => demoScroller(page).evaluate((el) => el.scrollTop);
      expect(await scrollTop()).toBe(0);
      // Com a moldura mais alta que o conteúdo, o item já aparece sem rolar; com a moldura curta, a janela
      // acompanha. Nos dois casos o item fica inteiro dentro da janela visível da moldura.
      await demoSwitch(page, 'care').click();
      await expect(demoItem(page, 'care')).toHaveCount(1);
      await expect
        .poll(
          async () => {
            const sc = (await demoScroller(page).boundingBox())!;
            const b = (await demoItem(page, 'care').boundingBox())!;
            return b.y >= sc.y - 1 && b.y + b.height <= sc.y + sc.height + 1;
          },
          { timeout: 5000 },
        )
        .toBe(true);
      await demoSwitch(page, 'phone').click();
      await expect(demoItem(page, 'phone')).toHaveCount(1);
      await expect
        .poll(
          async () => {
            const sc = (await demoScroller(page).boundingBox())!;
            const b = (await demoItem(page, 'phone').boundingBox())!;
            return b.y >= sc.y - 1 && b.y + b.height <= sc.y + sc.height + 1;
          },
          { timeout: 5000 },
        )
        .toBe(true);
      await demoSwitch(page, 'lost').click();
      await expect(demoItem(page, 'lost')).toHaveCount(1);
      await expect.poll(scrollTop).toBe(0);
      await demoSwitch(page, 'lost').click();
      await expect.poll(scrollTop).toBe(0);
    });

    test('recarregar volta ao exemplo (Paçoca)', async ({ page }) => {
      await openDemo(page);
      await demoName(page).fill('Mimi');
      await demoSwitch(page, 'phone').click();
      await demoSwitch(page, 'lost').click();
      await demoSwitch(page, 'whatsapp').click();
      await expect(demoTitle(page)).toContainText('Mimi');

      await page.reload();
      await waitHydrated(page);
      await page.locator('#demonstracao').scrollIntoViewIfNeeded();
      await expect(demoName(page)).toHaveValue('Paçoca');
      await expect(demoTitle(page)).toContainText('Paçoca');
      await expect(demoTitle(page)).toContainText('Oi, eu sou');
      for (const key of DEMO_KEYS) {
        expect(await isOn(page, key), key).toBe(DEMO_DEFAULT_ON[key]);
      }
    });

    test('nada vai para localStorage, sessionStorage nem cookies', async ({ page }) => {
      await openDemo(page);
      await demoName(page).fill('Luna');
      for (const key of DEMO_KEYS) await demoSwitch(page, key).click();
      await page.waitForTimeout(500);
      const stored = await page.evaluate(() => ({
        local: Object.keys(localStorage),
        session: Object.keys(sessionStorage),
        cookie: document.cookie,
      }));
      expect(stored).toEqual({ local: [], session: [], cookie: '' });
      expect(await page.context().cookies()).toEqual([]);
    });
  });
}

test.describe('landing US3 · demonstração · 390×844', () => {
  test.use({ viewport: { width: 390, height: 844 } });

  test('depois de cada interruptor, o controle e o item da prévia estão na tela juntos', async ({
    page,
  }) => {
    await openDemo(page);
    for (const key of DEMO_KEYS) {
      const control = demoSwitch(page, key);
      // Os que já começam ligados passam por desligado e voltam a ligado; o item só é conferido quando ligado.
      if (DEMO_DEFAULT_ON[key]) {
        await control.click();
        await expect(control).toHaveAttribute('aria-checked', 'false');
        await expect(control).toBeInViewport({ ratio: 1 });
      }
      await control.click();
      await expect(control).toHaveAttribute('aria-checked', 'true');
      await expect(demoItem(page, key)).toHaveCount(1);
      // 0,95: o chip rola até a borda e uma fração de pixel pode ficar de fora.
      await expect(control, `${key}: controle fora da tela`).toBeInViewport({ ratio: 0.95 });
      await expectItemInsideFrame(page, demoItem(page, key), key);
    }
  });

  test('a moldura tem no máximo 70svh e a prévia vem antes dos controles', async ({ page }) => {
    await openDemo(page);
    const box = (await demoFrame(page).boundingBox())!;
    expect(box.height).toBeLessThanOrEqual(0.7 * 844 + 1);
    expect(box.height).toBeGreaterThan(300);
    // Revisão 2, item 6: a prévia vem primeiro; os interruptores viram uma linha de chips rolável logo acima dela
    // e o nome e a ação ficam abaixo. (O tasks.md diz "controles abaixo"; a spec e o frontend põem os chips acima.)
    const chip = (await page.getByTestId('landing-demo-toggle-whatsapp').boundingBox())!;
    expect(chip.y + chip.height).toBeLessThanOrEqual(box.y + 1);
    const nameBox = (await demoName(page).boundingBox())!;
    expect(nameBox.y).toBeGreaterThanOrEqual(box.y + box.height - 1);
    // Todos os chips na mesma altura (linha única, que rola na horizontal se não couber).
    const ys = await Promise.all(
      DEMO_KEYS.map(async (k) =>
        Math.round((await page.getByTestId(`landing-demo-toggle-${k}`).boundingBox())!.y),
      ),
    );
    expect(new Set(ys).size).toBe(1);
    expect(
      await page
        .getByTestId('landing-demo-toggle-whatsapp')
        .evaluate((el) => getComputedStyle(el.parentElement!).overflowX),
    ).toBe('auto');
  });

  test('sem rolagem horizontal e a moldura cabe na largura', async ({ page }) => {
    await openDemo(page);
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    expect(overflow).toBeLessThanOrEqual(0);
    const box = (await demoFrame(page).boundingBox())!;
    expect(box.x).toBeGreaterThanOrEqual(0);
    expect(box.x + box.width).toBeLessThanOrEqual(390);
  });
});

// ---------------------------------------------------------------------------------------------------------
// US4 (T026): perguntas frequentes (oito, só a primeira aberta).
const FAQ_QUESTIONS = [
  'Quem escaneia vê meu endereço?',
  'Quem encontra precisa baixar algum app?',
  'A tag tem GPS?',
  'E se o QR arranhar?',
  'E se eu perder a tag?',
  'Posso passar a tag para outro pet ou outra pessoa?',
  'O que acontece se eu cancelar o plano?',
  'Quanto custa?',
] as const;
const FAQ_COUNT = FAQ_QUESTIONS.length;

for (const vp of VIEWPORTS) {
  test.describe(`landing US4 · perguntas · ${vp.name}`, () => {
    test.use({ viewport: { width: vp.width, height: vp.height } });

    const items = (page: Page) => page.getByTestId('landing-faq-item');
    const isOpen = (item: Locator) => item.evaluate((d: HTMLDetailsElement) => d.open);

    async function openFaq(page: Page): Promise<void> {
      await page.goto('/');
      await waitHydrated(page);
      await page.locator('#perguntas').scrollIntoViewIfNeeded();
      await expect(page.locator('#perguntas h2')).toBeVisible();
    }

    test('oito perguntas na ordem da spec, só a primeira aberta, sem "Funciona para gatos?"', async ({
      page,
    }) => {
      await openFaq(page);
      await expect(items(page)).toHaveCount(FAQ_COUNT);
      const summaries = await items(page).locator('summary').allInnerTexts();
      expect(summaries.map((t) => t.trim())).toEqual(FAQ_QUESTIONS);
      await expect(items(page).nth(0)).toHaveAttribute('open', '');
      expect(await isOpen(items(page).nth(0))).toBe(true);
      await expect(items(page).nth(0).locator('p')).toBeVisible();
      for (let i = 1; i < FAQ_COUNT; i++) {
        await expect(items(page).nth(i)).not.toHaveAttribute('open', /.*/);
        expect(await isOpen(items(page).nth(i))).toBe(false);
        await expect(items(page).nth(i).locator('p')).toBeHidden();
      }
      const all = (await page.locator('#perguntas').textContent()) ?? '';
      expect(all).not.toMatch(/mensalidade|assinatura|grátis|gratuit|R\$|\[|gatos/i);
    });

    for (const key of ['Enter', 'Space'] as const) {
      test(`abre e fecha pelo teclado com ${key} e expõe o estado aberto`, async ({ page }) => {
        await openFaq(page);
        const item = items(page).nth(1);
        const summary = item.locator('summary');
        const answer = item.locator('p');

        await summary.focus();
        await expect(summary).toBeFocused();
        await expect(answer).toBeHidden();
        expect(await isOpen(item)).toBe(false);

        await page.keyboard.press(key);
        await expect.poll(() => isOpen(item)).toBe(true);
        await expect(item).toHaveAttribute('open', '');
        await expect(answer).toBeVisible();
        await expect(answer).toContainText('A câmera do celular abre a página.');
        await expect(summary).toBeFocused();

        await page.keyboard.press(key);
        await expect.poll(() => isOpen(item)).toBe(false);
        await expect(item).not.toHaveAttribute('open', /.*/);
        await expect(answer).toBeHidden();
      });

      test(`a primeira (aberta) fecha com ${key} e abre de novo`, async ({ page }) => {
        await openFaq(page);
        const item = items(page).nth(0);
        await item.locator('summary').focus();
        await page.keyboard.press(key);
        await expect.poll(() => isOpen(item)).toBe(false);
        await expect(item.locator('p')).toBeHidden();
        await page.keyboard.press(key);
        await expect.poll(() => isOpen(item)).toBe(true);
        await expect(item.locator('p')).toBeVisible();
      });
    }

    test('Tab percorre as oito perguntas e o clique também abre e fecha', async ({ page }) => {
      await openFaq(page);
      await items(page).first().locator('summary').focus();
      for (let i = 1; i < FAQ_COUNT; i++) {
        await page.keyboard.press('Tab');
        await expect(items(page).nth(i).locator('summary')).toBeFocused();
      }
      const item = items(page).nth(2);
      await item.locator('summary').click();
      await expect(item).toHaveAttribute('open', '');
      await item.locator('summary').click();
      await expect(item).not.toHaveAttribute('open', /.*/);
    });

    test('várias perguntas podem ficar abertas ao mesmo tempo', async ({ page }) => {
      await openFaq(page);
      for (const i of [3, 5, 7]) await items(page).nth(i).locator('summary').click();
      for (const i of [0, 3, 5, 7]) await expect(items(page).nth(i)).toHaveAttribute('open', '');
      await expect(items(page).nth(1)).not.toHaveAttribute('open', /.*/);
    });

    test('o "GPS" só aparece na resposta que diz "Não"', async ({ page }) => {
      await openFaq(page);
      await expectGpsOnlyInFaqNegation(page);
      const gps = items(page).nth(2);
      await gps.locator('summary').click();
      await expect(gps.locator('p')).toContainText(/^\s*Não\./);
      await expect(gps.locator('p')).toContainText('não tem bateria');
    });

    test('cancelar o plano e "Quanto custa?" respondem sem número', async ({ page }) => {
      await openFaq(page);
      await items(page).nth(6).locator('summary').click();
      await expect(items(page).nth(6).locator('p')).toContainText(
        'A tag e a página de resgate continuam funcionando. Você perde só os recursos do plano.',
      );
      await items(page).nth(7).locator('summary').click();
      await expect(items(page).nth(7).locator('p')).toHaveText('Os valores estão em definição.');
    });
  });
}

for (const vp of SIDES) {
  test.describe(`landing US4 · sem JavaScript · ${vp.name}`, () => {
    test.use({ javaScriptEnabled: false, viewport: { width: vp.width, height: vp.height } });

    test('as perguntas abrem e fecham e os links da página funcionam', async ({ page }) => {
      await page.goto('/', { waitUntil: 'load' });
      await page.waitForLoadState('networkidle');
      const items = page.getByTestId('landing-faq-item');
      await expect(items).toHaveCount(FAQ_COUNT);
      // Sem JS o conteúdo da seção continua visível (a revelação não esconde nada).
      await expect(page.locator('#perguntas h2')).toBeVisible();
      // Só a primeira vem aberta no HTML.
      await expect(items.nth(0)).toHaveAttribute('open', '');
      for (let i = 1; i < FAQ_COUNT; i++)
        await expect(items.nth(i)).not.toHaveAttribute('open', /.*/);

      for (let i = 0; i < FAQ_COUNT; i++) {
        const item = items.nth(i);
        const summary = item.locator('summary');
        const startsOpen = i === 0;
        await summary.scrollIntoViewIfNeeded();
        // Teclado (o clique do Playwright sem JS espera "estabilidade" que nunca chega, como em US2).
        await summary.focus();
        const key = i % 2 === 0 ? 'Enter' : 'Space';
        await page.keyboard.press(key);
        if (startsOpen) {
          await expect(item).not.toHaveAttribute('open', /.*/);
          await expect(item.locator('p')).toBeHidden();
          await page.keyboard.press(key);
        }
        await expect(item).toHaveAttribute('open', '');
        await expect(item.locator('p')).toBeVisible();
        await expect(item.locator('p')).not.toHaveText('');
        if (!startsOpen) {
          await page.keyboard.press(key);
          await expect(item).not.toHaveAttribute('open', /.*/);
          await expect(item.locator('p')).toBeHidden();
        }
      }

      // Links: âncoras e "Entrar".
      const desktop = vp.width >= DESKTOP_HEADER_MIN;
      await expect(
        page.getByTestId(desktop ? 'landing-header-login' : 'landing-header-login-compact'),
      ).toHaveAttribute('href', '/auth/login');
      const anchors: [string, string][] = [
        ['landing-hero-how', '#como-funciona'],
        ['landing-hero-code-link', '#achou-um-pet'],
        ['landing-footer-plans', '#planos'],
      ];
      if (desktop) {
        anchors.push(
          ['landing-nav-how', '#como-funciona'],
          ['landing-nav-plans', '#planos'],
          ['landing-nav-faq', '#perguntas'],
          ['landing-nav-found', '#achou-um-pet'],
        );
      }
      for (const [testId, hash] of anchors) {
        // Página nova a cada link: sem hash anterior e sem rolagem suave em curso (que atropela a próxima).
        await page.goto('/', { waitUntil: 'load' });
        const link = page.getByTestId(testId);
        await expect(link).toHaveAttribute('href', hash);
        await link.focus();
        await page.keyboard.press('Enter');
        await expect(page).toHaveURL(new RegExp(`${hash}$`));
        await expect(page.locator(hash)).toBeInViewport();
      }
      await page.goto('/', { waitUntil: 'load' });
      await page
        .getByTestId(desktop ? 'landing-header-login' : 'landing-header-login-compact')
        .focus();
      await page.keyboard.press('Enter');
      await page.waitForURL(/\/auth\/login$/, { timeout: NAV_TIMEOUT });
    });

    test('todo texto está no HTML servido (sem depender de JS), inclusive as oito respostas', async ({
      page,
    }) => {
      const html = await (await page.request.get('/')).text();
      for (const q of FAQ_QUESTIONS) expect(html).toContain(q.replace(/&/g, '&amp;'));
      expect(html).toContain('A câmera do celular abre a página.');
      expect(html).toContain('Os valores estão em definição.');
      expect((html.match(/<details/g) ?? []).length).toBe(FAQ_COUNT + 1); // oito perguntas + o menu do celular
      expect(html).not.toMatch(/mensalidade/i);
      expect(html).not.toMatch(/\[N\]|\[A CONFIRMAR\]|\[E-MAIL\]|\[INSTAGRAM\]/);
    });
  });
}

test.describe('landing · menu sem JavaScript (celular)', () => {
  test.use({ javaScriptEnabled: false, viewport: { width: 390, height: 844 } });

  test('o botão abre e fecha a lista pelo teclado e os links funcionam', async ({ page }) => {
    await page.goto('/', { waitUntil: 'load' });
    await page.waitForLoadState('networkidle');
    const list = menuList(page);
    await expect(list).toBeHidden();
    await menuToggle(page).focus();
    await page.keyboard.press('Enter');
    await expect(list).toBeVisible();
    await expect(page.getByTestId('landing-menu-plans')).toBeVisible();
    await page.keyboard.press('Space');
    await expect(list).toBeHidden();

    await page.keyboard.press('Enter');
    await expect(list).toBeVisible();
    await page.getByTestId('landing-menu-plans').focus();
    await page.keyboard.press('Enter');
    await expect(page).toHaveURL(/#planos$/);
    await expect(page.locator('#planos')).toBeInViewport();
  });
});
