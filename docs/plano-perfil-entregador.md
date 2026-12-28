# Zupt — Plano do perfil do entregador (pacote 1)

> **Criado em 28/12/2026, a pedido do dono:** "Sim, pode escrever o plano do pacote 1". Veio da análise do app do entregador ([`analise-entregador-2.md`](analise-entregador-2.md)), pedida no mesmo dia: "se tivesse jeito também de colocar foto do entregador, né? Alguns dados do entregador".
>
> **Quando começa:** só quando o dono mandar, por exemplo: "pode começar o plano do perfil do entregador". O Claude não começa sozinho. Depois disso, segue no modo automático (seção 2).
>
> **Regra deste arquivo:** como os outros planos, ele só ganha marcações `[x]` e anotações com data. Nunca é apagado nem reescrito do zero. A [`fonte-da-verdade.md`](fonte-da-verdade.md) continua sendo o manual de como o app funciona.

## 1. O que este plano cobre

- **O que fica pronto:**
  - na Conta do entregador (Etapa 80):
    - a foto;
    - o veículo (Moto, Bicicleta, Carro ou A pé, com o modelo e a cor) e a placa;
    - a chave Pix;
    - a Conta com cara de perfil e a nota sem os botões zerados;
  - no Painel da loja: a foto e o veículo dos entregadores, e a chave Pix com o botão Copiar na hora de pagar (Etapa 81);
  - no acompanhamento do pedido: a foto e o veículo com a placa, só durante a entrega (Etapa 82);
  - os Termos e a Política com os dados novos (Etapa 82);
  - a conferência final, o banco de verdade e a lista do teste no celular (Etapa 83).
- **Fora deste plano:**
  - os pacotes 2 a 5 da análise e as ideias para depois. Os pacotes são o polimento na rua, os avisos, o dinheiro, o Pix da loja e o "Tive um problema";
  - documentos (CNH, CPF ou a foto do documento): **não são guardados** (decisão D3);
  - o Criar conta de entregador e o Entrar com Google continuam iguais: a foto e o veículo são postos depois, na Conta;
  - o Painel da Zupt, as cores, a fonte e o logo, o preço e o jeito de pedir, pagar e entregar.
- **No banco:** só acréscimos. Nada é apagado nem renomeado, e o cadastro de hoje do entregador não muda.
  - Duas partes novas: uma com a foto, o veículo, o modelo e a cor, e a placa; outra só com a chave Pix.
  - Um lugar fechado para as fotos dos entregadores, como o das fotos de problema do pedido. Cada foto abre por 1 hora, só para quem pode ver.
  - Uma função que dá ao cliente a foto e o veículo, só durante a entrega ("Saiu para entrega" e "Chegou").
  - Primeiro no banco de teste. No de verdade, só na Etapa 83, com a permissão do dono naquela hora.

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
     - o app aberto no navegador, no banco de teste: as telas da etapa no celular de 390 px e no pequeno, de 320 px. Nas telas do Painel da loja, também no tablet em pé (820 px) e no computador;
     - a conferência de acessibilidade das telas da etapa;
     - **as conferências de sempre, para nada quebrar em outro lugar** (regra 9 do dono). São elas:
       - um pedido do começo ao fim (cliente, loja, entregador e código);
       - a retirada na loja e o "Cheguei";
       - a impressora com as vias e o "Aceitar pedidos automático";
       - o bloqueio de cliente, a busca e a sacola;
     - numa mudança no banco: **primeiro o banco de teste**, com os testes do banco (`supabase/tests`);
  5. conferir que não teve erro e corrigir o que aparecer;
  6. marcar aqui, no checklist e na fonte da verdade (seções 7, 12 e 13), com a data;
  7. juntar na `main`.
- **Sem pedir o teste no celular a cada etapa** (regra 10 do dono, "Quero testar somente no final do app pronto"): o que só dá para ver no celular vai para a lista do [`teste-no-celular.md`](teste-no-celular.md), para o teste final.
- **Se algo não der certo:** corrigir. Se não der para corrigir sem risco, a etapa é desfeita, sem reescrever o histórico. Ela fica em "Espera o dono", explicada em português simples, e as outras seguem.
- **O que nunca muda:**
  - o Vanzeiro não é tocado;
  - o Claude não usa o Lovable e não publica: o app publicado só muda quando o dono publica;
  - o banco de verdade só muda na Etapa 83, com a permissão do dono. Nenhum dado muda, e nada é apagado nem renomeado;
  - nenhum pedido de verdade é feito no endereço publicado;
  - nenhuma chave secreta no app, no GitHub ou no chat;
  - cores, fonte e logo (`ZuptLogo`) iguais;
  - sem força no GitHub e sem reescrever o histórico (o repositório sincroniza com o Lovable).

## 3. O ponto de partida (28/12/2026)

| Assunto                  | Como está hoje                                                                                                                                                                                                                      | O que muda neste plano                                                                                                                                                                                                                                                                                              |
| ------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| O cadastro do entregador | Nome, celular, e-mail, Disponível e Manter a tela ligada                                                                                                                                                                            | Continua igual. A foto, o veículo, a placa e a chave Pix ficam guardados à parte                                                                                                                                                                                                                                    |
| Quem vê o entregador     | O próprio entregador e a Zupt. As lojas que têm o celular dele na lista ou que receberam o pedido dele para entrar. O cliente vê só o nome, no pedido                                                                               | **A foto e o veículo:** as lojas onde ele trabalha pelo app ("No app") e as que receberam o pedido dele para entrar (em "Pedidos para entregar"). Com o convite ainda sem resposta, a loja não vê. **A chave Pix:** só as lojas onde ele trabalha pelo app. **O cliente:** a foto e o veículo, só durante a entrega |
| As fotos                 | As da loja ficam num lugar aberto. As de problema do pedido ficam num lugar fechado, que abre por 1 hora só para quem cuida do pedido                                                                                               | A foto do entregador vai para um lugar fechado novo, do mesmo jeito das fotos de problema                                                                                                                                                                                                                           |
| O que o cliente vê       | No acompanhamento do pedido: a primeira letra do nome ("R") num círculo amarelo, o nome, "Entregador da loja" e o botão Ligar                                                                                                       | Durante a entrega: a foto no lugar da letra, e o veículo com a placa no lugar de "Entregador da loja"                                                                                                                                                                                                               |
| O que a loja vê          | Em Entrega e entregadores: o nome, a nota, o celular, "No app", "Sem app" ou "Convite enviado", e "Disponível agora". No pedido: "Entregador: Rafael, (35) 99812-3401". Em Pagar entregadores: o "Falta pagar" e o Marcar como pago | A foto ao lado do nome e o veículo embaixo. Em Pagar entregadores, a chave Pix com o botão Copiar                                                                                                                                                                                                                   |
| A Conta do entregador    | Um formulário (nome, celular e e-mail), Manter a tela ligada e Sua nota. A nota mostra todos os botões, mesmo os zerados ("Rápido: 0")                                                                                              | Um perfil no topo, "Meus dados" com os dados novos e a nota só com os botões escolhidos                                                                                                                                                                                                                             |
| Excluir minha conta      | Tira a conta de entregador, as lojas, os convites e os pedidos para entrar numa loja. As entregas ficam com as lojas                                                                                                                | Apaga também a foto, o veículo e a chave Pix                                                                                                                                                                                                                                                                        |
| Termos e Política        | Dizem o que a Zupt guarda do entregador: nome, celular, e-mail, entregas, ganhos, pagamentos, avaliações e se está disponível                                                                                                       | Ganham a foto, o veículo, a placa e a chave Pix, e quem vê cada um                                                                                                                                                                                                                                                  |

## 4. As decisões do dono (com a minha recomendação)

O plano já está escrito com as três recomendações. Se o dono concordar, basta dizer junto com o começo: **"pode começar o plano do perfil do entregador com as recomendações"**.

**O dono aprovou as três recomendações em 28/12/2026**, junto com o começo: "Sim, pode começar o plano do perfil do entregador com as recomendações".

- **D1 — A foto é obrigatória?**
  - **Recomendo:** pedida, mas sem travar. Ele trabalha sem foto, e o app lembra:
    - no topo das Entregas, o círculo da foto mostra uma câmera e "Pôr foto";
    - a Conta diz "Adicione sua foto: o cliente confia mais".
  - Outra opção: sem foto, ele não pega entregas.
- **D2 — O cliente vê a placa?**
  - **Recomendo:** sim, só durante a entrega ("Saiu para entrega" e "Chegou"), para conferir quem chegou.
  - Outra opção: o cliente vê a foto e o veículo, sem a placa.
- **D3 — Documentos (CNH, CPF):**
  - **Recomendo:** não guardar.
  - Pela lei de dados, documento pede muito mais cuidado. E a regra do Zupt é que a loja conhece o entregador e responde por ele (seção 3 da análise).

## 5. As etapas

### Etapa 80 — Os dados novos e a Conta do entregador

- [x] **No banco (primeiro o de teste):**
  - as duas partes novas (o perfil e a chave Pix) e o lugar fechado das fotos;
  - cada entregador só põe, troca e tira a própria foto;
  - quem vê cada dado, como na seção 3;
  - as regras, conferidas também pelo banco:
    - a placa só com moto ou carro, no formato do Brasil (ABC1234 ou ABC1D23);
    - o modelo e a cor com até 40 letras;
    - a chave Pix com até 77 letras (a mesma regra da chave Pix da Zupt).
- [x] **A Conta vira perfil:**
  - no topo:
    - a foto, ou o círculo com a letra (sem foto, embaixo do perfil ficam os botões Usar a câmera e Escolher da galeria);
    - o nome e a nota com a estrela;
    - quantas entregas ele fez;
    - "Entregador desde dezembro de 2026";
  - sem foto: "Adicione sua foto: o cliente confia mais" (D1).
- [x] **A foto:**
  - Usar a câmera ou Escolher da galeria;
  - ele enquadra a foto quadrada, como o logo da loja, e o app diminui a foto antes de mandar;
  - Trocar a foto e Tirar a foto;
  - a dica: "Foto do rosto, de frente, sem capacete e sem óculos escuros, para o cliente reconhecer você."
- [x] **"Meus dados"**, embaixo do perfil:
  - nome, celular e e-mail, como hoje;
  - **Como você entrega**: Moto, Bicicleta, Carro ou A pé;
  - **Modelo e cor** (por exemplo, "Honda CG preta"), para moto, carro e bicicleta;
  - **Placa**, para moto e carro;
  - **Chave Pix**, com a frase "As lojas onde você trabalha usam esta chave para pagar você.";
  - o botão Salvar, como hoje;
  - tudo isso é opcional, como a foto: ele trabalha sem. Só a placa é pedida quando ele escolhe moto ou carro.
- [x] **Sua nota sem zeros:** só os botões que já foram escolhidos, com quantas vezes. Sem nenhum, só a frase de hoje: "Sua nota aparece depois de 5 avaliações."
- [x] **No topo das Entregas:**
  - o círculo da foto, ao lado do "Olá, Rafael";
  - sem foto, uma câmera pequena e "Pôr foto". Tocar abre a Conta;
  - nenhuma faixa nova no topo.
- [x] **Excluir minha conta** apaga também a foto, o veículo e a chave Pix.
- [x] **Os dados de teste:**
  - o Rafael de exemplo ganha "Moto · Honda CG preta · ABC1D23" e uma chave Pix de exemplo;
  - ele começa sem foto, para testar o "Pôr foto".
- **O que não muda:** o Criar conta, o Entrar com Google, o código do celular, as lojas, as entregas e os ganhos.

### Etapa 81 — O que a loja vê

- [x] **Entrega e entregadores** (no Painel da loja):
  - entregador "No app": a foto ao lado do nome, num círculo pequeno, e o veículo embaixo ("Moto · Honda CG preta · ABC1D23");
  - em **Pedidos para entregar**: a foto e o veículo também, para a loja reconhecer quem pediu antes de aprovar;
  - "Convite enviado" e "Sem app": como hoje, só o nome e o celular.
- [x] **Pagar entregadores:**
  - embaixo do nome, "Chave Pix: ..." com o botão **Copiar** (aparece "Chave copiada");
  - sem chave: "Rafael ainda não pôs a chave Pix no app." (sem o "O" na frente, porque pode ser uma entregadora);
  - entregador "Sem app": como hoje;
  - o resto igual: Falta pagar, Marcar como pago e Desfazer pagamento.
- [x] **O pedido no Painel da loja:** a linha "Entregador: Rafael, (35) 99812-3401" ganha a foto pequena e o veículo.
- **O que não muda:** a lista da loja, os convites, o "Conheço este entregador", o "Chamar quem?" e os pagamentos.

### Etapa 82 — O que o cliente vê, e os Termos

- [x] **Acompanhar o pedido**, em "Saiu para entrega" e em "Chegou":
  - a foto do entregador no lugar da letra;
  - embaixo do nome, o veículo e a placa ("Moto · Honda CG preta · ABC1D23"), no lugar de "Entregador da loja";
  - tocar na foto abre a foto maior, com o nome e o veículo, para reconhecer na porta;
  - sem foto: a letra, como hoje. Sem veículo: "Entregador da loja", como hoje;
  - entregador "Sem app": como hoje.
- [x] **Só durante a entrega:**
  - o banco só dá a foto e o veículo ao cliente daquele pedido, e só em "Saiu para entrega" e em "Chegou";
  - depois de entregue, ou se o pedido for cancelado, voltam a letra e o "Entregador da loja", como hoje.
- [x] **Os Termos de uso e a Política de privacidade:**
  - a foto, o veículo, a placa e a chave Pix entram nos dados do entregador;
  - quem vê cada um (seção 3);
  - a Zupt não guarda documentos;
  - excluindo a conta, a foto, o veículo e a chave Pix são apagados.
- **O que não muda:** as etapas do pedido, o código de entrega, a conversa, o Ligar, os avisos e a avaliação.

### Etapa 83 — A conferência final e o banco de verdade

- [x] **As conferências de sempre** em tudo, com os 17 roteiros e um roteiro novo do perfil:
  - o entregador põe a foto, o veículo, a placa e a chave Pix;
  - a loja vê a foto e copia a chave;
  - o cliente vê a foto e o veículo durante a entrega, e eles somem depois;
  - outro cliente, outra loja e uma loja com o convite sem resposta não veem nada;
  - excluir a conta apaga a foto, o veículo e a chave.
- [x] **O banco de verdade** ganha as mudanças das Etapas 80 a 82. O Claude pede no chat a permissão do dono para o comando exato.
  - **A ordem:** primeiro o banco de verdade, depois o dono publica.
  - **Nada quebra em nenhuma ordem:**
    - o app publicado hoje não usa as partes novas;
    - o app novo, com o banco antigo, funciona como hoje, só sem a foto, o veículo e a chave, até o banco mudar.
  - Sem a permissão, o perfil fica só no banco de teste.
- [x] **A lista do teste no celular**, atualizada para o teste final do dono:
  - pôr a foto com a câmera do celular;
  - a loja copiar a chave Pix;
  - o cliente ver a foto e a placa na porta.
- [x] **O relatório final**, em português simples, com o link para publicar e o que conferir no celular.

## 6. O que depende do dono (fora do código)

- As decisões D1, D2 e D3 (seção 4), ou "com as recomendações".
- A permissão para o banco de verdade, na Etapa 83, e publicar logo depois.
- Depois de publicar, pedir aos entregadores de verdade que ponham a foto, o veículo e a chave Pix na Conta.
- O teste no celular, no fim.

## 7. Notas técnicas (para o Claude)

- **Perfil à parte:**
  - uma tabela nova, uma linha por `user_id`, com estas colunas, todas opcionais e com `check` das regras da Etapa 80:
    - `photo` (o caminho no lugar fechado);
    - `vehicle` (`moto`, `bicicleta`, `carro` ou `a-pe`);
    - `vehicle_model` e `plate`;
  - a `courier_profiles` e o `loadCouriersDb` de hoje não mudam: os dados novos vêm numa leitura separada.
- **Quem lê o perfil:**
  - o próprio entregador faz tudo;
  - leem a Zupt, as lojas com `courier_links` em `vinculado` para o celular dele e as lojas com `courier_requests` dele;
  - a regra fica numa função `private` `security definer`, como `private.my_courier_phone`, para ficar num lugar só;
  - só ter o celular na `store_couriers` (o convite sem resposta) não dá leitura.
- **Chave Pix à parte:**
  - outra tabela, uma linha por `user_id`, com até 77 letras (`PIX_KEY_LENGTH`);
  - o próprio entregador faz tudo; leem só a Zupt e as lojas com `courier_links` em `vinculado`.
- **Fotos:**
  - um bucket privado novo (até 2 MB, JPG, PNG ou WEBP, como o `problemas`), com uma pasta por `user_id`;
  - cada um põe, troca e apaga só na própria pasta;
  - leem: o próprio entregador, quem lê o perfil e o cliente de um pedido em `saiu` ou `chegou` cujo `data.courier` tem o celular dele;
  - o app abre a foto com `createSignedUrl` por 1 hora, como `problemPhotoUrl`;
  - a foto passa pelo mesmo corte quadrado do logo (`src/lib/upload.ts`).
- **O cliente:**
  - uma função `security definer` que recebe o número do pedido e devolve a foto, o veículo, o modelo e a placa;
  - ela só responde para `customer_id = auth.uid()` e só em `saiu` ou `chegou`;
  - ela acha o entregador pelo celular de `data.courier` (o celular é único em `courier_profiles`). Entregador "Sem app" volta vazio;
  - nada é copiado para o pedido, para sumir depois da entrega.
- **App novo com banco antigo:**
  - se a leitura das partes novas der erro (o banco ainda sem elas), o app esconde a foto, o veículo e a chave, e o resto funciona como hoje (como o `src/lib/push.ts` na Etapa 73);
  - assim, publicar antes ou depois do banco de verdade não quebra nada.
- **Excluir a conta:**
  - o app apaga a foto pela Storage antes de chamar `delete_my_account('entregador')`;
  - a função passa a apagar também o perfil novo e a chave Pix. Ela não apaga o login quando ainda há conta de cliente, então não dá para contar só com o `on delete cascade`;
  - se a foto ficar para trás, ninguém mais abre, porque a leitura depende do perfil e das lojas.
- **Dados de teste:**
  - o "Recarregar dados de teste" põe o veículo e a chave Pix de exemplo do Rafael, com os valores em `src/lib/sample-data.ts`;
  - sem foto de exemplo: as fotos ficam só em `src/lib/photos.ts`, e nenhuma é foto de pessoa de verdade.
- **Testes:**
  - as regras (placa, modelo, chave e o que mostrar a quem) em `src/lib`, com testes;
  - os testes do banco em `supabase/tests`: quem lê o perfil, a chave, a foto e a função do cliente, em cada etapa do pedido;
  - o roteiro novo no navegador, com um entregador, duas lojas e dois clientes em aparelhos separados.

## 8. Registro

| Data       | O que                                                                                                                                                                                                                                                                                                                                                                                                                                                         |
| ---------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 28/12/2026 | Plano escrito a pedido do dono ("Sim, pode escrever o plano do pacote 1"). Espera o dono mandar começar.                                                                                                                                                                                                                                                                                                                                                      |
| 28/12/2026 | O dono mandou começar, com as três recomendações: "Sim, pode começar o plano do perfil do entregador com as recomendações".                                                                                                                                                                                                                                                                                                                                   |
| 28/12/2026 | Etapa 80 feita (branch `etapa-80`): o perfil e a chave Pix no banco de teste, a Conta com o perfil e Meus dados, a foto, a nota sem zeros, a foto no topo das Entregas e o Excluir minha conta. (fonte da verdade 7.179)                                                                                                                                                                                                                                      |
| 28/12/2026 | Etapa 81 feita (branch `etapa-81`): a loja vê a foto e o veículo em Entrega e entregadores ("No app" e Pedidos para entregar) e no pedido, e a chave Pix com Copiar em Pagar entregadores. Nada muda no banco. (fonte da verdade 7.180)                                                                                                                                                                                                                       |
| 28/12/2026 | Etapa 82 feita (branch `etapa-82`): no banco de teste, o cliente do pedido vê a foto e o veículo do entregador só em "Saiu para entrega" e "Chegou" (`20261228040000_entregador_para_o_cliente.sql`); no acompanhamento, a foto no lugar da letra (tocando, a foto maior) e o veículo com a placa; os Termos e a Política com os dados novos (versão 2026-12-28). (fonte da verdade 7.181)                                                                    |
| 28/12/2026 | Etapa 83, a conferência: os 17 roteiros de sempre e os 4 do perfil (o novo, `check83`, cria um entregador, põe a foto, o carro, a placa e a chave, confere a loja sem convite e o convite sem resposta, e exclui a conta, que apaga tudo) passaram sem falha; os 13 arquivos de testes do banco também (328 testes). A lista do teste no celular ganhou C48, C49, L33, L34 e E7 a E9. O banco de verdade espera a permissão do dono. (fonte da verdade 7.182) |
| 28/12/2026 | Etapa 83, o banco de verdade: com a permissão do dono ("Sim, pode mudar o banco de verdade"), o "zupt" recebeu `20261228030000_perfil_do_entregador.sql` e `20261228040000_entregador_para_o_cliente.sql`, só acréscimos; conferido (só leitura) igual ao banco de teste. Falta o dono publicar. O plano está feito. (fonte da verdade 7.183)                                                                                                                 |
