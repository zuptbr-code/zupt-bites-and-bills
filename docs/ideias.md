# Ideias do dono (ainda sem análise)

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
- **Endereço que abre no mapa**: botão "Abrir no mapa" no endereço do cliente, que abre o
  Google Maps já com a rota (e, se quiser, o Waze). O mesmo para o endereço da loja. Precisa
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

---

## Próximo passo

O dono vai pedir a análise. A análise parte deste arquivo, segue a fonte da verdade e, se o dono
aprovar, vira a versão 5 do plano (com telas, botões, regras e etapas), como foi feito na versão 4.
