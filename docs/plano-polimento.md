# Zupt — Plano de polimento das telas e correção das funções

> **Criado em 27/12/2026, a pedido do dono:** "Quero uma análise de polimento de tela e correção de funções."
>
> **Quando começa:** quando o dono mandar, por exemplo: "pode começar o plano de polimento". O Claude não começa sozinho. Depois disso, segue no modo automático (seção 2).
>
> **Regra deste arquivo:** como o do plano das telas do cliente ([`plano-cliente.md`](plano-cliente.md)), ele só ganha marcações `[x]` e anotações com data. Nunca é apagado nem reescrito do zero. A [`fonte-da-verdade.md`](fonte-da-verdade.md) continua sendo o manual de como o app funciona.

## 1. O que este plano cobre

- **As funções:** um link com número que abre a tela de erro, os avisos de segurança do Supabase que voltaram a aparecer, um teste do banco que parou de rodar e dois botões difíceis de ler.
- **As telas:** o que aparece enquanto a tela abre ("Carregando…"), o celular pequeno (320 px), o tablet em pé, o Painel da loja sem pedido, a página que não existe e os textos que esperam o dono.
- **As quatro áreas:** o app do cliente, o Painel da loja, o app do entregador e o Painel da Zupt.
- **Fora deste plano:**
  - cores, fonte e logo;
  - o jeito de pedir, pagar, entregar e retirar;
  - o dinheiro e a cobrança;
  - o WhatsApp e o SMS (esperam o plano do dono);
  - as Cidades (item 83 da seção 12 da fonte da verdade);
  - as decisões D3, D4 e D5 do plano das telas do cliente.
- **No banco:** nenhuma tabela nova. O banco só muda na Etapa F2 (seção 6).

## 2. O modo automático

- **Começa só quando o dono mandar.** Depois disso, as etapas seguem uma atrás da outra, na ordem da seção 5, sem esperar o "pode seguir" do dono. Esta decisão vale só para as etapas deste arquivo.
- **Uma pausa de 1 minuto** entre o fim de uma etapa e o começo da próxima.
- **Só o que está neste plano.** Uma ideia que aparecer no caminho vai para a seção 12 da fonte da verdade e **não é feita**.
- **Uma etapa que depende de uma decisão do dono ainda não tomada** (seção 4) é pulada e fica em "Espera o dono", explicada em português simples. As outras seguem.
- **Cada etapa:**
  1. puxar a `main` e ler este arquivo;
  2. criar a branch `funcao-N` (etapas F) ou `tela-N` (etapas T);
  3. fazer a mudança;
  4. testar:
     - `bun run test` e `bun run build` passando, e a verificação do código sem erro novo;
     - o app aberto no navegador, no banco de teste: as telas da etapa no celular de 390 px e no pequeno, de 320 px. Nas etapas do Painel, também no tablet em pé (820 px) e no computador;
     - a conferência de acessibilidade das telas da etapa;
     - **as conferências de sempre, para nada quebrar em outro lugar:** um pedido do começo ao fim (cliente, loja, entregador e código), a retirada na loja, o "Cheguei", a impressora com as vias, o "Aceitar pedidos automático", o bloqueio de cliente, a busca e a sacola;
     - numa mudança no banco: **primeiro o banco de teste**, com os testes do banco (`supabase/tests`), e só depois o de verdade;
  5. conferir que não teve erro e corrigir o que aparecer;
  6. marcar aqui, no checklist e na fonte da verdade (seções 7, 12 e 13), com a data;
  7. juntar na `main`.
- **Se algo não der certo:** corrigir. Se não der para corrigir sem risco, a etapa é desfeita (sem reescrever o histórico) e vai para "Espera o dono".
- **No fim:** a conferência final (Etapa T11) e um relatório em português simples, com os links para o dono ver cada coisa no celular depois de publicar.
- **O que nunca muda:**
  - o Vanzeiro não é tocado;
  - o Claude não usa o Lovable e não publica: o app publicado só muda quando o dono publica;
  - o banco de verdade só muda na Etapa F2, e só nas portas das 8 funções: nenhum dado muda, nada é apagado nem renomeado;
  - nenhum pedido de verdade é feito no endereço publicado;
  - nenhuma chave secreta no app, no GitHub ou no chat;
  - cores, fonte e logo (`ZuptLogo`) iguais;
  - sem força no GitHub e sem reescrever o histórico (o repositório sincroniza com o Lovable).

## 3. A análise (27/12/2026)

| O que foi conferido                    | Como                                                                                                                                                                                                                                                        | Resultado                                                                             |
| -------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------- |
| O código                               | 987 testes, a montagem do app e a verificação do código                                                                                                                                                                                                     | sem erro (só os 7 avisos de sempre, que não aparecem no app)                          |
| Todas as telas, nas quatro áreas       | 331 aberturas de tela no banco de teste: o cliente em 320, 360, 390 e 412 px; o Painel da loja no computador, no tablet em pé e no celular; o Painel da Zupt no computador e no celular; o entregador em 320 e 390 px; sem conta; endereços que não existem | nada sai para o lado; nenhuma palavra em inglês ou errada; achados 7 a 11             |
| A acessibilidade                       | a conferência automática em cada tela                                                                                                                                                                                                                       | só os dois botões do achado 4                                                         |
| O que aparece enquanto a tela abre     | 50 telas abertas com o banco demorando de propósito                                                                                                                                                                                                         | achado 6                                                                              |
| O Início publicado                     | aberto uma vez, sem conta e sem pedido                                                                                                                                                                                                                      | abre em cerca de 2 segundos, sem erro; o "Carregando…" fica cerca de 1 segundo e meio |
| Links escritos à mão                   | `?q=123`, `?todas=1`, `?volta=5` e outros, nas telas que leem o link                                                                                                                                                                                        | achado 1                                                                              |
| Os dois bancos                         | as mudanças, as funções, as regras, os gatilhos, as colunas e as permissões, comparados                                                                                                                                                                     | iguais                                                                                |
| Os avisos do Supabase                  | segurança e desempenho, nos dois bancos                                                                                                                                                                                                                     | achado 2                                                                              |
| Os testes do banco                     | os 10 arquivos de `supabase/tests`, no banco de teste                                                                                                                                                                                                       | 9 certos; achado 3                                                                    |
| As funções do servidor                 | "pedido" e "avisos" nos dois bancos, comparadas com o código                                                                                                                                                                                                | iguais ao código                                                                      |
| As entradas do banco de verdade        | o endereço do app, o "Esqueci a senha" e o "Entrar com Google"                                                                                                                                                                                              | levam para o endereço publicado                                                       |
| Os roteiros de sempre (banco de teste) | pedido do começo ao fim, conversa, cancelar, problema com foto, retirada, "Cheguei", impressora, "Aceitar pedidos automático", bloqueio, categorias, "Entrar com Google" e teste grátis                                                                     | certos (a seção 8 tem os números)                                                     |

**O que a análise achou (vira as etapas da seção 6):**

1. **Um link com número abre a tela de erro.** Em 13 telas, um link escrito à mão com um número (ou "true") onde devia ter um texto abre "Não foi possível abrir esta página". Por exemplo: `/buscar?q=123`, `/buscar?todas=1`, `/?categoria=2`, `/entrar?volta=5`, `/painel/entrar?volta=7` e `/avisos?de=3`. Dentro do app não acontece, porque o app escreve os links do jeito certo; acontece com um link digitado ou mandado por alguém. As 13 telas: Início, Buscar, Avisos, Endereços (a lista e um endereço), Pagamento, Rachar a conta, as quatro telas de Entrar (cliente, loja, entregador e Zupt), o Painel da loja (a aba) e o app do entregador (a aba).
2. **9 avisos de segurança do Supabase, nos dois bancos.** Eram 1 desde a Etapa 59.
   - Os 8 novos são das funções do bloqueio de clientes (Etapas 64 e 65) e do "Cheguei" (Etapa 72): `block_customer`, `unblock_customer`, `am_i_blocked`, `zupt_block_customer`, `zupt_unblock_customer`, `my_block`, `pickup_arrived` e `pickup_arrival_seen`. Elas rodam com o poder do banco direto no esquema público.
   - Não é uma porta aberta: cada uma confere por dentro quem chamou (a loja dona do pedido, a Zupt ou o próprio cliente).
   - O problema é outro: com 9 avisos, um aviso novo de verdade some no meio.
   - O aviso de sempre (senha vazada) só some no plano pago.
3. **O teste do banco da lei de dados (`supabase/tests/lgpd.sql`) parou de rodar** desde a retirada na loja (Polimento 68). Ele marca como entregue um pedido que estava "pronto", e o banco agora recusa isso. A recusa está certa: um pedido de entrega só é entregue depois de sair. O app e o banco estão certos; é o teste que precisa andar o pedido pelas etapas. Com o pedido passando por "saiu" e "chegou", os 25 testes passam.
4. **Dois botões de letra vermelha difíceis de ler,** no Painel da loja: "Apagar" (opções do item) e "Tirar" (cada bairro, em Entrega). O vermelho sobre o cinza claro fica com contraste 4,46, e o mínimo é 4,5. Sobre o fundo branco, o mesmo vermelho passa (4,77), como no "Cancelar pedido".
5. **"Avisos pelo WhatsApp", no Perfil do cliente,** pode ser ligado, mas o WhatsApp ainda está desligado no app: nada chega, e nada diz isso ao cliente. O interruptor está certo (Etapa 43: o cliente autoriza antes); falta a frase.
6. **"Carregando…" ao abrir.** Quando uma tela é aberta por um link, ou o app é aberto do zero, a maioria das telas mostra só a palavra "Carregando…" no meio da tela, até o banco responder. No Início publicado, isso dura cerca de 1 segundo e meio, e mais na internet do celular. As telas já polidas (a loja, Sobre a loja, o item, a sacola, o pedido e Pedidos) já abrem com o desenho delas. As outras não:
   - cliente: o Início (a primeira tela do app), a Buscar, o Pagamento, os Endereços, o Perfil, Editar perfil, Avisos, Favoritos, Ajuda, Termos, Privacidade, Rachar a conta e, no pedido, o Resumo, Avaliar, Tive um problema e a Conversa;
   - as telas de Entrar (das quatro áreas) e de Criar conta (do cliente, da loja e do entregador);
   - o Painel da loja inteiro, no computador e no celular;
   - o app do entregador inteiro;
   - o Painel da Zupt inteiro.
7. **Celular pequeno (320 px):**
   - na tela do item, o botão "Adicionar" corta o preço ("Adicionar R$ 2…"), na comida e no mercado (em 360 px cabe);
   - na sacola, o nome do item fica com poucas letras ("Brasa ...");
   - no Início, "Seu último pedido" fica "Seu último ...";
   - no pedido, "Entregador da loja" fica "Entregador ...";
   - no Rachar a conta, o campo mostra "Nome do ami".
8. **Toques pequenos no Início:** "Ver todas" (63 × 23 px) e "Limpar" (45 × 23 px). O bom para o dedo é ter 44 px de altura.
9. **O Painel da loja no tablet em pé** (por exemplo, 820 px) aparece como no celular: uma coluna de 480 px no meio, com muito espaço branco dos lados e o menu embaixo. O desenho do computador, com o menu do lado, só começa em 1024 px (o tablet deitado).
10. **O Painel da loja sem pedido.** No celular e no tablet, as abas vazias mostram só uma linha pequena no canto ("Nenhum pedido novo agora."). O app do entregador já tem o jeito certo: o desenho e a frase no meio ("Nenhuma entrega para pegar agora. Quando uma loja chamar, o celular toca.").
11. **A página que não existe** mostra um "404" grande e um botão pequeno ("Voltar ao início"). É diferente das outras telas de aviso do app, como "Loja não encontrada" e "Pedido não encontrado", que têm o título, a frase e o botão grande "Voltar para o início". A tela de erro geral também tem os botões pequenos.
12. **Os textos que esperam o dono (seção 12 da fonte da verdade):**
    - Buscar, "Ver todas" numa cidade sem nenhuma loja: diz "Nenhuma loja combina com esses filtros.", mesmo sem filtro (achado da Etapa C4);
    - Perfil da loja, a dica das fotos: "a fachada, a cozinha, a equipe, o ambiente" em qualquer loja (achado da Etapa C5, item 2);
    - as mensagens do WhatsApp automático (ainda desligado): "Bom apetite!" e "Ver o cardápio" em qualquer loja (achado da Etapa C2, item 2);
    - o exemplo de "Ingredientes para a cozinha" e o "Ex.: Tamanho" (achado da Etapa C5, item 3): conferido de novo, está certo. O primeiro só aparece na comida, e o segundo serve para todas as lojas.

**O que foi conferido e está certo (não muda):**

- os dois bancos estão iguais: as 33 mudanças, as 69 funções, as 63 regras, os 10 gatilhos, as 206 colunas e as 1379 permissões;
- a função que refaz o preço do pedido ("pedido") e a dos avisos ("avisos") são as mesmas nos dois bancos e iguais ao código;
- no banco de verdade, o endereço do app, o "Esqueci a senha" e o "Entrar com Google" levam para o endereço publicado;
- os avisos de desempenho do Supabase ficam como estão, pelo mesmo motivo da Etapa 5 do fechamento (o mesmo sentido, nenhuma lentidão). São 4 de "duas regras para a mesma coisa" e os índices ainda sem uso;
- as telas já polidas estão certas em 360, 390 e 412 px: a loja, Sobre a loja, o item, a sacola, o pedido, Pedidos, o Início e as categorias;
- nenhuma tela sai para o lado, em nenhuma largura;
- a foto do "Tive um problema" chega no Painel da Zupt e aparece em cerca de 1 segundo e meio;
- o "Texto provisório" dos Termos e da Privacidade continua até a revisão do advogado (D6 da contraprova);
- os avisos dos pedidos de exemplo aparecem fora da ordem da hora só no banco de teste, porque as horas dos exemplos são fixas. Com pedidos de verdade, a ordem é a certa;
- as fotos de exemplo que não abrem no computador do Claude ficam guardadas no Lovable: não é erro do app. No endereço publicado, abrem.

## 4. Decisões do dono

| Nº  | Decisão                                                                                                                                                                                      | Recomendado                                                                        | No modo automático                                                         |
| --- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------- | -------------------------------------------------------------------------- |
| D1  | A Etapa F2 muda o banco de verdade: só as portas das 8 funções, com o mesmo nome e os mesmos campos para o app. Nenhum dado muda; nada é apagado nem renomeado                               | Sim: primeiro no banco de teste, com os testes do banco, e só depois no de verdade | segue com o recomendado, se o dono não disser outra coisa antes de começar |
| D2  | "Avisos pelo WhatsApp" no Perfil enquanto o WhatsApp está desligado (achado 5): (a) esconder até ligar; (b) deixar e dizer "Os avisos pelo WhatsApp começam em breve."; (c) deixar como está | (b): o cliente continua podendo autorizar antes e sabe que ainda não chega         | segue com o recomendado, se o dono não disser outra coisa antes de começar |
| D3  | O Painel da loja no tablet em pé (achado 9): (a) o menu do lado, como no computador, e o meio da tela como hoje; (b) deixar como está                                                        | (a), a partir de 768 px: o tablet em pé e o deitado ficam com o mesmo jeito        | segue com o recomendado, se o dono não disser outra coisa antes de começar |
| D4  | Os textos da seção 12 (achado 12), com as frases da Etapa T9                                                                                                                                 | As frases da Etapa T9; o achado da Etapa C5, item 3, é fechado sem mudança         | segue com o recomendado, se o dono não disser outra coisa antes de começar |

## 5. Situação

| Etapa | Nome                                                                      | Situação         |
| ----- | ------------------------------------------------------------------------- | ---------------- |
| F1    | Link com número sem a tela de erro                                        | feita 27/12/2026 |
| F2    | As 8 funções novas do banco no jeito seguro (banco de teste e de verdade) | feita 27/12/2026 |
| F3    | O teste da lei de dados volta a rodar                                     | feita 27/12/2026 |
| F4    | Os botões de letra vermelha fáceis de ler                                 | feita 27/12/2026 |
| T1    | Celular pequeno (320 px)                                                  | feita 27/12/2026 |
| T2    | Início e Buscar abrem com o desenho da tela                               | feita 27/12/2026 |
| T3    | As outras telas do cliente e as de Entrar abrem com o desenho             | feita 27/12/2026 |
| T4    | Painel da loja, app do entregador e Painel da Zupt abrem com o desenho    | feita 27/12/2026 |
| T5    | Toques maiores no Início                                                  | feita 27/12/2026 |
| T6    | O Painel da loja sem pedido                                               | feita 27/12/2026 |
| T7    | O Painel da loja no tablet em pé                                          | feita 28/12/2026 |
| T8    | A página que não existe e a tela de erro                                  | feita 28/12/2026 |
| T9    | Os textos que esperam o dono                                              | feita 28/12/2026 |
| T10   | "Avisos pelo WhatsApp" enquanto o WhatsApp está desligado                 | feita 28/12/2026 |
| T12   | Os textos do app do cliente sem o "Copiar" (feita antes da T11)           | feita 28/12/2026 |
| T11   | Conferência final e o relatório                                           | feita 28/12/2026 |

## 6. As etapas

### Etapa F1 — Link com número sem a tela de erro (achado 1)

- [x] Em `src/lib`, uma regra só para os campos de texto do link:
  - um número ou "true" vira o mesmo texto: `?q=123` busca "123";
  - um valor que não é texto nem número (vazio, lista ou outra coisa) é ignorado, como se não estivesse no link;
  - nunca a tela de erro.
- [x] As 13 telas usam essa regra: Início (busca e categoria), Buscar (busca, filtros, categoria e "todas"), Avisos, os dois de Endereços, Pagamento, Rachar a conta, as quatro telas de Entrar (a volta), o Painel da loja (a aba) e o app do entregador (a aba).
- [x] A volta depois de entrar continua aceitando só uma tela do próprio app, como hoje.
- [x] Testes: cada uma das 13 telas abre certo com `=123`, `=true`, `=null` e `={}` no link. Os links que o app escreve continuam iguais.
- **Não pode quebrar:** a busca (também por números, como "123"), os filtros, as categorias, as buscas recentes, a volta depois de entrar, as abas do Painel e do entregador.

### Etapa F2 — As 8 funções novas do banco no jeito seguro (achado 2; decisão D1)

- [x] Uma mudança nova em `supabase/migrations`, no jeito da Etapa 59 (`20261222080000_avisos_de_seguranca.sql`):
  - cada uma das 8 funções vai para o esquema private, com o mesmo conteúdo;
  - no esquema público fica a porta, com o mesmo nome e os mesmos campos, que roda como quem chamou;
  - quem pode chamar continua o mesmo: só quem entrou na conta.
- [x] Primeiro no banco de teste:
  - os testes do banco: bloqueio, bloqueio pela Zupt, "Cheguei", retirada, travas e servidor;
  - os avisos de segurança de 9 para 1.
- [x] Os roteiros no navegador, no banco de teste:
  - a loja bloqueia e desbloqueia um cliente;
  - a Zupt bloqueia e desbloqueia um cliente;
  - o cliente bloqueado vê o aviso certo;
  - o "Cheguei" do cliente e o "Cliente chegou" na loja.
- [x] Depois, no banco de verdade, conferindo antes o nome "zupt" e a organização:
  - a mesma mudança;
  - os avisos de segurança de 9 para 1;
  - a comparação dos dois bancos: iguais.
  - Nenhum dado muda.
- **Não pode quebrar:** o bloqueio pela loja e pela Zupt, a lista de bloqueados, o "Cheguei", o pedido de quem não está bloqueado.

### Etapa F3 — O teste da lei de dados volta a rodar (achado 3)

- [x] Em `supabase/tests/lgpd.sql`, o pedido "pronto" passa por "saiu" e "chegou" antes de "entregue", como no app. Só o teste muda.
- [x] Os 10 testes do banco rodando de novo no banco de teste, todos certos.
- **Não pode quebrar:** nada do app nem do banco muda nesta etapa.

### Etapa F4 — Os botões de letra vermelha fáceis de ler (achado 4)

- [x] "Apagar" (opções do item) e "Tirar" (cada bairro, em Entrega) com o fundo branco e a borda, como o "Cancelar pedido". A cor das letras não muda.
- [x] Procurar no app outros botões de letra vermelha sobre o cinza claro e fazer o mesmo.
- [x] A acessibilidade sem erro nessas telas, no celular e no computador.
- **Não pode quebrar:** apagar uma opção do item e tirar um bairro.

### Etapa T1 — Celular pequeno (320 px) (achado 7)

- [x] Tela do item: em 320 px, o "Adicionar" mostra o preço inteiro, também com 10 unidades e com preço acima de R$ 100. Para caber, a letra fica um pouco menor e o contador um pouco mais estreito, só ali. Em 360 px ou mais, igual a hoje.
- [x] Sacola: o nome do item em até duas linhas.
- [x] Sem cortar em 320 px: "Seu último pedido" (Início), "Entregador da loja" (pedido) e o campo "Nome do amigo" (Rachar a conta).
- [x] Conferência em 320, 360, 390 e 412 px, nas quatro categorias.
- **Não pode quebrar:** o preço que muda com as opções e com o peso, o "Fazer pedido" e o contador.

### Etapa T2 — Início e Buscar abrem com o desenho da tela (achado 6)

- [x] Como na loja e na sacola (Polimentos 1 e 32): ao abrir o app do zero ou por um link, o Início mostra, em cinza, até o banco responder:
  - o topo verde com o logo;
  - o lugar do endereço e da busca;
  - os quatro quadrados das categorias;
  - o lugar das lojas.
- [x] A Buscar, do mesmo jeito: o campo da busca, as categorias e o lugar da lista.
- [x] O menu de baixo já no lugar.
- [x] Conferido com o banco demorando de propósito, em 320 e 390 px. Quem usa leitor de tela ouve "Carregando".
- **Não pode quebrar:** o Início e a Buscar depois de abrir, e o "Sem internet".

### Etapa T3 — As outras telas do cliente e as de Entrar abrem com o desenho (achado 6)

- [x] As telas do cliente da lista do achado 6 ganham um desenho simples: o título da tela, o botão de voltar ou o menu de baixo (onde a tela tem) e blocos cinza no lugar do conteúdo.
- [x] As telas de Entrar (das quatro áreas) e de Criar conta: o topo verde com o logo e o título, como na tela pronta.
- [x] Conferido com o banco demorando de propósito, em 390 px.
- **Não pode quebrar:** as telas que já têm o desenho próprio, e o "Sem internet".

### Etapa T4 — Painel da loja, app do entregador e Painel da Zupt abrem com o desenho (achado 6)

- [x] Painel da loja: no computador, o menu verde do lado e o lugar do meio em cinza; no celular, o título e o menu de baixo.
- [x] Painel da Zupt: o mesmo jeito.
- [x] App do entregador: o título e o menu de baixo (Entregas, Ganhos, Lojas e Conta).
- [x] Conferido com o banco demorando de propósito, no computador e no celular.
- **Não pode quebrar:** o som de pedido novo, o "Aceitar pedidos automático", a impressora e o "Disponível" do entregador.

### Etapa T5 — Toques maiores no Início (achado 8)

- [x] "Ver todas" e "Limpar" com 44 px de altura para o dedo, sem mudar o desenho: a área de toque cresce para fora, sem empurrar nada.
- [x] Procurar outros toques menores que 24 px no app do cliente e fazer o mesmo.
- **Não pode quebrar:** o desenho do Início e das categorias.

### Etapa T6 — O Painel da loja sem pedido (achado 10)

- [x] No celular e no tablet, cada uma das quatro abas vazias (Novos, Em preparo, Na rua e Concluídos) mostra no meio, como no app do entregador:
  - o desenho: um círculo verde-claro com o ícone;
  - a frase de hoje, por exemplo "Nenhum pedido novo agora.";
  - uma segunda frase, por exemplo "Os pedidos novos aparecem aqui na hora.".
- [x] No computador (as quatro colunas), igual a hoje.
- **Não pode quebrar:** o pedido novo aparecendo na hora, o som e o número de cada aba.

### Etapa T7 — O Painel da loja no tablet em pé (achado 9; decisão D3)

- [x] De 768 px em diante: o menu verde do lado, como no computador, e o meio da tela como hoje (as telas do celular). As quatro colunas dos pedidos continuam começando em 1024 px.
- [x] Os botões de baixo de cada tela (por exemplo, "Salvar") ficam no meio da parte da tela ao lado do menu.
- [x] Conferência em 390, 768, 820, 1024 e 1366 px, em todas as telas do Painel.
- **Não pode quebrar:** o Painel no celular e no computador, iguais a hoje.

### Etapa T8 — A página que não existe e a tela de erro (achado 11)

- [x] A página que não existe no jeito das outras telas de aviso, sem o "404":
  - "Página não encontrada";
  - "Esta página não existe ou mudou de lugar.";
  - o botão grande "Voltar para o início", para o começo da área do endereço, como hoje.
- [x] A tela de erro geral com os botões grandes: "Tentar de novo" e "Voltar para o início".
- **Não pode quebrar:** a volta para o começo certo de cada área (cliente, loja, entregador e Zupt).

### Etapa T9 — Os textos que esperam o dono (achado 12; decisão D4)

- [x] Buscar, "Ver todas" sem nenhuma loja e sem filtro: "Ainda não há lojas perto de você." (a frase do Início, da Etapa C3). Com filtro, continua "Nenhuma loja combina com esses filtros.".
- [x] Perfil da loja, a dica das fotos: na comida, igual a hoje; no Mercado, na Farmácia e no Pet, "a fachada, os produtos, a equipe, o ambiente".
- [x] As mensagens do WhatsApp automático (ainda desligado) com as palavras de cada categoria (`src/lib/palavras.ts`):
  - o fim do pedido entregue como no app: "Bom apetite!" na comida, "Obrigado por pedir pelo Zupt!" no Mercado e na Farmácia, "Seu pet agradece!" no Pet;
  - "Ver os produtos" fora da comida.
- [x] O achado da Etapa C5, item 3, fechado sem mudança, com a data, na seção 12.
- [x] Testes de cada frase nas quatro categorias. A comida igual, letra por letra.
- **Não pode quebrar:** as palavras da Etapa C2 e os textos da comida.

### Etapa T10 — "Avisos pelo WhatsApp" enquanto o WhatsApp está desligado (achado 5; decisão D2)

- [x] Com o recomendado (b): enquanto o WhatsApp está desligado no app, a linha diz também "Os avisos pelo WhatsApp começam em breve." O interruptor continua e guarda a escolha.
- [x] Quando o WhatsApp for ligado (plano do WhatsApp), a frase some sozinha.
- **Não pode quebrar:** o aceite guardado (Etapa 43) e o Perfil.

### Etapa T12 — Os textos do app do cliente sem o "Copiar" (pedido do dono em 27/12/2026; feita antes da T11)

O dono mandou uma foto da tela do item com a descrição marcada e o "Copiar / Selecionar tudo / Pesquisa na Web" aberto: "Isso que eu não queria". Depois: "Sim, pode colocar no plano e fazer no automático".

- [x] No app do cliente, segurar o dedo num texto (o nome e a descrição do item, os botões, o menu de baixo) não marca o texto nem abre o "Copiar".
- [x] Continua podendo copiar só onde ajuda o cliente: o número do pedido e o endereço.
- [x] Os campos de escrever (observação, busca, endereço, conversa, entrar) continuam normais: escrever, apagar, colar e o cursor.
- [x] O pinçar para aumentar continua igual (ajuda quem enxerga pouco).
- [x] O Painel da loja, o app do entregador e o Painel da Zupt não mudam: neles copiar o telefone e o endereço do cliente ajuda no trabalho.
- [x] Conferido no celular (Android e iPhone, pelo navegador do computador) e os testes.
- **Não pode quebrar:** os campos de escrever, o "Copiar o link" do Rachar a conta e do compartilhar a loja, e o pinçar.

### Etapa T11 — Conferência final e o relatório

- [x] Todas as telas de novo, nas quatro áreas, como na análise (seção 3): as mesmas larguras, a acessibilidade e o banco demorando de propósito.
- [x] As conferências de sempre (a seção 2) e os testes do banco.
- [x] Os avisos de segurança do Supabase nos dois bancos: só 1 (o da senha vazada).
- [x] As linhas novas na lista do teste no celular (`docs/teste-no-celular.md`).
- [x] O relatório para o dono, em português simples, com o link para publicar e os links de cada tela.
- [x] Depois que o dono publicar, a conferência no endereço publicado (só olhando, sem pedido). Feita em 28/12/2026, depois do "publiquei" do dono: o Início, a Buscar e a página que não existe abrem sem erro; o app do cliente está sem o "Copiar" e o Painel da loja não; as frases novas (Perfil, Mercado/Farmácia/Pet) e os dois acertos da T11 estão no app publicado.

## 7. O que não pode quebrar (conferido em toda etapa)

- Pedir, pagar (Pix, cartão e dinheiro na entrega), acompanhar, a conversa, cancelar e avaliar.
- A retirada na loja, o "Como chegar" e o "Cheguei".
- O Painel da loja: aceitar, preparar, chamar entregador, o código, a impressora, o "Aceitar pedidos automático" e o bloqueio de cliente.
- O app do entregador e o Painel da Zupt.
- O dinheiro: o financeiro da loja, a parte da Zupt e a cobrança das lojas (com o teste grátis).
- Os produtos por peso e as opções dos itens.
- As palavras de cada categoria (plano das telas do cliente).
- O app instalado no celular e os avisos.
- O "Entrar com Google", o "Esqueci a senha" e o código do celular.

## 8. Registro

- 27/12/2026 — Plano criado a pedido do dono ("Quero uma análise de polimento de tela e correção de funções."), depois da análise da seção 3. Nada feito ainda: começa quando o dono mandar.
- 27/12/2026 — Os números da análise, no banco de teste:
  - os roteiros de sempre: 17 roteiros e 253 conferências certas. Uma conferência falhou só pelo tempo do próprio teste: ele esperava 1 segundo pela foto do "Tive um problema" no Painel da Zupt, e a foto aparece em cerca de 1 segundo e meio (conferido três vezes);
  - os testes do banco: 223 certos em 9 arquivos; o da lei de dados parou no começo (achado 3);
  - os dados de teste foram recarregados no fim. O banco de verdade só foi lido.
- 27/12/2026 — Etapa F1 feita (branch `funcao-1`, fonte da verdade 7.144): um link escrito à mão com número ou true/false (como `/buscar?q=123`) não abre mais a tela de erro: a regra `linkText` (`src/lib/link-texto.ts`) faz do número o mesmo texto e deixa de fora o que não é texto; as 13 telas que leem o link usam a regra. A volta depois de entrar continua aceitando só uma tela do app. Conferido: 21 links no navegador sem erro, 991 testes e os 17 roteiros de sempre (254 conferências) certos.
- 27/12/2026 — Etapa F2 feita (branch `funcao-2`, fonte da verdade 7.145): as 8 funções novas do banco (bloqueio pela loja e pela Zupt e "Cheguei na loja") no jeito seguro da Etapa 59: a função no esquema private, com o mesmo conteúdo, e a porta no público, com o mesmo nome e campos, rodando como quem chamou (`20261227070000_portas_das_funcoes.sql`). Primeiro no banco de teste (9 testes do banco e os 17 roteiros de sempre certos), depois no de verdade, conferindo o nome "zupt" e a organização. Avisos de segurança do Supabase de 9 para 1 nos dois bancos. Os dois bancos iguais; nenhum dado mudou.
- 27/12/2026 — Etapa F3 feita (branch `funcao-3`, fonte da verdade 7.146): o teste do banco da lei de dados (`supabase/tests/lgpd.sql`) voltou a rodar: o pedido de entrega passa por "saiu" e "chegou" antes de "entregue", como no app desde a retirada na loja (Polimento 68). Só o teste mudou; o app e o banco não mudaram. Os 10 testes do banco rodaram no banco de teste: 248 conferências certas, sem nada gravado.
- 27/12/2026 — Etapa F4 feita (branch `funcao-4`, fonte da verdade 7.147): os botões de letra vermelha sobre o cinza claro ganharam o fundo branco e a borda, como o "Cancelar pedido": "Apagar" e "Tirar a opção" (opções do item) e "Tirar" (cada bairro, em Entrega). A cor das letras não mudou. Procurados os outros botões vermelhos do app: não há outro sobre o cinza. Conferido no computador e no celular: a acessibilidade sem erro, apagar a opção e tirar o bairro funcionando, e os 17 roteiros de sempre certos.
- 27/12/2026 — Etapa T1 feita (branch `tela-1`, fonte da verdade 7.148): Etapa T1 do plano de polimento (branch tela-1): no celular pequeno nada fica cortado: o preço do Adicionar inteiro (mais justo abaixo de 360 px e, com preço de R$ 100 ou mais, até 389 px, porque em 360 px também cortava), o nome do item na sacola em até duas linhas, "Seu último pedido" e "Entregador da loja" sem cortar, e o campo "Nome do amigo" em cima do botão abaixo de 390 px (em 360 px também cortava). Conferido nas quatro categorias em 320, 360, 390 e 412 px, 999 testes e os 17 roteiros de sempre certos.
- 27/12/2026 — Etapa T12 nova, pedido do dono: os textos do app do cliente sem o "Copiar" (foto da descrição do item marcada: "Isso que eu não queria"; depois "Sim, pode colocar no plano e fazer no automático"). Fica antes da T11, a conferência final (fonte da verdade 7.149).
- 27/12/2026 — Etapa T2 feita (branch `tela-2`, fonte da verdade 7.151): Etapa T2 do plano de polimento (branch tela-2): o Início e a Buscar abrem com o desenho da tela enquanto o banco responde, e não com "Carregando…" sozinho. O Início: o topo verde com o logo, o lugar do endereço e da busca, os quatro quadrados das categorias e o lugar das lojas. A Buscar: a busca, os filtros, as categorias e o lugar da lista. O menu de baixo já no lugar, e quem não enxerga ouve "Carregando". Conferido com o banco demorando de propósito em 320 e 390 px (acessibilidade sem erro, nada de lado), 1005 testes e os 17 roteiros de sempre certos.
- 27/12/2026 — Etapa T3 feita (branch `tela-3`, fonte da verdade 7.152): Etapa T3 do plano de polimento (branch tela-3): as outras telas do cliente (Como vai pagar?, Onde entregar?, os endereços, Perfil, Editar perfil, Avisos, Lojas favoritas, Ajuda, Termos, Privacidade, Rachar a conta, Avaliar, Tive um problema, o resumo e a conversa do pedido) abrem com o título, o voltar ou o menu de baixo e blocos cinza; as de Entrar e Criar conta das quatro áreas com o topo verde, o logo e o título. Conferido com o banco demorando nas 23 telas em 390 px, o Sem internet igual, 1010 testes e os 17 roteiros de sempre certos.
- 27/12/2026 — Etapa T4 feita (branch `tela-4`, fonte da verdade 7.153): Etapa T4 do plano de polimento (branch tela-4): o Painel da loja abre com o desenho do menu verde do lado no computador e, no celular, com o título e o menu de baixo (Pedidos, Itens, Financeiro, Configurações) ou o voltar; o Painel da Zupt igual, com o botão Menu no celular; o app do entregador com o título e o menu de baixo (Entregas, Ganhos, Lojas, Conta). O desenho não toca som, não aceita pedido e não liga o Disponível. Conferido com o banco demorando em 10 telas em 390 e 1366 px, 1015 testes e os 17 roteiros de sempre certos.
- 27/12/2026 — Etapa T5 feita (branch `tela-5`, fonte da verdade 7.154): Etapa T5 do plano de polimento (branch tela-5): o Ver todas e o Limpar do Início, o Limpar da Buscar e os links de baixo de Entrar, Criar conta e Esqueci a senha ganharam 44 px de toque para o dedo, sem mudar o desenho nem empurrar nada. A procura no app do cliente achou só esses toques pequenos. O Termos de uso e a Política de privacidade, no meio da frase, ficam como estão, para não cobrir a caixinha. Conferido em 320 e 390 px, 1019 testes e os 17 roteiros de sempre certos.
- 27/12/2026 — Etapa T6 feita (branch `tela-6`, fonte da verdade 7.155): Etapa T6 do plano de polimento (branch tela-6): no celular e no tablet, cada aba vazia do Painel da loja (Novos, Em preparo, Na rua e Concluídos) mostra no meio, como no app do entregador, o círculo verde-claro com o ícone, a frase de hoje e uma segunda frase (por exemplo, Os pedidos novos aparecem aqui na hora.). No computador, as quatro colunas iguais a antes. Conferido em 390, 820 e 1366 px em 3 lojas, 1023 testes e os 17 roteiros de sempre certos, com o pedido novo chegando na hora.
- 28/12/2026 — Etapa T7 feita (branch `tela-7`, fonte da verdade 7.156): Etapa T7 do plano de polimento (branch tela-7; decisão D3, o recomendado): de 768 px em diante, o Painel da loja tem o menu verde do lado, como no computador, e no meio as telas do celular; o menu de baixo some. Os botões de baixo (por exemplo, Salvar) ficam no meio da parte ao lado do menu. As quatro colunas dos pedidos continuam começando em 1024 px. Conferido em 20 telas em 390, 768, 820, 1024 e 1366 px; no celular e no computador, as 40 fotos iguais às de antes, ponto por ponto. 1027 testes e os 17 roteiros de sempre certos.
- 28/12/2026 — Etapa T8 feita (branch `tela-8`, fonte da verdade 7.157): Etapa T8 do plano de polimento (branch tela-8): a página que não existe ficou no jeito das outras telas de aviso, sem o 404: Página não encontrada, Esta página não existe ou mudou de lugar. e o botão grande Voltar para o início. A tela de erro geral ganhou os dois botões grandes, Tentar de novo e Voltar para o início. A volta continua indo para o começo certo de cada área (cliente, loja, entregador e Zupt). Conferido em 320, 390 e 1366 px nas quatro áreas, 1029 testes e os 17 roteiros de sempre certos.
- 28/12/2026 — Etapa T9 feita (branch `tela-9`, fonte da verdade 7.158): Etapa T9 do plano de polimento (branch tela-9): os textos que esperavam o dono, com as palavras de cada categoria. Buscar, Ver todas sem nenhuma loja e sem filtro: Ainda não há lojas perto de você. (com filtro, continua Nenhuma loja combina com esses filtros.). Perfil da loja: no Mercado, na Farmácia e no Pet a dica das fotos diz a fachada, os produtos, a equipe, o ambiente. WhatsApp automático (ainda desligado): o pedido entregue termina como no app (Bom apetite!, Obrigado por pedir pelo Zupt! ou Seu pet agradece!) e o robô diz Ver os produtos fora da comida. A comida ficou igual, letra por letra. Achados C2 e C5 fechados. 1034 testes e os 17 roteiros certos.
- 28/12/2026 — Etapa T10 feita (branch `tela-10`, fonte da verdade 7.159): Etapa T10 do plano de polimento (branch tela-10; decisão D2, opção b): no Perfil do cliente, enquanto o WhatsApp está desligado no app, a linha Avisos pelo WhatsApp diz também Os avisos pelo WhatsApp começam em breve. O interruptor continua e guarda a escolha (conferido ligando, recarregando e desligando). Quando o WhatsApp for ligado, a frase some sozinha. Conferido em 320, 390 e 1366 px, sem rolagem de lado e sem aviso de acessibilidade. 1036 testes e os 17 roteiros certos.
- 28/12/2026 — Etapa T12 feita (branch `tela-12`, fonte da verdade 7.160): Etapa T12 do plano de polimento (branch tela-12; pedido do dono, Isso que eu não queria): no app do cliente, segurar o dedo ou tocar duas vezes num texto não marca nem abre o Copiar. Continuam podendo ser copiados o número do pedido e o endereço (da loja, no pedido, na sacola e em Sobre a loja). Os campos de escrever (busca, observação do item e os outros) continuam normais, o pinçar para aumentar continua, e o Compartilhar convite e o link da loja continuam copiando. O Painel da loja, o app do entregador e o Painel da Zupt não mudaram. Conferido em 320 e 390 px nas telas do cliente e nas outras três áreas. 1041 testes e os 17 roteiros certos.
- 28/12/2026 — Etapa T11 feita (branch `tela-11`, fonte da verdade 7.161): Etapa T11 do plano de polimento (branch tela-11): a conferência final. As 335 aberturas de tela nas quatro áreas, nas mesmas larguras da análise, sem nada novo de errado (13 telas ficaram melhores; o Adicionar não apareceu só porque a loja de exemplo estava fechada de madrugada). As 43 telas com o banco demorando abrem com o desenho delas. Os 248 testes do banco certos, os 17 roteiros certos e só 1 aviso de segurança em cada banco (o da senha vazada). 10 linhas novas na lista do teste no celular. Dois achados pequenos foram para a seção 12. Falta a conferência no endereço publicado, depois que o dono publicar.
- 28/12/2026 — Acertos da Etapa T11 (branch `acertos-t11`), pedidos pelo dono: (1) no Painel da loja, o aviso Cliente esperando há… passou a usar a letra rosa escura dos outros avisos rosa do app, fácil de ler (antes, vermelho sobre rosa, contraste 3,99); nenhuma cor nova, as cores do app não mudaram; (2) no Perfil do cliente, o número do celular de Avisos pelo WhatsApp fica sempre inteiro na mesma linha. Conferido em 390, 820 e 1366 px (o aviso) e em 320, 360, 390 e 412 px (o Perfil), com a conferência de acessibilidade. 1044 testes e os 17 roteiros certos. (fonte da verdade 7.162)
- 28/12/2026 — Conferência no endereço publicado, depois do "publiquei" do dono: tudo certo, sem erro, só olhando e sem pedido. O plano de polimento terminou.
