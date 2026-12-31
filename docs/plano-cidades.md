# Zupt — Plano das cidades liberadas

> **Criado em 31/12/2026, a pedido do dono:** "se tiver mais de uma cidade todas as cidades vê as outras cidades digo vê as lojas das outras cidades, tipo fica tudo misturado né (…) oque daria para fazer análise aí e me diga oque daria para fazer". Depois da análise, à pergunta "Quer que eu monte o plano das cidades liberadas, com as etapas, para você aprovar antes de começar?", o dono respondeu: "Pode fazer". No caminho, perguntou: "Como o sistema vai saber qual é a cidade que está liberada quando eu liberar no painel" (a resposta está na seção 3) e "vai ter no painel ADM todas as cidades brasileiras né" (sim, seção 4).
>
> **Quando começa:** só quando o dono aprovar este plano, por exemplo: "pode começar o plano das cidades". O Claude não começa sozinho. É a ideia 83 da seção 12 da [`fonte-da-verdade.md`](fonte-da-verdade.md) ("Cidades liberadas", ideia do dono em 27/12/2026).
>
> **Regra deste arquivo:** como os outros planos, ele só ganha marcações `[x]` e anotações com data. Nunca é apagado nem reescrito do zero. A fonte da verdade continua sendo o manual de como o app funciona.

## 1. O que este plano cobre

- **O app do cliente:** o Início, a Buscar, as categorias, os Favoritos, o "Repetir", o endereço de entrega e a sacola.
- **O Painel da loja:** a cidade no cadastro e no endereço da loja, e um aviso quando a cidade da loja ainda não foi liberada.
- **O app do entregador:** a cidade no cadastro e na conta, e o "Procurar loja".
- **O Painel da Zupt:** a tela nova "Cidades" e a escolha da cidade em Lojas, Pedidos e Financeiro.
- **O banco:** só acréscimos (tabelas e colunas novas), nada apagado. Primeiro no banco de teste. No banco de verdade, só com a permissão do dono, pedida no chat na hora.
- **Fora deste plano:** a distância em quilômetros (mapa e GPS), o CEP que preenche o endereço sozinho, o "entregador livre da cidade" (ideia antiga da seção 12), cores, fonte e logo, os preços e a cobrança das lojas.

## 2. A análise (31/12/2026)

| O que foi conferido                    | Onde                                                                                              | Resultado                                                                                                                                                                             |
| -------------------------------------- | ------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Início, Buscar, categorias e Favoritos | `visibleStores` (`src/lib/catalog.ts`) e `searchCatalog` (`src/lib/search.ts`)                    | mostram todas as lojas aprovadas e com item, de qualquer cidade                                                                                                                       |
| A sacola                               | `src/routes/sacola.tsx`                                                                           | não confere a cidade: dá para pedir entrega de uma loja de outra cidade                                                                                                               |
| A taxa por bairro (Etapa 41)           | `districtFeeFor` e `sameDistrict` (`src/lib/catalog.ts`)                                          | compara só o nome do bairro: o "Centro" de outra cidade pagaria a taxa do "Centro" da loja                                                                                            |
| A cidade nos endereços                 | o endereço da loja (`address`, no banco) e o endereço do cliente (`addresses.city`)               | a cidade é escrita à mão, de qualquer jeito (com ou sem o estado, com ou sem acento); não há o número da cidade nem o ponto no mapa                                                   |
| O app do entregador                    | "Procurar loja" (`src/routes/entregador.lojas_.procurar.tsx`)                                     | mostra as lojas de todas as cidades; o cadastro do entregador não tem cidade                                                                                                          |
| O Painel da Zupt                       | Lojas, Pedidos e Financeiro                                                                       | sem a cidade e sem filtro por cidade                                                                                                                                                  |
| O Painel da loja                       | —                                                                                                 | uma loja não vê as outras (certo)                                                                                                                                                     |
| A loja nova                            | o banco (a loja começa "aguardando")                                                              | só aparece para os clientes depois que o dono aprova: **hoje nada se mistura sozinho**                                                                                                |
| A lista oficial das cidades            | a lista do IBGE, numa cópia pública com licença MIT (`kelvins/municipios-brasileiros`, no GitHub) | 5.571 cidades, cada uma com o seu número; há nomes repetidos em estados diferentes (5 cidades "Bom Jesus"), por isso sempre "Nome - UF"; a lista enxuta tem 157 KB (53 KB comprimida) |

**Enquanto este plano não for feito:** basta não aprovar, no Painel da Zupt, uma loja de outra cidade.

## 3. Como o app sabe a cidade (a pergunta do dono)

- Uma **lista fixa com todas as cidades do Brasil**, a oficial do IBGE, guardada dentro do app. Cada cidade tem um número que nunca muda (por exemplo, Londrina - PR é a 4113700).
- No Painel da Zupt, em "Liberar cidade", o dono escolhe a cidade nessa lista. O banco guarda o número da cidade com "liberada". "Pausar" guarda "pausada".
- A loja (no cadastro e no endereço da loja), o cliente (no endereço de entrega) e o entregador (no cadastro) escolhem a cidade **na mesma lista**, sem digitar o nome. Cada um guarda o número da cidade.
- O app do cliente compara o número da cidade do endereço com as cidades liberadas e com o número da cidade de cada loja.
- Como ninguém digita o nome da cidade, não tem erro de escrita: "Londrina" é sempre a mesma Londrina.

## 4. Como fica para cada um

**O cliente**

- Com endereço: vê só as lojas da cidade do endereço escolhido, no Início, na Buscar, nas categorias, nos Favoritos e no "Repetir". Trocar o endereço no alto da tela troca a cidade.
- Sem endereço (visitante): com uma cidade liberada só, o app usa essa cidade sem perguntar nada. Com duas ou mais, pergunta uma vez "Em qual cidade você está?" e mostra a cidade no alto da tela, no lugar do endereço, para trocar.
- Cidade não liberada: "O Zupz ainda não chegou na sua cidade", com o botão **"Me avise quando chegar"**. Cidade pausada: "O Zupz está pausado na sua cidade por enquanto."
- O link de uma loja (WhatsApp, cartaz e QR code) continua abrindo para qualquer pessoa. Na sacola, se o endereço for de outra cidade: "Esta loja não entrega em (cidade)." e o "Fazer pedido" da entrega fica apagado. "Retirar na loja" continua valendo, se a loja tiver retirada.
- A taxa por bairro só vale dentro da cidade da loja.
- O banco também confere: a função que grava o pedido recusa a entrega para outra cidade.
- Os endereços que já existem (escritos à mão): no banco de verdade, eles ganham o número da cidade quando o nome bater com a lista (por exemplo, "Londrina PR" vira Londrina - PR). Os que não baterem: o app pede para a pessoa escolher a cidade, uma vez, antes do próximo pedido.

**A loja**

- No cadastro e no endereço da loja, a cidade vem da lista.
- A loja de uma cidade não liberada cria a conta e monta o cardápio. O Painel da loja avisa: "A sua cidade ainda não foi liberada no Zupz. Os clientes vão ver a loja quando a cidade for liberada." Na cidade pausada: "O Zupz está pausado na sua cidade. Os clientes não veem a loja por enquanto."

**O entregador**

- A cidade no cadastro e na conta, escolhida na lista. "Procurar loja" mostra só as lojas da cidade dele.
- Quem já tem conta sem cidade escolhe a cidade ao abrir "Procurar loja". As lojas em que ele já entrega continuam iguais.

**O dono (Painel da Zupt)**

- Uma tela nova no menu, **"Cidades"**:
  - as cidades liberadas e as pausadas; em cada uma, quantas lojas (aprovadas e esperando), quantos clientes com endereço lá e quantos pediram o aviso;
  - **"Liberar cidade"**: qualquer cidade do Brasil, escolhida digitando as primeiras letras ("Lond" → "Londrina - PR");
  - "Pausar" (com a confirmação) e "Liberar de novo";
  - as cidades ainda não liberadas que já têm loja cadastrada ou pedidos de aviso, com "Liberar".
- Em Lojas, Pedidos e Financeiro: a escolha da cidade no alto, começando em "Todas as cidades".
- Na loja esperando a aprovação: a cidade dela e, quando for o caso, "Cidade não liberada".

## 5. A virada sem susto

- **Enquanto nenhuma cidade estiver liberada, o app funciona como hoje**: todas as lojas para todos. Por isso o app novo pode ser publicado antes, e nada muda até o dono liberar a primeira cidade.
- Se o banco ainda não tiver as cidades (o banco de verdade antes da permissão do dono), o app também funciona como hoje.
- **A virada:** o dono libera a cidade do piloto no Painel da Zupt. A partir daí vale a regra das cidades.

## 6. Decisões do dono

| Nº  | Decisão                                                                                                                                                      | Recomendado                                                                                                                |
| --- | ------------------------------------------------------------------------------------------------------------------------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------- |
| D1  | A lista de cidades: a oficial do IBGE, guardada no app, escolhida digitando as primeiras letras                                                              | Sim                                                                                                                        |
| D2  | O visitante sem endereço: com uma cidade liberada, o app usa essa cidade sem perguntar; com duas ou mais, pergunta uma vez                                   | Sim                                                                                                                        |
| D3  | "Me avise quando chegar": conta um pedido por celular, sem pedir dado pessoal; quem estiver na conta recebe um aviso no sininho quando a cidade for liberada | Sim                                                                                                                        |
| D4  | A cidade pausada: os pedidos que já estão em andamento vão até o fim; pedido novo, não                                                                       | Sim                                                                                                                        |
| D5  | O link de uma loja de outra cidade abre normal; só a sacola avisa e barra a entrega (a retirada continua)                                                    | Sim                                                                                                                        |
| D6  | O endereço antigo sem a cidade da lista: o app pede para escolher a cidade uma vez, antes do próximo pedido                                                  | Sim                                                                                                                        |
| D7  | A Política de privacidade: se o pedido de aviso precisar de uma linha nova                                                                                   | Conferir na Etapa 112. Se o texto precisar mudar, mostrar ao dono antes (a versão dos Termos sobe e todos aceitam de novo) |

## 7. Como trabalhar

- **Uma etapa por vez.** No fim de cada uma, o Claude explica o que mudou, em português simples, e espera o "pode seguir" do dono, a não ser que o dono peça o modo automático.
- **Cada etapa:**
  1. puxar a `main` e ler este arquivo;
  2. criar a branch `cidades-N`;
  3. fazer a mudança, com as regras em `src/lib` e testes para cada regra nova;
  4. testar:
     - `bun run test` e `bun run build` passando;
     - o app aberto no navegador, no banco de teste, no celular de 390 px e no pequeno, de 320 px; os painéis também no computador;
     - as conferências da seção 9, para nada quebrar em outro lugar;
  5. marcar aqui, no checklist e na fonte da verdade (seções 12 e 13), com a data;
  6. juntar na `main` e conferir que o Vanzeiro não mudou.
- **Se algo não der certo:** corrigir. Se não der para corrigir sem risco, desfazer a etapa (sem reescrever o histórico) e avisar o dono.
- Uma ideia que aparecer no caminho vai para a seção 12 da fonte da verdade e não é feita.

## 8. Situação

| Etapa | Nome                                                                | Situação                                                     |
| ----- | ------------------------------------------------------------------- | ------------------------------------------------------------ |
| 111   | As cidades no banco de teste, no Painel da Zupt e no Painel da loja | feita (31/12/2026)                                           |
| 112   | O app do cliente por cidade                                         | feita (31/12/2026)                                           |
| 113   | O entregador, os filtros do Painel da Zupt e o banco de verdade     | feita (31/12/2026), também no banco de verdade, com a virada |

## 9. As etapas

### Etapa 111 — As cidades no banco de teste, no Painel da Zupt e no Painel da loja

- [x] A lista das cidades do IBGE no app (número, nome e estado), carregada só quando alguém vai escolher uma cidade. A licença (MIT) e a fonte anotadas.
- [x] Um lugar só para as regras das cidades (`src/lib/cidades.ts`): achar a cidade pelo nome escrito à mão (sem acento, com ou sem o estado), mostrar "Nome - UF", saber se a cidade está liberada, pausada ou não liberada, e as lojas de uma cidade. Testes para cada regra.
- [x] No banco de teste, numa migração nova, só acréscimos:
  - as cidades liberadas e pausadas (todos leem; só o dono muda);
  - o número da cidade na loja, no endereço do cliente e no entregador;
  - os pedidos de aviso por cidade (quem pede só grava; só o dono lê);
  - os testes do banco: quem pode ler e quem pode mudar.
- [x] O campo "Cidade" vira a escolha na lista no cadastro da loja e no endereço da loja.
- [x] Painel da Zupt: a tela "Cidades" (seção 4) e a cidade na lista de lojas e na loja.
- [x] Painel da loja: o aviso da cidade não liberada ou pausada.
- [x] O app do cliente ainda não muda: nenhuma cidade liberada no banco de teste até a Etapa 112.
- **Não pode quebrar:** a seção 10; o cadastro da loja e o endereço da loja continuam salvando como antes.
- **31/12/2026 — Feita, a pedido do dono ("Pode sim").** O que ficou diferente do texto acima, de propósito:
  - O número da cidade da loja fica dentro do endereço da loja (junto da rua e do bairro), sem coluna nova: a Etapa 98 lista coluna por coluna o que todos leem da loja, e uma coluna nova ficaria de fora. O número no endereço do cliente entra na Etapa 112, e o do entregador na 113, junto com o uso de cada um.
  - O pedido de aviso guarda só a cidade e um código do aparelho, sem conta, nome, celular nem e-mail. Quem estiver na conta para receber o aviso no sininho (D3) entra na Etapa 112, com a Política de privacidade conferida (D7).
  - A tela "Cidades" ainda não conta os clientes com endereço em cada cidade: os endereços só ganham o número da cidade na Etapa 112.
  - A cidade escrita à mão antes da Etapa 111 continua valendo: o app acha a cidade pelo nome e, no endereço da loja, já mostra a cidade da lista quando só uma cidade tem aquele nome.
  - O banco de teste ficou sem nenhuma cidade liberada, como antes. No navegador, foi liberada e pausada uma cidade, e o aviso da loja apareceu, sumiu e mudou certo; depois, tudo voltou como estava.
- **31/12/2026 — Achado para a Etapa 112:** quando a Zupz aprova uma loja, o Painel da loja mostra "Parabéns!" com "Os clientes já podem ver a sua loja e fazer pedidos.". Na Etapa 112, se a cidade da loja não estiver liberada, esse texto precisa seguir o aviso da cidade. Na Etapa 111 ele ainda vale, porque o app do cliente não muda.

### Etapa 112 — O app do cliente por cidade

- [x] O endereço de entrega com a cidade da lista. O endereço antigo sem a cidade da lista: escolher a cidade uma vez, antes do próximo pedido (D6).
- [x] Início, Buscar, categorias, Favoritos e "Repetir" só com as lojas da cidade do endereço.
- [x] O visitante sem endereço (D2), com a cidade no alto da tela para trocar.
- [x] A cidade não liberada e a pausada, com os textos da seção 4 e o "Me avise quando chegar" (D3).
- [x] A sacola: "Esta loja não entrega em (cidade).", com a retirada liberada (D5); a taxa por bairro só dentro da cidade da loja; a função do pedido confere a cidade no banco de teste.
- [x] Nenhuma cidade liberada: tudo como hoje (um teste automático para isso).
- [x] A Política de privacidade conferida (D7).
- [x] Conferir no banco de teste, com uma loja de exemplo numa segunda cidade: pedidos do começo ao fim nas duas cidades, a retirada numa loja de outra cidade e o link de uma loja de outra cidade.
- **Não pode quebrar:** a seção 10.
- **31/12/2026 — Feita, a pedido do dono ("Pode sim").** O que ficou diferente do texto acima, de propósito:
  - A cidade do endereço do cliente fica escrita como na lista ("Londrina - PR"), no mesmo campo Cidade de hoje, sem número e sem coluna nova: o nome com o estado já aponta para uma cidade só da lista. O banco não muda para isso, e o app instalado antigo continua mostrando o endereço igual.
  - O endereço antigo escrito à mão vale sozinho quando o nome bate com uma cidade só (por exemplo, "Pouso Alegre"). Por isso, na Etapa 113, os endereços do banco de verdade não precisam mudar: só um nome que bate com mais de uma cidade, ou com nenhuma, pede a escolha da cidade, uma vez (D6).
  - O link de uma loja de outra cidade abre normal (D5). O link de uma loja cuja cidade está pausada ou ainda não foi liberada mostra "Loja não encontrada", como o de uma loja ainda não aprovada; na sacola com um item dela: "Esta loja não está recebendo pedidos.", com o "Fazer pedido" apagado.
  - "Me avise quando chegar" (D3): o pedido guarda só a cidade e um código sorteado no aparelho, sem conta, nome, celular nem e-mail. O próprio aparelho lembra a cidade pedida e, quando ela é liberada, mostra no sininho "O Zupz chegou na sua cidade", com ou sem conta; tocar no aviso abre o Início.
  - A Política de privacidade (D7) não precisa mudar: o pedido de aviso não guarda nada que identifique a pessoa, e o aviso no sininho é feito no próprio aparelho. A versão dos Termos continua a mesma.
  - O "Parabéns!" da loja aprovada segue o aviso da cidade (o achado da Etapa 111): na cidade pausada ou não liberada, no lugar de "Os clientes já podem ver a sua loja e fazer pedidos.", vem o mesmo aviso do Painel da loja.
  - A tela "Cidades" ainda não conta os clientes com endereço em cada cidade: só o próprio cliente lê os endereços dele, e contar precisa de uma função nova no banco, que conte sem mostrar endereço nenhum. Fica para a Etapa 113, junto com os filtros do Painel da Zupt.
  - Conferido no navegador, no banco de teste, com a loja de exemplo Pet Amigo em Londrina - PR e as outras em Pouso Alegre - MG: um pedido do começo ao fim em cada cidade, a retirada na Pet Amigo com o endereço em Pouso Alegre, a sacola barrando a entrega para outra cidade, a função do pedido recusando a entrega para outra cidade, o visitante com uma cidade liberada (sem pergunta) e com duas (com a pergunta e a cidade no alto), a cidade pausada, a não liberada com o "Me avise quando chegar" e o aviso no sininho, o endereço antigo sem a cidade da lista e um banco sem as cidades (tudo como hoje), em 390 e 320 (e o Início em 1366). Depois, o banco de teste voltou como estava (nenhuma cidade); os três pedidos de teste (1043 a 1045) ficaram, como os das outras etapas.

### Etapa 113 — O entregador, os filtros do Painel da Zupt e o banco de verdade

- [x] App do entregador: a cidade no cadastro e na conta; "Procurar loja" só com as lojas da cidade dele.
- [x] Painel da Zupt: a escolha da cidade em Lojas, Pedidos e Financeiro, e na planilha baixada.
- [x] A conferência final no banco de teste, nas quatro áreas (cliente, loja, entregador e Painel da Zupt).
- [x] O banco de verdade, **só com a permissão do dono, pedida no chat na hora**, e depois da Etapa 98: as mesmas migrações. A loja do piloto e os endereços que batem com a lista ganham o número da cidade. Nenhuma cidade liberada ainda, então o app publicado continua igual.
- [x] O dono publica no Lovable; a Vercel só muda com a autorização dele.
- [x] A virada: o dono libera a cidade do piloto no Painel da Zupt. Depois, o teste no celular, com linhas novas em [`teste-no-celular.md`](teste-no-celular.md).
- **Não pode quebrar:** a seção 10.
- **31/12/2026 — Achados da Etapa 112 para a Etapa 113:**
  - No banco de verdade, junto com as migrações, vai a função do pedido nova (a do banco de teste), que confere a cidade.
  - A virada só alguns dias depois de o app com a Etapa 112 estar publicado (como na regra 7.5 do [`plano-final.md`](plano-final.md)): um celular com o app instalado antigo não conhece a resposta "outra-cidade" da função do pedido e mostraria "Não deu para fazer o pedido" com o aviso da internet.
  - Os endereços do banco de verdade não precisam mudar (Etapa 112): o app acha a cidade pelo nome escrito à mão e só pede a escolha quando o nome não bate com uma cidade só.
  - A contagem de clientes por cidade na tela "Cidades", com uma função nova no banco que conte sem mostrar endereço nenhum.
- **31/12/2026 — Feita a parte do banco de teste, a pedido do dono ("Pode sim").** O que ficou diferente do texto acima, de propósito:
  - A cidade do entregador fica guardada só no celular dele, não no banco, e não entra no cadastro. A Política de privacidade lista o que a Zupz guarda dos entregadores; guardar a cidade no banco mudaria a Política e a versão dos Termos, e todos teriam de aceitar de novo. Quem entra com o Google também não passa pelo cadastro. Por isso ele escolhe a cidade na primeira vez que abre "Procurar loja" ("Em qual cidade você entrega?") e troca no "Trocar" ou na Conta, na linha "Onde você entrega". Em outro celular, escolhe de novo.
  - "Procurar loja" mostra as lojas aprovadas da cidade escolhida, liberada ou não. Numa cidade sem loja: "Ainda não há lojas em (cidade).".
  - No Painel da Zupt, a escolha "Cidade" ("Todas as cidades" ou uma cidade que tem loja) fica no endereço da tela, como o período. Em Pedidos, a escolha "Loja" mostra só as lojas da cidade, e trocar a cidade volta para "Todas". A planilha leva o nome da cidade, por exemplo `zupz-pedidos-londrina-pr-2026-12-31.csv`.
  - A tela "Cidades" mostra quantos clientes têm endereço em cada cidade ("2 clientes"), só nas cidades que já estão na tela. Duas funções novas no banco de teste, só para o dono, contam sem mostrar endereço nenhum (12 testes novos do banco; 55 no total).
  - Achado e arrumado: na janela de escolher a cidade, uma pergunta longa ficava cortada no celular pequeno (320 px), como "Em qual cidade vo…" (desde a Etapa 112). Agora ela passa para a linha de baixo; o resto da janela não mudou.
  - Sem nenhuma cidade liberada, ou num banco sem as cidades, o entregador e o Painel da Zupt ficam como antes.
  - Conferido no navegador, no banco de teste, com a loja de exemplo Pet Amigo em Londrina - PR e as outras em Pouso Alegre - MG: o entregador escolhendo a cidade, trocando, buscando, numa cidade sem loja e na Conta (390 e 320); o Painel da Zupt em Lojas, Pedidos, Financeiro (com as planilhas) e Cidades (com os clientes), no computador (1366) e no celular (390); um banco sem as cidades e sem a contagem (tudo como hoje); o app do cliente e o Painel da loja sem erro; e sem nenhuma cidade liberada (tudo como hoje). Depois, o banco de teste voltou como estava (nenhuma cidade e nenhum endereço de teste).
  - O banco de verdade não mudou. Falta: com a permissão do dono, pedida no chat na hora, e depois da Etapa 98, as migrações das Etapas 111 a 113 e a função do pedido nova no banco de verdade; a publicação pelo dono; e a virada, alguns dias depois da publicação.
- **31/12/2026 — Publicado (fonte da verdade 7.261):** o dono publicou no Lovable e autorizou a Vercel ("Publiquei no Lovable, pode atualizar a Vercel"). Conferido como visitante: a versão nova abre com a lista de lojas como antes e sem a pergunta da cidade, porque o banco de verdade ainda não tem as cidades. Até a virada, o que aparece de diferente é o campo Cidade do endereço e o da loja, que viram uma escolha na lista, e a tela Cidades do Painel da Zupt, que avisa que as cidades ainda não estão neste banco. A virada só alguns dias depois desta publicação e depois da parte do banco de verdade.
- **31/12/2026 — No banco de verdade (fonte da verdade 7.265)**, com a permissão do dono ("Pode fazer sim, leva as cidades pro banco de verdade"), depois da Etapa 98: as três migrações e a função do pedido nova. Conferido sem conta e com chamadas recusadas: tudo igual ao banco de teste, sem nenhuma cidade liberada. A loja do piloto e os endereços não precisaram mudar: a cidade escrita na loja é reconhecida na lista. Falta só a virada; antes dela, o Claude confere no registro do banco de verdade que nenhum aparelho ainda usa o app antigo.
- **31/12/2026 — A virada (fonte da verdade 7.266):** antes, conferido no registro do banco de verdade que nenhum aparelho de pessoa usava o app antigo; o dono liberou a cidade da loja do piloto na tela Cidades. Como visitante, o Início mostra a loja sem perguntar a cidade. Linhas novas no teste do celular: C50, C51, E22 e Z8.

## 10. O que não pode quebrar (conferido em toda etapa)

- Pedir, pagar (Pix, cartão e dinheiro na entrega), acompanhar, cancelar e avaliar.
- A retirada na loja, o "Como chegar" e o "Cheguei".
- O Painel da loja: aceitar, preparar, chamar entregador, o código, a impressora, o "Aceitar pedidos automático" e o bloqueio de cliente.
- O app do entregador e o Painel da Zupt.
- O dinheiro: o financeiro da loja, a parte da Zupt e a cobrança das lojas.
- O link da loja, o cartaz e o QR code (`zupz.com.br`).
- O app instalado no celular e os avisos.
- O nome no Google: a tela inicial, para quem não entrou na conta, continua com a frase do que é o Zupz e os links dos Termos e da Política.
- Sem nenhuma cidade liberada: tudo igual a hoje.

## 11. O que nunca muda

- O Vanzeiro não é tocado.
- O Claude não usa o Lovable e não publica: o app publicado só muda quando o dono publica, e a Vercel só com a autorização dele, cada vez.
- O banco de verdade nunca perde dados e só muda com a permissão do dono, pedida no chat na hora. Tudo vai primeiro para o banco de teste e fica anotado em `supabase/migrations`.
- Nenhum pedido de verdade no endereço publicado e nada pago sem a autorização do dono.
- Nenhuma chave secreta no app, no GitHub ou no chat.
- Cores, fonte e logo (`ZuptLogo`) iguais.
- Sem força no GitHub e sem reescrever o histórico (o repositório sincroniza com o Lovable).

## 12. Custo e tempo

- **Sem custo por mês:** a lista das cidades é pública e gratuita, e o plano não usa serviço de mapas.
- **Três etapas**, uma de cada vez, cada uma com testes, navegador, documentos e a junção na `main`.

## 13. Registro

- 31/12/2026 — Análise (seção 2) e plano criados a pedido do dono ("Pode fazer"). Nada mudou no app nem nos bancos. Começa quando o dono aprovar.
- 31/12/2026 — Etapa 111 feita, aprovada pelo dono ("Pode sim"): as cidades no banco de teste (com 38 testes do banco), a tela "Cidades" no Painel da Zupt, a cidade nas lojas e o aviso da cidade no Painel da loja (fonte da verdade 7.258). O banco de verdade não mudou: as cidades chegam a ele na Etapa 113, com a permissão do dono. A Etapa 112 espera a aprovação do dono.
- 31/12/2026 — Etapa 112 feita, aprovada pelo dono ("Pode sim"): o app do cliente por cidade, no banco de teste (com 43 testes do banco), e a função do pedido conferindo a cidade no banco de teste (fonte da verdade 7.259). O banco de verdade não mudou, e a função do pedido dele continua a de antes: chegam na Etapa 113, com a permissão do dono. A Etapa 113 espera a aprovação do dono.
- 31/12/2026 — Etapa 113 feita em parte, aprovada pelo dono ("Pode sim"): o entregador e os filtros do Painel da Zupt por cidade e a contagem de clientes por cidade, no banco de teste (com 55 testes do banco) (fonte da verdade 7.260). O banco de verdade não mudou: as migrações das Etapas 111 a 113 e a função do pedido nova esperam a Etapa 98 e a permissão do dono, pedida no chat na hora.
- 31/12/2026 — Etapas 111 a 113 publicadas pelo dono no Lovable e, com a autorização dele, na Vercel (fonte da verdade 7.261). O banco de verdade ainda não tem as cidades, então o app funciona como hoje até a parte do banco de verdade e a virada.
- 31/12/2026 — Etapas 111 a 113 no banco de verdade, com a permissão do dono (fonte da verdade 7.265). Nenhuma cidade liberada ainda: falta só a virada.
- 31/12/2026 — A virada: o dono liberou a cidade da loja do piloto (fonte da verdade 7.266). O plano das cidades está feito; falta o teste no celular (C50, C51, E22 e Z8).
- 31/12/2026 — O teste das cidades no celular passou (C50, C51, E22 e Z8; fonte da verdade 7.267).
