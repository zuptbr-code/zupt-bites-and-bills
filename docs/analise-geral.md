# Análise geral — o Zupt depois das 31 etapas

> **O que é este arquivo:** a análise que o dono pediu em 20/12/2026 ("Agora faça uma análise de tudo que foi feito…"). Ela confere o app de hoje (66 telas, 31 etapas) contra a [fonte da verdade](fonte-da-verdade.md) (versão 5) e olha o Zupt **com olhar de dono**: o que falta para ficar 100% pronto sem banco de dados, o que precisa estar decidido antes do banco, se dá para usar o **n8n** e outros pontos.
>
> **Nada daqui foi feito no app.** Só vira trabalho se o dono aprovar. Aí entra na fonte da verdade como **versão 6**, como foi feito nas versões 4 e 5.
>
> **Continua sem banco de dados.** O banco só começa quando o dono der a ordem.

---

## 1. Resumo em 1 minuto

- **Botões e telas:** as 66 telas batem com o plano. Nenhum botão sem ação, nenhuma tela quebrada, nenhum "Em breve". Achei só **3 diferenças pequenas de texto** e **1 caso que o plano não previu** (seção 2.3).
- **O achado mais importante é de dinheiro:** no **Rache a conta**, o amigo paga o Pix **para quem fez o pedido**, mas a loja recebe **só o resto** na entrega. Com dinheiro de verdade, a loja receberia menos do que vale o pedido e ainda pagaria comissão sobre o valor inteiro (seção 3).
- **Para ficar 100% pronto sem banco:** proponho **7 ajustes** (seção 4). Os mais importantes: cancelar um pedido depois de aceito, entregar quando o cliente está sem o código e avisar quando a loja demora para aceitar.
- **Muita coisa hoje é simulada** porque não tem banco: entrar com qualquer senha, dados só no aparelho, avisos só com o app aberto, fotos no aparelho (seção 5). Isso é esperado e só se resolve com o banco.
- **Banco de dados:** o app está bem preparado (regras separadas das telas, 326 testes passando). Antes de começar, faltam **decisões suas**, principalmente onde fica o banco (Lovable Cloud ou um Supabase no seu nome) e como ficam as contas (seção 6).
- **n8n:** dá para usar e vale a pena, mas **só depois do banco**. Sem banco, não existe um lugar de onde o n8n saiba que entrou um pedido. Ele serve para **WhatsApp automático, relatórios e lembretes da comissão**. Não substitui o banco (seção 7).
- **Antes de abrir para o público:** advogado (Termos e Privacidade), contador (nota fiscal da comissão), contato do responsável pelos dados, teste com a impressora de verdade e no Android, e tirar os dados de exemplo (seções 8 e 9).
- Há **8 decisões** para você, cada uma com a minha recomendação (seção 10).

---

## 2. Conferência botão por botão

### 2.1 Como conferi

- Li a fonte da verdade inteira (2.001 linhas): o mapa de botões das seções 7, 14.7 e 15.7 e as regras das seções 8, 14.8 e 15.8.
- Abri as **66 telas** no navegador (celular de 360 px e, nos painéis, também computador de 1366 px) e anotei, tela por tela, **todos os botões, links, chaves e campos**. Depois comparei com o plano, linha por linha.
- Procurei no código os **269 textos entre aspas** do plano. Todos estão lá, ou foram trocados por uma etapa seguinte que você aprovou (por exemplo, "Só para teste" e "Criar loja" saíram na versão 4).
- Rodei um teste de **acessibilidade** (para quem usa leitor de tela ou enxerga pouco) em 12 telas principais dos quatro apps.
- Rodei de novo os **326 testes automáticos**: todos passam.

### 2.2 Resultado

| O que conferi                                                        | Resultado                                                      |
| -------------------------------------------------------------------- | -------------------------------------------------------------- |
| As 66 telas do plano                                                 | Todas abrem, com título e conteúdo, no celular e no computador |
| Botão sem ação ou "Em breve"                                         | Nenhum                                                         |
| Voltar de cada tela                                                  | Leva para a tela que o plano diz                               |
| Barras de menu (cliente, loja e entregador) e menu do Painel da Zupt | Iguais ao plano                                                |
| Palavras do app (seções 4, 14.5 e 15.5)                              | Iguais ao plano                                                |
| Cores                                                                | Só as cores padrão                                             |
| Acessibilidade (12 telas)                                            | Nenhum problema                                                |
| Testes automáticos                                                   | 326 de 326 passando                                            |

### 2.3 O que achei

| #   | Onde                                           | O que é                                                                                                                                                                                                                                                                                                                                                                                       | Peso                              | Minha recomendação                                                                                     |
| --- | ---------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------- | ------------------------------------------------------------------------------------------------------ |
| 1   | Tela 11 (Avaliar) e tela 12 (Relatar problema) | O plano escreve **"Voltar para pedidos"**; o app mostra **"Voltar para os pedidos"** (em 3 lugares). Os dois fazem a mesma coisa.                                                                                                                                                                                                                                                             | Só texto                          | Acertar o plano para "Voltar para os pedidos" (soa mais natural). O app não muda.                      |
| 2   | Tela 7 (Meus endereços)                        | O plano chama o botão de **"Novo endereço"**; o app mostra **"Adicionar endereço"** (a tela que ele abre se chama "Novo endereço"). Já era assim antes do plano, no visual aprovado.                                                                                                                                                                                                          | Só texto                          | Acertar o plano. O app não muda.                                                                       |
| 3   | Lançamentos (Painel da Zupt)                   | O botão **Baixar planilha** some quando o mês não tem lançamentos. O plano não fala disso.                                                                                                                                                                                                                                                                                                    | Nenhum (planilha vazia não serve) | Escrever no plano como está.                                                                           |
| 4   | App do entregador → Lojas → Procurar loja      | **Caso que o plano não previu.** Se uma loja já convidou o entregador, ela continua com o botão **Pedir para entregar**. Se ele tocar, a loja aparece duas vezes para ele (em **Convites** e em **Pedidos enviados**), e a loja o vê como "Convite enviado" e também em "Pedidos para entregar". Não duplica nada nos dados, mas confunde os dois lados. Testei com o Rafael e o Mercado Sol. | Pequeno                           | No lugar de "Pedir para entregar", mostrar **"Esta loja já te convidou"** com o botão **Ver convite**. |

---

## 3. O achado mais importante: para quem vai o Pix dos amigos

**Como é hoje** (um exemplo com números):

1. A Marina faz um pedido de **R$ 100,00** e racha com o João. A parte do João é **R$ 40,00**.
2. Em **Ver Pix**, o app diz: _"João paga R$ 40,00 para você antes do pedido."_ A Marina toca em **Marcar como pago**.
3. Na entrega, a Marina paga **R$ 60,00** ("o total menos o que os amigos já pagaram").
4. O entregador vê **"Já pago no Pix: R$ 40,00"** e cobra só R$ 60,00. A comanda impressa diz o mesmo.
5. O Financeiro da loja e o do dono mostram R$ 60,00 recebidos na entrega **mais R$ 40,00 em "Pix dos amigos"**. A comissão de 8% é calculada sobre o valor inteiro dos itens.

**No mundo real:** os R$ 40,00 do João foram para a **Marina**, não para a loja. A loja recebeu **R$ 60,00** por um pedido de R$ 100,00, mas o Financeiro dela diz que recebeu R$ 100,00, e ela paga comissão sobre os R$ 100,00. **A loja perde R$ 40,00.**

**Por que aconteceu:** o plano diz "cada amigo paga a parte dele no Pix" e "você paga na entrega o total menos o que os amigos já pagaram", mas não diz **para quem** o amigo paga. O app fez o amigo pagar para quem fez o pedido. E quem marca o Pix do amigo como pago é a própria Marina, não quem recebeu o dinheiro.

**Dois caminhos (os dois dão para fazer sem banco):**

|            | Caminho A — o Rache a conta vira uma calculadora (**recomendo**)                                                                                                                                         | Caminho B — o amigo paga direto para a loja                                                                                                                          |
| ---------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Como fica  | O app continua dividindo a conta por item e mostrando quanto cada um paga. Os amigos acertam com quem fez o pedido (Pix entre amigos, fora da loja). **Quem fez o pedido paga o total na entrega.**      | O amigo paga o Pix na chave da loja. **Quem confirma que o dinheiro chegou é a loja**, antes de aceitar o pedido.                                                    |
| O que muda | A janela Ver Pix deixa de mostrar um código Pix e serve só para a Marina controlar quem já acertou com ela. Sai o "Já pago no Pix" do entregador e da comanda, e sai o "Pix dos amigos" dos Financeiros. | A loja ganha uma **chave Pix** no cadastro (hoje não tem). O pedido mostra "Pix dos amigos: a conferir" e a loja confirma que recebeu. A Marina não marca mais nada. |
| Prós       | Simples. A loja sempre recebe o valor inteiro. Ninguém consegue "fingir" um pagamento.                                                                                                                   | O amigo não precisa passar o dinheiro para a Marina.                                                                                                                 |
| Contras    | A Marina precisa cobrar os amigos (como já acontece hoje fora dos apps).                                                                                                                                 | Mais passos para a loja, num momento de correria. Sem banco, não dá para confirmar o Pix sozinho.                                                                    |

**Minha recomendação:** **Caminho A agora.** O Caminho B só vale a pena quando tiver **pagamento online de verdade** (depois do banco), com uma empresa de pagamentos que confirma o Pix sozinha.

---

## 4. O que falta para ficar 100% pronto sem banco

"100% pronto sem banco" quer dizer: tudo o que uma loja, um cliente e um entregador de verdade vão precisar no dia a dia já funciona e está testado, num aparelho só. Quando o banco entrar, muda só **onde** os dados ficam.

Na coluna "Trabalho": **pouco** é parte de uma etapa; **médio** é uma etapa; **muito** é mais de uma etapa.

### 4.1 Ajustes que eu faria (recomendo todos)

| #   | O que falta                                                          | Por que importa                                                                                                                                                                                         | Proposta                                                                                                                                                                                                                                                                                                                                                                      | Trabalho |
| --- | -------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------- |
| 1   | **Pix dos amigos**                                                   | A loja perde dinheiro (seção 3)                                                                                                                                                                         | Caminho A                                                                                                                                                                                                                                                                                                                                                                     | Médio    |
| 2   | **Cancelar um pedido depois de aceito**                              | Hoje, depois que a loja aceita, ninguém cancela. Na vida real acontece: acabou um ingrediente, o cliente não atende, o entregador não acha o endereço. O pedido fica parado para sempre na mesma etapa. | A loja ganha **Cancelar pedido**, com o motivo ("Acabou um item", "Cliente não atendeu", "Endereço não encontrado" ou "Outro motivo"). O cliente é avisado com o motivo. Pedido cancelado não entra em vendas, ganhos nem comissão. O cliente continua sem poder cancelar depois do aceite (ele fala com a loja pela Conversa). O dono vê os cancelamentos no Painel da Zupt. | Médio    |
| 3   | **Entregar quando o cliente está sem o código**                      | O cliente esqueceu o celular, a bateria acabou ou o pedido é para outra pessoa receber (um presente, um parente). Hoje a entrega não fecha sem o código.                                                | A **loja** (não o entregador) pode tocar em **Confirmar sem código**, com o motivo. Fica marcado no pedido, e o dono vê no Painel da Zupt.                                                                                                                                                                                                                                    | Pouco    |
| 4   | **Pedido parado na loja**                                            | Se a loja não aceita (esqueceu o painel fechado, ficou sem internet), o cliente espera sem saber o que fazer.                                                                                           | Depois de **10 minutos** em "Aguardando a loja", o cliente vê "A loja ainda não respondeu", com **Ligar para a loja** e **Cancelar pedido**. No Painel da loja, o pedido parado fica em destaque.                                                                                                                                                                             | Pouco    |
| 5   | **Abrir e fechar a loja sozinha pelo horário** (já está na seção 12) | A loja que esquece de tocar em "Fechada" recebe pedidos que ninguém vê; a que esquece de abrir perde vendas.                                                                                            | A loja abre e fecha sozinha pelo horário que cadastrou. O botão Aberta/Fechada continua para os imprevistos.                                                                                                                                                                                                                                                                  | Pouco    |
| 6   | **Convite e pedido para entrar ao mesmo tempo** (seção 2.3, item 4)  | Confunde a loja e o entregador                                                                                                                                                                          | "Esta loja já te convidou" com Ver convite                                                                                                                                                                                                                                                                                                                                    | Pouco    |
| 7   | **Acertar 3 textos do plano** (seção 2.3, itens 1 a 3)               | O plano tem que dizer exatamente o que o app faz                                                                                                                                                        | Só o plano muda                                                                                                                                                                                                                                                                                                                                                               | Pouco    |

### 4.2 Coisas que lojas de comida costumam precisar (você decide se entram agora ou depois)

| #   | O que é                                                                                                         | Como é hoje                                           | Por que pode ser importante                                                                                                                                  | Trabalho |
| --- | --------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------ | -------- |
| 8   | **Opções do item**: tamanho (P, M, G), pizza meio a meio, adicionais pagos (bacon, borda, complementos do açaí) | O item tem um preço só e o campo "Alguma observação?" | Pizzaria, hamburgueria e açaí dependem disso. Sem opções, a loja cadastra o mesmo item várias vezes ("Pizza P", "Pizza M"...) ou cobra o adicional por fora. | Muito    |
| 9   | **Taxa de entrega por bairro**                                                                                  | Uma taxa só por loja (ou entrega grátis)              | Bairro longe paga o mesmo que o vizinho: a loja perde dinheiro ou cobra caro de todo mundo. O pedido já guarda o bairro (Etapa 28), então dá para usar.      | Médio    |
| 10  | **Retirar no balcão**                                                                                           | Todo pedido é com entrega                             | O cliente que mora perto busca e não paga taxa; a loja não precisa de entregador.                                                                            | Médio    |
| 11  | **Gorjeta para o entregador**                                                                                   | Não tem                                               | Ajuda a ter entregadores bons e fiéis.                                                                                                                       | Pouco    |
| 12  | **Pedido agendado** ("entregar às 19h")                                                                         | Só pedido para agora                                  | Bom para marmita, almoço de empresa e encomendas.                                                                                                            | Médio    |

Minha opinião: os itens **8 e 9** valem a pena **antes de lançar**, se as primeiras lojas forem de comida pronta (pizzaria, lanchonete, açaí, marmita). Os itens 10 a 12 podem esperar.

### 4.3 O que só faz sentido junto com o banco

- **Tirar os dados de exemplo** antes de lançar: o "Recomeçar com os dados de exemplo" (no Perfil do app e nas Configurações do Painel da Zupt), as caixas **"Para testar"** das telas de Entrar, as lojas, pedidos, avaliações e pagamentos de exemplo, a nota de exemplo do Rafael (4,9 em 48) e o código Pix de exemplo. Sem banco, o app sem exemplos fica vazio em cada aparelho; por isso a limpeza entra junto com o banco.
- **Confirmar o celular por código** (SMS ou WhatsApp) e **bloquear cliente** que faz trote (pedido falso com pagamento na entrega). Precisa de servidor para mandar o código e para o bloqueio valer em todo lugar.
- **Funcionários da loja**: mais de uma pessoa usando o mesmo Painel da loja, cada uma com o seu login.
- **Excluir conta de loja** e **lista de clientes e de entregadores no Painel da Zupt** (já estão na seção 12).

---

## 5. O que hoje é simulado (e só se resolve com o banco)

| Assunto             | Como é hoje (sem banco)                                                                                                                                                                                                     | Como fica com o banco                                                                                                |
| ------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------- |
| Entrar              | Qualquer e-mail e qualquer senha com 6 letras ou mais entram. "Entrar com Google" usa a conta de exemplo. "Esqueci a senha" não manda e-mail.                                                                               | Login de verdade, com a senha conferida, Google de verdade e e-mail para trocar a senha.                             |
| Onde ficam os dados | No navegador de cada aparelho. Duas abas do mesmo navegador conversam (por isso o teste com quatro abas funciona), mas **dois celulares diferentes não**: o pedido feito no celular da Marina não chega no celular da loja. | Tudo num lugar só, na internet. O pedido chega na loja e no entregador na hora, em qualquer aparelho.                |
| Link da loja        | O link `/loja/nome-da-loja` de uma loja nova só abre no aparelho em que ela foi cadastrada.                                                                                                                                 | Abre em qualquer celular.                                                                                            |
| Avisos              | Só dentro do app. O som de pedido novo da loja e o toque do entregador só funcionam com o app aberto.                                                                                                                       | Aviso no celular mesmo com o app fechado ou a tela apagada. No iPhone, só com o app instalado na tela de início.     |
| Fotos               | Guardadas no aparelho (o app já diminui cada foto). O navegador tem pouco espaço (cerca de 5 MB); com muitas fotos aparece "Não deu para guardar a foto".                                                                   | Guardadas na internet, sem esse limite.                                                                              |
| Dinheiro            | O cliente paga na entrega. O código Pix dos amigos é de exemplo. A comissão e o pagamento do entregador são feitos fora do app, e alguém marca como pago.                                                                   | Pode continuar igual no começo (é o mais simples para lançar). Pagamento online fica para depois (seção 9).          |
| Data e hora         | Vêm do relógio do aparelho.                                                                                                                                                                                                 | Vêm do servidor, para ninguém mudar a hora do celular e burlar um prazo (os 7 dias para avaliar, a comissão do mês). |

---

## 6. Preparação para o banco de dados

### 6.1 O que já está pronto (ponto forte)

- **As regras estão separadas das telas**, em `src/lib` (sacola, pedidos, cardápio, financeiro, entregador, avaliações, impressora...). Com o banco, essas regras continuam valendo; muda só onde os dados ficam.
- **Dinheiro sempre em centavos**, com testes. **326 testes automáticos** cobrem as regras.
- **Todas as telas pegam os dados por um lugar só** (o "estado do app"). Com o banco, a troca fica concentrada ali, sem refazer as 66 telas.
- **As quatro áreas já são separadas** (cada uma com o seu Entrar e o seu Sair), e **quem pode mudar cada etapa do pedido já está numa tabela** (a loja aceita, o entregador confirma a entrega...). Essa tabela vira a regra do servidor.
- O app instalável já tem a peça que, com o banco, recebe os avisos com o app fechado.

### 6.2 Decisões antes de começar

**Decisão A — Onde fica o banco**

|            | Lovable Cloud                                                                                                                                                             | Supabase no seu nome (**recomendo**)                                                                                                    |
| ---------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------- |
| O que é    | O banco que já vem dentro do Lovable. Por baixo é um Supabase, mas quem administra é o Lovable.                                                                           | Uma conta sua no Supabase (o mesmo tipo de banco), ligada ao projeto do Lovable.                                                        |
| Facilidade | O mais fácil: liga com um clique.                                                                                                                                         | Um pouco mais de trabalho no começo (criar a conta e ligar no Lovable).                                                                 |
| Controle   | As chaves ficam escondidas e o banco não aparece no seu painel do Supabase. Dá para exportar os dados, mas **não existe mudança automática** para um Supabase seu depois. | Você vê tudo, faz cópias de segurança quando quiser e liga outras ferramentas direto no banco (como o n8n).                             |
| Custo      | Cobrado em créditos do Lovable, com uma cota grátis por mês que o próprio Lovable diz ser temporária.                                                                     | Plano grátis para testar (o projeto pausa depois de uma semana parado) e plano pago a partir de cerca de US$ 25 por mês, que não pausa. |

Por que recomendo o Supabase no seu nome: o Zupt mexe com o dinheiro de várias lojas, e você vai querer ligar outras ferramentas (n8n, planilhas). Com o banco no seu nome, você não fica preso e tem as cópias de segurança na mão. Nos dois caminhos, a regra do projeto continua: quem muda a estrutura do banco é o Lovable (`AGENTS.md`).

**Decisão B — Como ficam as contas**

- **Uma conta por pessoa, com papéis (recomendo):** o mesmo e-mail pode ser cliente, dono de loja e entregador. Cada área continua com o seu Entrar e o seu Sair, como hoje (a separação aprovada na versão 4 não muda); por baixo, é a mesma pessoa. Evita contas repetidas e senhas esquecidas.
- **Contas separadas por área:** um e-mail para cada área. Mais simples de explicar, mas a mesma pessoa pode acabar com até 4 contas e 4 senhas.

**Decisão C — Confirmar o celular**

O vínculo entre a loja e o entregador é **pelo número do celular**. Com o banco, o celular precisa ser **confirmado por um código** (SMS ou WhatsApp); senão, alguém pode criar uma conta com o celular de outra pessoa e aceitar os convites dela. Recomendo confirmar o celular do **entregador** sempre, e o do **cliente** no primeiro pedido (também ajuda contra trote). Cada código enviado tem um custo pequeno.

**Decisão D — Banco de teste separado do banco de verdade**

Recomendo **dois bancos**: um de **teste** (com os dados de exemplo, para conferir cada etapa) e um **de verdade** (só com lojas e clientes reais). Assim, um teste nunca mexe num pedido de verdade.

### 6.3 O que o banco vai guardar

| Grupo            | O que guarda                                                                                                                                                                                                        |
| ---------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Pessoas          | Contas, papéis (cliente, loja, entregador, dono), nome e celular, endereços do cliente, lojas favoritas, avisos                                                                                                     |
| Lojas            | Dados da loja, logo e capa, endereço e contato, horário, formas de pagamento, entrega (taxa, entrega grátis, valor por entrega), seções e itens com fotos                                                           |
| Pedidos          | O pedido com os itens e os preços **congelados**, o endereço, a forma de pagamento e o troco, a conta rachada, cada mudança de etapa (quem mudou e quando), o código de entrega, a conversa, os problemas relatados |
| Entregadores     | A conta do entregador, os vínculos com as lojas (convite, pedido para entrar, aprovado, removido), o "Disponível", os chamados (quem foi chamado e quem pegou) e os pagamentos (e os desfeitos)                     |
| Avaliações       | As notas e os botões da loja e do entregador, a avaliação da loja para o entregador e a do entregador para a loja, e as que o dono tirou (com o motivo)                                                             |
| Dinheiro da Zupt | Comissões de cada mês ("Avisar que paguei", recebida), lançamentos, configurações (chave Pix, recebedor, dia do vencimento)                                                                                         |
| Arquivos         | Fotos (logo, capa e itens), num lugar de arquivos na internet                                                                                                                                                       |

A impressora térmica continua ligada no aparelho da loja (pela janela de impressão, Bluetooth ou USB), sem passar pelo banco.

### 6.4 Quem vê o quê

| Quem         | Vê                                                                                                                                                     | Não vê                                                                                                     |
| ------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------ | ---------------------------------------------------------------------------------------------------------- |
| Cliente      | Os próprios pedidos, endereços, conversas e avisos; as lojas e os itens; o **código de entrega** do próprio pedido                                     | Pedidos e dados de outros clientes; o financeiro das lojas                                                 |
| Loja         | Os pedidos da própria loja (com nome, celular e endereço do cliente, para entregar), os itens, o financeiro e os entregadores dela                     | O **código de entrega**; pedidos de outras lojas; a avaliação que o entregador deu para ela (só a Zupt vê) |
| Entregador   | As entregas para as quais foi chamado ou que pegou e os ganhos dele (recomendo: endereço e celular do cliente só enquanto a entrega está em andamento) | O código de entrega; pedidos de lojas às quais não está ligado; dados de outros entregadores               |
| Dono da Zupt | O que precisa para o suporte e o financeiro: lojas, pedidos, problemas, avaliações, comissões e lançamentos                                            | Senhas (ninguém vê, nem o dono)                                                                            |

### 6.5 O que precisa ser conferido no servidor (e não no celular)

O **servidor** é um computador da Zupt na internet que confere as coisas. Hoje quem confere é o próprio celular. Com dinheiro de verdade, isso não basta, porque uma pessoa esperta consegue mexer no que está no celular dela.

- **Preço do pedido:** o servidor refaz a conta com os preços da loja (o cliente não consegue mudar o preço no celular dele).
- **Etapas do pedido:** só quem pode muda cada etapa (a tabela que já existe).
- **Código de entrega:** criado e conferido no servidor; nunca vai para o celular da loja nem do entregador.
- **"Quem pegar primeiro leva":** se dois entregadores tocarem em Peguei o pedido ao mesmo tempo, só um leva.
- **Número do pedido e hora oficial.**
- **Avaliações:** uma por pedido, até 7 dias, só quem participou do pedido.
- **Comissões:** o fechamento do mês acontece sozinho, no dia certo.
- **Pagamentos ao entregador e "Avisar que paguei".**

### 6.6 Ordem que eu sugiro para colocar o banco

Cada fase com o mesmo ciclo de hoje (análise, etapa, testes, merge e o seu "pode seguir"):

| Fase | O que entra                                                                           |
| ---- | ------------------------------------------------------------------------------------- |
| B1   | Contas e entrar de verdade (e-mail e senha, Google, celular confirmado)               |
| B2   | Lojas, itens e fotos (o Painel da loja grava, o app do cliente lê)                    |
| B3   | Pedidos ao vivo: fazer pedido, etapas, conversa, avisos e código de entrega           |
| B4   | Entregadores: vínculos, chamados, quem pega primeiro, ganhos e pagamentos             |
| B5   | Dinheiro da Zupt (comissões e lançamentos) e avaliações                               |
| B6   | Avisos com o app fechado, limpeza dos exemplos e teste com uma loja piloto de verdade |

---

## 7. n8n: dá para usar?

### 7.1 O que é

O n8n é uma ferramenta de **automação**: você monta, arrastando caixinhas, regras do tipo **"quando acontecer X, faça Y"** (por exemplo: quando entrar um pedido, mande um WhatsApp para a loja). Ele liga com mais de mil serviços, como WhatsApp, e-mail, Google Planilhas e Supabase.

### 7.2 A resposta curta

**Sim, dá para usar, e vale a pena — mas só depois do banco.**

- **Hoje não tem como:** os dados ficam no celular de cada pessoa. Não existe um lugar central de onde o n8n possa saber que entrou um pedido. Ligar o n8n direto do celular seria inseguro: qualquer pessoa conseguiria achar o endereço do n8n e mandar mensagens falsas em nome da Zupt.
- **O n8n não substitui o banco:** ele não guarda os pedidos, não confere senhas e não decide quem pode fazer o quê. Ele serve para **avisar, lembrar e fazer relatórios** a partir do que estiver no banco.
- **As regras de dinheiro e de pedido ficam no banco, nunca no n8n.** Se o n8n parar, o app continua funcionando; só param as mensagens automáticas.

### 7.3 Onde o n8n ajudaria (depois do banco)

| #   | Automação                                | Exemplo                                                                                                      | Quem ganha |
| --- | ---------------------------------------- | ------------------------------------------------------------------------------------------------------------ | ---------- |
| 1   | WhatsApp para a loja quando entra pedido | "Pedido 1042 de R$ 58,90: abra o painel." Reforça o som do painel, que só toca com o painel aberto.          | Loja       |
| 2   | WhatsApp para o cliente nas etapas       | "Seu pedido foi aceito." "Seu pedido saiu para entrega."                                                     | Cliente    |
| 3   | Pedido parado                            | A loja não aceitou em 10 minutos: avisa a loja de novo e avisa você.                                         | Dono       |
| 4   | Ninguém pegou a entrega                  | Pedido pronto sem entregador depois de alguns minutos: avisa a loja.                                         | Loja       |
| 5   | Resumo do dia                            | Às 23h, você recebe: pedidos, vendas, comissão do dia, problemas e avaliações ruins.                         | Dono       |
| 6   | Comissões                                | Lembrete para a loja 3 dias antes do vencimento; aviso para você quando a loja tocar em "Avisar que paguei". | Dono       |
| 7   | Alerta de problema                       | Avaliação de 1 ou 2 estrelas ou problema relatado: aviso na hora para você.                                  | Dono       |
| 8   | Cópia em planilha                        | Os números do financeiro copiados toda noite para uma planilha do Google.                                    | Dono       |
| 9   | Boas-vindas                              | Loja ou entregador novo recebe o passo a passo pelo WhatsApp.                                                | Dono       |

### 7.4 Quanto custa (pesquisa de 20/12/2026; confirme antes de contratar)

| Item                                             | Custo                                                                                                                                                                                                                                                                                                                                                                     |
| ------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| n8n na nuvem (n8n Cloud)                         | **Starter:** 20 € por mês no plano anual (24 € no mensal), com **2.500 execuções** por mês. **Pro:** cerca de 50 € por mês no plano anual, com 10.000 execuções. Cada vez que um fluxo roda do começo ao fim conta como uma execução.                                                                                                                                     |
| n8n instalado num servidor seu (versão gratuita) | O programa é **grátis e sem limite de execuções**. Paga só o servidor (a partir de uns US$ 5 por mês, segundo as empresas de hospedagem; o recomendado é ter de 2 a 4 GB de memória). Precisa de alguém técnico para instalar, atualizar e fazer cópias de segurança.                                                                                                     |
| WhatsApp oficial (da Meta)                       | Cobrado **por mensagem** enviada pela empresa. Em 2026, a Meta começou a cobrar em reais no Brasil, e as regras mudaram em outubro de 2026 (as fontes não concordam em todos os detalhes). Um site de preços cita cerca de **R$ 0,035** por mensagem de aviso (como "seu pedido saiu"). Precisa de um número só para a Zupt e de modelos de mensagem aprovados pela Meta. |

**Conta de exemplo:** se cada pedido gerar 3 execuções (pedido novo, saiu para entrega e entregue), o Starter (2.500 por mês) aguenta cerca de **830 pedidos por mês**, uns 27 por dia.

**Atenção:** não use WhatsApp "pirata" (programas que imitam o WhatsApp Web no computador). Vai contra as regras do WhatsApp, e o número pode ser **banido**.

### 7.5 A licença do n8n

A versão gratuita do n8n deixa usar o n8n como **"motor" por trás do seu próprio produto**, desde que **só o sistema da Zupt** fale com o n8n e as lojas e os clientes **não mexam** nos fluxos dele. O que não pode: vender o próprio n8n como serviço, ou usar as contas e senhas dos seus clientes (por exemplo, o WhatsApp de cada loja). Mandar as mensagens pelo **número oficial da Zupt** cabe nessa regra. Na dúvida, a própria n8n pede para escrever para license@n8n.io. No n8n na nuvem, valem os termos do plano contratado.

### 7.6 Sem n8n também dá

O próprio banco (Supabase) tem **funções que rodam no servidor** e **tarefas agendadas** (como fechar as comissões todo mês). Por isso:

- As **regras** (preço, etapas, código de entrega, quem pega primeiro, comissões) ficam **no banco**.
- O **n8n** fica com o que é **aviso, lembrete e relatório**, que você mesmo pode mudar sem programador.

### 7.7 Prós e contras

| Prós                                                                            | Contras                                                                                                                                                                                             |
| ------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Você mesmo muda as mensagens e os fluxos, arrastando caixinhas, sem programador | Mais um sistema para pagar e cuidar                                                                                                                                                                 |
| Liga com WhatsApp, e-mail e planilhas em pouco tempo                            | Se o n8n parar, as mensagens automáticas param (o app continua)                                                                                                                                     |
| Barato para começar                                                             | As chaves do banco ficam guardadas no n8n: precisa de cuidado com a segurança                                                                                                                       |
|                                                                                 | Com o Lovable Cloud, as chaves do banco ficam escondidas: o n8n só recebe os avisos por um "gancho" (um endereço que o app chama a cada novidade). Com um Supabase seu, o n8n liga direto no banco. |

### 7.8 Minha recomendação

1. **Agora:** nada de n8n no app (não tem banco).
2. **Depois do banco, com uma loja piloto funcionando:** começar com o **n8n Cloud Starter** e **3 fluxos**: WhatsApp para a loja quando entra pedido, resumo do dia para você e alerta de pedido parado ou avaliação ruim.
3. **Se o volume crescer:** passar para o n8n instalado num servidor seu, que sai mais barato com muitos pedidos.

---

## 8. Outros pontos que analisei

### 8.1 Jurídico, privacidade (LGPD) e impostos

- **Contato do responsável pelos dados** (quem responde pela privacidade): ainda está "(a definir)" nos Termos e na Política (pendência sua).
- **Advogado:** revisar os Termos e a Política, incluindo a parte do entregador ("a Zupt não contrata nem paga o entregador"). Pendência sua.
- **Contrato com as lojas:** hoje as regras da loja (comissão de 8%, vencimento, cancelamentos) estão só nos Termos de uso. Recomendo um **contrato da loja** separado, que a loja aceita ao se cadastrar.
- **Contador:** quando a comissão for cobrada de verdade, converse com um contador sobre o tipo de empresa (CNPJ) e a **nota fiscal** da comissão.
- **Os dados de cada pessoa:** "Excluir minha conta" já existe no app do cliente e no app do entregador. Com o banco, falta um jeito de a pessoa **pedir uma cópia dos dados dela** (pode ser pelo e-mail do responsável pelos dados).

### 8.2 Publicar nas lojas de aplicativos

- Hoje o Zupt é um **app instalável pelo navegador**, que já abre em tela cheia e com ícone (e o "Zupt Entregador" é instalado separado). Funciona bem para começar.
- **Play Store:** depois do banco, dá para publicar com o **mesmo código** (já está na seção 12). Precisa de uma conta de desenvolvedor do Google (taxa única de cerca de US$ 25).
- **App Store (iPhone):** mais difícil e mais caro (cerca de US$ 99 por ano), e a Apple pede mais coisas de um app. Recomendo deixar para depois da Play Store.

### 8.3 Segurança e trote

- Com pagamento na entrega, o risco principal é o **pedido falso**. Com o banco: celular confirmado, limite de pedidos abertos por conta e **bloquear cliente** (decisão C e seção 4.3).
- Com o banco, ativar **cópia de segurança diária** e um **aviso de erros**, para saber quando algo quebrar no celular de alguém.

### 8.4 Suporte

Hoje o cliente fala com a loja pela **Conversa** e relata problemas para a Zupt (Painel da Zupt → Problemas). O chat com o suporte está fora do escopo (seção 11). Sugestão simples, quando a Zupt tiver um número: um botão **"Falar com a Zupt no WhatsApp"** na Ajuda.

### 8.5 Velocidade e acessibilidade

- O app é **leve**: cerca de 300 KB compactados no total, divididos por tela (cada tela só carrega o que usa).
- **Acessibilidade:** nenhum problema nas 12 telas testadas.
- **Espaço no aparelho:** os dados de exemplo ocupam cerca de 135 KB. O limite do navegador (cerca de 5 MB) só pesa com muitas fotos, e o banco resolve isso.

### 8.6 Saúde do código

- **326 testes passando**, regras separadas das telas, dinheiro em centavos: uma base boa para o banco.
- O arquivo que guarda o estado do app tem **1.914 linhas**. Na fase do banco, vale dividir por área (cliente, loja, entregador e dono), para ficar mais fácil mexer numa área sem quebrar outra.
- Dos **46 componentes prontos** que vieram com o modelo do Lovable, as telas usam **só 2** (as janelas de confirmação e as perguntas da Ajuda). Os outros não deixam o app mais pesado (só entra no app o que é usado). Dá para limpar depois, sem pressa.

---

## 9. Prioridades (minha sugestão)

| Quando                            | O que                                                                                                                                                                                                                                                                       |
| --------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Agora, sem banco (versão 6)**   | Pix dos amigos (Caminho A); cancelar pedido depois de aceito; confirmar sem código; pedido parado; abrir e fechar pelo horário; convite e pedido para entrar; acertar os 3 textos do plano. Se as primeiras lojas forem de comida pronta: opções do item e taxa por bairro. |
| **Banco (quando você mandar)**    | Decisões A a D; fases B1 a B6; limpeza dos exemplos; celular confirmado; avisos com o app fechado; banco de teste e banco de verdade.                                                                                                                                       |
| **Logo depois do banco**          | n8n com 3 fluxos; uma loja piloto de verdade; Play Store.                                                                                                                                                                                                                   |
| **Antes de abrir para o público** | Advogado, contador, contrato da loja, contato do responsável pelos dados, impressora de verdade, teste no Android.                                                                                                                                                          |
| **Depois**                        | Pagamento online (com a divisão automática entre loja, entregador e Zupt); retirar no balcão; pedido agendado; gorjeta; funcionários da loja; App Store.                                                                                                                    |

---

## 10. Decisões do dono (com a minha recomendação)

| #   | Decisão                                                       | Minha recomendação                                                            |
| --- | ------------------------------------------------------------- | ----------------------------------------------------------------------------- |
| 1   | Pix dos amigos: Caminho A ou B (seção 3)                      | **A**: o Rache a conta vira uma calculadora e a loja recebe o total           |
| 2   | Quais ajustes da seção 4.1 entram na versão 6                 | **Todos os 7**                                                                |
| 3   | Opções do item e taxa por bairro (seção 4.2): agora ou depois | **Agora**, se as primeiras lojas forem de comida pronta; senão, depois        |
| 4   | Retirar no balcão, gorjeta e pedido agendado (seção 4.2)      | **Depois** do banco                                                           |
| 5   | Onde fica o banco (decisão A)                                 | **Supabase no seu nome**, ligado ao Lovable                                   |
| 6   | Como ficam as contas (decisão B)                              | **Uma conta por pessoa, com papéis**; cada área com o seu Entrar e o seu Sair |
| 7   | Confirmar o celular (decisão C)                               | **Sim**: sempre para o entregador; para o cliente, no primeiro pedido         |
| 8   | n8n                                                           | **Sim, depois do banco**, começando pelo n8n Cloud com 3 fluxos               |

---

## 11. Fontes (pesquisa de 20/12/2026)

- n8n, licença (perguntas frequentes): https://docs.n8n.io/n8n-community-license/community-license/license-faq
- n8n, preços: https://n8n.io/pricing
- n8n, integração do Supabase com o WhatsApp Business Cloud: https://n8n.io/integrations/supabase/and/whatsapp-business-cloud/
- n8n, gatilho do WhatsApp: https://docs.n8n.io/integrations/builtin/trigger-nodes/n8n-nodes-base.whatsappTrigger/
- Requisitos para instalar o n8n num servidor: https://www.hostinger.com/tutorials/n8n-vps-requirements e https://www.dreamhost.com/blog/n8n-self-hosted/
- WhatsApp Business Platform, preços (Meta): https://developers.facebook.com/docs/whatsapp/pricing
- Mudanças de preço do WhatsApp em 2026: https://support.kommo.com/docs/updated-pricing-rules-for-whatsapp-business e https://zenvia.movidesk.com/kb/en/article/600343/frequently-asked-questions-new-whatsapp-business-pricing-rules-2
- Preço por mensagem no Brasil (site de terceiros): https://www.useinvent.com/whatsapp-pricing/brazil
- Lovable Cloud: https://docs.lovable.dev/integrations/cloud e https://docs.lovable.dev/features/usage-and-costs
- Lovable Cloud ou Supabase próprio (Supabase): https://supabase.com/docs/guides/troubleshooting/identify-lovable-cloud-or-supabase-backend e https://supabase.com/docs/guides/troubleshooting/cant-access-supabase-project-lovable-cloud
- Supabase, preços: https://supabase.com/pricing

---

## 12. Anexo técnico (para quando virar plano)

- **Tabelas sugeridas (Postgres no Supabase):** `profiles`, `user_roles`, `addresses`, `favorites`, `notices`, `stores`, `store_hours`, `store_payment_methods`, `sections`, `items`, `orders`, `order_items`, `order_events`, `order_split_people`, `messages`, `problem_reports`, `ratings`, `rating_removals`, `couriers`, `store_couriers`, `courier_calls`, `courier_payments`, `commissions`, `ledger_entries`, `owner_settings`; um bucket de fotos no Storage.
- **Segurança:** RLS em todas as tabelas, por papel (`user_roles`) e por dono da loja. O código de entrega fica fora do alcance da loja e do entregador (tabela própria, lida só pela função que confere o código). O pedido é criado por uma função (RPC) que recalcula os preços. A mudança de etapa passa por uma função com a mesma tabela de `canMove` de `src/lib/orders.ts`. "Peguei o pedido" vira um update condicional (só se ainda não tiver entregador). Número do pedido por sequência e `now()` do banco no lugar de `new Date()`.
- **Ao vivo:** Realtime nas tabelas de pedidos, chamados, mensagens e avisos (hoje, o evento `storage` entre abas faz esse papel).
- **Agendados:** `pg_cron` para o fechamento das comissões e para o aviso de pedido parado.
- **Push:** Web Push pelo `public/sw.js` do app instalável, com as chaves guardadas como segredo no servidor.
- **Estado:** o `AppProvider` (1.914 linhas) dividido por área, com as mesmas funções de hoje, trocando o `localStorage` por chamadas ao banco; as regras de `src/lib` continuam puras e testadas.
- **n8n:** Database Webhook do Supabase (ou uma Edge Function) chamando o webhook do n8n com um segredo no cabeçalho; nó do WhatsApp Business Cloud com o número da Zupt.
- **Regras do repositório que continuam valendo:** a estrutura do banco é mudada pelo Lovable (`AGENTS.md`); nada de segredos no repositório; `supabase/migrations` e `drizzle/` não são editados à mão.
