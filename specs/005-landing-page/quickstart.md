# Quickstart: verificar a landing

## Pré-requisitos

- Branch `005-landing-page`; `npm install`.
- Para gerar a mídia: ffmpeg no `PATH` e os originais em `design/landing/` (`caramelo-loop.mp4`,
  `caramelo-retrato.jpg`).

## Gerar a mídia

```bash
node scripts/landing-assets/build.mjs     # grava public/landing/ e falha se algum arquivo passar do teto
```

## Rodar e olhar

```bash
npm start                                  # http://localhost:4200/
```

Confira à mão, em 390, 768 e 1440 px:
1. A primeira tela aparece com a foto; o vídeo entra depois e o botão de pausa o para.
2. Com "reduzir movimento" ligado no sistema (ou no DevTools), não há vídeo, a faixa fica parada e nada flutua.
3. "Como funciona" e "Ver como funciona" levam à demonstração; "Por que o Faro" e "Perguntas" levam às seções.
4. Campo do código:
   - `7k3m q9xa c` e `https://tagfaro.com.br/7K3M-Q9XA-C` abrem a página da tag;
   - `7K3MQ9XAD` mostra o erro sem sair da página.
5. Demonstração: cada interruptor muda a prévia; o nome muda a cada letra; com a rede monitorada no DevTools,
   nenhuma requisição sai; tocar no WhatsApp da prévia não faz nada.
6. "Quero a tag" (quatro lugares) não faz nada e não mostra erro.

## Testes

```bash
npm run lint
npm test -- --watch=false
npm run build && npm run check:ui && npm run check:bundle && npm run check:headers && npm run check:templates
npx playwright test e2e/landing.spec.ts e2e/rescue-pixels.spec.ts   # local (dev server)
```

No CI: `e2e-real/landing-prod.spec.ts`, axe em `e2e-real/a11y-screens.spec.ts` e o job `lighthouse`
(relatório como artefato).

## Prova de que a página de resgate não mudou

```bash
# 1) ANTES de trocar as classes (tarefa do gate): grava as referências
npx playwright test e2e/rescue-pixels.spec.ts --update-snapshots
# 2) DEPOIS da troca: tem de passar com diferença zero
npx playwright test e2e/rescue-pixels.spec.ts
```

## Lighthouse local (opcional)

```bash
npm run build
NG_ALLOWED_HOSTS=localhost PORT=4300 node dist/faro/server/server.mjs &
npx @lhci/cli@<versão fixada no lighthouserc> autorun --config=lighthouserc.json
```
