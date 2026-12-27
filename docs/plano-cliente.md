# Zupt — Plano das telas do cliente (Início e as quatro categorias)

> **Criado em 27/12/2026, a pedido do dono:** "Eu quero que você faça um plano para polir essas telas (…) o Zupt ele vai atender, né, não só no segmento de comidas, né, de lanches, mas mercados, né, pet. Tem mais um aí (…) Então ele tem que ser, cada um desses tem que ser específico, então tem que fazer uma análise completa também nessa parte aí, que é para deixar essa tela toda funcional, toda certinha, sem erros, sem alterar nada nem do que a gente quer (…) no plano fazer um modo automático, onde você vai executar todas as tarefas no modo automático (…) Depois dessa finalização das coisas que a gente precisa fazer (…) aí a gente começa nesse outro plano aqui. Então você vai deixar tudo anotado para posteriormente a gente fazer. Lembrando que não pode ter erro (…) arrumar um lugar e estragar o outro, não pode."
>
> **Quando começa:** depois da finalização (o que já está combinado e o piloto da Curto Burguer, seção 5 do [`fechamento.md`](fechamento.md)), **quando o dono mandar**, por exemplo: "pode começar o plano das telas do cliente". O Claude não começa sozinho.
>
> **Regra deste arquivo:** como o do fechamento, ele só ganha marcações `[x]` e anotações com data. Nunca é apagado nem reescrito do zero. A [`fonte-da-verdade.md`](fonte-da-verdade.md) continua sendo o manual de como o app funciona.

## 1. O que este plano cobre

- **O app do cliente:** o Início (a tela das fotos que o dono mandou), a Buscar, a loja, Sobre a loja, o item, a sacola, o pedido e a avaliação.
- **As quatro categorias do Início:** Comida, Mercado, Farmácia e Pet. Cada uma com as palavras dela, em vez de palavras de comida em todo lugar.
- **O que a loja de cada categoria vê no Painel e na impressão**, quando a palavra é de comida (por exemplo, a via "COZINHA" de uma farmácia).
- **Comida continua como está hoje.** As palavras novas valem para Mercado, Farmácia e Pet. Em Comida, só muda o que está errado para todo mundo (a seção 3 diz o quê).
- **Fora deste plano:** cores, fonte e logo; o jeito de pedir, pagar, entregar e retirar; o dinheiro e a cobrança; o banco de verdade. Nenhuma tabela nova.

## 2. O modo automático (pedido do dono, 27/12/2026)

- **Começa só quando o dono mandar.** Depois disso, as etapas seguem uma atrás da outra, na ordem da seção 6, sem esperar o "pode seguir" do dono. Esta decisão vale só para as etapas deste arquivo.
- **Uma pausa de 1 minuto** entre o fim de uma etapa e o começo da próxima.
- **Só o que está neste plano.** Uma ideia que aparecer no caminho vai para a seção 12 da fonte da verdade e **não é feita**.
- **Uma etapa que depende de uma decisão do dono ainda não tomada** (seção 4) é pulada e fica em "Espera o dono", explicada em português simples. As outras seguem.
- **Cada etapa:**
  1. puxar a `main` e ler este arquivo;
  2. criar a branch `cliente-N`;
  3. fazer a mudança;
  4. testar:
     - `bun run test` e `bun run build` passando, e a verificação do código sem erro novo;
     - o app aberto no navegador, no banco de teste: as telas da etapa nas quatro categorias, no celular de 390 px e no pequeno, de 320 px;
     - a conferência de acessibilidade das telas da etapa;
     - **as conferências de sempre, para nada quebrar em outro lugar:** um pedido do começo ao fim (cliente, loja, entregador e código), a retirada na loja, o "Cheguei", a impressora com as vias, o "Aceitar pedidos automático", a busca e a sacola;
  5. conferir que não teve erro e corrigir o que aparecer;
  6. marcar aqui, no checklist e na fonte da verdade (seções 7, 12 e 13), com a data;
  7. juntar na `main`.
- **Se algo não der certo:** corrigir. Se não der para corrigir sem risco, a etapa é desfeita (sem reescrever o histórico) e vai para "Espera o dono".
- **No fim:** a conferência final (Etapa C7) e um relatório em português simples, com os links para o dono ver cada coisa no celular depois de publicar.
- **O que nunca muda:**
  - o Vanzeiro não é tocado;
  - o Claude não usa o Lovable e não publica: o app publicado só muda quando o dono publica;
  - o banco de verdade não muda neste plano (nenhuma tabela, coluna ou função nova) e nunca perde dados;
  - nenhum pedido de verdade é feito no endereço publicado;
  - nenhuma chave secreta no app, no GitHub ou no chat;
  - cores, fonte e logo (`ZuptLogo`) iguais;
  - sem força no GitHub e sem reescrever o histórico (o repositório sincroniza com o Lovable).

## 3. A análise (27/12/2026)

| O que foi conferido                    | Como                                                                                              | Resultado                                           |
| -------------------------------------- | ------------------------------------------------------------------------------------------------- | --------------------------------------------------- |
| As fotos do dono                       | o Início publicado: a tela inteira, rolando, e as categorias Mercado, Farmácia e Pet              | a tela funciona; os achados 1, 5 e 6 aparecem nelas |
| O código das telas do cliente          | Início, Buscar, loja, Sobre a loja, item, sacola, pedido, avaliação e as regras de cada categoria | os achados 1 a 9                                    |
| O Início no navegador (banco de teste) | sem conta, as quatro categorias, a busca ("banana", "remédio", "pão" dentro de Mercado)           | funciona; achados 5, 6 e 8                          |
| A Buscar                               | todas as lojas, Farmácia e Pet                                                                    | achado 7                                            |
| A loja de mercado (Mercado Sol)        | a loja, Sobre a loja e os seis produtos, dois vendidos por peso                                   | funciona; achados 2 e 3                             |
| Celular pequeno                        | 320 px e 360 px: Início, Buscar, loja, Sobre a loja e item                                        | nada sai para o lado; achados 11 e 12 em 320 px     |
| Acessibilidade                         | Início e loja de mercado                                                                          | sem erro                                            |
| O Painel da loja                       | impressora, item e opções do item                                                                 | achado 10                                           |
| Os exemplos do banco de teste          | lojas de cada categoria                                                                           | achado 13                                           |

**O que a análise achou (vira as etapas da seção 6):**

1. **"Buscar prato ou loja"** em todo lugar: no Início, na faixa da busca que aparece ao rolar e na Buscar. "Prato" só serve para comida.
2. **"Cardápio" nas lojas de mercado, farmácia e pet:** "Fotos do cardápio" e "Ver cardápio" (Sobre a loja), "Dá para olhar o cardápio, mas não dá para pedir." (loja fechada), "Este item não está no cardápio da loja." (item que saiu) e o nome das seções para quem usa leitor de tela ("Categorias do cardápio").
3. **"Bom apetite!"** no pedido entregue ou retirado, em qualquer loja: também numa farmácia ou num pet shop.
4. **Avaliar:** o campo de texto diz "O que você achou da comida e da entrega" em qualquer loja. Os botões da avaliação já mudam por categoria desde antes; o campo não.
5. **Início, categoria sem loja:** só uma linha de texto ("Ainda não há lojas de Farmácia perto de você."), sem desenho e sem um caminho para voltar, a não ser o "Limpar" no canto. A Buscar já tem o jeito certo ("Nada por aqui", com desenho e botão).
6. **Início sem categoria e sem nenhuma loja** (uma cidade sem lojas ainda): a frase diz "Ainda não há lojas de comida perto de você.", falando só de comida.
7. **Buscar, só com uma categoria escolhida** (sem filtro nenhum): diz "Ainda não há lojas de Farmácia com esses filtros.", mas não tem filtro.
8. **Início, o botão dos filtros** (ao lado da busca) abre a Buscar vazia: o que a pessoa digitou e a categoria escolhida se perdem.
9. **Início, o sininho** diz "3 não lido" para quem usa leitor de tela (falta o plural).
10. **Painel de uma loja de mercado, farmácia ou pet:** a via impressa se chama "COZINHA", a impressora oferece "Cozinha + entrega", o item tem "Ingredientes para a cozinha" e as opções do item dão o exemplo "ponto da carne".
11. **Início em 320 px:** os quatro quadrados das categorias ficam encostados um no outro, sem espaço entre eles.
12. **Início em 320 px:** no "Rache a conta", o botão "Convidar amigos" quebra em duas linhas.
13. **Não há lojas de exemplo de Farmácia e Pet no banco de teste** (a seção 11 da fonte da verdade deixou isso de fora). Sem elas, essas duas categorias não dá para testar de verdade antes da primeira farmácia ou pet shop.

**O que foi conferido e está certo (não muda):**

- tocar numa categoria mostra só as lojas dela; tocar de novo tira; "Limpar" volta ao começo;
- a busca do Início acha lojas e itens sem precisar de acento ("pao" acha "Pão caseiro"), e dentro da categoria escolhida;
- os produtos vendidos por peso funcionam: "Quanto você quer?", "De 500 em 500 g" e o preço do peso escolhido;
- o exemplo da observação do item já muda por categoria (Polimento 27), e os botões da avaliação também;
- "Repetir" refaz o último pedido entregue, com o peso de cada produto;
- "Rache a conta" abre o Rachar a conta;
- as palavras das etapas do pedido ("Aceito", "Preparando", "Saiu para entrega") servem para qualquer loja: não mudam;
- as fotos que não abrem no computador do Claude (as fotos de exemplo ficam guardadas no Lovable) não são erro do app: no endereço publicado, abrem.

## 4. Decisões do dono

| Nº  | Decisão                                                                                                                                         | Recomendado                                                                                                                                                                                      | No modo automático                                                         |
| --- | ----------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | -------------------------------------------------------------------------- |
| D1  | Lojas de exemplo de Farmácia e Pet, **só no banco de teste** (achado 13). Muda a linha da seção 11 da fonte da verdade que deixava isso de fora | Sim: uma farmácia e um pet shop de exemplo, com alguns produtos sem receita (higiene, cuidados, ração por peso, brinquedos), sem fotos novas (aparece o desenho do Z). Nunca no banco de verdade | segue com o recomendado, se o dono não disser outra coisa antes de começar |
| D2  | As palavras de cada categoria (a tabela da Etapa C2)                                                                                            | A tabela da Etapa C2                                                                                                                                                                             | segue com o recomendado, se o dono não disser outra coisa antes de começar |
| D3  | Mercado: "Se faltar algum produto" (ligar, trocar por um parecido ou tirar do pedido)                                                           | Esperar. Tirar ou trocar um produto muda o valor do pedido depois de feito, e o app hoje não muda o valor de um pedido (nem o dinheiro e a parte da Zupt)                                        | **não entra**: espera o dono                                               |
| D4  | Farmácia: marcar o produto que "Precisa de receita"                                                                                             | Esperar a revisão do advogado (D6 da contraprova): a venda de remédio pela internet tem regras da Anvisa (por exemplo, remédio controlado não pode ser pedido pela internet)                     | **não entra**: espera o dono                                               |
| D5  | Farmácia: mostrar em Sobre a loja o farmacêutico responsável e a licença                                                                        | Esperar o advogado, junto com a D4                                                                                                                                                               | **não entra**: espera o dono                                               |

## 5. Situação

| Etapa | Nome                                                | Situação                    |
| ----- | --------------------------------------------------- | --------------------------- |
| C1    | Lojas de exemplo de Farmácia e Pet (banco de teste) | feita em 27/12/2026 (7.130) |
| C2    | As palavras de cada categoria (app do cliente)      | feita em 27/12/2026 (7.131) |
| C3    | Início: categoria sem loja e os detalhes            | feita em 27/12/2026 (7.132) |
| C4    | Buscar: a frase certa                               | feita em 27/12/2026 (7.133) |
| C5    | O Painel e a impressão de cada categoria            | feita em 27/12/2026 (7.134) |
| C6    | Início no celular pequeno (320 px)                  | feita em 27/12/2026 (7.135) |
| C7    | Conferência final e o relatório                     | feita em 27/12/2026 (7.136) |

## 6. As etapas

### Etapa C1 — Lojas de exemplo de Farmácia e Pet (achado 13; decisão D1)

- [x] Em `src/lib/sample-data.ts`, como as outras lojas de exemplo: uma farmácia e um pet shop, aprovados e abertos, com a conta de loja de exemplo.
  - Farmácia: seções como Higiene, Cuidados e Bem-estar; só produtos **sem receita** (por exemplo, protetor solar, escova de dentes, álcool em gel).
  - Pet shop: seções como Cachorro, Gato e Brinquedos; uma ração **vendida por peso**.
  - Sem fotos novas: os produtos e as lojas mostram o desenho do Z.
- [x] O arquivo dos dados de teste (`supabase/dados-de-teste.sql`) refeito pelo script de sempre, e os dados de teste recarregados **só no banco de teste**.
- [x] Os testes que contam as lojas de exemplo, atualizados.
- [x] Conferir: as categorias Farmácia e Pet mostram a loja; um pedido de teste numa farmácia e num pet shop, do começo ao fim, no banco de teste.
- [x] Na fonte da verdade, a linha da seção 11 ("Lojas de exemplo de Farmácia e Pet") marcada como feita no banco de teste, com a data.
- **Não pode quebrar:** o banco de verdade continua sem exemplos; as contas de exemplo (senha 123456) e o "Recarregar dados de teste" continuam iguais.

### Etapa C2 — As palavras de cada categoria (achados 1, 2, 3 e 4; decisão D2)

- [x] Um lugar só para as palavras de cada categoria (`src/lib`), como o exemplo da observação do item (Polimento 27). Uma categoria que o app não conhece usa as palavras de comida.
- [x] As palavras (recomendado):

| Onde                                               | Comida (igual a hoje)                            | Mercado                                           | Farmácia           | Pet                                  |
| -------------------------------------------------- | ------------------------------------------------ | ------------------------------------------------- | ------------------ | ------------------------------------ |
| Busca (Início e Buscar), com a categoria escolhida | Buscar prato ou loja                             | Buscar no mercado                                 | Buscar na farmácia | Buscar no pet shop                   |
| Busca sem categoria (Início, faixa e Buscar)       | Buscar item ou loja                              | —                                                 | —                  | —                                    |
| Sobre a loja: o botão                              | Ver cardápio                                     | Ver produtos                                      | Ver produtos       | Ver produtos                         |
| Sobre a loja: as fotos                             | Fotos do cardápio                                | Fotos dos produtos                                | Fotos dos produtos | Fotos dos produtos                   |
| Loja fechada                                       | Dá para olhar o cardápio, mas não dá para pedir. | Dá para olhar os produtos, mas não dá para pedir. | igual ao Mercado   | igual ao Mercado                     |
| Item que saiu da loja                              | Este item não está no cardápio da loja.          | Este produto não está mais na loja.               | igual ao Mercado   | igual ao Mercado                     |
| Seções da loja (leitor de tela)                    | Categorias do cardápio                           | Seções da loja                                    | Seções da loja     | Seções da loja                       |
| Pedido entregue                                    | Chegou às 19:40. Bom apetite!                    | Chegou às 19:40. Obrigado por pedir pelo Zupt!    | igual ao Mercado   | Chegou às 19:40. Seu pet agradece!   |
| Pedido retirado                                    | Retirado às 19:40. Bom apetite!                  | Retirado às 19:40. Obrigado por pedir pelo Zupt!  | igual ao Mercado   | Retirado às 19:40. Seu pet agradece! |
| Avaliar: o campo                                   | O que você achou da comida e da entrega          | O que você achou dos produtos e da entrega        | igual ao Mercado   | igual ao Mercado                     |

- [x] A única mudança para quem pede comida: a busca **sem categoria** passa de "Buscar prato ou loja" para "Buscar item ou loja", porque ali o cliente busca em todas as categorias. Com Comida escolhida, continua "Buscar prato ou loja".
- [x] Cada frase cabe no celular de 320 px sem cortar (o campo da busca tem cerca de 167 px ali).
- [x] Testes para cada palavra, nas quatro categorias.
- **Não pode quebrar:** os textos de comida (a não ser a busca sem categoria); a busca continua achando as mesmas lojas e itens.

### Etapa C3 — Início: categoria sem loja e os detalhes (achados 5, 6, 8 e 9)

- [x] **Categoria sem loja**, no mesmo jeito da Buscar: o desenho da categoria, o título e uma frase, e o botão "Ver todas as lojas" (tira a categoria):

| Categoria | Título                                      | Frase                                                                 |
| --------- | ------------------------------------------- | --------------------------------------------------------------------- |
| Comida    | Ainda não há lojas de comida perto de você. | Quando um restaurante da sua região entrar no Zupt, ele aparece aqui. |
| Mercado   | Ainda não há mercados perto de você.        | Quando um mercado da sua região entrar no Zupt, ele aparece aqui.     |
| Farmácia  | Ainda não há farmácias perto de você.       | Quando uma farmácia da sua região entrar no Zupt, ela aparece aqui.   |
| Pet       | Ainda não há pet shops perto de você.       | Quando um pet shop da sua região entrar no Zupt, ele aparece aqui.    |

- [x] **Sem categoria e sem nenhuma loja:** "Ainda não há lojas perto de você." (sem "de comida").
- [x] **O botão dos filtros** leva para a Buscar o que a pessoa digitou e a categoria escolhida.
- [x] **O sininho:** "1 aviso não lido" e "3 avisos não lidos" para o leitor de tela.
- [x] Testes e a conferência no navegador: as quatro categorias com loja e sem loja, a busca, "Limpar", "Ver todas", "Repetir" e "Convidar amigos".
- **Não pode quebrar:** a faixa da busca ao rolar, o "Seu último pedido", o "Rache a conta" e a lista "Perto de você".

### Etapa C4 — Buscar: a frase certa (achado 7)

- [x] Só com a categoria (sem filtro): a mesma frase da Etapa C3 ("Ainda não há farmácias perto de você."). Com filtro, continua "com esses filtros". Com texto digitado, continua "Não achamos lojas nem itens para …".
- [x] Testes e a conferência no navegador: as quatro categorias, com e sem filtro, com e sem texto.
- **Não pode quebrar:** os filtros, as buscas recentes e o "+" dos itens.

### Etapa C5 — O Painel e a impressão de cada categoria (achado 10)

- [x] Para Mercado, Farmácia e Pet (Comida fica igual):

| Onde                                         | Comida (igual a hoje)        | Mercado, Farmácia e Pet                                                                 |
| -------------------------------------------- | ---------------------------- | --------------------------------------------------------------------------------------- |
| O título da via impressa                     | COZINHA                      | SEPARAÇÃO                                                                               |
| Impressora: as vias                          | Cozinha + entrega            | Separação + entrega                                                                     |
| Imprimir pedido: a escolha da via            | Só a da cozinha              | Só a da separação                                                                       |
| Item: "Ingredientes para a cozinha"          | aparece                      | não aparece                                                                             |
| Impressora: "Ingredientes na via da cozinha" | aparece                      | não aparece                                                                             |
| Opções do item: o exemplo                    | Ex.: tamanho, ponto da carne | Mercado: Ex.: tamanho, marca. Farmácia: Ex.: tamanho da caixa. Pet: Ex.: tamanho, sabor |

- [x] O que a loja já escolheu na impressora continua valendo (só o nome muda).
- [x] Testes da impressão (as vias de comida continuam iguais, letra por letra) e a conferência no navegador com a loja de cada categoria.
- **Não pode quebrar:** as melhorias da impressora (Polimentos 73 a 81), o "Imprimir ao aceitar o pedido" e o "Aceitar pedidos automático".

### Etapa C6 — Início no celular pequeno (achados 11 e 12)

- [x] Em 320 px, os quatro quadrados das categorias com espaço entre eles (um pouco menores só ali). Em 360 px ou mais, iguais a hoje.
- [x] Em 320 px, "Convidar amigos" numa linha só.
- [x] Conferência no navegador em 320, 360, 390 e 412 px.
- **Não pode quebrar:** cores, tamanho das letras e o desenho do topo.

### Etapa C7 — Conferência final e o relatório

- [x] Todas as telas do cliente nas quatro categorias, em 390 e 320 px, sem conta e com conta, no banco de teste: cada botão do Início, da Buscar, da loja, de Sobre a loja, do item, da sacola, do pedido e da avaliação.
- [x] Um pedido do começo ao fim em cada categoria, no banco de teste (entrega e retirada).
- [x] As conferências de sempre (a seção 2) e a acessibilidade.
- [x] As linhas novas na lista do teste no celular (`docs/teste-no-celular.md`).
- [x] O relatório para o dono, em português simples, com o link para publicar e os links de cada tela. Depois que o dono publicar, a conferência no endereço publicado (só olhando, sem pedido).

## 7. O que não pode quebrar (conferido em toda etapa)

- Pedir, pagar (Pix, cartão e dinheiro na entrega), acompanhar, a conversa, cancelar e avaliar.
- A retirada na loja, o "Como chegar" e o "Cheguei".
- O Painel da loja: aceitar, preparar, chamar entregador, o código, a impressora, o "Aceitar pedidos automático" e o bloqueio de cliente.
- O app do entregador e o Painel da Zupt.
- O dinheiro: o financeiro da loja, a parte da Zupt e a cobrança das lojas.
- Os produtos por peso e as opções dos itens.
- O app instalado no celular e os avisos.
- Comida igual a hoje, a não ser o que a seção 3 diz que está errado para todos.

## 8. Registro

- 27/12/2026 — Plano criado a pedido do dono, depois da análise da seção 3. Nada feito ainda: começa quando o dono mandar, depois da finalização.
- 27/12/2026 — O dono mandou começar agora, no automático, antes do piloto: "Pode começar agora no automático". As decisões D1 e D2 seguem o recomendado (o dono não pediu outra coisa); D3, D4 e D5 continuam esperando o dono.
- 27/12/2026 — Etapa C1 feita (branch `cliente-1`, fonte da verdade 7.130): a Farmácia Saúde (Higiene, Cuidados e Bem-estar, só produtos sem receita) e o Pet Amigo (Cachorro, Gato e Brinquedos, com uma ração por peso), só no banco de teste, sem fotos e sem pedidos de exemplo. Um pedido de teste do começo ao fim em cada uma, no banco de teste. O banco de verdade não mudou.
- 27/12/2026 — Etapa C2 feita (branch `cliente-2`, fonte da verdade 7.131): as palavras de cada categoria, num lugar só (`src/lib/palavras.ts`). Comida continua igual, a não ser a busca sem categoria ("Buscar item ou loja"). Dois achados fora do plano foram para a seção 12 da fonte da verdade.
- 27/12/2026 — Etapa C3 feita (branch `cliente-3`, fonte da verdade 7.132): o Início com a categoria sem loja, a frase sem "de comida", o botão dos filtros e o sininho.
- 27/12/2026 — Etapa C4 feita (branch `cliente-4`, fonte da verdade 7.133): a Buscar com a frase certa só com a categoria. Um achado fora do plano ("Ver todas" numa cidade sem lojas) foi para a seção 12 da fonte da verdade.
- 27/12/2026 — Etapa C5 feita (branch `cliente-5`, fonte da verdade 7.134): o Painel e a impressão de cada categoria. A comida continua igual, letra por letra. Três achados fora do plano foram para a seção 12 da fonte da verdade.
- 27/12/2026 — Etapa C6 feita (branch `cliente-6`, fonte da verdade 7.135): o Início no celular pequeno (320 px). Um achado fora do plano (os quadrados da Buscar em 320 px) foi para a seção 12 da fonte da verdade.
- 27/12/2026 — Etapa C7 feita (branch `cliente-7`, fonte da verdade 7.136): a conferência final. O plano das telas do cliente terminou: as etapas C1 a C7 estão feitas. D3, D4 e D5 continuam esperando o dono.
- 27/12/2026 — O dono mandou fazer os cinco acertos, no automático: "Pode fazer os cinco acertos no automático". Eles estão na seção 9.
- 27/12/2026 — Acerto A1 feito (branch `acerto-1`, fonte da verdade 7.137): a Buscar em 320 px, com os quadrados das categorias separados como os do Início.
- 27/12/2026 — Acerto A2 feito (branch `acerto-2`, fonte da verdade 7.138): o aviso "Outro entregador já pegou este pedido." para quem perde o "Peguei o pedido".
- 27/12/2026 — Acerto A3 feito (branch `acerto-3`, fonte da verdade 7.139): o desenho da categoria no "Ver produtos".
- 27/12/2026 — Acerto A4 feito (branch `acerto-4`, fonte da verdade 7.140): os itens do "Imprimir teste" de cada categoria.
- 27/12/2026 — Acerto A5 feito (branch `acerto-5`, fonte da verdade 7.141): o "Entrar com Google" no Painel da loja.

## 9. Os cinco acertos (pedido do dono, 27/12/2026)

Depois do plano, o dono mandou fazer cinco acertos da lista de achados (seção 12 da fonte da verdade), no mesmo modo automático da seção 2: "Pode fazer os cinco acertos no automático". Cada acerto tem a sua branch (`acerto-N`), os testes, a montagem e a conferência no navegador (as telas do acerto e as conferências de sempre), os documentos e só então a `main`, com 1 minuto entre um e o outro. No banco nada muda: nenhum acerto mexe nas tabelas.

| Acerto | Nome                                           | Situação                    |
| ------ | ---------------------------------------------- | --------------------------- |
| A1     | Buscar no celular pequeno (320 px)             | feito em 27/12/2026 (7.137) |
| A2     | "Outro entregador já pegou" quando dois tocam  | feito em 27/12/2026 (7.138) |
| A3     | O desenho do "Ver produtos"                    | feito em 27/12/2026 (7.139) |
| A4     | Os itens do "Imprimir teste" de cada categoria | feito em 27/12/2026 (7.140) |
| A5     | "Entrar com Google" no Painel da loja          | feito em 27/12/2026 (7.141) |

### Acerto A1 — Buscar no celular pequeno (achado da Etapa C6)

- [x] Em 320 px, os quatro quadrados das categorias da Buscar com espaço entre eles, como os do Início desde a Etapa C6 (62 px só ali). Em 360 px ou mais, iguais a hoje.
- [x] Conferência no navegador em 320, 360, 390 e 412 px.

### Acerto A2 — "Outro entregador já pegou este pedido." (achado da Etapa C7)

- [x] No app do entregador, na tela da entrega: se o pedido estava na tela para ele pegar e some (outro entregador pegou, ou a loja mandou com outro), a tela diz "Outro entregador já pegou este pedido.", e não "Entrega não encontrada". Cancelado pela loja continua "A loja cancelou este pedido.". Um link de um pedido que nunca esteve na tela dele continua "Entrega não encontrada".
- [x] Conferência com dois entregadores tocando "Peguei o pedido" quase ao mesmo tempo, no banco de teste: só um leva; o outro vê o aviso certo.

### Acerto A3 — O desenho do "Ver produtos" (achado da Etapa C2)

- [x] Em Sobre a loja, o botão "Ver produtos" do Mercado, da Farmácia e do Pet mostra o desenho da categoria (a cesta, o remédio e a patinha, os mesmos do Início). A comida continua com o garfo e a faca.

### Acerto A4 — Os itens do "Imprimir teste" (achado da Etapa C5)

- [x] No Painel, o "Imprimir teste" de uma loja de Mercado, Farmácia ou Pet sai com itens dessa categoria, com os mesmos preços e o mesmo total: "Produto de teste" (com a observação "embalar separado") e 2 de "Água mineral 1,5 L" (Mercado), "Álcool em gel 500 ml" (Farmácia) ou "Petisco de teste" (Pet). A comida continua igual, letra por letra ("Lanche de teste" e "Refrigerante lata").

### Acerto A5 — "Entrar com Google" no Painel da loja (anotado em 22/12/2026)

- [x] Na tela de entrar do Painel da loja, o botão "Entrar com Google", como no app do cliente: só aparece quando o banco tem o Google ligado (o de verdade tem; o de teste não), com a frase "Ao entrar com o Google, você aceita os Termos de uso e a Política de privacidade". Volta para o Painel já dentro da conta da loja. O e-mail do dono do Zupt continua só para o Painel da Zupt.
- [x] Entrar com e-mail e senha continua igual. O "Entrar com Google" do cliente continua igual.
- [x] Conferência no navegador: o botão, a ida para o Google com a volta certa, e a volta entrando na conta da loja (no banco de teste, sem passar pelo Google).
