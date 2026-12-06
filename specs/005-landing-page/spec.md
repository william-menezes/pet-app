# Feature Specification: Landing page do Faro

**Feature Branch**: `005-landing-page`
**Created**: 2026-12-01
**Status**: Aprovada pelo William em 2026-12-01 (sem a seção "Como funciona", adiada)
**Input**: User description: "Landing page pública do Faro em `tagfaro.com.br/`: explicar em segundos o que a
tag faz e levar o visitante a um único próximo passo ('Quero a tag'). Faixa rolante, cabeçalho fixo, primeira
tela com vídeo do caramelo, demonstração ao vivo da página de resgate, como funciona, por que o Faro, faixa de
resgate em primeiro lugar, perguntas frequentes, chamada final e rodapé. Sem depoimentos, números, notas, selos
ou parceiros que não existem; sem prometer NFC, GPS, bateria ou rastreamento em tempo real."

> **Nota de domínio**: a landing substitui a página inicial provisória da `002` no endereço raiz do domínio.
> Ela não cria conta, não vende e não guarda dados: explica a tag e aponta para o próximo passo. Depende da
> página de resgate da `003` (a demonstração mostra essa mesma página) e das páginas legais da `004`. A spec é
> agnóstica de stack (Princípio IV).

---

## Clarifications

### Decisões já tomadas pelo William (no pedido desta feature)

- A página tem **uma ação**: "Quero a tag". O destino é `TODO(CTA_DESTINATION)`.
- **Nenhum preço, plano ou mensalidade** enquanto `TODO(BILLING_MODEL)` estiver aberto. A pergunta
  "Preciso pagar mensalidade?" fica oculta até lá.
- **Sem** depoimentos, números de usuários, notas, selos ou parceiros.
- **Sem** prometer NFC, GPS, bateria ou rastreamento em tempo real.
- A demonstração roda **só no navegador**: nada é salvo nem enviado.
- **Sem rastreadores de terceiros**. Medição de uso é `TODO(ANALYTICS)`; se entrar, o consentimento vem antes.
- **Fora do escopo**: checkout, preços, planos, área logada nova, blog e depoimentos.
- Uma landing de marca de ração serve de referência de **estrutura** (primeira tela emoldurada, botões em
  pílula com disco de seta, seções alternadas com bordas curvas, rabiscos de traço, perguntas em acordeão).
  Nada de cores, fontes, textos ou ativos dela.

### Session 2026-12-01

- Q: Qual a cor da ação principal: índigo com disco lima (pedido) ou lima (`DESIGN.md`)? → A: **Seguir o
  `DESIGN.md`**: pílula lima com texto tinta, também na landing, sobre fundo claro e sobre o noturno.
- Q: Os padrões visuais novos (disco de seta, rabiscos, faixa rolante, bordas curvas, elementos flutuantes)
  entram no `DESIGN.md`? → A: **Sim, como exclusivos da landing.** Registrados na seção "Landing" do
  `DESIGN.md` em 2026-12-01.
- Q: Para onde vai o "Quero a tag"? → A: **Por ora, sem ação.** `TODO(CTA_DESTINATION)` continua aberto.
- Q: Onde estão a foto e o vídeo? → A: Enviados pelo William. A foto em retrato tem 1856×2304. O vídeo original
  é um MP4 (H.264, 1280×720, 10 s, 3,09 MB, **fundo opaco** e **com trilha de áudio**, que sai da versão
  publicada); pelo chat ele tinha chegado como WebP animado. Os originais ficam em `design/landing/` (fora do
  git).
- Q: A demonstração tem a escolha entre cão e gato? → A: **Não, por ora.** Não há foto de gato; a escolha sai e
  a demonstração usa só o exemplo de cão.
- Q: A imagem da tag de frente e verso pode ir para a página? → A: **Não como está.** Ela mostra um código
  **real** do lote-001 e um QR que pode levar a essa tag. Publicada, deixaria qualquer pessoa abrir a página
  dessa tag ou gastar as tentativas de PIN dela. A imagem precisa ser refeita com um código sintético (ver
  "Pendentes"). A referência fica em `design/landing/`, fora do git, com "NAO-PUBLICAR" no nome.
- Q: A seção "Como funciona" (três passos e imagem da tag) entra nesta versão? → A: **Não.** Sai agora e volta
  depois (ver "Out of Scope"). **Spec aprovada pelo William** com essa mudança.

### Revisão 2 (2026-12-05) — pedido do William, vale sobre os requisitos abaixo

**Onde esta revisão e os requisitos FR-xxx divergirem, vale a revisão.** A tarefa T041 reescreve os FR
afetados para a spec voltar a ser uma só fonte. Três pontos foram decididos com o William em 2026-12-05:

- **Planos entram como prévia de marketing**, sob a exceção registrada na constituição v2.2.0 (Princípio VI):
  nomes e benefícios, preço sempre "R$ [PREÇO]/mês" com o selo "Prévia · valores em definição", funções do
  backlog sempre "Em breve" e sem data. Nenhum plano, tabela, tela ou regra é criado no app, e
  `TODO(BILLING_MODEL)` segue aberto. Isso substitui o "sem preço, plano ou mensalidade" de FR-008, de
  "Out of Scope" e da decisão sobre a pergunta de mensalidade.
- **Vídeo**: o botão de pausa grande sai do hero; o vídeo **para sozinho no último quadro depois de 3 voltas**
  e há um **controle pequeno** (ícone de 44 px, sem texto) para pausar ou retomar (WCAG 2.2.2).
- **Menu do celular não é overlay**: lista que expande abaixo do cabeçalho (mantém FR-042).

**Decisões do William em 2026-12-06 (sobre a Revisão 2)**

- **"Quero a tag" e "Começar com…" enviam para criar conta** (`/auth/criar-conta`). Fecha `TODO(CTA_DESTINATION)`
  para esta versão e substitui "sem ação" de FR-012, da história 1 (cenário 3) e das suposições. Todos são link
  comum (navegação completa), sem domínio externo.
- **Menu do celular (abaixo de 1024 px)**: o botão ao lado do logo passa a ser "Entrar" (contorno, sem lima) no
  lugar de "Quero a tag" compacto, e "Entrar" sai da lista do menu. A partir de 1024 px o cabeçalho não muda.
- **Chip do modo perdido**: fica **"Longe de casa há N dias"** (texto real da página de resgate). Nada a mudar na
  página real nem nas referências de pixels. A spec da 003 (que diz "Perdido há N") é que está defasada.
- **Demonstração no celular**: aceito que a seção rola (prévia até ~70svh e controles acima); do tablet em diante
  ela cabe na altura da tela.
- **Foto da tag**: o William enviou uma foto cujo código impresso é de uma tag real do lote-001 e decidiu
  **queimar esse código** ("Vamos queimar este número da tag. Utilizamos os outros."). A foto **entra** na seção
  "A tag" (no lugar do placeholder, via `TAG_IMAGE`), sob a **exceção pontual ao FR-048A** registrada em
  `docs/decisoes-pivo.md`: vale só para esse código, **só enquanto ele estiver `void` no banco** (procedimento
  em `docs/importar-lote-001.md`, "Passo final"), e **a landing não vai a produção antes disso**. O código não é
  citado por extenso em nenhum arquivo; fica só na imagem. Todos os outros códigos reais seguem proibidos.

**O que muda**

1. **Sai**: a faixa rolante acima do cabeçalho e o botão "Pausar animações". Os elementos flutuantes de "Por
   que o Faro" também saem junto com a seção (ver 5), e o único movimento contínuo que sobra é o vídeo.
2. **Vídeo novo**: `gemini_generated_video_363d9fe0.mp4` (H.264, 1280×720, 10 s, 24 fps, com áudio, que sai).
   A imagem da primeira tela e a prévia de link passam a ser quadros do vídeo novo. Medir se o último e o
   primeiro quadro casam; se houver salto, fundir o fim com o início (cerca de 300 ms) **no próprio arquivo**,
   na geração da mídia. Com "reduzir movimento", só a imagem. O vídeo continua sem atrasar a imagem principal
   (as fontes só entram depois da hidratação e da imagem carregada, como já é).
3. **Nova ordem**: cabeçalho · primeira tela · **Como funciona** · demonstração · **A tag** · **Planos** ·
   faixa "A página do seu pet não depende de pagamento" · perguntas · chamada final · faixa clara **"Achou um
   pet?"** · rodapé. O campo do código sai da 2ª posição e vai para depois da chamada final. O atalho "Achou
   um pet? Digite o código" da primeira tela rola até lá. Sai a frase "Também serve para ativar a sua tag"
   (ativação é fluxo do tutor logado).
4. **Cabeçalho**: desktop — logo · Como funciona · Planos · Perguntas · espaço · Achei um pet · Entrar ·
   Quero a tag. Celular — logo · Quero a tag compacto · botão de menu (lista com os mesmos links).
5. **"Como funciona"** (volta): título "Três passos até a coleira falar." 1) **Ative a tag**: Escaneie o QR,
   digite o PIN que vem na caixa e escolha o pet. 2) **Escolha o que aparece**: Nome, foto, WhatsApp e
   cuidados. O resto fica privado. 3) **Quem achar, escaneia**: A página abre na câmera do celular e a pessoa
   te chama no WhatsApp. Celular: lista vertical numerada. Desktop: três colunas. Ícones do conjunto do
   projeto, sem ilustração genérica.
6. **Demonstração**: celular — a **prévia vem primeiro**, escalada para no máximo cerca de 70svh, e os controles
   logo abaixo (se ficar longo, os interruptores viram uma linha de chips rolável na horizontal acima da
   prévia). Desktop — duas colunas, o celular de exemplo **fixo (`sticky`)** e escalado para caber em
   `calc(100svh - altura do cabeçalho - 48px)` sem cortar. **A seção nunca passa da altura da tela.** O nome
   já vem preenchido com "Paçoca". O texto da prévia é **o da página real**, incluindo o chip do modo
   perdido, hoje "Longe de casa há 2 dias" (o pedido citava "Perdido há 2 dias"; a spec 003 diz "Perdido há",
   mas o código e os testes da página real dizem "Longe de casa há": **decisão do William pendente**, e a
   landing não altera o texto da página real).
7. **"A tag"** (substitui "Por que o Faro"): título "Pequena na coleira. Fácil para quem acha." Imagem da tag
   (frente com o logo completo, verso com QR e código): **placeholder rotulado** "[FOTO DA TAG FRENTE/VERSO]"
   até haver imagem **com código sintético** (a recebida mostra um código real e continua proibida,
   FR-048A). Quatro diferenciais: **Sem app para quem encontra.** Qualquer celular com câmera abre a página.
   · **Sem bateria, sem recarga.** Não tem o que carregar nem o que desligar. · **Código de reserva.** Se o
   QR arranhar, o código impresso embaixo abre a mesma página. · **Aviso a cada leitura.** Você recebe um
   e-mail quando alguém abre a página, com a região aproximada, ou o ponto exato, se a pessoa permitir.
   "Você escolhe o que aparece" sai (a demonstração já mostra). Dados físicos (material, tamanho,
   resistência à água) **não aparecem** até serem confirmados. Celular: imagem em cima e diferenciais em uma
   coluna.
8. **Planos** (nova, prévia): título "Escolha o plano. O resgate vem nos dois." Selo "Prévia · valores em
   definição". **Essencial** (um pet): 1 pet e 1 tag · página de resgate e modo perdido · aviso a cada leitura ·
   carteira de saúde com até [N] lançamentos por mês, selo "Em breve" · botão "Começar com o Essencial"
   (contorno). **Família** (selo "Mais completo"): até [N] pets, uma tag para cada · tudo do Essencial · até
   [N] lançamentos por mês, "Em breve" · compartilhar pets com a família ou um cuidador, "Em breve" · botão
   "Começar com o Família" (lima). Dois cartões lado a lado no desktop e empilhados no celular, com o
   recomendado primeiro. **Os [N] não são publicados**: onde o pedido deixa [N], o texto sai sem o número
   ("com limite mensal de lançamentos") até o William decidir. **"Começar com…" não leva a lugar nenhum por
   ora** (mesmo estado do "Quero a tag", `TODO(CTA_DESTINATION)`). Logo abaixo, a faixa navy com o focinho:
   "A página do seu pet não depende de pagamento." / "Nenhuma cobrança desliga uma tag ativa: a página de
   resgate e o aviso de cada leitura continuam valendo."
9. **Perguntas**: todas fechadas, **exceto a primeira**. Mantém as seis atuais e acrescenta "O que acontece se
   eu cancelar o plano?" (A tag e a página de resgate continuam funcionando. Você perde só os recursos do
   plano.) e "Quanto custa?" (Os valores estão em definição.). **"Funciona para gatos?" não entra** até a
   resposta ser confirmada (nada de "[RESPOSTA A CONFIRMAR]" em página pública, FR-009).
10. **Chamada final** sem a foto cortada pelo rodapé (espaço embaixo ou foto alinhada à base de propósito).
    **Faixa clara** (`#F7F8F8`) "Achou um pet com a tag do Faro?" / "Obrigado por parar para ajudar. Digite o
    código de 9 caracteres impresso embaixo do QR." com campo (máscara `XXXX-XXXX-X`) e "Abrir a página do pet".
11. **Rodapé** refeito: logo e "O caminho de volta para casa." · colunas Produto (Como funciona, Planos,
    Perguntas), Conta (Entrar, Achei um pet) e Legal (Termos de uso, Política de privacidade), que empilham no
    celular · linha final "© 2026 Faro · tagfaro.com.br" · links sem sublinhado permanente · focinho gigante
    navy 600 decorativo. **A coluna "Contato" (e-mail, Instagram) e o CNPJ não aparecem** até
    `TODO(CONTATO)`/`TODO(REDES)` (FR-009).
12. **Animação ao rolar**: atraso de 60–80 ms entre itens de lista; o hero não anima na entrada.
13. **Mobile first de verdade**: testar em 320, 360, 390, 768, 1024 e 1440 px; título do primeira tela com
    `clamp()` (40–46 px no celular); botões principais com largura total no celular; `svh`/`dvh` em tudo que
    depende da altura da tela.

### Pendências do pedido que o projeto já tinha resolvido

- `TODO(BRAND_TYPE)` **fechado em 2026-11-21** (`docs/decisoes-pivo.md`): títulos e botões em **Outfit**,
  texto em **Inter**. Vale para a landing.
- `TODO(LOGO_SVG)`: os SVG com o wordmark em Outfit **já estão no repositório** desde 2026-11-21 (wordmark
  para fundo claro, para fundo escuro e para fundo lima, mais o focinho). A landing usa esses arquivos e nunca
  recria o logo com texto. Falta o William confirmar que são os definitivos.

### Decisões tomadas nesta spec (revisar)

- **Campo para digitar o código da tag (User Story 2, acréscimo ao pedido).** Quem não conseguiu ler o QR
  digita o endereço raiz e cai na landing. Se ela for só uma página de vendas, quem está com um pet perdido ao
  lado não tem para onde ir. A resposta "E se o QR arranhar?" das perguntas frequentes só é verdadeira com o
  campo. O mesmo campo serve ao tutor que quer ativar a tag sem usar a câmera.
- **Ajustes de texto** para o que o produto de fato faz (detalhe na seção "Texto da página"):
  - "Ative em 2 minutos" passa a ser "em poucos minutos" (vale quando a seção "Como funciona" voltar). A meta
    da `003` é concluir a ativação em até 5 minutos, contando criar a conta e cadastrar o pet.
  - A localização do aviso: a região aproximada vem **sempre**; o ponto exato vem **se a pessoa permitir**. O
    texto do pedido dava a entender que sem permissão não vinha localização nenhuma.
  - "A página do seu pet nunca sai do ar. Em nenhum plano." vira uma promessa sobre cobrança. "Nunca sai do
    ar" é uma garantia de disponibilidade que ninguém pode dar, e "em nenhum plano" sugere que existem planos.
  - "O novo dono ativa com um PIN novo" vira "tutor", que é o vocabulário do produto (`PRODUCT.md`).
  - "Quero a tag para o [nome]" vira "Quero a tag para [nome]". O cadastro não diz o sexo do pet, e a página
    de resgate já evita artigo pelo mesmo motivo.
  - A faixa âmbar do modo perdido na demonstração mostra o texto real da página de resgate ("Me perdi de
    casa."), e não "Estou perdido".
- **Sem janelas sobrepostas** (menu suspenso, diálogo, folha). É a mesma regra da página de resgate. No
  celular, o cabeçalho mostra só o essencial.
- **Pausa de toda animação contínua.** O pedido previa parar a faixa rolante ao passar o mouse, o que não
  serve para teclado nem toque. Todo movimento que começa sozinho e dura mais de 5 segundos ganha um controle
  visível de pausa (critério 2.2.2 da WCAG).
- **Rodapé sem contato e sem redes** até `TODO(CONTATO)` e `TODO(REDES)`. Nada de link vazio ou provisório
  numa página pública.
- **Lista de espera ("Em breve") fora desta spec** até `TODO(WAITLIST)`. Ela traria coleta de dados pessoais
  (com `TODO(LEGAL_TEXTS)` ainda aberto) e anunciaria funções do roadmap (Princípio VI).
- **Foto e vídeo mostram cachorros diferentes.** A imagem que aparece antes do vídeo (e no lugar dele, com
  "reduzir movimento") é um **quadro do próprio vídeo**, para o cachorro não trocar quando o vídeo começa. A
  foto em retrato vai para a chamada final e para o exemplo da demonstração; a prévia de link usa um quadro
  do vídeo (formato horizontal).
- **Sem wordmark atrás do cachorro.** O vídeo tem fundo opaco, então nenhum texto fica atrás dele.
- **"Como funciona" leva à demonstração.** Sem a seção dos três passos, o link do cabeçalho, o "Ver como
  funciona" da primeira tela e o link do rodapé apontam para a demonstração, que mostra o que acontece quando
  alguém escaneia a tag.

### Pendentes (não bloqueiam o plano)

- **Destino do "Quero a tag"** (`TODO(CTA_DESTINATION)`): se um dia for formulário de interesse, entra coleta de
  dados pessoais e a spec ganha uma história nova (consentimento, retenção, proteção contra automação).

---

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Visitante entende o que é o Faro e pede a tag (Priority: P1)

Um tutor de cão ou gato abre tagfaro.com.br no celular, vindo de um link ou de uma busca. Em poucos segundos
entende que é uma tag com QR para a coleira, que quem achar o pet não precisa de app e que ele decide o que
aparece. Rola a página, vê na demonstração o que aparece para quem escaneia e por que confiar, e toca em
"Quero a tag".

**Why this priority**: é o objetivo da página. As outras histórias levam para cá.

**Independent Test**: abrir o endereço raiz num celular sem estar logado, ler a primeira tela, seguir cada link
do cabeçalho até a sua seção e tocar em "Quero a tag" em cada lugar onde ele aparece, conferindo que todos levam
ao mesmo destino.

**Acceptance Scenarios**:

1. **Dado** um visitante no celular, **Quando** a página abre, **Então** a primeira tela mostra o logo, o
   título, o subtítulo, "Quero a tag" e "Ver como funciona" sem rolar.
2. **Dado** o cabeçalho, **Quando** o visitante toca em "Como funciona" (que leva à demonstração), "Por que o
   Faro" ou "Perguntas", **Então** a página rola até a seção e o título dela não fica escondido atrás do
   cabeçalho fixo.
3. **Dado** qualquer "Quero a tag" (cabeçalho, primeira tela, fim da demonstração, chamada final), **Quando**
   tocado, **Então** segue o mesmo destino configurado. Sem destino (o estado atual), nenhum deles faz nada e
   nenhum erro aparece.
4. **Dado** um visitante que já tem conta, **Quando** toca em "Entrar", **Então** vai para a entrada do app e,
   se já tiver sessão, segue para o painel.
5. **Dado** a página rolada, **Quando** o topo sai de vista, **Então** o cabeçalho continua visível e ganha
   fundo e uma sombra leve.
6. **Dado** o vídeo tocando, **Quando** o visitante usa o botão de pausar, **Então** o vídeo para, e o mesmo
   botão o retoma.
7. **Dado** um aparelho com a preferência "reduzir movimento", **Quando** a página abre, **Então** a primeira
   tela mostra só a foto, a faixa rolante fica parada, os rabiscos já aparecem desenhados e nada flutua.
8. **Dado** uma rede móvel lenta, **Quando** a página abre, **Então** a foto e o título aparecem primeiro, e o
   vídeo só começa a baixar depois deles.
9. **Dado** qualquer texto da página, **Quando** revisado, **Então** nenhum promete localização em tempo real,
   GPS, NFC, bateria, preço ou plano, e nenhum cita usuários, notas, selos, parceiros ou depoimentos.

---

### User Story 2 - Quem achou um pet digita o código da tag (Priority: P1)

Uma pessoa acha um pet com a tag do Faro, mas o QR está arranhado ou a câmera não lê. Ela digita
tagfaro.com.br, vê logo no começo da página "Achou um pet? Digite o código da tag", digita os 9 caracteres
impressos embaixo do QR e chega à página da tag. O mesmo campo serve ao tutor que recebeu a tag e quer
ativá-la sem câmera.

**Why this priority**: Rescue-First (Princípio I). O endereço raiz é para onde vai quem não conseguiu ler o QR.
A resposta "E se o QR arranhar?" depende deste campo.

**Independent Test**: na landing, digitar um código de teste de cada situação (vinculado, disponível,
inexistente, com o dígito verificador errado, e um válido escrito com minúsculas, hífens, espaços e `O`/`I`/`L`)
e conferir o destino de cada um.

**Acceptance Scenarios**:

1. **Dado** a primeira tela, **Quando** o visitante procura como digitar um código, **Então** o campo, ou um
   atalho para ele, está visível sem rolar e sem competir com "Quero a tag".
2. **Dado** um código válido em qualquer forma (minúsculas, com ou sem hífen, com espaços, com `O`, `I` ou `L`
   no lugar de `0`, `1` e `1`), **Quando** o visitante confirma, **Então** vai para o endereço da tag, que mostra
   a página certa para ela (resgate, "não ativada" ou "não encontrada", como na `003`).
3. **Dado** um código com o dígito verificador errado ou com o tamanho errado, **Quando** o visitante confirma,
   **Então** vê na hora, sem sair da página e sem consulta ao servidor, uma mensagem que diz como conferir o
   código.
4. **Dado** um visitante que cola o endereço inteiro da tag (com ou sem `https://`), **Quando** confirma,
   **Então** o campo usa o código do fim do endereço.
5. **Dado** o celular, **Quando** o campo recebe foco, **Então** o teclado não corrige nem põe maiúscula
   automática, e a página não dá zoom sozinha.

---

### User Story 3 - Visitante testa como fica a página do pet dele (Priority: P2)

Na seção "Veja o que aparece quando alguém escaneia", o visitante digita o nome do pet e liga ou desliga o que
aparece. Ao lado, ou logo acima no celular, um celular mostra a página de resgate
mudando na hora. Ele liga o modo perdido e vê o bloco âmbar. No fim, toca em "Quero a tag para Paçoca".

**Why this priority**: é o principal gancho da página. Mostra a promessa central ("você escolhe o que aparece")
em vez de só dizer. Depende da página de resgate da `003`, mas não das outras histórias.

**Independent Test**: com a rede do navegador monitorada, mudar cada controle da demonstração e conferir que a
prévia muda, que nenhuma requisição sai e que recarregar a página volta ao exemplo.

**Acceptance Scenarios**:

1. **Dado** a seção aberta pela primeira vez, **Quando** aparece, **Então** mostra um exemplo pronto: nome
   "Paçoca", WhatsApp e temperamento ligados, a foto de exemplo, e a prévia identificada como exemplo.
2. **Dado** o campo do nome, **Quando** o visitante digita, **Então** o nome na prévia muda a cada letra.
3. **Dado** as chaves de WhatsApp, telefone, temperamento e cuidados, **Quando** o visitante liga ou desliga uma
   delas, **Então** o item aparece ou some da prévia, como aconteceria na página real.
4. **Dado** a chave do modo perdido, **Quando** ligada, **Então** a prévia mostra o bloco âmbar da página real,
   com exemplos de há quanto tempo sumiu, selo de recompensa e recado do tutor; **Quando** desligada, a prévia
   volta ao normal.
5. **Dado** a prévia, **Quando** o visitante toca no botão do WhatsApp ou no telefone dentro dela, **Então** nada
   acontece: nenhuma conversa, ligação ou página abre.
6. **Dado** a demonstração em uso, **Quando** o visitante muda qualquer controle, **Então** nenhuma requisição
   de rede sai e nada fica guardado no aparelho; recarregar volta ao exemplo.
7. **Dado** um visitante usando só o teclado, **Quando** percorre a seção, **Então** alcança e opera todos os
   controles, o foco nunca entra nos botões de dentro da prévia, e a mudança na prévia não rouba o foco.
8. **Dado** o celular, **Quando** o visitante muda um controle, **Então** vê o efeito na prévia sem perder o
   lugar onde estava no formulário.
9. **Dado** o nome preenchido, **Quando** o visitante chega ao fim da seção, **Então** a ação diz "Quero a tag
   para [nome]" e segue o destino de sempre (hoje, nenhum); com o nome vazio, diz "Quero a tag".

---

### User Story 4 - Visitante tira dúvidas nas perguntas frequentes (Priority: P2)

Antes de pedir, o tutor quer saber se aparece o endereço dele, se a tag tem GPS e o que acontece se perder a
tag. Ele abre as perguntas que interessam e lê as respostas.

**Why this priority**: tira as objeções que impedem o pedido. Funciona sem as outras histórias.

**Independent Test**: abrir e fechar cada pergunta com toque, mouse e teclado, e buscar uma palavra de uma
resposta fechada com a busca do navegador.

**Acceptance Scenarios**:

1. **Dado** a lista de perguntas, **Quando** o visitante toca numa pergunta ou a aciona pelo teclado, **Então**
   a resposta abre, e fecha no mesmo gesto.
2. **Dado** um leitor de tela, **Quando** o foco está numa pergunta, **Então** ele anuncia se ela está aberta ou
   fechada.
3. **Dado** `TODO(BILLING_MODEL)` aberto, **Quando** a lista aparece, **Então** a pergunta sobre mensalidade não
   está nela.
4. **Dado** a página ainda sem os scripts carregados, **Quando** o visitante toca numa pergunta, **Então** a
   resposta abre do mesmo jeito.

---

### User Story 5 - O Faro aparece bem em buscas e em links compartilhados (Priority: P3)

Alguém cola tagfaro.com.br numa conversa de WhatsApp ou numa rede social e o link vira um cartão com a foto do
caramelo, o nome e uma frase. Quem busca "tag QR coleira pet" encontra a landing com título e descrição certos.

**Why this priority**: amplia o alcance, mas a página cumpre o objetivo sem isso.

**Independent Test**: passar o endereço por validadores de prévia de link e de dados estruturados, e conferir
que um endereço de tag continua fora das buscas e com prévia genérica.

**Acceptance Scenarios**:

1. **Dado** o endereço raiz colado no WhatsApp, **Quando** a prévia aparece, **Então** mostra a foto, o título e
   a descrição da landing.
2. **Dado** um buscador, **Quando** lê a landing, **Então** encontra título, descrição, idioma PT-BR e os dados
   da organização, sem preço.
3. **Dado** o endereço de uma tag, **Quando** um buscador ou uma prévia de link o lê, **Então** a página
   continua fora das buscas e com a prévia genérica da `003`, sem herdar nada da landing.

---

### Edge Cases

- Um caminho de um segmento que parece um código de tag nunca abre a landing, e a raiz nunca abre a página da
  tag. Nenhum endereço fixo do site pode ter o formato de um código (Princípio VIII).
- A raiz com parâmetros de campanha (por exemplo `?utm_source=`) abre a landing normalmente, e nada é medido.
- A raiz com âncora (por exemplo `/#perguntas`) abre já na seção.
- Nome do pet muito longo na demonstração: limitado ao mesmo tamanho do cadastro real; a prévia não quebra.
- Nome com emoji, símbolos ou marcação: aparece como texto, nunca é interpretado.
- O vídeo falha ou o formato não é suportado: a foto fica e nenhum erro aparece.
- Aparelho com economia de dados ligada: o vídeo não baixa e fica a foto.
- Página sem scripts (bloqueados ou ainda carregando): textos, links, perguntas e páginas legais funcionam, e a
  demonstração mostra o exemplo pronto. Nenhum conteúdo fica invisível à espera de uma animação.
- Tutor logado abrindo a raiz: vê a mesma landing; "Entrar" o leva ao painel.
- Aparelho no tema escuro: a landing continua no tema claro (a primeira tela é escura por desenho, não por tema).
- Tela de 320 px de largura e zoom de 200%: sem rolagem horizontal e sem perda de conteúdo.
- Serviço do app fora do ar: a landing abre igual, porque não depende dele.

## Requirements *(mandatory)*

### Functional Requirements

**Endereço e separação das rotas**

- **FR-001**: A landing DEVE ser servida no endereço raiz e ser igual para todos os visitantes, sem conteúdo
  personalizado, pronta para abrir sem esperar o servidor montar a página.
- **FR-002**: Um caminho de um segmento que, normalizado como o código (Princípio VIII), tenha o formato do
  código DEVE abrir a página da tag. A landing NUNCA abre para ele, e a raiz NUNCA abre a página da tag.
- **FR-003**: Nenhum endereço fixo do site (páginas, arquivos públicos como mapa do site e regras para robôs,
  imagens e vídeo da landing) PODE ter o formato de um código depois de normalizado. Um teste automático com a
  lista de endereços reservados DEVE reprovar a entrada de um endereço nesse formato.
- **FR-004**: A landing NÃO PODE aumentar o que a página de resgate baixa, e NÃO PODE carregar o app
  autenticado nem a biblioteca de autenticação.
- **FR-005**: A landing NÃO PODE depender do serviço de dados do app para abrir ou funcionar.

**Estrutura e conteúdo**

- **FR-006**: A página DEVE ter, nesta ordem: cabeçalho, primeira tela, "Como funciona", demonstração, "A tag",
  "Planos" (prévia), faixa "A página do seu pet não depende de pagamento", perguntas frequentes, chamada final,
  faixa clara "Achou um pet?" e rodapé. (Revisão 2: a faixa rolante saiu e o campo do código foi para depois da
  chamada final.)
- **FR-007**: Os textos DEVEM seguir a seção "Texto da página". Mudanças de texto passam pelo William.
- **FR-008**: A página NÃO PODE ter depoimentos, números de usuários, notas, selos, parceiros nem prometer NFC,
  GPS, bateria ou localização em tempo real. **Planos** só aparecem como prévia (constituição v2.2.0, Princípio
  VI): preço sempre "R$ [PREÇO]" ao lado do selo "Prévia · valores em definição", funções do backlog sempre
  "Em breve" e sem data, e nenhum valor numérico de preço, limite de pets ou de lançamentos. Nada de plano é
  criado no app.
- **FR-009**: Enquanto os `TODO` correspondentes estiverem abertos, a pergunta sobre mensalidade, o contato e as
  redes do rodapé e a lista de espera NÃO aparecem. Nenhum texto provisório ou link vazio vai a público.
- **FR-010**: O cabeçalho DEVE ficar fixo no topo e ganhar fundo e sombra leve quando a página rola. A partir de
  1024 px: logo, "Como funciona", "Planos", "Perguntas", "Achei um pet", "Entrar" e "Quero a tag". Abaixo disso:
  logo, "Quero a tag" compacto e um botão de menu que **expande uma lista abaixo do cabeçalho**, sem camada por
  cima, sem prender o foco, que fecha com Esc e ao tocar num link e que funciona antes do JavaScript.
- **FR-011**: O logo DEVE vir sempre dos arquivos oficiais, na versão certa para o fundo, e NUNCA ser recriado
  com texto.
- **FR-012**: Todo "Quero a tag" DEVE seguir o mesmo destino, definido num único lugar
  (`TODO(CTA_DESTINATION)`). **Por ora não há destino** (decisão do William em 2026-12-01): os botões aparecem
  e não fazem nada, sem erro. Ligar o destino depois é uma mudança num lugar só, sem mexer nos textos.
- **FR-013**: "Entrar" DEVE levar à entrada do app que já existe.

**Primeira tela e vídeo**

- **FR-014**: A primeira tela DEVE ser o painel noturno emoldurado do `DESIGN.md` ("Landing"), com o vídeo
  do caramelo em loop, o título, o subtítulo, "Quero a tag" e "Ver como funciona" (leva à demonstração).
- **FR-015**: A imagem da primeira tela DEVE ser um quadro do próprio vídeo e ser a primeira imagem a
  aparecer, com prioridade de carregamento, para a troca pelo vídeo ficar invisível. O vídeo só começa a baixar
  depois que a página aparece. Ele não tem áudio, tem cerca de 1080 px de largura e no máximo 3 MB.
- **FR-015A**: A foto em retrato do caramelo DEVE ser usada na chamada final (recortada com a borda de cima em
  arco) e como foto do exemplo da demonstração. A prévia de link usa um quadro do vídeo, porque o formato da
  prévia é horizontal e o retrato não cabe nele sem cortar o cachorro (ajuste do plano, 2026-12-01).
- **FR-016**: O vídeo DEVE tocar no máximo 3 voltas e parar no primeiro quadro (que é o do pôster), e ter um
  **controle pequeno** (ícone de 44 px, sem texto) para pausar e retomar, operável por toque, mouse e teclado,
  com nome acessível que diz o estado e sem ficar coberto por outra seção. Depois de parado, o controle retoma
  por mais 3 voltas. O arquivo tem o fim fundido ao início (cerca de 300 ms) para a volta não dar salto.
- **FR-017**: Com "reduzir movimento" ou economia de dados, o vídeo NÃO toca nem baixa: fica a foto.
- **FR-018**: Se o vídeo não puder tocar, a foto fica e nenhum erro aparece.
- **FR-019**: Nenhum texto fica atrás do vídeo. O vídeo recebido tem fundo opaco; o wordmark gigante atrás do
  cachorro só entraria com um vídeo novo, de fundo transparente nos navegadores suportados.
- **FR-020**: Rabiscos de traço em lima se desenham em volta da cabeça do cachorro quando a página abre, em
  menos de 2 segundos.

**Campo do código**

- **FR-021**: O campo (na faixa clara depois da chamada final) DEVE aceitar o código em qualquer forma e
  normalizá-lo exatamente como o contrato do código (Princípio VIII), exibindo-o com a máscara `XXXX-XXXX-X`
  enquanto se digita. Se a pessoa colar o endereço inteiro da tag, o campo usa o código do fim e o texto colado
  não é alterado. A frase "Também serve para ativar a sua tag" não existe: ativar é fluxo do tutor logado.
- **FR-022**: O dígito verificador DEVE ser conferido antes de sair da página. Código válido leva ao endereço da
  tag; código inválido mostra na hora uma mensagem que diz como conferir, sem consulta ao servidor.
- **FR-023**: O campo NÃO PODE revelar nada sobre a tag. Quem decide o que mostrar é a página da tag, com as
  mesmas três situações e o mesmo limite de acessos da `003`.
- **FR-024**: O campo DEVE ter rótulo visível e ajuda que diz onde o código fica impresso, e não pode ter
  correção ou maiúscula automática.

**Demonstração**

- **FR-025**: O formulário DEVE ter o nome do pet e chaves para WhatsApp, telefone, temperamento, cuidados e
  modo perdido. Não há escolha de espécie: o exemplo é de cão.
- **FR-026**: A prévia DEVE ser a própria página de resgate da `003`, com a mesma aparência que ela tem na
  largura de um celular, mesmo numa tela de computador. Não é uma cópia: uma mudança na página de resgate
  aparece na demonstração sem trabalho extra.
- **FR-027**: Adaptar a página de resgate para a demonstração NÃO PODE mudar nada do que quem achou um pet vê.
- **FR-028**: A prévia DEVE mudar a cada alteração. Nada é salvo (nem no aparelho), nada é enviado, nenhuma
  requisição de rede sai, e recarregar volta ao exemplo.
- **FR-029**: Os dados de exemplo DEVEM ser fictícios e reconhecíveis como tal: a foto de exemplo, um número de
  telefone que não pertence a ninguém, um código de tag sintético, temperamento e cuidados de exemplo. A prévia
  é identificada como exemplo.
- **FR-030**: As ações de contato dentro da prévia NÃO fazem nada. Os controles de dentro da prévia ficam fora da
  ordem do teclado, e a prévia tem uma descrição acessível do que mostra.
- **FR-031**: Com o modo perdido ligado, a prévia DEVE mostrar o bloco âmbar da página real, com exemplos de há
  quanto tempo sumiu, selo de recompensa e recado do tutor.
- **FR-032**: O nome do pet DEVE ter o mesmo limite de tamanho do cadastro real e aparecer sempre como texto.
- **FR-033**: A ação do fim da seção DEVE dizer "Quero a tag para [nome]", sem artigo, e "Quero a tag" com o nome
  vazio.
- **FR-034**: Antes de a página ficar interativa, a demonstração DEVE mostrar o exemplo pronto.

**Perguntas frequentes**

- **FR-035**: As perguntas DEVEM abrir e fechar por toque, mouse e teclado, expor o estado aberto ou fechado a
  tecnologias assistivas, funcionar antes dos scripts carregarem e manter as respostas na página, para a busca do
  navegador e os buscadores as acharem.

**Movimento**

- **FR-036**: As animações DEVEM ser leves e não atrasar o carregamento: entrada suave das seções ao rolar (uma
  vez só, 300–400 ms, com 60–80 ms entre itens de uma lista), rabiscos da primeira tela e o vídeo. O hero não
  anima na entrada. Não há faixa rolante nem elementos flutuantes.
- **FR-037**: Todo movimento que começa sozinho e dura mais de 5 segundos (hoje, só o vídeo) DEVE poder ser
  pausado por um controle visível, por toque, mouse e teclado (ver FR-016).
- **FR-038**: Com "reduzir movimento", nada se move. Nenhum conteúdo depende de animação para aparecer.

**Aparência**

- **FR-039**: A página DEVE seguir o sistema visual do Faro (`DESIGN.md`): cores, Outfit nos títulos e botões,
  Inter no texto, anel de foco, alvos de toque de 44 px ou mais, contraste de 4,5:1 em texto e 3:1 em controles.
  A ação principal é a pílula lima com texto tinta. Lima nunca é texto sobre branco. Âmbar só aparece no modo
  perdido da demonstração.
- **FR-040**: A página DEVE ficar no tema claro em qualquer preferência do aparelho.
- **FR-041**: A página DEVE funcionar em três larguras (celular, tablet a partir de 768 px, desktop a partir de
  1280 px), começando pelo celular, sem rolagem horizontal a partir de 320 px e com zoom de 200% sem perda.
- **FR-042**: A página NÃO PODE usar janelas sobrepostas (menu suspenso, diálogo, folha).
- **FR-043**: Os padrões visuais próprios da landing são os da seção "Landing" do `DESIGN.md` (botão com disco
  de seta, primeira tela emoldurada, faixa rolante, rabiscos, seções com borda curva, focinho e pedaços de QR
  flutuando, moldura de celular, acordeão, cabeçalho fixo). Eles NÃO PODEM aparecer em outras telas.

**Acessibilidade**

- **FR-044**: A página DEVE atender a WCAG 2.1 AA: zoom liberado, foco visível, navegação completa por teclado
  (incluindo demonstração, campo do código e perguntas), atalho para pular ao conteúdo, hierarquia de títulos,
  idioma PT-BR declarado, texto alternativo nas imagens que informam e imagens decorativas ocultas para leitores
  de tela.

**Busca e compartilhamento**

- **FR-045**: A landing DEVE ter título, descrição e prévia de link (foto do caramelo, título e descrição) para
  WhatsApp e redes sociais.
- **FR-046**: A landing DEVE descrever a organização em dados estruturados, sem preço.
- **FR-047**: O mapa do site DEVE listar a landing e as páginas legais, e nunca um código de tag. As regras para
  robôs liberam a landing. As páginas de tag continuam fora das buscas e com a prévia genérica da `003`.

**Privacidade**

- **FR-048**: A página NÃO PODE fazer requisição a serviços de terceiros (fontes, imagens e vídeo vêm do próprio
  domínio), gravar cookies ou carregar rastreadores. Qualquer medição futura (`TODO(ANALYTICS)`) exige
  consentimento antes.
- **FR-048A**: Nenhuma imagem, texto ou exemplo da landing PODE mostrar o código ou um QR legível de uma tag
  real. Os exemplos usam um código sintético, com o formato e o dígito verificador válidos e fora de qualquer
  lote. Um teste automático DEVE conferir que os códigos de exemplo não estão nos lotes disponíveis no ambiente.
- **FR-049**: A página NÃO PODE coletar dados pessoais. Se o destino do "Quero a tag" for um formulário, ele
  entra por uma história nova, com consentimento, retenção e proteção contra automação definidos.

**Idioma**

- **FR-050**: Todo texto DEVE passar pelo mecanismo de tradução do app. No MVP só existe PT-BR.

### Texto da página (rascunho)

Os trechos marcados com **ajuste** mudaram em relação ao pedido. O motivo está em "Decisões tomadas nesta spec".

| Seção | Texto |
|---|---|
| Faixa rolante | faro · o caminho de volta para casa · sem app para quem encontra · sem bateria · você escolhe o que aparece · |
| Cabeçalho | Como funciona · Por que o Faro · Perguntas · Entrar · **Quero a tag** |
| Primeira tela: título | Se ele se perder, a coleira fala por ele. |
| Primeira tela: subtítulo | Uma tag com QR Code. Quem encontrar seu pet escaneia com a câmera do celular e fala com você na hora, sem precisar de app. |
| Primeira tela: ações | **Quero a tag** · Ver como funciona |
| Campo do código (**novo**) | **Achou um pet com a tag do Faro?** Digite o código de 9 caracteres impresso embaixo do QR. Botão: "Abrir a página do pet". Ajuda: "Também serve para ativar a sua tag." Erro: "Esse código não confere. Veja se digitou os 9 caracteres que aparecem embaixo do QR." |
| Demonstração: título | Veja o que aparece quando alguém escaneia |
| Demonstração: apoio | Teste com o nome do seu pet. Nada aqui é salvo nem enviado. |
| Demonstração: controles | Nome do pet · Botão do WhatsApp · Telefone · Temperamento · Cuidados importantes · Modo perdido |
| Demonstração: ação | Quero a tag para [nome] (**ajuste**: sem artigo) |
| Por que o Faro: 1 | **Sem app para quem encontra.** Qualquer celular com câmera abre a página. |
| Por que o Faro: 2 | **Sem bateria, sem recarga.** A tag funciona sempre. |
| Por que o Faro: 3 | **Você escolhe o que aparece.** Nome, foto, WhatsApp, cuidados: o resto fica privado. |
| Por que o Faro: 4 | **Aviso a cada leitura.** Você recebe um e-mail quando alguém abre a página do seu pet, com a região aproximada, ou o ponto exato se a pessoa permitir. (**ajuste**) |
| Faixa de resgate | **A página do seu pet não depende de pagamento.** Nenhuma cobrança desliga uma tag ativa: a página de resgate e o aviso de cada leitura continuam valendo. (**ajuste**: era "nunca sai do ar. Em nenhum plano.") |
| Perguntas: 1 | **Quem escaneia vê meu endereço?** Não. Só aparece o que você liberar, e o endereço nem é cadastrado. |
| Perguntas: 2 | **Quem encontra precisa baixar algum app?** Não. A câmera do celular abre a página. |
| Perguntas: 3 | **A tag tem GPS?** Não. Ela não tem bateria nem rastreia em tempo real. Quando alguém abre a página do seu pet, você recebe a região aproximada da leitura e, se a pessoa permitir, o ponto exato. (**ajuste**) |
| Perguntas: 4 | **E se o QR arranhar?** Embaixo do QR há um código de 9 caracteres. É só digitar em tagfaro.com.br, no campo "Achou um pet?". (**ajuste**) |
| Perguntas: 5 | **E se eu perder a tag?** Você pede uma segunda via com código novo, e a antiga deixa de funcionar na hora. |
| Perguntas: 6 | **Posso passar a tag para outro pet ou outra pessoa?** Sim. Você libera a tag no app e recebe um PIN novo. Com ele, a tag é ativada de novo, para outro pet seu ou de outro tutor. (**ajuste**) |
| Perguntas: oculta | **Preciso pagar mensalidade?** `TODO(BILLING_MODEL)`: não aparece até a decisão. |
| Chamada final | **Coloque o Faro na coleira hoje.** · **Quero a tag** |
| Rodapé | Logo branco · Como funciona · Perguntas · Entrar · Termos de uso · Política de privacidade. Contato `TODO(CONTATO)` e redes `TODO(REDES)`: ocultos até a decisão. |
| Texto alternativo da foto | Cachorro caramelo com a tag do Faro pendurada na coleira. |

### Key Entities

- **Exemplo da demonstração**: nome do pet e as escolhas de WhatsApp, telefone, temperamento, cuidados e modo
  perdido, sobre um perfil de exemplo fixo (foto, telefone e código sintéticos). Existe só na tela do visitante enquanto a página está aberta. Nunca é
  salvo, enviado ou associado a ninguém.
- **Destino do "Quero a tag"**: um único endereço configurável, usado por todos os botões
  (`TODO(CTA_DESTINATION)`).
- **Endereços reservados**: a lista de caminhos fixos do site que nunca podem ser lidos como código de tag.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Num celular com rede 4G simulada, a foto da primeira tela e o título aparecem em até 2,5 segundos
  em 90% das aberturas, e a página não pula de lugar enquanto carrega (deslocamento acumulado abaixo de 0,1).
- **SC-002**: A auditoria automatizada de qualidade, em celular, dá nota de 90 ou mais em desempenho,
  acessibilidade, boas práticas e busca.
- **SC-003**: Zero violações automáticas de acessibilidade de nível A e AA nas três larguras, com a demonstração
  em uso e as perguntas abertas.
- **SC-004**: Em teste com pelo menos 5 pessoas que nunca viram o Faro, ao menos 4 explicam, depois de 10
  segundos na primeira tela, que a tag tem um QR que quem achar o pet escaneia sem app para falar com o tutor.
- **SC-005**: 100% dos endereços reservados abrem a página certa e 100% dos códigos de teste abrem a página da
  tag. A landing nunca abre para um código, e um código nunca abre a landing.
- **SC-006**: 100% dos códigos válidos digitados no campo, em qualquer forma aceita, levam à página da tag, e
  100% dos inválidos são barrados antes de qualquer consulta ao servidor.
- **SC-007**: Zero requisições a domínios de terceiros e zero cookies no carregamento e no uso da página.
- **SC-008**: Zero requisições de rede durante o uso da demonstração.
- **SC-009**: O que a página de resgate baixa não aumenta com a chegada da landing.
- **SC-010**: Colado no WhatsApp, o endereço raiz mostra a prévia com foto, título e descrição.

## Assumptions

- Os tokens do pedido batem com a escala do `DESIGN.md`: "Noturno" é o navy 900 (`#0E1336`, fundo da primeira
  tela, igual ao fundo do vídeo, e do rodapé) e "Índigo" é o navy 700 (`#25337A`, a cor de marca). Lima e âmbar
  são os mesmos.
- A landing substitui a página inicial provisória da `002` no mesmo endereço, e os testes que conferem a página
  antiga são atualizados.
- "Quero a tag" repetido em quatro lugares é a mesma ação e não fere a regra de uma ação principal por tela.
- As fotos são geradas por IA pelo William, como as das telas (`docs/decisoes-pivo.md`). O pet de exemplo da
  demonstração é o Paçoca, o mascote das telas.
- A landing chega a produção pela esteira normal. Como não depende do serviço de dados, pode ir ao ar antes do
  app abrir, mas "Entrar" só faz sentido com o app no ar.
- "Quero a tag" fica sem ação até `TODO(CTA_DESTINATION)`. **Risco**: em produção, um botão que não faz nada
  frustra quem quer comprar. A recomendação é definir o destino antes de a landing ir ao ar.

## Dependencies

- **`003-tag-qr`**: a página de resgate (a demonstração a mostra), a regra que reconhece um código no endereço e
  o teste da lista de endereços reservados. A branch desta spec parte da `003-tag-qr`, porque a `develop` ainda
  não tem a `002`, a `003` nem a `004`.
- **`002-ui-zardui`**: sistema visual, fontes e logos.
- **`004-conta-tutor`**: páginas de Termos e Privacidade (texto em `TODO(LEGAL_TEXTS)`) e a entrada do app.
- **Ativos do William**, com os originais em `design/landing/` (fora do git):
  - **recebidos**: vídeo do caramelo (`caramelo-loop.mp4`, original; `caramelo-loop.webp`, cópia do chat) e
    foto em retrato (`caramelo-retrato.jpg`);
  - a imagem da tag de frente e verso não é usada nesta versão. A recebida tem um código real e fica só como
    referência visual.

## Out of Scope

- Checkout, preços **reais**, planos **funcionais** (a landing só mostra a prévia, constituição v2.2.0), área
  logada nova, blog e depoimentos.
- Lista de espera, até `TODO(WAITLIST)`.
- Medição de uso, até `TODO(ANALYTICS)`.
- Contato, redes e CNPJ no rodapé, até `TODO(CONTATO)` e `TODO(REDES)`.
- Pergunta "Funciona para gatos?", até a resposta ser confirmada.
- Números de pets e de lançamentos mensais nos planos (`[N]`), até o William decidir.
- Enviar a foto do próprio pet na demonstração.
- Escolha entre cão e gato na demonstração (volta quando houver foto de gato).
- Imagem da tag de frente e verso: hoje há um placeholder rotulado (`TAG_IMAGE.src = null`). A imagem precisa de
  um código sintético e de um QR que não leve a nenhuma tag real (FR-048A; sugestão `7K3M-Q9XA-C`); "FRENTE" e
  "VERSO" viram texto da página, não ficam dentro da imagem.
- Traduções para EN e ES (a arquitetura fica pronta).
- Qualquer mudança no que a página de resgate mostra a quem achou um pet (inclui o texto do chip do modo
  perdido, hoje "Longe de casa há N", que a spec da 003 chama de "Perdido há N": decisão do William pendente).
