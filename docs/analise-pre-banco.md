# Análise antes do banco — o Zupt depois das 43 etapas

Data: 21/12/2026. Versão conferida: a mais nova da `main` (`cefb268`, "Plano: pagamento pelo app com o Mercado Pago (depois do banco)").

**O que o dono pediu:** uma análise ponta a ponta, com olhar de dono. Conferir se todas as telas, botões e caminhos funcionam sem banco de dados; achar incoerências, botões sem ação, telas que não combinam entre si e lixo no código; e dizer o que falta para colocar o banco.

**Só análise.** O app não mudou e nenhum banco foi criado ou ligado. Nada deste documento é feito sem a aprovação do dono, uma etapa por vez.

**Atualização (21/12/2026):** os acertos da seção 4 foram feitos na **Etapa 44** (seção 16.19 da fonte da verdade). O vermelho dos botões Apagar ficou como está, por decisão do dono, e a Brasa do Bairro dos exemplos passou a abrir todos os dias.

**Atualização (21/12/2026):** a limpeza da seção 5 foi feita na **Etapa 45** (seção 16.20 da fonte da verdade).

---

## 1. Resumo em 1 minuto

- **Sem banco, o Zupt funciona 100%.** Um robô abriu as 68 telas do plano 143 vezes (no celular e no computador, com e sem entrar, e com endereços que não existem) e tocou em todo botão e link que aparece: 1.962 toques. **Nenhum botão sem ação, nenhuma tela quebrada, nenhum erro.** Todos os caminhos completos passaram, com as quatro áreas abertas ao mesmo tempo. Os 404 testes automáticos e o build passam.
- **As contas de dinheiro batem ao centavo** entre o Painel da Zupt, o Financeiro de cada loja, a Visão geral e Comissões.
- **Incoerências: só pequenas.** 3 textos desatualizados nos documentos; a lista "Não pode quebrar" sem registro de conferência desde a Etapa 31; nomes de aba do navegador diferentes dentro da mesma área; o "Voltar ao início" da página de erro, que sempre leva para o app do cliente; um detalhe nos dados de exemplo (a Brasa fecha às segundas, mas tem pedido saindo numa segunda); 3 detalhes de acessibilidade; e formatação fora do padrão em 2 arquivos. Nada disso atrapalha quem usa o app.
- **Lixo de código: tem, e vale limpar.** 44 arquivos (4.167 linhas) que nenhuma tela usa, 33 pacotes instalados sem uso e 2 funções que ninguém chama. Não deixam o app mais pesado para o cliente, mas atrapalham quem mexe no código.
- **Para o banco, a base está boa:** as regras ficam separadas das telas, o dinheiro é sempre em centavos e todas as telas pegam os dados por um lugar só. O que falta é justamente o que o banco vem resolver: contas de verdade; o servidor conferir o preço, o número do pedido, o código de entrega e a hora; fotos e datas guardadas do jeito certo; telas de "carregando" e "sem internet"; e tirar o "faz de conta". As Etapas 32 a 43 trouxeram coisas novas que precisam entrar no plano do banco (seção 6.3).
- **Faltam decisões suas** antes de começar (seção 7). A principal você já deu na conversa de 21/12/2026 (banco novo e separado, só do Zupt); falta escrever no plano.

**Minha recomendação:** duas etapas curtas, sem banco (acertos pequenos e limpeza). Depois, as suas decisões escritas no plano e o plano do banco atualizado. Só então, com a sua ordem, criar o banco novo e separado.

---

## 2. Como eu testei

| O que              | Como                                                                                                                                                                                                                                |
| ------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Telas              | Um robô abriu as 68 telas do plano (26 do app do cliente, 20 do Painel da loja, 13 do Painel da Zupt e 9 do app do entregador): no celular e no computador, com e sem entrar, e com endereços que não existem. Foram 143 aberturas. |
| Botões e links     | O robô tocou em cada botão e link visível de cada tela, um de cada vez, sempre começando do zero, inclusive nos das janelas que abrem por cima. Foram 1.962 toques.                                                                 |
| Caminhos completos | Com quatro abas abertas (cliente, loja, Zupt e entregador), fiz os caminhos do dia a dia do começo ao fim (lista na seção 3).                                                                                                       |
| Dinheiro           | Comparei os números do mês entre as telas do dono e as das lojas.                                                                                                                                                                   |
| Plano              | Procurei no app 100 textos que o plano manda ter nas Etapas 32 a 43.                                                                                                                                                                |
| Acessibilidade     | Uma ferramenta automática conferiu 84 situações de tela, pensando em quem usa leitor de tela ou comando de voz.                                                                                                                     |
| Código             | Testes automáticos, build, conferência de erros no código, formatação, procura de código sem uso e de código repetido, e busca por restos esquecidos ("Em breve", lembretes e mensagens de teste).                                  |

---

## 3. Resultado do teste

| Conferência             | Resultado                                                                                                                                                                                                |
| ----------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Telas abertas           | 143 de 143 abriram, sem erro e sem nada passando da largura da tela                                                                                                                                      |
| Botões e links          | 1.962 toques: **0 sem ação** e 0 erros. Os 68 toques "sem mudança" eram normais: a opção que já estava escolhida, o item do menu da tela em que você já está ou as listas de escolher do próprio celular |
| Telas protegidas        | Sem entrar, cada área manda para o Entrar certo                                                                                                                                                          |
| Endereço que não existe | Mostra "não encontrado"                                                                                                                                                                                  |
| Testes automáticos      | 404 de 404 passando                                                                                                                                                                                      |
| Build                   | Passando                                                                                                                                                                                                 |
| Conferência do código   | Sem erros                                                                                                                                                                                                |
| Formatação              | 8 avisos em 2 arquivos (as telas de endereço do cliente). Ninguém vê                                                                                                                                     |
| Acessibilidade          | 13 das 84 situações com algum detalhe (seção 4.3)                                                                                                                                                        |

**Caminhos completos que passaram:**

1. **Pedido do começo ao fim**, na Cantina da Nona: o cliente pede (pedido 1043, com código); a loja aceita e o cliente vê "Aceito" e o "Chega às" sem recarregar; a loja prepara, marca Pronto e chama os entregadores; o Rafael pega, chega e confirma com o código; "Entregue" aparece para o cliente, a loja e a Zupt, com "Parte da Zupt (8%) R$ 3,12"; o cliente avalia a loja e o entregador; os ganhos do Rafael sobem R$ 5,00.
2. O cliente cancela enquanto espera a loja.
3. A loja recusa, com o motivo.
4. A loja cancela depois de aceitar (Etapa 33).
5. A loja confirma a entrega sem o código, com a Júlia, que não tem o app (Etapa 34).
6. O cliente relata um problema, a Zupt responde e o cliente recebe o aviso.
7. A loja paga o Rafael: "A receber" vai de R$ 5,00 para R$ 0,00 e "Recebido" vai de R$ 9,80 para R$ 14,80.
8. Sair de uma área não tira das outras.
9. Rache a conta como calculadora: total de R$ 78, a Ana paga R$ 39 para quem pediu e a loja cobra R$ 78.
10. **Loja nova:** o Bruno cria a conta, cadastra a loja nos 4 passos e um item; o cliente não vê a loja antes da aprovação; a Zupt aprova, o Bruno abre a loja e o cliente passa a ver a loja e o item. O Paulo (loja@exemplo.com) não vê a loja do Bruno.
11. "Excluir minha conta" fica bloqueado enquanto o pedido 1042 está a caminho. É a regra certa; para testar a exclusão, é preciso terminar o 1042 antes.

No app do entregador, "Abrir no mapa" abre o Google Maps ou o Waze. Aqui, no computador de teste, a internet bloqueia esses dois sites; por isso conferi só que o app manda abrir.

**Dinheiro do mês (dezembro, dados de exemplo):**

| Tela                                                                      | Vendido em itens                                | Comissão da Zupt                           | Pedidos entregues |
| ------------------------------------------------------------------------- | ----------------------------------------------- | ------------------------------------------ | ----------------- |
| Financeiro do Painel da Zupt                                              | R$ 1.608,40                                     | R$ 128,66                                  | 25                |
| Financeiro de cada loja (Mercado Sol + Cantina da Nona + Brasa do Bairro) | R$ 724,20 + R$ 574,60 + R$ 309,60 = R$ 1.608,40 | R$ 57,93 + R$ 45,97 + R$ 24,76 = R$ 128,66 | 11 + 7 + 7 = 25   |
| Visão geral                                                               | R$ 1.608,40                                     | R$ 128,66                                  | 25                |
| Comissões ("Em aberto", o mês atual)                                      | —                                               | R$ 128,66                                  | —                 |

As taxas de entrega também batem: R$ 77,20 no Painel da Zupt = R$ 42,90 + R$ 0,00 + R$ 34,30 nas lojas.

---

## 4. Incoerências e acertos pequenos

Peso: **alto** = atrapalha o uso ou o dinheiro; **médio** = pode confundir ou dar trabalho depois; **baixo** = detalhe.

### 4.1 Nos documentos (o app não muda)

| #   | O que achei                                                                                                                                                                                                                                                                                                                  | Peso  | Proposta                                                                                                          |
| --- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----- | ----------------------------------------------------------------------------------------------------------------- |
| 1   | Na Etapa 42, a tabela de telas do plano diz "13 — Pedido (lado do dono)". A tela do dono é a **44**; a 13 é a lista de Pedidos do cliente.                                                                                                                                                                                   | Baixo | Trocar 13 por 44                                                                                                  |
| 2   | A seção 12 do plano (ideias para depois) ainda lista "Abrir e fechar a loja sozinha pelo horário", que a Etapa 36 já fez.                                                                                                                                                                                                    | Baixo | Tirar da seção 12 ou marcar "feito na Etapa 36"                                                                   |
| 3   | O título de `docs/ideias.md` ainda diz "(ainda sem análise)", mas o próprio arquivo conta que as ideias foram analisadas e viraram a versão 5 do plano.                                                                                                                                                                      | Baixo | Acertar o título                                                                                                  |
| 4   | A lista "Não pode quebrar" do checklist foi conferida por último na Etapa 31. As Etapas 32 a 43 não registram a conferência, e a lista não tem nada delas (cancelar depois de aceito, confirmar sem código, horário, opções do item, taxa por bairro, cobrança). Neste teste, tudo o que está na lista continua funcionando. | Médio | Registrar esta conferência e pôr na lista os itens das Etapas 32 a 43. É a rede de segurança para a fase do banco |

### 4.2 No app

| #   | O que achei                                                                                                                                                                                                                                                                                                                                                                                                                                                                 | Peso  | Proposta                                                                                                                                                       |
| --- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----- | -------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 5   | **Nome da aba do navegador** diferente dentro da mesma área. No Painel da loja, as telas de trabalho terminam com "Zupt", mas Entrar e Minha conta terminam com "Painel da loja". No app do entregador, Criar conta termina com "Zupt" e as outras com "App do entregador". No Painel da Zupt, a tela de uma loja e a de um pedido mostram só "Loja" e "Pedido", sem o nome e sem o número (o Painel da loja mostra "Pedido 1042 na loja").                                 | Baixo | Um padrão só por área, com o nome da loja e o número do pedido                                                                                                 |
| 6   | Página "não encontrado": o botão "Voltar ao início" sempre leva para o app do cliente, mesmo quando o endereço errado era do Painel da loja, do Painel da Zupt ou do app do entregador.                                                                                                                                                                                                                                                                                     | Baixo | Voltar para o início da área certa                                                                                                                             |
| 7   | **Dados de exemplo:** o plano diz que a Brasa do Bairro fecha às segundas, mas o pedido 1042 da Marina (de hoje, "Saiu para entrega") e o 1031 (de 7 dias atrás) são da Brasa. Numa segunda-feira, como hoje, a loja aparece fechada o dia todo e com um pedido saindo. Além disso, os horários dos pedidos de hoje são fixos (o 1042 das 19:09 às 19:33; dois da Cantina às 18:50 e às 19:04): antes das 19h, aparecem pedidos com horário mais tarde que a hora de agora. | Baixo | Os exemplos saem antes de lançar. Se atrapalhar as demonstrações, um acerto pequeno nos exemplos (por exemplo, os pedidos de hoje numa loja que abre todo dia) |
| 8   | Formatação fora do padrão em 2 arquivos (as telas de endereço do cliente). Ninguém vê, mas o verificador reclama.                                                                                                                                                                                                                                                                                                                                                           | Baixo | Passar o formatador automático                                                                                                                                 |

### 4.3 Acessibilidade (para quem usa leitor de tela ou comando de voz)

| #   | O que achei                                                                                                                                            | Onde                                                                                                                                         | Peso  | Proposta                                                      |
| --- | ------------------------------------------------------------------------------------------------------------------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------- | ----- | ------------------------------------------------------------- |
| 9   | A lista de endereços não está marcada como lista: o leitor de tela não diz "lista, 3 itens".                                                           | Endereços (app do cliente)                                                                                                                   | Baixo | Marcar como lista                                             |
| 10  | Nos botões com numerozinho, o nome que o leitor de tela fala não bate com o texto que aparece. Quem usa comando de voz pode não conseguir tocar neles. | Menu do app do entregador (nas 7 telas com menu), "Pedidos" do Painel da loja com pedido novo e o link do resumo no acompanhamento do pedido | Baixo | O nome falado começa pelo texto da tela e depois diz o número |
| 11  | Botões vermelhos "Apagar": o contraste é 4,46 e o mínimo recomendado é 4,5. Fica quase no limite.                                                      | Editar item e Entrega e entregadores (Painel da loja)                                                                                        | Baixo | Como é cor, só com a sua aprovação. Não é urgente             |

### 4.4 O que conferi e está certo (não é incoerência)

- "Taxas de entrega (das lojas)" no Painel da Zupt e "Taxas de entrega (do entregador)" no Painel da loja: é o mesmo dinheiro, com nomes diferentes de propósito, como o plano manda.
- Os 100 textos do plano das Etapas 32 a 43 estão no app. Os poucos que não achei são textos que o próprio plano tirou, exemplos ou coisas para depois do banco.
- Nenhum "Em breve", nenhum lembrete esquecido e nenhuma mensagem de teste no código.
- As 15 fotos de exemplo são todas usadas.

---

## 5. Lixo de código

| O que                                                                                                                                     | Quanto                                                      | Deixa o app mais pesado para o cliente? | Recomendo                                                                                                            |
| ----------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------- | --------------------------------------- | -------------------------------------------------------------------------------------------------------------------- |
| Peças de tela prontas que vieram com o modelo do Lovable e que nenhuma tela usa (calendário, gráfico, carrossel, menus, tabelas e outras) | 43 das 46 peças, mais 1 ajudante: 44 arquivos, 4.167 linhas | Não: o app só leva o que usa            | Tirar                                                                                                                |
| Pacotes instalados que nada usa (gráficos, avisos, formulários, datas, calendário, carrossel e outros)                                    | 33, mais 1 que era para os testes                           | Não                                     | Tirar: cada pacote a mais precisa de atualização e de conferência de segurança, e deixa a instalação mais lenta      |
| Funções que ninguém chama                                                                                                                 | 2                                                           | Não                                     | Tirar                                                                                                                |
| Arquivo central do app (o "estado do app")                                                                                                | 2.060 linhas (eram 1.914 na análise geral)                  | Não                                     | Dividir por área na fase do banco, como a análise geral já recomendou: é justamente o arquivo que o banco vai trocar |
| Código repetido                                                                                                                           | 1,2%                                                        | —                                       | Normal; não precisa mexer                                                                                            |

**Cuidados na limpeza:**

- 3 pacotes **parecem** sem uso, mas são usados (o dos estilos, o das animações e o que monta as rotas). Não tirar.
- O arquivo `src/routes/README.md` **não é lixo**: são instruções para a inteligência do Lovable não bagunçar as rotas. Fica.
- A análise geral (seção 8.6) já tinha apontado as peças sem uso e dito que dava para limpar depois, sem pressa. Antes do banco é a hora boa: o código fica menor justamente quando ele vai mudar mais.

---

## 6. O que falta para o banco de dados

A análise geral (seções 5 e 6) já explicou o caminho, e ele continua valendo: o que o banco guarda, quem vê o quê, o que o servidor confere e as fases B1 a B6. Abaixo está o que conferi no código hoje e o que as Etapas 32 a 43 acrescentaram.

**Nada disto é defeito.** O app foi feito, de propósito, para funcionar sem banco, num aparelho só. São as partes que o banco vem trocar.

O **servidor** é um computador da Zupt na internet que guarda os dados e confere as coisas. Hoje quem confere é o próprio celular, e uma pessoa esperta consegue mexer no que está no celular dela.

### 6.1 O que já está pronto (ponto forte)

- As regras ficam separadas das telas (em `src/lib`), com 404 testes. Com o banco, as regras continuam valendo; muda só onde os dados ficam.
- Dinheiro sempre em centavos. O pedido já guarda os preços e a porcentagem da Zupt do dia em que foi feito.
- Todas as telas pegam os dados por um lugar só. Com o banco, a troca fica concentrada ali, sem refazer as 68 telas.
- As quatro áreas são separadas, e quem pode mudar cada etapa do pedido já está numa tabela, que vira a regra do servidor.
- Os planos do WhatsApp (`docs/whatsapp.md`) e do pagamento pelo app (`docs/pagamentos.md`) já dizem o que fazer depois do banco.

### 6.2 O que precisa mudar

| #   | Assunto                                  | Como é hoje (sem banco)                                                                                                                                                                                                                                  | O que muda com o banco                                                                                                              | Peso                                        | Fase                  |
| --- | ---------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------- | --------------------- |
| 1   | **Entrar**                               | Qualquer senha com 6 letras ou mais entra; "Entrar com Google" entra sempre como a Marina; "Esqueci a senha" não manda e-mail. Cada aparelho guarda um cliente só: criar conta ou entrar com outro e-mail continua com os pedidos e endereços da Marina. | Contas de verdade, com a senha conferida e o Google de verdade                                                                      | Alto                                        | B1                    |
| 2   | **De quem é o pedido**                   | O pedido guarda só o nome e o celular do cliente, copiados; não diz de qual conta ele é.                                                                                                                                                                 | Cada pedido aponta para a conta do cliente (e continua guardando a cópia do nome e do endereço do dia)                              | Alto                                        | B1 e B3               |
| 3   | **Quem é loja, entregador ou dono**      | O entregador é reconhecido pelo número do celular; o dono da loja, por um e-mail escrito na loja; o dono da Zupt, por um e-mail fixo dentro do programa (dono@exemplo.com).                                                                              | Os papéis ficam guardados no banco, e o celular é confirmado por código                                                             | Alto                                        | B1                    |
| 4   | **Conta feita no celular**               | O total, as opções do item (Etapa 40), a taxa por bairro (Etapa 41) e a porcentagem da Zupt (Etapa 42) são calculados no celular do cliente.                                                                                                             | O servidor refaz a conta com os preços da loja; o cliente não consegue mudar o preço                                                | Alto                                        | B3                    |
| 5   | **Número do pedido e código de entrega** | O celular escolhe o próximo número e sorteia o código. Dois celulares ao mesmo tempo dariam o mesmo número. O código é conferido no próprio celular.                                                                                                     | O servidor dá o número, cria o código e confere o código; o código nunca vai para o celular da loja nem do entregador               | Alto                                        | B3                    |
| 6   | **Hora**                                 | Tudo pelo relógio do celular: abrir e fechar pelo horário (Etapa 36), pedido parado (Etapa 35), os 7 dias para avaliar e o fechamento do mês (Etapa 42). Quem muda a hora do celular burla os prazos.                                                    | Hora oficial do servidor; o fechamento do mês acontece sozinho, no dia certo                                                        | Alto                                        | B3 a B5               |
| 7   | **Quem pega primeiro leva**              | Funciona num aparelho só.                                                                                                                                                                                                                                | O servidor garante que só um entregador leva, mesmo se dois tocarem ao mesmo tempo                                                  | Alto                                        | B4                    |
| 8   | **Pedido ao vivo em outro celular**      | Só entre abas do mesmo navegador.                                                                                                                                                                                                                        | O pedido chega na loja e no entregador na hora, em qualquer aparelho                                                                | Alto                                        | B3                    |
| 9   | **Aviso com o app fechado**              | Não existe: o som da loja e o toque do entregador só funcionam com o app aberto.                                                                                                                                                                         | Aviso no celular mesmo com o app fechado                                                                                            | Alto                                        | B6                    |
| 10  | **Datas guardadas**                      | A hora de cada etapa do pedido fica guardada só como "19:10", sem o dia. Um pedido que passa da meia-noite fica confuso.                                                                                                                                 | Data e hora completas                                                                                                               | Médio                                       | B3                    |
| 11  | **Fotos**                                | Guardadas dentro dos dados do aparelho (o navegador tem uns 5 MB).                                                                                                                                                                                       | Num lugar de arquivos na internet, sem esse limite                                                                                  | Médio                                       | B2                    |
| 12  | **Aceite do WhatsApp** (Etapa 43)        | Guardado só como "sim" ou "não".                                                                                                                                                                                                                         | Guardar também **quando** a pessoa aceitou e quando tirou. Pela lei de dados (LGPD), é a Zupt que tem que conseguir provar o aceite | Médio                                       | B1                    |
| 13  | **Carregando e sem internet**            | Não existem, porque tudo é instantâneo no aparelho.                                                                                                                                                                                                      | Toda tela que busca dados precisa de "Carregando..." e de "Sem internet / Tentar de novo"                                           | Médio                                       | Todas                 |
| 14  | **Listas grandes**                       | A lista de pedidos do Painel da Zupt abre em "Tudo", com todos os pedidos de sempre.                                                                                                                                                                     | Abrir por um período (por exemplo, "Hoje") e carregar aos poucos                                                                    | Médio                                       | B3 e B5               |
| 15  | **Cidade e área de atendimento**         | Toda loja aprovada aparece para todo cliente. Nos bairros fora da lista da taxa por bairro, vale a taxa normal; a loja só pode recusar com "Fora da área de entrega".                                                                                    | Com lojas em mais de uma cidade, o cliente precisa ver só as lojas que entregam para ele                                            | Médio (alto se abrir em mais de uma cidade) | Decisão sua (seção 7) |
| 16  | **Excluir minha conta**                  | Apaga do aparelho.                                                                                                                                                                                                                                       | Apagar no servidor também, guardando só o que a lei manda guardar                                                                   | Médio                                       | B1                    |
| 17  | **"Faz de conta"**                       | Recomeçar com os dados de exemplo, as caixas "Para testar" nas telas de Entrar, as lojas, pedidos, avaliações e pagamentos de exemplo, a nota de exemplo do Rafael e o código Pix de exemplo.                                                            | Tudo sai antes de lançar (no banco de teste, os exemplos podem ficar)                                                               | Alto (antes de lançar)                      | B6                    |

### 6.3 O que as Etapas 32 a 43 acrescentam ao plano do banco

A análise geral foi escrita depois da Etapa 31. Estas etapas vieram depois e precisam entrar nas fases B1 a B6:

| Etapa | O que fez                              | O que o banco precisa guardar ou conferir                                                                                                                |
| ----- | -------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 32    | Rache a conta virou calculadora        | Nada novo no dinheiro da loja: ela cobra sempre o total. A divisão é só para o cliente                                                                   |
| 33    | Cancelar depois de aceito              | Quem cancelou, quando e o motivo; o servidor confere em que etapa ainda pode cancelar                                                                    |
| 34    | Confirmar sem código                   | Que a entrega foi confirmada sem código, e por quem; só a loja pode                                                                                      |
| 35    | Pedido parado                          | Contar os minutos pela hora do servidor                                                                                                                  |
| 36    | Abrir e fechar pelo horário            | O horário da loja e o "Aberta / Fechada" manual, que vale até a próxima mudança do horário; tudo pela hora do servidor                                   |
| 37    | Loja que já convidou, em Procurar loja | Um vínculo só entre cada loja e cada entregador (o convite e o pedido para entrar não se repetem)                                                        |
| 38    | Três textos do plano                   | Nada                                                                                                                                                     |
| 39    | Faixa da busca no Início               | Nada                                                                                                                                                     |
| 40    | Opções do item                         | As opções de cada item e, no pedido, as escolhidas com o preço do dia; o servidor refaz a conta                                                          |
| 41    | Taxa por bairro                        | A lista de bairros e taxas de cada loja; o servidor confere a taxa pelo bairro do endereço                                                               |
| 42    | Cobrança das lojas                     | A regra geral e as regras próprias, o teste grátis, a mensalidade, a porcentagem de cada pedido e os fechamentos do mês, que passam a acontecer sozinhos |
| 43    | Base do WhatsApp automático            | As escolhas da loja e o aceite do cliente, com a data (seção 6.2, item 12); o envio de verdade segue `docs/whatsapp.md`                                  |

---

## 7. Decisões suas antes de começar o banco

| #   | Decisão                                            | Situação                                                                                                                                             | Minha recomendação                                                                                                                                                                                                                                                                                  |
| --- | -------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1   | **Onde fica o banco** (decisão A da análise geral) | Você já disse na conversa de 21/12/2026: um projeto **novo e separado**, só do Zupt, sem misturar com nenhum outro projeto. Falta escrever no plano. | Supabase no seu nome, ligado ao Lovable. O plano grátis pausa o projeto depois de uma semana parado; para lojas de verdade, o pago (cerca de US$ 25 por mês na pesquisa de 20/12/2026; confira antes de contratar). Pela regra do projeto (`AGENTS.md`), quem muda a estrutura do banco é o Lovable |
| 2   | **Banco de teste e banco de verdade** (decisão D)  | Em aberto                                                                                                                                            | Dois projetos, os dois só do Zupt: um de teste (com os exemplos) e um de verdade                                                                                                                                                                                                                    |
| 3   | **Como ficam as contas** (decisão B)               | Em aberto                                                                                                                                            | Uma conta por pessoa, com papéis; cada área continua com o seu Entrar e o seu Sair                                                                                                                                                                                                                  |
| 4   | **Confirmar o celular** (decisão C)                | Em aberto                                                                                                                                            | Sempre para o entregador; para o cliente, no primeiro pedido (ajuda contra trote)                                                                                                                                                                                                                   |
| 5   | **Cidade e área de atendimento**                   | Ideia nova, ainda fora do plano                                                                                                                      | Decidir antes de abrir para o público. Se o começo for numa cidade só, pode esperar                                                                                                                                                                                                                 |
| 6   | **Retirar no balcão, gorjeta e pedido agendado**   | Em aberto desde a análise geral                                                                                                                      | Depois do banco                                                                                                                                                                                                                                                                                     |
| 7   | **As duas etapas curtas** da seção 8               | Novo                                                                                                                                                 | Sim, antes do banco                                                                                                                                                                                                                                                                                 |

---

## 8. Ordem que eu sugiro

| Passo | O que                                                                                                                                                                                                                   | Muda o app?        |
| ----- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------ |
| 1     | **Etapa de acertos pequenos (sem banco):** os itens 1 a 10 da seção 4 (documentos, nomes das abas, "Voltar ao início" da área certa, os exemplos da Brasa se você quiser, formatação e acessibilidade sem mexer em cor) | Sim, pouco         |
| 2     | **Etapa de limpeza (sem banco):** os 44 arquivos, os 34 pacotes e as 2 funções da seção 5                                                                                                                               | Não, para quem usa |
| 3     | **Suas decisões** da seção 7, escritas no plano                                                                                                                                                                         | Não (só o plano)   |
| 4     | **Plano do banco atualizado:** as fases B1 a B6 da análise geral, com os itens da seção 6.2 e as Etapas 32 a 43 da seção 6.3                                                                                            | Não (só o plano)   |
| 5     | **Com a sua ordem:** criar o banco novo e separado (teste e verdade) e começar pela fase B1                                                                                                                             | Sim                |

Cada passo segue as suas regras: uma etapa por vez, testes e build passando, checklist marcado e o seu "pode seguir".

**Antes de abrir para o público** (já estão nas pendências do checklist e não impedem começar o banco): o contato do responsável pelos dados para a Política de privacidade; a revisão dos Termos e da Política por um advogado, com a parte do entregador; a marca e o modelo da impressora da loja; e o teste do "Zupt Entregador" num celular Android.

---

## 9. Anexo técnico (para quem for programar)

- **Versão:** `main` em `cefb268`. **Ferramentas:** Playwright 1.63 (Chromium), axe-core, knip 5, jscpd, `tsc --noEmit`, `bun run lint`, `bun run test` e `bun run build`.
- **Servidor de teste:** `bunx vite dev --host 127.0.0.1 --port 8080`. O `bun run dev` padrão falha neste ambiente por causa do IPv6, e o `vite preview` responde 500.
- **Lint:** 8 erros do prettier em `src/routes/enderecos.$id.tsx` e `src/routes/enderecos.index.tsx` (todos corrigíveis com `--fix`); 12 avisos `react-refresh/only-export-components`.
- **knip, arquivos sem uso (44):** 43 de `src/components/ui` (todos menos `accordion`, `alert-dialog` e `button`) e `src/hooks/use-mobile.tsx`; 4.167 linhas.
- **knip, dependências sem uso (33):** `@hookform/resolvers`, `@radix-ui/react-aspect-ratio`, `-avatar`, `-checkbox`, `-collapsible`, `-context-menu`, `-dropdown-menu`, `-hover-card`, `-label`, `-menubar`, `-navigation-menu`, `-popover`, `-progress`, `-radio-group`, `-scroll-area`, `-select`, `-separator`, `-slider`, `-switch`, `-tabs`, `-toggle`, `-toggle-group`, `-tooltip`, `cmdk`, `date-fns`, `embla-carousel-react`, `input-otp`, `react-day-picker`, `react-hook-form`, `react-resizable-panels`, `recharts`, `sonner` e `vaul`. Dev: `@testing-library/react`. **Falsos positivos (não tirar):** `@tanstack/router-plugin`, `tailwindcss` e `tw-animate-css`.
- **Funções mortas:** `currentCatalog` (`src/lib/catalog.ts:45`) e `hasOptions` (`src/lib/options.ts:40`). Os outros 15 exports que o knip lista como sem uso são usados dentro do próprio arquivo (só não precisavam do `export`).
- **jscpd:** 1,21% de linhas repetidas (17 trechos), quase todos nas telas de Entrar e Criar conta das áreas.
- **Pontos do banco no código:**
  - `src/lib/storage.ts`: o estado inteiro em `localStorage` (`zupt:estado`); `STATE_VERSION = 1` em `src/components/AppProvider.tsx:423`.
  - `AppProvider.tsx:987`: as abas conversam pelo evento `storage` (vira o "ao vivo" do banco).
  - `src/lib/orders.ts:227` `nextOrderNumber` e `:233` `newDeliveryCode` (com `Math.random`).
  - `AppProvider.tsx:1199`, `:1345` e `:1703`: ids feitos com `Date.now()` e `Math.random()`.
  - `AppProvider.tsx:1296` `signInWithGoogle` (usa a conta de exemplo de `src/lib/sample-data.ts:464`).
  - `src/lib/admin.ts:21` `OWNER_EMAIL = "dono@exemplo.com"`.
  - `src/lib/whatsapp.ts:16` `WHATSAPP_ON = false`; o aceite é `customerWhatsapp: boolean` (`AppProvider.tsx:410`).
  - `src/lib/upload.ts:114`: fotos guardadas como data URL (`canvas.toDataURL`).
  - Datas do pedido: `date` (texto para mostrar), `day` (AAAA-MM-DD) e `times` ("HH:MM" por etapa, sem o dia).
- **axe (84 situações, 13 com problema):** `listitem` em `/enderecos`; `label-content-name-mismatch` em `/pedido/1042`, `/pedido/1031`, `/painel/cantina-da-nona` e nas 7 telas do entregador com menu; `color-contrast` (4,46:1) nos botões Apagar de `/painel/:loja/itens/:id` e `/painel/:loja/entrega`.
- **Dados de exemplo:** a Brasa fecha às segundas (`sample-data.ts`, `hours[0]` fechado; a semana começa na segunda em `src/lib/hours.ts`); os pedidos da Marina (`marinaOrders`) não olham o horário da loja, ao contrário dos pedidos dos outros clientes (`planDay`, que só usa lojas abertas no dia).
- Os roteiros do teste ficaram fora do repositório, na pasta temporária desta sessão.
