# Zupt — Plano do "Aceitar" e "Recusar" no aviso do entregador

> **Criado em 02/01/2027, a pedido do dono:** "Pode anotar sim, depois do teste faz o plano", sobre a ideia "eu achava melhor o app tocar igual uma chamada normal abrir um botão recusar e aceitar a corrida" (fonte da verdade 7.290, seção 12). O teste do app do entregador no celular terminou no mesmo dia (7.291).
>
> **Quando começa:** só quando o dono escolher o caminho (seção 3) e mandar começar. O Claude não começa sozinho.
>
> **Regra deste arquivo:** como os outros planos, ele só ganha marcações `[x]` e anotações com data. Nunca é apagado nem reescrito do zero. A [`fonte-da-verdade.md`](fonte-da-verdade.md) continua sendo o manual de como o app funciona.

## 1. Como é hoje

- A loja marca o pedido como pronto e chama um entregador (ou todos).
- No celular do entregador chega o aviso "Pedido pronto — Pedido 1084 na Curto Burguer". Tocar no aviso abre o pedido. O aviso não tem botões.
- Com o app aberto, o celular toca a cada 10 segundos, e a faixa do alto tem "Silenciar".
- O único botão do entregador antes da entrega é **"Peguei o pedido"**. Ele faz duas coisas de uma vez:
  - o pedido fica com esse entregador, porque quem toca primeiro fica com ele;
  - o pedido vira "Saiu para entrega": o cliente recebe esse aviso, e o endereço aparece para o entregador.
- Não existe "Não posso agora". Quando a loja chama só um entregador e ele não pode ir, a loja fica esperando sem saber.

## 2. O que dá e o que não dá para fazer no site

- **Tocar como uma ligação** (tela cheia, tocando até atender, com o celular bloqueado): **não dá no site.** Só um app da Play Store consegue. Já está nas ideias para depois do app nativo.
- **Dois botões no próprio aviso:** dá, **só no Android**, no aviso que já chega hoje. No iPhone os botões não aparecem, e o aviso continua abrindo o pedido, como hoje.
- Com o celular bloqueado, o Android pede para desbloquear antes de abrir o app. Em alguns celulares, os botões só aparecem quando o aviso é puxado para baixo.
- **Cuidado com o "Aceitar":** na anotação de 7.290 ficou escrito que "Aceitar" faria o mesmo que "Peguei o pedido". Olhando o código, isso tem um problema: "Peguei o pedido" avisa o cliente que o pedido saiu para entrega. Se o entregador toca em "Aceitar" ainda em casa, o cliente recebe "Saiu para entrega" antes de o entregador chegar na loja. Por isso a seção 3 tem dois caminhos.

## 3. Os dois caminhos (o dono escolhe um)

### Caminho A — só os botões no aviso, sem mexer no banco (1 etapa)

- **"Aceitar"** abre o pedido e já faz o "Peguei o pedido". Economiza um toque.
  - O cliente recebe "Saiu para entrega" na hora do toque, mesmo que o entregador ainda esteja indo para a loja.
- **"Recusar"** só fecha o aviso naquele celular. A loja **não fica sabendo**. É o mesmo que arrastar o aviso para o lado.
- Nada muda no banco, no Painel da loja nem no app com a tela aberta.
- **Etapa 117:** os botões no aviso (a função de avisos e o `sw.js`), o "Aceitar" abrindo o pedido e pegando, os testes e a lista do teste no celular.

### Caminho B — "aceitar a corrida" de verdade (3 etapas, mexe no banco)

É o jeito dos apps de entrega conhecidos: primeiro o entregador aceita a corrida, depois vai buscar.

- **"Aceitar"**, no aviso ou no app:
  - o pedido fica reservado para ele, e o celular dos outros entregadores para de tocar;
  - a loja vê no Painel "(nome) aceitou às 11:20 e está a caminho";
  - o cliente **não** recebe nada ainda.
- **"Peguei o pedido"** continua igual, mas só aparece depois do "Aceitar", na hora em que ele pega o pedido no balcão. Aí o cliente recebe "Saiu para entrega" e o endereço aparece, como hoje.
- **"Recusar"** (no app, "Não posso agora"):
  - o celular dele para de tocar para esse pedido;
  - a loja vê no Painel "(nome) não pode agora" e pode chamar outro entregador na hora;
  - no aviso, "Recusar" funciona **sem abrir o app**.
- No app aberto, o cartão de Para pegar troca "Peguei o pedido" por **"Aceitar"** e **"Não posso agora"**. Depois de aceitar, aparece "Peguei o pedido".
- Quando a loja chama todos, quem tocar primeiro em "Aceitar" fica com o pedido, como hoje acontece com o "Peguei o pedido".
- **Etapa 117, o banco de teste:**
  - o pedido ganha o "aceito por" e a lista de quem não pode, dentro dos dados que ele já tem (nenhuma tabela nova);
  - a regra do banco deixa o entregador gravar só isso;
  - a função de avisos ganha o "Recusar" sem abrir o app, com uma senha de uso único, que só vale para aquele pedido e aquele entregador;
  - os testes.
- **Etapa 118, as telas:**
  - os botões no aviso;
  - o cartão e a tela do pedido do entregador;
  - as frases novas no Painel da loja;
  - os testes e a conferência no navegador com o banco de teste.
- **Etapa 119, o banco de verdade:** as conferências de sempre, a mudança no banco de verdade (só com a permissão do dono, pedida no chat na hora), a publicação e a lista do teste no celular.

### O que o Claude recomenda

O **caminho B**. É o que a ideia pede: aceitar a corrida e a loja saber quem vem. Além disso, o cliente não recebe "Saiu para entrega" antes da hora. O caminho A é mais rápido, mas o "Recusar" dele não avisa ninguém, e o "Aceitar" avisa o cliente cedo demais.

## 4. Fora deste plano (nos dois caminhos)

- o toque de ligação com a tela cheia (só num app da Play Store);
- o aviso da loja e o do cliente;
- o toque a cada 10 segundos e o "Silenciar" com o app aberto;
- o valor da entrega, quem é chamado, as cores, a fonte e o logo.

## 5. Situação

- [x] O dono escolhe o caminho A ou o B. **Escolheu o B em 02/01/2027:** "Pode fazer o caminho B, aceitar a corrida" (fonte da verdade 7.293).
- [x] Etapas feitas, cada uma com os testes, o build e o merge na main (117, 118 e 119, em 02/01/2027).
- [x] **Etapa 117 feita em 02/01/2027, no banco de teste** (branch `aceitar-corrida-117`, fonte da verdade 7.293):
  - a mudança do banco (`supabase/migrations/20270102150000_aceitar_a_corrida.sql`): o pedido guarda quem aceitou ("accepted") e quem não pode ("declined"), dentro dos dados que ele já tem; nenhuma tabela e nenhum dado mudaram;
  - quem aceita primeiro fica com a corrida, e ela some para os outros entregadores; "Peguei o pedido" continua igual, e a corrida que outro aceitou não pode ser pega;
  - o nome e o celular vêm da conta do entregador, e a hora vem do servidor;
  - quando a loja chama de novo (os mesmos ou outros), quem aceitou e quem não pode começam vazios; a loja só limpa, não escreve;
  - sem ninguém aceitar, "Peguei o pedido" continua valendo (o app de antes continua funcionando até a publicação);
  - a função de avisos: o chamado de cada entregador leva o "Recusar" dele, e o "Recusar" volta para a função sem abrir o app;
  - **acerto do texto da seção 3:** a senha do "Recusar" não é "de uso único". Ela só vale para aquele pedido e aquele entregador, por uma hora. Usar de novo não muda nada, porque o entregador aparece uma vez só na lista de quem não pode;
  - o teste do banco (`supabase/tests/aceitar-corrida.sql`): 38 testes passaram, e os 12 testes antigos do banco que mexem em pedido e entregador continuaram passando;
  - o teste da função no banco de teste (`supabase/tests/avisos-entregador.ts`): 23 passaram. Dois casos ainda esperavam o jeito de antes da Etapa 99 (sem o segredo) e foram acertados;
  - a conferência de segurança do banco de teste continua com os mesmos 2 avisos de antes.
- [x] **Etapa 118 feita em 02/01/2027, as telas** (branch `aceitar-corrida-118`, fonte da verdade 7.294):
  - no cartão de Para pegar e na tela do pedido do entregador, **"Aceitar"** e **"Não posso agora"**; depois de aceitar, o selo "Você aceitou às 12:17" e **"Peguei o pedido"**;
  - o celular para de tocar para o pedido que ele aceitou (ele continua em Para pegar) e para o que ele disse que não pode (o pedido sai da lista dele);
  - no Painel da loja, no pedido pronto: "(nome) aceitou às 12:17 e está a caminho", ou "(nome) não pode agora (12:18)", um por linha; no "Chamar quem?", com alguém que já aceitou: "(nome) já aceitou. Chamar de novo tira a corrida de (nome).";
  - no aviso do Android, os botões **"Aceitar"** (abre o pedido e já aceita) e **"Recusar"** (avisa a loja sem abrir o app); no iPhone, tocar no aviso abre o pedido, como antes;
  - **os textos de quando o pedido some:** "Outro entregador já pegou este pedido." continua para quem levou o pedido. Quando outro entregador aceitou primeiro, a frase é "Outro entregador já aceitou este pedido.". Se ele tinha aceitado e a loja chamou de novo outro entregador: "A loja chamou de novo e este pedido não está mais com você.". Se ele tocou em "Não posso agora": "Você avisou a loja que não pode agora.";
  - 18 testes novos, e todos os 1601 testes passaram;
  - conferido no navegador com o banco de teste, com um pedido de teste que saiu do banco no fim: aceitar, a loja ver e chamar de novo (o cartão volta para "Aceitar"), "Não posso agora", e o "Aceitar" do aviso até o "Peguei o pedido".
- [x] **Etapa 119, parte 1, feita em 02/01/2027: o banco de verdade**, com a permissão do dono pedida no chat na hora ("Pode aplicar no banco de verdade sim"; fonte da verdade 7.295):
  - antes: as funções do pedido no banco de verdade estavam iguais às do banco de teste antes da Etapa 117;
  - a mudança entrou de uma vez só (tudo ou nada); depois, as seis funções ficaram iguais às do banco de teste, os 42 pedidos continuaram lá, e o "Recusar" pelo aviso só pode ser usado pela função de avisos;
  - a conferência de segurança continua com os mesmos 2 avisos de antes;
  - a função de avisos nova foi publicada (versão 8) e recusa quem chama sem a senha;
  - falta: o dono publicar no Lovable, a Vercel e o teste no celular.
- [x] **Etapa 119, parte 2, feita em 02/01/2027: a publicação e o teste no celular** (fonte da verdade 7.296):
  - o dono publicou no Lovable ("Publiquei no Lovable, pode atualizar a Vercel"); a `producao` foi para `4b32b49`, a Vercel ficou pronta, e o zupz.com.br e o endereço do Lovable mostram a versão nova (conferido só lendo);
  - o dono testou no próprio celular, com dois pedidos de teste na loja dele, e os 7 testes passaram:
    - A1: o aviso do Android mostrou "Aceitar" (o dono não tirou o print do aviso);
    - A2: o Painel da loja mostrou "(nome) aceitou às 12:35 e está a caminho";
    - A3: "Peguei o pedido" depois de aceitar: "Saiu para entrega", o endereço e "Cheguei" para o entregador; o cliente recebeu "saiu da loja" só nessa hora;
    - A4: "Recusar" no aviso, sem abrir o app: o Painel mostrou "(nome) não pode agora (12:44)";
    - A5: chamar de novo apagou o "não pode agora"; o entregador tocou em "Aceitar" no aviso, e o app abriu no pedido já aceito (12:46);
    - A6: o "Chamar quem?" avisou "(nome) já aceitou. Chamar de novo tira a corrida de (nome)."; o dono confirmou, e o "aceito" foi apagado;
    - A7: o cartão do entregador voltou para "Aceitar" e "Não posso agora"; depois, "Aceitar" (12:50), "Peguei o pedido", "Cheguei" e "Confirmar entrega", como antes;
  - cada resultado foi conferido também no banco de verdade, só lendo.
