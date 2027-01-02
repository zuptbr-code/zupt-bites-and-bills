# Plano para finalizar o Zupz

Este plano é as Partes 3 a 7 da auditoria completa, pedida pelo dono em 29/12/2026 (a Parte 7, o modo automático passo a passo, foi pedida em 30/12/2026). O checklist ponto a ponto (Parte 2) está em [`auditoria-final.md`](auditoria-final.md).

- **Só começa com a ordem do dono.** Depois da ordem, segue no modo automático, uma etapa por vez:
  - para cada etapa: branch `etapa-N`, testes, build, teste no navegador, documentos, junta na `main`;
  - entre uma etapa e a seguinte, espera 1 minuto;
  - o passo a passo, a conferência de cada etapa e o que nunca muda estão na Parte 7.
- **Não pode ter erro:** arrumar um lugar e estragar outro não pode. Cada etapa diz o que já funciona e não pode mudar.
- **Banco:**
  - toda mudança vai primeiro para o banco de teste ("zupt-teste") e fica registrada em `supabase/migrations`;
  - o banco de verdade ("zupt") nunca perde dados e só muda com a permissão do dono, pedida no chat na hora.
- **Publicação:** a Vercel (`zupz.com.br`) só muda com a autorização do dono, cada vez. O Lovable só publica, e quem publica é o dono.
- **Nunca, sem o dono:** nada pago sem a autorização dele, e cores, fonte e logo não mudam.
- **Sem ideias novas:** o que é ideia nova está na lista do fim, fora das etapas.
- As falhas urgentes U1 e U2 estão descritas **sem detalhes técnicos**, porque o repositório é público. Os detalhes foram dados ao dono só no chat.

**Testes de sempre** (em toda etapa que muda o app):

- `bun run test` e `bun run build`;
- navegador em 390 px e 320 px, com o Painel da loja e o Painel da Zupz também em 820 px e no computador;
- acessibilidade: nome de todo botão, texto de toda foto, rótulo de todo campo, idioma português e contraste.

**O que já funciona e não pode mudar em nenhuma etapa:**

- **O pedido:** a sacola, a conta do preço (em centavos), o pedido mínimo, o pagamento na entrega, o código de entrega, a retirada, recusar, cancelar, a loja fechada e "Sem internet".
- **Cada área:** o Painel da loja (abas, som, impressora, bloqueio, Financeiro), o app do entregador (Para pegar, Comigo, Ganhos, aviso com o app fechado) e o Painel da Zupz (Visão geral, Pedidos, Lojas, Financeiro, Comissões, Configurações).
- **A cobrança das lojas:** até 12/2026, 8%; a partir de 01/2027, R$ 79,90 por mês + 4%; vencimento no dia 5. O entregador não paga nada.
- **Endereços e contas:** os 4 endereços no ar, os links antigos e os QR codes já impressos, e as contas de exemplo do banco de teste.
- **Cores, fonte e logo.**

## Parte 3 — As etapas

### O mínimo para começar com as primeiras lojas (as travas primeiro)

#### Etapa 98 — U1: trancar os dados pessoais (urgente)

- **O que muda:** os dados pessoais que hoje um visitante sem conta consegue ler no banco passam a ser lidos só por quem precisa deles. Os detalhes foram dados no chat. A mudança é só nas regras do banco e, se precisar, no jeito de o app pedir esses dados.
- **O que não pode mudar:**
  - a página da loja para o cliente: nome, fotos, cardápio, endereço, telefone e WhatsApp da loja;
  - o Financeiro da loja (pagar a mensalidade);
  - o Painel da Zupz (Configurações e Lojas);
  - o cadastro e a aprovação de loja.
- **Testes:**
  - os de sempre;
  - uma consulta sem conta nos dois bancos, que tem que voltar vazia ou recusada;
  - o Financeiro da loja e o Painel da Zupz com as contas de exemplo, iguais a antes.
- **Banco:** o de teste primeiro; o de verdade com a sua permissão no chat.
- **Depende de você:** a permissão para o banco de verdade.
- **Situação (30/12/2026): feita em parte.** O app novo lê e salva as lojas e as configurações do jeito que serve ao banco de hoje e ao trancado (conferido nos dois). O banco de teste foi trancado e conferido. **Publicado em 30/12/2026** no Lovable e na Vercel (fonte da verdade 7.207). **Falta:** depois de uns dias (7.5), com a sua permissão, o banco de verdade. A mudança do banco e o teste dele entram no repositório junto com o banco de verdade, porque o repositório é público (fonte da verdade 7.206). **Antes do banco de verdade:** arrumar o aviso "Não deu para salvar" com duas abas abertas (achado em 30/12/2026 na Etapa 106, parte 5; seção 12 da fonte da verdade), que aparece no banco trancado, para quem não é a própria loja nem a Zupz. **Arrumado no app e publicado em 30/12/2026 (fonte da verdade 7.241 e 7.242).**
- **31/12/2026: feita no banco de verdade**, com a sua permissão ("Pode fazer sim"), antes do previsto (fonte da verdade 7.263). Antes, conferido no registro do banco de verdade que nenhum aparelho usava mais o app antigo (o último parou na madrugada de 31/12) e que a função do pedido não muda. Conferido depois, sem conta: a página das lojas e o cardápio aparecem; a conta da loja, o motivo da Situação e a chave Pix ficam escondidos. A mudança do banco e o teste dele estão agora em `supabase/`. Falta só o teste S1 no seu celular.

#### Etapa 99 — U2: trancar a função de avisos (urgente)

- **O que muda:** a função de avisos passa a aceitar só o que vem do próprio banco ou de quem entrou na conta. O segredo que o banco e a função combinam fica guardado no Supabase, nunca no GitHub nem no chat.
- **O que não pode mudar:**
  - o "Pedido novo" no celular da loja;
  - o "Pedido pronto" e o "Chamar de novo" no celular do entregador;
  - os avisos do pedido no celular do cliente;
  - o "Testar o aviso";
  - os "Ligar aviso" das telas.
- **Testes:**
  - os de sempre;
  - uma chamada sem o segredo, que tem que ser recusada;
  - no banco de teste, um pedido completo com o aviso chegando à loja, ao entregador e ao cliente (com as contas de exemplo).
- **Banco:** o de teste primeiro; o de verdade com a sua permissão no chat.
- **Depende de você:** a permissão para o banco de verdade.
- **Situação (30/12/2026): feita nos dois bancos.** O segredo foi gravado direto no Supabase (no cofre do banco e nos segredos da função), um diferente em cada banco; o banco passou a mandá-lo e a função nova recusa quem não tem. Conferido: chamadas sem o segredo ou com o segredo errado recusadas; o "Chamar de novo" e o "Testar o aviso" continuam pedindo a pessoa dentro da conta; as chamadas do banco durante o pedido completo aceitas (no banco de teste); os testes, o build e a conferência no navegador. O app não muda (nada a publicar). Banco de verdade com a permissão do dono no chat ("Sim faz"), fonte da verdade 7.208 e 7.209.

#### Etapa 100 — Conferir com acesso ao Supabase o que esta auditoria não pôde (só leitura)

- **O que muda:** nada no app nem no banco. Numa sessão do Claude com acesso ao Supabase do Zupz, só leitura:
  - os avisos de segurança e de desempenho dos dois bancos;
  - se os dois bancos são iguais (tabelas, colunas, regras, funções, gatilhos e permissões);
  - os limites do Entrar (e-mails e SMS por hora);
  - as cópias de segurança e o plano contratado.
    As linhas g3, h7, h9 e k1 do `auditoria-final.md` ganham o resultado.
- **O que não pode mudar:** tudo; é só leitura.
- **Testes:** a comparação dos dois bancos; nenhum dado é criado ou mudado.
- **Banco:** os dois, só leitura.
- **Depende de você:** abrir a sessão do Claude que tem acesso ao Supabase do Zupz (a sua outra conta). Não cole chave no chat.
- **Situação (30/12/2026): feita**, só leitura, com o acesso ao Supabase que o dono deu na preparação (a chave guardada direto no Supabase, sem passar pelo chat). O resultado está nas linhas g3, h7, h9 e k1 do `auditoria-final.md` e na fonte da verdade 7.210. Nenhum dado nem regra foi criado ou mudado.

#### Etapa 101 — U3, parte 1: a função do pedido lê só a loja do pedido

- **O que muda:** para conferir o preço, a função do pedido passa a ler só a loja do pedido e os itens dela, e não mais todos os itens de todas as lojas. Com mais de 1.000 itens no total, nenhum pedido bom é recusado.
- **O que não pode mudar:**
  - a conta do preço (`src/lib/order-check.ts`);
  - todas as recusas de hoje: loja fechada, item indisponível, pedido mínimo, cliente bloqueado, celular sem confirmar;
  - a cobrança da loja guardada no pedido.
- **Testes:**
  - os de sempre;
  - os testes do `order-check`;
  - no banco de teste, uma loja de mentira com mais de 1.000 itens, criada para o teste e apagada no fim;
  - "Recarregar dados de teste".
- **Banco:** a função vai primeiro para o banco de teste; para o de verdade, com a sua permissão no chat.
- **Depende de você:** a permissão para o banco de verdade.
- **Situação (30/12/2026): feita nos dois bancos** (o de verdade com a permissão do dono no chat, "Sim faz"; fonte da verdade 7.212). A função do pedido lê só a loja do pedido, a cobrança dela e os itens dela, em partes de 1.000 (`src/lib/db-pages.ts`). A conta do preço não mudou. Conferido: os testes (a mesma conta e as mesmas recusas com só a loja do pedido); no banco de teste, uma loja de mentira com 1.200 itens, onde o pedido com o último item passou com a conta certa, apagada no fim; a conferência no navegador. Uma diferença, só numa sacola adulterada que o app nunca monta (com item de outra loja): o item de fora não é mais lido, então não entra no pedido. Ao montar a função de novo, ela também passou a usar as fotos de dentro do projeto e a versão da biblioteca do Supabase que o app já usa. Fonte da verdade 7.211 e 7.212.

#### Etapa 102 — U3, parte 2: a loja, o entregador e o cliente leem só o que precisam

- **O que muda:** cada aparelho deixa de baixar todos os pedidos que pode ver.
  - **A loja:** lê os pedidos abertos e os recentes. O que é mais antigo vem em partes, quando ela pede, nas mesmas telas de hoje.
  - **O Financeiro da loja:** soma o período inteiro em partes (ou pela conta do banco), com o mesmo resultado de hoje.
  - **O entregador:** lê os pedidos dele e os chamados.
  - **O cliente:** lê os pedidos dele, os mais novos primeiro.
  - **Mensagens, códigos e contatos:** só os dos pedidos que estão na tela.
  - **Sempre:** toda leitura tem ordem, e nada some passando de 1.000.
- **O que não pode mudar:**
  - as abas Novos, Em preparo, Na rua e Concluídos;
  - o som e o aviso de pedido novo;
  - o "Pedido parado" e o "Cliente esperando";
  - a conversa;
  - o código de entrega;
  - os totais do Financeiro da loja e dos Ganhos do entregador;
  - o "Sem internet".
- **Testes:**
  - os de sempre;
  - no banco de teste, 1.200 pedidos de mentira numa loja de exemplo: nenhum some, e os totais batem com os de antes, centavo por centavo;
  - no fim, "Recarregar dados de teste".
- **Banco:** se precisar de índice ou de uma conta pronta no banco, vai primeiro para o de teste; o de verdade, com a sua permissão no chat.
- **Depende de você:** a permissão para o banco de verdade, se precisar.
- **Situação (30/12/2026): feita no app, sem mudança no banco, e publicada em 30/12/2026** no Lovable e na Vercel (fonte da verdade 7.214). Cada leitura de lista da loja, do entregador e do cliente (pedidos, códigos, conversa, leituras da conversa, avaliações escondidas, contatos, avisos do cliente e pagamentos dos entregadores) vem em partes de 1.000, na ordem da chave, até a última (`readEvery` em `src/lib/db-pages.ts`); com até 1.000 linhas, é uma leitura só, como antes. Nenhuma tela mudou. Conferido: testes (um banco de mentira que dá 1.000 por leitura: a loja vê os 2.500 pedidos, e com o código de antes só 1.000); no banco de teste, 1.200 pedidos de mentira na loja de exemplo: o Financeiro da loja e o Painel da Zupz bateram centavo por centavo com a conta (com o código de antes, a loja via 873 de 1.213 pedidos), apagados no fim; a conferência no navegador. **Mudou do plano:** "o que é mais antigo vem em partes, quando ela pede" e "só as mensagens dos pedidos que estão na tela" ficam para a Etapa 106, que muda essa mesma leitura para buscar só o que mudou; fazer as duas agora mexeria duas vezes nas mesmas telas (fonte da verdade 7.213).

#### Etapa 103 — U3, parte 3: o Painel da Zupz e o fechamento do mês

- **O que muda:**
  - **Pedidos:** Hoje, 7 dias, 30 dias, Este mês, Mês passado e Tudo passam a ler só o período escolhido, em partes.
  - **Contas:** a Visão geral, o Resumo, as Comissões, os Lançamentos e o fechamento do mês contam todos os pedidos do mês, mesmo passando de 1.000.
- **O que não pode mudar:**
  - os valores das comissões e da cobrança das lojas (o mesmo resultado, centavo por centavo);
  - o "Baixar planilha";
  - o "Avisar que paguei" e o "Recebida";
  - a cópia de segurança.
- **Testes:**
  - os de sempre;
  - no banco de teste, com os pedidos de mentira da Etapa 102, os totais do Painel da Zupz e do Painel da loja batem entre si e com os de antes;
  - "Recarregar dados de teste".
- **Banco:** como na Etapa 102.
- **Depende de você:** a permissão para o banco de verdade, se precisar.
- **Situação (30/12/2026): feita no app, sem mudança no banco, e publicada em 30/12/2026** no Lovable e na Vercel (fonte da verdade 7.216). Desde a Etapa 102, o Painel da Zupz já lê todos os pedidos em partes, então a Visão geral, o Resumo, as Comissões e o fechamento do mês contam todos, mesmo passando de 1.000. Nesta etapa, as outras listas passaram a vir em partes de 1.000, em ordem: o cardápio de todos (lojas, itens, cobrança das lojas, ingredientes da cozinha e a conta e o motivo de cada loja), as comissões e os lançamentos do Painel da Zupz, e as listas dos entregadores. Conferido: testes (um banco de mentira com 2.500 itens, 1.500 comissões e 1.200 lançamentos: tudo vem; com o código de antes, não); no banco de teste, com os 1.200 pedidos de mentira da Etapa 102 e uma loja de mentira com 1.200 itens: os totais do Painel da Zupz e do Financeiro da loja iguais aos da Etapa 102, centavo por centavo, e o cliente vê os 1.200 itens (com o código de antes, só 974); apagados no fim; a conferência no navegador. **Mudou do plano:** "ler só o período escolhido" nos Pedidos do Painel da Zupz fica para a Etapa 106, junto com o resto do que diminui o tráfego (fonte da verdade 7.215).

#### Etapa 104 — O código do celular automático por SMS

- **O que muda:**
  - o código do celular do cliente e do entregador passa a ir sozinho por SMS, pela empresa de SMS que você contratar;
  - o "Mandar pelo WhatsApp" do seu Painel continua, para quando o SMS falhar;
  - o limite de SMS por hora do Supabase sobe para caber nas lojas.
- **O que não pode mudar:** as telas do código, os 10 minutos de validade, um código por minuto, o texto em português e o "celular já confirmado não pede código".
- **Testes:**
  - os de sempre;
  - no banco de teste, um código de verdade para um celular seu, combinado com você na hora;
  - o "Mandar pelo WhatsApp" continua funcionando.
- **Banco:** o de teste primeiro; o de verdade com a sua permissão no chat.
- **Depende de você:**
  - contratar a empresa de SMS (Parte 4, passo 8);
  - salvar a chave direto no Supabase, nunca no chat;
  - a permissão para o banco de verdade;
  - a autorização do gasto: R$ 0,12 por SMS (a Comtele, canal Premium).
- **Situação (31/12/2026): feita nos dois bancos e publicada; o SMS está ligado no banco de verdade (fonte da verdade 7.246).** A empresa é a **Comtele**, do Brasil (fonte da verdade 7.244): aceita conta de pessoa física, cobra R$ 0,12 por SMS no canal Premium, sem mensalidade, e deu R$ 1,00 de teste grátis. Antes era a Twilio (7.243), trocada porque o painel dela não rolava no seu celular. O banco continua guardando cada código (o "Mandar pelo WhatsApp" continua) e, quando o envio está ligado, pede à função `sms` que mande o código pela Comtele, só para celular do Brasil. O envio só fica ligado com o endereço da função gravado no banco: no banco de teste, fica desligado, menos nos testes com você. Conferido no banco de teste: um código de verdade chegou ao seu celular, do número 70101, com o texto certo; os testes do app; a Política no navegador. As telas do código dizem "por SMS ou WhatsApp", o Painel da Zupz diz para mandar pelo WhatsApp a quem não receber o SMS, e a Política de Privacidade conta que a Comtele manda o SMS (a versão dos textos sobe para `2026-12-31`). **Mudou do plano:** nas telas do código, só o "pelo WhatsApp" mudou, para "por SMS ou WhatsApp", para não dizer errado de onde vem o código; o texto do SMS vai sem acento (a Comtele tira os acentos sozinha) e cabe num SMS só; o limite de SMS por hora fica em 30 enquanto for só a loja do piloto (é a proteção contra quem tenta gastar o seu SMS) e sobe quando entrarem mais lojas. **Falta:** o seu teste no app publicado (S5, com a loja aberta); e pôr crédito na Comtele, sem recarga automática (o saldo grátis dá só para mais uns 6 SMS; quando acabar, o código continua no seu Painel, para o "Mandar pelo WhatsApp").

#### Etapa 105 — Links e QR codes com `zupz.com.br` (a Etapa 94 do plano do domínio)

- **O que muda:** a Etapa 94 do [`plano-dominio.md`](plano-dominio.md), já escrita, sem mudar nada nela:
  - `zupz.com.br` vira o primeiro endereço (links das lojas e QR codes);
  - o endereço principal do login vira `zupz.com.br`.
- **O que não pode mudar:** os endereços antigos continuam abrindo, e os QR codes já impressos também.
- **Testes:** os do plano do domínio e os de sempre.
- **Banco:** o login do banco de teste primeiro; o do banco de verdade com a sua permissão no chat.
- **Depende de você:** a ordem (DZ4) e a permissão para o banco de verdade.
- **Situação (31/12/2026): feita e publicada (fonte da verdade 7.247 e 7.248).** O endereço principal do login já era `zupz.com.br` nos dois bancos desde a Etapa 107, então nenhum banco mudou e não foi preciso pedir a permissão do banco de verdade. A mensagem para as lojas e os entregadores está pronta na seção 7 do [`plano-dominio.md`](plano-dominio.md), para mandar depois da decisão D1 (o plano pago da Vercel).

**Depois de cada etapa:** você publica no Lovable. A Vercel só muda com a sua autorização no chat.

### O que pode vir depois

#### Etapa 106 — Atualizar sem baixar tudo de novo

- **O que muda:** o aparelho deixa de baixar de novo, a cada 10 segundos, o que não mudou. Ele busca só o que mudou, e o cardápio só quando mudar. O tráfego é medido antes e depois.
  - **Veio da Etapa 103:** os Pedidos do Painel da Zupz (Hoje, 7 dias, 30 dias, Este mês, Mês passado e Tudo) leem só o período escolhido, em partes.
  - **Veio da Etapa 102:** a loja lê os pedidos abertos e os recentes, e o que é mais antigo vem em partes quando ela pede, nas mesmas telas de hoje; as mensagens, os códigos e os contatos, só dos pedidos que estão na tela.
- **Por que:** em 30/12/2026, o Supabase avisou que a organização passou do tráfego grátis do mês (7,26 de 5 GB). Medido no banco de teste, com 140 pedidos: uma tela aberta o dia inteiro gasta uns 5 GB por mês, e mais quando há mais pedidos; o aparelho também baixa tudo de novo a cada mudança.
- **Quando:** com o Supabase no Pro, dá para as primeiras lojas, e esta etapa tem que ficar pronta antes de umas 20 lojas. Se o Supabase ficar no plano grátis, ela vira a primeira etapa.
- **O que não pode mudar:** tudo continua chegando na hora (pedido novo, mudança de etapa, conversa, chamada do entregador).
- **Testes:**
  - os de sempre;
  - a medida do tráfego no banco de teste, antes e depois;
  - o pedido completo em quatro aparelhos.
- **Banco:** nenhuma mudança esperada.
- **Depende de você:** nada.
- **Situação (30/12/2026): parte 1 feita no app, sem mudança no banco, e publicada em 30/12/2026** no Lovable e na Vercel (fonte da verdade 7.218). Os pedidos, a conversa e os avisos já chegavam na hora pela ligação ao vivo com o banco; agora, enquanto ela está ligada, a leitura de garantia é de minuto em minuto, e não mais de 10 em 10 segundos. Se a ligação cair, volta a ser de 10 em 10 segundos até ela voltar. Medido no banco de teste, com o Painel da loja parado por 3 minutos: de 19 para 4 leituras dos pedidos, e de 3,3 MB para 0,8 MB sem comprimir; uma mensagem nova na conversa chega à tela em menos de 1 segundo, antes e depois; com a ligação ao vivo bloqueada, 12 leituras em 2 minutos, como antes. **Parte 2 (30/12/2026): feita no app, sem mudança no banco, e publicada em 30/12/2026** (fonte da verdade 7.220). Os pedidos e os contatos são baixados de novo só quando mudam: o aparelho lê primeiro uma lista pequena, com o número e a hora da última mudança de cada um, e baixa inteiros só os novos ou mudados; o que some da lista sai do aparelho. O banco já gravava essa hora em toda mudança (conferido só lendo, nos dois bancos). Medido no banco de teste, com o Painel da loja parado por 3 minutos: cada leitura dos pedidos caiu de uns 118 mil para uns 9 mil bytes; os 3 minutos, de 3,3 MB (antes da parte 1) para 0,3 MB, sem comprimir; a mensagem nova continua chegando em menos de 1 segundo (fonte da verdade 7.219). **Parte 3 (30/12/2026): feita no app e nos dois bancos (o de verdade com a sua permissão, fonte da verdade 7.222), e publicada em 30/12/2026 (7.223).** O cardápio é baixado de novo só quando muda: uma função nova do banco (`catalog_version`) dá a "marca" do cardápio que cada conta pode ver, um código curto que muda sempre que muda uma loja, um item, a cobrança ou os ingredientes. O aparelho pergunta a marca a cada 30 segundos e baixa o cardápio inteiro só quando ela muda (e, por garantia, a cada 5 minutos). Num banco sem a função, o app lê o cardápio inteiro, como antes. Medido no banco de teste, com o cliente na página de uma loja por 3 minutos: o cardápio inteiro foi baixado 1 vez (antes, 6), logo depois de um item mudar; o nome novo apareceu em 22 segundos, dentro dos mesmos 30 de antes (fonte da verdade 7.221). **Parte 4 (30/12/2026): feita no app, sem mudança no banco, e publicada em 30/12/2026 (fonte da verdade 7.225).** Os pagamentos aos entregadores são baixados de novo só quando há um novo: o banco não deixa mudar um pagamento (o Desfazer o tira da lista), então a lista pequena traz a loja, o número e a hora em que foi feito (um apagado e feito de novo tem outra hora). Medido no banco de teste, com o Painel da loja parado por 3 minutos: de 0,3 MB para 0,1 MB (3,3 MB antes da Etapa 106); cada leitura dos pagamentos, de uns 7.500 para uns 3.500 bytes; a mensagem nova continua chegando em 1 segundo (fonte da verdade 7.224). **Mudou do plano:** "ler só o período escolhido" (Painel da Zupz) e "os pedidos antigos quando a loja pedir" ficam para a **parte 5**: com as partes 2 e 3, o aparelho já não baixa de novo o que não mudou, e o que sobra é a lista pequena (uns 55 bytes por pedido que a conta vê, a cada mudança e a cada minuto). Com uns 5.000 pedidos, ela passa de uns 270 mil bytes por vez; a parte 5 (a lista pequena só com o que mudou desde a última, e a inteira de tempos em tempos) tem que ficar pronta antes disso. **Parte 5 (30/12/2026): feita no app, sem mudança no banco (fonte da verdade 7.239), e publicada em 30/12/2026 (7.240).** A lista pequena dos pedidos e dos contatos traz só o que mudou desde a última leitura, e os pedidos abertos (um aberto pode passar a ser visto, ou deixar de ser visto, sem mudar); a lista inteira volta a cada 5 minutos e sempre que muda a conta. Medido no banco de teste, com o Painel da loja parado por 3 minutos: de 72 mil para 17 mil bytes (3,3 MB antes da Etapa 106); cada leitura dos pedidos, de uns 9.300 para uns 200 bytes. Os pagamentos aos entregadores continuam com a lista pequena inteira (o Desfazer usa a hora do aparelho). Não foram feitos, e ficaram na seção 12 da fonte da verdade, para antes de uns 5.000 pedidos: "ler só o período escolhido" e "os pedidos antigos quando a loja pedir"; com a lista curta, eles só pesam ao abrir o app e na lista inteira a cada 5 minutos.

#### Etapa 107 — Confirmar o e-mail no cadastro

- **O que muda:** a conta nova recebe um e-mail para confirmar. Isso estava combinado para quando houvesse o domínio, e ele já existe.
- **O que não pode mudar:**
  - quem já tem conta continua entrando;
  - o Entrar com Google;
  - a conta do dono.
- **Testes:**
  - os de sempre;
  - um cadastro de teste no banco de teste.
- **Banco:** a configuração do Entrar, primeiro no banco de teste; a do de verdade, com a sua permissão no chat.
- **Depende de você:** a ordem e a permissão.
- **Situação (30/12/2026): feita no app e nos dois bancos (o de verdade com a sua permissão, fonte da verdade 7.229), e publicada em 30/12/2026 (7.227).** No banco de verdade, a confirmação ficou ligada e o endereço principal passou a ser `zupz.com.br` (fonte da verdade 7.226). A conta nova feita com e-mail e senha recebe um link no e-mail e entra ao tocar nele; a tela "Confirme o seu e-mail" diz isso logo depois de Criar conta. Quem tenta entrar antes de confirmar recebe outro link. Quem já tem conta, o Entrar com Google e a conta do dono não mudaram. No banco de teste, o endereço principal dos e-mails passou a ser `zupz.com.br`. A ordem é: publicar o app novo primeiro; só depois ligar a confirmação no banco de verdade.

#### Etapa 108 — A pergunta "este celular é de entregador?" só para quem entrou

- **O que muda:** só quem está numa conta pode fazer essa pergunta ao banco (linha h11).
- **O que não pode mudar:** o cadastro do entregador e o aviso de celular já usado.
- **Testes:** os de sempre e uma consulta sem conta, que tem que ser recusada.
- **Banco:** o de teste primeiro; o de verdade com a sua permissão no chat.
- **Depende de você:** a permissão.
- **Situação (30/12/2026): feita** (fonte da verdade 7.230 a 7.233): no app e no banco de teste; no banco de verdade, com a sua permissão, a conferência do cadastro (7.231) e, depois de publicada (7.232), a pergunta fechada para quem não entrou (7.233). Quem não entrou numa conta não consegue mais perguntar se um celular é de entregador. O aviso de "celular já usado" no Criar conta do entregador continua igual: agora quem confere é o próprio banco, logo antes de criar a conta. **Mudou do plano:** o plano dizia só "só quem está numa conta pode fazer essa pergunta"; para o cadastro do entregador continuar avisando, a conferência dele passou para dentro do banco (o gancho "before user created" do Entrar). No banco de verdade, a ordem é: primeiro a conferência nova; depois você publica; só então a pergunta fecha para quem não entrou.

#### Etapa 109 — Proteções do site no navegador

- **O que muda:** o site passa a pedir aos navegadores para abrirem o Zupz só por https e para não deixarem outro site mostrar o Zupz dentro dele (linha i5).
- **O que não pode mudar:**
  - o app instalado;
  - os links;
  - a foto do link no WhatsApp;
  - o "Entrar com Google";
  - o captcha;
  - o Mapa.
- **Testes:** os de sempre e a leitura dos 4 endereços depois de publicar.
- **Banco:** nenhum.
- **Situação (30/12/2026): feita** (fonte da verdade 7.234 e 7.235): no app, publicada e conferida nos 4 endereços. O site passa a pedir aos navegadores que outro site não mostre o Zupz dentro dele. **Mudou do plano:** o "só por https" já estava valendo nos 4 endereços, mandado pela Vercel e pelo Lovable; o app não precisou pedir de novo.
- **Depende de você:** publicar no Lovable e autorizar a Vercel.

#### Etapa 110 — Acertar os documentos

- **O que muda:** só documentos:
  - a regra 1 da fonte da verdade ("Sem banco de dados");
  - a tabela "Situação" do checklist, com as etapas 60 a 105.
- **O que não pode mudar:** o código.
- **Testes:** `bun run test` e `bun run build`.
- **Banco:** nenhum.
- **Situação (30/12/2026): feita** (fonte da verdade 7.236), só documentos: a regra 1 da fonte da verdade diz o banco de hoje, e a tabela "Situação" do checklist vai até a Etapa 110, com a situação de cada etapa. **Mudou do plano:** a tabela vai até a 110, e não só até a 105; e não houve Etapas 60 a 72 com esse nome: depois do Fechamento, o trabalho seguiu nos Polimentos 1 a 84 e nos planos das telas do cliente e de polimento, e a numeração das etapas voltou na 73. A tabela mostra esses grupos no lugar delas.
- **Depende de você:** nada.

#### Sem número, esperando você

- **O WhatsApp automático:** o [`plano-whatsapp.md`](plano-whatsapp.md) está travado na Meta. Não é preciso para começar, porque o SMS da Etapa 104 resolve o código.
- **Mercado e farmácia:** as decisões D3, D4 e D5 do [`plano-cliente.md`](plano-cliente.md), antes de aceitar mercados e farmácias.
- **O nome do app na tela do Google:** feito em 31/12/2026 (Parte 4, passo 11).

### Ideias novas (fora do plano; só entram se o dono pedir)

1. Um botão "Falar com a Zupz" no Painel da loja e no app do entregador (hoje não há canal de ajuda no app).
2. Um aviso de erro para o dono: um serviço que manda um e-mail quando o app dá erro na mão de alguém.
3. Cobrar as lojas por boleto ou cartão, com uma empresa de cobrança, além do Pix.
4. Pagamento pelo app, com o dinheiro indo direto para a loja, sem passar pela Zupz.
5. Deixar o repositório do GitHub privado (decisão sua; o Lovable e a Vercel continuam funcionando).
6. Cidades liberadas: cada cliente vê só as lojas da cidade dele, e você libera as cidades no Painel da Zupt. O plano está em [`plano-cidades.md`](plano-cidades.md) (Etapas 111 a 113) e espera a sua aprovação. **31/12/2026:** você aprovou a Etapa 111, que está feita (fonte da verdade 7.258): as cidades no banco de teste, a tela "Cidades" no Painel da Zupt e o aviso da cidade no Painel da loja. A Etapa 112 (o app do cliente por cidade) espera a sua aprovação. **31/12/2026:** você aprovou a Etapa 112, que está feita no banco de teste (fonte da verdade 7.259): cada cliente vê só as lojas da cidade dele, e a sacola não deixa pedir entrega para outra cidade. A Etapa 113 (o entregador, os filtros do Painel da Zupt e o banco de verdade) espera a sua aprovação. **31/12/2026:** você aprovou a Etapa 113, que está feita no banco de teste (fonte da verdade 7.260): o entregador vê só as lojas da cidade dele, o Painel da Zupt separa Lojas, Pedidos, Financeiro e a planilha por cidade, e a tela Cidades conta os clientes de cada cidade. Falta o banco de verdade, depois da Etapa 98 e com a sua permissão, e a virada (você libera a cidade do piloto), alguns dias depois de publicar. **31/12/2026:** publicadas (7.261) e, com a sua permissão, levadas ao banco de verdade (7.265). Falta só a virada: você liberar a cidade do piloto no Painel da Zupt, depois que eu conferir que nenhum aparelho ainda usa o app antigo. **31/12/2026:** você liberou a cidade (7.266).

## Parte 4 — O que só você pode fazer

Um passo de cada vez, nesta ordem. Nunca cole chave, senha ou código no chat.

1. **Mandar começar.** Responda no chat se a Etapa 98 pode começar.
2. **Dar a permissão do banco de verdade**, no chat, quando a etapa pedir (por exemplo: "Sim, pode pôr no banco de verdade").
3. **Publicar no Lovable depois de cada etapa:**
   - entre em https://lovable.dev/projects/3e2a9957-8bb6-4791-bab4-4de98fc86736 e toque em **Publish** e depois em **Update**;
   - **não toque** em nada que ligue banco ou "Cloud" no Lovable (o banco é só o do Supabase do Zupz), nem em "Remix", "Transfer" ou "Delete".
4. **Autorizar a Vercel**, no chat ("Sim, pode atualizar a Vercel"). Hoje ela está sem as Etapas 95 a 97. Depois, confira em https://zupz.com.br/entregador/conta se aparece a linha "Aviso com o app fechado".
5. **Mandar a mensagem aos entregadores** (o texto do fim da Etapa 97, em [`plano-aviso-entregador.md`](plano-aviso-entregador.md)), só depois do passo 4.
6. **Passar o Supabase para o plano Pro:**
   - **Urgente: antes de 27/01/2027.** Em 30/12/2026, o Supabase avisou que a organização zupt passou do tráfego grátis do mês (7,26 de 5 GB) e que trava os dois bancos a partir de 27/01/2027 se continuar acima. Com o Pro, o limite passa para 250 GB por mês. O botão "Upgrade to Pro", na tela dos projetos, leva ao mesmo lugar.
   - entre em https://supabase.com/dashboard/org/_/billing e escolha a organização **zupt**;
   - em "Subscription Plan", toque em "Change subscription plan" e escolha **Pro**. São US$ 25 por mês, mais uns US$ 10 pelo banco de teste (uns R$ 190 no total).
   - **Pagar só o banco de verdade** (combinado com o dono em 02/01/2027, fonte da verdade 7.299; "Mais eu acho que não precisa pagar 2 banco de dados não"; "Pode anotar sim"). Antes de escolher o Pro, um passo de cada vez, com o link na hora:
     1. criar uma segunda organização grátis no Supabase, só para o banco de teste;
     2. mudar o banco de teste (zupt-teste) para ela, pelo "Transfer project" (os dados vão junto);
     3. conferir que o banco de teste continua funcionando e que eu continuo conseguindo usá-lo;
     4. só então passar a organização zupt, agora só com o banco de verdade, para o Pro: US$ 25 por mês (uns R$ 140).

     O banco de teste continua grátis, e os testes deixam de gastar o limite do banco de verdade. O banco de teste nunca é apagado: toda mudança passa por ele antes do banco de verdade. Os preços e o "Transfer project" foram escritos de memória em 02/01/2027, porque o site do Supabase estava bloqueado para o Claude; conferir na tela na hora.

   - **Não toque:**
     - em "Spend cap": deixe ligado, para não vir conta surpresa;
     - em "Compute" (computador maior), "Point in Time Recovery", "IPv4" ou "Custom domain";
     - em "Pause", "Restart", "Transfer" ou "Delete project".
   - Até lá, baixe a cópia todo dia: em https://zupz.com.br/admin/configuracoes, toque em "Baixar cópia agora". Guarde num lugar seguro, porque tem dados de clientes.
7. **Passar a Vercel para o plano Pro:**
   - entre em https://vercel.com/zuptbr-code/~/settings/billing e, em "Plan", toque em **Upgrade**. É US$ 20 por mês (uns R$ 110). Se o botão não aparecer, me avise: a Vercel pode pedir para criar um time.
   - **Não toque** em "Delete Project", "Transfer", no "Production Branch" (tem que continuar `producao`), em "Remove" nos domínios, nem nos extras pagos (Speed Insights, Web Analytics, Observability).
8. **Contratar o SMS** (a Etapa 104 começou em 31/12/2026):
   - **a empresa é a Comtele**, do Brasil (fonte da verdade 7.244). O preço: R$ 0,12 por SMS no canal Premium, sem mensalidade. A sua conta já está criada e testada;
   - a chave da Comtele (`COMTELE_API_KEY`) já está salva nos dois bancos (31/12/2026), e o SMS está ligado no banco de verdade;
   - **não compre** crédito antes de eu avisar. Quando for a hora, é em https://portal.comtele.com.br, no botão "Quero recarregar"; deixe a recarga automática desligada no começo.
9. **Falar com um contador** sobre:
   - o CNPJ da Zupz;
   - a nota fiscal da mensalidade e dos 4%;
   - a conta no banco para receber das lojas.

   Leve a regra da cobrança (R$ 79,90 por mês + 4% por venda, a partir de 01/2027) e diga que a Zupz não recebe o dinheiro dos pedidos: o cliente paga direto à loja.

10. **Falar com um advogado.** Leve:
    - as 16 perguntas de [`revisao-do-advogado.md`](revisao-do-advogado.md);
    - os Termos (https://zupz.com.br/termos) e a Política (https://zupz.com.br/privacidade);
    - a dúvida do contrato com as lojas (pergunta 3).
11. **O nome do app na tela do Google** (corrigido em 31/12/2026, fonte da verdade 7.249): para a tela do Google mostrar "Zupz" e o logo, no lugar do endereço do Supabase, o Google precisa verificar a marca (de graça; de alguns minutos a 2 ou 3 dias úteis). Um passo de cada vez, com o link na hora: (1) a etapa pequena no app, com a sua permissão (no Início, o que é o Zupz e os links dos Termos e da Política; na Política, a frase do "Entrar com Google"), e você publica; (2) você liga a verificação em duas etapas na conta do Google do projeto "zupt"; (3) confirma no Google que o domínio é seu (uma entrada no registro.br); (4) preenche a marca em https://console.cloud.google.com/auth/branding (nome Zupz, logo, página inicial, Política, Termos e o domínio `zupz.com.br`); (5) pede a verificação. **Não toque** em "Comece gratuitamente": é um teste que pede cartão. **Situação (31/12/2026): feito.** Os 5 passos estão feitos (fonte da verdade 7.250 a 7.253): o Google verificou e publicou a marca, e a tela do Google mostra o logo e "Prosseguir para Zupz". **A entrada TXT do Google no registro.br não pode ser apagada.** O rodapé do Início (passo 1) não agradou e ficou mais discreto: só para quem não entrou na conta, menor e cinza (fonte da verdade 7.254 e 7.255, publicado).
12. **Combinar o atendimento:** o seu WhatsApp e o horário, num cartão para as lojas e os entregadores (o app ainda não tem botão de ajuda).
13. **Decidir D3, D4 e D5** do [`plano-cliente.md`](plano-cliente.md), só quando quiser aceitar mercados e farmácias.

## Parte 5 — O teste final no celular

Faça no fim, depois das etapas do mínimo e da publicação. É a lista do [`teste-no-celular.md`](teste-no-celular.md) inteira, mais as linhas novas S1 a S11.

1. **A lista de sempre**, do jeito que está no [`teste-no-celular.md`](teste-no-celular.md):
   - C1 a C49 (app do cliente);
   - L1 a L35 (Painel da loja);
   - E1 a E21 (app do entregador);
   - Z1 a Z7 (Painel da Zupz);
   - D1 a D11 (o domínio).
2. **As linhas novas:**

| Linha | O que fazer                                                                                                                                                                                                   | O que tem que acontecer                                                                                                                                                       |
| ----- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| S1    | Depois da Etapa 98: no Painel da loja, abra o Financeiro; abra a página da loja no app do cliente                                                                                                             | Pagar a mensalidade continua igual; a página da loja mostra telefone e WhatsApp como antes                                                                                    |
| S2    | Depois da Etapa 99: faça um pedido de teste combinado com a loja, com o Painel fechado; depois, a loja toca "Chamar de novo"                                                                                  | Toca "Pedido novo" no celular da loja e "Pedido pronto" no do entregador; o "Testar o aviso" funciona                                                                         |
| S3    | Depois da Etapa 102: no Painel da loja, abra Novos, Em preparo, Na rua, Concluídos e o Financeiro                                                                                                             | Os mesmos pedidos e os mesmos totais de antes                                                                                                                                 |
| S4    | Depois da Etapa 103: no Painel da Zupz, abra Pedidos em cada período, o Resumo e as Comissões                                                                                                                 | Os mesmos valores de antes; o "Baixar planilha" funciona                                                                                                                      |
| S5    | Depois da Etapa 104: crie uma conta de cliente com um celular seu                                                                                                                                             | O SMS chega em menos de 1 minuto e o código funciona; o "Mandar pelo WhatsApp" continua no seu Painel                                                                         |
| S6    | Depois da Etapa 105: aponte a câmera para o QR code novo de uma loja; abra um link antigo (`lovable.app`)                                                                                                     | O QR code abre em `zupz.com.br`; o link antigo também abre                                                                                                                    |
| S7    | Depois do passo 4 da Parte 4: em https://zupz.com.br/entregador/conta, faça E14 a E21                                                                                                                         | Tudo como no Lovable                                                                                                                                                          |
| S8    | Faça C1 a C20 num Android simples (Chrome) e num iPhone (Safari)                                                                                                                                              | Igual nos dois                                                                                                                                                                |
| S9    | Abra o Painel da loja num tablet em pé e no computador (L21)                                                                                                                                                  | Nada cortado nem fora do lugar                                                                                                                                                |
| S10   | Longe do Wi-Fi, com o 4G fraco, abra uma loja e faça um pedido combinado com ela (C47)                                                                                                                        | Abre e pede; se demorar, anote quanto                                                                                                                                         |
| S11   | Depois do nome no Google (Parte 4, passo 11): numa guia anônima, sem entrar na conta, vá ao fim do Início e toque em Termos de uso e em Política de privacidade; depois, com a sua conta, vá ao fim do Início | Sem conta: o rodapé pequeno e cinza, os dois abrem, na Política a frase do Entrar com Google, e o Voltar volta ao Início. Com a conta: o Início acaba nas lojas, sem o rodapé |

Quando terminar, me mande os prints com o número da linha (por exemplo, "S5").

## Parte 6 — O dia do lançamento

### Antes da primeira loja

1. As Etapas 98 a 105 feitas, publicadas no Lovable e, com a sua autorização, na Vercel.
2. O Supabase e a Vercel no plano Pro, ou a sua decisão escrita de ficar no grátis (com a cópia baixada todo dia). O Supabase grátis só dá depois da Etapa 106, porque já passou do tráfego do mês em 12/2026.
3. O teste no celular inteiro, com as linhas S1 a S11.
4. O contador (CNPJ e nota fiscal) e o advogado (Termos e Política) resolvidos.
5. A cópia do dia baixada em https://zupz.com.br/admin/configuracoes.

### Cadastrar e ensinar a loja (uns 30 minutos, no aparelho da loja)

1. A loja cria a conta em https://zupz.com.br/painel/entrar, em "Criar conta de loja".
2. Você aprova em https://zupz.com.br/admin/lojas e confere a cobrança da loja (o teste grátis, se houver).
3. Com a loja, no Painel dela:
   - Dados da loja: endereço, horário, taxa por bairro, formas de pagamento e "Aceito retirada";
   - Itens: o cardápio com fotos;
   - Impressora: "Imprimir teste";
   - "Cartaz com QR code".
4. Ensine:
   - sempre que abrir o Painel, tocar em "Toque para ativar o som de pedido novo";
   - "Receber pedidos" ligado ao abrir e desligado ao fechar;
   - o caminho do pedido: Aceitar, Começar a preparar, Pronto para retirar e chamar o entregador;
   - recusar sempre com motivo;
   - "Bloquear cliente" para trote;
   - o Financeiro.

### Cadastrar e ensinar o entregador (uns 15 minutos)

1. O entregador abre https://zupz.com.br/entregador e instala:
   - no Android: menu ⋮ e "Instalar app";
   - no iPhone: no Safari, Compartilhar e "Adicionar à Tela de Início".

   Depois, cria a conta e confirma o celular.

2. A loja convida em Painel da loja → Entrega, marcando "Conheço este entregador e me responsabilizo por ele".
3. O entregador aceita em Lojas e, na Conta, liga "Aviso com o app fechado" e toca em "Testar o aviso".
4. Ensine: Disponível, "Peguei o pedido", Mapa, Ligar e WhatsApp, "Cheguei" e o código do cliente.

### No primeiro dia, olhe

- A cada meia hora, https://zupz.com.br/admin: "Precisa da sua atenção" e "Pedidos em andamento".
- Os códigos do celular: se o SMS falhar, use o "Mandar pelo WhatsApp".
- O seu WhatsApp, para as lojas e os entregadores.
- No fim do dia, em Pedidos: entregues, recusados e "Com problema". E baixe a cópia.

### Como voltar atrás

- **O app na Vercel com problema:** em https://vercel.com/zuptbr-code/zupt-bites-and-bills/deployments, na versão anterior, toque nos três pontinhos e em "Instant Rollback" (no plano grátis, só dá para voltar para a anterior). Depois me avise.
- **O app no Lovable com problema:** no histórico de versões do Lovable, volte para a anterior e toque em **Publish** e **Update**.
- **O banco:** nunca volte o banco sozinho. Me chame: o conserto vai primeiro ao banco de teste.
- **Se tudo parar:** a loja desliga "Receber pedidos" e atende pelo WhatsApp e pelo telefone, como antes. Os pedidos já feitos continuam no Painel.

## Parte 7 — O modo automático, passo a passo

Pedido do dono em 30/12/2026: "Teria como montar um plano para fazer as etapas no automático você faz uma por uma, sempre que fazer uma você analisa para ver se está tudo ok estando tudo ok você passa pra próxima, mas fazer com máxima atenção para não mexer em outras coisas que não pode".

- Vale para as Etapas 98 a 110 e **só começa com a ordem do dono**.
- O andamento fica escrito neste plano e no checklist. Se a sessão parar no meio, a próxima continua da última etapa marcada como feita e confere tudo de novo antes.

### 7.1 Antes de começar (uma vez só)

1. **A sessão certa.** Precisa ter:
   - acesso ao Supabase da organização "zupt" (o banco de teste e o de verdade), sem chave colada no chat;
   - internet para os 2 bancos e os 4 endereços do Zupz;
   - o repositório.

   Sem isso, nenhuma etapa que mexe no banco começa.

2. **Guardar o roteiro da conferência.** O roteiro do navegador usado na auditoria vai para o repositório, numa pasta só de conferência (`conferencia/`, com um LEIAME). Ele faz:
   - o pedido completo em 4 aparelhos;
   - recusado, cancelado, loja fechada e sem internet;
   - as 23 telas em 4 tamanhos;
   - o "Recarregar dados de teste".

   Isso não muda o app e tem que passar no `bun run test`, no `bun run build` e no eslint.

3. **A linha de base.** Com a `main` de hoje, roda a conferência inteira (7.3) e guarda o resultado:
   - quantos testes passam (hoje, 1.262) e quantos avisos o eslint dá (hoje, 7);
   - as fotos das telas principais: Início, loja, sacola, pedido, Painel da loja, app do entregador e Painel da Zupz.

   Cada etapa se compara com ela.

**Feito em 30/12/2026**, com a ordem do dono ("Então vamos fazer as etapas"): o acesso ao Supabase do Zupz (uma chave guardada pelo dono no ambiente do Claude, que só abre a organização "zupt"), o roteiro em [`conferencia/`](../conferencia/LEIAME.md) e a [linha de base](../conferencia/linha-de-base.md), toda certa.

### 7.2 O ciclo de cada etapa

1. **Começar da `main` mais nova.** O Lovable também mexe nela. Se ela mudou desde a última etapa, ler o que mudou antes de seguir.
2. **Ler de novo** o `CLAUDE.md`, a etapa na Parte 3 e as linhas dela no [`auditoria-final.md`](auditoria-final.md).
3. **Análise ponta a ponta, antes de escrever código:**
   - ler os arquivos que a etapa vai tocar e os que dependem deles;
   - anotar, por área (visitante, cliente, loja, entregador, dono e funções do servidor), quem usa o que vai mudar;
   - escrever a **lista dos arquivos que a etapa pode mexer**. Arquivo fora da lista não é mexido.
4. **Abrir a branch** `etapa-N`, a partir da `main`.
5. **Fazer só o que a etapa pede**, em mudanças pequenas.
6. **Conferir** (7.3). Tudo tem que passar.
7. **Banco de teste:** se a etapa muda o banco, a mudança vai para o banco de teste, conferindo antes o nome do projeto e a organização "zupt". A conferência roda de novo, com o banco já mudado.
8. **Juntar na `main`**, sem reescrever a história e só com tudo passando.
9. **Banco de verdade**, se a etapa precisar:
   - pedir a permissão no chat e esperar;
   - antes, conferir que a mudança funciona também com as versões que estão no ar (7.5);
   - com a permissão: conferir o nome do projeto e a organização, aplicar a mudança e conferir só lendo (sem conta de verdade, sem criar dados, sem disparar avisos);
   - comparar a estrutura dos dois bancos.
10. **Documentos:**
    - marcar a etapa como feita na Parte 3, com a data;
    - anotar no checklist e numa linha nova do registro da fonte da verdade;
    - atualizar as linhas do `auditoria-final.md` que mudaram de situação.
11. **Avisar o dono** em poucas linhas, em português simples (modelo em 7.8).
12. **Esperar 1 minuto** e começar a próxima etapa.

### 7.3 A conferência depois de cada etapa (tudo tem que passar)

| Nº  | O que confere                                                                                                                 | Passa quando                                                                                            |
| --- | ----------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------- |
| K1  | `bun run test`                                                                                                                | todos passam; nenhum teste foi apagado, pulado ou afrouxado para passar; o número de testes não diminui |
| K2  | `bun run build`                                                                                                               | sai sem erro                                                                                            |
| K3  | `bunx tsc --noEmit` e `bunx eslint .`                                                                                         | 0 erros; os avisos não passam de 7                                                                      |
| K4  | `bunx prettier --check` nos arquivos mudados                                                                                  | tudo formatado                                                                                          |
| K5  | A lista dos arquivos mudados (`git diff --name-only main...etapa-N`)                                                          | só os da lista da análise (7.2, passo 3)                                                                |
| K6  | O que nunca muda (7.4)                                                                                                        | nada tocado                                                                                             |
| K7  | O pedido completo no banco de teste, em 4 aparelhos: cliente (390 px), loja (820 px), entregador (390 px) e dono (computador) | do "Fazer pedido" ao "Pedido entregue", como na auditoria                                               |
| K8  | Recusado, cancelado, loja fechada e sem internet                                                                              | as mesmas mensagens da auditoria                                                                        |
| K9  | As 23 telas em 320, 390, 820 e 1366 px                                                                                        | nada sai da tela; todo botão tem nome, toda foto tem texto e todo campo tem rótulo; idioma português    |
| K10 | As fotos das telas principais, lado a lado com as da linha de base                                                            | iguais, fora o que a etapa pede (horários e números do dia não contam)                                  |
| K11 | Os totais do Painel da Zupz e do Painel da loja (vendas e comissões do mês)                                                   | batem entre os dois painéis e com a soma feita direto no banco de teste                                 |
| K12 | A leitura sem conta nos dois bancos                                                                                           | pedidos e perfis recusados; depois das Etapas 98 e 99, também o que elas trancaram                      |
| K13 | Os avisos de segurança e de desempenho do Supabase, quando a etapa mudou um banco                                             | nenhum aviso novo                                                                                       |
| K14 | A estrutura dos dois bancos, quando a etapa mudou o de verdade                                                                | a mesma nos dois                                                                                        |
| K15 | O "Recarregar dados de teste", no fim                                                                                         | "Tudo voltou ao começo."                                                                                |
| K16 | Os outros repositórios e projetos abertos na sessão                                                                           | nenhuma mudança (conferido no começo e no fim)                                                          |

- **Se algo falhar:** consertar dentro da etapa, só nos arquivos da lista dela, e rodar a conferência **inteira** de novo.
- **Se não der para consertar sem sair da lista:** parar e chamar o dono (7.6).
- **Nunca** juntar na `main` com algo falhando.

### 7.4 O que nunca muda

- **Outros projetos:** nenhum repositório, projeto ou banco fora do Zupz. No Supabase, só a organização "zupt", conferindo o nome do projeto antes de cada ação.
- **O banco de verdade:** nada apagado, renomeado ou perdido; nenhum dado de cliente, loja ou entregador mudado; nenhum pedido feito, nenhuma conta de verdade usada e nenhum aviso disparado.
- **Aparência:** cores, fonte e logo (o `ZuptLogo` e as cores e fontes do tema).
- **O que a etapa não pede:** telas, textos, botões e regras.
- **Dinheiro:**
  - a conta do preço, em centavos;
  - a cobrança das lojas: 8% até 12/2026; a partir de 01/2027, R$ 79,90 por mês + 4%; vencimento no dia 5;
  - o entregador não paga nada.
- **Arquivos de exemplo:** os dados de exemplo (`src/lib/sample-data.ts`) e as fotos (`src/lib/photos.ts`) só mudam se a etapa pedir.
- **O `src/routeTree.gen.ts`:** nunca à mão.
- **O GitHub:** a história não é reescrita (nada de força), e a branch `producao` só muda com a autorização do dono.
- **O Lovable:** as ferramentas dele e o Lovable Cloud não são usados.
- **Chaves secretas:** nenhuma no app, no GitHub ou no chat.

### 7.5 Cuidados para não estragar outro lugar

- **As versões que estão no ar:** toda mudança no banco tem que funcionar também com as versões no ar: o Lovable, a Vercel e o app instalado nos celulares, que pode levar alguns dias para atualizar.
  - Quando não der, a etapa é feita em duas partes: primeiro o app novo, publicado nos dois endereços (o dono publica no Lovable e autoriza a Vercel);
  - depois de uns dias, com a permissão do dono, o banco.
- **A função de avisos (Etapa 99):** é mudada na ordem certa, para nenhum aviso se perder no meio:
  1. a função aceitando os dois jeitos;
  2. o banco mandando o segredo;
  3. a função recusando quem não tem o segredo.
- **A função do pedido (Etapa 101):** o app continua mandando o pedido do mesmo jeito; só a leitura de dentro da função muda.
- **O banco só ganha:** índices e funções novas são acrescentados; nada é apagado nem renomeado.
- **Pedidos e itens de mentira (Etapas 101 a 103):** só no banco de teste. No fim, "Recarregar dados de teste" e conferir que sumiram.
- **Uma etapa por branch:** duas etapas nunca vão juntas.

### 7.6 Quando o automático para e chama o dono

- Um teste, o build ou a conferência falhando, sem conserto dentro da etapa.
- A etapa precisaria mexer em algo fora da lista dela ou fora da Parte 3.
- O banco de verdade (permissão na hora), a Vercel (autorização, cada vez) ou qualquer gasto.
- Um aviso novo de segurança no Supabase, ou os dois bancos diferentes.
- Qualquer dúvida sobre o que o dono quer.

O automático nunca começa uma etapa sem a anterior conferida e juntada na `main`.

### 7.7 Onde o automático vai parar (já se sabe)

| Etapa     | Para por quê                                                                                                      |
| --------- | ----------------------------------------------------------------------------------------------------------------- |
| 98        | a permissão do banco de verdade; e, se o app mudar, antes disso você publica no Lovable e autoriza a Vercel (7.5) |
| 99        | a permissão do banco de verdade (a função e os gatilhos)                                                          |
| 100       | precisa da sessão com acesso ao Supabase; é só leitura e não muda nada                                            |
| 101       | a permissão para pôr a função nova no banco de verdade                                                            |
| 102 e 103 | só se precisar de índice ou de conta pronta no banco (a permissão)                                                |
| 104       | contratar o SMS, salvar a chave no Supabase, autorizar o gasto e a permissão do banco de verdade                  |
| 105       | a sua ordem (DZ4) e a permissão do banco de verdade (o login)                                                     |
| 106       | não para                                                                                                          |
| 107 e 108 | a permissão do banco de verdade                                                                                   |
| 109       | você publica no Lovable e autoriza a Vercel                                                                       |
| 110       | não para                                                                                                          |

Publicar no Lovable depois de cada etapa não segura a próxima, a não ser quando a tabela acima pede. A Vercel é atualizada nos pontos combinados, sempre com a sua autorização.

### 7.8 O que o dono recebe no fim de cada etapa

> **Etapa N feita.**
>
> - O que mudou: (uma ou duas frases).
> - O que conferi: os testes (quantos passaram), o build, o pedido completo nos 4 aparelhos, as 23 telas e os totais, tudo igual ao de antes fora o que a etapa pedia.
> - O que você precisa fazer: publicar no Lovable (com o link), se quiser já; ou dar a permissão do banco de verdade.
> - A próxima: Etapa N+1, começa em 1 minuto.
