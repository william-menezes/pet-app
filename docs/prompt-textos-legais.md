# Prompt para o agente dos textos legais do Faro

> Para colar na conversa com o agente. Foi escrito em 2026-12-06 com os fatos do que **está construído**, não do que se pretende.
> Os campos entre `[A DEFINIR]` são decisões do William que o agente **não pode inventar**.

---

Você vai redigir três documentos jurídicos em português do Brasil para o **Faro**, e uma tabela de retenção de dados. Você não é
advogado e não deve fingir que é: escreva minutas completas e boas para revisão por um advogado, e marque claramente o que depende de
decisão do William ou de validação jurídica. Não invente fatos, números, certificações, nome de empresa, CNPJ, endereço ou prazos.

## 1. O que é o Faro e como ganha dinheiro

O Faro é uma **tag de coleira com QR Code** para ajudar um pet perdido a voltar para casa. O **tutor** (dono do cão ou gato) compra a tag
física, que vem com um cartão com um PIN de ativação, cria uma conta, cadastra o pet e ativa a tag digitando o PIN. Se o pet se perde,
**quem o encontra** (uma pessoa qualquer, que nunca ouviu falar do Faro) escaneia o QR com a câmera do celular, **sem instalar app**, e
abre uma **página pública de resgate** com as informações que o tutor escolheu mostrar (nome e foto do pet, temperamento, cuidados
importantes, primeiro nome do tutor) e um botão que abre o WhatsApp do tutor. O tutor recebe um e-mail a cada leitura da tag e vê o
histórico no app, com a localização da leitura (aproximada, ou exata se quem achou permitir).

**O Faro não é rastreador.** A tag não tem GPS, bateria nem NFC e não localiza o pet em tempo real. Ela só garante que quem achar o pet
consiga falar com o tutor. Os textos não podem prometer localização, recuperação do pet nem tempo de resposta.

**Modelo de negócio (ainda não fechado).** A venda da tag física é a base. Duas coisas estão em aberto e os textos devem ter
cláusulas **alternativas e marcadas**: (a) cobrança por **assinatura** (planos Essencial e Família, hoje só em prévia na landing, valores
`[A DEFINIR]`) ou por **tag comprada** (pagamento único); (b) o que cada plano inclui. Regras que **já são decididas** e valem em
qualquer cenário: o **aviso de leitura por e-mail é gratuito para sempre**; **nenhuma cobrança, limite de plano ou cancelamento desliga
uma tag já ativada nem a página de resgate dela**; limites de plano só impedem **novos** vínculos de tag. Funções de saúde do pet
(vacinas, lembretes) e compartilhamento com a família ainda **não existem**: se forem citadas, só como "em breve", sem data.
Sem gateway de pagamento no MVP. Pretende-se vender para consumidores pessoa física no Brasil (aplica-se o CDC).

## 2. O objetivo dos textos (leia antes de escrever)

Os textos têm três trabalhos. **(1) Cumprir a LGPD (Lei 13.709/2018)**, o CDC (Lei 8.078/1990) e o Marco Civil da Internet (Lei
12.965/2014), com transparência de verdade, não texto defensivo ilegível. **(2) Proteger o tutor e quem achou o pet**: a página de
resgate é "internet aberta"; só aparece o que o tutor liberou. **(3) Proteger o Faro** de promessas que não pode cumprir (recuperação do
pet, funcionamento sem falhas, conduta de terceiros). O leitor típico é um tutor leigo, no celular, às vezes ansioso: use **frases curtas,
voz acolhedora e clara, sem juridiquês** onde der, e, quando um termo técnico for necessário, explique-o na hora. Vocabulário do produto:
**tutor** (nunca "dono" nem "usuário"), **tag** (nunca "dispositivo"), **página de resgate**, **modo perdido**, **quem achou**. Sem emoji. Não
copie texto de outros sites.

## 3. Documentos a entregar

1. **Termos de uso** (tutores e visitantes da página de resgate): quem pode usar (maiores de 18 anos), a conta, a tag e o PIN, o que a
   tag faz e **não faz** (sem GPS, sem garantia de recuperação), uso adequado e proibido (usar a página ou o contato de resgate para
   assédio, golpe, spam; cadastrar dados de terceiros; revender ou clonar tags), responsabilidade do tutor pelo que publica, regras de
   **passar a tag adiante, desvincular e segunda via** (perdida: o código antigo é anulado na hora; danificada: reimprime o mesmo
   código), suspensão ou bloqueio de código, **compromisso de continuidade do domínio e da página de resgate**, limitação de
   responsabilidade **dentro dos limites do CDC** (não renuncie direitos que a lei não deixa renunciar), alterações dos termos, foro e
   lei aplicável. Cláusulas de **preço, cobrança, cancelamento, arrependimento (art. 49 do CDC) e reembolso** devem ficar em blocos
   alternativos `[ASSINATURA]` e `[TAG COMPRADA]`, sem valores.
2. **Política de privacidade** (LGPD): quem é o controlador `[A DEFINIR: razão social, CNPJ, endereço, e-mail de contato]` e o
   encarregado/DPO `[A DEFINIR]`; **quais dados**, **para quê**, **base legal de cada finalidade** (art. 7º), com quem compartilha,
   transferência internacional, por quanto tempo guarda (ver tabela), **direitos do titular** (art. 18) e como exercê-los, segurança,
   cookies, crianças, alterações. Tem de tratar **os dois públicos**: o **tutor** (titular da conta) e **quem achou o pet** (visitante).
3. **Tabela e texto da política de retenção**: para cada categoria de dado, a finalidade, a base legal, o **prazo proposto** e o
   gatilho de eliminação ou anonimização (ver seção 5). Marque cada prazo como **proposta para validação**.

Entregue em **Markdown**, um arquivo por documento, mais um `perguntas-em-aberto.md` com tudo o que depende do William ou de um
advogado, **ordenado por impacto**. Estrutura de cada documento: sumário curto no topo com a versão e a data; seções numeradas; um
resumo em linguagem simples ("o essencial em 5 linhas") antes do texto completo.

## 4. Fatos sobre os dados (o que o sistema faz hoje; não contradiga)

**Dados pessoais do tutor (mínimos, por decisão de produto):** nome, e-mail e **celular**. **Nunca CPF e nunca endereço** (só entrariam
se a cobrança exigir). O celular é **confirmado por SMS** (código de 6 dígitos) antes de poder aparecer na página pública, e serve só como
contato de resgate, **não** como forma de entrar. A senha é guardada pelo provedor de autenticação (hash), nunca em claro. Login também por
**Google** (conta Google do tutor, só nome e e-mail).
**Dados do pet:** nome, espécie (cão ou gato), raça, sexo, porte, castrado, mês de nascimento, temperamento, cuidados importantes (texto
livre do tutor), **foto** (guardada em armazenamento **privado**, mostrada por endereço temporário assinado).
**Página de resgate:** mostra **somente** o que o tutor liberou, campo a campo, depois de ver uma **prévia de exatamente o que estranhos
verão**: nome e foto do pet, temperamento, cuidados, primeiro nome do tutor, **botão de WhatsApp** (link `wa.me` com mensagem pronta) e
telefone. O WhatsApp e o telefone **só aparecem com celular confirmado** e com a escolha do tutor. **Exceção registrada na constituição do
projeto:** na tela de ativação da tag, a opção de liberar o botão de WhatsApp vem **pré-marcada**, com aviso na mesma tela de que o
contato ficará disponível para quem escanear a tag e de onde desligar; todas as outras opções começam desligadas. **Uma opção
pré-marcada é consentimento mais fraco: analise a base legal desse tratamento** (consentimento ou execução do contrato) e diga qual é
a mais segura, com a ressalva.
**Modo perdido:** o tutor liga e a página muda; pode liberar há quanto tempo o pet sumiu, um selo de recompensa (sem valor) e um recado. O
"último lugar visto" **não** é coletado.
**Leitura da tag (scan):** quando a página de resgate é aberta num navegador, registra-se: horário, o vínculo vigente da tag e a
**localização**: **aproximada**, deduzida do IP pelos cabeçalhos da hospedagem e **rotulada como aproximada**, ou **precisa**, só se quem
achou tocar em "Enviar onde estou" e **permitir no navegador**. Guarda-se o método e a precisão. **O IP nunca é guardado em claro**: só um
**hash com chave secreta** (`ip_hash`). Leituras repetidas da mesma origem em 10 minutos contam como uma. Robôs de pré-visualização de
link não geram leitura. Quem achou **não cria conta, não informa nome, e-mail nem telefone**. Os scans de um vínculo antigo **nunca**
aparecem para o próximo dono da mesma tag.
**Auditoria e segurança:** registro de eventos sensíveis (entrada, saída, falhas de PIN e bloqueios, criação e fim de vínculo, mudança de
status do código, ações do admin, exclusão de dados), sem PIN, sem telefone e sem IP em claro. Limites de tentativas por conta, por tag e
por origem, guardados como hashes. Proteção anti-robô (desafio **Cloudflare Turnstile**) no cadastro, na entrada e na recuperação de senha,
**nunca na página da tag**. A página pública **não usa cookies, rastreadores, analytics nem scripts de terceiros** (a medição de uso é um
ponto em aberto: se vier, vem com consentimento antes).
**Direitos do titular já implementados:** o tutor pode **exportar** e **excluir** seus dados. **Ao excluir a conta**: os vínculos de tag
terminam, a **localização dos scans** daquele tutor é **apagada**, e a tag volta a "não ativada" com o PIN do cartão (para quem receber a
tag com o cartão ativar sozinho). **Códigos de tag nunca são apagados** (viram "anulado"): são parte da identidade impressa da tag, e esse
fato não é dado pessoal.

**Operadores e terceiros** (descreva o papel de cada um e o local do tratamento; **não afirme o que não souber**):
- **Supabase** (banco de dados, autenticação, armazenamento de arquivos, funções de servidor): projeto na região **São Paulo**.
- **Vercel** (hospedagem do site e do servidor da página): infraestrutura global; **analise e sinalize a transferência internacional**
  (art. 33) e o que ela exige.
- **Google**: login com Google; e conta Google do projeto para e-mail.
- **Cloudflare Turnstile**: desafio anti-robô; é um terceiro que vê o navegador do visitante nas telas de conta.
- **Provedor de SMS** `[A DEFINIR]` e **provedor de e-mail** `[A DEFINIR]`: ainda não contratados.
- **WhatsApp (Meta)**: o Faro **não envia** mensagens pelo WhatsApp e não acessa a conversa; só monta um link. Quem fala com quem é o
  tutor com a pessoa que achou o pet, **fora** do Faro, sob os termos do WhatsApp.
- **Gateway de pagamento** `[A DEFINIR]`, só se o modelo de cobrança pedir.

## 5. Retenção: o que você precisa propor (com justificativa)

Hoje **não há prazo definido** para nada abaixo; só existem limpezas técnicas de dados temporários (contadores de limite com mais de 48 h,
pedidos de ativação pendentes com mais de 7 dias). Proponha, **categoria a categoria, com justificativa e gatilho**, e diga qual obrigação
legal (Marco Civil: guarda de registros de acesso a aplicações por 6 meses, art. 15; prazos fiscais e do CDC se houver venda) pesa em cada
uma: conta e perfil do tutor; dados do pet e foto; **histórico de scans e a localização** (precisa e aproximada: quanto tempo faz sentido
guardar, e se a precisa deve ser reduzida a aproximada depois de um tempo); **`ip_hash`**; contadores e limites de tentativas;
**registro de auditoria** (e o de autenticação); códigos de confirmação de celular; pedidos de segunda via; vínculos encerrados;
dados de cobrança (se houver); backups; e o que acontece com os dados **depois da exclusão da conta** (o que some na hora, o que fica
anonimizado, por quanto tempo e por quê). Considere o equilíbrio entre **minimização** e a **finalidade de segurança** (rastrear abuso,
provar quando uma tag foi ativada). Não proponha prazos que o sistema não consiga cumprir: se for preciso criar uma rotina de eliminação,
**diga isso** na tabela como "exige implementação".

## 6. O que NÃO fazer

- Não inventar razão social, CNPJ, endereço, e-mail de contato, nome do encarregado, valores ou datas.
- Não prometer que o pet será encontrado, que a tag "localiza", que o serviço é "100% seguro" ou "sempre disponível".
- Não escrever que o Faro coleta CPF, endereço, dados de pagamento ou localização do pet: **não coleta**.
- Não afirmar que "não há compartilhamento com terceiros": há operadores (seção 4) e é preciso descrevê-los.
- Não usar cláusulas abusivas (CDC, art. 51): renúncia ampla a direitos, foro obrigatório que dificulte a defesa do consumidor,
  alteração unilateral sem aviso.
- Não copiar textos de outras empresas.

## 7. Como entregar e depois o que acontece

Entregue os arquivos em Markdown numa pasta `docs/legal/` (`termos-de-uso.md`, `politica-de-privacidade.md`,
`politica-de-retencao.md`, `perguntas-em-aberto.md`). Quem vai ligar os textos ao site é outra etapa: hoje existem as páginas
provisórias `/legal/termos` e `/legal/privacidade`, ainda com a nota `TODO(LEGAL_TEXTS)`. **Não** edite código; só produza os textos.
Ao final, liste em até 10 linhas **os pontos de maior risco jurídico** que um advogado deve olhar primeiro.
