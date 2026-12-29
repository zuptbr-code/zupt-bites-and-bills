# Análise do app do entregador — novidades, polimento e o perfil (28/12/2026)

> **O que é este arquivo:** a análise que o dono pediu em 28/12/2026: "Queria uma análise agora completa no aplicativo do entregador. O que daria para ter de novidade lá, que seria útil para o entregador [...] polimento também [...] se tivesse jeito também de colocar foto do entregador, né? Alguns dados do entregador, o que daria para fazer."
>
> **Nada daqui foi feito no app.** É só a análise com as ideias. Cada ideia só vira trabalho quando o dono mandar; aí entra num plano, com etapas, como nos planos anteriores.
>
> A primeira análise do app do entregador (20/12/2026) está em [`analise-entregador.md`](analise-entregador.md). Quase tudo dela já foi feito (Etapas 26 a 31, 52, 57, 60 a 62 e o Entrar com Google).

---

## 1. Resumo em 1 minuto

- O app do entregador já faz o trabalho inteiro. Ele pega o pedido, abre o mapa, liga para o cliente, cobra, confirma a entrega com o código e vê os ganhos. As telas estão sem erro: conferi 14 telas e situações do entregador no celular comum, 4 delas também no celular pequeno, e o que o cliente e a loja veem dele.
- **O que mais falta é o perfil do entregador.** Hoje ele tem só nome, celular e e-mail.
  - O cliente vê uma letra "R" num círculo e não sabe quem vai chegar.
  - A loja não tem onde ver a chave Pix dele para pagar.
- **A minha recomendação:** começar pela foto, o veículo com a placa e a chave Pix (seção 3). Depois vem o polimento da tela da entrega, que é a tela que ele mais usa na rua (seção 5).
- São **12 novidades**, **8 polimentos** e **5 ideias para depois**, cada uma com o tamanho e se mexe no banco.

---

## 2. O que o app do entregador já tem

| Parte              | O que já funciona                                                                                                                                                  |
| ------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Entrar             | E-mail e senha, Entrar com Google, Criar conta de entregador, Esqueci a senha e o código do celular                                                                |
| Entregas           | Disponível / Indisponível, **Para pegar** e **Comigo**, o toque a cada 10 segundos com vibração, Silenciar e o aviso com o app fechado                             |
| Pedido pronto      | Loja e bairro, bairro do cliente, "Você ganha", quanto cobrar, "Pronto há 3 min", **Peguei o pedido** e Abrir a loja no mapa                                       |
| Entrega            | Loja e cliente, Abrir no mapa (Google Maps ou Waze), Ligar, WhatsApp, Cobrar na entrega com o troco, **Cheguei** e **Confirmar entrega** com o código de 4 números |
| Depois de entregue | "Entrega feita!", o valor e Avaliar a loja. O nome e o endereço do cliente somem, pela lei de dados                                                                |
| Ganhos             | Hoje, 7 dias, Este mês e Mês passado; Ganhou, Entregas, Recebido e A receber; cada loja; o lembrete do dinheiro recebido de clientes                               |
| Ganhos da loja     | O que falta receber e os pagamentos, com o dia e a forma                                                                                                           |
| Lojas              | Convites (Aceitar / Recusar), Minhas lojas (Ligar, Sair da loja), Pedidos enviados e Pedir para entrar numa loja                                                   |
| Conta              | Nome, celular, e-mail, Manter a tela ligada, Sua nota, Baixar o app, Termos, Política, Sair e Excluir minha conta                                                  |

**O que eu conferi (28/12/2026, no banco de teste):**

- 14 telas e situações do entregador em 390 px (celular comum), e 4 delas também em 320 px (celular pequeno);
- o que o cliente vê do entregador no acompanhamento do pedido;
- a lista de entregadores e o Pagar entregadores no Painel da loja.

O resultado: nenhum erro de acessibilidade, nada passa para o lado e nenhum erro na página. Os dados de teste voltaram ao normal no fim.

---

## 3. Foto e dados do entregador (o pedido do dono)

Hoje o banco guarda do entregador só o nome, o celular, o e-mail, o Disponível e o Manter a tela ligada.

| Nº  | Dado                                                                                                   | Para que serve                                                                                                                            | Quem vê                                                                                                                                                                                                                   |
| --- | ------------------------------------------------------------------------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| E1  | **Foto do entregador**                                                                                 | O cliente sabe quem vai chegar (segurança), e a loja reconhece quem pede para entrar                                                      | **O cliente**, só enquanto a entrega é dele (Saiu e Chegou), no lugar da letra "R". **As lojas** onde ele trabalha: Entrega e entregadores, Pagar entregadores, o convite e o pedido para entrar. **Ele mesmo**, na Conta |
| E2  | **Veículo**: Moto, Bicicleta, Carro ou A pé; modelo e cor ("Honda CG preta"); **placa** (moto e carro) | O cliente confere quem chegou ("Moto · Honda CG preta · ABC1D23"); a loja sabe como ele entrega (bicicleta leva menos)                    | O cliente, só durante a entrega; as lojas onde ele trabalha                                                                                                                                                               |
| E3  | **Chave Pix do entregador**                                                                            | A loja paga sem perguntar: em Pagar entregadores aparece a chave com o botão **Copiar**, junto do Marcar como pago                        | Só as lojas onde ele trabalha                                                                                                                                                                                             |
| E4  | **Perfil na Conta**                                                                                    | O topo da Conta com a foto, o nome, a nota, quantas entregas fez e "Entregador desde dezembro de 2026"; os dados embaixo, em "Meus dados" | Ele mesmo (e as lojas veem a nota e as entregas, como hoje veem a nota)                                                                                                                                                   |

**Regras da foto:**

- A foto é do rosto, de frente, sem capacete e sem óculos escuros, para o cliente reconhecer.
- O app diminui a foto antes de mandar, como faz com as fotos da loja.
- Ele troca a foto quando quiser. Ao excluir a conta, a foto sai junto.
- Depois que a entrega termina, a foto some da tela do cliente, como já acontece com o endereço do cliente no app do entregador.

**O que mais muda:**

- Os **Termos** e a **Política de privacidade** ganham a foto, o veículo, a placa e a chave Pix.
- O **banco** ganha o lugar desses dados, primeiro no banco de teste e depois no de verdade, com a permissão do dono.

**Não recomendo guardar documentos** (CNH, CPF ou a foto do documento):

- Documento é um dado pessoal que pede muito mais cuidado pela lei de dados.
- A regra do Zupt é que **a loja conhece o entregador e responde por ele**: está nos Termos e na caixinha "Conheço este entregador".
- Se a Zupt conferisse documentos, pareceria que ela contrata e garante o entregador. É o ponto que ficou para o advogado.
- Se uma loja quiser ver um documento, ela confere pessoalmente.

---

## 4. Novidades úteis para o entregador

**Tamanho:** pequena = 1 etapa; média = 2 etapas.

### 4.1 Na rua

| Nº  | Ideia                                           | Como funciona                                                                                                                                                                                                                                                                                                                              | Tamanho e banco                                                                    |
| --- | ----------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ---------------------------------------------------------------------------------- |
| E5  | **Mostrar o Pix da loja** (QR code com o valor) | No pedido "Pix na entrega", o botão **Mostrar o Pix da loja** abre um QR code com a chave Pix da loja e o valor certo. O cliente aponta a câmera do banco e paga, sem perguntar a chave nem digitar o valor. Serve também para o "Pix na retirada", no balcão. O app não confirma o Pix sozinho: o cliente mostra o comprovante, como hoje | Média. A loja passa a cadastrar a chave Pix em Formas de pagamento (mexe no banco) |
| E6  | **Tive um problema**                            | Na entrega, ele escolhe: Cliente não atende, Não acho o endereço, O pedido estragou no caminho ou Outro (com uma frase). A loja recebe o aviso no Painel na hora, com som, e decide. O cliente vê "O entregador está tentando falar com você"                                                                                              | Média. Mexe no banco                                                               |
| E7  | **Não posso agora**                             | Quando a loja chama só ele, ele toca **Não posso agora**, e a loja vê na hora, para chamar outro. Hoje a loja fica esperando sem saber                                                                                                                                                                                                     | Pequena. Mexe no banco                                                             |

### 4.2 Os avisos

| Nº  | Ideia                                | Como funciona                                                                                                                                                                                                                                                         | Tamanho e banco         |
| --- | ------------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------- |
| E8  | **Aviso com o app fechado, à vista** | Na Conta, a linha "Avisos com o app fechado": **Ligado neste celular**, ou **Desligado**, com o passo a passo para ligar. O botão **Testar o aviso** manda um aviso de teste. No banco de verdade, hoje, só os 2 celulares da loja ligaram o aviso; nenhum entregador | Pequena. Sem banco novo |
| E9  | **Disponível desliga sozinho**       | À meia-noite, o app volta para Indisponível. Na próxima vez que ele abrir o app, aparece "Vai trabalhar agora?". Assim a loja não chama quem esqueceu o Disponível ligado                                                                                             | Pequena. Mexe no banco  |

### 4.3 O dinheiro

| Nº  | Ideia                  | Como funciona                                                                                                                                                                                                                                                             | Tamanho e banco    |
| --- | ---------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------ |
| E10 | **Ganhos mais claros** | Um gráfico de barras por dia (como o Vendas da loja) e a média por entrega. E a frase que explica o "Recebido": em "Este mês", o Rafael de exemplo "ganhou R$ 53,90" e "recebeu R$ 58,80", porque um pagamento de dezembro incluía uma entrega de novembro. Isso confunde | Pequena. Sem banco |
| E11 | **Minhas entregas**    | A lista das entregas por dia: a hora, a loja, o bairro, o valor e se a loja já pagou. Sem o nome e sem o endereço do cliente (lei de dados)                                                                                                                               | Pequena. Sem banco |
| E12 | **Extrato do mês**     | Baixar ou imprimir as entregas, os ganhos e os pagamentos de cada loja no mês. Serve para comprovar renda (aluguel, crediário, MEI)                                                                                                                                       | Pequena. Sem banco |

As ideias E1 a E4 (o perfil) estão na seção 3.

---

## 5. Polimento (a aparência e o uso)

Só a aparência e o jeito de usar: as regras, o dinheiro e o pedido não mudam. As cores, a fonte e o logo também não.

| Nº  | Onde           | O que muda                                                                                                                                                                                                                                                                                                                                                                                                         |
| --- | -------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| P1  | Topo das telas | Hoje, dois avisos amarelos ficam empilhados no topo de todas as telas: "Toque para ativar o aviso de entrega" e "Pedido pronto na loja" com o botão Ver. Eles empurram o trabalho para baixo, e no celular pequeno o primeiro pedido some da tela. A ideia é juntar os dois numa faixa só, mais baixa. Na tela Entregas e no próprio pedido, a faixa fica sem o "Ver", porque ele já está lá. O Silenciar continua |
| P2  | Entrega        | Depois do "Peguei o pedido", o **cliente sobe** (endereço, mapa, ligar e WhatsApp) para logo depois do botão principal. A loja desce, porque o pedido já está com ele                                                                                                                                                                                                                                              |
| P3  | Entrega        | **Mapa, Ligar e WhatsApp lado a lado**, do mesmo tamanho, com o desenho em cima: fácil de tocar com uma mão, de luva ou de capacete. Hoje cada botão ocupa uma linha                                                                                                                                                                                                                                               |
| P4  | Entrega        | **O que levar**: quantos itens o pedido tem, para conferir as sacolas antes de sair da loja                                                                                                                                                                                                                                                                                                                        |
| P5  | Entrega feita  | Um efeito curto de comemoração e o total do dia: "Hoje: 5 entregas · R$ 24,50"                                                                                                                                                                                                                                                                                                                                     |
| P6  | Conta          | **Sua nota sem zeros**: hoje aparecem "Rápido: 0, Educado: 0, Atrasou: 0..." mesmo sem nenhuma avaliação. A ideia é mostrar só os botões que foram escolhidos                                                                                                                                                                                                                                                      |
| P7  | Ganhos da loja | Os pagamentos separados por mês, com o total de cada mês. Hoje é uma lista comprida, de outubro até hoje                                                                                                                                                                                                                                                                                                           |
| P8  | Para pegar     | **Pronto há muito tempo em destaque**: a partir de 10 minutos, o "Pronto há 15 min" fica em rosa, para ele ver que a loja está esperando                                                                                                                                                                                                                                                                           |

---

## 6. Para depois (grandes ou com custo)

| Ideia                                  | Por que fica para depois                                                                                                                                    |
| -------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Gorjeta para o entregador**          | O cliente escolhe R$ 2, R$ 5 ou outro valor, todo para o entregador. Mexe no preço que o servidor confere: depois do piloto, como o cupom                   |
| **Mapa ao vivo** (o cliente vê a moto) | Precisa do GPS do celular do entregador o tempo todo, o que gasta bateria, e de um serviço de mapa, que pode ter custo. Fica melhor com o app na Play Store |
| **App na Play Store**                  | O toque forte com o celular no bolso e o GPS com a tela apagada. A conta do Google custa US$ 25, paga uma vez                                               |
| **Entregador livre da cidade**         | Qualquer loja chamar qualquer entregador. Precisa de conferência de documentos e de regras novas                                                            |
| **Esconder o número do cliente**       | A ligação passa por um número do meio. Precisa de um serviço de telefone pago                                                                               |

---

## 7. A ordem que eu recomendo

| Pacote | O que entra                                                            | Por que nesta ordem                                                                     | Banco                                      |
| ------ | ---------------------------------------------------------------------- | --------------------------------------------------------------------------------------- | ------------------------------------------ |
| **1**  | **O perfil**: E1 (foto), E2 (veículo e placa), E3 (chave Pix), E4 e P6 | Foi o que o dono pediu. O cliente passa a ver quem vai chegar, e a loja paga mais fácil | Sim: o teste primeiro, depois o de verdade |
| **2**  | **Polimento na rua**: P1, P2, P3, P4, P5 e P8                          | A tela da entrega é a que ele mais usa, com uma mão, na rua                             | Não                                        |
| **3**  | **Os avisos**: E8, E9 e E7                                             | Sem o aviso com o app fechado, o entregador perde o chamado quando a tela apaga         | Sim (E7 e E9)                              |
| **4**  | **O dinheiro**: E10, E11, E12 e P7                                     | Ajuda a conferir se a loja pagou certo                                                  | Não                                        |
| **5**  | **Cobrar e problemas**: E5 e E6                                        | Precisam da chave Pix da loja e de um aviso novo para a loja                            | Sim                                        |

O tamanho, por alto: 3 etapas no pacote 1, 2 no pacote 2, 2 no pacote 3, 2 no pacote 4 e 3 no pacote 5. Mais uma conferência final.

Como sempre:

- cada etapa confere também o que já funcionava, com os roteiros de sempre;
- o teste no celular fica para o final, como o dono pediu;
- o banco de verdade só muda com a permissão do dono.

---

## 8. Decisões do dono

1. **A foto é obrigatória?** **Recomendo:** pedida, mas sem travar. Ele trabalha sem foto, e o app mostra "Adicione sua foto: o cliente confia mais" até ele pôr. Outra opção: obrigatória para pegar entregas.
2. **O cliente vê a placa?** **Recomendo:** sim, só durante a entrega, para conferir quem chegou.
3. **Documentos (CNH, CPF):** **Recomendo:** não guardar (seção 3).
4. **Quando o Disponível desliga sozinho?** **Recomendo:** à meia-noite. Outra opção: depois de 3 horas sem abrir o app.

---

## 9. Registro

| Data       | O que                                                                                                                                                                                                                                         |
| ---------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 28/12/2026 | Análise escrita a pedido do dono. Nada foi feito no app; espera o dono mandar.                                                                                                                                                                |
| 28/12/2026 | O dono pediu o plano do pacote 1. Ele está em [`plano-perfil-entregador.md`](plano-perfil-entregador.md) e espera o dono mandar começar.                                                                                                      |
| 28/12/2026 | O pacote 1 ficou pronto (Etapas 80 a 83). O dono pediu o plano do pacote 2. Ele está em [`plano-polimento-entregador.md`](plano-polimento-entregador.md) e espera o dono mandar começar.                                                      |
| 29/12/2026 | O pacote 2 ficou pronto (Etapas 84 e 85). O dono pediu o plano do aviso com o app fechado (E8, do pacote 3). Ele está em [`plano-aviso-entregador.md`](plano-aviso-entregador.md) e espera o dono mandar começar. O E9 e o E7 continuam aqui. |
