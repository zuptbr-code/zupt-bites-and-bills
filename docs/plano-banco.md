# Plano do banco de dados do Zupt

> **O que é este arquivo:** o plano para colocar o banco de dados no Zupt, pedido pelo dono em 21/12/2026: "um plano para gente colocar o banco de dados nele, já visando essas ferramentas… e também um plano para terminar, deixar ele funcional no banco de dados só. Aí depois a gente faz a parte de segurança… isso daí tem que ser uma regra". As decisões estão na seção 17 da [fonte da verdade](fonte-da-verdade.md) (versão 7). **Nada do banco começa sem o "pode seguir" do dono.**

## 1. Resumo em 1 minuto

- **Ferramentas:** **Supabase** (o banco, numa conta no nome do dono, só do Zupt), **GitHub** (o código, como hoje) e **Lovable** (cria as tabelas do banco e publica o app). O **n8n não é preciso** para o sistema funcionar (seção 4).
- **Regra do dono:** primeiro o banco **funcionando por completo**, testado só pelo dono, com dados de teste. A **segurança é a última fase**, antes de qualquer cliente, loja ou entregador de verdade.
- **Caminho mais rápido:** **um banco só por enquanto** (o de teste); as regras do app (os 416 testes) **não mudam**; muda só **onde os dados ficam**; **7 etapas** até o sistema funcionar no banco (seção 6).
- **Sem erros:** cada etapa com o mesmo ciclo de hoje (plano, código, testes, build, teste no navegador com as quatro áreas e o seu "pode seguir"). Em todas as etapas o app continua funcionando inteiro: o que ainda não foi para o banco continua no aparelho até a etapa dele.

## 2. A regra do dono: segurança no final

**Regra (21/12/2026):** o banco entra em etapas até o Zupt ficar **todo funcional**. Enquanto isso, **só o dono testa**, com **dados de teste**. A **parte de segurança é a última fase**, e nenhum usuário de verdade entra antes dela.

**Três cuidados que valem desde o primeiro dia.** Não são a fase de segurança e não atrasam nada, mas evitam erros que não têm volta:

1. **Nenhuma chave secreta no app nem no GitHub.** O histórico do GitHub não pode ser reescrito (regra 6 do dono, por causa do Lovable): uma chave que entra lá fica lá para sempre. As chaves ficam nos Segredos do Lovable e do Supabase. A "chave pública" do Supabase (a que o app usa) pode ficar no app; a "chave secreta" (service role) nunca.
2. **Só dados de teste.** O endereço do app é público. Até a fase de segurança, ninguém de verdade usa o app, e ninguém digita dados reais (CPF, cartão, endereço de cliente de verdade).
3. **Cada tabela já nasce dizendo de quem é cada coisa** (de qual loja, de qual cliente, de qual entregador). Isso não é a trava; é só a anotação. Com ela, a fase de segurança é **ligar as travas**, sem refazer o banco.

O que **fica para a fase de segurança** está na seção 7.

## 3. As ferramentas e o papel de cada uma

| Ferramenta   | Para quê                                                                                                                                                                                                                                                   | Quem mexe                                               |
| ------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------- |
| **Supabase** | O banco: guarda contas, lojas, itens, pedidos, entregadores e o dinheiro da Zupt. Também faz o "entrar" (e-mail e senha, Google), guarda as fotos, manda o pedido **ao vivo** para os outros aparelhos e roda as **tarefas agendadas** (fechamento do mês) | O Lovable cria as tabelas; o app lê e grava             |
| **GitHub**   | O código do app, como hoje. O Lovable e o Claude trabalham no mesmo repositório                                                                                                                                                                            | Claude (código do app e testes); Lovable (tabelas)      |
| **Lovable**  | Liga o Supabase ao app, **cria e muda as tabelas** (regra do `AGENTS.md`) e publica o app                                                                                                                                                                  | O dono cola no Lovable o texto que o Claude preparar    |
| **n8n**      | **Opcional.** Avisos e automações: WhatsApp, resumo do dia, alertas. **Não guarda dados e não decide nada** (seção 4)                                                                                                                                      | O dono monta os fluxos (com ajuda), depois da segurança |

**Como cada etapa anda (sempre igual, para não errar):**

1. O Claude escreve o plano da etapa na fonte da verdade e prepara **um texto para o Lovable** só com as tabelas daquela etapa, com a "proteção do core" (o que já funciona e não pode mudar). Um texto por vez.
2. O dono cola o texto no Lovable. O Lovable cria as tabelas e manda para o GitHub.
3. O Claude confere no GitHub se as tabelas ficaram como o plano diz. Se não, prepara a correção para o Lovable.
4. O Claude liga as telas ao banco, usando as mesmas regras de `src/lib`, e roda os testes, o build e o teste no navegador, com as quatro áreas em aparelhos separados.
5. Merge na `main`; o Lovable recebe; o dono testa pelo celular e dá o "pode seguir".

O Claude **não muda o banco por fora do Lovable** e só olha o projeto do Supabase do Zupt. Nunca os do Vanzeiro.

## 4. O n8n: é preciso?

**Não é preciso para o Zupt funcionar.** Tudo o que o sistema precisa fazer (pedido, etapas, pedido ao vivo na loja e no entregador, quem pega primeiro, fechamento do mês) fica **no Supabase**. Se o n8n parar, o app continua funcionando.

**Onde ele ajuda:** avisos que o dono quer mudar sozinho, arrastando caixinhas, sem programador:

- WhatsApp para a loja quando entra pedido, e para o cliente nas etapas (o plano do [WhatsApp](whatsapp.md));
- resumo do dia para o dono;
- alerta de pedido parado ou de avaliação ruim;
- cópia do financeiro numa planilha.

**Minha recomendação:**

- **Não usar o n8n nas etapas do banco.** Uma peça a menos deixa o caminho mais rápido e com menos chance de erro.
- **Usar o n8n depois da segurança**, junto com o WhatsApp oficial: começar pelo n8n na nuvem (plano Starter, cerca de 20 € por mês na pesquisa de 20/12/2026; confira antes de contratar) com 3 fluxos. O banco já fica pronto para ele: o Supabase avisa o n8n a cada novidade, sem refazer nada.
- **As regras de dinheiro e de pedido nunca vão para o n8n.** Ficam no banco.

**Para ganhar tempo:** a parte do WhatsApp que mais demora não é o código, e sim a **verificação da empresa na Meta** e a aprovação das mensagens. Se o dono quiser WhatsApp no lançamento, pode começar isso **já, em paralelo**: um número de celular só da Zupt (fora do WhatsApp comum) e a conta Meta Business da empresa.

**Mudança de decisão:** em 20/12/2026, o dono tinha decidido que o n8n não entrava (fonte da verdade, 16.1). Em 21/12/2026, disse que pretende usar. Pela recomendação acima, ele entra como **opcional, depois da segurança**, se o dono confirmar.

## 5. As decisões, com o caminho mais rápido

| #   | Decisão                        | Recomendação (mais rápida e sem retrabalho)                                                                                                                                                                                           |
| --- | ------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| A   | Onde fica o banco              | **Supabase no nome do dono**, numa **organização só do Zupt** (separada do Vanzeiro, até na cobrança), região **São Paulo**. Ligado ao Lovable do Zupt                                                                                |
| B   | Banco de teste e de verdade    | **Agora, só o de teste.** O de verdade nasce **limpo na fase de segurança**, já com as travas, e só recebe lojas e clientes reais                                                                                                     |
| C   | Contas                         | **Uma conta por pessoa, com papéis** (cliente, loja, entregador, dono). Cada área continua com o seu Entrar e o seu Sair, como hoje                                                                                                   |
| D   | Confirmar o celular por código | **Na fase de segurança** (é proteção contra trote e tem custo por mensagem). Até lá, o celular é só digitado                                                                                                                          |
| E   | Área de atendimento            | **Começar numa cidade só**, como hoje. Lojas de mais de uma cidade ficam para depois do lançamento                                                                                                                                    |
| F   | Plano do Supabase              | **Grátis para testar** (o projeto pausa depois de uma semana sem uso; é só reativar). **Pago no lançamento** (cerca de US$ 25 por mês na pesquisa de 20/12/2026; confira antes de contratar), que não pausa e tem cópias de segurança |
| G   | Dados de teste                 | As **mesmas lojas, itens e pedidos de exemplo de hoje** vão para o banco de teste, com as contas de exemplo (marina@, loja@, dono@ e entregador@exemplo.com) virando **contas de verdade só no banco de teste**                       |

**Atenção ao criar o banco:**

- **Lovable Cloud desligado.** Antes de ligar o Supabase, confira no Lovable do Zupt que o "Lovable Cloud" **não** está ligado. Se o Lovable oferecer para ligar o Cloud, **não aceite**: escolha ligar o **Supabase**. Pelo que sei, com o Cloud ligado o projeto não passa para um Supabase próprio depois. Confira na tela do Lovable antes de clicar.
- **Limite do plano grátis.** O plano grátis do Supabase tem um limite de projetos ativos por pessoa. Se ele não deixar criar o do Zupt, a saída é a organização do Zupt no plano pago, ou uma conta separada. **Nunca pausar, apagar ou reaproveitar um projeto do Vanzeiro.**

## 6. As etapas até o Zupt funcionar no banco

O que **continua no aparelho** (não precisa de banco): a sacola antes de fazer o pedido, a observação de cada item, as buscas recentes, a forma de pagamento escolhida, a conta rachada antes do pedido e a impressora da loja.

| Etapa | Fase                          | O que entra no banco                                                                                                                                                                                                                                                  | Como o dono testa                                                                                         |
| ----- | ----------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------- |
| 48    | **B0 — Ligar**                | O dono cria o Supabase do Zupt e liga no Lovable (seção 5). As regras do repositório (`CLAUDE.md` e `AGENTS.md`) passam a dizer "banco Supabase do Zupt". **Nenhuma tela muda**                                                                                       | O app abre igual                                                                                          |
| 49    | **B1 — Contas**               | Entrar de verdade (e-mail e senha, Google, "Esqueci a senha" por e-mail), os papéis, o perfil, os endereços, as lojas favoritas, os avisos e o aceite do WhatsApp com a data                                                                                          | Criar conta, entrar em outro aparelho e ver os mesmos endereços                                           |
| 50    | **B2 — Lojas e cardápio**     | Lojas, cadastro e aprovação pelo dono, horário, abrir e fechar, formas de pagamento, entrega e taxa por bairro, seções, itens com opções e peso, **fotos no Supabase**, escolhas do WhatsApp da loja                                                                  | Mudar um preço no Painel da loja e ver no celular do cliente                                              |
| 51    | **B3 — Pedidos ao vivo**      | Pedido com os preços do dia, número do pedido dado pelo banco, código de entrega, cada etapa com **data e hora completas** do servidor, recusar e cancelar com motivo, conversa, problemas, conta rachada, **pedido chegando na hora** na loja, pedido parado         | Fazer o pedido no celular e ver chegar no Painel da loja, em outro aparelho, na hora                      |
| 52    | **B4 — Entregadores**         | Conta do entregador, convites e pedidos para entrar, "Disponível", chamados, **quem pega primeiro leva** (mesmo com dois tocando juntos), ganhos e pagamentos                                                                                                         | Dois celulares de entregador tocando em "Peguei" juntos: só um leva                                       |
| 53    | **B5 — Dinheiro e notas**     | Regra geral e regras por loja, teste grátis, mensalidade, porcentagem de cada pedido, **fechamento do mês sozinho** (tarefa agendada), "Avisar que paguei", lançamentos, configurações, avaliações e notas tiradas                                                    | Conferir que o Painel da Zupt e o Financeiro da loja batem ao centavo                                     |
| 54    | **B6 — Acabamento funcional** | **Aviso com o app fechado** (loja e entregador), "Carregando…" e "Sem internet / Tentar de novo" em todas as telas, listas grandes por período, "Recomeçar com os dados de exemplo" vira "recarregar os dados de teste", e sai tudo o que ainda estava só no aparelho | As quatro áreas em quatro aparelhos, o dia inteiro de pedidos de teste. **Fim: o Zupt funciona no banco** |

Cada etapa tem o seu "Como testar" no checklist, e a regra de sempre: **uma por vez, com o "pode seguir" do dono.**

## 7. Depois: a fase de segurança (antes de qualquer usuário de verdade)

Só começa com o sistema funcionando (Etapa 54) e o "pode seguir" do dono. É a última fase antes do lançamento.

| Parte                               | O que faz                                                                                                                                                                                                                                                               |
| ----------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **S1 — Cada um vê só o seu**        | As travas do banco por papel: o cliente só vê os pedidos dele; a loja, só os dela; o entregador, só as entregas dele; o dono da Zupt, o que precisa para o suporte e o financeiro (a tabela "Quem vê o quê" da [análise geral](analise-geral.md), seção 6.4)            |
| **S2 — O servidor confere**         | O servidor refaz o preço do pedido (o cliente não muda o preço no celular), confere quem pode mudar cada etapa, esconde o código de entrega da loja e do entregador, confere as avaliações (uma por pedido, até 7 dias) e os pagamentos                                 |
| **S3 — Celular e trote**            | Celular confirmado por código (sempre para o entregador; para o cliente, no primeiro pedido) e limite de tentativas contra trote                                                                                                                                        |
| **S4 — Lei de dados (LGPD)**        | Excluir a conta de verdade (guardando só o que a lei manda), o aceite do WhatsApp com data, o contato do responsável pelos dados e a revisão do advogado (pendências do checklist)                                                                                      |
| **S5 — Banco de verdade e revisão** | Criar o **banco de verdade, limpo**, com as travas; sair o "faz de conta" (contas e lojas de exemplo, caixas "Para testar"); cópias de segurança; os avisos de segurança do Supabase zerados; conferência das chaves. Só então entram as lojas e os clientes de verdade |

## 8. Depois da segurança: lançamento

Na ordem que o dono escolher, cada um com a sua etapa:

- **Loja piloto de verdade** (uma loja, poucos dias).
- **n8n e WhatsApp oficial** (seção 4), se o dono confirmar.
- **Pagamento pelo app com o Mercado Pago** (o plano de [pagamentos](pagamentos.md)): depois da segurança, porque é dinheiro de verdade.
- **Play Store** (o app instalável já existe).

## 9. Quanto custa para testar (pesquisas de 20 e 21/12/2026; confira antes de contratar)

| Item                   | Durante os testes                    | No lançamento                                       |
| ---------------------- | ------------------------------------ | --------------------------------------------------- |
| Supabase               | Grátis                               | Cerca de US$ 25 por mês (plano pago)                |
| GitHub                 | Grátis (como hoje)                   | Grátis                                              |
| Lovable                | O plano que o dono já usa            | O mesmo                                             |
| n8n                    | Nada (não entra nas etapas do banco) | Cerca de 20 € por mês, se usar (opcional)           |
| WhatsApp oficial       | Nada                                 | Por mensagem (cerca de R$ 0,035 por aviso), se usar |
| Código do celular (S3) | Nada                                 | Um valor pequeno por código enviado                 |

## 10. Anexo técnico (para quem for programar)

- **Tabelas (Postgres no Supabase), por etapa:**
  - B1: `profiles`, `user_roles`, `addresses`, `favorites`, `notices` (com o aceite do WhatsApp e a data).
  - B2: `stores`, `store_hours`, `store_payment_methods`, `store_district_fees`, `sections`, `items` (com `options` em JSON e `weight_step`), `store_whatsapp`; bucket de fotos no Storage.
  - B3: `orders` (número por sequência, `created_at` do banco), `order_items` (preços e opções congelados, `grams` e `kg_cents`), `order_events` (etapa, quem e quando, motivo), `order_codes` (código de entrega, em tabela própria desde já), `messages`, `problem_reports`, `order_split_people`.
  - B4: `couriers`, `store_couriers` (um vínculo por loja e entregador), `courier_calls`, `courier_payments`.
  - B5: `billing_general`, `billing_store_rules`, `commissions`, `ledger_entries`, `owner_settings`, `ratings`, `rating_removals`; `pg_cron` para o fechamento do mês.
- **Dono de cada linha desde a B1** (cuidado 3 da seção 2): `user_id`, `store_id` ou `courier_id` em toda tabela, para as travas (RLS) da S1 serem só políticas novas.
- **Antes da segurança:** as tabelas ficam com políticas simples (quem entrou lê e grava); o app filtra o que cada um vê. Os avisos de segurança do Supabase vão aparecer e são esperados até a S1.
- **Ao vivo:** Realtime nas tabelas de pedidos, eventos, chamados, mensagens e avisos (hoje, o evento `storage` entre abas faz esse papel).
- **Número do pedido e hora:** sequência e `now()` do banco no lugar de `nextOrderNumber` e `new Date()`. "Peguei o pedido" como update condicional (só se ainda não tiver entregador): é funcionamento, não segurança, e entra na B4.
- **Estado:** o `AppProvider` troca o `localStorage` pelo banco **fatia por fatia**, uma etapa por vez; as funções que as telas usam continuam com o mesmo nome; as regras de `src/lib` continuam puras e com os mesmos testes. `STATE_VERSION` sobe quando uma fatia sai do aparelho.
- **Regras do repositório que continuam:** o Lovable muda a estrutura do banco (`supabase/migrations` não é editado à mão); arquivos gerados não são editados; segredos só nos Segredos do Lovable e do Supabase; nada de reescrever o histórico.
- **n8n (depois da segurança):** Database Webhook do Supabase chamando o webhook do n8n com um segredo no cabeçalho; nó do WhatsApp Business Cloud com o número da Zupt; as mensagens de `src/lib/whatsapp.ts`.
