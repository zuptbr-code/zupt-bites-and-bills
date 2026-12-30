# Plano para finalizar o Zupz

Este plano é as Partes 3 a 6 da auditoria completa, pedida pelo dono em 29/12/2026. O checklist ponto a ponto (Parte 2) está em [`auditoria-final.md`](auditoria-final.md).

- **Só começa com a ordem do dono.** Depois da ordem, segue no modo automático, uma etapa por vez:
  - para cada etapa: branch `etapa-N`, testes, build, teste no navegador, documentos, junta na `main`;
  - entre uma etapa e a seguinte, espera 1 minuto.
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
  - a autorização do gasto: uns US$ 0,06 (R$ 0,33) por SMS.

#### Etapa 105 — Links e QR codes com `zupz.com.br` (a Etapa 94 do plano do domínio)

- **O que muda:** a Etapa 94 do [`plano-dominio.md`](plano-dominio.md), já escrita, sem mudar nada nela:
  - `zupz.com.br` vira o primeiro endereço (links das lojas e QR codes);
  - o endereço principal do login vira `zupz.com.br`.
- **O que não pode mudar:** os endereços antigos continuam abrindo, e os QR codes já impressos também.
- **Testes:** os do plano do domínio e os de sempre.
- **Banco:** o login do banco de teste primeiro; o do banco de verdade com a sua permissão no chat.
- **Depende de você:** a ordem (DZ4) e a permissão para o banco de verdade.

**Depois de cada etapa:** você publica no Lovable. A Vercel só muda com a sua autorização no chat.

### O que pode vir depois

#### Etapa 106 — Atualizar sem baixar tudo de novo

- **O que muda:** o aparelho deixa de baixar de novo, a cada 10 segundos, o que não mudou. Ele busca só o que mudou, e o cardápio só quando mudar. O tráfego é medido antes e depois.
- **O que não pode mudar:** tudo continua chegando na hora (pedido novo, mudança de etapa, conversa, chamada do entregador).
- **Testes:**
  - os de sempre;
  - a medida do tráfego no banco de teste, antes e depois;
  - o pedido completo em quatro aparelhos.
- **Banco:** nenhuma mudança esperada.
- **Depende de você:** nada.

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

#### Etapa 108 — A pergunta "este celular é de entregador?" só para quem entrou

- **O que muda:** só quem está numa conta pode fazer essa pergunta ao banco (linha h11).
- **O que não pode mudar:** o cadastro do entregador e o aviso de celular já usado.
- **Testes:** os de sempre e uma consulta sem conta, que tem que ser recusada.
- **Banco:** o de teste primeiro; o de verdade com a sua permissão no chat.
- **Depende de você:** a permissão.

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
- **Depende de você:** publicar no Lovable e autorizar a Vercel.

#### Etapa 110 — Acertar os documentos

- **O que muda:** só documentos:
  - a regra 1 da fonte da verdade ("Sem banco de dados");
  - a tabela "Situação" do checklist, com as etapas 60 a 105.
- **O que não pode mudar:** o código.
- **Testes:** `bun run test` e `bun run build`.
- **Banco:** nenhum.
- **Depende de você:** nada.

#### Sem número, esperando você

- **O WhatsApp automático:** o [`plano-whatsapp.md`](plano-whatsapp.md) está travado na Meta. Não é preciso para começar, porque o SMS da Etapa 104 resolve o código.
- **Mercado e farmácia:** as decisões D3, D4 e D5 do [`plano-cliente.md`](plano-cliente.md), antes de aceitar mercados e farmácias.
- **O nome do app na tela do Google:** ver a Parte 4, passo 11.

### Ideias novas (fora do plano; só entram se o dono pedir)

1. Um botão "Falar com a Zupz" no Painel da loja e no app do entregador (hoje não há canal de ajuda no app).
2. Um aviso de erro para o dono: um serviço que manda um e-mail quando o app dá erro na mão de alguém.
3. Cobrar as lojas por boleto ou cartão, com uma empresa de cobrança, além do Pix.
4. Pagamento pelo app, com o dinheiro indo direto para a loja, sem passar pela Zupz.
5. Deixar o repositório do GitHub privado (decisão sua; o Lovable e a Vercel continuam funcionando).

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
   - entre em https://supabase.com/dashboard/org/_/billing e escolha a organização **zupt**;
   - em "Subscription Plan", toque em "Change subscription plan" e escolha **Pro**. São US$ 25 por mês, mais uns US$ 10 pelo banco de teste (uns R$ 190 no total).
   - **Não toque:**
     - em "Spend cap": deixe ligado, para não vir conta surpresa;
     - em "Compute" (computador maior), "Point in Time Recovery", "IPv4" ou "Custom domain";
     - em "Pause", "Restart", "Transfer" ou "Delete project".
   - Até lá, baixe a cópia todo dia: em https://zupz.com.br/admin/configuracoes, toque em "Baixar cópia agora". Guarde num lugar seguro, porque tem dados de clientes.
7. **Passar a Vercel para o plano Pro:**
   - entre em https://vercel.com/zuptbr-code/~/settings/billing e, em "Plan", toque em **Upgrade**. É US$ 20 por mês (uns R$ 110). Se o botão não aparecer, me avise: a Vercel pode pedir para criar um time.
   - **Não toque** em "Delete Project", "Transfer", no "Production Branch" (tem que continuar `producao`), em "Remove" nos domínios, nem nos extras pagos (Speed Insights, Web Analytics, Observability).
8. **Contratar o SMS** (só quando a Etapa 104 começar):
   - eu digo qual empresa e os nomes exatos. O preço de referência é o da Twilio para o Brasil: https://www.twilio.com/pt-br/sms/pricing/br (uns US$ 0,06 por SMS);
   - você cria a conta e salva a chave direto no Supabase, em https://supabase.com/dashboard/project/yihzxcrwzivmagmhvxpx/functions/secrets;
   - **não compre** número nem pacote antes de eu dizer qual, e deixe a recarga automática desligada no começo.
9. **Falar com um contador** sobre:
   - o CNPJ da Zupz;
   - a nota fiscal da mensalidade e dos 4%;
   - a conta no banco para receber das lojas.

   Leve a regra da cobrança (R$ 79,90 por mês + 4% por venda, a partir de 01/2027) e diga que a Zupz não recebe o dinheiro dos pedidos: o cliente paga direto à loja.

10. **Falar com um advogado.** Leve:
    - as 16 perguntas de [`revisao-do-advogado.md`](revisao-do-advogado.md);
    - os Termos (https://zupz.com.br/termos) e a Política (https://zupz.com.br/privacidade);
    - a dúvida do contrato com as lojas (pergunta 3).
11. **O nome do app na tela do Google** (só depois de ligar a verificação em duas etapas na conta do Google): entre em https://console.cloud.google.com/auth/branding. **Não toque** em "Comece gratuitamente" e **não ponha logo**, porque o logo faz o Google pedir uma verificação demorada.
12. **Combinar o atendimento:** o seu WhatsApp e o horário, num cartão para as lojas e os entregadores (o app ainda não tem botão de ajuda).
13. **Decidir D3, D4 e D5** do [`plano-cliente.md`](plano-cliente.md), só quando quiser aceitar mercados e farmácias.

## Parte 5 — O teste final no celular

Faça no fim, depois das etapas do mínimo e da publicação. É a lista do [`teste-no-celular.md`](teste-no-celular.md) inteira, mais as linhas novas S1 a S10.

1. **A lista de sempre**, do jeito que está no [`teste-no-celular.md`](teste-no-celular.md):
   - C1 a C49 (app do cliente);
   - L1 a L35 (Painel da loja);
   - E1 a E21 (app do entregador);
   - Z1 a Z7 (Painel da Zupz);
   - D1 a D11 (o domínio).
2. **As linhas novas:**

| Linha | O que fazer                                                                                                                  | O que tem que acontecer                                                                               |
| ----- | ---------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------- |
| S1    | Depois da Etapa 98: no Painel da loja, abra o Financeiro; abra a página da loja no app do cliente                            | Pagar a mensalidade continua igual; a página da loja mostra telefone e WhatsApp como antes            |
| S2    | Depois da Etapa 99: faça um pedido de teste combinado com a loja, com o Painel fechado; depois, a loja toca "Chamar de novo" | Toca "Pedido novo" no celular da loja e "Pedido pronto" no do entregador; o "Testar o aviso" funciona |
| S3    | Depois da Etapa 102: no Painel da loja, abra Novos, Em preparo, Na rua, Concluídos e o Financeiro                            | Os mesmos pedidos e os mesmos totais de antes                                                         |
| S4    | Depois da Etapa 103: no Painel da Zupz, abra Pedidos em cada período, o Resumo e as Comissões                                | Os mesmos valores de antes; o "Baixar planilha" funciona                                              |
| S5    | Depois da Etapa 104: crie uma conta de cliente com um celular seu                                                            | O SMS chega em menos de 1 minuto e o código funciona; o "Mandar pelo WhatsApp" continua no seu Painel |
| S6    | Depois da Etapa 105: aponte a câmera para o QR code novo de uma loja; abra um link antigo (`lovable.app`)                    | O QR code abre em `zupz.com.br`; o link antigo também abre                                            |
| S7    | Depois do passo 4 da Parte 4: em https://zupz.com.br/entregador/conta, faça E14 a E21                                        | Tudo como no Lovable                                                                                  |
| S8    | Faça C1 a C20 num Android simples (Chrome) e num iPhone (Safari)                                                             | Igual nos dois                                                                                        |
| S9    | Abra o Painel da loja num tablet em pé e no computador (L21)                                                                 | Nada cortado nem fora do lugar                                                                        |
| S10   | Longe do Wi-Fi, com o 4G fraco, abra uma loja e faça um pedido combinado com ela (C47)                                       | Abre e pede; se demorar, anote quanto                                                                 |

Quando terminar, me mande os prints com o número da linha (por exemplo, "S5").

## Parte 6 — O dia do lançamento

### Antes da primeira loja

1. As Etapas 98 a 105 feitas, publicadas no Lovable e, com a sua autorização, na Vercel.
2. O Supabase e a Vercel no plano Pro, ou a sua decisão escrita de ficar no grátis (com a cópia baixada todo dia).
3. O teste no celular inteiro, com as linhas S1 a S10.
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
