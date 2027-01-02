# Zupt — Plano da loja só pelo link

> **Criado em 01/01/2027, a pedido do dono.** Vendo a página de uma loja no celular, o dono perguntou: "Uma dúvida a minha irmã ela tem amburgueria ela disse se tem como usar esta página só que está aí no plint, quero somente saber se tem uma opção onde só aparece essa tela para fazer pedido". Depois: "Ela disse que queria uma opção no sistema que ela coloca para não aparecer está tela pública aí ao ativar fica como se fosse um sistema próprio da hamburgueria, tem como fazer está função? Sem risco?". À pergunta "Posso escrever o plano da função "Loja só pelo link" para você aprovar?", o dono respondeu: "Pode escrever o plano sim".
>
> **Quando começa:** só quando o dono aprovar este plano, por exemplo: "pode começar o plano da loja só pelo link". O Claude não começa sozinho.
>
> **Regra deste arquivo:** como os outros planos, ele só ganha marcações `[x]` e anotações com data. Nunca é apagado nem reescrito do zero. A fonte da verdade continua sendo o manual de como o app funciona.

## 1. A função em poucas palavras

- No Painel da loja, um botão novo: **"Loja só pelo link"**. Ligado, a loja sai do Início e da busca do Zupz: só entra quem tem o link ou o QR code da loja.
- Quem entra pelo link fica "dentro da loja" (o **modo da loja**, Etapa 115): o app não mostra as outras lojas do Zupz para essa pessoa.
- Começa desligado em todas as lojas. Nada muda para ninguém até o dono liberar uma loja e ela ligar o botão.

## 2. O que este plano cobre

- **O Painel da loja:** a linha "Loja só pelo link" em Configurações.
- **O app do cliente:** o Início, as categorias e a Buscar (a loja ligada some); a página da loja, a sacola, o acompanhamento do pedido, a barra de baixo e o Perfil (o modo da loja).
- **O Painel da Zupt:** liberar e tirar a função na tela da loja, e a marca "Só pelo link" na lista de lojas.
- **O banco:** duas colunas novas na loja, começando desligadas, e uma regra a mais na conferência da loja (`guard_store`). Nada é apagado. Primeiro no banco de teste. No banco de verdade, só com a permissão do dono, pedida no chat na hora.
- **Fora deste plano:** o nome e o logo da loja no lugar do Zupz (no login, no "Entrar com Google", no código por SMS, nos avisos e no app instalado), o endereço próprio da loja (domínio, ideia antiga da seção 12 da fonte da verdade), o preço e a cobrança das lojas, cores, fonte e logo.

## 3. A análise (01/01/2027)

| O que foi conferido                   | Onde                                                                                                   | Resultado                                                                                                                                                                                                                  |
| ------------------------------------- | ------------------------------------------------------------------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| A página da loja                      | `src/routes/loja.$slug.tsx`                                                                            | abre para qualquer pessoa pelo link (`zupz.com.br/loja/<nome da loja>`), com a loja aprovada e com item (`storeShows`, `src/lib/catalog.ts`); não mostra outras lojas                                                      |
| A setinha de voltar da página da loja | `BackLink`, no mesmo arquivo                                                                           | fora da prévia, leva ao Início (`/`), que mostra as lojas da cidade                                                                                                                                                        |
| O Início, as categorias e a Buscar    | `visibleStores` (`src/lib/catalog.ts`), `src/routes/index.tsx` e `searchCatalog` (`src/lib/search.ts`) | mostram todas as lojas aprovadas e com item da cidade do cliente                                                                                                                                                           |
| Favoritos e "Repetir"                 | `src/routes/favoritos.tsx` e o Início                                                                  | só lojas que o cliente já favoritou ou de onde já pediu                                                                                                                                                                    |
| A sacola                              | `src/routes/sacola.tsx`                                                                                | com itens, a setinha volta para a loja; vazia, vai para o Início                                                                                                                                                           |
| O acompanhamento do pedido            | `src/routes/pedido.$numero.tsx`                                                                        | a setinha vai para Pedidos; no pedido recusado ou cancelado pela loja, aparecem "Escolher outra loja" e "Voltar ao início"                                                                                                 |
| A barra de baixo e o Perfil           | `src/components/BottomNav.tsx` e `src/routes/perfil.tsx`                                               | Início, Buscar, Pedidos e Perfil; o Perfil tem "Quero vender no Zupz" e "Quero fazer entregas"                                                                                                                             |
| O entregador                          | "Procurar loja" (`src/routes/entregador.lojas_.procurar.tsx`) e `requestStore` (`src/lib/courier.ts`)  | usa a mesma lista de lojas; é o único jeito de o entregador pedir para entrar numa loja                                                                                                                                    |
| A cidade                              | `bagCityProblem` (`src/lib/cidades.ts`)                                                                | a loja só recebe pedido (entrega ou retirada) com a cidade dela liberada no Painel da Zupt                                                                                                                                 |
| O banco                               | a tabela `stores` e a regra `guard_store`, no banco de teste (só leitura)                              | todos leem as lojas aprovadas (precisa, para o link abrir); quem muda é a conta da loja e o dono; a regra não deixa a loja mudar a situação, a nota nem a conta; cada coluna é liberada uma por uma, para ler e para mudar |
| O banco escolhido pelo endereço       | `src/lib/bancos.ts`                                                                                    | o app publicado (zupz.com.br e o endereço publicado do Lovable) usa o banco de verdade: **se o app novo ler uma coluna que o banco de verdade ainda não tem, a lista de lojas quebra** (por isso a regra da seção 6)       |
| A cópia de segurança                  | `BACKUP_LISTS` (`src/lib/copia.ts`)                                                                    | leva as colunas públicas da loja (`STORE_PUBLIC_COLUMNS`): as colunas novas entram sozinhas                                                                                                                                |
| O app instalado                       | `public/manifest.webmanifest`                                                                          | abre no Início (`start_url: "/"`)                                                                                                                                                                                          |
| O Google                              | `public/robots.txt`                                                                                    | o Google pode ler o site; não há uma lista de lojas para o Google (sitemap)                                                                                                                                                |
| O nome Zupz                           | login, "Entrar com Google", código por SMS, avisos, Termos e Política, endereço do link                | aparece em todas as lojas, do mesmo jeito                                                                                                                                                                                  |

## 4. Como fica para cada um

**O dono (Painel da Zupt)**

- Na tela da loja (`/admin/lojas/<loja>`), uma linha nova, "Loja só pelo link", com **Liberar** e **Tirar**. Tirar também desliga o botão da loja.
- Na lista de lojas, a marca "Só pelo link" nas lojas com o botão ligado.

**A loja (Painel da loja → Configurações)**

- Só para a loja liberada pelo dono: a linha "Loja só pelo link", com o texto "Só entra quem tem o link ou o QR code da loja" e o mesmo botão de ligar e desligar do "Aceito retirada". Vale na hora, e a loja desliga quando quiser.
- O link, o "Compartilhar", o cartaz com QR code e a prévia continuam iguais: é por eles que os clientes chegam.

**O cliente (Etapa 114)**

- A loja ligada some do Início, das categorias e da Buscar do Zupz, também procurando pelo nome.
- O link e o QR code continuam abrindo a página da loja, e o pedido é igual ao de hoje: sacola, Entrar, endereço, pagamento, acompanhamento e avaliação.
- Favoritos e "Repetir" continuam mostrando a loja para quem já favoritou ou já pediu (decisão D3).
- Se a loja for a única de uma cidade liberada, quem abrir o Zupz nessa cidade vê "Ainda não há lojas perto de você.", como numa cidade sem lojas.

**O cliente que entrou pelo link (Etapa 115, o modo da loja)**

- **Começa** quando a pessoa abre a página de uma loja com o botão ligado.
- **Enquanto durar:**
  - o "Início" (na barra de baixo e no endereço zupz.com.br) abre a página da loja; o app instalado no celular também abre na loja;
  - a barra de baixo fica sem "Buscar";
  - a página da loja fica sem a setinha para o Início;
  - a sacola vazia volta para a loja;
  - no pedido recusado ou cancelado, "Voltar ao início" vira "Voltar para a loja", e "Escolher outra loja" some;
  - no Perfil, "Quero vender no Zupz" e "Quero fazer entregas" somem (decisão D6).
- **Termina** quando a pessoa abre a página de outra loja do Zupz (por um link ou pelos Favoritos), ou quando a loja desliga o botão.
- Fica guardado só no celular, sem mudança no banco.

**O entregador**

- Nada muda: a loja continua em "Procurar loja", porque é por ali que os entregadores dela pedem para entrar (decisão D4).

## 5. O que a função não faz (para não ter surpresa)

- **Não deixa a loja secreta:** quem tem o link abre. Ela só sai das listas do Zupz.
- **O nome Zupz continua** no login, no "Entrar com Google", no código por SMS, nos avisos, nos Termos e na Política e no endereço do link (zupz.com.br/loja/…). O app instalado continua com o nome e o ícone do Zupz (no modo da loja, ele abre na loja).
- **A conta do cliente é do Zupz:** com a mesma conta, o cliente pode pedir em outras lojas do Zupz.
- **Não muda preço nem cobrança:** o dono usa a "Regra própria" da loja (Painel da Zupt → a loja → Cobrança), que já existe.
- **Não dá endereço próprio para a loja** (como `nomedaloja.com.br`): é a ideia antiga da seção 12 da fonte da verdade.

## 6. A virada sem susto

- **Tudo começa desligado.** O app novo pode ser publicado antes, e nada muda até o dono liberar uma loja e a loja ligar o botão.
- **O app novo funciona também com o banco sem as colunas novas:** se o banco responder que a coluna não existe, o app lê as lojas do jeito de hoje, com tudo desligado. Assim, publicar antes ou depois da mudança no banco de verdade não quebra nada. Isso é testado no banco de teste antes da migração.
- **A ordem:**
  1. Etapas 114 e 115 no banco de teste e no app;
  2. com a permissão do dono, a migração no banco de verdade (o app publicado hoje não lê as colunas novas, então nada muda para ninguém);
  3. o dono publica no Lovable e autoriza a Vercel;
  4. o dono libera a loja, e ela liga o botão.

## 7. Decisões do dono

| Nº  | Decisão                                                                                                                      | Recomendado                                                                                                                                |
| --- | ---------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------ |
| D1  | Quem liga: o dono libera a loja no Painel da Zupt; depois, a própria loja liga e desliga no Painel da loja                   | Sim. Assim o dono escolhe quais lojas podem sair das listas do Zupz (e pode cobrar diferente por isso), e a loja decide quando ligar       |
| D2  | O nome do botão: "Loja só pelo link", com o texto "Só entra quem tem o link ou o QR code da loja"                            | Sim                                                                                                                                        |
| D3  | Favoritos e "Repetir" continuam mostrando a loja para quem já favoritou ou já pediu                                          | Sim                                                                                                                                        |
| D4  | O entregador continua achando a loja em "Procurar loja"                                                                      | Sim (é o único jeito de o entregador pedir para entrar)                                                                                    |
| D5  | Fazer a Etapa 115 (o modo da loja)                                                                                           | Sim, depois da Etapa 114 aprovada. Sem ela, quem entra pelo link ainda vê as outras lojas depois do pedido (pelo "Início" e pela "Buscar") |
| D6  | No modo da loja, "Quero vender no Zupz" e "Quero fazer entregas" somem do Perfil                                             | Sim. Continuam para quem usa o Zupz normal                                                                                                 |
| D7  | Como sair do modo da loja: abrir a página de outra loja do Zupz (por um link ou pelos Favoritos), ou a loja desligar o botão | Sim                                                                                                                                        |
| D8  | O preço da loja só pelo link                                                                                                 | O dono decide antes de liberar, na "Regra própria" da loja, que já existe. O plano não muda a cobrança                                     |

## 8. O que pode dar errado, e como o plano evita

| O risco                                                        | Como o plano evita                                                                                                                                              |
| -------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Uma loja sumir das listas por engano                           | Começa desligado; só muda quando o dono libera e a loja liga. Testes conferem que as outras lojas continuam aparecendo                                          |
| Uma loja ligar sem o dono liberar                              | O banco não deixa (a regra `guard_store`), com teste no banco                                                                                                   |
| O link parar de abrir ou o pedido não ir                       | Testes automáticos e no navegador: a loja ligada abre pelo link e o pedido vai até o fim                                                                        |
| A lista de lojas quebrar se o app for publicado antes do banco | O app funciona com o banco sem as colunas novas (seção 6)                                                                                                       |
| Um cliente que também usa o Zupz normal ficar no modo da loja  | Abrir a página de outra loja (por um link ou pelos Favoritos) tira do modo; a loja desligando o botão, o modo acaba. O modo só começa pelo link da própria loja |
| O entregador não achar a loja                                  | A loja continua em "Procurar loja"                                                                                                                              |
| O Zupz perder clientes para as lojas                           | O dono escolhe quem libera e o preço (D1 e D8)                                                                                                                  |
| Mexer em pedidos, dinheiro, avisos ou impressora               | Nada disso muda; é conferido em toda etapa (seção 12)                                                                                                           |

## 9. Como trabalhar

- **Uma etapa por vez.** No fim de cada uma, o Claude explica o que mudou, em português simples, e espera o "pode seguir" do dono.
- **Cada etapa:**
  1. puxar a `main` e ler este arquivo;
  2. criar a branch `so-pelo-link-N`;
  3. fazer a mudança, com as regras em `src/lib` e testes para cada regra nova;
  4. testar:
     - `bun run test` e `bun run build` passando;
     - o app aberto no navegador, no banco de teste, no celular de 390 px e no pequeno, de 320 px; os painéis também no computador;
     - as conferências da seção 12, para nada quebrar em outro lugar;
  5. marcar aqui, no checklist e na fonte da verdade (seções 12 e 13), com a data;
  6. juntar na `main`.
- **Se algo não der certo:** corrigir. Se não der para corrigir sem risco, desfazer a etapa (sem reescrever o histórico) e avisar o dono.
- Uma ideia que aparecer no caminho vai para a seção 12 da fonte da verdade e não é feita.

## 10. Situação

| Etapa | Nome                                                  | Situação            |
| ----- | ----------------------------------------------------- | ------------------- |
| 114   | O botão "Loja só pelo link" e a loja fora das listas  | feita em 01/01/2027 |
| 115   | O modo da loja para quem entrou pelo link             | feita em 01/01/2027 |
| 116   | O banco de verdade, a publicação e o teste no celular | feita em 01/01/2027 |

## 11. As etapas

### Etapa 114 — O botão "Loja só pelo link" e a loja fora das listas (banco de teste)

- [x] **Banco de teste** (migração nova em `supabase/migrations`):
  - duas colunas novas na loja, começando desligadas: `link_only_allowed` (o dono liberou) e `link_only` (a loja ligou);
  - todos leem as duas, como as outras colunas públicas da loja; a conta da loja muda só `link_only`; o dono muda as duas;
  - a regra `guard_store` ganha: a loja não muda `link_only_allowed` e não liga `link_only` sem estar liberada; quando o dono tira a liberação, `link_only` desliga junto;
  - teste do banco que desfaz tudo no fim (`supabase/tests/loja-so-pelo-link.sql`): a loja liberada liga e desliga; a não liberada não liga; outra loja não mexe; o visitante não muda nada; o dono libera e tira;
  - os avisos de segurança do banco de teste continuam os 2 de sempre.
- [x] **Regras** (`src/lib/catalog.ts` e `src/lib/catalog-db.ts`), com testes:
  - a loja "só pelo link" é a liberada e ligada;
  - a lista do Início, das categorias e da Buscar deixa de fora a loja só pelo link; a página da loja pelo link (`storeShows`), os Favoritos, o "Repetir", os Pedidos e o "Procurar loja" do entregador continuam iguais;
  - ler e gravar as duas colunas; com o banco sem as colunas, ler do jeito de hoje, com tudo desligado (seção 6).
- [x] **Painel da loja** (`src/routes/painel.$slug_.dados.tsx`): a linha "Loja só pelo link", embaixo de "Aceito retirada", só para a loja liberada.
- [x] **Painel da Zupt** (`src/routes/admin.lojas_.$loja.tsx` e `src/routes/admin.lojas.tsx`): Liberar e Tirar, e a marca "Só pelo link".
- [x] **O cliente** (`src/routes/index.tsx` e `src/lib/search.ts`): a loja ligada fora do Início, das categorias e da Buscar.
- [x] **Conferência no navegador, no banco de teste:** liberar no Painel da Zupt → ligar no Painel da loja → a loja some do Início e da Buscar do cliente → o link abre a loja e o pedido vai até o fim → desligar → a loja volta. Também: tirar a liberação desliga o botão; a loja sem liberação não vê a linha.
- O banco de verdade não muda nesta etapa.

### Etapa 115 — O modo da loja para quem entrou pelo link (só no app)

- [x] **Regras** (um arquivo novo em `src/lib`), com testes: quando o modo começa, quando termina (outra loja, ou a loja desligou o botão) e para onde vai cada "Início" e cada "Voltar". Guardado só no celular.
- [x] **Telas:** a página da loja (sem a setinha para o Início), a sacola vazia, o pedido recusado ou cancelado, a barra de baixo (sem "Buscar", e o "Início" abrindo a loja), o Início (`/`) abrindo a loja e o Perfil (D6).
- [x] **Conferência no navegador, no banco de teste:** abrir o link da loja ligada → pedir → ir a Pedidos e tocar em "Início" → volta para a loja; abrir o link de outra loja → o Zupz normal volta; a loja desliga o botão → o Zupz normal volta; o app instalado abre na loja.
- Sem mudança no banco.

### Etapa 116 — O banco de verdade, a publicação e o teste no celular

- [x] Com a permissão do dono, pedida no chat na hora: a migração da Etapa 114 no banco de verdade (nada é apagado). Conferir as colunas e as permissões, que o visitante não muda nada e que os avisos de segurança continuam os 2 de sempre.
- [x] O dono publica no Lovable e, com a autorização dele, a Vercel.
- [x] Linhas novas no teste no celular (`docs/teste-no-celular.md`), uma de cada vez com o dono: liberar a loja no Painel da Zupt, ligar no Painel da loja, a loja fora do Início, o pedido pelo link e o modo da loja.
- Depois, com a hamburgueria do pedido cadastrada e aprovada: o dono libera, e ela liga o botão.

## 12. O que não pode quebrar (conferido em toda etapa)

- Pedir, pagar (Pix, cartão e dinheiro na entrega), acompanhar, cancelar e avaliar.
- A retirada na loja, o "Como chegar" e o "Cheguei".
- O link da loja, o "Compartilhar", o cartaz e o QR code (`zupz.com.br`), em todas as lojas.
- As lojas com o botão desligado: tudo igual a hoje, no Início, nas categorias, na Buscar e nos Favoritos.
- A regra das cidades (Etapas 111 a 113).
- O Painel da loja: aceitar, preparar, chamar entregador, o código, a impressora, o "Aceitar pedidos automático" e o bloqueio de cliente.
- O app do entregador e o Painel da Zupt.
- O dinheiro: o financeiro da loja, a parte da Zupt e a cobrança das lojas.
- O app instalado no celular e os avisos.
- A cópia de segurança do Painel da Zupt.

## 13. O que nunca muda

- O Claude não usa o Lovable e não publica: o app publicado só muda quando o dono publica, e a Vercel só com a autorização dele, cada vez.
- O banco de verdade nunca perde dados e só muda com a permissão do dono, pedida no chat na hora. Tudo vai primeiro para o banco de teste e fica anotado em `supabase/migrations`.
- Nenhum pedido de verdade no endereço publicado e nada pago sem a autorização do dono.
- Nenhuma chave secreta no app, no GitHub ou no chat.
- Cores, fonte e logo (`ZuptLogo`) iguais.
- Sem força no GitHub e sem reescrever o histórico (o repositório sincroniza com o Lovable).

## 14. Custo e tempo

- **Sem custo por mês:** não usa nenhum serviço novo.
- **Três etapas**, uma de cada vez, cada uma com testes, navegador, documentos e a junção na `main`. As Etapas 114 e 115 não mexem no banco de verdade.

## 15. Registro

- 01/01/2027 — Análise (seção 3) e plano criados a pedido do dono ("Pode escrever o plano sim"). Nada mudou no app nem nos bancos. Começa quando o dono aprovar.
- 01/01/2027 — **Etapa 114 feita** (branch `so-pelo-link-114`), com a aprovação do dono ("Pode começar a etapa 114 sim"). No banco de teste: as duas colunas, a leitura para todos e a regra `guard_store` (migração `20270101120000_loja_so_pelo_link.sql`); o teste do banco passou inteiro (31 conferências, nada fica gravado, também do jeito que o app salva) e os avisos de segurança continuam os 2 de sempre; o arquivo de exemplos (`supabase/dados-de-teste.sql`) ganhou as duas chaves, desligadas. No app: as regras com testes (21 testes novos), a leitura do jeito de hoje quando o banco não tem as colunas (o banco de verdade responde que a coluna não existe, conferido só lendo), a linha no Painel da loja, Liberar e Tirar no Painel da Zupt, a marca "Só pelo link" na lista e o Início, as categorias e a Buscar sem a loja ligada. Conferido no navegador, no banco de teste (390 px, 320 px e computador): a loja sem liberação não vê a linha → o dono libera → a loja liga → a loja some do Início e da Buscar (também pelo nome) → o link abre a página da loja → o pedido pelo link vai até o fim (pela Cantina da Nona, loja de exemplo aberta na hora: aceito, preparado, levado pelo entregador e entregue com o código) → Favoritos continua mostrando a loja → a loja desliga e volta para as listas → o dono tira a liberação, o botão da loja desliga junto e a linha some. Fingindo o banco sem as colunas (como o de verdade hoje), tudo fica como antes, sem aviso de erro. No fim, as lojas do banco de teste voltaram a ficar desligadas. O banco de verdade não mudou: é a Etapa 116, com a permissão do dono.
- 01/01/2027 — **Etapa 115 feita** (branch `so-pelo-link-115`), com a aprovação do dono ("Pode começar a etapa 115 sim"). Sem mudança nos bancos. As regras ficam em `src/lib/modo-da-loja.ts` (26 testes novos em `src/test/modo-da-loja-115.test.tsx`) e a parte do celular em `src/components/StoreMode.tsx`: o modo começa só quando a primeira página aberta é o link de uma loja ligada (também com "/" no fim ou com coisas depois do "?", como os links que o Instagram e o Facebook mudam); abrir a loja por dentro do app (Favoritos, "Repetir") não começa o modo; a prévia do Painel não mexe nele; fica guardado só naquele celular. Telas: a barra de baixo sem "Buscar" e com o "Início" abrindo a loja; o Início (`/`) e a Buscar (`/buscar`) abrindo a loja; a página da loja sem a setinha; a sacola vazia, o pedido recusado ou cancelado e o Perfil (D6) como na seção 4. Duas escolhas para a seção 4 funcionar, explicadas ao dono: (1) no modo, a página da loja mostra a barra de baixo (Início, Pedidos e Perfil), com a barra "Ver sacola" logo acima dela, porque sem a setinha não haveria caminho para os Pedidos e o Perfil; (2) a Buscar também abre a loja, porque o "Ver lojas" dos Favoritos vazios e o "Escolher uma loja" do Rache a conta levam para ela. O modo fica parado, sem se apagar, enquanto a loja não aparece na lista (por exemplo, com a cidade pausada), e volta sozinho quando ela aparece. Conferido no navegador, no banco de teste (390 px, 320 px e computador), com a Cantina da Nona liberada e ligada: o link começa o modo → pedido pelo link (número 1048) → a setinha do pedido leva a Pedidos → "Início" volta para a loja → o endereço `/` (onde o app instalado abre) e a Buscar abrem a loja → o Perfil sem "Quero vender no Zupz" e "Quero fazer entregas" → a loja recusa o pedido e o cliente vê só "Voltar para a loja" → a sacola vazia volta para a loja → o link de outra loja (Brasa do Bairro) traz o Zupz normal de volta, com as quatro abas e o Perfil completo → entrar de novo pelo link e abrir outra loja pelos Favoritos também traz o Zupz normal → a loja desliga o botão e o Zupz normal volta na próxima vez que o app abre, e, com o app aberto, em até meio minuto (no teste, em menos de 15 segundos) → a prévia do Painel não começa o modo → quem nunca abriu o link vê tudo como antes. No fim, a Cantina voltou a ficar desligada e sem liberação, os Favoritos da cliente de teste ficaram como estavam, e os dois pedidos de teste (1047 e 1048) ficaram recusados. O banco de verdade não mudou: é a Etapa 116, com a permissão do dono.
- 01/01/2027 — **Etapa 116, o banco de verdade** (branch `so-pelo-link-116`), com a permissão do dono, pedida no chat na hora ("Pode colocar no banco de verdade sim"). Antes, só lendo, o Claude conferiu que o banco de verdade ("zupt") estava do jeito que a migração espera: sem as duas colunas, e com a trava da loja e a marca do cardápio iguais às das migrações anteriores (`20261222040200_travas_ajuste_lojas.sql` e `20261230060000_marca_do_cardapio.sql`). A migração `20270101120000_loja_so_pelo_link.sql` foi aplicada. Conferido depois: as duas colunas existem, começando desligadas, e nenhuma loja está liberada ou ligada; os dados das lojas ficaram iguais aos de antes (a mesma conta de conferência, tirando as duas colunas novas), com os mesmos números de lojas, pedidos e itens; a leitura das lojas continua coluna por coluna, agora com as duas novas (33 colunas, como no banco de teste); as regras de acesso das lojas, a trava da loja e a marca do cardápio ficaram iguais às do banco de teste; o visitante lê as duas colunas e, tentando ligar, recebe 401; os avisos de segurança continuam os mesmos 2. **Falta:** o dono publicar no Lovable, a Vercel com a autorização dele e as linhas novas do teste no celular.
- 01/01/2027 — **Etapas 114 a 116 publicadas:** o dono publicou no Lovable e autorizou a Vercel ("Publiquei no Lovable, pode atualizar a Vercel"); a branch `producao` avançou de `d26dfc1` para `5808c1a` (sem perder nada), e a Vercel publicou. Conferido só como visitante, sem clicar em nada e com os pedidos ao banco que não são leitura barrados: em zupz.com.br, a versão nova abre com a loja do piloto no Início e as quatro abas, e a página da loja abre como antes, com a setinha e sem o modo da loja (a loja não está ligada), sem erro na página. As linhas Q1 a Q10 entraram no teste no celular (`docs/teste-no-celular.md`). **Falta:** o teste no celular com o dono, uma linha de cada vez.
- 01/01/2027 — **Ajuste achado no teste no celular (Q3)** (branch `so-pelo-link-116-ajuste`): depois de a loja ligar o botão (Q2), o endereço `zupz.com.br` abriu a página da loja no celular do dono, porque o modo da loja já tinha começado: o app tinha a página da loja aberta e, quando a loja ligou o botão, o modo começou ali mesmo. Pela seção 4, ele começa quando a pessoa abre a página de uma loja que já está com o botão ligado. Corrigido em `src/components/StoreMode.tsx` (o app confere o botão quando a página abre, e não quando a lista de lojas muda depois), com um teste novo, que falhava antes da correção. Conferido no navegador, no banco de teste: com a página aberta, a loja liga o botão e o modo não começa; o link aberto com o botão já ligado começa o modo; a loja desliga e o modo termina. No fim, as lojas do banco de teste voltaram a ficar desligadas. **Falta:** publicar o ajuste e continuar o teste no celular.
- 01/01/2027 — **Etapa 116 feita: o teste no celular com o dono (Q1 a Q10 de [`teste-no-celular.md`](teste-no-celular.md)), e todos passaram.** Antes de seguir, o ajuste do Q3 foi publicado: o dono publicou no Lovable ("Públic feito"), a branch `producao` avançou de `5808c1a` para `7f76dcc` (sem perder nada), a Vercel deu certo, e o `zupz.com.br` passou a servir exatamente a versão com o ajuste. Resultados: Q1 e Q2, a loja liberada no Painel da Zupt e ligada no Painel da loja; Q3, numa guia anônima (como um celular novo), a loja fora do Início e da Buscar; Q4, o link da loja aberto nessa guia começou o modo da loja (sem a setinha; só Início, Pedidos e Perfil); Q5, o `zupz.com.br` abriu a loja (o app instalado não foi conferido); Q6, na conta do dono, o Perfil sem "Quero vender no Zupz" e "Quero fazer entregas"; Q7, a sacola vazia só com "Voltar para a loja", que levou à loja; Q8, um pedido de teste com retirada, cancelado pelo cliente antes de a loja aceitar: a tela do pedido cancelado só com "Voltar para a loja", que levou à loja; Q9, a loja desligou o botão, e o Zupz normal voltou, com a loja no Início e o "Buscar"; Q10, o "Tirar" no Painel da Zupt deixou "Não liberada", e a linha sumiu do Painel da loja. No fim, no banco de verdade, a loja do piloto ficou como antes do teste: não liberada e desligada. **Vistos no teste:** (1) uma vez, às 16:52, apareceu o aviso "Sem internet": uma leitura do celular não chegou ao banco, e dois minutos depois tudo funcionava (não tem a ver com esta etapa); (2) na primeira tentativa do Q10, o "Tirar" não chegou ao banco (nenhuma gravação foi vista, e a tela continuou "Liberada · desligada"); na segunda, funcionou; (3) pedidos para registrar os avisos no celular foram recusados pelo banco 3 vezes, entre 18:50 e 18:55, a conferir fora desta etapa. **Ideias para o dono decidir (nada foi feito):** (a) no modo da loja, enquanto o app carrega, o `zupz.com.br` mostra por 1 ou 2 segundos o desenho do Início da Zupz (Comida, Mercado, Farmácia e Pet) antes de abrir a loja; (b) no modo da loja, a sacola vazia diz "Escolha uma loja e monte o seu pedido."; (c) o pedido cancelado diz "no Zupz você só paga na entrega" também quando é retirada na loja. **Falta:** a hamburgueria do pedido, cadastrada e aprovada; depois o dono libera, e ela liga o botão.
- 02/01/2027 — **Os três ajustes do teste no celular, pedidos pelo dono** ("Pode fazer os três ajustes sim"), na branch `so-pelo-link-ajustes-teste`: (a) no modo da loja, o Início e a Buscar esperam o banco com o desenho da página da loja (sem a setinha e com a barra de baixo só com Início, Pedidos e Perfil), e não mais com o desenho do Início da Zupz. Como o servidor não sabe do modo (ele fica só no celular), a página que ele manda traz os dois desenhos, e um script pequeno, que roda no celular antes de a página aparecer, escolhe o certo. Se a loja tiver desligado o botão, o desenho da loja aparece por um instante e depois vem o Zupz normal; (b) no modo da loja, a sacola vazia diz "Escolha os itens da loja e monte o seu pedido." (fora do modo, como antes); (c) o pedido com retirada, recusado ou cancelado, diz "Nada foi cobrado: no Zupz você só paga na retirada." (com entrega, como antes). Conferido no navegador, no banco de teste: com o código do app bloqueado (como nos primeiros instantes no celular), o desenho certo com e sem o modo; o modo de verdade (pelo link de uma loja de teste), com o Início e a Buscar abrindo a loja sem passar pelo desenho da Zupz e sem avisos de erro; a sacola vazia; e um pedido de teste com retirada, cancelado pelo cliente de teste. No fim, as lojas de teste ficaram como antes (nenhuma liberada, ligada ou com retirada). O banco de verdade não foi tocado, e nenhum banco mudou de estrutura. **Falta:** publicar (o dono publica no Lovable e autoriza a Vercel).
- 02/01/2027 — **Os três ajustes publicados**: o dono publicou no Lovable e autorizou a Vercel ("Publiquei no Lovable, pode atualizar a Vercel"); a branch `producao` avançou de `7f76dcc` para `6aac71f` (sem perder nada), a Vercel deu certo, e o `zupz.com.br` já tem os ajustes. Conferido como visitante, só olhando: sem o modo da loja, a abertura como antes; com um modo guardado, antes de o app rodar, só o desenho da loja; com um modo antigo, de uma loja que não está no modo, o desenho da loja por um instante e depois o Zupz normal. **Falta:** a hamburgueria do pedido, cadastrada e aprovada; depois o dono libera, e ela liga o botão.
- 02/01/2027 — **O (3) dos "Vistos no teste", conferido** (fonte da verdade 7.282): os pedidos recusados eram o Painel da loja tentando guardar o celular do dono para os avisos de pedido novo da loja do piloto; o celular já estava guardado, na área da loja, por outra conta, e o banco só deixa cada conta mexer na linha dela. Não tem a ver com a loja só pelo link. Uma ideia de ajuste espera o dono (seção 12 da fonte da verdade).
