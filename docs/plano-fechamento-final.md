# Zupt — Plano do fechamento final (sem o WhatsApp e o SMS)

> **Criado em 28/12/2026, a pedido do dono:** "Bom vamos deixar isso pra amanhã, faça uma análise ponta a ponta oque daria para já adiantar no sistema então sem ser o whatsapp e SMS, quero algo que traga valor ao app e que já faça o fechamento dele".
>
> **Quando começa:** quando o dono mandar, por exemplo: "pode começar o plano do fechamento final". O Claude não começa sozinho. Depois disso, segue no modo automático (seção 2).
>
> **Regra deste arquivo:** como os outros planos, ele só ganha marcações `[x]` e anotações com data. Nunca é apagado nem reescrito do zero. A [`fonte-da-verdade.md`](fonte-da-verdade.md) continua sendo o manual de como o app funciona.

## 1. O que este plano cobre

- **O que fica pronto:**
  - o aviso do pedido no celular do cliente, com o app fechado (Etapa 73);
  - a foto da loja quando o link é mandado no WhatsApp, no Instagram ou no Facebook (Etapa 74);
  - o cartaz com o QR code da loja, para imprimir (Etapa 75);
  - renomear e mudar a ordem das seções do cardápio (Etapa 76);
  - a loja abrindo mais leve na internet fraca (Etapa 77);
  - a cópia de segurança dos dados no Painel da Zupt (Etapa 78);
  - a conferência final e a lista do teste no celular (Etapa 79).
- **Fora deste plano:**
  - o WhatsApp e o SMS ([`plano-whatsapp.md`](plano-whatsapp.md); o dono decide amanhã);
  - cores, fonte e logo;
  - o preço, o jeito de pedir, pagar, entregar e retirar, e a cobrança das lojas;
  - as ideias da seção 7 (promoções, mesa, Cidades, Mercado Pago e as outras);
  - as decisões D3, D4 e D5 do plano das telas do cliente.
- **No banco:** só a Etapa 73 muda o banco: os avisos com o app fechado passam a aceitar o celular do cliente. Primeiro no banco de teste; no de verdade, só na Etapa 79, com a permissão do dono naquela hora. Nenhuma tabela nova; nada é apagado nem renomeado.

## 2. O modo automático

- **Começa só quando o dono mandar.** Depois disso, as etapas seguem uma atrás da outra, na ordem da seção 5, sem esperar o "pode seguir" do dono. Esta decisão vale só para as etapas deste arquivo.
- **Uma pausa de 1 minuto** entre o fim de uma etapa e o começo da próxima.
- **Só o que está neste plano.** Uma ideia que aparecer no caminho vai para a seção 12 da fonte da verdade e **não é feita**.
- **Cada etapa:**
  1. puxar a `main` e ler este arquivo;
  2. criar a branch `etapa-N`;
  3. fazer a mudança;
  4. testar:
     - `bun run test` e `bun run build` passando, e a verificação do código sem erro novo;
     - o app aberto no navegador, no banco de teste: as telas da etapa no celular de 390 px e no pequeno, de 320 px. Nas etapas do Painel, também no tablet em pé (820 px) e no computador;
     - a conferência de acessibilidade das telas da etapa;
     - **as conferências de sempre, para nada quebrar em outro lugar** (regra 9 do dono): um pedido do começo ao fim (cliente, loja, entregador e código), a retirada na loja, o "Cheguei", a impressora com as vias, o "Aceitar pedidos automático", o bloqueio de cliente, a busca e a sacola;
     - numa mudança no banco: **primeiro o banco de teste**, com os testes do banco (`supabase/tests`);
  5. conferir que não teve erro e corrigir o que aparecer;
  6. marcar aqui, no checklist e na fonte da verdade (seções 7, 12 e 13), com a data;
  7. juntar na `main`.
- **Sem pedir o teste no celular a cada etapa** (regra 10 do dono, "Quero testar somente no final do app pronto"): o que só dá para ver no celular vai para a lista do [`teste-no-celular.md`](teste-no-celular.md), para o teste final.
- **Se algo não der certo:** corrigir. Se não der para corrigir sem risco, a etapa é desfeita (sem reescrever o histórico) e fica em "Espera o dono", explicada em português simples. As outras seguem.
- **O que nunca muda:**
  - o Vanzeiro não é tocado;
  - o Claude não usa o Lovable e não publica: o app publicado só muda quando o dono publica;
  - o banco de verdade só muda na Etapa 79, com a permissão do dono, e só na mudança da Etapa 73: nenhum dado muda, nada é apagado nem renomeado;
  - nenhum pedido de verdade é feito no endereço publicado;
  - nenhuma chave secreta no app, no GitHub ou no chat;
  - cores, fonte e logo (`ZuptLogo`) iguais;
  - sem força no GitHub e sem reescrever o histórico (o repositório sincroniza com o Lovable).

## 3. A análise (28/12/2026)

| O que foi conferido            | Como                                                                                                                                         | Resultado                                                                                                                                                                                |
| ------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Os documentos                  | a fonte da verdade (seções 12 e 13), o checklist, a finalização, os planos (cliente, polimento e WhatsApp), as ideias e o pagamento pelo app | o que falta ou é do dono (seção 6) ou já está anotado na seção 12; três ideias anotadas entram neste plano (QR code, seções do cardápio e cópia dos dados)                               |
| O código                       | as telas das quatro áreas, os avisos com o app fechado, o link da loja, as fotos e o Painel da Zupt                                          | achados 1 a 6 (seção 4)                                                                                                                                                                  |
| Os dois bancos                 | a conferência automática do Supabase (segurança e desempenho), só leitura                                                                    | segurança: só o aviso de "senha vazada", que é do plano pago; desempenho: 4 avisos de regras repetidas (sem efeito no piloto) e índices ainda sem uso (normal com poucos pedidos)        |
| As contas no banco de verdade  | a configuração, só leitura                                                                                                                   | ligados: o e-mail do "Esqueci a senha" (pelo Gmail da Zupt), a proteção contra robôs, o Entrar com Google e a senha de 8 ou mais, com letra e número                                     |
| O banco de verdade, por dentro | contagens, só leitura                                                                                                                        | 1 loja aprovada (33 itens, 3 seções, galeria e retirada ligadas), 6 contas, 2 entregadores e 21 pedidos; aviso com o app fechado ligado em 2 celulares da loja e em nenhum de entregador |
| O endereço publicado           | 1 visita, sem conta e sem pedido, num celular simulado com internet fraca                                                                    | a loja aparece em 3,1 s e a capa em 4,2 s; o Início mostra as lojas em 4,7 s; ao abrir, a loja baixa mais de 1 MB, a maior parte em fotos de itens que ainda nem apareceram na tela      |
| O link da loja                 | o que o WhatsApp lê do link                                                                                                                  | a foto do link é uma imagem antiga do Início, com as lojas de exemplo (Brasa do Bairro, Cantina da Nona, Mercado Sol), e não a foto da loja                                              |

**Já está pronto e conferido** (não muda neste plano): o pedido do começo ao fim, a retirada na loja e o "Cheguei", a impressora com as vias, o "Aceitar pedidos automático", a loja abrindo e fechando pelo horário, o item indisponível, o cancelar do cliente, a conversa, as avaliações, o bloqueio de cliente, o Entrar com Google nas quatro áreas, os cartões separados, o rachar a conta, o financeiro e a cobrança das lojas.

## 4. Os achados

1. **O cliente só fica sabendo do pedido com o app aberto.** Os avisos com o app fechado vão só para a loja (pedido novo) e para o entregador (chamado). O aviso do cliente seria pelo WhatsApp, que está desligado (e a Meta travou a Etapa W0).
2. **O link mandado no WhatsApp mostra a foto errada.** Em qualquer link do app (a loja, um lanche, o Início), a foto que aparece é uma imagem antiga do Início com as lojas de exemplo, que não existem no app de verdade. Para quem recebe o link da loja piloto, parece falso.
3. **Não tem o cartaz com o QR code** (a primeira ideia da seção 12). Hoje a loja só tem o "Compartilhar".
4. **A loja não consegue renomear nem mudar a ordem das seções do cardápio** (ideia da seção 12). A seção nasce em "Nova seção", ao cadastrar um item, e fica para sempre com o nome e o lugar de quando nasceu.
5. **A loja baixa fotos demais ao abrir.** Cerca de 20 fotos de itens chegam antes de a pessoa rolar; cada foto da lista tem 600 px e aparece com 112 px. Pesa na internet fraca e no limite grátis de tráfego do Supabase (5 GB por mês, somando o banco de teste e o de verdade).
6. **No plano grátis, o Supabase não guarda uma cópia para voltar os dados**, e o projeto para sozinho depois de uma semana sem uso. O plano pago resolve os dois; o dono deixou o pago para o fim (seção 6).
7. **Nenhum entregador ligou o aviso com o app fechado** no banco de verdade (só os 2 celulares da loja). Não é código: é o primeiro uso de cada entregador (seção 6).

## 5. As etapas

### Etapa 73 — O aviso do pedido no celular do cliente

- [x] **O que o cliente vê:**
  - na tela do pedido (tela 9), enquanto o pedido não terminou, um cartão: "Quer saber quando o pedido mudar? Ligue o aviso neste celular", com o botão "Ligar aviso". O celular pergunta se deixa; com o sim, "Aviso ligado neste celular" e o cartão some;
  - no iPhone sem o Zupt na tela de início: "No iPhone, o aviso só chega com o Zupt instalado na tela de início", com o passo a passo que o "Baixe o app" já mostra;
  - se a pessoa já disse não: "O aviso está bloqueado nas configurações do celular";
  - os avisos: as mesmas etapas da tela do pedido (aceito, saiu para entrega ou pronto para retirar, entregue) e sempre o recusado e o cancelado. Tocar no aviso abre o pedido;
  - no Perfil, a linha "Avisos no celular", com Ligar e Desligar;
  - na Privacidade, uma frase: o endereço de aviso do celular fica guardado só para mandar as mudanças do pedido; desligando, ele é apagado.
- [x] **No banco (primeiro o de teste):** os avisos com o app fechado aceitam também o celular do cliente; quando o pedido muda de etapa, o banco pede à função de avisos que mande para o celular do cliente daquele pedido. Os dados de teste não avisam, como hoje.
- [x] **A função de avisos:** manda também para o cliente; o aviso da loja e o do entregador continuam iguais.
- **Feito em 28/12/2026 no banco de teste** (fonte da verdade 7.170). O banco de verdade fica para a Etapa 79. As frases ficaram: o cartão "Quer saber quando o pedido mudar?" com "Ligue o aviso neste celular. Ele chega mesmo com o app fechado.", o botão "Ligar aviso" e o "Agora não". Os avisos têm as mesmas frases dos Avisos do app. O pronto da entrega não avisa o cliente (a tela do pedido também não mostra essa etapa), e o cancelado só avisa quando foi a loja que cancelou.
- **O que não muda:** os avisos da loja e do entregador, o pedido, os preços, a conversa e o WhatsApp (continua desligado).
- **Teste:** o navegador de teste não recebe aviso de verdade (só o celular recebe). Confere-se que o banco chama a função, que a função acha o celular do cliente e que o app mostra o aviso que chega, como na Etapa 54. A lista do teste no celular ganha: ligar o aviso, fechar o app e a loja aceitar o pedido (Android e iPhone com o app instalado).

### Etapa 74 — A foto da loja no link

- [x] **O link da loja:** a capa da loja (ou o logo, se não tiver capa), com o nome e "Peça em … pelo Zupt".
- [x] **O link de um item:** a foto do item.
- [x] **Os outros links (Início e o resto):** uma imagem da Zupt, com o logo de sempre no verde da Zupt e "Delivery de comida, mercado, farmácia e pet", no lugar da imagem antiga com as lojas de exemplo.
- **Feito em 28/12/2026** (fonte da verdade 7.171). Sem capa nem logo, o link da loja mostra a imagem da Zupt; o item sem foto mostra a capa da loja. O "Sobre a loja" mostra a mesma foto da loja. A conferência no endereço publicado fica para depois que o dono publicar (Etapa 79).
- **O que não muda:** nada nas telas; só o que o WhatsApp, o Instagram e o Facebook mostram ao receber o link. O WhatsApp guarda por um tempo a foto de um link que já foi mandado.
- **No banco:** nada muda.
- **Teste:** ler o link como o WhatsApp lê, em todas as telas, no banco de teste; depois que o dono publicar, conferir no endereço publicado.

### Etapa 75 — O cartaz com o QR code

- [x] **No Painel da loja, em Dados da loja**, ao lado do "Compartilhar": "Cartaz com QR code". Abre a prévia do cartaz: o logo e o nome da loja, "Peça pelo Zupt", o QR code grande, o link escrito e "Aponte a câmera do celular".
- [x] **Os botões:** "Imprimir" (folha A4) e "Baixar o QR code" (uma imagem, para o Instagram ou o status do WhatsApp).
- [x] **No Painel da Zupt**, na página da loja, o mesmo cartaz, para o dono imprimir para a loja.
- **Feito em 28/12/2026** (fonte da verdade 7.172). O botão ficou embaixo do "Ver minha loja" e do "Compartilhar", na largura toda. A imagem baixada tem 1080 × 1080, com o QR code, o nome da loja e "Peça pelo Zupt".
- **O QR code é feito no próprio app**, sem site de fora, e abre o link da loja de sempre.
- **No banco:** nada muda.
- **Teste:** o QR code lido por um leitor no teste abre o link certo; a prévia da impressão em A4; o Painel no celular, no tablet em pé e no computador.

### Etapa 76 — As seções do cardápio

- [x] **No Painel da loja, em Itens**, o botão "Seções": a lista das seções na ordem do cardápio, cada uma com subir e descer e "Renomear", e o "Salvar".
- [x] **Renomear** muda o nome em todos os itens daquela seção. Os pedidos antigos não mudam.
- [x] **A página da loja, as abas e o Painel** seguem a ordem nova.
- **Feito em 28/12/2026** (fonte da verdade 7.173). O botão "Seções" fica embaixo do "Novo item". Cada seção mostra quantos itens tem. Espaços e maiúsculas não contam para o nome repetido.
- **As regras do nome:** as mesmas da "Nova seção", sem repetir o nome de outra seção.
- **No banco:** nada muda (usa o que a loja já grava).
- **Teste:** renomear e subir uma seção no banco de teste; a página da loja e o Painel na ordem nova; um pedido do começo ao fim.

### Etapa 77 — A loja mais leve

- [x] **Na página da loja**, as fotos dos itens chegam conforme a pessoa rola, e a capa chega primeiro. Hoje cerca de 20 fotos chegam de uma vez, antes de aparecerem.
- [x] **A meta:** ao abrir a loja, menos da metade do que baixa hoje, e a capa mais cedo na internet fraca.
- **Feito em 28/12/2026** (fonte da verdade 7.174). A foto de cada item vem quando chega a 300 px da tela. Medida no banco de teste (celular com internet fraca, a loja com 36 itens): ao abrir, 145 KB de fotos em vez de 434 KB, um terço; rolando até o fim, chegam todas. No computador a capa chegou no mesmo tempo (as fotos de teste são leves); a medida no endereço publicado fica para depois que o dono publicar (Etapa 79).
- **O que não muda:** a aparência, as fotos e o tamanho delas na tela.
- **No banco:** nada muda.
- **Teste:** a mesma medida da análise (seção 3), no banco de teste; depois que o dono publicar, no endereço publicado.

### Etapa 78 — A cópia de segurança no Painel da Zupt

- [x] **No Painel da Zupt, em Configurações**, "Cópia de segurança", com o botão "Baixar cópia agora": um arquivo com as lojas, o cardápio, os pedidos, os entregadores, as avaliações e o dinheiro (comissões, mensalidades e lançamentos).
- [x] **Fora do arquivo:** o celular, o e-mail e o endereço dos clientes (pela lei de dados) e as fotos (continuam no Supabase).
- [x] **Na Visão geral**, em "Precisa da sua atenção": "Faz mais de 7 dias da última cópia" (a data fica guardada no computador onde a cópia foi baixada).
- **Feito em 28/12/2026** (fonte da verdade 7.175). O arquivo se chama `zupt-copia-` com o dia (por exemplo `zupt-copia-2026-12-28.json`). As avaliações vão junto com cada pedido. Sem nenhuma cópia neste computador, o cartão da Visão geral diz "Nenhuma cópia baixada neste computador". Conferido no banco de teste: as 11 listas vieram completas (5 lojas, 26 itens, 140 pedidos, 52 entregadores, 39 pagamentos aos entregadores e o resto), sem endereço nem celular de cliente.
- **Para o dono:** guardar o arquivo no computador ou no Google Drive, sem mandar para ninguém. Se um dia precisar voltar algo, o Claude usa o arquivo.
- **No banco:** nada muda (o dono já lê tudo isso no Painel da Zupt). Se faltar alguma leitura, a etapa para e espera o dono.
- **Teste:** baixar a cópia no banco de teste e conferir que todas as listas vieram completas.

### Etapa 79 — A conferência final e o banco de verdade

- [x] **As conferências de sempre** em tudo, com os 17 roteiros.
- [x] **O banco de verdade** ganha a mudança da Etapa 73 e a função de avisos nova. O Claude pede no chat a permissão do dono para o comando exato; sem a permissão, o aviso do cliente fica só no banco de teste e o resto segue.
- [x] **A lista do teste no celular**, atualizada, pronta para o teste final do dono.
- [x] **O relatório final**, em português simples, com o link para publicar e o que conferir no celular.
- **Feito em 28/12/2026** (fonte da verdade 7.176): os 17 roteiros certos com as Etapas 73 a 78 juntas. Dois deles caíram na primeira rodada e passaram ao rodar de novo: o do "Cheguei", que caiu por demora do banco de teste, e o do Guaraná, que passou a rolar até o item, porque desde a Etapa 77 a foto vem quando o item chega perto da tela. A lista do teste no celular ganhou C47, L29 a L32 e Z7, e um aviso sobre C42 a C46. O relatório foi mandado no chat. O banco de verdade recebeu a mudança em 28/12/2026, depois que o dono publicou e deu a permissão ("publiquei, pode mudar o banco de verdade"), fonte da verdade 7.177: nenhum pedido, loja ou aviso já ligado se perdeu.

## 6. O que depende do dono (fora do código)

1. **Amanhã:** o WhatsApp e o SMS (pedir a análise da Meta, ou o SMS pela Comtele).
2. **A loja piloto:** os dados que faltam e a impressora (Etapa F6 da finalização). Depois da Etapa 75, imprimir o cartaz.
3. **Os entregadores:** no primeiro uso, cada um abre o app do entregador no celular e toca em "Permitir" no aviso (no iPhone, só com o app na tela de início). Hoje nenhum ligou.
4. **O teste final no celular**, com a lista acumulada, quando este plano terminar.
5. **O advogado:** os Termos, a Privacidade e a Farmácia (D4 e D5).
6. **O Mercado:** a decisão D3.
7. **O plano pago do Supabase** (cerca de US$ 25 por mês), que o dono deixou para o fim. Sem ele: o projeto para sozinho depois de uma semana sem uso; não há cópia para voltar os dados (a Etapa 78 ajuda); e o limite de tráfego é de 5 GB por mês, somando o banco de teste e o de verdade (a Etapa 77 ajuda). Para o piloto dá para seguir; o recomendado é ligar o pago antes de abrir para mais lojas.
8. **O domínio próprio** (cerca de R$ 40 por ano): se for comprar, melhor antes de imprimir muitos cartazes, para o QR code já sair com o endereço novo.
9. **A chave que deixa o Claude mexer nos bancos** vence 90 dias depois de 22/12/2026, perto de 22/03/2027. Antes disso, o dono gera outra.

## 7. Para depois do piloto (não entra neste plano)

- **Promoções e cupom** (entrega grátis acima de um valor, desconto no primeiro pedido): mexem no preço que o servidor confere; melhor depois que o piloto mostrar o básico funcionando.
- **Atendimento em mesa** (seção 12): depois do delivery pronto, como o dono pediu.
- **Cidades liberadas** (item 83 da seção 12): quando abrir a segunda cidade.
- **Pagamento pelo app** (Mercado Pago, [`pagamentos.md`](pagamentos.md)): precisa das contas Mercado Pago da Zupt e das lojas.
- **Agendar o pedido** para mais tarde.
- **Clientes e entregadores no Painel da Zupt** (seção 12): precisa de uma permissão nova no banco.
- **Entregador livre da cidade, ponto exato no mapa, esconder o número do cliente e o app nas lojas de aplicativos** (a Play Store cobra uma taxa única de US$ 25).

## 8. Registro

| Data       | O que                                                                                                |
| ---------- | ---------------------------------------------------------------------------------------------------- |
| 28/12/2026 | Plano escrito a pedido do dono, com a análise ponta a ponta (seção 3). Espera o dono mandar começar. |
| 28/12/2026 | O dono mandou começar: "Sim, pode começar as etapas 73 a 79 no automático".                          |
| 28/12/2026 | Etapa 73 feita no banco de teste (fonte da verdade 7.170). O banco de verdade fica para a Etapa 79.  |
