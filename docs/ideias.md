# Ideias do dono (analisadas: viraram a versão 5 do plano)

Este arquivo guarda as ideias que o dono contou na conversa, para não se perderem.
**Ainda não fazem parte do plano**: nada aqui entra no app antes de o dono pedir a análise,
a análise virar plano na fonte da verdade e o dono mandar fazer.

Continua valendo: **sem banco de dados**. Dá para deixar as telas, os botões e as regras
prontos, testando num aparelho só. O aviso chegar de verdade em outro celular (da loja para o
entregador, por exemplo) só funciona quando o banco de dados entrar.

---

## 1. App do entregador (conversa de 20/12/2026)

Pedido do dono: um aplicativo para o entregador saber as entregas que tem para pegar, que já
estão liberadas, com aviso, "porque às vezes tem mototáxi que fica fora do restaurante
esperando, aí o próprio aplicativo avisa".

Ideias:

- **Entrar como entregador**: uma conta de entregador, ligada à loja (ou às lojas) onde trabalha.
  As lojas já têm a lista de entregadores (nome e celular).
- **Aviso "Pronto para retirar"** (o principal): entre "Preparando" e "Saiu para entrega" entra
  uma etapa nova, "Pronto para retirar". A loja toca em "Pronto" e o celular do entregador toca
  e vibra, como o som de pedido novo da loja.
- **Lista "Entregas para pegar"**: os pedidos prontos, com número, cliente, bairro e valor.
  O entregador toca em "Peguei o pedido" e o pedido vira "Saiu para entrega" sozinho, com o
  nome dele.
- **Endereço que abre no mapa**: botão "Abrir no mapa" no endereço do cliente, que dá a opção de
  abrir no **Google Maps** ou no **Waze**, já com a rota. O mesmo para o endereço da loja. Precisa
  que o endereço tenha número, bairro e cidade.
- **Falar com o cliente**: Ligar, WhatsApp e a conversa que já existe no app.
- **Quanto cobrar na entrega**: valor, forma de pagamento e troco a levar (o app já calcula).
- **Entregar com o código**: o entregador digita os 4 números que o cliente fala e o pedido fica
  "Entregue" para a loja e para o cliente.
- **Meu dia**: entregas feitas hoje e quanto ganhou de taxa.
- **Disponível / Indisponível**: botão para dizer se está trabalhando agora.

## 2. Entregador de várias lojas (conversa de 20/12/2026)

Pedido do dono: em cidade pequena há vários lugares que vendem lanche e o entregador fica com
pouca entrega; ele precisa poder "vincular lojas para pegar entrega de vários lugares".

Ideias:

- **Vincular lojas**, com três jeitos possíveis (escolher na análise):
  - a loja convida (põe o celular do entregador e ele aceita);
  - o entregador pede para entrar e a loja aprova;
  - "entregador livre da cidade", disponível para qualquer loja, sem vínculo fixo.
- **Tudo numa lista só**: os pedidos prontos de todas as lojas vinculadas, cada um com o nome da
  loja e o botão do mapa.
- **Quem pega primeiro leva**: o pedido pronto avisa os entregadores daquela loja; o primeiro que
  toca em "Peguei o pedido" fica com a entrega e ela some da lista dos outros. A loja vê quem pegou.
- **A loja escolhe como chamar**: para todos os entregadores vinculados ou para um só.
- **Meu dia por loja**: entregas e taxas de cada loja.

Pontos para decidir na análise:

- a taxa de entrega de cada pedido é a da loja de onde ele saiu (hoje a taxa já fica com o entregador);
- se o entregador pode levar mais de um pedido ao mesmo tempo (por exemplo, até 2);
- mostrar primeiro as lojas mais perto precisa do GPS do celular (fase depois).

## 3. Avaliações (conversa de 20/12/2026)

Pedido do dono: o cliente avaliar o entregador, ter a avaliação da loja, "algo bem completo".

Hoje o cliente já avalia o pedido (nota de 1 a 5 e comentário) e a loja vê a avaliação.

Ideias:

- **O cliente avalia a loja e o entregador, separados**, depois da entrega, na mesma tela:
  estrelas de 1 a 5, botões rápidos e comentário (opcional).
  - Entregador: "Rápido", "Educado", "Cuidadoso com o pedido"; e "Atrasou", "Pedido amassado",
    "Foi grosso".
  - Loja: "Comida boa", "Pedido certo"; e "Veio faltando", "Veio frio".
  - Assim, se o lanche estava bom e o entregador atrasou, a loja não leva a culpa (e o contrário).
- **A loja avalia o entregador**, para as lojas escolherem bons entregadores.
- **O entregador avalia a loja** (opcional), por exemplo "o pedido demorou para ficar pronto";
  visível só para a Zupt.
- **Onde aparece**: a média da loja na página da loja e nas listas ("4,8 ★ (120 avaliações)");
  a média do entregador no app dele e para as lojas vinculadas; o dono vê tudo no Painel da Zupt
  e pode tirar uma avaliação ofensiva.

Regras para decidir na análise:

- só avalia quem recebeu o pedido, uma vez por pedido, com prazo (por exemplo, até 7 dias);
- a média só aparece depois de algumas avaliações (por exemplo, 5);
- nota baixa pede um motivo;
- o entregador não vê quem deu a nota.

## 4. App de verdade e o dinheiro do entregador (conversa de 20/12/2026)

Pedido do dono: que seja "um aplicativo nativo, com barra de menu na parte de baixo"; que o
entregador tenha "o controle de quanto que ele ganhou, de que loja que ele ganhou, quanto que ele
tem de recebido de loja"; e que, quando o dono do estabelecimento pagar e marcar como pago no
Painel da loja, "já fica marcado automático lá no aplicativo do entregador". O entregador pode
trabalhar para 1, 2, 3, 4 ou mais comércios.

Ideias:

- **App nativo**: um aplicativo de celular, com **barra de menu embaixo** (por exemplo: Entregas,
  Mapa ou Ganhos, Avaliações e Perfil). Hoje o Zupt é um site que se instala no celular em tela
  inteira; na análise, ver os caminhos para virar app de loja (Play Store primeiro), o que muda e
  o que o banco de dados precisa para isso.
- **Ganhos do entregador**:
  - quanto ganhou (hoje, na semana, no mês);
  - **de qual loja** ganhou, loja por loja;
  - **a receber** de cada loja e **já recebido** de cada loja.
- **A loja paga o entregador**: no Painel da loja, uma parte "Entregadores" com o que a loja deve
  a cada entregador e o botão **Marcar como pago**. Ao marcar, no app do entregador aquele valor
  passa sozinho de "A receber" para "Recebido".
- **Todas as lojas num lugar só**: o entregador vê o controle de todos os comércios em que
  trabalha, juntos e separados por loja.
- **Abrir no Google Maps ou no Waze**: na hora da entrega, o entregador escolhe qual dos dois abrir
  (ver o item 1).

Pontos para decidir na análise:

- como a taxa chega ao entregador: por entrega, por dia ou por semana;
- quando o entregador recebe o dinheiro do cliente na entrega (dinheiro, por exemplo), como fica a
  conta entre ele e a loja;
- o "marcar como pago" aparecer na hora no celular do entregador (outro aparelho) precisa do banco
  de dados; sem banco, as telas e as regras ficam prontas e se testam num aparelho só.

---

## Próximo passo

O dono vai pedir a análise. A análise parte deste arquivo, segue a fonte da verdade e, se o dono
aprovar, vira a versão 5 do plano (com telas, botões, regras e etapas), como foi feito na versão 4.

**20/12/2026:** a análise foi feita, em [`analise-entregador.md`](analise-entregador.md). Falta o dono
aprovar (e responder às decisões da seção 12 da análise) para virar a versão 5 do plano.

**20/12/2026:** o dono aprovou "com as recomendações". As ideias viraram a versão 5 do plano ([seção 15 da fonte da verdade](fonte-da-verdade.md)).
