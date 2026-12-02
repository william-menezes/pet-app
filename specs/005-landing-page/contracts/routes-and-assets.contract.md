# Contrato: rotas reservadas, arquivos públicos e mídia

## 1. Rotas (Princípio VIII)

- A rota `''` continua sendo a landing, em `Prerender`, e a ordem das rotas não muda (fixas → `tagCodeMatcher`
  → `**`).
- **Nenhum caminho novo de um segmento** é criado no roteador por esta feature.
- O título da rota `''` passa a ser `Faro · Tag com QR Code para a coleira do seu pet`.

### Segmentos reservados (teste em `app.routes.spec.ts`)

O conjunto testado contra `looksLikeTagCode` passa a ser a união de:
1. o primeiro segmento de cada rota fixa (como hoje);
2. `api`, do Express (como hoje);
3. **cada entrada do primeiro nível de `public/`** (pastas e arquivos, com extensão), lida do disco pelo
   teste. Hoje: `favicon.ico`, `favicon.svg`, `fonts`, `icons`, `logos`, `manifest.webmanifest`,
   `ngsw-worker.js`; depois desta feature, também `landing`, `robots.txt` e `sitemap.xml`.

O teste reprova se algum deles, normalizado, tiver 9 caracteres do alfabeto do código.

### Cabeçalhos (`scripts/security/check-headers.mjs`)

Novas amostras, que têm de cair na política `app` (e não na `tag`): `/robots.txt`, `/sitemap.xml`,
`/landing/hero-loop-1080.mp4`, `/landing/og-caramelo.jpg`. `vercel.json` e `src/security-headers.ts` **não
mudam**.

### E2E

| Pedido | Esperado |
|---|---|
| `GET /` | 200, `data-testid="landing-hero"` presente, sem `public-rescue-page` |
| `GET /?codigo=7K3MQ9XAC` | 200, a landing; depois de hidratar, navega para `/7K3MQ9XAC` |
| `GET /7K3MQ9XAC`, `GET /7k3m-q9xa-c` | página da tag (qualquer um dos estados da `003`), sem `landing-hero` |
| `GET /robots.txt` | 200, `text/plain`, contém `Sitemap: https://tagfaro.com.br/sitemap.xml` |
| `GET /sitemap.xml` | 200, XML com exatamente `/`, `/legal/termos` e `/legal/privacidade` |

## 2. Arquivos estáticos novos

`public/robots.txt`:

```text
User-agent: *
Allow: /

Sitemap: https://tagfaro.com.br/sitemap.xml
```

`public/sitemap.xml`: as três URLs absolutas em `https://tagfaro.com.br`, sem `lastmod`. Nunca um código de tag.

## 3. Mídia (`public/landing/`)

Gerada por `scripts/landing-assets/build.mjs` a partir de `design/landing/` (fora do git). Lista, origem e tetos
em `research.md` R7. Regras:

- O script é a única forma de gerar esses arquivos. Rodar de novo com os mesmos originais dá o mesmo resultado.
- O script **falha** se um arquivo passar do teto.
- Vídeos sem trilha de áudio (o original tem uma), com `+faststart`.
- **Nenhuma imagem pode mostrar código ou QR de tag real** (FR-048A). A referência
  `design/landing/mockup-tag-REFERENCIA-codigo-real-NAO-PUBLICAR.png` nunca é lida pelo script.
- Os arquivos de `public/landing/` são versionados (o repositório é público; nenhum deles tem dado real).
