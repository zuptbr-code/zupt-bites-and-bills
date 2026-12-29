# Zupt — Plano do polimento na rua do app do entregador (pacote 2)

> **Criado em 28/12/2026, a pedido do dono:** "Sim, pode escrever o plano do pacote 2". Veio da análise do app do entregador ([`analise-entregador-2.md`](analise-entregador-2.md), seções 5 e 7), depois do plano do perfil do entregador (pacote 1, [`plano-perfil-entregador.md`](plano-perfil-entregador.md)), que ficou pronto no mesmo dia.
>
> **Quando começa:** só quando o dono mandar, por exemplo: "pode começar o plano do polimento do entregador". O Claude não começa sozinho. Depois disso, segue no modo automático (seção 2).
>
> **Regra deste arquivo:** como os outros planos, ele só ganha marcações `[x]` e anotações com data. Nunca é apagado nem reescrito do zero. A [`fonte-da-verdade.md`](fonte-da-verdade.md) continua sendo o manual de como o app funciona.

## 1. O que este plano cobre

- **O que fica pronto:** a tela que o entregador mais usa, mais fácil com uma mão, na rua, de luva ou de capacete.
  - **Etapa 84, o topo e a lista:**
    - os dois avisos amarelos do topo viram uma faixa só, mais baixa (P1);
    - o "Pronto há 15 min" fica em rosa a partir de 10 minutos (P8).
  - **Etapa 85, a tela da entrega e a conferência final:**
    - depois do "Peguei o pedido", o cliente sobe e a loja desce (P2);
    - Mapa, Ligar e WhatsApp lado a lado, do mesmo tamanho, com o desenho em cima (P3);
    - "O que levar": os itens do pedido, para conferir as sacolas antes de sair da loja (P4);
    - a entrega feita com uma comemoração curta e o total do dia (P5);
    - as conferências de sempre e a lista do teste no celular.
- **Fora deste plano:**
  - os pacotes 3 a 5 da análise: os avisos com o app fechado, o dinheiro, o Pix da loja e o "Tive um problema";
  - as regras, o dinheiro e o pedido: só muda a aparência e o jeito de usar. O que o entregador vê e quando vê (o endereço só depois do "Peguei o pedido") continua igual;
  - o Painel da loja, o app do cliente e o Painel da Zupt;
  - as cores, a fonte e o logo.
- **No banco:** nada muda. Por isso este plano não tem etapa no banco de verdade: no fim, basta o dono publicar.

## 2. O modo automático

- **Começa só quando o dono mandar.** Depois disso, as duas etapas seguem uma atrás da outra, na ordem da seção 5, sem esperar o "pode seguir" do dono. Esta decisão vale só para as etapas deste arquivo.
- **Uma pausa de 1 minuto** entre o fim de uma etapa e o começo da próxima.
- **Só o que está neste plano.** Uma ideia que aparecer no caminho vai para a seção 12 da fonte da verdade e **não é feita**.
- **Cada etapa:**
  1. puxar a `main` e ler este arquivo;
  2. criar a branch `etapa-N`;
  3. fazer a mudança;
  4. testar:
     - `bun run test` e `bun run build` passando, e a verificação do código sem erro novo;
     - o app aberto no navegador, no banco de teste: as telas da etapa no celular de 390 px e no pequeno, de 320 px;
     - a conferência de acessibilidade das telas da etapa;
     - **as conferências de sempre, para nada quebrar em outro lugar** (regra 9 do dono). São elas:
       - um pedido do começo ao fim (cliente, loja, entregador e código);
       - o "Peguei o pedido" ao mesmo tempo, com dois entregadores;
       - a retirada na loja e o "Cheguei";
       - a impressora com as vias e o "Aceitar pedidos automático";
       - o bloqueio de cliente, a busca e a sacola;
       - o perfil do entregador (a foto, o veículo e a chave Pix);
  5. conferir que não teve erro e corrigir o que aparecer;
  6. marcar aqui, no checklist e na fonte da verdade (seções 7, 12 e 13), com a data;
  7. juntar na `main`.
- **Sem pedir o teste no celular a cada etapa** (regra 10 do dono, "Quero testar somente no final do app pronto"): o que só dá para ver no celular vai para a lista do [`teste-no-celular.md`](teste-no-celular.md), para o teste final.
- **Se algo não der certo:** corrigir. Se não der para corrigir sem risco, a etapa é desfeita, sem reescrever o histórico. Ela fica em "Espera o dono", explicada em português simples, e a outra segue.
- **O que nunca muda:**
  - o Vanzeiro não é tocado;
  - o Claude não usa o Lovable e não publica: o app publicado só muda quando o dono publica;
  - o banco de verdade não muda neste plano;
  - nenhum pedido de verdade é feito no endereço publicado;
  - nenhuma chave secreta no app, no GitHub ou no chat;
  - cores, fonte e logo (`ZuptLogo`) iguais;
  - sem força no GitHub e sem reescrever o histórico (o repositório sincroniza com o Lovable).

## 3. O ponto de partida (28/12/2026)

| Assunto                    | Como está hoje                                                                                                                                                                                             | O que muda neste plano                                                                                                                                                       |
| -------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| O topo de todas as telas   | Dois cartões amarelos empilhados: "Toque para ativar o aviso de entrega" e "Pedido pronto na loja", com os botões Ver e Silenciar, um embaixo do outro. No celular pequeno, o primeiro pedido some da tela | Uma faixa só, de uma linha. Nas telas Entregas e no próprio pedido, sem o Ver, porque ele já está ali. O Silenciar continua                                                  |
| Para pegar                 | O cartão do pedido mostra "Pronto há N min" numa etiqueta clara, sempre igual                                                                                                                              | A partir de 10 minutos, a etiqueta fica rosa, para ele ver que a loja está esperando                                                                                         |
| A ordem da tela da entrega | Etapa, botão principal, a Loja, o Cliente, Cobrar na entrega e Você ganha, sempre nessa ordem                                                                                                              | Antes de pegar, igual. Depois do "Peguei o pedido", o Cliente vem logo depois do botão principal; a Loja desce para o fim                                                    |
| Os botões da entrega       | Abrir no mapa, Ligar e WhatsApp, pequenos, um ao lado do outro só quando cabem; no celular pequeno, um por linha                                                                                           | Lado a lado, do mesmo tamanho e mais altos, com o desenho em cima e o nome embaixo: Mapa, Ligar e WhatsApp (na loja: Mapa e Ligar)                                           |
| O que levar                | A tela não diz quantos itens o pedido tem                                                                                                                                                                  | "O que levar", com os itens e as quantidades (por exemplo, "2x X-Burguer"), sem os preços (decisão D1)                                                                       |
| A entrega feita            | Um cartão verde "Entrega feita!" e "Você ganhou R$ 4,90"                                                                                                                                                   | Uma comemoração curta (menos de 1 segundo, sem som) e o total do dia: "Hoje: 5 entregas · R$ 24,50". Quem pediu menos movimento no celular vê só o cartão, sem a comemoração |

## 4. As decisões do dono (com a minha recomendação)

O plano já está escrito com a recomendação. Se o dono concordar, basta dizer junto com o começo: **"pode começar o plano do polimento do entregador com a recomendação"**.

**O dono aprovou a recomendação em 28/12/2026**, junto com o começo: "Sim, pode começar o plano do polimento com a recomendação".

- **D1 — "O que levar" mostra o quê?**
  - **Recomendo:** os itens com as quantidades, sem os preços ("2x X-Burguer, 1x Refrigerante lata"). Com os nomes, ele confere cada sacola. O pedido já tem esses itens; nada novo é guardado.
  - Outra opção: só a quantidade ("3 itens"), como estava na análise.

## 5. As etapas

### Etapa 84 — O topo e a lista "Para pegar"

- [x] **Uma faixa só no topo (P1):**
  - de uma linha, mais baixa que os cartões de hoje, no mesmo amarelo claro;
  - **só o aviso de ativar o som:** "Toque para ativar o aviso de entrega", e o toque ativa, como hoje;
  - **pedido pronto:** "Pedido pronto na Brasa do Bairro", o botão Ver e, enquanto toca, o Silenciar;
  - **os dois juntos:** fica só a faixa do pedido pronto. O toque no Ver ou no Silenciar também ativa o som, então o aviso de ativar não precisa aparecer junto;
  - nas telas **Entregas** e **no próprio pedido**, a faixa fica sem o Ver, porque o pedido já está na tela;
  - nas outras telas (Ganhos, Lojas e Conta), com o Ver, como hoje;
  - no celular pequeno (320 px), o primeiro pedido aparece na tela sem rolar.
- [x] **Pronto há muito tempo em destaque (P8):**
  - até 9 minutos, a etiqueta "Pronto há N min" continua como hoje;
  - a partir de 10 minutos, fica rosa, com a mesma frase;
  - o relógio continua andando sozinho, como hoje (a cada 30 segundos).
- [x] **Testes:** os testes automáticos da faixa (os três casos e as telas sem o Ver) e do rosa a partir de 10 minutos; a tela nos dois tamanhos, com a conferência de acessibilidade; as conferências de sempre.

### Etapa 85 — A tela da entrega e a conferência final

- [x] **O cliente sobe depois de pegar (P2):**
  - antes do "Peguei o pedido", a ordem continua igual (a Loja primeiro; do cliente, só o bairro);
  - depois, a ordem fica: a etapa, o botão principal (Cheguei ou Confirmar entrega), **o Cliente**, Cobrar na entrega, Você ganha, O que levar e, por último, **a Loja**.
- [x] **Botões grandes lado a lado (P3):**
  - Mapa, Ligar e WhatsApp numa linha, do mesmo tamanho, com o desenho em cima e o nome embaixo;
  - na Loja, Mapa e Ligar, do mesmo jeito;
  - cada botão diz para o leitor de tela o que faz, por exemplo "Abrir no mapa o endereço do cliente";
  - no celular pequeno (320 px), os três cabem na linha.
- [x] **O que levar (P4, decisão D1):**
  - uma parte "O que levar" com os itens e as quantidades, sem os preços;
  - antes de pegar, fica logo depois da Loja, para ele conferir as sacolas ainda na loja; depois de pegar, fica perto do fim, antes da Loja;
  - aparece antes e durante a entrega; depois de entregue, não (como o endereço);
  - com mais de 5 itens, mostra 5 e "Ver todos".
- [x] **A entrega feita (P5):**
  - uma comemoração curta, sem som, com as cores do app, que some sozinha em menos de 1 segundo;
  - embaixo do "Você ganhou", o total do dia: "Hoje: 5 entregas · R$ 24,50", com as mesmas contas da tela Ganhos (aba Hoje);
  - quem pediu menos movimento no celular vê só o cartão, sem a comemoração;
  - abrindo de novo uma entrega antiga, sem comemoração: ela aparece só na hora em que ele confirma a entrega.
- [x] **As conferências de sempre em tudo:** os 17 roteiros e os 4 do perfil do entregador, e um roteiro novo do polimento:
  - a faixa só no topo, com e sem o Ver;
  - o rosa a partir de 10 minutos;
  - a ordem da tela antes e depois de pegar;
  - os botões lado a lado em 320 px;
  - O que levar;
  - a comemoração e o total do dia.
- [x] **A lista do teste no celular**, atualizada para o teste final do dono:
  - ver a faixa do pedido pronto com a tela do celular apagando e acendendo;
  - tocar nos botões de Mapa, Ligar e WhatsApp com uma mão;
  - ver a comemoração ao confirmar uma entrega.
- [x] **O relatório final**, em português simples, com o link para publicar.

## 6. O que depende do dono (fora do código)

- Mandar começar (com a recomendação da D1, ou outra escolha).
- Publicar no fim: https://lovable.dev/projects/3e2a9957-8bb6-4791-bab4-4de98fc86736 → **Publish** → **Update**. Como o banco não muda, não precisa de permissão para o banco de verdade.
- O teste no celular, só no fim, como o dono pediu.

## 7. Registro deste plano

| Data       | O que mudou                                                                                                                                                                                                                                                                                                                                                                              |
| ---------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 28/12/2026 | Plano escrito a pedido do dono. Espera o dono mandar começar e a decisão D1.                                                                                                                                                                                                                                                                                                             |
| 28/12/2026 | O dono mandou começar, com a recomendação da D1: "Sim, pode começar o plano do polimento com a recomendação".                                                                                                                                                                                                                                                                            |
| 28/12/2026 | Etapa 84 feita (branch `etapa-84`): uma faixa só no topo, de uma linha (com pedido pronto, só ela; nas Entregas e no próprio pedido, sem o Ver), e o "Pronto há" em rosa a partir de 10 minutos. (fonte da verdade 7.185)                                                                                                                                                                |
| 28/12/2026 | Etapa 85 feita (branch `etapa-85`): o Cliente sobe depois de pegar, os botões grandes lado a lado, "O que levar" com as quantidades e sem preço, e a entrega feita com o pulinho e o total do dia. Todos os roteiros passaram, mais os dois novos do polimento; a lista do teste no celular ganhou E10, E11 e E12. O banco não mudou; falta só o dono publicar. (fonte da verdade 7.186) |
| 29/12/2026 | O dono publicou ("Publiquei, pode conferir"). Conferido no endereço publicado, sem entrar em nenhuma conta e sem fazer pedido: a faixa do pedido pronto, os botões grandes, "O que levar" e o total do dia estão no ar, sem erro nas telas.                                                                                                                                              |
| 29/12/2026 | Depois do plano, a pedido do dono ("Sim, pode arrumar o erro do Pronto há", branch `pronto-ha-meia-noite`): o "Pronto há" de um pedido que passa da meia-noite (feito às 23:50 e pronto às 00:10) mostrava quase um dia a mais; agora conta desde a hora certa, e a ordem de Para pegar e a faixa do topo também ficaram certas. (fonte da verdade 7.196)                                |
| 29/12/2026 | A correção do "Pronto há" publicada no Lovable ("Publiquei") e na Vercel ("Sim, pode atualizar a Vercel"). Conferido nos três endereços, sem entrar em nenhuma conta e sem fazer pedido: a conta nova está no ar, sem erro nas telas.                                                                                                                                                    |
