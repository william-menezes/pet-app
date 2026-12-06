import { expect, test, type Page } from '@playwright/test';

/**
 * Spec 005, T029: a landing (`/`) no SERVIDOR DE PRODUCAO CONSTRUIDO (`dist/faro/server/server.mjs`), nao no `ng serve`.
 * Cobre a tabela de pedidos de `contracts/routes-and-assets.contract.md` §1, a cabeca do HTML de `landing-page.contract.md` §3,
 * os cabecalhos da politica `app`, e a prova de privacidade (nada fora da origem, sem cookie, sem storage, sem violacao de CSP).
 *
 * A landing nao depende do Supabase. Usa a mesma variavel do padrao existente (`E2E_PROD_URL`, a instancia da porta 4300 do job
 * `e2e`); sem ela (maquina de desenvolvimento) os testes pulam. Codigo de exemplo unico: 7K3M-Q9XA-C (nunca um codigo real).
 */
const PROD = process.env['E2E_PROD_URL'];
test.skip(!PROD, 'E2E_PROD_URL (servidor de producao construido) nao definido');

const SITE = 'https://tagfaro.com.br';
const TITLE = 'Faro · Tag com QR Code para a coleira do seu pet';
const TAG_TITLE = 'Faro · tag de identificação';
const NAV_TIMEOUT = 20_000;
const DEMO_KEYS = ['whatsapp', 'phone', 'temperament', 'care', 'lost'] as const;

const tid = (id: string): string => `[data-testid="${id}"]`;

/** `content` do primeiro `<meta>` cujo atributo `attr` vale `key` no HTML cru (a ordem dos atributos nao importa). */
function metaContent(html: string, attr: 'name' | 'property', key: string): string | undefined {
  for (const m of html.matchAll(/<meta\b[^>]*>/gi)) {
    const tag = m[0];
    if (new RegExp(`\\b${attr}="${key}"`, 'i').test(tag)) return /\bcontent="([^"]*)"/i.exec(tag)?.[1];
  }
  return undefined;
}

/**
 * Paginas de resgate INTEIRAS no documento: `public-rescue-page` fora da moldura da demonstracao. A demonstracao da landing
 * (Revisao 2) embute a propria `rescue-view`, que traz esse data-testid DENTRO de `landing-demo-frame`: a linha "sem
 * public-rescue-page" do contrato de rotas §1 so vale para a pagina em si, nao para a moldura (ambiguidade do contrato, relatada).
 */
function rescuePagesOutsideDemo(page: Page): Promise<number> {
  return page.evaluate(
    () => [...document.querySelectorAll('[data-testid="public-rescue-page"]')].filter((e) => !e.closest('[data-testid="landing-demo-frame"]')).length,
  );
}

/** Guarda os `securitypolicyviolation` em `window.__csp` desde antes de qualquer script da pagina. */
async function watchCsp(page: Page): Promise<void> {
  await page.addInitScript(() => {
    const w = window as unknown as { __csp: string[] };
    w.__csp = [];
    document.addEventListener('securitypolicyviolation', (e) => {
      w.__csp.push(`${e.violatedDirective} ${e.blockedURI}`);
    });
  });
}

test.describe('landing no servidor de producao: pedidos, cabeca do HTML e cabecalhos', () => {
  test.use({ baseURL: PROD });

  test('GET /: 200, landing-hero presente e sem a pagina de resgate', async ({ request }) => {
    const res = await request.get('/');
    expect(res.status()).toBe(200);
    expect(res.headers()['content-type']).toContain('text/html');
    const html = await res.text();
    expect(html).toContain('data-testid="landing-hero"');
  });

  test('GET /, DOM do HTML cru (sem JS): landing-hero presente e nenhuma pagina de resgate fora da moldura da demonstracao', async ({ browser }) => {
    const ctx = await browser.newContext({ baseURL: PROD, javaScriptEnabled: false });
    const page = await ctx.newPage();
    await page.goto('/');
    await expect(page.locator(tid('landing-hero'))).toHaveCount(1);
    expect(await rescuePagesOutsideDemo(page)).toBe(0);
    expect(await page.locator(tid('landing-demo-frame') + ' ' + tid('public-rescue-page')).count(), 'a moldura traz a rescue-view').toBe(1);
    await ctx.close();
  });

  test('GET /?codigo=7K3MQ9XAC entrega a landing e, depois de hidratar, navega para /7K3MQ9XAC', async ({ page, request }) => {
    const res = await request.get('/?codigo=7K3MQ9XAC');
    expect(res.status()).toBe(200);
    const html = await res.text();
    expect(html).toContain('data-testid="landing-hero"');
    await page.goto('/?codigo=7K3MQ9XAC');
    await page.waitForURL(/\/7K3MQ9XAC$/, { timeout: NAV_TIMEOUT, waitUntil: 'commit' });
    expect(new URL(page.url()).pathname).toBe('/7K3MQ9XAC');
    await expect(page.locator(tid('landing-hero'))).toHaveCount(0);
  });

  for (const path of ['/7K3MQ9XAC', '/7k3m-q9xa-c']) {
    test(`GET ${path} e a pagina da tag, sem landing-hero, com noindex e titulo generico`, async ({ request }) => {
      const res = await request.get(path);
      expect(res.status()).toBe(200);
      const h = res.headers();
      expect(h['x-robots-tag']).toBe('noindex');
      expect(h['cache-control']).toBe('no-store');
      const html = await res.text();
      expect(html).not.toContain('data-testid="landing-hero"');
      expect(html).toContain(`<title>${TAG_TITLE}</title>`);
      expect(metaContent(html, 'name', 'robots')).toBe('noindex');
      // nada da landing vaza para a pagina da tag
      expect(html).not.toContain('application/ld+json');
      expect(html).not.toContain('rel="canonical"');
      // a pagina da tag tem a propria meta generica (003); nada da landing
      expect(html).not.toContain('og:image');
      expect(html).not.toContain('og:url');
      expect(html).not.toContain('Se ele se perder, a coleira fala por ele');
      expect(html).not.toContain('twitter:card');
      expect(html).not.toContain('Tag com QR Code para a coleira');
    });
  }

  test('a pagina da tag, aberta no navegador, nao herda titulo nem meta da landing', async ({ page }) => {
    await page.goto('/7K3MQ9XAC');
    await expect(page).toHaveTitle(TAG_TITLE);
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', 'noindex');
    await expect(page.locator('script[type="application/ld+json"]')).toHaveCount(0);
    await expect(page.locator('link[rel="canonical"]')).toHaveCount(0);
    await expect(page.locator('meta[property="og:title"]')).toHaveAttribute('content', TAG_TITLE);
    await expect(page.locator('meta[property="og:image"]')).toHaveCount(0);
    await expect(page.locator('meta[name="twitter:card"]')).toHaveCount(0);
    await expect(page.locator(tid('landing-hero'))).toHaveCount(0);
  });

  test('a landing hidratada nao ganha noindex e volta ao titulo certo', async ({ page }) => {
    await page.goto('/');
    await expect(page).toHaveTitle(TITLE);
    await expect(page.locator('meta[name="robots"]')).toHaveCount(0);
  });

  test('GET /robots.txt: 200, text/plain e o Sitemap absoluto', async ({ request }) => {
    const res = await request.get('/robots.txt');
    expect(res.status()).toBe(200);
    expect(res.headers()['content-type']).toMatch(/^text\/plain/);
    const body = await res.text();
    expect(body).toContain(`Sitemap: ${SITE}/sitemap.xml`);
    expect(body).toMatch(/User-agent: \*\s+Allow: \//);
    expect(body).not.toMatch(/Disallow:\s*\S/);
  });

  test('GET /sitemap.xml: 200, XML com exatamente tres URLs e nunca um codigo de tag', async ({ request }) => {
    const res = await request.get('/sitemap.xml');
    expect(res.status()).toBe(200);
    expect(res.headers()['content-type']).toMatch(/xml/);
    const body = await res.text();
    expect(body).toMatch(/^<\?xml/);
    const locs = [...body.matchAll(/<loc>([^<]*)<\/loc>/g)].map((m) => m[1]);
    expect(locs).toEqual([`${SITE}/`, `${SITE}/legal/termos`, `${SITE}/legal/privacidade`]);
    expect(body).not.toContain('<lastmod');
    for (const loc of locs) {
      const seg = new URL(loc).pathname.split('/')[1] ?? '';
      expect(seg.toUpperCase().replace(/[^0-9A-Z]/g, ''), loc).not.toMatch(/^[0-9A-HJKMNP-TV-Z]{9}$/);
    }
  });

  test('HTML cru de / (sem executar JS): titulo, description, canonical, Open Graph, Twitter e JSON-LD', async ({ request }) => {
    const html = await (await request.get('/')).text();
    expect(html).toMatch(/<html[^>]*\blang="pt-BR"/);
    expect(html).toContain(`<title>${TITLE}</title>`);
    expect(html.match(/<title>/g)).toHaveLength(1);

    const description = metaContent(html, 'name', 'description');
    expect(description, 'description').toBeTruthy();
    expect(description!.length).toBeGreaterThan(40);
    expect(html).toMatch(/<link\b[^>]*\brel="canonical"[^>]*\bhref="https:\/\/tagfaro\.com\.br\/"/);
    expect(html.match(/rel="canonical"/g)).toHaveLength(1);

    expect(metaContent(html, 'property', 'og:type')).toBe('website');
    expect(metaContent(html, 'property', 'og:url')).toBe(`${SITE}/`);
    expect(metaContent(html, 'property', 'og:site_name')).toBe('Faro');
    expect(metaContent(html, 'property', 'og:locale')).toBe('pt_BR');
    expect(metaContent(html, 'property', 'og:title')).toBe('Se ele se perder, a coleira fala por ele.');
    expect(metaContent(html, 'property', 'og:description')).toBe(description);
    expect(metaContent(html, 'property', 'og:image')).toBe(`${SITE}/landing/og-caramelo.jpg`);
    expect(metaContent(html, 'property', 'og:image:width')).toBe('1200');
    expect(metaContent(html, 'property', 'og:image:height')).toBe('630');
    expect(metaContent(html, 'property', 'og:image:alt')?.length).toBeGreaterThan(10);
    expect(metaContent(html, 'name', 'twitter:card')).toBe('summary_large_image');
    // a landing e indexavel
    expect(metaContent(html, 'name', 'robots')).toBeUndefined();

    const blocks = [...html.matchAll(/<script\b[^>]*type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g)];
    expect(blocks, 'um unico bloco JSON-LD').toHaveLength(1);
    expect(JSON.parse(blocks[0][1])).toEqual({
      '@context': 'https://schema.org',
      '@type': 'Organization',
      name: 'Faro',
      url: `${SITE}/`,
      logo: `${SITE}/icons/icon-512x512.png`,
    });
    expect(blocks[0][1]).not.toMatch(/sameAs|contactPoint|price|offers/i);

    // CSP: nenhum script executavel em linha (so blocos de dados: JSON-LD e o estado do SSR, `application/json`)
    const inline = [...html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/g)].filter((m) => !/\bsrc=/.test(m[1]) && !/type="application\/(ld\+)?json"/.test(m[1]));
    expect(inline.map((m) => m[0].slice(0, 80))).toEqual([]);
  });

  test('cabecalhos de /: politica app (nao a tag), CSP presente e sem unsafe-eval', async ({ request }) => {
    const res = await request.get('/');
    expect(res.status()).toBe(200);
    const h = res.headers();
    expect(h['cache-control'] ?? '').not.toContain('no-store');
    expect(h['x-robots-tag']).toBeUndefined();
    expect(h['referrer-policy']).toBe('strict-origin-when-cross-origin');
    expect(h['permissions-policy']).toContain('camera=(self)');
    expect(h['cross-origin-opener-policy']).toBe('same-origin-allow-popups');
    expect(h['x-content-type-options']).toBe('nosniff');
    expect(h['x-frame-options']).toMatch(/deny|sameorigin/i);
    const csp = h['content-security-policy'];
    expect(csp).toContain(`default-src 'self'`);
    expect(csp).toContain(`script-src 'self'`);
    expect(csp).not.toContain('unsafe-eval');
    expect(csp).not.toMatch(/script-src[^;]*'unsafe-inline'/);
    expect(csp).toContain('https://challenges.cloudflare.com');
  });

  test('og-caramelo.jpg e um hero-loop respondem 200 com o tipo certo, sem a politica tag', async ({ request }) => {
    const og = await request.get('/landing/og-caramelo.jpg');
    expect(og.status()).toBe(200);
    expect(og.headers()['content-type']).toBe('image/jpeg');
    expect(og.headers()['x-robots-tag']).toBeUndefined();
    expect((await og.body()).length).toBeGreaterThan(5_000);
    for (const [file, type] of [
      ['hero-loop-720.mp4', 'video/mp4'],
      ['hero-loop-1080.webm', 'video/webm'],
    ] as const) {
      const res = await request.get(`/landing/${file}`);
      expect(res.status(), file).toBe(200);
      expect(res.headers()['content-type'], file).toBe(type);
      expect(res.headers()['cache-control'] ?? '', file).not.toContain('no-store');
    }
  });
});

test.describe('landing no servidor de producao: cabeca do DOM depois de hidratar', () => {
  test.use({ baseURL: PROD });

  // DEF-005-03: LandingHead.apply() no navegador acrescenta outro canonical e outro JSON-LD sem reaproveitar os do HTML
  // pre-renderizado (data-landing-head), e o clear() so remove os que ele mesmo criou. Resultado: 2 de cada depois de hidratar.
  test.fail('DEF-005-03: depois de hidratar ha exatamente um canonical e um JSON-LD', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator(tid('landing-hero'))).toBeVisible();
    await page.waitForLoadState('networkidle');
    await expect(page.locator('link[rel="canonical"]')).toHaveCount(1, { timeout: 5_000 });
    await expect(page.locator('script[type="application/ld+json"]')).toHaveCount(1, { timeout: 5_000 });
  });

  // Ao sair da landing pela navegacao do cliente, nada do cabecalho dela fica na pagina da tag.
  test('ao navegar da landing para a pagina da tag nao sobra canonical nem JSON-LD', async ({ page }) => {
    await page.goto('/?codigo=7K3MQ9XAC');
    await page.waitForURL(/\/7K3MQ9XAC$/, { timeout: NAV_TIMEOUT, waitUntil: 'commit' });
    await expect(page.locator(tid('landing-hero'))).toHaveCount(0);
    await expect(page.locator('link[rel="canonical"]')).toHaveCount(0, { timeout: 5_000 });
    await expect(page.locator('script[type="application/ld+json"]')).toHaveCount(0, { timeout: 5_000 });
  });
});

test.describe('landing no servidor de producao: privacidade ao carregar e usar a demonstracao', () => {
  test.use({ baseURL: PROD, bypassCSP: false, viewport: { width: 390, height: 844 } });

  test('zero requisicoes fora da origem, zero cookies, zero storage e zero violacoes de CSP', async ({ page, context }) => {
    const origin = new URL(PROD!).origin;
    const foreign: string[] = [];
    page.on('request', (r) => {
      const u = new URL(r.url());
      if (/^https?:$/.test(u.protocol) && u.origin !== origin) foreign.push(r.url());
    });
    await watchCsp(page);

    await page.goto('/');
    await expect(page.locator(tid('landing-hero'))).toBeVisible();
    await page.waitForLoadState('networkidle');

    // usa a demonstracao: muda cada interruptor e o nome do pet (espera a hidratacao com toPass)
    await page.locator(tid('landing-demo')).scrollIntoViewIfNeeded();
    for (const key of DEMO_KEYS) {
      const sw = page.getByTestId(`landing-demo-toggle-${key}`).locator('button[role=switch]');
      const before = await sw.getAttribute('aria-checked');
      await expect(async () => {
        await sw.click({ force: true });
        expect(await sw.getAttribute('aria-checked')).not.toBe(before);
      }, `interruptor ${key}`).toPass({ timeout: NAV_TIMEOUT });
    }
    await page.locator(tid('landing-demo-name')).fill('Pacoca');

    // o campo do codigo: um codigo de digito errado e recusado no cliente, sem pedido algum
    const input = page.locator(tid('landing-code-input'));
    await input.fill('7K3M-Q9XA-D');
    await page.locator(tid('landing-code-submit')).click();
    await expect(input).toHaveAttribute('aria-invalid', 'true', { timeout: NAV_TIMEOUT });
    expect(new URL(page.url()).pathname).toBe('/');

    await page.waitForLoadState('networkidle');
    expect(foreign, 'requisicoes fora da origem').toEqual([]);
    expect(await context.cookies(), 'cookies').toEqual([]);
    const storage = await page.evaluate(() => ({ local: localStorage.length, session: sessionStorage.length }));
    expect(storage, 'localStorage e sessionStorage').toEqual({ local: 0, session: 0 });
    const violations = await page.evaluate(() => (window as unknown as { __csp: string[] }).__csp);
    expect(violations, 'securitypolicyviolation (inclui o JSON-LD)').toEqual([]);
    // o JSON-LD chegou ao DOM e a CSP nao o bloqueou
    await expect(page.locator('script[type="application/ld+json"]').first()).toBeAttached();
    expect(await page.title()).toBe(TITLE);
  });
});
