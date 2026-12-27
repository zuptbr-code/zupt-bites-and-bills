# Zupt — Fonte da verdade do fechamento

> **Este arquivo manda no fechamento.** Criado em 23/12/2026, a pedido do dono: "a gente vai fazer uma mega análise (…) uma outra fonte da verdade (…) você vai entrar no modo automático (…) Cada etapa você faz um teste, vê certinho se deu tudo certo, se não teve erro, e você corrige. Então você não vai depender de mim para nada". E também: "eu não quero ideia nova (…) Eu quero só deixar esse sistema 100% redondo para já começar a usar."
>
> **A fonte da verdade antiga** ([`fonte-da-verdade.md`](fonte-da-verdade.md)) não é mais o plano. Ela continua sendo o **manual** de como o app funciona: telas, botões e regras. Nada do que o app faz muda por este arquivo.
>
> **Regra deste arquivo:** ele só ganha marcações `[x]` e anotações com data. Nunca é apagado nem reescrito do zero.

## 1. O modo automático (decisão do dono, 23/12/2026)

- **As etapas seguem uma atrás da outra**, na ordem da seção 4, sem esperar o "pode seguir" do dono. Esta decisão vale só para as etapas deste arquivo.
- **Uma pausa de 1 minuto** entre o fim de uma etapa e o começo da próxima.
- **Nenhuma ideia nova.** Só entra o que a análise achou de errado ou de desencontrado e o que faltava do plano. Uma ideia que aparecer vai para a seção 12 da fonte da verdade antiga e **não é feita**.
- **Cada etapa:**
  1. puxar a `main` e ler este arquivo;
  2. criar a branch `fechamento-N`;
  3. fazer a mudança;
  4. testar:
     - `bun run test` e `bun run build` passando;
     - o app aberto no navegador, no banco de teste;
     - no banco, a mudança vai **primeiro para o banco de teste**, com os testes do banco, e só depois para o banco de verdade;
  5. conferir que não teve erro e corrigir o que aparecer;
  6. marcar aqui, no checklist e na contraprova, com a data;
  7. juntar na `main`.
- **Se algo não der certo:** corrigir. Se não der para corrigir sem risco, a etapa é desfeita (sem reescrever o histórico) e vai para "Espera o dono" (seção 5), explicada em português simples.
- **O banco de verdade nunca perde dados:** nada é apagado nem renomeado nele. A loja Curto Burguer, as contas e o pedido 1043 continuam como estão.
- **O app publicado só muda quando o dono clicar em Publicar no Lovable.** O que é do banco vale na hora; o que é do app espera a publicação.
- **O que nunca muda:**
  - o Vanzeiro não é tocado;
  - o Claude não usa o Lovable;
  - nenhuma chave secreta no app, no GitHub ou no chat;
  - nada é pago e o Claude não cria conta em serviço nenhum;
  - cores, fonte e logo (`ZuptLogo`) iguais;
  - o banco de teste continua com os exemplos, as contas de exemplo (senha 123456), o "Para testar" e o "Recarregar dados de teste".

## 2. A análise (23/12/2026)

| O que foi conferido                 | Como                                                                                                                   | Resultado                                                                                                                                                                                                                                                                            |
| ----------------------------------- | ---------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| O código                            | verificação dos tipos, verificação do código, 557 testes e build                                                       | sem erro (só os 7 avisos de sempre, que não aparecem no app)                                                                                                                                                                                                                         |
| Os dois bancos, lado a lado         | tabelas, colunas, regras de quem vê o quê, funções, gatilhos, avisos ao vivo, pastas de fotos e extensões              | iguais: 29 tabelas, 189 colunas, 59 regras, 53 funções, 26 gatilhos; as mesmas 22 mudanças nos dois                                                                                                                                                                                  |
| Os avisos de segurança do Supabase  | os dois bancos                                                                                                         | só "senha vazada" nos dois (some só no plano pago)                                                                                                                                                                                                                                   |
| Os avisos de desempenho do Supabase | os dois bancos                                                                                                         | 20 no banco de teste e 23 no de verdade (nenhum é erro; ver a Etapa 5)                                                                                                                                                                                                               |
| Todas as telas das quatro áreas     | 145 aberturas no navegador, no banco de teste: celular (390 px), computador (loja e Zupt), sem conta e endereço errado | nenhuma tela quebrada, nada saindo para o lado, nada parado em "Carregando…"                                                                                                                                                                                                         |
| Os caminhos completos               | 11 roteiros com aparelhos separados (cliente, loja, entregador e Zupt), no banco de teste                              | tudo certo: pedido do começo ao fim, conversa, cancelar, problema com foto, dois pedidos juntos, dois entregadores no mesmo chamado, código errado e certo, as três notas, dinheiro e cobrança, avisos, sem internet, travas, servidor conferindo, celular por código e lei de dados |
| Os testes do banco                  | `supabase/tests`: travas, servidor, lei de dados, celular e código pelo WhatsApp                                       | 154 de 154                                                                                                                                                                                                                                                                           |

**O que a análise achou (vira as etapas da seção 4):**

1. **O link de uma loja no endereço publicado** mostra "Loja \| Zupt" na aba e na prévia do WhatsApp, sem a descrição, e pede ao Google para não guardar a página. É o "achado para depois" da Etapa F1 (contraprova, 22/12/2026). O mesmo vale para o link de um item e para "Sobre a loja".
2. **A função que confere o pedido** está numa versão mais velha no banco de teste do que no banco de verdade. O banco de verdade já tem a versão de hoje.
3. **O banco de verdade dá mais permissões** às contas do app do que o banco de teste. Hoje isso não muda nada, porque as travas de quem vê o quê seguram tudo, mas os dois bancos devem ser iguais.
4. **Documentos desencontrados:** o checklist ainda mostra a finalização como "aguardando", e as Etapas 57 a 59 ainda mostram como "espera o dono" o que a finalização já resolveu.
5. **Os avisos de desempenho do Supabase:** 4 ligações entre tabelas sem índice e 13 regras que releem a conta a cada linha.
6. **Um comentário fora do lugar** no código das contas (`src/lib/auth.ts`). Não muda nada no app.

**O que foi conferido e está certo (não muda):**

- "Peguei o pedido" é o nome do botão do entregador, como no plano;
- a nota do entregador para a loja só a Zupt vê (seção 15.8);
- a janela "Parabéns" da loja aprovada aparece uma vez em cada aparelho (versão 7.27);
- dois entregadores tocando "Peguei o pedido" juntos: só um leva, e o outro vê "Outro entregador já pegou este pedido.";
- o celular de uma conta não confirma outra conta (aparece o aviso).

## 3. Situação

| Etapa | Nome                                                          | Situação                             |
| ----- | ------------------------------------------------------------- | ------------------------------------ |
| 1     | Documentos em dia                                             | feita em 23/12/2026                  |
| 2     | A mesma função do pedido nos dois bancos                      | feita em 23/12/2026 (já eram iguais) |
| 3     | O nome da loja no link                                        | feita e publicada em 23/12/2026      |
| 4     | As permissões do banco de verdade iguais às do banco de teste | feita em 23/12/2026                  |
| 5     | Os avisos de desempenho do Supabase                           | feita em 23/12/2026                  |
| 6     | Conferência final e o relatório para o dono                   | feita em 23/12/2026                  |

## 4. As etapas

### Etapa 1 — Documentos em dia (achado 4)

- [x] **Checklist:**
  - a finalização como a contraprova mostra: D1 a D8, F0 a F5 feitas, F6 e F7 em parte;
  - nas Etapas 57 a 59, o que a finalização resolveu: código do celular pelo WhatsApp (F4), e-mail pelo Gmail da Zupt (F3), caixinha "Não sou um robô" (F3), contato dos dados (F5) e banco de verdade (F3);
  - a tabela "Situação" com as etapas de hoje;
  - "Pendências do dono" com o que já foi feito.
- [x] **Contraprova (F7):**
  - "Os avisos de segurança do Supabase: só 'senha vazada'": conferido em 23/12/2026 nos dois bancos;
  - "Na prévia (banco de teste): as quatro áreas, em aparelhos separados": feito pelo Claude em 23/12/2026, no navegador, com aparelhos separados.
- [x] **Teste das travas** (`supabase/tests/travas.sql`): dizer no começo do arquivo que ele roda depois do "Recarregar dados de teste", porque usa o último pedido de exemplo.

### Etapa 2 — A mesma função do pedido nos dois bancos (achado 2)

- [x] Mandar para o banco de teste a mesma função `pedido` que está no banco de verdade (montada do código de hoje). Conferido em 23/12/2026: não precisou. O Supabase não criou versão nova, porque o banco de teste já tinha exatamente a mesma função.
- [x] Conferir que as duas são iguais. Conferido em 23/12/2026, byte por byte: as duas só diferem no nome interno que o Supabase dá a cada publicação (o código do projeto e o número da versão: 2 no teste, 1 no de verdade). A análise tinha comparado só esse número e se enganou: o achado 2 não era um defeito. A função `avisos` também é a mesma nos dois.
- [x] Testar no banco de teste: o teste do servidor (`servidor.sql`) e os roteiros do pedido no navegador. Em 23/12/2026: `servidor.sql` 51 de 51; o pedido do começo ao fim com as três notas, no navegador, tudo certo.

### Etapa 3 — O nome da loja no link (achados 1 e 6)

- [x] No endereço publicado, o link de uma loja, de um item e de "Sobre a loja" mostra o nome certo na aba e na prévia do WhatsApp, com a descrição, e o Google pode guardar a página. Feito em 23/12/2026 (`src/lib/link-da-loja.ts`); conferido com o app montado como no endereço publicado: "Curto Burguer | Zupt", "X-Salada completo | Curto Burguer | Zupt" e "Sobre a Curto Burguer | Zupt".
  - Para o Claude: o servidor do app lê o nome da loja (e do item) no banco do endereço, só com a chave pública, e só das lojas que o cliente já vê. Se o banco demorar mais de 2 segundos ou falhar, a página abre como hoje.
- [x] Na prévia e no computador (banco de teste), tudo continua igual. Conferido em 23/12/2026: as lojas de exemplo com o nome certo; loja que não existe, não aprovada ou sem itens continua "Loja | Zupt", sem o Google guardar; dentro do app, o título muda como antes.
- [x] O comentário do `src/lib/auth.ts` volta para o lugar certo.
- [x] Testes novos, build e o app aberto no navegador nos dois jeitos (banco de teste e como no endereço publicado). Em 23/12/2026: 14 testes novos (`src/test/link-da-loja.test.ts`); no navegador, o link aberto direto e dentro do app, sem erro; o app montado respondendo como o endereço publicado (banco de verdade, só leitura) e como a prévia (banco de teste).
- [ ] **Espera o dono:** publicar no Lovable para valer no endereço publicado.

### Etapa 4 — As permissões do banco de verdade iguais às do banco de teste (achado 3)

- [x] Tirar do banco de verdade só as permissões que o banco de teste não tem (nas tabelas e nas que valem para tabelas novas). Nenhum dado muda. Feito em 23/12/2026 (`supabase/migrations/20261223050000_permissoes_iguais_nos_dois_bancos.sql`): saíram 286 permissões que só o banco de verdade tinha (o projeto dele foi criado com o acesso automático do Supabase às tabelas novas); aplicado primeiro no banco de teste, onde nada mudou. No banco de verdade, as lojas, os itens, o pedido, as contas e os celulares dos avisos continuam todos lá.
- [x] Conferir que as permissões dos dois bancos ficam iguais. Conferido em 23/12/2026 com `supabase/banco-de-verdade/comparar-permissoes.sql`: 1295 permissões, iguais nos dois. Antes, conferido um por um que tudo o que o app e as funções do servidor usam está no banco de teste.
- [x] Conferir no banco de verdade que quem abre o app ainda vê as lojas aprovadas. Conferido em 23/12/2026: o visitante vê a Curto Burguer e o item dela, a hora do servidor e o título do link; não vê mais os perfis (antes a trava escondia; agora nem chega a ler). A conta da loja vê a loja, o item, o pedido 1043 e o entregador, e pode gravar itens e pedidos; as funções do servidor leem o que precisam. Avisos de segurança do Supabase: só o da senha vazada, nos dois.
- [x] Guardar a mudança no GitHub, junto do roteiro do banco de verdade (a mudança fica em `supabase/migrations`, que o roteiro aplica toda; a comparação, em `supabase/banco-de-verdade`).

### Etapa 5 — Os avisos de desempenho do Supabase (achado 5)

- [x] As 4 ligações entre tabelas ganham índice, nos dois bancos. Feito em 23/12/2026 (`supabase/migrations/20261223060000_avisos_de_desempenho.sql`).
- [x] As 13 regras passam a ler a conta uma vez só (mesmo sentido, escrito do jeito que o Supabase recomenda), nos dois bancos. Conferido em 23/12/2026 nos dois: das 59 regras, só essas 13 mudaram, e cada uma só no `auth.uid()` que virou `(select auth.uid())`; as regras ficaram iguais nos dois bancos.
- [x] Primeiro no banco de teste, com os 154 testes do banco e os roteiros no navegador; só depois no banco de verdade, e só se tudo passar. Em 23/12/2026, no banco de teste: 154 de 154 (travas 50, servidor 51, lei de dados 25, celular 17, código pelo WhatsApp 11) e os roteiros no navegador certos (cardápio, loja nova aprovada, abrir e fechar, favoritas em dois aparelhos, pedido completo com avisos e conversa, travas por conta, as três notas). Depois no banco de verdade, sem mudar nenhum dado: o visitante vê a loja, a conta da loja vê o que precisa, as funções do servidor leem o que usam, as permissões continuam iguais nos dois. Avisos de desempenho: os 13 das regras e os 4 dos índices sumiram nos dois bancos.
- [x] Os 3 avisos de "duas regras para a mesma coisa" e os índices ainda sem uso no banco de verdade ficam como estão: não pesam no tamanho do piloto, e mudar exigiria reescrever regras que estão certas. (Os 4 índices novos também aparecem como "sem uso" até o banco ter movimento; no banco de teste, só um ainda não foi usado.)

### Etapa 6 — Conferência final e o relatório para o dono

- [x] Tudo de novo: testes, build, as telas das quatro áreas, os roteiros no navegador e os testes do banco. Em 23/12/2026, no banco de teste: 571 testes, build, tipos e verificação do código (só os 7 avisos de sempre, que não mudam nada para quem usa); 145 aberturas de tela nas quatro áreas, no celular e no computador (nada quebrado, nada parado em "Carregando", nada passando da tela); 13 roteiros no navegador com 169 conferências (cardápio e lojas, pedido ao vivo, entregadores, dinheiro, acabamento, travas, servidor, celular por código, lei de dados, as três notas, o link da loja) e a corrida de dois entregadores no mesmo pedido; e os 154 testes do banco. Três roteiros antigos de teste do Claude precisaram rodar na ordem certa ou com os dados recarregados; o app não precisou de mudança.
- [x] Os dois bancos lado a lado de novo, e os avisos do Supabase. Em 23/12/2026: iguais em 29 tabelas, 189 colunas, 59 regras, 53 funções, 26 gatilhos, 16 tabelas ao vivo, 2 pastas de fotos, 6 extensões, 1295 permissões e nas duas funções do servidor. Diferem só no que deve: qual é o banco de teste, para onde vão os avisos, a configuração do Entrar (Google, e-mail da Zupt, caixinha do robô, senha mais forte) e a mudança que montou o banco de verdade. Avisos de segurança: só o da senha vazada (plano pago), nos dois. Avisos de desempenho: só os que ficam pela Etapa 5 (as 3 regras duplas, nos dois, e índices ainda sem uso: 7 no banco de verdade, que ainda quase não tem pedidos, e 1 no de teste). A visita diária que mantém os bancos acordados responde nos dois.
- [x] As contas criadas pelos testes apagadas e os dados de teste recarregados. Em 23/12/2026: o banco de teste ficou com as 4 contas de exemplo, as 3 lojas de exemplo no horário normal e os 140 pedidos de exemplo. O banco de verdade não foi tocado pelos testes: a Curto Burguer, o item, o pedido 1043, as 4 contas e os 2 celulares dos avisos continuam lá.
- [x] A lista "Não pode quebrar" da contraprova (seção 6) marcada com o que foi conferido.
- [x] O relatório para o dono, em português simples, com a lista "Espera o dono" (na conversa, 23/12/2026).

## 5. Espera o dono (só o dono faz)

- **Publicar no Lovable** (feito pelo dono em 23/12/2026; conferido pelo Claude no endereço publicado: "Curto Burguer | Zupt", "X-Salada completo | Curto Burguer | Zupt" e "Sobre a Curto Burguer | Zupt", lidos do banco de verdade), uma vez, depois do fechamento: https://lovable.dev/projects/3e2a9957-8bb6-4791-bab4-4de98fc86736 ("Publish" → "Update").
- **Os avisos com o app fechado**, no Android e no iPhone, com o app instalado (F7).
- **A Curto Burguer preenche** dados, horário, formas de pagamento, bairros, itens com fotos e o WhatsApp (F6).
- **A impressora** da loja (F6).
- **Os outros entregadores** (F6).
- **O aparelho da loja** com o Painel aberto, o som ligado e os avisos aceitos (F6).
- **"Tudo certo: o piloto começa"** (F7).
- Quando o dono quiser: o plano pago do Supabase ("senha vazada" e cópia diária) e a revisão do advogado antes de abrir para outras lojas.

## 6. Registro

- 23/12/2026 — Criado com a análise completa (seção 2) e as 6 etapas. O dono pediu o modo automático e nenhuma ideia nova.
- 23/12/2026 — Etapa 1 feita (branch `fechamento-1`): checklist em dia (finalização, Etapas 57 a 59, Situação e Pendências do dono), contraprova F7 marcada ("Na prévia" e "avisos de segurança") e o aviso no começo do `travas.sql`. O teste das travas deu 50 de 50; testes e build passando.
- 23/12/2026 — Etapa 2 feita (branch `fechamento-2`): a função `pedido` já era a mesma nos dois bancos (conferido byte por byte); nada mudou no Supabase. `servidor.sql` 51 de 51 e o pedido completo no navegador certos.
- 23/12/2026 — Etapa 3 feita (branch `fechamento-3`): o servidor do app lê o nome da loja (e do item) no banco do endereço aberto, só com a chave pública e só das lojas que o cliente vê; se o banco falhar ou demorar mais de 2 segundos, a página sai como antes. Conferido no navegador (banco de teste) e com o app montado como no endereço publicado (banco de verdade, só leitura). Vale no endereço publicado depois do Publicar do dono.
- 23/12/2026 — Etapa 4 feita (branch `fechamento-4`): as permissões do banco de verdade ficaram iguais às do banco de teste (286 a menos no de verdade, nenhum dado mudou); conferido nos dois bancos, com o visitante, a conta da loja e as funções do servidor.
- 23/12/2026 — Etapa 5 feita (branch `fechamento-5`): 4 índices novos e 13 regras escritas do jeito que o Supabase recomenda (mesmo sentido), primeiro no banco de teste (154 de 154 e os roteiros no navegador certos) e depois no de verdade (nenhum dado mudou). Um roteiro antigo de teste do Claude no navegador (fora do repositório) foi ajustado: ele não fechava a janela "Parabéns" da loja que ele mesmo aprova, e de madrugada precisa das lojas de exemplo abertas o dia todo.
- 23/12/2026 — Etapa 6 feita (branch `fechamento-6`): tudo conferido de novo (571 testes, build, 145 aberturas de tela, 13 roteiros no navegador, 154 testes do banco), os dois bancos iguais onde devem, as contas de teste apagadas e os exemplos recarregados. **Fechamento feito.** Falta só o que é do dono (seção 5), a começar pelo Publicar.
- 23/12/2026 — O dono publicou no Lovable. Conferido no endereço publicado: o link da Curto Burguer mostra "Curto Burguer | Zupt" (também no WhatsApp), o do item mostra "X-Salada completo | Curto Burguer | Zupt", e uma loja que não existe no banco de verdade mostra "Loja | Zupt" sem entrar nas buscas.
- 27/12/2026 — O dono pediu o plano das telas do cliente (Início e as quatro categorias), com modo automático, para depois da finalização: está em [`plano-cliente.md`](plano-cliente.md) e começa quando o dono mandar.
- 27/12/2026 — O dono pediu uma análise de polimento das telas e correção das funções: o plano está em [`plano-polimento.md`](plano-polimento.md) e começa quando o dono mandar.
