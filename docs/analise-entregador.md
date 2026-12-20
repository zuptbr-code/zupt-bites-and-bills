# Análise — App do entregador (proposta da versão 5)

> **O que é este arquivo:** a análise que o dono pediu em 20/12/2026 ("Faz a análise do app do entregador"). Parte das ideias guardadas em [`ideias.md`](ideias.md), da [fonte da verdade](fonte-da-verdade.md) (versão 4) e do código de hoje.
>
> **Nada daqui foi feito no app.** Só vira trabalho se o dono aprovar. Aí entra na fonte da verdade como **versão 5** (telas, botões, regras e etapas), como foi feito na versão 4.
>
> **Aprovada em 20/12/2026**, com as recomendações ("pode seguir com as recomendações"): virou a versão 5 da fonte da verdade (seção 15). Daqui para a frente, vale o que está na fonte da verdade.
>
> **Continua sem banco de dados.** Tudo fica pronto e testado num aparelho só. O banco entra só quando o dono mandar.

---

## 1. Resumo em 1 minuto

- Entra uma **quarta área**: o **App do entregador**, com conta própria (como o app do cliente, o Painel da loja e o Painel da Zupt) e **barra de menu embaixo**: **Entregas, Ganhos, Lojas e Conta**.
- O pedido ganha uma etapa: **Pronto para retirar**. A loja toca em "Pronto para retirar", escolhe quem chamar (todos os entregadores disponíveis ou um só) e o celular do entregador **toca e vibra**.
- O entregador toca em **Peguei o pedido** (quem pegar primeiro leva), **abre o endereço no Google Maps ou no Waze**, liga ou chama no WhatsApp, vê **quanto cobrar e o troco**, toca em **Cheguei** e **confirma a entrega com o código** de 4 números.
- **Várias lojas**: a loja convida pelo celular do entregador, ou o entregador pede para entrar e a loja aprova. As entregas de todas as lojas aparecem numa lista só.
- **Ganhos**: quanto ganhou (hoje, 7 dias, mês), **de qual loja**, **a receber** e **recebido** de cada loja. A loja ganha a tela **Pagar entregadores**: ao tocar em **Marcar como pago**, o valor passa sozinho de "A receber" para "Recebido" no app do entregador.
- **Avaliações**: o cliente avalia **a loja e o entregador, separados**; a loja avalia o entregador; o entregador avalia a loja (só a Zupt vê); o dono pode tirar uma avaliação ofensiva.
- **App nativo**: agora, o app do entregador fica **instalável como um app separado** ("Zupt Entregador"), com a barra embaixo. A versão da **Play Store** vem **depois do banco**, com o mesmo código (seção 9).
- São **11 telas novas** (de 55 para 66) e **6 etapas** (26 a 31).
- Há **8 decisões** para o dono, cada uma com a minha recomendação (seção 12).

---

## 2. O que o app já tem hoje (o ponto de partida)

| Assunto                  | Como está hoje                                                                                                                                                                                    | O que isso muda na análise                                                                                                                                                      |
| ------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Entregador               | Só um nome e um celular na lista da loja (tela 39, Entrega e entregadores). Não tem conta nem app.                                                                                                | O **celular** vira o elo entre a loja e a conta do entregador.                                                                                                                  |
| Etapas do pedido         | Só a loja muda as etapas (o cliente só cancela antes do aceite): Aceitar → Começar a preparar → Saiu para entrega (a loja escolhe o entregador) → Entregador chegou → Confirmar entrega (código). | Entra a etapa "Pronto para retirar", e o entregador passa a poder fazer os 3 últimos passos. A loja continua podendo fazer tudo.                                                |
| Endereço do pedido       | Fica guardado só "Rua das Flores, 120" (rua, número e complemento), sem bairro e sem cidade.                                                                                                      | Para o mapa achar o lugar certo, o pedido precisa guardar também **bairro, cidade e ponto de referência**.                                                                      |
| Endereço da loja         | Já tem rua, número, bairro e cidade (tela 37).                                                                                                                                                    | Já serve para abrir o endereço da loja no mapa.                                                                                                                                 |
| Dinheiro do entregador   | A taxa de entrega é dele. O Financeiro da loja mostra, em "Por entregador", as entregas e as taxas de cada um no período.                                                                         | Falta o controle do que a loja **já pagou** e do que **falta pagar**.                                                                                                           |
| Entrega grátis           | A Cantina da Nona tem entrega grátis: hoje, a Júlia aparece com R$ 0,00 de taxas.                                                                                                                 | Precisa de uma decisão (seção 12, decisão 5).                                                                                                                                   |
| Avaliação                | Uma só: nota de 1 a 5 e comentário. Vai para a nota da loja e aparece em Sobre a loja. Não existe nota do entregador.                                                                             | A tela Avaliar se divide em loja e entregador.                                                                                                                                  |
| Aviso com som            | O Painel da loja toca a cada 10 segundos enquanto há pedido novo, com o painel aberto (Etapa 22).                                                                                                 | O mesmo jeito serve para o aviso de pedido pronto no app do entregador.                                                                                                         |
| Plano (fonte da verdade) | A seção 11 deixa de fora "App separado do entregador", "Mapa ou GPS do entregador" e "notificações push". A regra de ouro 1 diz "nada de [...] mapa ou GPS".                                      | A versão 5 tira "App separado do entregador" da seção 11 e explica que "Abrir no mapa" não é mapa nem GPS do Zupt (seção 10). Mapa dentro do app, GPS e push continuam de fora. |

---

## 3. As quatro áreas

| Área                     | Quem usa                                          | Por onde entra                                                       | Conta de teste                          | Tela                                                                           |
| ------------------------ | ------------------------------------------------- | -------------------------------------------------------------------- | --------------------------------------- | ------------------------------------------------------------------------------ |
| App do cliente           | Quem compra                                       | `/`                                                                  | marina@exemplo.com (o app já abre nela) | Celular (até 480 px), como hoje                                                |
| Painel da loja           | O dono da loja                                    | `/painel`                                                            | loja@exemplo.com                        | Celular e computador, como hoje                                                |
| Painel da Zupt           | O dono da Zupt                                    | `/admin`                                                             | dono@exemplo.com                        | Computador em tela cheia, como hoje                                            |
| **App do entregador** 🆕 | Quem entrega (motoboy, mototáxi, de bicicleta...) | `/entregador` (no app do cliente: Perfil → **Quero fazer entregas**) | **entregador@exemplo.com** (Rafael)     | Celular (até 480 px), com **barra embaixo**; instalável como "Zupt Entregador" |

- Cada área continua com **a sua conta, o seu Entrar e o seu Sair**. No mesmo aparelho dá para estar nas quatro ao mesmo tempo (para testar).
- Atalhos novos, iguais aos que já existem para a loja: **Quero fazer entregas** no Perfil do app (abre o Entrar do entregador) e **Ir para o app de compras** na Conta do entregador.
- O app do entregador é de celular, como o app do cliente: no computador, aparece a coluna de celular no meio da tela.

---

## 4. Como vai funcionar (passo a passo)

**F22 — Entregador novo, pelo convite da loja.** Loja: Configurações da loja → Entrega e entregadores → Adicionar entregador (nome e celular) → aparece "Convite enviado" (ou "Sem app", se ele ainda não tem conta). Entregador: Perfil do app → Quero fazer entregas (ou o link que a loja mandou pelo WhatsApp) → Criar conta de entregador com o mesmo celular → Lojas → Convites → **Aceitar** → a loja passa a ver "No app".

**F23 — Entregador pede para entrar numa loja.** Entregador: Lojas → Pedir para entrar numa loja → procura "Cantina" → **Pedir para entregar** → "Aguardando a loja". Loja: Entrega e entregadores → Pedidos para entregar → **Aprovar** → a loja aparece em Minhas lojas do entregador.

**F24 — Pedido pronto e quem pega.** Loja: pedido em Preparando → **Pronto para retirar** → "Chamar quem?" (Todos os disponíveis, ou um entregador) → Confirmar. Entregador (Disponível, com o app aberto): o celular toca e vibra, com a faixa "Pedido pronto na Brasa do Bairro" → Para pegar → **Peguei o pedido** → o pedido vira Saiu para entrega com o nome dele, para a loja ("Rafael pegou o pedido às 19:20") e para o cliente ("Rafael saiu da loja com o seu pedido"), e some da lista dos outros. Entregador sem app: a loja toca em Saiu para entrega e escolhe o nome, como hoje.

**F25 — Entrega na rua.** Comigo → a entrega → **Abrir no mapa** → Google Maps ou Waze (abre com a rota) → no endereço: **Cheguei** (o cliente recebe "Rafael chegou") → cobra o valor mostrado e leva o troco → **Confirmar entrega** → digita o código que o cliente fala → Entregue para os três lados → o valor entra em Ganhos como "A receber" daquela loja.

**F26 — A loja paga o entregador.** Loja: Financeiro da loja → **Pagar entregadores** → Rafael: falta pagar R$ 34,30 (7 entregas) → **Marcar como pago** → Pix ou Dinheiro → Confirmar. Entregador: Ganhos → o valor sai de "A receber" e entra em "Recebido"; Ganhos da loja mostra o pagamento com o dia e a forma. Errou? **Desfazer pagamento**.

**F27 — Avaliações.** Cliente: pedido entregue → Avaliar → a loja (estrelas, botões e comentário) e o entregador (estrelas e botões) → Enviar. Loja: pedido entregue → **Avaliar o entregador**. Entregador: entrega feita → **Avaliar a loja** (opcional; só a Zupt vê). Dono: Avaliações → **Tirar avaliação** (ofensiva) ou **Devolver**.

**F28 — As quatro áreas no mesmo aparelho (para testar).** Veja a seção 8.

---

## 5. Telas

### 5.1 Telas novas (11; o app passa de 55 para 66 telas)

| #   | Tela                      | Endereço                      | Área              | Etapa  |
| --- | ------------------------- | ----------------------------- | ----------------- | ------ |
| 56  | Entrar (entregador)       | `/entregador/entrar`          | App do entregador | 26     |
| 57  | Criar conta de entregador | `/entregador/criar-conta`     | App do entregador | 26     |
| 58  | Entregas                  | `/entregador`                 | App do entregador | 26, 27 |
| 59  | Entrega                   | `/entregador/entrega/:numero` | App do entregador | 27, 28 |
| 60  | Ganhos                    | `/entregador/ganhos`          | App do entregador | 29     |
| 61  | Ganhos da loja            | `/entregador/ganhos/:loja`    | App do entregador | 29     |
| 62  | Lojas (entregador)        | `/entregador/lojas`           | App do entregador | 26     |
| 63  | Procurar loja             | `/entregador/lojas/procurar`  | App do entregador | 26     |
| 64  | Conta (entregador)        | `/entregador/conta`           | App do entregador | 26, 30 |
| 65  | Pagar entregadores        | `/painel/:loja/entregadores`  | Painel da loja    | 29     |
| 66  | Avaliações (dono)         | `/admin/avaliacoes`           | Painel da Zupt    | 30     |

**Barra embaixo do app do entregador:** Entregas (com o número de pedidos para pegar), Ganhos, Lojas (com o número de convites) e Conta.

### 5.2 O que tem em cada tela nova

**56 — Entrar (entregador).** E-mail e senha, como o Entrar da loja; "Criar conta de entregador"; "Ir para o app de compras".

**57 — Criar conta de entregador.** Nome, celular (obrigatório: é por ele que as lojas acham o entregador), e-mail, senha e o aceite dos Termos e da Política. Celular repetido: "Este celular já tem conta de entregador. Toque em Entrar."

**58 — Entregas** (a primeira tela).

- No topo: "Olá, Rafael" e o interruptor **Disponível / Indisponível**.
- Faixa **"Toque para ativar o aviso"** (o celular só deixa tocar depois do primeiro toque, como no Painel da loja).
- Abas **Para pegar** (com o número) e **Comigo**.
- Cada cartão de "Para pegar": loja e bairro da loja, número do pedido, **bairro do cliente**, **"Você ganha R$ 4,90"**, a forma de pagamento e o valor a cobrar ("Dinheiro: cobrar R$ 41,70 e levar R$ 8,30 de troco") e "Pronto há 3 min". Botões **Peguei o pedido** e **Abrir a loja no mapa**.
- "Comigo": as entregas que estão com ele (Saiu para entrega e Chegou); tocar abre a Entrega.
- Vazio: "Nenhuma entrega para pegar agora. Quando uma loja chamar, o celular toca." Indisponível: "Você está indisponível. Ligue o Disponível para receber chamados."
- Chamado novo: toca a cada 10 segundos e vibra, com a faixa "Pedido pronto na Brasa do Bairro" e o botão "Ver", até alguém pegar. **Silenciar** para o som até o próximo chamado.

**59 — Entrega** (uma entrega).

- **Loja**: nome, endereço, **Abrir no mapa** e **Ligar para a loja**.
- **Cliente** (só depois de "Peguei o pedido"): nome, endereço completo (com bairro, cidade e ponto de referência), **Abrir no mapa**, **Ligar** e **WhatsApp**.
- **Cobrar na entrega**: valor, forma de pagamento, troco a levar e, na conta rachada, "Já pago no Pix" (as mesmas contas da comanda).
- Botão principal, conforme a etapa: **Peguei o pedido** → **Cheguei** → **Confirmar entrega** (campo dos 4 números; errado: "O código não confere.").
- Depois de entregue: "Entrega feita! Você ganhou R$ 4,90", **Avaliar a loja** (opcional) e **Voltar para Entregas**.
- Se outro entregador pegou antes: "Outro entregador já pegou este pedido."

**60 — Ganhos.**

- Períodos: **Hoje** (o "Meu dia"), **7 dias**, **Este mês** e **Mês passado**.
- Números: **Ganhou**, **Entregas**, **A receber** e **Recebido**.
- **Por loja**: cada loja com entregas, ganhou, a receber e recebido; tocar abre Ganhos da loja.
- Lembrete: "Dinheiro recebido de clientes hoje: R$ 85,40. Esse dinheiro é da loja." (decisão 4).

**61 — Ganhos da loja.** O que falta receber daquela loja (cada entrega: dia, pedido e valor) e os **pagamentos** já recebidos (dia, forma, valor e quantas entregas).

**62 — Lojas.** **Convites** (Aceitar / Recusar); **Minhas lojas** (nome, bairro, Ligar para a loja e **Sair da loja**); **Pedidos enviados** ("Aguardando a loja", com Cancelar pedido); botão **Pedir para entrar numa loja**.

**63 — Procurar loja.** Busca pelo nome, a lista das lojas do Zupt (as mesmas que o cliente vê) e **Pedir para entregar**.

**64 — Conta.**

- Nome, celular ("As lojas acham você por este celular"), e-mail e **Salvar**.
- **Sua nota**: a média e quantas vezes cada botão foi escolhido, sem dizer quem deu (Etapa 30).
- **Baixar o app** (instala o "Zupt Entregador"), **Termos de uso**, **Política de privacidade**, **Ir para o app de compras**, **Sair** e **Excluir minha conta**.

**65 — Pagar entregadores** (Painel da loja; abre pelo Financeiro da loja e por Entrega e entregadores).

- Cada entregador: **Falta pagar** (valor, quantas entregas e desde quando) e **Marcar como pago** (janela com o valor, a forma Pix ou Dinheiro e Confirmar).
- **Pagamentos feitos**: dia, forma e valor, com **Desfazer pagamento**.
- Entregador "Sem app" também aparece: a loja controla do mesmo jeito, só que ele não vê no celular.

**66 — Avaliações** (Painel da Zupt; entra no menu do dono).

- Tabela: dia, pedido, quem avaliou (cliente, loja ou entregador), quem foi avaliado, nota, botões, comentário e situação.
- Filtros: Lojas, Entregadores, Notas baixas (1 e 2) e Tiradas.
- **Tirar avaliação** (com motivo) e **Devolver**.

### 5.3 Telas que mudam

**App do cliente**

- **9 — Acompanhar pedido**: em Pronto para retirar, a mensagem "O pedido está pronto. O entregador vai buscar." As 4 bolinhas das etapas continuam iguais. Não cria aviso novo no sininho.
- **10 — Resumo**: mostra as duas notas dadas (loja e entregador).
- **11 — Avaliar**: loja e entregador na mesma tela (seção 6.8).
- **14 — Perfil**: linha **Quero fazer entregas**.
- **33 — Sobre a loja**: a nota só aparece com 5 avaliações (loja nova: "Nova no Zupt, ainda sem avaliações"). Os comentários continuam como hoje, só os da loja.
- **34 — Termos de uso** e **35 — Política de privacidade**: ganham a parte do entregador (seção 6.9).

**Painel da loja**

- **26 — Pedidos** (quadro): o pedido em Pronto para retirar fica na coluna **Em preparo**, com a etiqueta "Esperando o entregador".
- **27 — Pedido**: botão **Pronto para retirar** (com "Chamar quem?"); depois mostra quem foi chamado ("Chamado: todos os disponíveis" ou "Chamado: Rafael"), **Chamar de novo** e **Saiu para entrega** (para entregador sem app, como hoje); "Rafael pegou o pedido às 19:20"; no pedido entregue, **Avaliar o entregador**.
- **32 — Financeiro da loja**: botão **Pagar entregadores** no cartão "Por entregador".
- **39 — Entrega e entregadores**: cada entregador com "No app", "Sem app" ou "Convite enviado", "Disponível agora" e a nota; **Pedidos para entregar** (Aprovar / Recusar); campo **"Quanto o entregador ganha por entrega"** quando a entrega é grátis (decisão 5); Remover avisa se ainda falta pagar.

**Painel da Zupt**

- **43 — Pedidos**: o filtro "Em andamento" inclui Pronto para retirar, com a etiqueta da etapa nova.
- **44 — Pedido**: quem foi chamado, quem pegou, as notas da loja e do entregador e a nota que o entregador deu à loja.
- **Menu**: entra **Avaliações** (tela 66).

---

## 6. Regras (como o app decide)

### 6.1 A etapa nova e quem muda o pedido

| De                      | Para                                   | Quem                                                                             |
| ----------------------- | -------------------------------------- | -------------------------------------------------------------------------------- |
| Aguardando a loja       | Aceito ou Recusado (com motivo)        | Loja                                                                             |
| Aguardando a loja       | Cancelado                              | Cliente                                                                          |
| Aceito                  | Preparando                             | Loja                                                                             |
| **Preparando**          | **Pronto para retirar**                | **Loja** (no lugar de "Preparando → Saiu para entrega")                          |
| **Pronto para retirar** | **Saiu para entrega** (com entregador) | **Loja** (escolhe o entregador, como hoje) ou **Entregador** ("Peguei o pedido") |
| Saiu para entrega       | Chegou                                 | Loja ou **Entregador** ("Cheguei")                                               |
| Chegou                  | Entregue (com o código certo)          | Loja ou **Entregador**                                                           |

- **Chamar**: ao tocar em Pronto para retirar, a loja escolhe "Todos os disponíveis" ou um entregador da lista (só aparecem os que estão no app e Disponíveis). Sem nenhum disponível: "Nenhum entregador disponível no app agora." O pedido fica pronto do mesmo jeito, e a loja usa Saiu para entrega.
- **Quem pega primeiro leva**: "Peguei o pedido" só vale se o pedido ainda está em Pronto para retirar e se o entregador foi chamado. O pedido sai da lista dos outros.
- O cliente continua podendo cancelar só em Aguardando a loja.
- O horário de cada etapa continua sendo guardado (entra o horário do Pronto).

### 6.2 Conta do entregador

- Igual à conta de loja: aceita qualquer e-mail e senha válidos (senha com 6 letras ou mais), porque não há banco para conferir.
- Criar conta: nome, celular com 11 números (obrigatório), e-mail, senha e o aceite. Um celular só pode ter uma conta de entregador.
- `dono@exemplo.com` não entra: "Este e-mail é do Painel da Zupt."
- **Conta de exemplo**: **Rafael**, celular (35) 99812-3401 (o mesmo entregador de exemplo da Brasa do Bairro), e-mail `entregador@exemplo.com`. Começa vinculado à **Brasa do Bairro** e à **Cantina da Nona**, com um **convite do Mercado Sol** esperando. Júlia e Carlos continuam "Sem app" (para testar os dois casos).
- **Sair**: sai só do app do entregador. **Recomeçar com os dados de exemplo** volta as quatro áreas ao começo (o app do entregador fora da conta).
- **Excluir minha conta** (a LGPD pede, como no app do cliente): pergunta "Excluir sua conta?", tira a conta e os vínculos com as lojas. As entregas feitas continuam nos pedidos das lojas, com o nome, porque são o registro da loja. Se ainda há valor a receber: "Você ainda tem R$ 34,30 a receber da Brasa do Bairro. Combine com a loja antes de excluir."

### 6.3 Vínculo com as lojas

- O elo é o **celular** do entregador.
- **A loja convida**: ao adicionar um entregador (nome e celular) em Entrega e entregadores. Se já existe conta com aquele celular, ele recebe o convite. Se não existe, fica "Sem app" e funciona como hoje (a loja escolhe ele em Saiu para entrega); quando ele criar a conta com esse celular, o convite aparece.
- **O entregador pede**: Procurar loja → Pedir para entregar. A loja vê em Entrega e entregadores e toca em Aprovar ou Recusar. Ao aprovar, ele entra na lista de entregadores da loja com o nome e o celular da conta.
- **Sair da loja** (entregador) ou **Remover** (loja): desfaz o vínculo. O que falta pagar continua aparecendo para os dois até a loja marcar como pago.
- Não há limite de lojas por entregador.
- "Entregador livre da cidade" (sem vínculo) fica para depois do banco (decisão 1).

### 6.4 Entregas, Disponível e o aviso

- **Para pegar**: os pedidos em Pronto para retirar das lojas vinculadas em que ele foi chamado. O que está pronto há mais tempo aparece primeiro.
- **Comigo**: os pedidos em Saiu para entrega ou Chegou com o nome dele.
- **Disponível**: só quem está Disponível é chamado e vê "Para pegar". Indisponível continua vendo "Comigo". Ao entrar, começa Disponível; o app lembra a escolha.
- **Pedidos ao mesmo tempo**: sem limite (decisão 2).
- **Aviso**: com o app do entregador aberto e alguma entrega em "Para pegar", toca a cada 10 segundos e vibra (no Android; o iPhone não deixa um site vibrar), com a faixa no topo e o número no título da aba, por exemplo "(1) Entregas". O som é feito pelo próprio app, como o da loja.
- **Com a tela apagada ou o app fechado, não toca.** Isso precisa do banco e da notificação (seção 14). Sugestão: interruptor **Manter a tela ligada** enquanto Disponível (funciona no Android; gasta mais bateria).

### 6.5 Abrir no mapa (Google Maps ou Waze)

- O pedido passa a guardar o endereço completo do cliente, congelado ao fazer o pedido: rua, número, complemento, **bairro, cidade e ponto de referência**. Os pedidos feitos antes guardam só o que tinham, e o mapa procura com isso. Os pedidos de exemplo ganham bairro e cidade.
- **Abrir no mapa** abre uma janela com **Google Maps** e **Waze**. Escolhendo, abre o aplicativo do celular com o endereço e a rota: o Google Maps já começa a navegação; o Waze procura o endereço e navega.
- O mesmo botão aparece no endereço da loja.
- **O Zupt não mostra mapa e não usa o GPS.** Quem usa o GPS é o Google Maps ou o Waze, no celular do entregador.
- O mapa procura o endereço perto de onde o entregador está; por isso rua, número, bairro e cidade bastam.
- O Waze às vezes mostra uma lista para o entregador escolher o endereço certo. Com o banco, dá para guardar o ponto exato e abrir direto (seção 14).

### 6.6 Cobrar na entrega e o dinheiro do cliente

- O entregador vê o que a loja já vê hoje: o valor a cobrar na entrega (na conta rachada, só o que falta), a forma (Pix, cartão ou dinheiro) e o troco a levar. São as mesmas contas da comanda.
- Quem recebe o quê não muda: Pix e cartão vão para a loja; o dinheiro fica com o entregador até ele entregar à loja.
- **Lembrete do dinheiro**: em Ganhos, "Dinheiro recebido de clientes hoje: R$ 85,40 (é da loja)". O app não desconta nada sozinho (decisão 4).

### 6.7 Ganhos e pagamentos

- Cada entrega feita vale **a taxa de entrega do pedido** (a da loja de onde ele saiu), congelada no pedido. Na loja com entrega grátis, vale o valor que a loja informar (decisão 5).
- Só contam as entregas em Entregue com o nome dele. Dinheiro sempre em centavos, nas regras de `src/lib`, com testes.
- **A receber** (de uma loja) = as entregas dele naquela loja que ainda não entraram num pagamento. **Recebido** = a soma dos pagamentos que a loja marcou.
- **Marcar como pago** (loja): paga tudo o que falta pagar até agora, com a forma (Pix ou Dinheiro) e o dia de hoje. Vira um pagamento com o valor e as entregas. Um pagamento nunca é editado; **Desfazer pagamento** devolve as entregas para "A receber" (como o "Desfazer recebimento" das comissões).
- A loja paga quando quiser (todo dia ou toda semana): o app não precisa de dia marcado (decisão 3).
- Sem banco, o "passa sozinho para Recebido" acontece na hora no mesmo aparelho (com as abas abertas). Em outro celular, só com o banco.
- **Exemplo**: na Brasa do Bairro, as entregas do Rafael já foram pagas toda segunda-feira (a semana anterior, por Pix); as da semana atual estão a receber.

### 6.8 Avaliações

- O cliente avalia na mesma tela, depois da entrega:
  - **A loja**: estrelas de 1 a 5 (obrigatório, como hoje), botões rápidos e comentário (opcional; com comentário, aparece em Sobre a loja, como hoje).
  - **O entregador** (só quando o pedido teve entregador): estrelas e botões rápidos, **sem comentário escrito** (decisão 6). Opcional.
- **Botões rápidos**:

| Para quem                      | Bons                                      | Problemas                                        |
| ------------------------------ | ----------------------------------------- | ------------------------------------------------ |
| Entregador                     | Rápido, Educado, Cuidadoso com o pedido   | Atrasou, Pedido amassado, Foi grosso             |
| Loja de comida                 | Comida boa, Pedido certo, Bem embalado    | Veio frio, Veio faltando, Veio errado            |
| Loja de mercado, farmácia, pet | Pedido certo, Bem embalado, Boa qualidade | Veio faltando, Veio errado, Produto com problema |

Nas ideias estavam "Comida boa" e "Veio frio". Como o Zupt também tem mercado, farmácia e pet, os botões da loja mudam conforme o tipo da loja.

- **Nota baixa pede motivo**: com 1 ou 2 estrelas, aparecem só os botões de problema, e é preciso escolher pelo menos um.
- **Quem e quando**: só quem fez o pedido, uma vez por pedido, até 7 dias depois da entrega. Depois disso: "O prazo para avaliar acabou." (decisão 7).
- **A loja avalia o entregador**: no pedido entregue (tela 27), com estrelas e os mesmos botões do entregador.
- **O entregador avalia a loja** (opcional), depois da entrega: estrelas e botões (Pedido pronto na hora, Bem embalado / Demorou para ficar pronto, Mal embalado, Fui mal atendido). **Só a Zupt vê.**
- **Notas**:
  - Loja: a média das notas dos clientes (como hoje, junto com as avaliações de exemplo). Loja nova mostra "Nova no Zupt" até ter 5 avaliações.
  - Entregador: a média das notas dos clientes e das lojas, que aparece com 5 avaliações. Ele vê a nota e quantas vezes cada botão foi escolhido, **sem saber quem deu**. As lojas vinculadas veem a nota dele em Entrega e entregadores. O Rafael começa com uma nota de exemplo.
- **O dono** vê todas na tela Avaliações e pode **Tirar avaliação** (com motivo): ela sai da nota, de Sobre a loja e do app do entregador. **Devolver** desfaz.

### 6.9 Privacidade (LGPD) e termos

- O entregador só vê o nome, o celular e o endereço do cliente **depois de pegar o pedido**. Antes, vê só o bairro. **Depois de entregue**, esses dados somem do app dele (ficam a loja, o dia, o bairro e quanto ele ganhou).
- Ele liga e manda WhatsApp do próprio celular (o número do cliente aparece). Esconder o número fica para depois do banco.
- A conversa do app continua só entre a loja e o cliente; o entregador fala por Ligar e WhatsApp.
- **Termos de uso** e **Política de privacidade** ganham a parte do entregador: os dados que a Zupt guarda dele (nome, celular, e-mail, entregas, ganhos, avaliações e se está disponível), o que ele vê do cliente e por quanto tempo, e as regras das avaliações.
- **Ponto para o advogado**: deixar claro que a Zupt não contrata nem paga o entregador e não define a taxa (quem combina é a loja); o app só organiza chamados, entregas e valores. Isso ajuda a evitar problema trabalhista.

---

## 7. Palavras novas

| Palavra                   | Significado                                                                           |
| ------------------------- | ------------------------------------------------------------------------------------- |
| App do entregador         | A área de quem entrega, com conta própria                                             |
| Pronto para retirar       | A loja terminou o pedido; esperando o entregador buscar                               |
| Chamar                    | A loja avisa os entregadores (todos os disponíveis ou um) de que o pedido está pronto |
| Para pegar                | Os pedidos prontos esperando entregador, na lista do entregador                       |
| Peguei o pedido           | O entregador pegou o pedido na loja: o pedido sai para entrega com o nome dele        |
| Comigo                    | As entregas que estão com o entregador agora                                          |
| Disponível / Indisponível | Se o entregador está trabalhando agora (só quem está Disponível é chamado)            |
| Loja vinculada            | Loja em que o entregador trabalha pelo app (os dois aceitaram)                        |
| Convite                   | A loja chamou o entregador para trabalhar com ela pelo app                            |
| No app / Sem app          | Entregador da loja que usa / que não usa o app do entregador                          |
| Ganhos                    | O que o entregador ganhou com as entregas                                             |
| A receber                 | O que a loja ainda não pagou ao entregador (visto pelo entregador)                    |
| Recebido                  | O que a loja já pagou ao entregador                                                   |
| Falta pagar               | O "A receber" visto pela loja. Não é o "A pagar" da comissão (palavra que já existe)  |
| Pagamento ao entregador   | Quando a loja marca como pago o que devia ao entregador                               |
| Avaliação tirada          | Avaliação que o dono da Zupt tirou por ser ofensiva; não conta na nota                |

Muda o sentido de uma palavra que já existe: **Entregue** passa a ser "a loja ou o entregador confirmou a entrega com o código".

---

## 8. Como vai testar sem banco

Num computador, no Chrome, com **4 abas** abertas no mesmo navegador:

1. **Aba 1 — App do cliente** (`/`, já na conta da Marina): fazer um pedido na Brasa do Bairro.
2. **Aba 2 — Painel da loja** (`/painel`, com `loja@exemplo.com`): Aceitar → Começar a preparar → **Pronto para retirar** → Todos os disponíveis.
3. **Aba 3 — App do entregador** (`/entregador`, com `entregador@exemplo.com`): toca → **Peguei o pedido** → Abrir no mapa → **Cheguei** → **Confirmar entrega** com o código que aparece na aba 1.
4. **Aba 4 — Painel da Zupt** (`/admin`, com `dono@exemplo.com`): ver o pedido e as avaliações.

Depois: na aba 2, Financeiro da loja → Pagar entregadores → Marcar como pago; na aba 3, Ganhos mostra o valor em "Recebido".

- O que muda numa aba aparece na hora nas outras, porque é o mesmo aparelho.
- No celular, dá para fazer o mesmo com abas do Chrome.
- **Limites sem banco**: dois entregadores disputando o mesmo pedido, cada um no seu celular, só dá para ver de verdade com o banco (a regra é testada pelos testes automáticos); o toque só funciona com o app aberto.
- Em cada etapa, como nas anteriores: testes automáticos, build, o roteiro no navegador no celular (360 e 320 px) e no app instalado, os painéis no computador (1366 e 1920 px) e o "Como testar" no checklist.

---

## 9. App nativo: o caminho que eu recomendo

**O que é cada coisa, em palavras simples:**

- **App instalável** (é o que o Zupt já é): abre pelo ícone, em tela inteira, sem a barra do navegador. Não passa pela Play Store e atualiza sozinho.
- **App da Play Store**: baixado na loja do Google. Pode tocar alto com o celular no bolso, avisar com o app fechado e usar o GPS com a tela apagada.

**Por que a Play Store vem depois do banco:** sem banco, cada celular guarda só os seus dados. A loja num celular e o entregador em outro não se falam, nem num app da Play Store. Antes do banco, a Play Store não traria nada que desse para usar de verdade.

| Caminho                                                          | Como é                                                                   | A favor                                                                                                  | Contra                                                                                  |
| ---------------------------------------------------------------- | ------------------------------------------------------------------------ | -------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------- |
| **A. App instalável separado — agora**                           | O "Zupt Entregador" instalado pelo navegador, com a barra embaixo        | Sem custo; dá para usar e testar já; o mesmo código                                                      | Fora da Play Store; até o banco, só toca com o app aberto e a tela ligada               |
| **B. O mesmo app na Play Store — depois do banco (recomendado)** | O mesmo código vira um app Android, com uma ferramenta chamada Capacitor | Aviso com o app fechado, toque forte, GPS com a tela apagada (fase do mapa ao vivo), ícone na Play Store | Custo da conta do Google; teste com 12 pessoas antes de publicar (conta pessoal)        |
| **C. Refazer do zero como app nativo**                           | Escrever outro app, separado                                             | —                                                                                                        | O dobro do trabalho e do custo; perde o que já está pronto e testado. **Não recomendo** |

**Custos e regras de hoje (podem mudar):**

- **Google Play**: conta de desenvolvedor de US$ 25, paga uma vez. Numa conta **pessoal** nova, antes de publicar, o Google pede um **teste fechado com pelo menos 12 pessoas durante 14 dias seguidos**. Conta de **empresa** (com CNPJ e o número D-U-N-S, que é gratuito) não tem essa exigência.
- **iPhone** (depois): conta da Apple de US$ 99 por ano, e precisa de um computador Mac para enviar o app.
- Com o banco, o aviso com o app fechado já funciona até no app instalável (no Android, e no iPhone com o app na tela de início), porque passa a existir um servidor que manda o aviso. A Play Store melhora o toque forte e o GPS.

---

## 10. O que muda no plano de hoje (fonte da verdade)

| Onde            | O que muda                                                                                                                                  |
| --------------- | ------------------------------------------------------------------------------------------------------------------------------------------- |
| Regra de ouro 1 | Continua sem mapa dentro do Zupt e sem GPS. Entra a explicação: "Abrir no mapa" só abre o Google Maps ou o Waze do celular, com o endereço. |
| Seção 2         | Quatro áreas. O entregador continua sendo da loja (de uma ou de várias). A taxa de entrega continua com o entregador.                       |
| Seção 4         | Entram as palavras da seção 7 desta análise; muda o sentido de "Entregue".                                                                  |
| Seção 5         | 66 telas.                                                                                                                                   |
| Seção 8         | Etapa nova e quem muda o pedido; endereço completo no pedido; ganhos e pagamentos; avaliações; dados de exemplo do entregador.              |
| Seção 11        | Sai "App separado do entregador". Continuam fora: mapa dentro do app, GPS e notificações push (até o banco).                                |
| Seção 12        | Entram: entregador livre da cidade (com banco); ponto exato do endereço para o Waze (com banco); app na Play Store (depois do banco).       |
| Seção 13        | Registro da versão 5.                                                                                                                       |
| Nova seção 15   | "Versão 5 — app do entregador", no mesmo formato da seção 14 (áreas, telas, botões, regras, etapas, testes e o que muda).                   |

---

## 11. Etapas propostas (26 a 31)

Cada etapa segue o mesmo ciclo de sempre: testes e build passando, checklist marcado, merge na `main` e o "pode seguir" do dono antes da próxima.

| Etapa | Nome                        | O que entrega                                                                                                                                                                                                                                                                                                                                  |
| ----- | --------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 26    | Conta do entregador e lojas | Área nova: Entrar, Criar conta, Conta e barra embaixo; app instalável "Zupt Entregador"; Lojas e Procurar loja (convites, pedir para entrar, sair da loja); tela 39 com No app, Sem app, convite e pedidos para entregar; Quero fazer entregas no Perfil; Excluir minha conta; Termos e Privacidade (parte do entregador); o Rafael de exemplo |
| 27    | Pronto para retirar         | Etapa nova nas regras; Pedido da loja com Pronto para retirar e Chamar; quadro da loja; acompanhamento do cliente; Painel da Zupt (Pedidos e Pedido); Entregas (Para pegar e Comigo), Disponível, aviso com som e vibração, Peguei o pedido                                                                                                    |
| 28    | Entrega na rua              | Endereço completo no pedido; tela Entrega; Abrir no mapa (Google Maps ou Waze, do cliente e da loja); Ligar e WhatsApp; cobrar e troco; Cheguei; Confirmar entrega com o código; os dados do cliente só enquanto a entrega é dele                                                                                                              |
| 29    | Ganhos e pagamentos         | Ganhos (períodos e por loja); Ganhos da loja; Pagar entregadores (Marcar como pago e Desfazer); botão no Financeiro da loja; valor por entrega na loja com entrega grátis; lembrete do dinheiro do cliente; pagamentos de exemplo                                                                                                              |
| 30    | Avaliações                  | Avaliar com loja e entregador; botões rápidos; motivo na nota baixa; prazo de 7 dias; a loja avalia o entregador; o entregador avalia a loja; notas com 5 avaliações; Sua nota na Conta; Avaliações no Painel da Zupt; regras das avaliações nos Termos                                                                                        |
| 31    | Revisão final 4             | Todos os fluxos (F1 a F28); todos os botões das 66 telas; as quatro áreas; palavras e cores; celular (360 e 320 px), computador (1366 e 1920 px) e app instalado; testes e build                                                                                                                                                               |

---

## 12. Decisões do dono (com a minha recomendação)

Se concordar com todas as recomendações, basta dizer **"pode seguir com as recomendações"**.

1. **Como o entregador entra numa loja.**
   **Recomendo:** a loja convida pelo celular **e** o entregador pede para entrar (a loja aprova). Os dois lados sempre concordam.
   O "entregador livre da cidade" (qualquer loja chama qualquer entregador) fica para depois do banco, porque precisa conferir documentos e dar segurança aos clientes.
2. **Quantos pedidos o entregador leva de uma vez.**
   **Recomendo:** sem limite (é comum levar 2 ou 3 da mesma loja no mesmo caminho). A loja vê quem pegou cada pedido. Outra opção: até 2.
3. **Quando a loja paga o entregador.**
   **Recomendo:** quando a loja quiser (todo dia ou toda semana); "Marcar como pago" paga tudo o que falta até aquele momento. Outras opções: por entrega; por semana, com dia fixo.
4. **O dinheiro que o entregador recebe do cliente.**
   **Recomendo:** só um lembrete do valor recebido, sem desconto automático. Outra opção: o app já descontar a taxa do dinheiro recebido e mostrar o acerto (mais complicado e mais fácil de dar confusão).
5. **Loja com entrega grátis.**
   **Recomendo:** a loja informa quanto paga ao entregador por entrega. Sem isso, o entregador aparece ganhando R$ 0,00 (como a Júlia, na Cantina da Nona, hoje).
6. **Comentário escrito na avaliação.**
   **Recomendo:** só para a loja; para o entregador, só estrelas e botões (evita texto ofensivo e protege o entregador). Outra opção: comentário para os dois, visto só pela Zupt e pelo entregador.
7. **Prazo e quando a nota aparece.**
   **Recomendo:** avaliar até 7 dias depois da entrega; a nota aparece com 5 avaliações. Dá para escolher outro prazo ou outro número.
8. **App nativo.**
   **Recomendo:** agora, app instalável separado ("Zupt Entregador"); Play Store depois do banco, com o mesmo código. Refazer do zero: não recomendo.

**Mudanças no que já foi aprovado (precisam do seu ok junto com a análise):**

1. "Pronto para retirar" entra sempre entre Preparando e Saiu para entrega. Para a loja sem entregador no app, é um toque a mais.
2. Regra de ouro 1 e seção 11: "Abrir no mapa" (que só abre o Google Maps ou o Waze) e o app do entregador passam a ser permitidos.
3. O Perfil do app ganha "Quero fazer entregas".
4. A tela Avaliar muda: loja e entregador, com botões rápidos.
5. Loja nova: a nota só aparece com 5 avaliações (hoje aparece na primeira).
6. Os pedidos de exemplo de 11 e 17 dias atrás (1024 e 1017) não podem mais ser avaliados (prazo de 7 dias).
7. O pedido passa a guardar bairro, cidade e ponto de referência.

---

## 13. O que é pedido seu e o que é sugestão minha

**Pedido do dono (com as palavras dele):**

- um app para o entregador saber as entregas que já estão liberadas para pegar, com aviso ("às vezes tem mototáxi que fica fora do restaurante esperando");
- abrir o endereço fácil no Google Maps, e dar a opção de abrir no Waze;
- vincular lojas para pegar entrega de vários lugares (1, 2, 3, 4 ou mais comércios);
- o cliente avaliar o entregador, ter a avaliação da loja, "algo bem completo";
- um aplicativo nativo, com barra de menu embaixo;
- o controle de quanto ganhou, de qual loja e quanto tem recebido de cada loja;
- a loja marcar como pago no painel e já ficar marcado sozinho no app do entregador;
- primeiro todas as telas funcionando e testadas; o banco de dados só quando o dono mandar.

**Ideias que eu dei na conversa e você mandou guardar (`ideias.md`):** a etapa Pronto para retirar; Peguei o pedido; quem pega primeiro leva; a loja chama todos ou um; Disponível; Meu dia; Ligar e WhatsApp; cobrar e troco; entregar com o código; os botões rápidos; a loja avalia o entregador; o entregador avalia a loja; prazo, mínimo de avaliações e motivo da nota baixa; o entregador não sabe quem deu a nota; o dono tira avaliação ofensiva.

**Sugestões novas desta análise (precisam do seu sim):**

- o pedido guardar o endereço completo (para o mapa achar certo);
- os dados do cliente só enquanto a entrega é do entregador;
- Excluir minha conta do entregador (a LGPD pede, como no app do cliente);
- o app do entregador instalável separado ("Zupt Entregador");
- "Quero fazer entregas" no Perfil do app;
- "Manter a tela ligada" enquanto Disponível;
- no Pronto para retirar, sem aviso novo no sininho do cliente;
- os botões da loja conforme o tipo (comida, ou mercado, farmácia e pet);
- comentário escrito só para a loja;
- a palavra "Falta pagar" (para não confundir com o "A pagar" da comissão);
- o lembrete do dinheiro recebido do cliente;
- o valor por entrega na loja com entrega grátis;
- "Chamar de novo" no pedido da loja;
- a tela Avaliações do dono;
- a conversa do app continuar só entre a loja e o cliente.

---

## 14. O que fica para depois do banco (não entra agora)

- O chamado chegar em outro celular; "quem pega primeiro" entre celulares diferentes; o "Recebido" aparecer na hora no celular do entregador.
- Aviso com o app fechado ou a tela apagada (notificação).
- App na Play Store (e, depois, no iPhone).
- Localização do entregador ao vivo, para a loja e o cliente; lojas mais perto primeiro.
- Entregador livre da cidade, com conferência de documentos.
- O ponto exato do endereço (para o Waze abrir direto, sem lista).
- Esconder o número do cliente na ligação.
- Lista de entregadores no Painel da Zupt (já está nas ideias para depois, seção 12).

---

## 15. Anexo técnico (para quando virar plano)

- **Pedido** (`src/lib/orders.ts`): etapa `pronto` entre `preparando` e `saiu`, com `times.pronto`; quem foi chamado (todos ou o celular de um entregador) e quando; valor da entrega para o entregador, congelado; endereço com `district`, `city` e `reference`; avaliações com botões (`tags`) para a loja e para o entregador, a da loja para o entregador e a do entregador para a loja; marca de avaliação tirada pelo dono.
- **Quem muda o pedido**: novo `Actor` `"entregador"` nas mudanças permitidas; "Peguei o pedido" só a partir de `pronto` e só para quem foi chamado.
- **Regras novas**, só em `src/lib`, com testes: `courier.ts` (conta, vínculos, convites, pedidos para entregar, Disponível, Para pegar e Comigo, ganhos e pagamentos), `ratings.ts` (prazo, médias com mínimo, botões por tipo de loja, motivo na nota baixa, avaliação tirada) e `maps.ts` (links do mapa e do WhatsApp). Dinheiro sempre em centavos.
- **Onde fica guardado**: no mesmo estado do aparelho (`zupt:estado`), com a conta da área do entregador separada das outras três, como já é com as contas de loja e do dono. Duas abas continuam vendo os mesmos dados.
- **Links** (formatos oficiais):
  - Google Maps: `https://www.google.com/maps/dir/?api=1&destination=<endereço>&dir_action=navigate`
  - Waze: `https://waze.com/ul?q=<endereço>&navigate=yes`
  - WhatsApp: `https://wa.me/55<DDD><número>?text=<mensagem>`
  - Ligar: `tel:+55<DDD><número>`
- **App instalável separado**: um segundo manifesto (`/entregador.webmanifest`, com `id`, `start_url` e `scope` em `/entregador`, nome "Zupt Entregador" e os mesmos ícones do Zupt, sem desenho novo). Conferir no Android, na Etapa 26, que os dois apps instalam separados; se o Android não deixar, fica um ícone só, que abre na área certa.
- **Rotas**: `entregador.index.tsx`, `entregador.entrar.tsx`, `entregador.criar-conta.tsx`, `entregador.entrega.$numero.tsx`, `entregador.ganhos.tsx`, `entregador.ganhos_.$loja.tsx`, `entregador.lojas.tsx`, `entregador.lojas_.procurar.tsx`, `entregador.conta.tsx`, `painel.$slug_.entregadores.tsx` e `admin.avaliacoes.tsx`.
- **Recursos do navegador**: som feito pelo app (como o da loja); vibração (Android); "Manter a tela ligada" (Android). Sem GPS no Zupt.
- **Cores, fonte e logo**: só os tokens de sempre. Nenhuma cor nova.
- **Referências**: [Google Maps URLs](https://developers.google.com/maps/documentation/urls/get-started), [links diretos do Waze](https://developers.google.com/waze/deeplinks?hl=pt-br) e [regra de testes da Play Store para contas pessoais novas](https://support.google.com/googleplay/android-developer/answer/14151465).
