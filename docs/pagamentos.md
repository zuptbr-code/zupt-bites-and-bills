# Pagamento pelo app (Mercado Pago)

> **O que é este arquivo:** o estudo do pagamento pelo app, pedido pelo dono em 21/12/2026: "eu não quero ficar com dinheiro de ninguém preso comigo… O cliente paga direto o comerciante… a plataforma já desconta minha porcentagem… Cada um entrava com a sua conta Mercado Pago… Aí tinha a opção de pagar com Pix, em mãos". O dono aprovou escrever o estudo e pôr no plano **para depois do banco de dados** ("Sim, pode fazer, eu quero sim"). **Nada muda no app agora** (fonte da verdade, seção 16.18).

## 1. A regra do dono

- **A Zupt não guarda dinheiro de ninguém.** O dinheiro do cliente vai direto para a loja.
- **A parte da Zupt sai sozinha** de cada venda paga pelo app.
- **Cada um com a sua conta Mercado Pago:** a loja, a Zupt e, mais para frente, o entregador.
- **Continua tendo pagamento na entrega:** Pix, cartão na maquininha e dinheiro, como hoje.

## 2. Como funciona (split de pagamento do Mercado Pago)

O Mercado Pago tem a **divisão automática de pagamento** (split) para plataformas como o Zupt ([Mercado Pago](https://www.mercadopago.com.br/blog/split-de-pagamento-dividir-comissoes-automaticamente)).

1. **A loja conecta a conta dela.** No Painel da loja, o botão "Conectar Mercado Pago" abre a página do Mercado Pago. A loja entra na conta dela e autoriza o Zupt. A Zupt nunca vê a senha da loja. Isso se faz uma vez só ([Mercado Pago Developers](https://www.mercadopago.com.br/developers/pt/docs/split-payments/split-1-1/integration-configuration/integrate-marketplace)).
2. **O cliente paga pelo app**, com Pix ou cartão, na tela do Mercado Pago dentro do pedido.
3. **O dinheiro cai na conta Mercado Pago da loja.** Na mesma hora, o Mercado Pago separa a **parte da Zupt** (a porcentagem da loja, Etapa 42) e manda para a conta Mercado Pago da Zupt.
4. A Zupt nunca recebe o dinheiro da venda; recebe só a parte dela.

Tanto a Zupt quanto as lojas precisam ter conta ativa no Mercado Pago ([Mercado Pago](https://www.mercadopago.com.br/blog/split-de-pagamento-conta-negocio-divisao-comissoes)).

## 3. O dinheiro do entregador

| Jeito                                 | Como fica                                                                                                                                                                                                                                                                                     | Quando                                         |
| ------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------- |
| **Divisão em dois** ("1 para 1")      | O pagamento vai para a loja (itens e taxa de entrega) e para a Zupt (a parte dela). A loja paga o entregador como hoje, em Pagar entregadores (Etapa 29)                                                                                                                                      | **Primeiro**: é o jeito padrão do Mercado Pago |
| **Divisão em três** ("1 para muitos") | O mesmo pagamento vai para a loja, a Zupt e o entregador (a taxa de entrega), cada um na sua conta Mercado Pago. O Mercado Pago diz que esse jeito precisa de contato com a equipe comercial deles ([Mercado Pago](https://www.mercadopago.com.br/blog/split-pagamento-complexo-marketplace)) | Depois, se o Mercado Pago liberar para o Zupt  |

## 4. A mensalidade

- A divisão automática é **por venda**: serve para a **porcentagem**.
- A **mensalidade** (Etapa 42) é um valor fixo por mês e não sai sozinha das vendas. Ela continua no **fechamento do mês**, como hoje: a loja vê o valor no Financeiro, paga no Pix da Zupt e toca em Avisar que paguei.
- Para depois: cobrar a mensalidade sozinha no cartão da loja, com a assinatura do Mercado Pago (a estudar).

## 5. Formas de pagamento da loja

A loja escolhe as que aceita, em Formas de pagamento (tela 54):

| Forma                                    | Para onde vai o dinheiro            | A parte da Zupt                        |
| ---------------------------------------- | ----------------------------------- | -------------------------------------- |
| **Pagar pelo app (Mercado Pago)** (nova) | Conta Mercado Pago da loja, na hora | Sai sozinha, na mesma hora             |
| Pix na entrega                           | Direto para a loja                  | Entra no fechamento do mês (como hoje) |
| Cartão na maquininha                     | Direto para a loja                  | Entra no fechamento do mês (como hoje) |
| Dinheiro                                 | Direto para a loja                  | Entra no fechamento do mês (como hoje) |

No fechamento do mês, a comissão dos pedidos pagos pelo app aparece como **já recebida**; só a dos pedidos pagos na entrega fica para a loja pagar.

## 6. Pontos a decidir antes de fazer

1. **Cancelamento e devolução:** quando a loja cancela um pedido pago pelo app, o dinheiro volta para o cliente pelo Mercado Pago. É preciso confirmar com o Mercado Pago se a parte da Zupt volta junto.
2. **Tarifa do Mercado Pago:** o Mercado Pago cobra da loja uma tarifa por venda (menor no Pix, maior no cartão; o dinheiro do cartão pode demorar mais para ficar livre). Um texto do Mercado Pago diz que a divisão em si não tem tarifa a mais ([Mercado Pago](https://www.mercadopago.com.br/blog/split-de-pagamento-conta-negocio-divisao-comissoes)); para a divisão em três, o preço é combinado com eles ([Konta+](https://kontamais.com/blog/split-de-pagamento-marketplace-comparativo)). Conferir tudo com o Mercado Pago.
3. **A parte da Zupt no teste grátis:** no teste grátis, a parte da Zupt é zero (Etapa 42); o pagamento vai inteiro para a loja.
4. **A conta rachada** continua uma calculadora (Etapa 32): quem fez o pedido paga o total, pelo app ou na entrega.
5. **Contador ou advogado:** como o dinheiro não passa pela Zupt, ela evita as regras de quem guarda dinheiro dos outros. Mesmo assim, confirmar com o contador ou o advogado, e ver a nota fiscal da comissão.

## 7. O caminho (depois do banco de dados)

1. Banco de dados e login real (quando o dono mandar).
2. Conta Mercado Pago da Zupt, com o cadastro de aplicação no Mercado Pago Developers.
3. Botão "Conectar Mercado Pago" no Painel da loja, e a situação da conexão (Conectada ou Não conectada).
4. A forma "Pagar pelo app" em Formas de pagamento (só para loja conectada) e no app do cliente.
5. O pagamento com a divisão: a loja recebe, a parte da Zupt sai sozinha. O pedido só vai para a loja depois de pago.
6. O fechamento do mês separa a comissão já recebida (pelo app) da que falta (na entrega).
7. Cancelamento com devolução.
8. Teste com poucas lojas, com valores pequenos, antes de abrir para todas.
9. Depois: a divisão em três (entregador), se o Mercado Pago liberar, e a mensalidade no cartão.

O pagamento pelo app precisa de um servidor para falar com o Mercado Pago com segurança (as chaves nunca ficam no celular); por isso só vem depois do banco de dados.
