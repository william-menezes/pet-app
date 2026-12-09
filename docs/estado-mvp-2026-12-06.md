# Estado do MVP em 2026-12-06: o que falta para fechar a etapa

Resultado da auditoria das caixas dos `tasks.md` contra o código, os testes, os `execution-log.md` e o git. **Foi
só leitura: nenhum teste foi executado nesta auditoria.** "Feita" significa que o arquivo ou o teste existe e cumpre a
tarefa, não que passa hoje (o último CI verde conhecido é o do PR nº 14, a conferir).

| Spec | Abertas | Feitas | Observação |
|---|---|---|---|
| 001-login | 7 | 48 | as caixas nunca tinham sido marcadas; 6 parciais e a T050 |
| 002-ui-zardui | 0 | 80 | T070 estava feita, só o texto estava velho |
| 003-tag-qr | 12 | 100 | nenhuma feita por completo (ver abaixo) |
| 004-conta-tutor | 6 | 102 | 4 de QA com Supabase local, 2 dependem do William |
| 005-landing-page | 1 | 44 | T031: o job do Lighthouse precisa rodar verde no GitHub |

## 1. Só código ou QA (não dependem de ninguém)

| Item | O que fazer |
|---|---|
| 004 T093 | rodar `npm run lint` e `check:ui`; reinterpretar o "diff vazio" (a 004 já foi mesclada e a landing mexe em `public`) |
| 004 T094 | tabela item a item dos 12 pontos do portão de segurança (as peças existem; precisa Supabase local) |
| 004 T095 | quickstart §4–§6 num banco recém-criado (`supabase db reset`) |
| 004 T096 | relatório final (por último, depende de T065, T094 e T095) |
| 003 T093 | provar o job `e2e-real` verde e conferir cobertura das telas de contingência, cadastro e diálogo de PIN |
| 003 T097 | corrigir as divergências do `quickstart.md` (seed e senha, PINs em `e2e/fixtures`, `admin-labels` inexistente, `.env`, `NG_ALLOWED_HOSTS`) e rodar do zero |
| 003 T100 | escrever `docs/dominio-tagfaro.md` (checklist; a execução é do William) |
| 003 T107 | roteiro de rotação da chave no `quickstart.md`; spec no caminho pedido ou ajustar a tarefa para `e2e-real/gate-security.spec.ts` |
| 001 T033 / T045 | e2e do login com mensagem genérica idêntica (e-mail inexistente × senha errada) e de expiração de sessão |
| 001 T003 | conferir `environment.development.ts` |

## 2. Dependem do William ou de ambiente

| Item | De quê |
|---|---|
| 003 T024A, T037A, T025 | preview da Vercel atrás do SSO (precisa token de bypass ou login); a T025 já tem código e testes e só falta marcar |
| 003 T037 | decidir o orçamento de JS da rota da tag: 100 kB não é alcançável (~133 kB hoje, ~122 kB com todos os cortes) |
| 003 T084, T085 | ~~fonte e máscaras~~ (entregues em 2026-12-09; máscaras gravadas no banco); falta **implementar** `admin-labels` e o teste cruzado, e conferir 2 ou 3 etiquetas impressas |
| 003 T099 | decidir se ainda quer a página estática de pré-lançamento ou fechar como obsoleta (a contingência real é `contingency-view`) |
| 004 T065, 001 T034, T039 | Google real: ligar o provedor no painel, cadastrar `/auth/callback`, testar |
| 004 T108 (captcha) | chaves do Cloudflare Turnstile e ligar o desafio (T104) |
| 001 T050 | quickstart manual ponta a ponta |
| 005 T031 | rodada verde do job `lighthouse` no GitHub (risco: LCP com ~70 ms de folga, TBT instável) |

## 3. Bloqueiam produção (fora das tarefas)

1. ~~**Código queimado do lote-001**~~: **feito em 2026-12-09**. Lote importado (54 códigos, 53 disponíveis, 1 `void`) e conferido pelo MCP; migrations 0036 e 0037 registradas.
2. **E-mail e SMS**: `TODO(EMAIL_PROVIDER)` (a conta do Google do projeto já existe) e `TODO(SMS_PROVIDER)`; sem celular confirmado ninguém ativa uma tag.
3. **Contingência no domínio**: página no ar em `tagfaro.com.br` antes de qualquer tag sair (constituição, Princípio I).
4. **Domínio**: renovar com anos de antecedência (Princípio VIII).
5. **Textos legais** (`TODO(LEGAL_TEXTS)`) e **retenção** (`TODO(RETENCAO)`).
6. ~~**Repositório público**~~: decidido em 2026-12-06: **continua público** (a Vercel só publica sem plano pago assim). Conferir os termos do plano gratuito da Vercel (uso não comercial).
7. **Gate humano**: `/security-review` e `/code-review` (a 003 teve rodada de correções depois do merge, mas sem registro de um `/security-review` separado).

## 4. Pode esperar

`TODO(BILLING_MODEL)` e os números dos planos (a landing só mostra prévia), `TODO(PIN_LENGTH)`, remoção de
`docs/primeng.md`, `TODO(CONTATO)` e `TODO(REDES)` (a landing esconde o que falta).

## 5. Correções de caminho achadas na auditoria (os `tasks.md` descrevem arquivos que mudaram)

- 001 T015: o helper está em `src/app/core/session/session-persistence.ts`.
- 001 T020b: substituída por `scripts/security/check-headers.mjs` e `e2e-real/headers.spec.ts`.
- 001 T026: as rotas de auth estão em `src/app/app.routes.ts`.
- 004 T108: os e2e de cabeçalhos estão em `e2e-real/headers.spec.ts` (não existe `e2e/security/`).
- 001, Google: `supabase/config.toml` tem o provedor em `enabled = false`, com a nota "staging/prod: true"; não há registro de que
  foi ligado no painel.

## Atualização de 2026-12-09

- Importação do lote-001 concluída e verificada (ver `docs/importar-lote-001.md`, "Registro").
- Novo risco a decidir: o projeto Supabase está no plano **gratuito** (pausa por inatividade e sem backup), incompatível com "o QR nunca cai em erro".
