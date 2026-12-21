# Plano do banco de dados do Zupt, etapa por etapa

> **O que é este arquivo:** o plano para colocar o banco de dados no Zupt e deixar tudo funcionando nele, de forma rápida e segura. Foi pedido pelo dono em 21/12/2026, primeiro "um plano para gente colocar o banco de dados nele, já visando essas ferramentas… a parte de segurança para o final… isso daí tem que ser uma regra" e depois "um plano por etapas para a gente colocar o banco de dados e fazer tudo ficar funcional no banco de forma rápida e segura". Em seguida o dono decidiu: "tem que ser o Supabase mesmo, Supabase, sem ser Lovable": **o Lovable não mexe no banco**. As decisões estão na seção 17 da [fonte da verdade](fonte-da-verdade.md) (versão 7.2). **Nada do banco começa sem o "pode seguir" do dono.**

## 1. Resumo em 1 minuto

- **Ferramentas:** **Supabase** (o banco, no nome do dono, só do Zupt), **GitHub** (o código e o registro de cada mudança no banco). **O Lovable fica fora do banco**: não liga o banco, não cria tabelas e o Lovable Cloud (o banco do Lovable) não é usado; ele continua só publicando o app, como hoje. O **n8n não é preciso** para o Zupt funcionar (seção 5).
- **12 etapas, uma por vez:**
  - **48 a 54:** o Zupt passa a **funcionar inteiro no banco**, testado só pelo dono, com dados de teste;
  - **55 a 59:** a **segurança**, que é a última fase (regra do dono);
  - depois vem o lançamento.
- **Rápido:**
  - as regras do app (os 416 testes) **não mudam**; muda só onde os dados ficam;
  - as 68 telas continuam as mesmas;
  - o Claude cria as tabelas **direto no Supabase do Zupt**: o dono não precisa colar nenhum texto em lugar nenhum;
  - o que demora fora do código o dono começa **em paralelo** (seção 7).
- **Seguro (sem quebrar e sem perder nada):**
  - o app funciona inteiro **no fim de cada etapa**;
  - o banco **só ganha** tabelas, nunca perde;
  - os dados de teste **voltam ao começo com um toque**;
  - qualquer etapa pode ser **desfeita** sem apagar o histórico (seção 11).

## 2. A regra do dono e o que "seguro" quer dizer aqui

**Regra (21/12/2026):** o banco entra em etapas até o Zupt ficar **todo funcional**. Enquanto isso, **só o dono testa**, com **dados de teste**. A **segurança é a última fase** (Etapas 55 a 59), e nenhum cliente, loja ou entregador de verdade entra antes dela.

**"Seguro", nas Etapas 48 a 54, quer dizer:**

- **não quebrar:** no fim de cada etapa o app funciona inteiro; o que ainda não foi para o banco continua no aparelho até a etapa dele;
- **não perder:** durante essas etapas o banco **só ganha** tabelas novas, nada é apagado ou renomeado. Os dados são de teste e voltam ao começo com "Recarregar dados de teste";
- **poder voltar:** se uma etapa der problema, o app volta para a versão anterior (seção 11);
- **funcionar certo com várias pessoas ao mesmo tempo:** duas pessoas fazendo pedido juntas não recebem o mesmo número; dois entregadores tocando em "Peguei" juntos não levam o mesmo pedido. Isso **não é a fase de segurança**: é o sistema funcionar. Por isso entra nas etapas do banco.

**Três cuidados desde o primeiro dia.** Não são a fase de segurança, não atrasam nada e evitam erros que não têm volta:

1. **Nenhuma chave secreta no app nem no GitHub.**
   - O histórico do GitHub não pode ser reescrito (regra 6 do dono): uma chave que entra lá fica para sempre.
   - A chave secreta do Supabase ("service role") fica **só dentro do Supabase**. O app não precisa dela: o que pede essa chave roda dentro do próprio Supabase (seção 13).
   - A chave pública (a que o app usa) pode ficar no app.
2. **Só dados de teste.** O endereço do app é público. Até a segurança, ninguém de verdade usa o app, e ninguém digita dados reais (CPF, cartão, endereço de cliente de verdade).
3. **Cada tabela já nasce dizendo de quem é cada coisa** (de qual loja, de qual cliente, de qual entregador). Não é a trava, é só a anotação. Com ela, a segurança é **ligar as travas**, sem refazer o banco.

## 3. As ferramentas e o papel de cada uma

| Ferramenta   | Para quê                                                                                                                                                        | Quem mexe                                                                                     |
| ------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------- |
| **Supabase** | O banco: contas e "entrar", lojas, itens, fotos, pedidos, entregadores e o dinheiro da Zupt. Também manda as novidades **ao vivo** para os outros aparelhos     | O Claude cria as tabelas; o app lê e grava; o dono mexe só nas configurações das seções 7 e 8 |
| **GitHub**   | O código do app, como hoje                                                                                                                                      | Claude (código, testes e as mudanças do banco, guardadas em `supabase/migrations`)            |
| **Lovable**  | **Só publica o app, como hoje.** Não liga o banco, não cria tabelas e não guarda chaves do banco. O **Lovable Cloud não é usado** (decisão do dono, 21/12/2026) | Ninguém mexe nele por causa do banco                                                          |
| **n8n**      | **Opcional, depois da segurança.** Avisos (WhatsApp, resumo do dia, alertas). Não guarda dados e não decide nada                                                | O dono, com ajuda                                                                             |

## 4. O jeito de trabalhar em toda etapa

**O ciclo (sempre igual):**

1. **Plano da etapa:** o Claude escreve o que a etapa faz na fonte da verdade e no checklist.
2. **Tabelas:** o Claude escreve as tabelas daquela etapa num arquivo do GitHub (`supabase/migrations`) e cria essas tabelas **direto no Supabase do Zupt**. Assim fica registrado no GitHub tudo o que mudou no banco, e o dono não precisa colar nada.
3. **Conferência:** antes de cada mudança, o Claude confere que está no projeto **"zupt-teste", da organização "Zupt"**, e nunca em um projeto do Vanzeiro. Depois, confere que as tabelas ficaram como o plano diz e lê os avisos do Supabase.

4. **Código:** o Claude liga as telas ao banco, mantendo as regras de `src/lib` e os nomes que as telas já usam.
5. **Testes antes de juntar:**
   - os testes automáticos;
   - o build;
   - a verificação do código;
   - no navegador, as 68 telas, todos os botões e os caminhos completos, com **as quatro áreas em aparelhos separados** e o banco de teste.
6. **Juntar na `main`:** o app publicado recebe a mudança, e o dono testa pelo celular com o roteiro "Como testar" da etapa e dá o "pode seguir".

**Regras do trabalho, para não errar:**

- **Uma etapa por vez.**
- **O banco só muda pelo Claude, numa etapa aprovada**, e cada mudança fica registrada no GitHub. **Nada do banco é pedido ao Lovable**, nem ligar o banco pelo Lovable.
- **Projeto certo, sempre:** o Claude só mexe no projeto "zupt-teste" da organização "Zupt". Os projetos do Vanzeiro nunca são usados.
- **O banco só cresce** até a Etapa 54: nenhuma tabela é apagada ou renomeada.
- **Os nomes de hoje continuam** (o endereço da loja, o código do item e o número do pedido). Os links e as regras não mudam.
- **Dinheiro sempre em centavos**, também no banco.
- **Horário de Brasília nas telas.** O banco guarda a data e a hora completas, e o app mostra sempre no horário de Brasília, em qualquer celular.
- **Para testar daqui:** na Etapa 48, o Claude pede para liberar **só o endereço do Supabase do Zupt** na rede do ambiente de trabalho dele. O dono aprova numa janela.

## 5. O n8n: é preciso?

**Não é preciso para o Zupt funcionar.** Pedido, etapas, pedido chegando na hora na loja e no entregador, quem pega primeiro e o fechamento do mês ficam **no Supabase e no app**. Se o n8n parar, o app continua.

**Onde ele ajuda:** em avisos que o dono quer mudar sozinho, arrastando caixinhas:

- WhatsApp para a loja e para o cliente (o plano do [WhatsApp](whatsapp.md));
- resumo do dia para o dono;
- alerta de pedido parado ou de avaliação ruim;
- cópia do financeiro numa planilha.

**Recomendação:** não usar o n8n nas etapas do banco (uma peça a menos, mais rápido e com menos erro). Usar **depois da segurança**, junto com o WhatsApp oficial, começando pelo n8n na nuvem (cerca de 20 € por mês na pesquisa de 20/12/2026; confira antes de contratar). As regras de dinheiro e de pedido nunca vão para o n8n.

Em 20/12/2026 o dono tinha decidido que o n8n não entrava (fonte da verdade, 16.1); em 21/12/2026 disse que pretende usar. Ele fica **opcional, depois da segurança**, se o dono confirmar.

## 6. As decisões, com o caminho mais rápido

Valem com o "pode seguir" do dono para a Etapa 48.

| #   | Decisão                     | Recomendação                                                                                                                                                                                                                                                                                                                                                                                      |
| --- | --------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| A   | Onde fica o banco           | **Supabase no nome do dono**, numa **organização nova, só do Zupt** (separada do Vanzeiro, até na cobrança), região **São Paulo**                                                                                                                                                                                                                                                                 |
| B   | Banco de teste e de verdade | **Agora, um banco só: o de teste.** Na Etapa 59, ele é limpo e vira o banco de verdade, com as travas e as cópias de segurança, ou dá lugar a um banco novo (o mais seguro é decidido na hora)                                                                                                                                                                                                    |
| C   | Contas                      | **Uma conta por pessoa, com papéis** (cliente, loja, entregador, dono). **Cada área continua com o seu Entrar e o seu Sair** (a regra F14 não muda)                                                                                                                                                                                                                                               |
| D   | Celular por código          | **Na Etapa 57**, junto com a proteção contra trote. Até lá, o celular é só digitado                                                                                                                                                                                                                                                                                                               |
| E   | Área de atendimento         | **Uma cidade só no começo**, como hoje                                                                                                                                                                                                                                                                                                                                                            |
| F   | Plano do Supabase           | **Grátis para testar, se o Supabase deixar.** O grátis tem um limite de **2 projetos ativos por pessoa**, contando os de todas as organizações dela; os projetos do Vanzeiro entram na conta. Se ele recusar, a organização do Zupt vai para o **plano pago** (cerca de US$ 25 por mês), que não pausa e faz cópias de segurança. **Nunca pausar, apagar ou reaproveitar um projeto do Vanzeiro** |
| G   | Dados de teste              | As **mesmas lojas, itens, pedidos e contas de exemplo de hoje** no banco de teste. As contas de exemplo (marina@, loja@, dono@ e entregador@exemplo.com) viram contas de verdade **só no banco de teste**, com a senha de teste **123456**                                                                                                                                                        |
| H   | Entrar com Google           | O dono cria a chave do Google **em paralelo** (seção 7). Até ela ficar pronta, o botão "Entrar com Google" fica escondido (hoje ele entra sempre como a Marina)                                                                                                                                                                                                                                   |
| I   | Confirmar o e-mail          | **Desligado no banco de teste.** O e-mail grátis do Supabase só chega para quem é da equipe do projeto e manda poucos por hora. A confirmação liga na Etapa 57, com um envio de e-mail próprio da Zupt                                                                                                                                                                                            |

## 7. O que o dono pode adiantar em paralelo (é o que mais demora)

Nenhum destes impede começar, e todos ganham tempo:

1. **Chave do Google**, para o "Entrar com Google" (Etapa 49). O Claude manda o passo a passo na hora.
2. **Um domínio da Zupt** (por exemplo, no Registro.br), para o e-mail próprio da Etapa 57 e, mais para frente, para o endereço do app.
3. **WhatsApp oficial**, se o dono quiser no lançamento: um número de celular só da Zupt (fora do WhatsApp comum) e a empresa verificada na Meta (Meta Business).
4. **Mercado Pago:** a conta da Zupt (para o pagamento pelo app, depois da segurança).
5. **Pendências do checklist:** o contato do responsável pelos dados (Política de privacidade) e o advogado para os Termos (Etapa 58).
6. **Uma loja piloto** de verdade, para o lançamento.

## 8. As etapas até o Zupt funcionar no banco

O que **continua no aparelho** em todas as etapas (não precisa de banco): a sacola antes de fazer o pedido, a observação de cada item, as buscas recentes, a forma de pagamento escolhida, a conta rachada antes do pedido e a impressora da loja.

### Etapa 48 — B0: ligar o banco

**Objetivo:** o Supabase do Zupt criado e ligado ao app, **sem o Lovable**, sem mudar nenhuma tela.

**O dono:**

1. **No Lovable do Zupt, não ligar nada de banco.** Não clicar em ligar o Cloud (o banco do Lovable) e não usar o "Connect Supabase" de lá. Se o Cloud já estiver ligado, parar e avisar o Claude.
2. **No Supabase, criar a organização "Zupt"** (nova, separada da do Vanzeiro).
3. **Dentro dela, criar o projeto "zupt-teste"** na região **São Paulo**.
   - Guardar a senha do banco num lugar seguro: **não** no chat e **não** no GitHub.
   - Se o Supabase não deixar criar grátis, escolher o plano pago para a organização Zupt (decisão F).
4. **Deixar o Claude enxergar a organização "Zupt"** na ligação do Supabase com o Claude (o Claude manda o passo a passo na hora).
5. **Mandar para o Claude o endereço do projeto** (`https://….supabase.co`). Ele não é secreto.

**O Claude:**

- confere que o projeto é o "zupt-teste" da organização "Zupt", e não um do Vanzeiro;
- liga o app ao Supabase com o endereço e a **chave pública** (a que pode ficar no app); a chave secreta não entra no app nem no GitHub;
- cria a pasta `supabase/migrations` no GitHub, onde cada mudança do banco vai ficar registrada;
- muda as regras do repositório (`CLAUDE.md`, que vale por cima do `AGENTS.md`): sai "sem banco de dados" e "o Lovable muda o banco"; entra "banco Supabase do Zupt, só de teste até a segurança; o Claude muda o banco só no projeto do Zupt, registrando no GitHub";
- pede a liberação do endereço do Supabase do Zupt no ambiente dele;
- atualiza a fonte da verdade e o checklist.

**Como o dono testa:** o app abre e funciona igual a hoje.

**Pronto quando:** o app está ligado ao Supabase do Zupt, o Lovable não tem nenhum banco ligado, as regras do repositório estão atualizadas e nenhuma tela mudou.

### Etapa 49 — B1: contas e entrar de verdade

**Objetivo:** cada pessoa entra com e-mail e senha de verdade, em qualquer aparelho, nas quatro áreas.

**Entra no banco:**

- as contas;
- os papéis (cliente, loja, entregador, dono);
- o perfil (nome e celular);
- os endereços do cliente;
- os dados de cadastro do entregador (nome, celular e veículo);
- o aceite dos avisos pelo WhatsApp, com a data.

**Muda nas telas:**

- **Entrar:** a senha passa a ser conferida de verdade.
- **"Esqueci a senha":** manda o e-mail. No banco de teste, só chega para quem é da equipe do Supabase, como o próprio dono.
- **Cada área guarda a sua própria entrada:** sair do Painel da loja não sai do app (F14).
- **"Para testar":** passa a mostrar a senha de teste.
- **"Entrar com Google":** fica escondido até a chave do Google ficar pronta.
- **"Recomeçar com os dados de exemplo" sai do Perfil do cliente**, porque apagaria o banco de todo mundo.
- **No Painel da Zupt, ele vira "Recarregar dados de teste":** volta tudo ao começo, só no banco de teste e só para o dono. Uma trava no banco impede de funcionar no banco de verdade.
- **"Excluir minha conta":** apaga a conta e os dados da pessoa no banco.

**O dono:**

- no Supabase, desliga a confirmação de e-mail (decisão I);
- coloca o endereço do app nas configurações de Autenticação (o Claude manda os valores certos);

**Como o dono testa:**

1. Criar uma conta no app pelo celular.
2. Entrar com ela no computador e ver o mesmo nome e os mesmos endereços.
3. Entrar no Painel da loja com loja@exemplo.com.
4. Sair do Painel da loja e ver que o app continua com a sua conta.
5. "Esqueci a senha" com o seu e-mail.

**Pronto quando:** as quatro áreas entram com contas de verdade, em qualquer aparelho.

### Etapa 50 — B2: lojas e cardápio

**Objetivo:** o que a loja muda no Painel aparece para os clientes em qualquer aparelho.

**Entra no banco:**

- lojas e o "Cadastrar loja" (4 passos);
- a aprovação pelo dono (Situação da loja);
- horário e "Aberta / Fechada";
- formas de pagamento;
- entrega: taxa, entrega grátis, valor por entrega e taxa por bairro;
- seções e itens, com as opções e a venda por peso;
- as escolhas do WhatsApp da loja;
- as lojas favoritas do cliente;
- **as fotos**, que vão para o Supabase e deixam de ter o limite do celular.

**Como o dono testa:**

1. Mudar um preço e uma foto no Painel da loja (no computador) e ver no app (no celular).
2. Cadastrar uma loja nova, aprovar no Painel da Zupt e ver a loja aparecer para os clientes.
3. Fechar a loja e ver "Fechada" no app.

**Pronto quando:** tudo das lojas e do cardápio está no banco e aparece igual em todos os aparelhos.

### Etapa 51 — B3: pedidos ao vivo

**Objetivo:** o pedido feito no celular do cliente chega **na hora** no Painel da loja, em outro aparelho, e cada etapa aparece para todos.

**Entra no banco:**

- o pedido **de uma vez só**: os itens com os preços do dia, as opções e o peso, o endereço, o pagamento e o troco, e a conta rachada. Se uma parte falhar, nada é gravado;
- **o número do pedido dado pelo banco** (dois pedidos ao mesmo tempo nunca têm o mesmo número);
- **o código de entrega**, criado pelo banco e guardado à parte;
- cada etapa com quem mudou, **data e hora completas** e o motivo (recusar, cancelar, confirmar sem código);
- a conversa, os problemas relatados com foto e os avisos ("Seu pedido saiu…").

**Muda nas telas:**

- o som e o aviso de pedido novo no Painel da loja passam a valer para pedidos feitos **em outro aparelho**;
- "pedido parado" conta pela hora guardada no banco.

**Como o dono testa:**

1. Fazer um pedido no celular.
2. Ver o pedido tocar no Painel da loja, no computador.
3. Aceitar e ver "Preparando" no celular na hora.
4. Conversar dos dois lados.
5. Cancelar com motivo.
6. Relatar um problema com foto e ver no Painel da Zupt.

**Pronto quando:** o caminho completo do pedido (F1 e F2) funciona em aparelhos diferentes, ao vivo.

### Etapa 52 — B4: entregadores

**Objetivo:** loja e entregadores trabalham juntos em aparelhos diferentes.

**Entra no banco:**

- o vínculo entre loja e entregador: convite pelo celular, pedido para entrar, aprovado ou removido (um vínculo por par);
- o "Disponível";
- os chamados;
- **"quem pega primeiro leva"**: o banco garante um entregador só, mesmo com dois tocando juntos;
- a conferência do código de entrega pelo banco;
- os ganhos;
- os pagamentos ao entregador e os desfeitos.

**Como o dono testa:**

1. Convidar um entregador pelo celular.
2. Chamar para um pedido.
3. Em dois aparelhos de entregador, tocar em "Peguei" ao mesmo tempo: só um leva.
4. Entregar com o código e ver os ganhos.

**Pronto quando:** o caminho completo com o entregador (F28) funciona em quatro aparelhos.

### Etapa 53 — B5: dinheiro da Zupt e avaliações

**Objetivo:** o financeiro bate ao centavo entre o Painel da Zupt e o de cada loja, com os dados do banco.

**Entra no banco:**

- a regra geral de cobrança e as regras próprias de cada loja, com o histórico das mudanças;
- o teste grátis e a mensalidade;
- "Avisar que paguei" e "Recebida";
- os lançamentos e as configurações do dono (chave Pix, recebedor, dia do vencimento);
- as avaliações (loja, entregador e as dos dois lados) e as notas que o dono tirou, com o motivo.

**O fechamento do mês continua calculado pelas regras de hoje**, a partir dos pedidos do banco. Não precisa de tarefa agendada.

**Como o dono testa:**

1. Avisar que pagou no Painel da loja e marcar como recebida no Painel da Zupt, em outro aparelho.
2. Conferir que os totais batem.
3. Avaliar um pedido e ver a nota no painel.

**Pronto quando:** o dinheiro e as notas estão no banco e batem em todos os painéis.

### Etapa 54 — B6: acabamento funcional

**Objetivo:** o Zupt funciona inteiro no banco, no dia a dia.

**Entra:**

- **aviso com o app fechado:**
  - para a loja (pedido novo) e para o entregador (chamado);
  - no iPhone, só com o app instalado na tela de início;
- **"Carregando…" e "Sem internet / Tentar de novo"** em todas as telas;
- **listas grandes por período**: o Painel da Zupt abre em "Hoje" e carrega aos poucos;
- **sai o que ainda ficava só no aparelho**, menos o que fica de propósito (início da seção 8).

**Como o dono testa:** um dia inteiro de pedidos de teste com as quatro áreas em quatro aparelhos, inclusive com o Painel da loja fechado.

**Pronto quando:** todas as telas, botões e caminhos funcionam com o banco. **Fim da parte funcional.**

## 9. A fase de segurança, etapa por etapa (a última, antes de qualquer usuário de verdade)

Só começa depois da Etapa 54 e com o "pode seguir" do dono.

| Etapa | Nome                         | O que faz                                                                                                                                                                                                                                                                                                                                           | Como o dono testa                                                         |
| ----- | ---------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------- |
| 55    | **S1 — Cada um vê só o seu** | As travas do banco por papel: o cliente só vê os pedidos dele; a loja, só os dela; o entregador, só as entregas dele; o dono, o que precisa (a tabela "Quem vê o quê" da [análise geral](analise-geral.md), seção 6.4). As fotos dos problemas ficam fechadas. Testes automáticos tentam ler e mudar o que é dos outros                             | Com a conta de uma loja, tentar abrir o pedido de outra: não abre         |
| 56    | **S2 — O servidor confere**  | O servidor refaz o preço do pedido com **as mesmas regras do app**, sem escrever as regras duas vezes. Ele também confere:<br>• quem pode mudar cada etapa;<br>• que o código de entrega fica escondido da loja e do entregador;<br>• as avaliações (uma por pedido, até 7 dias);<br>• os pagamentos.<br>Os prazos passam a usar a hora do servidor | Mudar a hora do celular não muda os prazos; o preço não muda pelo celular |
| 57    | **S3 — Contas e trote**      | Celular confirmado por código (sempre para o entregador; para o cliente, no primeiro pedido). Também entram:<br>• a confirmação do e-mail, com o envio de e-mail próprio da Zupt (precisa do domínio);<br>• o limite de tentativas;<br>• a proteção contra robôs no cadastro                                                                        | Criar uma conta nova e receber o código e o e-mail                        |
| 58    | **S4 — Lei de dados (LGPD)** | Excluir a conta guardando só o que a lei manda. Também entram:<br>• os aceites com data;<br>• o entregador vendo o endereço e o celular do cliente só durante a entrega;<br>• o contato do responsável pelos dados;<br>• a revisão do advogado nos Termos e na Política                                                                             | Ler os Termos e a Política atualizados                                    |
| 59    | **S5 — Banco de verdade**    | O banco de verdade **começa limpo**:<br>• sem dados de teste, sem as contas de exemplo e sem as caixas "Para testar";<br>• "Recarregar dados de teste" travado;<br>• chaves trocadas;<br>• cópias de segurança diárias;<br>• os avisos de segurança do Supabase zerados.<br>Um teste final completo                                                 | O teste final completo, e então entra a primeira loja de verdade          |

## 10. Depois da segurança: lançamento

Na ordem que o dono escolher, cada um com a sua etapa:

- loja piloto de verdade;
- n8n e WhatsApp oficial (se o dono confirmar);
- pagamento pelo app com o Mercado Pago (o plano de [pagamentos](pagamentos.md));
- Play Store.

## 11. Se algo der errado: como voltar

- **No app:** a etapa inteira entra na `main` de uma vez. Se aparecer um problema depois, o Claude faz um **"desfazer"**, uma mudança nova que volta o app para a versão anterior **sem apagar o histórico** (regra 6). No banco, a mudança que deu problema é desfeita por outra mudança registrada no GitHub.
- **No banco:** como o banco **só ganha** tabelas até a Etapa 54, a versão anterior do app continua funcionando com ele. Os dados são de teste: "Recarregar dados de teste" põe tudo no começo.
- **Na dúvida, parar:** se um teste falhar ou algo não bater com o plano, **não junta na `main`** (regra de sempre da seção 10 da fonte da verdade).

## 12. Quanto custa (pesquisas de 20 e 21/12/2026; confira antes de contratar)

| Item                         | Durante as Etapas 48 a 58                                               | No lançamento (Etapa 59 em diante)                      |
| ---------------------------- | ----------------------------------------------------------------------- | ------------------------------------------------------- |
| Supabase                     | Grátis, se o limite deixar (decisão F); senão, cerca de US$ 25 por mês  | Cerca de US$ 25 por mês (plano pago)                    |
| GitHub                       | Grátis (como hoje)                                                      | Grátis                                                  |
| Lovable                      | O plano que o dono já usa (só para publicar o app)                      | O mesmo                                                 |
| Domínio da Zupt              | O registro do domínio (por ano)                                         | O mesmo                                                 |
| E-mail próprio (Etapa 57)    | Nada até a Etapa 57; os serviços de envio costumam ter uma faixa grátis | Pequeno, conforme o volume                              |
| Código do celular (Etapa 57) | Nada até a Etapa 57                                                     | Um valor pequeno por código enviado                     |
| n8n e WhatsApp               | Nada                                                                    | Cerca de 20 € por mês e uns R$ 0,035 por aviso, se usar |

## 13. Anexo técnico (para quem for programar)

**Ligação e servidor**

- **Ligação:** projeto Supabase próprio, **sem a integração do Lovable** e sem o Lovable Cloud (decisão do dono, 21/12/2026). O app usa `@supabase/supabase-js` com o endereço do projeto e a chave pública (publishable), que não são segredo e ficam no código. A estrutura do banco é mudada pelo Claude: cada mudança é um arquivo em `supabase/migrations` no GitHub, aplicado só no projeto "zupt-teste" (conferido pelo nome e pela organização antes de cada aplicação). O `CLAUDE.md` registra que isso vale por cima da linha do banco no bloco do Lovable no `AGENTS.md`.
- **O que precisa de mais poder fica dentro do Supabase,** sem chave secreta fora dele:
  - recarregar os dados de teste e excluir a conta: funções do banco que conferem quem pediu (e, no recarregar, a marca de "banco de teste" guardada no banco);
  - mandar os avisos com o app fechado (B6) e, na S2, fazer o pedido refazendo o preço: funções do banco ou Edge Functions do Supabase, com os segredos guardados no Supabase;
  - as regras de `src/lib` continuam sendo as do app; o que for refeito no servidor (S2) segue as mesmas regras e os mesmos testes.

**Sessões e identificadores**

- **Sessões:** um cliente Supabase por área, com uma chave de sessão própria (cliente, loja, entregador, dono). Assim entrar e sair de uma área não mexe nas outras (F14).
- **Identificadores:** `slug` da loja, `id` do item e número do pedido continuam em texto, como hoje. As contas usam o `id` do Supabase Auth.

**Tabelas por etapa**

- **B1:** `profiles`, `user_roles`, `addresses`, `courier_profiles`, `consents` (WhatsApp, com data).
- **B2:**
  - `stores` (com `owner_id` e situação), `store_hours`, `store_payment_methods`, `store_district_fees`;
  - `sections`, `items` (`options` em JSON, `weight_step`);
  - `store_whatsapp`, `favorites`;
  - bucket de fotos no Storage.
- **B3:**
  - `orders` (número por sequência, `created_at` do banco), `order_items` (preços e opções congelados, `grams`, `kg_cents`), `order_events` (etapa, quem, quando, motivo);
  - `order_codes` (código de entrega, em tabela própria), `messages`, `problem_reports`, `order_split_people`, `notices`;
  - o pedido é criado por **uma função do banco**, de uma vez só (tudo ou nada).
- **B4:** `store_couriers` (único por par), `courier_calls`, `courier_payments`; "Peguei" como update condicional (só se ainda não tiver entregador); o código de entrega conferido por uma função do banco.
- **B5:** `billing_general`, `billing_store_rules` (com o histórico), `commission_records`, `ledger_entries`, `owner_settings`, `ratings`, `rating_removals`. `closings()` de `src/lib/finance.ts` continua calculando o fechamento: **sem `pg_cron`**.

**Regras das tabelas**

- **Dono de cada linha:** `user_id`, `store_id` ou `courier_id` em toda tabela, desde a B1.
- **Até a S1, políticas simples:** o cardápio e as lojas aprovadas qualquer um lê; o resto, quem entrou lê e grava. Os avisos de segurança do Supabase são esperados até a S1.
- **Dinheiro:** colunas inteiras em centavos.
- **Datas:** `timestamptz` (UTC); as telas mostram em `America/Sao_Paulo`. O horário da loja é comparado no horário de Brasília.

**Ao vivo, estado e dados de teste**

- **Ao vivo:** Realtime nas tabelas de pedidos, eventos, chamados, mensagens e avisos, no lugar do evento `storage` entre abas.
- **Estado:**
  - o `AppProvider` troca o `localStorage` pelo banco **fatia por fatia**, com as mesmas funções de `useApp` (as telas não mudam);
  - `@tanstack/react-query` (já instalado) para buscar, guardar e recarregar;
  - `STATE_VERSION` sobe quando uma fatia sai do aparelho.
- **Dados de teste:** um script do repositório gera, a partir de `src/lib/sample-data.ts` (os mesmos exemplos de hoje), os dados que uma função do banco grava, com as contas de exemplo.
  - Só funciona com a marca de "banco de teste" guardada no banco.
  - Os pedidos de exemplo de outros clientes ficam sem conta (só nome e celular, como hoje).
- **Avisos com o app fechado (B6):** Web Push pelo `public/sw.js`, com a chave guardada como segredo e as inscrições numa tabela; a função de servidor que muda a etapa manda o aviso.

**Como testar**

- testes puros da tradução entre o banco e os tipos do app, em cada etapa;
- os roteiros de navegador (telas, toques, caminhos e acessibilidade) contra o banco de teste, com o endereço do Supabase do Zupt liberado na rede do ambiente;
- os testes de segurança (S1) com as quatro contas tentando ler e mudar o que é dos outros.

**Regras do repositório**

- **muda a partir da Etapa 48:** a estrutura do banco é mudada pelo Claude, em `supabase/migrations`, e não pelo Lovable (decisão do dono, 21/12/2026);
- arquivos gerados não são editados;
- segredos só no Supabase, nunca no app nem no GitHub;
- nada de reescrever o histórico.

## 14. Fontes (pesquisa de 21/12/2026)

- Supabase: [não dá para passar do Lovable Cloud para um Supabase próprio](https://supabase.com/docs/guides/troubleshooting/cant-access-supabase-project-lovable-cloud) e [como saber se o projeto usa o Lovable Cloud ou o Supabase](https://supabase.com/docs/guides/troubleshooting/identify-lovable-cloud-or-supabase-backend).
- Supabase: [mudanças do banco registradas em arquivos (migrations)](https://supabase.com/docs/guides/deployment/database-migrations) e [Edge Functions](https://supabase.com/docs/guides/functions).
- Supabase: [e-mail próprio (SMTP) e os limites do e-mail grátis](https://supabase.com/docs/guides/auth/auth-smtp), [preços](https://supabase.com/pricing), [limite de projetos grátis](https://supabase.com/docs/guides/platform/billing-on-supabase) e [pausa por falta de uso](https://supabase.com/docs/guides/platform/free-project-pausing).
