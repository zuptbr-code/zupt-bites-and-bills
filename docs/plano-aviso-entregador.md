# Zupt — Plano do aviso com o app fechado no app do entregador

> **Criado em 29/12/2026, a pedido do dono:** "Sim pode fazer", em resposta a "Quer que eu escreva o plano do aviso com o app fechado para o app do entregador?". Veio da análise do app do entregador ([`analise-entregador-2.md`](analise-entregador-2.md): a ideia E8, na seção 4.2, e o pacote 3, na seção 7).
>
> **Quando começa:** só quando o dono mandar, por exemplo: "pode começar o plano do aviso do entregador". O Claude não começa sozinho. Depois disso, segue no modo automático (seção 2).
>
> **Regra deste arquivo:** como os outros planos, ele só ganha marcações `[x]` e anotações com data. Nunca é apagado nem reescrito do zero. A [`fonte-da-verdade.md`](fonte-da-verdade.md) continua sendo o manual de como o app funciona.

## 1. O que este plano cobre

- **O problema:** com a tela apagada ou o app fechado, o chamado só chega se o entregador ligou o aviso no celular. Hoje:
  - o app não mostra em nenhuma tela se o aviso está ligado;
  - o celular pergunta se deixa mandar avisos no primeiro toque em qualquer lugar do app, sem explicar para que é. Quem toca em "Bloquear" por engano fica sem aviso e não fica sabendo;
  - no iPhone, o aviso só chega com o Zupz instalado na tela de início, e o app não diz isso ao entregador;
  - no banco de verdade, hoje (29/12/2026), nenhum celular de entregador está com o aviso ligado;
  - quando a loja toca em "Chamar de novo" e escolhe os mesmos entregadores, o aviso não chega de novo no celular fechado.
- **O que fica pronto:**
  - **Etapa 95, o aviso à vista:**
    - na Conta, a linha "Aviso com o app fechado": diz se está ligado neste celular, tem Ligar e Desligar e mostra o passo a passo quando o celular não deixa (bloqueado, iPhone sem o app instalado, navegador sem aviso);
    - em Entregas, quando ele está Disponível, sem nada para pegar e com o aviso desligado neste celular: uma frase que avisa e o botão "Ligar aviso" (decisão D1);
    - o celular só pergunta quando ele toca em "Ligar aviso" (decisão D2);
    - Desligar fica desligado, e Sair desliga o aviso deste celular;
    - a Política de privacidade com uma frase sobre o aviso do entregador e da loja.
  - **Etapa 96, o teste e o Chamar de novo:**
    - o botão "Testar o aviso": uns 10 segundos depois, chega um aviso de teste neste celular, para ele conferir com a tela apagada;
    - o "Chamar de novo" da loja manda o aviso de novo, mesmo para os mesmos entregadores;
    - o segundo aviso do mesmo pedido toca de novo (hoje chega calado, no lugar do primeiro).
  - **Etapa 97, a conferência final e o banco de verdade:** as conferências de sempre, a função de avisos nova no banco de verdade (com a permissão do dono na hora) e a lista do teste no celular.
- **Fora deste plano:**
  - o resto do pacote 3 da análise: o "Disponível desliga sozinho" (E9) e o "Não posso agora" (E7). Continuam na análise, para quando o dono mandar;
  - o toque com o app aberto (o som a cada 10 segundos e o Silenciar) continua igual;
  - o aviso da loja (pedido novo) e o do cliente continuam iguais;
  - um toque forte com o celular no bolso, como o de uma ligação: só um app da Play Store consegue (está nas ideias para depois da análise, seção 6);
  - o pedido, os preços, quem é chamado, as cores, a fonte e o logo.
- **No banco:** nenhuma tabela muda e nenhum dado muda. Só a função de avisos do Supabase ganha uma versão nova (o teste do aviso e o Chamar de novo).
  - Primeiro no banco de teste.
  - No de verdade, só na Etapa 97, com a permissão do dono naquela hora.

## 2. O modo automático

- **Começa só quando o dono mandar.** Depois disso, as três etapas seguem uma atrás da outra, na ordem da seção 5, sem esperar o "pode seguir" do dono. Esta decisão vale só para as etapas deste arquivo.
- **Uma pausa de 1 minuto** entre o fim de uma etapa e o começo da próxima.
- **Só o que está neste plano.** Uma ideia que aparecer no caminho vai para a seção 12 da fonte da verdade e **não é feita**.
- **Cada etapa:**
  1. puxar a `main` e ler este arquivo;
  2. criar a branch `etapa-N`;
  3. fazer a mudança;
  4. testar:
     - `bun run test` e `bun run build` passando, e a verificação do código sem erro novo;
     - o app aberto no navegador, no banco de teste: as telas da etapa no celular de 390 px e no pequeno, de 320 px. No Painel da loja, também no tablet em pé (820 px) e no computador;
     - a conferência de acessibilidade das telas da etapa;
     - **as conferências de sempre, para nada quebrar em outro lugar** (regra 9 do dono). São elas:
       - um pedido do começo ao fim (cliente, loja, entregador e código);
       - o "Peguei o pedido" ao mesmo tempo, com dois entregadores;
       - a retirada na loja e o "Cheguei";
       - a impressora com as vias e o "Aceitar pedidos automático";
       - o bloqueio de cliente, a busca e a sacola;
       - o perfil do entregador (a foto, o veículo e a chave Pix) e o polimento na rua (a faixa do topo, os botões grandes e o "Pronto há");
     - numa mudança na função de avisos: **primeiro no banco de teste**, com os testes do banco (`supabase/tests`);
  5. conferir que não teve erro e corrigir o que aparecer;
  6. marcar aqui, no checklist e na fonte da verdade (seções 7, 12 e 13), com a data;
  7. juntar na `main`.
- **Sem pedir o teste no celular a cada etapa** (regra 10 do dono, "Quero testar somente no final do app pronto"): o que só dá para ver no celular vai para a lista do [`teste-no-celular.md`](teste-no-celular.md), para o teste final.
- **Se algo não der certo:** corrigir. Se não der para corrigir sem risco, a etapa é desfeita, sem reescrever o histórico. Ela fica em "Espera o dono", explicada em português simples, e as outras seguem.
- **O que nunca muda:**
  - o Vanzeiro não é tocado;
  - o Claude não usa o Lovable e não publica: o app publicado só muda quando o dono publica;
  - o banco de verdade só muda na Etapa 97, com a permissão do dono, e só a função de avisos. Nenhuma tabela e nenhum dado mudam, e nada é apagado nem renomeado;
  - nenhum pedido de verdade é feito no endereço publicado;
  - nenhuma chave secreta no app, no GitHub ou no chat;
  - cores, fonte e logo iguais;
  - sem força no GitHub e sem reescrever o histórico (o repositório sincroniza com o Lovable).

## 3. O ponto de partida (29/12/2026)

| Assunto                          | Como está hoje                                                                                                                                    | O que muda neste plano                                                                                                                      |
| -------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------- |
| Saber se o aviso está ligado     | Não aparece em nenhuma tela do app do entregador                                                                                                  | Na Conta, a linha "Aviso com o app fechado". Em Entregas, a frase com "Ligar aviso" quando ele está esperando e o aviso está desligado (D1) |
| Quando o celular pergunta        | No primeiro toque em qualquer lugar do app, sem explicar                                                                                          | Só quando ele toca em "Ligar aviso", com a explicação na tela (D2). Quem já deixou continua com o aviso ligado sozinho, como hoje           |
| Bloqueado por engano             | O app não diz nada; o chamado só toca com o app aberto                                                                                            | A Conta diz "Bloqueado nas configurações do celular" e mostra como liberar                                                                  |
| iPhone                           | Sem o Zupz instalado na tela de início, o aviso não chega, e o app não diz                                                                        | A Conta mostra como instalar e, depois, ligar o aviso pelo ícone do Zupz                                                                    |
| Desligar                         | Não existe                                                                                                                                        | Desligar na Conta apaga o aviso só deste celular, e ele continua desligado ao abrir o app de novo                                           |
| Conferir se funciona             | Só esperando um chamado de verdade                                                                                                                | "Testar o aviso": chega um aviso de teste uns 10 segundos depois                                                                            |
| Chamar de novo                   | O aviso só sai quando muda quem foi chamado (de um entregador para todos, por exemplo). Chamando de novo os mesmos, nada chega no celular fechado | O aviso sai de novo para os chamados, mesmo os mesmos de antes                                                                              |
| O segundo aviso do mesmo pedido  | Chega no lugar do primeiro, sem tocar                                                                                                             | Toca e vibra de novo, onde o celular deixa                                                                                                  |
| Sair                             | O celular continua recebendo os chamados da conta de onde ele saiu, se ela ficou Disponível                                                       | Sair desliga o aviso deste celular                                                                                                          |
| No banco de verdade (29/12/2026) | Avisos ligados: 1 celular de loja, 1 de cliente e nenhum de entregador                                                                            | Depois de publicar, os entregadores ligam o aviso na Conta e tocam em "Testar o aviso"                                                      |

## 4. As decisões do dono (com a minha recomendação)

O plano já está escrito com as duas recomendações. Se o dono concordar, basta dizer junto com o começo: **"pode começar o plano do aviso do entregador com as recomendações"**.

- **D1 — Onde o entregador vê que o aviso está desligado?**
  - **Recomendo:** na Conta e também em Entregas, que é a tela onde ele fica esperando o chamado.
    - Em Entregas, só quando ele está Disponível, sem nada para pegar e com o aviso desligado neste celular. No lugar de "Quando uma loja chamar, o celular toca.", aparece "Com o aviso desligado, o chamado só toca com o app aberto." e o botão "Ligar aviso".
    - Com o aviso ligado, a frase de hoje continua.
  - Outra opção: só na Conta, como estava na análise.
- **D2 — Quando o celular pergunta se deixa mandar avisos?**
  - **Recomendo:** só quando ele toca em "Ligar aviso", com a explicação na tela. Hoje o celular pergunta no primeiro toque, sem explicar. Quem toca em "Bloquear" sem entender fica sem aviso, e para desfazer precisa entrar nas configurações do celular.
  - Outra opção: continuar perguntando no primeiro toque, como hoje, só com a linha nova na Conta.

## 5. As etapas

### Etapa 95 — O aviso à vista

- [x] **Na Conta, a linha "Aviso com o app fechado"**, perto de "Manter a tela ligada" (feito em 29/12/2026: logo antes dela). O que ela mostra em cada caso:
  - **ligado neste celular:** "Ligado neste celular", com o interruptor ligado e o botão "Testar o aviso" (Etapa 96);
  - **desligado:** "Desligado: o chamado só toca com o app aberto", com o interruptor. Ligando, o celular pergunta se deixa; com o sim, "Aviso ligado neste celular";
  - **bloqueado:** "Bloqueado nas configurações do celular", com "Como liberar":
    - no Android, tocar no desenho ao lado do endereço (o cadeado ou os ajustes) ou, com o app instalado, segurar o ícone do Zupz e tocar em "Informações do app"; depois, em Notificações e em Permitir;
    - no iPhone com o app instalado: Ajustes, Notificações, Zupz;
  - **iPhone sem o Zupz na tela de início:** "No iPhone, o aviso só chega com o Zupz instalado na tela de início", com o passo a passo: Compartilhar, "Adicionar à Tela de Início" e, depois, abrir o Zupz pelo ícone e ligar o aviso ali;
  - **navegador sem aviso** (por exemplo, o navegador de dentro de outro app): "Este navegador não manda aviso. No Android, abra o Zupz pelo Chrome.";
  - embaixo, sempre: "O chamado chega quando você está Disponível."
- [x] **Em Entregas (D1):** com ele Disponível, sem nada para pegar e o aviso desligado neste celular:
  - a frase "Com o aviso desligado, o chamado só toca com o app aberto." e o botão "Ligar aviso";
  - no bloqueado, no iPhone sem o app instalado e no navegador sem aviso, o botão é "Como ligar" e abre a linha da Conta;
  - com o aviso ligado, continua "Quando uma loja chamar, o celular toca.";
  - com pedidos para pegar, a tela continua como hoje.
- [x] **O celular pergunta só no "Ligar aviso" (D2):**
  - o app do entregador para de pedir no primeiro toque;
  - quem já deixou continua com o aviso ligado sozinho, como hoje: o app guarda de novo o endereço do aviso a cada vez que abre, para ele não se perder;
  - o Painel da loja continua como hoje.
- [x] **Desligar fica desligado:** quem desligou na Conta continua desligado ao fechar e abrir o app, até ligar de novo.
- [x] **Sair desliga o aviso deste celular**, antes de sair. Entrando de novo neste celular, o aviso volta sozinho se o celular já deixa (e ele não tinha desligado).
- [x] **A Política de privacidade:** a frase do aviso passa a valer para todos, por exemplo: "Se você ligar o aviso no celular, guardamos o endereço de aviso deste celular só para mandar os avisos do Zupz: as mudanças do seu pedido, o chamado para o entregador e o pedido novo para a loja. Desligando, ele é apagado; no app do entregador, também ao tocar em Sair." A versão dos textos muda, como nas outras vezes.
- [x] **Testes:** os testes automáticos de cada caso da linha e da frase de Entregas, do Desligar e do Sair; a Conta e Entregas no celular de 390 px e no de 320 px, com a conferência de acessibilidade; as conferências de sempre.

**Feita em 29/12/2026** (branch `etapa-95`, fonte da verdade 7.198). Como ficou, além do que está acima:

- no "Como liberar", aparece só o passo a passo do celular em uso (Android ou iPhone);
- no iPhone sem o app instalado, o passo a passo lembra de entrar na conta de novo no app da tela de início (ele guarda a entrada separada do Safari);
- ao voltar para o app (depois de liberar nas configurações, por exemplo), a linha lê o aviso de novo e, se o celular já deixa e ele não tinha desligado, liga sozinho;
- sem internet, a linha não diz "Desligado" por engano: fica como estava;
- o Sair espera no máximo 4 segundos pelo banco; sem internet, ele sai do mesmo jeito.

### Etapa 96 — O teste do aviso e o Chamar de novo

- [x] **"Testar o aviso"** (na Conta, com o aviso ligado neste celular):
  - tocando, aparece "Pronto. Apague a tela e espere: o aviso de teste chega em uns 10 segundos.";
  - o aviso diz "Aviso de teste" e "Tudo certo: o chamado vai chegar neste celular, mesmo com o app fechado." Tocar nele abre a Conta;
  - ele chega só neste celular, e só para o próprio entregador;
  - embaixo do botão, a dica: "Não chegou? Veja se o celular não está no Não perturbe ou na economia de bateria.";
  - se o celular não recebe mais avisos (o endereço do aviso venceu), a linha volta para "Desligado", e basta ligar de novo.
- [x] **"Chamar de novo" avisa de novo:**
  - quando a loja chama de novo os mesmos entregadores (todos ou o mesmo), o aviso "Pedido pronto" chega de novo no celular deles, com o app fechado;
  - mudando quem é chamado, continua como hoje: o aviso vai para os novos chamados, uma vez só;
  - só os entregadores Disponíveis recebem, como hoje.
- [x] **O aviso de novo toca de novo:** o segundo aviso do mesmo pedido toca e vibra como o primeiro, onde o celular deixa. O aviso da loja e o do cliente continuam como hoje.
- [x] **A função de avisos** ganha a versão nova no banco de teste:
  - o teste, só para quem pediu, conferindo quem é;
  - o Chamar de novo, só para a loja do pedido, com o pedido pronto;
  - nenhuma tabela muda.
- [x] **Testes:**
  - os testes automáticos das regras novas;
  - a função no banco de teste: sem entrar, o teste não manda nada; um entregador não testa o celular de outro; uma loja não chama de novo o pedido de outra loja; e o Chamar de novo de um pedido que não está pronto não manda nada;
  - as conferências de sempre.

**Feita em 29/12/2026** (branch `etapa-96`, fonte da verdade 7.199). Como ficou, além do que está acima:

- a dica "Não chegou? …" aparece logo depois do toque, junto com o "Pronto. …" (antes do toque, a linha mostra só o botão);
- o aviso de teste é mandado pela função uns 10 segundos depois da resposta, para dar tempo de apagar a tela;
- se a função diz que este celular não está no banco, aparece "Não deu para mandar o teste" e "Ligue o aviso de novo.", e a linha mostra "Desligado";
- o endereço vencido: a função tira do banco o endereço que o serviço de avisos não conhece mais; uns 16 segundos depois do teste, a linha lê de novo e mostra "Desligado". O próximo "Ligar" (ou o app sozinho, ao voltar, quando o celular já deixa) larga o endereço vencido e pega um novo;
- o "Chamar de novo" com os mesmos (todos ou o mesmo entregador) é pedido pelo app à função de avisos, com a entrada da loja; com outra escolha, quem avisa continua sendo o banco, uma vez só. A função confere de novo, na hora, quem está Disponível;
- o teste da função fica no repositório (`supabase/tests/avisos-entregador.ts`) e roda só no banco de teste, com celulares de mentira que saem do banco no fim.

### Etapa 97 — A conferência final e o banco de verdade

- [x] **As conferências de sempre** em tudo, com um roteiro novo do aviso:
  - os casos da linha da Conta e da frase de Entregas;
  - Ligar e Desligar, e continuar desligado ao abrir de novo;
  - o Sair;
  - o Testar o aviso e o Chamar de novo.
- [x] **O banco de verdade** ganha a função de avisos nova. O Claude pede no chat a permissão do dono para isso.
  - **A ordem:** primeiro o banco de verdade, depois o dono publica.
  - **Nada quebra em nenhuma ordem:**
    - o app publicado hoje não usa as partes novas da função;
    - o app novo, com a função antiga, funciona, só sem o teste e sem o aviso do Chamar de novo, até a função mudar.
  - Sem a permissão, as partes novas ficam só no banco de teste.
- [x] **A lista do teste no celular**, para o teste final do dono:
  - no Android: ligar o aviso na Conta, tocar em "Testar o aviso" e apagar a tela; chega o aviso de teste;
  - com o app fechado, a loja chama: chega "Pedido pronto". A loja toca em "Chamar de novo" com os mesmos: chega de novo e toca;
  - no iPhone: instalar o Zupz na tela de início, abrir pelo ícone, ligar o aviso e testar;
  - desligar na Conta, fechar e abrir o app: continua desligado. Sair: o chamado não chega mais nesse celular.
- [x] **O relatório final**, em português simples, com o link para publicar e o recado para os entregadores ligarem o aviso.

**Em 29/12/2026** (branch `etapa-97`, fonte da verdade 7.200): as conferências de sempre passaram (os testes automáticos, o build, os roteiros `check95` e `check96` de novo e, no fim da Etapa 96, com o mesmo código, a regressão de tudo o que já funcionava), e a lista do teste no celular ganhou as linhas E14 a E21. O banco de verdade foi conferido só lendo: o projeto "zupt" na organização "zupt", com a função de avisos na versão 2, as mesmas chaves guardadas e o mesmo gatilho dos avisos do banco de teste. A função nova espera a permissão do dono para ir ao banco de verdade.

**Banco de verdade em 29/12/2026**, com a permissão do dono na hora ("Sim pode por"; fonte da verdade 7.201): a função de avisos nova foi para o banco de verdade (versão 3; antes, a versão 2, a da Etapa 73), depois de conferir o nome do projeto e a organização. Conferido só lendo, sem criar nada e sem mandar aviso a ninguém:

- ela abre e responde ao navegador;
- o "Testar o aviso" e o "Chamar de novo" sem entrar na conta são recusados;
- ela tem as partes novas e as de antes (o aviso da loja, o do entregador e o do cliente);
- as chamadas do banco para ela, antes da troca, estavam todas certas.

Nenhuma tabela mudou e nenhum dado foi apagado ou mudado. O relatório final foi dado no chat, com o link para publicar. O recado para os entregadores vai para o dono depois de publicar e de a Vercel ser atualizada, para os entregadores já acharem a linha nova:

> Oi! Agora o Zupz avisa quando um pedido fica pronto, mesmo com o app fechado. Para ligar, é rapidinho:
>
> 1. Abra o app do entregador do jeito de sempre (ou pelo link https://zupz.com.br/entregador/conta) e toque em Conta.
> 2. Em "Aviso com o app fechado", ligue e toque em Permitir.
> 3. Toque em "Testar o aviso" e apague a tela. Em uns 10 segundos chega o aviso de teste.
>
> O chamado chega quando você está Disponível.
>
> No iPhone, antes do passo 1: abra o link no Safari, toque em Compartilhar e em "Adicionar à Tela de Início". Depois abra o Zupz pelo ícone novo e siga os passos.

## 6. O que depende do dono (fora do código)

- Mandar começar (com as recomendações da D1 e da D2, ou outras escolhas).
- A permissão para o banco de verdade, na Etapa 97, e publicar logo depois: https://lovable.dev/projects/3e2a9957-8bb6-4791-bab4-4de98fc86736 → **Publish** → **Update**. A Vercel é atualizada pelo Claude, só com a autorização do dono, como sempre. A permissão do banco de verdade foi dada em 29/12/2026 ("Sim pode por").
- Depois de publicar, pedir aos entregadores de verdade que abram a Conta, liguem o "Aviso com o app fechado" e toquem em "Testar o aviso". No iPhone, antes, instalar o Zupz na tela de início.
- O teste no celular, no fim.

## 7. Notas técnicas (para o Claude)

- **Os casos:** `pushStateOf("entregador")` já dá ligado, desligado, bloqueado, iphone e sem-aviso (Etapa 73). A linha da Conta e a frase de Entregas usam um gancho como o `useCustomerPush`. As frases ficam em `src/lib`, como `CUSTOMER_PUSH_TEXT`, com testes.
- **Perguntar só no Ligar (D2):**
  - `usePushAlerts("entregador", …)` deixa de ouvir o primeiro toque;
  - com a permissão já dada, continua guardando o endereço a cada vez que o app abre. Assim, um endereço trocado pelo celular volta sozinho;
  - `usePushAlerts("loja", …)` não muda.
- **Desligado por ele fica desligado:**
  - o Desligar guarda no aparelho que ele desligou neste celular, e o app não liga sozinho enquanto isso valer;
  - o Ligar tira essa marca;
  - o Sair apaga o endereço deste celular no banco antes de sair (a trava do banco precisa da entrada) e não põe a marca.
- **A função de avisos** (`supabase/functions/avisos`), como a função `pedido`:
  - CORS para o app e o `OPTIONS`; quem chama é conferido com `auth.getUser` pelo token;
  - o que o banco pede (pedido novo, chamado e cliente) continua igual, sem token.
  - **`kind: "teste"`:**
    - vem com o token de um entregador; o corpo traz o `endpoint` deste celular;
    - manda só se existe a linha de `push_subscriptions` com esse `endpoint`, a `area` "entregador" e o `user_id` de quem chamou;
    - responde na hora e manda uns 10 segundos depois, em segundo plano (`EdgeRuntime.waitUntil`), com a tag `zupt-entregador-teste`;
    - um endereço que não recebe mais (404 ou 410) sai da lista, como hoje.
  - **`kind: "chamar-de-novo"`:**
    - vem com o token do dono da loja do pedido (`stores.owner_id`);
    - só com o pedido em `pronto`, sem `pickup` e com `called` diferente de `ninguem`;
    - manda como o chamado de hoje, para os mesmos entregadores.
  - O Painel da loja só usa o `chamar-de-novo` quando o Chamar de novo escolhe os mesmos de antes. Mudando quem é chamado, o banco já avisa sozinho (`push_for_order`), e assim não chegam dois avisos.
- **Tocar de novo:** no `public/sw.js`, `renotify: true` quando a tag é de chamado (`zupt-entregador-…`), para o segundo aviso do mesmo pedido tocar. Pode ter também `vibrate`, onde o celular deixa.
- **Nenhuma migração:**
  - as tabelas, as travas, o `save_order` e o `push_for_order` não mudam;
  - a função é publicada pela API de gestão, como nas Etapas 54 e 79: primeiro no `zupt-teste` e, na Etapa 97, no `zupt`, conferindo antes o nome do projeto e a organização;
  - os segredos dos avisos já estão nos dois projetos e não mudam.
- **Um aviso por endereço do app:** cada endereço (o do Lovable, o da Vercel e o zupz.com.br) tem o seu aviso. Um celular com o aviso ligado em dois endereços recebe dois avisos. Depois da Etapa 94 do plano do domínio, todos usam o zupz.com.br.
- **Os testes:**
  - as frases e os casos em `src/lib`, com testes;
  - as regras da função (quem pode testar e chamar de novo) numa parte separada, com testes, como `cliente.ts`;
  - a função no banco de teste chamada com as contas de exemplo;
  - o roteiro novo no navegador. O navegador de teste não recebe aviso de verdade: o roteiro finge os casos do celular, como na Etapa 73.

## 8. Registro

| Data       | O que                                                                                                                                                                                                                                                                                                                                                                                                                                                                   |
| ---------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 29/12/2026 | Plano escrito a pedido do dono ("Sim pode fazer"). Espera o dono mandar começar e as decisões D1 e D2. Nada mudou no app nem no banco.                                                                                                                                                                                                                                                                                                                                  |
| 29/12/2026 | O dono mandou começar, com as duas recomendações (D1 e D2): "Pode começar", em resposta a "Posso começar o plano do aviso do entregador com as duas recomendações?".                                                                                                                                                                                                                                                                                                    |
| 29/12/2026 | Etapa 95 feita (branch `etapa-95`): a linha "Aviso com o app fechado" na Conta, a frase com "Ligar aviso" (ou "Como ligar") em Entregas, o celular pergunta só no "Ligar aviso", o Desligar fica desligado, o Sair desliga o aviso deste celular e a frase nova na Política (versão dos textos 2026-12-29). O banco não mudou. (fonte da verdade 7.198)                                                                                                                 |
| 29/12/2026 | Etapa 96 feita (branch `etapa-96`): o "Testar o aviso" na Conta (o aviso de teste chega uns 10 segundos depois, só neste celular, e o endereço vencido volta para "Desligado" e é trocado no próximo "Ligar"), o "Chamar de novo" com os mesmos entregadores manda o aviso de novo, e o aviso de novo do entregador toca e vibra de novo. A função de avisos nova está no banco de teste; nenhuma tabela mudou e o banco de verdade não mudou. (fonte da verdade 7.199) |
| 29/12/2026 | Etapa 97, primeira parte (branch `etapa-97`): as conferências de sempre passaram, a lista do teste no celular ganhou as linhas E14 a E21 e o banco de verdade foi conferido só lendo. A função de avisos nova espera a permissão do dono para ir ao banco de verdade. (fonte da verdade 7.200)                                                                                                                                                                          |
| 29/12/2026 | Etapa 97 feita (branch `etapa-97`): com a permissão do dono na hora ("Sim pode por"), a função de avisos nova foi para o banco de verdade (versão 3) e foi conferida só lendo. O relatório final foi dado; o recado para os entregadores vai depois de publicar e de a Vercel ser atualizada. (fonte da verdade 7.201)                                                                                                                                                  |
