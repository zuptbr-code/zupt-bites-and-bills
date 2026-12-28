# Zupt — Fonte da verdade

> **Este arquivo manda.** Tudo o que o app vai ter está escrito aqui. O que não está aqui **não é feito**.
> Versão 6 — 20/12/2026. Só muda com aprovação expressa do dono (veja a seção 13).
>
> **Desde 23/12/2026, o plano é a [fonte da verdade do fechamento](fechamento.md)** (pedido do dono, versão 7.28). Este arquivo continua sendo o manual de como o app funciona: telas, botões e regras.

Acompanhe o andamento em [`docs/checklist.md`](checklist.md).

**Antes de cada etapa**, leia a linha dela na seção 9 e tudo o que a tabela "O que consultar" (seção 9) manda ler: as telas da seção 5, os botões da seção 7 e as regras da seção 8. O que não estiver escrito ali não é feito.

**A partir da Etapa 16 (versão 4)**, a linha da etapa e a tabela "O que consultar" estão na seção 14.9, e a seção 14 manda onde muda alguma coisa das seções 1 a 12 (a lista está em 14.11).

**A partir da Etapa 26 (versão 5)**, a linha da etapa e a tabela "O que consultar" estão na seção 15.9, e a seção 15 manda onde muda alguma coisa das seções 1 a 14 (a lista está em 15.11).

**A partir da Etapa 32 (versão 6)**, a linha da etapa e a tabela "O que consultar" estão na seção 16.4 (a da Etapa 33, em 16.7, a da Etapa 34, em 16.8, a da Etapa 35, em 16.9, a da Etapa 36, em 16.10, a da Etapa 37, em 16.11, a da Etapa 38, em 16.12, a da Etapa 39, em 16.13, a da Etapa 40, em 16.14, a da Etapa 41, em 16.15, a da Etapa 42, em 16.16, a da Etapa 43, em 16.17, a da Etapa 44, em 16.19, a da Etapa 45, em 16.20, a da Etapa 46, em 16.21, e o plano do banco de dados (versão 7, etapa por etapa) na seção 17; o plano do pagamento pelo app, para depois do banco, está em 16.18), e a seção 16 manda onde muda alguma coisa das seções 1 a 15 (a lista está em 16.6).

---

## 1. Regras de ouro (nunca quebrar)

1. **Sem banco de dados.** Nada de Supabase, servidor, API, login real, pagamento real, e-mail real, mapa ou GPS. O app funciona só com **dados de exemplo** e com o que a pessoa faz nele, tudo guardado no próprio aparelho (seção 8). A partir da versão 5, o botão "Abrir no mapa" do app do entregador só abre o Google Maps ou o Waze do celular com o endereço: o Zupt não mostra mapa nem usa o GPS (seção 15.8).
2. **Só o que está neste arquivo.** Nenhuma tela, botão, campo, texto ou regra fora daqui. Ideia nova vai para a seção 12 ("Ideias para depois") e **não é feita**, a não ser que o dono aprove uma mudança deste arquivo.
3. **Cores, fonte e logo não mudam.** Só os tokens de `src/styles.css` (seção 3). O logo `ZuptLogo` é intocável. Nenhuma cor nova.
4. **O visual aprovado não muda.** As telas que já existem mantêm o desenho; ganham apenas o que a etapa manda.
5. **Todo botão tem uma ação** (seção 7). No final não pode sobrar nenhum aviso "Em breve".
6. **Dinheiro sempre em centavos**, calculado só em `src/lib/` (nunca na tela) e coberto por testes.
7. **Dados de exemplo só em `src/lib/sample-data.ts`; fotos só em `src/lib/photos.ts`** (regras do `AGENTS.md`).
8. **Uma etapa por vez, na ordem da seção 9.** Cada etapa termina com testes e build passando, checklist marcado, merge na `main` e o "pode seguir" do dono antes da próxima.
9. **O projeto é sincronizado com o Lovable.** Nunca reescrever o histórico (nada de force push). A `main` sempre funcionando.
10. **Celular primeiro.** Largura máxima de 480 px, botões com pelo menos 44 px, uma ação principal por tela, textos curtos em português simples. A partir da versão 4, a largura de 480 px vale para o app do cliente (e para os painéis no celular); no computador, o Painel da loja e o Painel da Zupt usam a tela toda, como na seção 14.4.
11. **A mesma palavra sempre com o mesmo sentido** (seção 4).

---

## 2. O que é o Zupt

App de pedidos para **comida (restaurantes), mercado, farmácia e pet**, com o recurso **Rache a conta**: cada amigo escolhe e paga a sua parte no Pix.

O sistema tem **três lados**. A partir da Etapa 16 (seção 14.2), são **três áreas separadas**, cada uma com a sua conta, o seu Entrar e o seu Sair:

- **Cliente** (app do cliente) — escolhe a loja, monta a sacola, faz o pedido, acompanha, avalia. Cada loja tem a sua página, como um site próprio, com um link para compartilhar (Etapa 11).
- **Loja** (restaurante, mercado, farmácia ou pet), no **Painel da loja** — recebe o pedido, aceita, prepara, envia e confirma a entrega; cuida dos itens, do perfil da loja (logo, capa, endereço, horário), da entrega e vê as vendas. Na versão 4: conta de loja própria, painel no computador, formas de pagamento aceitas, som de pedido novo, financeiro da loja e impressora térmica (Etapas 16 e 22 a 24).
- **Dono da Zupt** — no **Painel da Zupt** (Etapas 12 e 13): aprova, suspende e acompanha as lojas, vê todos os pedidos e a comissão, e responde aos problemas relatados pelos clientes. Na versão 4: entra só pelo endereço `/admin`, usa o painel no computador em tela cheia e cuida do financeiro (comissões das lojas, entradas e saídas) (Etapas 16 e 18 a 21).

Regras do negócio (já estão no código e continuam valendo):

- O pagamento é **na entrega**: Pix, cartão ou dinheiro (com troco). Na conta rachada, a parte de cada amigo é paga no Pix (simulado).
- O **entregador é da loja**. A partir da versão 5, ele pode trabalhar para várias lojas pelo **App do entregador**, a quarta área (seção 15).
- A **Zupt fica com 8% dos itens** (a partir da Etapa 42, a porcentagem e a mensalidade de cada loja, como em 16.16), a **loja com o resto** e o **entregador com a taxa de entrega**.
- A sacola tem **uma loja por vez**; trocar de loja pede confirmação.

No protótipo, **a mesma pessoa testa os três lados**: compra como cliente, administra as lojas pelo **Painel da loja** e, entrando com o e-mail do dono (`dono@exemplo.com`), usa o **Painel da Zupt**. A partir da Etapa 16, faz isso no mesmo aparelho e ao mesmo tempo, sem misturar as contas: o app na conta da Marina, o Painel da loja com `loja@exemplo.com` e o Painel da Zupt, pelo endereço `/admin`, com `dono@exemplo.com`.

**Limites do protótipo (somem quando houver banco de dados):**

- Qualquer conta abre o painel de qualquer loja, para dar para testar os dois lados. Com banco, cada lojista verá só as suas lojas. A partir da Etapa 16, cada conta de loja já vê só as suas lojas, mas as contas e as lojas ficam só no aparelho.
- Tudo fica guardado só no aparelho. Por isso, o link de uma loja criada no app só funciona no aparelho onde ela foi criada (as lojas de exemplo existem em todos), e o Painel da Zupt mostra só o que foi feito naquele aparelho.

---

## 3. Identidade visual (não muda)

| Token                                           | Uso                                   |
| ----------------------------------------------- | ------------------------------------- |
| `brand` (verde Zupt), `brand-soft`, `brand-mid` | Cabeçalhos, fundos fortes, ícones     |
| `primary` (rosa)                                | **Só** o botão principal e destaques  |
| `secondary` (rosa claro)                        | Botões suaves ("Repetir", "Convidar") |
| `tint-pink`, `tint-mint`, `tint-cream`          | Fundos de ícones e cartões            |
| `sun`, `rating`                                 | Destaques e estrelas                  |
| `success`                                       | Confirmação                           |
| `destructive`                                   | Apagar, recusar, cancelar             |
| `muted`, `border`, `card`, `background`         | Fundos, linhas e textos secundários   |

- Fonte **Gabarito**. Cantos arredondados (`--radius: 1.25rem`). Ícones da biblioteca `lucide-react`.
- Reaproveitar os componentes que já existem: `ScreenHeader`, `BottomNav`, `ChoiceDot`, `AuthScreen`, `Field`, `StoreRow`, `OrderTrack`, `ZMark` e os estilos de janela `appDialogClass`, `appMainButtonClass` e `appQuietButtonClass`.
- O **Painel da loja** usa exatamente os mesmos tokens e componentes do app do cliente.
- O **Painel da Zupt** (Etapas 12 e 13) também: mesmos tokens, mesmos componentes, mesma largura de celular.

### 3.1 Desenho das telas novas (Etapas 9 a 15)

Nenhuma tela nova ganha um visual próprio: todas são montadas com as peças que já existem.

- **Moldura**: largura máxima de 480 px, `ScreenHeader` com Voltar e o título, e os mesmos fundos e cartões das telas que já existem.
- **Telas de menu** (Dados da loja e Início do dono): linhas iguais às do Perfil, com o ícone num quadrado arredondado verde-claro (`tint-mint`), o título, uma frase curta embaixo e a seta ›.
- **Formulários** (telas 36 a 39): os campos `Field`, com a mensagem de erro embaixo do campo; o botão principal rosa (`appMainButtonClass`) fica preso no pé da tela; Voltar não guarda.
- **Etiquetas de situação**: arredondadas, como "Aberta" e "Fechada" na Loja. Verde-claro (`tint-mint`, texto `brand`) para o que está bem: Aprovada, Respondido. Rosa-claro (`tint-pink`, texto `secondary-foreground`) para o que pede atenção: Aguardando aprovação, Não aprovada, Suspensa, Sem resposta.
- **Faixa de aviso** (situação da loja, prévia): igual ao aviso de loja fechada que já existe na Loja (cartão arredondado com o texto).
- **Números novos** (pedidos novos, mensagens novas): bolinha `primary` com o número em branco.
- **Filtros**: etiquetas que rolam para o lado, no topo da lista, como os filtros da Buscar, com a contagem de cada uma.
- **Lista vazia**: ícone num quadrado arredondado verde-claro, um título curto, uma frase e, quando houver, um botão.
- **O que não tem volta** (Não aprovar, Suspender, Excluir minha conta) sempre pergunta antes, na janela `appDialogClass`, com o botão de confirmar em `destructive`.
- **Fotos enviadas**: aparecem na hora na tela, antes de Salvar.
- **Painel da Zupt**: barra inferior própria (Início, Lojas, Pedidos, Problemas), igual à barra do Painel da loja.

---

## 4. Palavras do app (sempre com o mesmo sentido)

| Palavra           | Significado                                                                                                       |
| ----------------- | ----------------------------------------------------------------------------------------------------------------- |
| Sacola            | Itens escolhidos antes de fazer o pedido                                                                          |
| Fazer pedido      | Enviar a sacola para a loja                                                                                       |
| Item              | Qualquer coisa vendida pela loja (prato ou produto de mercado)                                                    |
| Aguardando a loja | Pedido enviado, a loja ainda não aceitou                                                                          |
| Aceito            | A loja aceitou                                                                                                    |
| Preparando        | A loja está preparando                                                                                            |
| Saiu para entrega | O entregador saiu com o pedido                                                                                    |
| Chegou            | O entregador chegou ao endereço                                                                                   |
| Entregue          | A loja confirmou a entrega com o código                                                                           |
| Recusado          | A loja não aceitou (sempre com motivo)                                                                            |
| Cancelado         | O cliente cancelou antes de a loja aceitar, ou a loja cancelou depois de aceitar (sempre com motivo) (versão 6.1) |
| Código de entrega | 4 números que o cliente diz ao entregador; sem ele, só a loja confirma a entrega, com motivo (versão 6.2)         |
| Conta rachada     | Pedido dividido entre amigos                                                                                      |
| Aberta / Fechada  | Se a loja está recebendo pedidos                                                                                  |
| Indisponível      | Item que a loja pausou                                                                                            |
| Painel da loja    | O lado da loja dentro do app                                                                                      |

Palavras novas (Etapas 10 a 13):

| Palavra              | Significado                                                       |
| -------------------- | ----------------------------------------------------------------- |
| Painel da Zupt       | O lado do dono da Zupt dentro do app                              |
| Aguardando aprovação | Loja cadastrada que o dono da Zupt ainda não aprovou              |
| Aprovada             | Loja liberada pelo dono da Zupt                                   |
| Não aprovada         | Loja que o dono da Zupt não aprovou (sempre com motivo)           |
| Suspensa             | Loja aprovada que o dono da Zupt tirou do ar (sempre com motivo)  |
| Prévia               | A página da loja como o cliente vê, aberta pelo painel, sem pedir |
| Link da loja         | O endereço da página da loja, para compartilhar                   |
| Logo                 | A foto pequena da loja, nas listas e sobre a capa                 |
| Capa                 | A foto grande do topo da página da loja                           |
| Sem resposta         | Problema relatado que a Zupt ainda não respondeu                  |
| Respondido           | Problema relatado que a Zupt já respondeu                         |

Palavras de cada categoria (desde 27/12/2026, Etapa C2 do [plano das telas do cliente](plano-cliente.md), em `src/lib/palavras.ts`). Comida continua com as palavras de antes; uma categoria que o app não conhece usa as de comida:

| Onde                                                      | Comida                                                                                                            | Mercado                                                                                                | Farmácia                                                                                                  | Pet                                                                                                      |
| --------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------ | --------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------- |
| Busca (Início e Buscar) com a categoria escolhida         | Buscar prato ou loja                                                                                              | Buscar no mercado                                                                                      | Buscar na farmácia                                                                                        | Buscar no pet shop                                                                                       |
| Busca sem categoria (Início, faixa e Buscar)              | Buscar item ou loja                                                                                               | —                                                                                                      | —                                                                                                         | —                                                                                                        |
| Sobre a loja: o botão embaixo                             | Ver cardápio                                                                                                      | Ver produtos                                                                                           | Ver produtos                                                                                              | Ver produtos                                                                                             |
| Sobre a loja: as fotos                                    | Fotos do cardápio                                                                                                 | Fotos dos produtos                                                                                     | Fotos dos produtos                                                                                        | Fotos dos produtos                                                                                       |
| Loja fechada, depois de "A loja está fechada agora."      | Dá para olhar o cardápio, mas não dá para pedir.                                                                  | Dá para olhar os produtos, mas não dá para pedir.                                                      | igual ao Mercado                                                                                          | igual ao Mercado                                                                                         |
| Item que saiu da loja                                     | Este item não está no cardápio da loja.                                                                           | Este produto não está mais na loja.                                                                    | igual ao Mercado                                                                                          | igual ao Mercado                                                                                         |
| Seções da loja (leitor de tela)                           | Categorias do cardápio                                                                                            | Seções da loja                                                                                         | Seções da loja                                                                                            | Seções da loja                                                                                           |
| Pedido entregue ou retirado, depois da hora               | Bom apetite!                                                                                                      | Obrigado por pedir pelo Zupt!                                                                          | Obrigado por pedir pelo Zupt!                                                                             | Seu pet agradece!                                                                                        |
| Avaliar: o campo do comentário                            | O que você achou da comida e da entrega                                                                           | O que você achou dos produtos e da entrega                                                             | igual ao Mercado                                                                                          | igual ao Mercado                                                                                         |
| Início, categoria sem loja: o título e a frase (Etapa C3) | Ainda não há lojas de comida perto de você. Quando um restaurante da sua região entrar no Zupt, ele aparece aqui. | Ainda não há mercados perto de você. Quando um mercado da sua região entrar no Zupt, ele aparece aqui. | Ainda não há farmácias perto de você. Quando uma farmácia da sua região entrar no Zupt, ela aparece aqui. | Ainda não há pet shops perto de você. Quando um pet shop da sua região entrar no Zupt, ele aparece aqui. |
| Início sem categoria e sem nenhuma loja (Etapa C3)        | Ainda não há lojas perto de você.                                                                                 | —                                                                                                      | —                                                                                                         | —                                                                                                        |

No Painel e na impressão (desde 27/12/2026, Etapa C5, em `src/lib/palavras.ts`): a loja de comida tem cozinha; a de Mercado, Farmácia ou Pet separa os produtos. Comida continua igual, letra por letra:

| Onde                                         | Comida                       | Mercado, Farmácia e Pet                                                                 |
| -------------------------------------------- | ---------------------------- | --------------------------------------------------------------------------------------- |
| O título da primeira via impressa            | COZINHA                      | SEPARAÇÃO                                                                               |
| Impressora: as vias                          | Cozinha + entrega            | Separação + entrega                                                                     |
| Imprimir pedido: só a primeira via           | Só a da cozinha              | Só a da separação                                                                       |
| Impressora: "Ingredientes na via da cozinha" | aparece                      | não aparece                                                                             |
| Item: "Ingredientes para a cozinha"          | aparece                      | não aparece                                                                             |
| Opções do item ("Escolhe 1"): o exemplo      | Ex.: tamanho, ponto da carne | Mercado: Ex.: tamanho, marca. Farmácia: Ex.: tamanho da caixa. Pet: Ex.: tamanho, sabor |

---

## 5. Mapa das telas (lista fechada: 45 telas)

**Situação:** ✅ pronta · 🔧 pronta e será ajustada nas etapas novas · 🆕 nova. A coluna "Etapa" diz quando a tela entrou ou muda.

Os endereços abaixo são as rotas do código (pasta `src/routes`), já definidas. `/loja/:loja/sobre` não se confunde com um item, porque o endereço de todo item começa pelo nome da loja.

### 5.1 App do cliente

| #   | Tela                      | Endereço                   | Situação | Etapa          |
| --- | ------------------------- | -------------------------- | -------- | -------------- |
| 1   | Início                    | `/`                        | 🔧       | 1, 4, 14       |
| 2   | Buscar                    | `/buscar`                  | ✅       | —              |
| 3   | Loja                      | `/loja/:loja`              | 🔧       | 3, 5, 11, 12   |
| 4   | Item                      | `/loja/:loja/:item`        | 🔧       | 5, 12          |
| 5   | Sacola                    | `/sacola`                  | ✅       | 1, 3, 4, 5     |
| 6   | Forma de pagamento        | `/pagamento`               | ✅       | 4              |
| 7   | Meus endereços            | `/enderecos`               | ✅       | —              |
| 8   | Endereço (novo ou editar) | `/enderecos/:id`           | ✅       | —              |
| 9   | Acompanhar pedido         | `/pedido/:numero`          | 🔧       | 1, 2, 6, 9, 13 |
| 10  | Resumo do pedido          | `/pedido/:numero/resumo`   | 🔧       | 1, 4, 13       |
| 11  | Avaliar                   | `/pedido/:numero/avaliar`  | ✅       | 1              |
| 12  | Relatar problema          | `/pedido/:numero/problema` | 🔧       | 1, 13          |
| 13  | Pedidos                   | `/pedidos`                 | 🔧       | 1, 3, 14       |
| 14  | Perfil                    | `/perfil`                  | 🔧       | 1, 2, 3, 8, 12 |
| 15  | Avisos                    | `/avisos`                  | 🔧       | 1, 9, 13       |
| 16  | Ajuda                     | `/ajuda`                   | 🔧       | 4, 13, 14      |
| 17  | Entrar                    | `/entrar`                  | 🔧       | 3, 12, 14      |
| 18  | Criar conta               | `/criar-conta`             | 🔧       | 3, 12, 14      |
| 19  | Esqueci a senha           | `/esqueci-senha`           | ✅       | 3              |
| 20  | Editar perfil             | `/perfil/editar`           | 🔧       | 3, 12, 14      |
| 21  | Lojas favoritas           | `/favoritos`               | 🔧       | 3, 12          |
| 22  | Rachar a conta            | `/rachar`                  | ✅       | 4              |
| 23  | Conversa com a loja       | `/pedido/:numero/conversa` | 🔧       | 6, 9           |
| 33  | Sobre a loja              | `/loja/:loja/sobre`        | 🆕       | 11             |
| 34  | Termos de uso             | `/termos`                  | 🆕       | 14             |
| 35  | Política de privacidade   | `/privacidade`             | 🆕       | 14             |

### 5.2 Painel da loja

| #   | Tela                          | Endereço                                | Situação | Etapa           |
| --- | ----------------------------- | --------------------------------------- | -------- | --------------- |
| 24  | Suas lojas                    | `/painel`                               | 🔧       | 2, 5, 12        |
| 25  | Cadastrar loja (4 passos)     | `/painel/nova`                          | 🔧       | 5, 10, 12       |
| 26  | Pedidos da loja               | `/painel/:loja`                         | 🔧       | 2, 5, 9, 12     |
| 27  | Pedido (lado da loja)         | `/painel/:loja/pedido/:numero`          | 🔧       | 2, 6, 9, 13, 14 |
| 28  | Conversa com o cliente        | `/painel/:loja/pedido/:numero/conversa` | 🔧       | 6, 9            |
| 29  | Itens da loja                 | `/painel/:loja/itens`                   | 🔧       | 5, 12           |
| 30  | Item da loja (novo ou editar) | `/painel/:loja/itens/:item`             | 🔧       | 5, 10           |
| 31  | Dados da loja                 | `/painel/:loja/dados`                   | 🔧       | 5, 10, 11, 12   |
| 32  | Vendas                        | `/painel/:loja/vendas`                  | 🔧       | 6, 12           |
| 36  | Perfil da loja                | `/painel/:loja/perfil`                  | 🆕       | 10              |
| 37  | Endereço e contato            | `/painel/:loja/endereco`                | 🆕       | 10              |
| 38  | Horário                       | `/painel/:loja/horario`                 | 🆕       | 10              |
| 39  | Entrega e entregadores        | `/painel/:loja/entrega`                 | 🆕       | 10              |

### 5.3 Painel da Zupt (só o dono)

| #   | Tela                   | Endereço                 | Situação | Etapa  |
| --- | ---------------------- | ------------------------ | -------- | ------ |
| 40  | Início do dono         | `/admin`                 | 🆕       | 12, 13 |
| 41  | Lojas                  | `/admin/lojas`           | 🆕       | 12     |
| 42  | Loja (lado do dono)    | `/admin/lojas/:loja`     | 🆕       | 12     |
| 43  | Pedidos (lado do dono) | `/admin/pedidos`         | 🆕       | 13     |
| 44  | Pedido (lado do dono)  | `/admin/pedidos/:numero` | 🆕       | 13     |
| 45  | Problemas              | `/admin/problemas`       | 🆕       | 13     |

Também continuam existindo as telas de "página não encontrada" e "algo deu errado".

---

## 6. Fluxos completos (passo a passo)

**F1 — Comprar.** Início → loja → item (quantidade e observação) → Adicionar → Ver sacola → conferir endereço e pagamento → **Fazer pedido** → tela de acompanhamento em "Aguardando a loja". **A partir da Etapa 51 (17.10):** o pedido vai para o banco de uma vez só, que dá o número, a hora e o código de entrega.

**F2 — A loja atende o pedido.** Perfil → Quero vender no Zupt → escolher a loja → Pedidos (aba Novos) → abrir o pedido → **Aceitar** → **Começar a preparar** → **Saiu para entrega** (escolhe o entregador) → **Entregador chegou** → **Confirmar entrega** (digita o código que o cliente diz). Cada passo aparece na hora para o cliente, com aviso no sininho. **A partir da Etapa 51 (17.10):** também em outro aparelho, ao vivo.

- A loja pode **Recusar** (escolhendo um motivo) enquanto o pedido está em "Aguardando a loja".
- O cliente pode **Cancelar pedido** enquanto ele está em "Aguardando a loja".

**F3 — Conta rachada.** Sacola → Convidar (ou Início → Convidar amigos) → adicionar os amigos pelo nome → dizer quem pediu cada item → cada amigo vê quanto paga → "Ver Pix" de cada amigo → Marcar como pago → Pronto → Fazer pedido. Quem paga na entrega acerta o que faltou.

**F4 — Depois da entrega.** Acompanhar → Avaliar (estrelas e comentário) ou Tive um problema (motivo, texto e foto). A nota e o relato chegam ao pedido no Painel da loja. "Repetir" põe os mesmos itens na sacola.

**F5 — Conta.** Entrar, Entrar com Google, Criar conta (com o aceite dos Termos de uso e da Política de privacidade, Etapa 14), Esqueci a senha, Editar perfil, Excluir minha conta (Etapa 14) e Sair. Sem estar na conta dá para olhar as lojas e montar a sacola, mas para **fazer pedido**, ver **Pedidos**, **Perfil**, **Painel da loja** e **Painel da Zupt** é preciso entrar.

**F6 — Cuidar da loja.** Painel → loja → Itens (criar, editar, pausar, apagar) → Dados da loja (aberta ou fechada; e, a partir da Etapa 10, Perfil da loja, Endereço e contato, Horário, Entrega e entregadores) → Vendas. **Cadastrar loja** cria uma loja nova em 4 passos (Etapa 10) e, a partir da Etapa 12, a envia para aprovação. Tudo aparece na hora no app do cliente. **A partir da Etapa 50 (17.9):** tudo fica no banco; nos outros aparelhos, aparece quando o app volta para a tela ou em até 30 segundos.

**F7 — Conversar e ligar.** No acompanhamento: Mensagem (conversa com a loja) e Ligar (mostra o celular do entregador e liga). No painel: as mesmas mensagens e Ligar para o cliente. A partir da Etapa 9, cada lado vê quantas mensagens novas chegaram, e a loja vê "Nova mensagem" no cartão do pedido.

**F8 — Recomeçar.** Perfil → Recomeçar com os dados de exemplo → tudo volta ao começo. **A partir da Etapa 49 (17.8):** sai do Perfil do cliente; no Painel da Zupt → Configurações → **Recarregar dados de teste** (só o dono, só no banco de teste).

**F9 — Montar a página da loja (Etapas 10 e 11).** Painel → loja → Dados da loja → Perfil da loja (logo, capa, nome, sobre) → Endereço e contato → Horário → Ver minha loja (prévia) → Compartilhar o link no WhatsApp ou onde quiser.

**F10 — Cliente pelo link (Etapa 11).** Abre o link da loja → página da loja → Sobre a loja (endereço, Ligar para a loja, horário, avaliações) → volta e pede normalmente (F1).

**F11 — Aprovar uma loja (Etapa 12).** Cadastrar loja → Enviar para aprovação → a loja monta itens e perfil enquanto espera → Sair → Entrar com `dono@exemplo.com` → Perfil → Painel da Zupt → Lojas → Aguardando aprovação → abrir a loja → Ver a loja (prévia) → **Aprovar** → a loja passa a aparecer para os clientes (desde que tenha pelo menos um item) e o lojista já pode abri-la.

- **Não aprovar** (com motivo): o lojista vê o motivo em Dados da loja, corrige e toca em **Pedir nova análise**.
- **Suspender** (com motivo): a loja sai do ar e fecha na hora. **Reativar** a devolve.

**F12 — Problema respondido (Etapa 13).** Cliente: Tive um problema → Enviar. Dono: Painel da Zupt → Problemas (Sem resposta) → abrir → **Responder**. O cliente recebe o aviso "A Zupt respondeu o seu relato" e vê a resposta no pedido; a loja vê "Respondido pela Zupt".

**F13 — Excluir a conta (Etapa 14).** Perfil → lápis → Editar perfil → Excluir minha conta → confirmar → abre Entrar com "Sua conta foi excluída."

---

## 7. Mapa de botões (cada botão e sua ação)

A coluna **Etapa** só aparece quando o botão é novo ou muda; sem etapa, o botão já funciona e continua igual.

### Tela 1 — Início

| Botão                             | O que faz                                                                                                                                                                                                                                                                 | Etapa |
| --------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----- |
| Sininho (topo)                    | Abre Avisos. Bolinha rosa se houver aviso não lido. Desde a Etapa C3 do plano das telas do cliente (7.132), o leitor de tela ouve "Avisos, 1 aviso não lido" ou "Avisos, 3 avisos não lidos"                                                                              |       |
| Endereço (topo)                   | Abre Meus endereços                                                                                                                                                                                                                                                       |       |
| Campo "Buscar prato ou loja"      | Filtra lojas e itens na própria tela enquanto digita. Desde a Etapa C2 do plano das telas do cliente (7.131), o texto do campo é o da categoria escolhida; sem categoria, "Buscar item ou loja" (seção 4)                                                                 |       |
| Filtros (ao lado da busca)        | Abre Buscar. Desde a Etapa C3 (7.132), leva junto o que a pessoa digitou e a categoria escolhida (na faixa ao rolar também)                                                                                                                                               |       |
| Comida / Mercado / Farmácia / Pet | Mostra só as lojas da categoria; tocar de novo tira o filtro. Desde a Etapa C6 do plano das telas do cliente (7.135), no celular de menos de 360 px os quadrados ficam um pouco menores (62 px), com espaço entre eles; de 360 px para cima, iguais a antes (74 px)       |       |
| Repetir (Seu último pedido)       | Põe na sacola os itens do **último pedido entregue** e abre a Sacola (pergunta "Trocar de loja?" se preciso). Sem pedido entregue, o cartão não aparece                                                                                                                   | 1     |
| Convidar amigos (Rache a conta)   | Abre Rachar a conta. Desde a Etapa C6 (7.135), o botão fica numa linha só também no celular de 320 px (as letras do mesmo tamanho)                                                                                                                                        | 4     |
| Ver todas                         | Abre Buscar com todas as lojas                                                                                                                                                                                                                                            |       |
| Limpar                            | Limpa a busca e a categoria. Desde a Etapa C3 (7.132), uma categoria sem loja mostra o desenho da categoria, o título e uma frase (seção 4) e o botão **Ver todas as lojas**, que tira a categoria; sem categoria e sem nenhuma loja, "Ainda não há lojas perto de você." |       |
| Uma loja da lista                 | Abre a loja                                                                                                                                                                                                                                                               |       |
| Um item da lista (na busca)       | Abre o item                                                                                                                                                                                                                                                               |       |
| Barra inferior                    | Início / Buscar / Pedidos / Perfil                                                                                                                                                                                                                                        |       |
| Faixa da busca (ao rolar)         | Aparece presa no topo quando o campo de busca sai da tela; tocar na busca volta ao topo, pronto para digitar; Filtros abre Buscar (seção 16.13)                                                                                                                           | 39    |
| Conta excluída                    | Os pedidos de uma conta excluída não contam para "Seu último pedido"                                                                                                                                                                                                      | 14    |
| Abrindo a tela                    | Polimento 47 (7.85): enquanto o banco responde, o desenho da tela com brilho                                                                                                                                                                                              |       |
| Foto da loja nos Anteriores       | Polimento 48 (7.86): foto com brilho enquanto espera; se não abrir, o Z                                                                                                                                                                                                   |       |
| Sem pedidos                       | Polimento 49 (7.87): sem nenhum pedido, um desenho, o texto e "Ver lojas"                                                                                                                                                                                                 |       |
| Etapas no cartão em andamento     | Polimento 50 (7.88): no cartão em andamento, a barrinha das etapas                                                                                                                                                                                                        |       |
| Etapa nova no cartão              | Polimento 51 (7.89): etapa nova com a tela aberta: o título muda suave                                                                                                                                                                                                    |       |
| Vários pedidos em andamento       | Polimento 52 (7.90): com 2 ou mais em andamento, cartões mais baixos                                                                                                                                                                                                      |       |
| Anteriores ao abrir               | Polimento 53 (7.91): os anteriores entram um depois do outro, de leve                                                                                                                                                                                                     |       |
| Repetir (resposta ao toque)       | Polimento 54 (7.92): afunda e mostra "Pondo na sacola…" até a Sacola abrir                                                                                                                                                                                                |       |
| Ao rolar a tela (topo que fica)   | Polimento 55 (7.93): rolando, "Pedidos" fica no alto numa barra fina                                                                                                                                                                                                      |       |

### Tela 2 — Buscar

| Botão                                                                     | O que faz                                                                                                                                                                                                                                                                                                              | Etapa |
| ------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----- |
| Campo de busca e "x"                                                      | Busca; o "x" apaga o texto                                                                                                                                                                                                                                                                                             |       |
| Filtros (Até 30 min, Entrega grátis, Nota 4,5 ou mais, Sem pedido mínimo) | Liga ou desliga cada filtro                                                                                                                                                                                                                                                                                            |       |
| Buscas recentes                                                           | Preenche a busca                                                                                                                                                                                                                                                                                                       |       |
| Categorias                                                                | Mostra as lojas da categoria. Desde a Etapa C4 do plano das telas do cliente (7.133), só com a categoria e sem loja: "Nada por aqui" com a frase do Início ("Ainda não há farmácias perto de você."); com filtro, "Ainda não há lojas de Farmácia com esses filtros."; com texto, "Não achamos lojas nem itens para …" |       |
| Limpar                                                                    | Tira busca, filtros e categoria                                                                                                                                                                                                                                                                                        |       |
| Loja / item                                                               | Abre a loja / abre o item                                                                                                                                                                                                                                                                                              |       |
| "+" no item                                                               | Põe 1 unidade na sacola (pergunta "Trocar de loja?" se preciso)                                                                                                                                                                                                                                                        |       |

### Tela 3 — Loja

| Botão                   | O que faz                                                                                                                                                                                                                          | Etapa |
| ----------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----- |
| Voltar                  | Volta para o Início                                                                                                                                                                                                                |       |
| Lupa (Buscar na loja)   | Mostra um campo que filtra os itens da loja pelo nome ou descrição; "Limpar" tira o filtro; sem resultado mostra "Nenhum item com esse nome."                                                                                      | 3     |
| Coração                 | Favorita ou desfavorita a loja; fica guardado e aparece em Lojas favoritas                                                                                                                                                         | 3     |
| Abas das seções         | Levam até a seção. Cada item aparece **uma vez só**, na seção dele (desde a versão 7.32, pedido do dono: antes, uma lista "Mais pedidos" repetia todos os itens no começo); item sem seção da loja vai para "Outros itens", no fim |       |
| Um item                 | Abre o item                                                                                                                                                                                                                        |       |
| "+" no item             | Põe 1 unidade na sacola; mostra quantas já estão lá                                                                                                                                                                                |       |
| Ver sacola (barra rosa) | Abre a Sacola                                                                                                                                                                                                                      |       |
| Loja fechada            | Etiqueta "Fechada" no lugar de "Aberta" e os "+" desligados                                                                                                                                                                        | 5     |
| Item indisponível       | Etiqueta "Indisponível" e sem "+"                                                                                                                                                                                                  | 5     |
| Logo e "Hoje"           | A logo aparece sobre a capa; embaixo da nota, "Hoje: 18:00 às 23:30" (ou "Hoje: fechado"). Sem horário salvo, a linha não aparece                                                                                                  | 11    |
| Sobre a loja            | Link ao lado do "Hoje": abre Sobre a loja                                                                                                                                                                                          | 11    |
| Compartilhar (topo)     | Abre o compartilhar do celular com o link da loja; sem essa opção, copia o link e mostra "Link copiado"                                                                                                                            | 11    |
| Prévia                  | Aberta pelo Painel da loja ou pelo Painel da Zupt: faixa "Prévia: é assim que os clientes veem esta loja"; Voltar volta para o painel de onde veio; sem coração, sem "+", sem "Ver sacola", e os itens não abrem                   | 11    |
| Loja não aprovada       | Fora da prévia, mostra "Loja não encontrada", como já acontece com a loja sem itens                                                                                                                                                | 12    |
| Enquanto carrega        | Desde o Polimento 1 (7.35): o desenho da loja com brilho no lugar de "Carregando…" (por link, já com capa, logo e nome); as fotos entram suaves; foto que não abre mostra o Z                                                      |       |
| Topo ao rolar           | Desde o Polimento 2 (7.36): a capa sobe mais devagar que a lista; os botões redondos da capa são de vidro; ao rolar, aparece em cima uma barra fina com Voltar, o nome da loja e a lupa; as abas grudam embaixo dela               |       |
| Abas vivas              | Desde o Polimento 3 (7.37): a linha rosa desliza entre as abas; a barra de abas anda sozinha para a aba marcada ficar à vista; sombra leve quando as abas grudam no topo                                                           |       |
| Vitrine dos itens       | Desde o Polimento 4 (7.38): o nome do item em até duas linhas, mais juntas; o item escurece de leve e afunda um pouco ao toque; ao abrir o item, a foto dele cresce até virar a foto grande da página do item                      |       |
| Pôr na sacola           | Desde o Polimento 5 (7.39): o "+" dá um pulinho, o celular vibra de leve (Android) e a foto voa até a barra da sacola; a barra sobe deslizando e mostra quanto falta para o pedido mínimo, com uma linha enchendo                  |       |
| Aberta e fechada        | Desde o Polimento 6 (7.40): "Aberta" com uma bolinha verde pulsando (parada com "menos movimento"); a loja fechada diz quando abre ("Abre amanhã às 08:00") acima do aviso de fechada                                              |       |
| Convite para baixar     | Desde o Polimento 7 (7.41): o aviso "Baixe o app do Zupt" aparece embaixo, logo acima da barra "Ver sacola" (e sobe junto com ela), sem cobrir os botões da capa nem as abas                                                       |       |
| Capa nítida             | Desde o Polimento 8 (7.42): a capa enviada é guardada em 1440 × 810, nítida nos celulares de tela boa; as capas de antes ficam como estão até a loja enviar de novo                                                                |       |
| Nota para todos         | Desde o Polimento 9 (7.43): a nota e a contagem vêm do banco, iguais para qualquer cliente; de 1 a 4 avaliações: "Nova no Zupt · 1 avaliação" (ou "· 3 avaliações")                                                                |       |

### Tela 33 — Sobre a loja 🆕

| Botão             | O que faz                                                                                                                                                                                                                                           | Etapa |
| ----------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----- |
| Voltar            | Volta para a loja (na prévia, para a loja em prévia)                                                                                                                                                                                                | 11    |
| Topo              | Capa, logo, nome, especialidade e nota da loja                                                                                                                                                                                                      | 11    |
| Sobre             | O texto que a loja escreveu; sem texto, essa parte não aparece                                                                                                                                                                                      | 11    |
| Endereço          | Rua, número, complemento, bairro e cidade                                                                                                                                                                                                           | 11    |
| Ligar para a loja | Janela com o celular da loja e o botão "Ligar", que abre a ligação do celular                                                                                                                                                                       | 11    |
| Horário           | Os 7 dias da semana, com o dia de hoje em destaque. Sem horário salvo: "Horário não informado."                                                                                                                                                     | 11    |
| Avaliações        | Nota e número de avaliações; as avaliações feitas no app que têm comentário (estrelas, primeiro nome, data e o comentário). Sem nenhuma: "Ainda sem comentários no app."                                                                            | 11    |
| Para todos        | Desde o Polimento 9 (7.43): nota, contagem e comentários vêm do banco, iguais para qualquer cliente, com ou sem conta                                                                                                                               |       |
| Mais bonitas      | Desde o Polimento 10 (7.44): a nota grande e as estrelas num quadro (ou "Nova no Zupt"); cada comentário num cartão; os 3 primeiros e "Ver mais avaliações" (mais 10)                                                                               |       |
| Aberta agora      | Desde o Polimento 11 (7.45): embaixo da nota, "Aberta" com a bolinha verde e "Fecha às 18:00", ou "Fechada" e "Abre amanhã às 08:00"; muda sozinho na hora                                                                                          |       |
| Resumo da loja    | Desde o Polimento 12 (7.46): quatro quadrinhos (tempo de entrega, taxa, pedido mínimo e pagamento); com bairros de taxa própria, "Taxa por bairro" abre a lista                                                                                     |       |
| Contato completo  | Desde o Polimento 13 (7.47): "Abrir no mapa" embaixo do endereço (Google Maps, sem chave); "Ligar" e "WhatsApp" lado a lado, com a mensagem pronta                                                                                                  |       |
| Fotos do cardápio | Desde o Polimento 14 (7.48): uma faixa com até 12 fotos dos itens, na ordem do cardápio, com o nome e o preço; anda para o lado e, tocando, abre o item. Desde a Etapa C2 (7.131), "Fotos dos produtos" no Mercado, na Farmácia e no Pet            |       |
| Topo ao rolar     | Desde o Polimento 15 (7.49): a capa sobe mais devagar; ao rolar, a barra fina com Voltar, o nome, Compartilhar e o coração, como na loja; o coração também na capa                                                                                  |       |
| Ver cardápio      | Desde o Polimento 16 (7.50): botão fixo embaixo, "Ver cardápio"; com itens da loja na sacola, "Ver sacola" com a contagem, o valor e o que falta do mínimo, como na loja. Desde a Etapa C2 (7.131), "Ver produtos" no Mercado, na Farmácia e no Pet |       |
| Enquanto carrega  | Desde o Polimento 17 (7.51): o desenho com brilho no lugar de "Carregando…" (por link, já com capa, logo e nome); capa e logo entram suaves; foto que não abre: o Z                                                                                 |       |
| Galeria           | Desde o Polimento 18 (7.52): "Fotos da loja", até 6 fotos escolhidas no Perfil da loja, duas por linha (ímpar: a primeira na largura toda); sem fotos, não aparece                                                                                  |       |
| Compartilhar      | Igual ao da Loja                                                                                                                                                                                                                                    | 11    |
| Loja não aprovada | Fora da prévia, mostra "Loja não encontrada", como a Loja                                                                                                                                                                                           | 12    |

### Tela 4 — Item

| Botão                             | O que faz                                                                                   | Etapa |
| --------------------------------- | ------------------------------------------------------------------------------------------- | ----- |
| Voltar                            | Volta para a loja; desde o Polimento 19 (7.53), redondo e de vidro, como na loja            |       |
| − / +                             | Muda a quantidade (de 1 a 99)                                                               |       |
| Observação                        | Texto de até 140 letras                                                                     |       |
| Adicionar R$ …                    | Põe na sacola com a observação e volta para a loja                                          |       |
| Item indisponível ou loja fechada | Botão desligado com o texto "Indisponível" ou "Loja fechada"                                | 5     |
| Item de loja não aprovada         | Mostra "Item não encontrado", como já acontece hoje                                         | 12    |
| Opções do item                    | Tamanho, sabores (meio a meio) e adicionais, como em 16.14; o preço do botão soma as opções | 40    |
| Foto grande                       | Desde o Polimento 4 (7.38): a foto do item tocado na loja cresce até virar esta foto        |       |
| Foto inteira                      | Polimento 19 (7.53): num quadrado da largura da página; deitada ou em pé, também inteira    |       |
| Em volta da foto                  | A mesma foto desfocada enche o resto do quadrado; no alto, uma sombra leve                  |       |
| Foto chegando ou que não abre     | Brilho enquanto chega, depois entra suave; se não abrir, o Z                                |       |
| Item sem foto                     | O Z numa faixa mais baixa, como a loja sem capa                                             |       |
| Ao rolar a tela                   | Polimento 20 (7.54): a foto sobe mais devagar, como a capa da loja                          |       |
| Barra fina                        | Some o Voltar redondo, aparece em cima a barra com Voltar e o nome do item                  |       |
| Foto mais nítida                  | Polimento 21 (7.55): a foto enviada daqui em diante vem grande aqui; a lista segue leve     |       |
| Voltar para a loja                | Polimento 22 (7.56): também no Adicionar, a foto encolhe até ela na loja, que mostra o item |       |
| Foto em tela cheia                | Polimento 23 (7.57): tocando, abre grande; dois dedos ou dois toques aproximam              |       |
| Fechar a tela cheia               | Arrastando para baixo, pelo X ou com Esc, fecha                                             |       |
| Abrindo pelo link                 | Polimento 24 (7.58): por um link, o desenho da tela com brilho, já com a foto e o nome      |       |
| Opção obrigatória escolhida       | Polimento 25 (7.59): escolhida a obrigatória, um ✓ verde no lugar de "Obrigatório"          |       |
| Quantas já escolheu               | Adicionais e sabores mostram quanto já foi escolhido ("1 de 3")                             |       |
| Opção escolhida                   | A opção escolhida ganha um fundo verde claro e fica em negrito                              |       |
| Valor do Adicionar                | Polimento 26 (7.60): o valor do botão Adicionar muda suave, subindo um pouco                |       |
| Adicionar com emoção              | Ao adicionar, o celular vibra de leve; na loja, a sacola dá o pulinho do "+"                |       |
| Exemplo da observação             | Polimento 27 (7.61): o exemplo muda com o tipo de loja (comida, mercado, farmácia, pet)     |       |

### Tela 5 — Sacola

| Botão                             | O que faz                                                                                                                  | Etapa |
| --------------------------------- | -------------------------------------------------------------------------------------------------------------------------- | ----- |
| Voltar                            | Volta para a loja                                                                                                          |       |
| − / + de cada item                | Muda a quantidade; em zero, o item sai                                                                                     |       |
| Adicionar mais itens              | Volta para a loja                                                                                                          |       |
| Convidar / Editar (Conta rachada) | Abre Rachar a conta. Com a conta já rachada, o cartão mostra quanto cada um paga e o botão vira "Editar"                   | 4     |
| Trocar (endereço)                 | Abre Meus endereços e volta para a sacola                                                                                  |       |
| Trocar (pagamento)                | Abre Forma de pagamento e volta para a sacola                                                                              |       |
| Fazer pedido R$ …                 | **Cria o pedido** (número novo, "Aguardando a loja") e abre o acompanhamento                                               | 1     |
|                                   | Fica desligado, com a explicação, se faltar valor mínimo, endereço, se a loja estiver fechada ou houver item indisponível  | 1, 5  |
|                                   | Fora da conta: abre Entrar e, depois de entrar, volta para a sacola                                                        | 3     |
| Sacola vazia                      | Mostra "Sua sacola está vazia" e o botão para o Início                                                                     |       |
| Fotos dos itens                   | Polimento 28 (7.63): brilho enquanto a foto chega, entrada suave e o Z se ela não abrir                                    |       |
| Tirar um item                     | Polimento 29 (7.65): com 1 unidade, o "−" vira lixeira; a linha sai deslizando e "Desfazer" fica 5 s                       |       |
| Valores                           | Polimento 30 (7.66): total e valor do botão mudam suave; com 2 ou mais, a linha mostra "2 × R$ 16,00"                      |       |
| Pedido mínimo                     | Polimento 31 (7.67): abaixo do mínimo, o "Faltam R$ …" vem com a linha que enche, como na loja                             |       |
| Abrindo a sacola                  | Polimento 32 (7.68): enquanto o banco responde, o desenho da sacola com brilho (sem tela em branco)                        |       |
| Topo                              | Polimento 33 (7.69): ao rolar, o Voltar e "Sua sacola" ficam no alto, num fundo de vidro                                   |       |
| Enviando o pedido                 | Polimento 34 (7.70): enquanto envia, rodinha no botão rosa; quando a loja recebe, o celular vibra de leve                  |       |
| Para onde vai o seu dinheiro      | Polimento 35 (7.71): ao aparecer na tela, a barra enche suave, parte por parte (loja, entregador, Zupt)                    |       |
| Sacola vazia (simpática)          | Polimento 36 (7.72): a sacola balança de leve; quem acabou de tirar tudo ganha "Voltar para a loja"                        |       |
| Sem endereço (linha em destaque)  | Polimento 56 (7.95): sem endereço, a linha fica rosa com o botão "Adicionar endereço"                                      |       |
| Sem endereço (aviso no botão)     | Polimento 57 (7.96): acima do botão do pedido, aviso forte com "Escolher o endereço"                                       |       |
| Sem endereço (toque no pedido)    | Polimento 58 (7.97): tocar em Fazer pedido avisa "Falta o endereço" e abre Onde entregar?                                  |       |
| Primeiro endereço (volta)         | Polimento 59 (7.101): o 1º endereço salvo a partir da sacola volta direto, já escolhido                                    |       |
| Entrega ou Retirar na loja        | Polimento 67 (7.110): onde a loja aceita, o cliente escolhe; retirando, sem entrega, sem endereço e com o endereço da loja |       |
| Textos da retirada                | Polimento 70 (7.114): "Pix na retirada" e "Você paga na retirada"; a Conta rachada sem a frase da entrega                  |       |

### Tela 6 — Forma de pagamento

| Botão                   | O que faz                                                                                                                  | Etapa |
| ----------------------- | -------------------------------------------------------------------------------------------------------------------------- | ----- |
| Pix / Cartão / Dinheiro | Escolhe a forma                                                                                                            |       |
| Na maquininha           | Com Cartão: Débito, Crédito ou Pix na maquininha, só os que a loja aceita (7.166)                                          |       |
| Troco para quanto?      | Valor da nota em dinheiro; o troco é calculado sobre o que se paga **na entrega** (na conta rachada, só a parte que falta) | 4     |
| Pagar com …             | Guarda a forma e volta para onde veio                                                                                      |       |

### Tela 7 — Meus endereços

| Botão              | O que faz                                         | Etapa |
| ------------------ | ------------------------------------------------- | ----- |
| Voltar             | Volta para onde veio                              |       |
| Um endereço        | Marca como escolhido                              |       |
| Lápis              | Abre a edição do endereço                         |       |
| Adicionar endereço | Abre o formulário vazio (tela 8, "Novo endereço") |       |
| Botão de confirmar | Guarda a escolha e volta para onde veio           |       |

### Tela 8 — Endereço (novo ou editar)

| Botão           | O que faz                                                    | Etapa |
| --------------- | ------------------------------------------------------------ | ----- |
| Salvar endereço | Confere os campos obrigatórios, guarda e volta               |       |
| Apagar endereço | Pergunta "Apagar endereço?"; Apagar tira o endereço da lista |       |

### Tela 9 — Acompanhar pedido

| Botão                                            | O que faz                                                                                                                         | Etapa |
| ------------------------------------------------ | --------------------------------------------------------------------------------------------------------------------------------- | ----- |
| Voltar                                           | Volta para Pedidos                                                                                                                | 1     |
| Etapa do pedido                                  | Mostra a etapa real: Aguardando a loja, Aceito, Preparando, Saiu para entrega, Chegou, Entregue, Recusado ou Cancelado            | 1     |
| Cancelar pedido                                  | Só em "Aguardando a loja". Pergunta "Cancelar pedido?"; confirmando, o pedido fica Cancelado                                      | 1     |
| Ligar aviso                                      | Cartão "Quer saber quando o pedido mudar?": liga o aviso com o app fechado; iPhone sem o app e bloqueado explicam (7.170)         | 73    |
| Mensagem                                         | Abre a Conversa com a loja                                                                                                        | 6     |
| Ligar                                            | Janela com o nome e o celular do entregador e o botão "Ligar", que abre a ligação do celular                                      | 6     |
| Código de entrega                                | Mostra os 4 números do pedido                                                                                                     | 1     |
| Avaliar (pedido entregue)                        | Abre Avaliar                                                                                                                      |       |
| Ver os itens                                     | Abre o Resumo                                                                                                                     |       |
| Tive um problema                                 | Abre Relatar problema                                                                                                             |       |
| Recusado: Motivo                                 | Mostra o motivo escolhido pela loja                                                                                               | 1     |
| Recusado: escolher outra loja / Voltar ao início | Abre Buscar / Início                                                                                                              |       |
| Quadro "Só para teste"                           | Na Etapa 1, passa para a próxima etapa permitida do pedido real. **Sai na Etapa 2**                                               | 1, 2  |
| Abrir este pedido no painel da loja              | Abre o pedido no Painel da loja (para testar os dois lados)                                                                       | 2     |
| Mensagens novas                                  | Bolinha no botão Mensagem com quantas mensagens da loja ainda não foram vistas                                                    | 9     |
| Resposta da Zupt                                 | Aparece embaixo do pedido quando a Zupt responde ao problema relatado                                                             | 13    |
| Abrindo (enquanto o banco responde)              | Polimento 37 (7.74): aberta por um link ou recarregada, o desenho da tela com brilho                                              |       |
| Etapa que muda (o Z que anda)                    | Polimento 38 (7.75): a etapa nova com a tela aberta: o rosa corre pelo Z; a atual pulsa                                           |       |
| Aguardando a loja (brilho)                       | Polimento 39 (7.76): esperando a loja, um brilho leve corre no começo do Z                                                        |       |
| Etapa nova (aviso)                               | Polimento 40 (7.77): etapa nova com a tela aberta: o título entra suave e o celular vibra                                         |       |
| Entregador a caminho (bicicleta)                 | Polimento 41 (7.78): em "Saiu", a bicicleta no Z balança de leve, como quem pedala                                                |       |
| Chegou (código em destaque)                      | Polimento 42 (7.79): o entregador chegou: o código pulsa de leve e os números crescem                                             |       |
| Entregue (festa)                                 | Polimento 43 (7.80): entregue com a tela aberta: a Sua casa pula alegre, uma vez só                                               |       |
| Avaliar com um toque                             | Polimento 44 (7.81): 5 estrelas; a tocada abre Avaliar com a nota já marcada                                                      |       |
| Ao rolar a tela (topo que fica)                  | Polimento 45 (7.82): rolando, uma barra fina com Voltar, o número do pedido e a etapa                                             |       |
| Recusado e cancelado (desenho)                   | Polimento 46 (7.83): recusado ou cancelado: a sacola com um X suave acima do motivo                                               |       |
| Como chegar (retirada)                           | Polimento 71 (7.115): no pedido de retirada, em "Buscar na loja", o botão Como chegar abre o Google Maps com o caminho até a loja |       |
| Cheguei (retirada)                               | Polimento 72 (7.116): na retirada, "Cheguei" avisa a loja; depois, "Você avisou a loja às…" e "A loja viu que você chegou"        |       |

### Tela 10 — Resumo do pedido

| Botão            | O que faz                                           | Etapa |
| ---------------- | --------------------------------------------------- | ----- |
| Voltar           | Volta para Pedidos                                  |       |
| Repetir pedido   | Põe os itens na sacola e abre a Sacola              |       |
| Acompanhar       | Só com o pedido em andamento: abre o acompanhamento | 1     |
| Avaliar          | Abre Avaliar                                        |       |
| Tive um problema | Abre Relatar problema                               |       |
| Conta rachada    | Mostra quanto cada um pagou                         | 4     |
| Resposta da Zupt | Aparece quando a Zupt responde ao problema relatado | 13    |

### Tela 11 — Avaliar

| Botão            | O que faz                                                                                                          | Etapa |
| ---------------- | ------------------------------------------------------------------------------------------------------------------ | ----- |
| Estrelas (1 a 5) | Escolhe a nota                                                                                                     |       |
| Nota já marcada  | Polimento 44 (7.81): aberta por uma estrela da tela 9, começa com essa nota; o cliente confirma                    |       |
| Comentário       | Texto opcional                                                                                                     |       |
| Enviar avaliação | Guarda a nota no pedido (vale para qualquer pedido entregue) e mostra o agradecimento com "Voltar para os pedidos" | 1     |

### Tela 12 — Relatar problema

| Botão                                                   | O que faz                                                                                | Etapa |
| ------------------------------------------------------- | ---------------------------------------------------------------------------------------- | ----- |
| Motivos (Não chegou, Veio errado, Veio faltando, Outro) | Escolhe o motivo                                                                         |       |
| Texto e Adicionar foto / tirar a foto                   | Descrevem o problema (até a Etapa 13, a foto fica só enquanto a página estiver aberta)   |       |
| Enviar                                                  | Guarda o relato no pedido e mostra "Recebemos o seu relato" com "Voltar para os pedidos" | 1     |
| Foto guardada                                           | A foto é reduzida e fica guardada com o relato, para a loja e a Zupt verem depois        | 13    |
| Relatar de novo                                         | Um relato novo no mesmo pedido substitui o anterior e volta para "Sem resposta"          | 13    |

### Tela 13 — Pedidos

| Botão                     | O que faz                                                                                           | Etapa |
| ------------------------- | --------------------------------------------------------------------------------------------------- | ----- |
| Em andamento → Acompanhar | Um cartão para cada pedido ativo, com a etapa real e o horário certo. Sem pedido ativo, não aparece | 1     |
| Anteriores → um pedido    | Abre o Resumo. Recusado ou Cancelado aparecem com etiqueta                                          | 1     |
| Repetir                   | Põe os itens na sacola e abre a Sacola                                                              |       |
| Fora da conta             | Mostra "Entre na sua conta para ver seus pedidos" e o botão Entrar                                  | 3     |
| Conta excluída            | Os pedidos de uma conta excluída não aparecem                                                       | 14    |

### Tela 14 — Perfil

| Botão                                                 | O que faz                                                                                                                                                                  | Etapa |
| ----------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----- |
| Lápis (Editar perfil)                                 | Abre Editar perfil                                                                                                                                                         | 3     |
| Meus endereços / Formas de pagamento / Avisos / Ajuda | Abrem as telas                                                                                                                                                             |       |
| Lojas favoritas                                       | Abre Lojas favoritas                                                                                                                                                       | 3     |
| Quero vender no Zupt                                  | Abre o Painel da loja                                                                                                                                                      | 2     |
| Sair da conta                                         | Sai da conta e abre Entrar                                                                                                                                                 | 3     |
| Recomeçar com os dados de exemplo                     | Pergunta "Recomeçar?"; confirmando, tudo volta ao começo                                                                                                                   | 1     |
| Fora da conta                                         | Mostra "Entre na sua conta" com os botões Entrar e Criar conta                                                                                                             | 3     |
| Baixar o app                                          | Abre a instalação do celular ou mostra como instalar; some quando o app já está aberto pelo ícone                                                                          | 8     |
| Avisos no celular                                     | Interruptor: liga e desliga, neste celular, o aviso dos pedidos com o app fechado; no iPhone sem o app instalado e com o aviso bloqueado, só explica (7.170)               | 73    |
| Avisos pelo WhatsApp                                  | Interruptor (começa desligado): o cliente autoriza os avisos dos pedidos pelo WhatsApp, como em 16.17                                                                      |
| Painel da Zupt                                        | Só para o dono (entrou com o e-mail do dono): no mesmo formato de "Quero vender no Zupt", logo acima dele, com o texto "Lojas, pedidos e problemas"; abre o Painel da Zupt | 12    |

### Tela 15 — Avisos

| Botão            | O que faz                                                                                                                                                           | Etapa |
| ---------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----- |
| Voltar           | Volta para onde veio                                                                                                                                                |       |
| Um aviso         | Abre a tela ligada a ele (pedido, resumo, avaliar ou conversa) e marca como lido. Os avisos nascem a cada mudança de etapa do pedido e a cada mensagem nova da loja | 1, 6  |
| Mensagens vistas | Abrir a conversa de um pedido também marca como lidos os avisos de mensagem daquele pedido                                                                          | 9     |
| Resposta da Zupt | O aviso "A Zupt respondeu o seu relato" (com o texto da resposta) abre o Resumo do pedido                                                                           | 13    |

### Tela 16 — Ajuda

| Botão                                   | O que faz                                                                                                                                         | Etapa |
| --------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------- | ----- |
| Voltar                                  | Volta para o Perfil                                                                                                                               |       |
| Pergunta                                | Abre ou fecha a resposta. Ganha a pergunta "Como funciona a conta rachada?"                                                                       | 4     |
| "Meu pedido veio errado. E agora?"      | A resposta passa a ser: "Abra o pedido e toque em Tive um problema. Conte o que houve e, se puder, mande uma foto. A Zupt responde pelo sininho." | 13    |
| Termos de uso / Política de privacidade | Links no fim da tela: abrem as telas 34 e 35                                                                                                      | 14    |

### Tela 17 — Entrar

| Botão                     | O que faz                                                                                                                             | Etapa |
| ------------------------- | ------------------------------------------------------------------------------------------------------------------------------------- | ----- |
| E-mail / Senha / olho     | O olho mostra ou esconde a senha                                                                                                      |       |
| Esqueci a senha           | Abre Esqueci a senha                                                                                                                  |       |
| Entrar                    | Confere o e-mail (formato) e a senha (6 letras ou mais), entra e volta para onde estava (ou para o Início)                            | 3     |
| Entrar com Google         | Entra com a conta de exemplo                                                                                                          | 3     |
| Criar conta               | Abre Criar conta                                                                                                                      |       |
| E-mail do dono            | `dono@exemplo.com` com qualquer senha válida: entra como dono, e o Perfil passa a mostrar o Painel da Zupt                            | 12    |
| Depois de excluir a conta | Entrar usa os dados da conta de exemplo, com o e-mail digitado (seção 8, Excluir minha conta)                                         | 14    |
| Frase do Google           | Embaixo de "Entrar com Google": "Ao entrar com o Google, você aceita os Termos de uso e a Política de privacidade", com os dois links | 14    |

### Tela 18 — Criar conta

| Botão                                                    | O que faz                                                                                                                 | Etapa |
| -------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------- | ----- |
| Criar conta                                              | Confere nome, celular (11 números), e-mail e senha (6 ou mais); cria a conta, entra e abre o Início                       | 3     |
| Entrar                                                   | Abre Entrar                                                                                                               |       |
| E-mail do dono                                           | Não pode ser usado: "Este e-mail já tem conta. Toque em Entrar."                                                          | 12    |
| Li e aceito os Termos de uso e a Política de privacidade | Caixinha obrigatória; os nomes abrem as telas 34 e 35. Sem marcar: "Marque que você aceita os termos para criar a conta." | 14    |

### Tela 19 — Esqueci a senha

| Botão       | O que faz                                                                                                                                                                          | Etapa |
| ----------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----- |
| Enviar link | Confere o e-mail e mostra "Se houver uma conta com esse e-mail, você vai receber um link para criar uma nova senha." com "Voltar para entrar" (nenhum e-mail é enviado de verdade) | 3     |
| Entrar      | Abre Entrar                                                                                                                                                                        |       |

### Tela 20 — Editar perfil

| Botão                   | O que faz                                                                                                                                                                                                                                                                                                       | Etapa |
| ----------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----- |
| Voltar                  | Volta para o Perfil sem guardar                                                                                                                                                                                                                                                                                 | 3     |
| Nome / Celular / E-mail | Campos com conferência                                                                                                                                                                                                                                                                                          | 3     |
| Salvar                  | Guarda e volta para o Perfil já com os dados novos                                                                                                                                                                                                                                                              | 3     |
| E-mail do dono          | Trocar para o e-mail do dono mostra "Este e-mail já tem conta."; o dono que troca o próprio e-mail deixa de ser dono                                                                                                                                                                                            | 12    |
| Excluir minha conta     | No fim da tela (não aparece para o dono). Janela "Excluir sua conta?" com o que acontece e os botões "Excluir conta" e "Voltar"; confirmando, abre Entrar com "Sua conta foi excluída." (seção 8). Com pedido em andamento, mostra "Você tem um pedido em andamento. Espere ele terminar para excluir a conta." | 14    |

### Tela 21 — Lojas favoritas

| Botão                    | O que faz                                                                                                  | Etapa |
| ------------------------ | ---------------------------------------------------------------------------------------------------------- | ----- |
| Voltar                   | Volta para o Perfil                                                                                        | 3     |
| Uma loja                 | Abre a loja                                                                                                | 3     |
| Coração                  | Tira a loja dos favoritos                                                                                  | 3     |
| Sem favoritas: Ver lojas | Mostra "Toque no coração de uma loja para guardar aqui." e abre Buscar com todas as lojas                  | 3     |
| Loja fora do ar          | Só aparecem as lojas que o cliente pode ver (aprovadas e com itens); o favorito volta quando a loja voltar | 12    |

### Tela 22 — Rachar a conta

| Botão                             | O que faz                                                                                                       | Etapa |
| --------------------------------- | --------------------------------------------------------------------------------------------------------------- | ----- |
| Voltar                            | Volta para onde veio                                                                                            | 4     |
| Nome do amigo + Adicionar         | Põe o amigo na conta (até 5 amigos, além de você)                                                               | 4     |
| "x" no amigo                      | Tira o amigo; os itens dele voltam para você                                                                    | 4     |
| Compartilhar convite              | Abre o compartilhar do celular com o texto do convite; sem essa opção, copia o texto e mostra "Convite copiado" | 4     |
| − / + de cada pessoa em cada item | Diz quantas unidades de cada item são de quem (a soma sempre bate com a sacola)                                 | 4     |
| Ver Pix (de um amigo)             | Janela com o valor e um código Pix de exemplo, com "Copiar código" e "Marcar como pago" (ou "Desmarcar")        | 4     |
| Não rachar mais                   | Pergunta "Não rachar mais?"; confirmando, tira todos os amigos                                                  | 4     |
| Pronto                            | Volta para a Sacola. Com a sacola vazia, o botão vira "Escolher uma loja" e abre Buscar                         | 4     |

### Tela 23 — Conversa com a loja

| Botão                                                                              | O que faz                                               | Etapa |
| ---------------------------------------------------------------------------------- | ------------------------------------------------------- | ----- |
| Voltar                                                                             | Volta para o acompanhamento                             | 6     |
| Mensagens prontas ("Pode deixar na portaria", "Estou descendo", "Onde você está?") | Enviam a mensagem                                       | 6     |
| Campo + Enviar                                                                     | Envia o texto (até 200 letras)                          | 6     |
| Pedido terminado                                                                   | A conversa fica só para leitura                         | 6     |
| Mensagens vistas                                                                   | Abrir a conversa marca como vistas as mensagens da loja | 9     |

### Tela 34 — Termos de uso 🆕

| Botão  | O que faz                                                  | Etapa |
| ------ | ---------------------------------------------------------- | ----- |
| Voltar | Volta para onde veio (Criar conta, Entrar ou Ajuda)        | 14    |
| Texto  | Os termos, em português simples, com os tópicos da seção 8 | 14    |

### Tela 35 — Política de privacidade 🆕

| Botão  | O que faz                                                   | Etapa |
| ------ | ----------------------------------------------------------- | ----- |
| Voltar | Volta para onde veio (Criar conta, Entrar ou Ajuda)         | 14    |
| Texto  | A política, em português simples, com os tópicos da seção 8 | 14    |

### Tela 24 — Suas lojas (Painel)

| Botão             | O que faz                                                                                   | Etapa |
| ----------------- | ------------------------------------------------------------------------------------------- | ----- |
| Voltar às compras | Abre o Início                                                                               | 2     |
| Uma loja          | Abre os Pedidos da loja (mostra quantos pedidos novos ela tem)                              | 2     |
| Cadastrar loja    | Abre Cadastrar loja                                                                         | 5     |
| Situação da loja  | Etiqueta "Aguardando aprovação", "Não aprovada" ou "Suspensa" na loja que não está aprovada | 12    |

### Tela 25 — Cadastrar loja (Passo 1 de 4)

| Botão                        | O que faz                                                                                                                         | Etapa |
| ---------------------------- | --------------------------------------------------------------------------------------------------------------------------------- | ----- |
| Passo 1 — Sobre a loja       | Nome, tipo (Comida, Mercado, Farmácia ou Pet) e especialidade                                                                     | 5     |
| Passo 2 — Endereço e contato | Rua, número, complemento, bairro, cidade e celular da loja (como na tela 37). Até a Etapa 10, o cadastro tinha 3 passos, sem este | 10    |
| Passo 3 — Entrega            | Tempo médio (10 a 120 min), taxa de entrega (zero é grátis) e pedido mínimo (zero é livre)                                        | 5, 10 |
| Passo 4 — Revisar            | Mostra tudo para conferir                                                                                                         | 5, 10 |
| Continuar / Voltar           | Avança (conferindo os campos) / volta um passo                                                                                    | 5     |
| Criar loja                   | Cria a loja (fechada e sem itens) e abre Itens da loja                                                                            | 5     |
| Enviar para aprovação        | A partir da Etapa 12, no lugar de "Criar loja": cria a loja em "Aguardando aprovação" e abre Itens da loja                        | 12    |

### Tela 26 — Pedidos da loja

| Botão                                         | O que faz                                                                                                                                 | Etapa   |
| --------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------- | ------- |
| Trocar de loja                                | Abre Suas lojas                                                                                                                           | 2       |
| Abas Novos / Em preparo / Na rua / Concluídos | Filtram os pedidos (com a contagem de cada aba)                                                                                           | 2       |
| Um pedido                                     | Abre o Pedido (lado da loja)                                                                                                              | 2       |
| "Nova mensagem"                               | Etiqueta no cartão do pedido quando o cliente mandou mensagem que a loja ainda não viu                                                    | 9       |
| Aberta / Fechada                              | Liga ou desliga o recebimento de pedidos; fica desligado enquanto a loja não está aprovada                                                | 5, 12   |
| Barra inferior do painel                      | Pedidos / Itens / Dados (Etapa 5); a aba Vendas entra na Etapa 6. Na Etapa 9, a aba Pedidos ganha a bolinha com o número de pedidos novos | 5, 6, 9 |
| Faixa da situação                             | No topo das 4 abas do painel (Pedidos, Itens, Dados e Vendas) quando a loja não está aprovada (seção 8)                                   | 12      |

### Tela 27 — Pedido (lado da loja)

| Botão                         | O que faz                                                                                                                                  | Etapa |
| ----------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------ | ----- |
| Voltar                        | Volta para os Pedidos da loja                                                                                                              | 2     |
| Aceitar                       | "Aguardando a loja" → Aceito                                                                                                               | 2     |
| Recusar                       | Janela com os motivos ("Sem um dos itens", "Loja cheia agora", "Fora da área de entrega", "Outro motivo" com texto) e Confirmar → Recusado | 2     |
| Começar a preparar            | Aceito → Preparando                                                                                                                        | 2     |
| Saiu para entrega             | Janela para escolher o entregador e Confirmar → Saiu para entrega                                                                          | 2     |
| Entregador chegou             | Saiu para entrega → Chegou                                                                                                                 | 2     |
| Confirmar entrega             | Campo do código de entrega; código certo → Entregue; errado mostra "O código não confere."                                                 | 2     |
| Cobrar na entrega             | Mostra o valor a cobrar, a forma de pagamento e o troco                                                                                    | 2, 4  |
| Mensagens                     | Abre a Conversa com o cliente. Na Etapa 9, mostra o número de mensagens novas do cliente                                                   | 6, 9  |
| Ligar para o cliente          | Janela com o celular do cliente e o botão "Ligar"                                                                                          | 6     |
| Avaliação e Problema relatado | Aparecem quando o cliente envia. Na Etapa 13, o problema respondido mostra "Respondido pela Zupt" e a resposta                             | 6, 13 |
| Cliente de conta excluída     | Aparece como "Cliente", sem o botão "Ligar para o cliente"                                                                                 | 14    |

### Tela 28 — Conversa com o cliente

Igual à tela 23, do lado da loja, com as mensagens prontas "Já saiu para entrega", "Estou chegando" e "Pode descer". **Etapa 6.** Na **Etapa 9**, abrir a conversa marca como vistas as mensagens do cliente.

### Tela 29 — Itens da loja

| Botão                    | O que faz                                               | Etapa |
| ------------------------ | ------------------------------------------------------- | ----- |
| Novo item                | Abre o formulário vazio                                 | 5     |
| Um item                  | Abre a edição                                           | 5     |
| Disponível (interruptor) | Pausa ou libera o item na hora para o cliente           | 5     |
| Sem itens                | Mostra "Adicione o primeiro item" com o botão Novo item | 5     |
| Faixa da situação        | Igual à dos Pedidos da loja                             | 12    |

### Tela 30 — Item da loja

| Botão                                                                                              | O que faz                                                                                               | Etapa |
| -------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------- | ----- |
| Nome, descrição (até 300 letras desde a versão 7.33; antes, 120), preço, seção (existente ou nova) | Campos com conferência (nome e preço maior que zero são obrigatórios)                                   | 5     |
| Foto                                                                                               | Escolhe uma das fotos de exemplo ou "Sem foto". Na Etapa 10, ganha "Enviar do celular" (seção 8, Fotos) | 5, 10 |
| Disponível                                                                                         | Interruptor                                                                                             | 5     |
| Opções                                                                                             | Adicionar opções, Editar e Apagar, como em 16.14; valem quando o item é salvo                           | 40    |
| Salvar item                                                                                        | Guarda e volta para Itens da loja                                                                       | 5     |
| Apagar item                                                                                        | Pergunta "Apagar item?"; confirmando, apaga                                                             | 5     |

### Tela 31 — Dados da loja

Até a Etapa 9 (como foi feita na Etapa 5):

| Botão                                           | O que faz                                      | Etapa |
| ----------------------------------------------- | ---------------------------------------------- | ----- |
| Aberta / Fechada                                | Liga ou desliga o recebimento de pedidos       | 5     |
| Nome, especialidade, tipo, tempo, taxa e mínimo | Campos com conferência                         | 5     |
| Entregadores: Adicionar entregador / remover    | Nome e celular de cada entregador              | 5     |
| Salvar                                          | Guarda; o app do cliente já mostra o que mudou | 5     |
| Trocar de loja / Voltar às compras              | Abre Suas lojas / Início                       | 5     |

A partir da Etapa 10, vira o **menu da loja**: os campos e o Salvar passam para as telas 36 e 39, e a tela fica assim:

| Botão                              | O que faz                                                                                       | Etapa |
| ---------------------------------- | ----------------------------------------------------------------------------------------------- | ----- |
| Aberta / Fechada                   | Igual a antes; fica desligado enquanto a loja não está aprovada                                 | 5, 12 |
| Cartão da loja                     | Logo, nome e link da loja                                                                       | 10    |
| Ver minha loja                     | Abre a página da loja como o cliente vê (prévia, que chega na Etapa 11)                         | 11    |
| Compartilhar                       | Abre o compartilhar do celular com o link; sem essa opção, copia o link e mostra "Link copiado" | 10    |
| Perfil da loja                     | Abre a tela 36 (texto da linha: "Logo, capa, nome e sobre")                                     | 10    |
| Endereço e contato                 | Abre a tela 37 (texto da linha: o endereço da loja, ou "Falta preencher")                       | 10    |
| Horário                            | Abre a tela 38 (texto da linha: "Hoje: 18:00 às 23:30", "Hoje: fechado" ou "Falta preencher")   | 10    |
| Entrega e entregadores             | Abre a tela 39 (texto da linha: tempo, taxa e número de entregadores)                           | 10    |
| Faixa da situação                  | Igual à dos Pedidos da loja; na loja "Não aprovada", com o botão **Pedir nova análise**         | 12    |
| Trocar de loja / Voltar às compras | Abre Suas lojas / Início                                                                        | 5     |

### Tela 32 — Vendas

| Botão              | O que faz                                                                                                       | Etapa |
| ------------------ | --------------------------------------------------------------------------------------------------------------- | ----- |
| Resumo             | Pedidos entregues, total vendido em itens, parte da loja, parte da Zupt (8%) e taxas de entrega (do entregador) | 6     |
| Um pedido da lista | Abre o Pedido (lado da loja)                                                                                    | 6     |
| Faixa da situação  | Igual à dos Pedidos da loja                                                                                     | 12    |

### Tela 36 — Perfil da loja 🆕

| Botão                              | O que faz                                                                           | Etapa |
| ---------------------------------- | ----------------------------------------------------------------------------------- | ----- |
| Voltar                             | Volta para Dados da loja sem guardar                                                | 10    |
| Logo: Enviar do celular / Sem foto | Escolhe uma foto da galeria ou da câmera (aparece na hora) ou volta ao desenho do Z | 10    |
| Capa: Enviar do celular / Sem foto | O mesmo, para a foto grande do topo da loja                                         | 10    |
| Fotos da loja: Enviar / X          | Desde o Polimento 18 (7.52): até 6 fotos 4 por 3, enquadradas; o X tira uma         |       |
| Nome, tipo e especialidade         | Os mesmos campos e conferências do cadastro                                         | 10    |
| Sobre a loja                       | Texto opcional de até 300 letras, com a contagem embaixo                            | 10    |
| Salvar                             | Confere, guarda e volta para Dados da loja; o app do cliente já mostra              | 10    |

### Tela 37 — Endereço e contato 🆕

| Botão                                    | O que faz                                                                                | Etapa |
| ---------------------------------------- | ---------------------------------------------------------------------------------------- | ----- |
| Voltar                                   | Volta para Dados da loja sem guardar                                                     | 10    |
| Rua, número, complemento, bairro, cidade | Os mesmos campos, tamanhos e mensagens de Endereço (tela 8); só o complemento é opcional | 10    |
| Celular da loja                          | 11 números, com a mesma conferência do celular da conta                                  | 10    |
| Salvar                                   | Confere, guarda e volta para Dados da loja                                               | 10    |

### Tela 38 — Horário 🆕

| Botão                                          | O que faz                                                                                          | Etapa |
| ---------------------------------------------- | -------------------------------------------------------------------------------------------------- | ----- |
| Voltar                                         | Volta para Dados da loja sem guardar                                                               | 10    |
| Frase do topo                                  | "O horário aparece para os clientes. Quem liga e desliga os pedidos é o botão Aberta / Fechada."   | 10    |
| Cada dia (segunda a domingo): Aberto / Fechado | Interruptor; ao ligar um dia vazio, as horas começam em 08:00 e 18:00                              | 10    |
| Abre / Fecha                                   | Campos de hora do próprio celular                                                                  | 10    |
| Repetir em todos os dias                       | Embaixo de segunda: copia o horário de segunda (aberto ou fechado, e as horas) para os outros dias | 10    |
| Salvar                                         | Confere, guarda e volta para Dados da loja                                                         | 10    |

### Tela 39 — Entrega e entregadores 🆕

| Botão                                        | O que faz                                                                                                                                                                                                                                                                                            | Etapa        |
| -------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------ |
| Voltar                                       | Volta para Dados da loja sem guardar                                                                                                                                                                                                                                                                 | 10           |
| Tempo médio, taxa de entrega e pedido mínimo | Os mesmos campos e conferências que estavam em Dados da loja                                                                                                                                                                                                                                         | 10           |
| Entregadores: Adicionar entregador / remover | Os mesmos de antes                                                                                                                                                                                                                                                                                   | 10           |
| Taxa por bairro                              | Bairros com taxa própria, como em 16.15                                                                                                                                                                                                                                                              | 41           |
| Conheço este entregador                      | Ao adicionar um entregador, a caixinha obrigatória "Conheço este entregador e me responsabilizo por ele."; sem marcar, aparece "Marque que você conhece este entregador e se responsabiliza por ele." e o entregador não entra na lista. Depois de cada convite, e no Cancelar, ela volta desmarcada | Polimento 61 |
| Salvar                                       | Confere, guarda e volta para Dados da loja                                                                                                                                                                                                                                                           | 10           |

### Painel da Zupt — regras das telas 40 a 45

- Só o dono entra. Fora da conta: "Entre na sua conta", como no Painel da loja. Dentro de outra conta: "Esta área é só para o dono da Zupt." com o botão "Voltar para o início".
- Barra inferior: Início e Lojas (Etapa 12); Pedidos e Problemas entram na Etapa 13. A aba Lojas tem a bolinha com o número de lojas aguardando aprovação; a aba Problemas, com o número de problemas sem resposta.
- O dono vê tudo, mas **não muda a etapa de nenhum pedido**: isso continua sendo só da loja e do cliente.

### Tela 40 — Início do dono 🆕

| Botão                  | O que faz                                                                                                                                             | Etapa |
| ---------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------- | ----- |
| Voltar às compras      | Abre o Início do app                                                                                                                                  | 12    |
| Resumo                 | Comissão da Zupt (8% dos itens dos pedidos entregues, em destaque), total vendido em itens, pedidos entregues, pedidos em andamento e lojas aprovadas | 12    |
| Aguardando aprovação   | Cartão com o número de lojas esperando; abre Lojas já no filtro "Aguardando aprovação"                                                                | 12    |
| Problemas sem resposta | Cartão com o número; abre Problemas                                                                                                                   | 13    |

### Tela 41 — Lojas 🆕

| Botão       | O que faz                                                                                                     | Etapa |
| ----------- | ------------------------------------------------------------------------------------------------------------- | ----- |
| Filtros     | Todas, Aguardando aprovação, Aprovadas, Suspensas e Não aprovadas, com a contagem de cada um; começa em Todas | 12    |
| Uma loja    | Cartão com logo, nome, especialidade, etiqueta da situação e pedidos entregues; abre Loja (lado do dono)      | 12    |
| Lista vazia | "Nenhuma loja aqui."                                                                                          | 12    |

### Tela 42 — Loja (lado do dono) 🆕

| Botão             | O que faz                                                                                                                                                                                                                         | Etapa |
| ----------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----- |
| Voltar            | Volta para Lojas                                                                                                                                                                                                                  | 12    |
| Informações       | Logo, nome, tipo, especialidade, etiqueta da situação (e o motivo, quando houver), endereço, celular, horário, tempo, taxa, mínimo, número de itens e de entregadores (o que a loja não preencheu aparece como "Falta preencher") | 12    |
| Cobrança          | A regra da loja ("5% por venda + R$ 49,90 por mês"), Regra geral ou Regra própria, o teste grátis e **Mudar a cobrança** (tela 67), como em 16.16                                                                                 |
| Taxa por bairro   | Os bairros com taxa própria e a taxa de cada um, como em 16.15; só aparece quando a loja tem bairros                                                                                                                              | 41    |
| Ligar para a loja | Janela com o celular da loja e o botão "Ligar"                                                                                                                                                                                    | 12    |
| Vendas da loja    | Pedidos entregues, vendido em itens e comissão da Zupt                                                                                                                                                                            | 12    |
| Ver a loja        | Abre a página da loja em prévia                                                                                                                                                                                                   | 12    |
| Aprovar           | Só em "Aguardando aprovação": a loja fica Aprovada                                                                                                                                                                                | 12    |
| Não aprovar       | Só em "Aguardando aprovação": janela "Não aprovar a loja?" com o motivo (obrigatório) e Confirmar → Não aprovada                                                                                                                  | 12    |
| Suspender         | Só em "Aprovada": janela "Suspender a loja?" com o motivo (obrigatório) e Confirmar → Suspensa, fechada na hora                                                                                                                   | 12    |
| Reativar          | Só em "Suspensa": volta para Aprovada (continua fechada até a loja abrir)                                                                                                                                                         | 12    |

### Tela 43 — Pedidos (lado do dono) 🆕

| Botão       | O que faz                                                                                                                | Etapa |
| ----------- | ------------------------------------------------------------------------------------------------------------------------ | ----- |
| Filtros     | Em andamento, Entregues, Recusados e cancelados e Com problema, com a contagem de cada um; começa em Em andamento        | 13    |
| Um pedido   | Cartão com número, loja, cliente, data ou hora, total e a etapa (com as palavras da seção 4); abre Pedido (lado do dono) | 13    |
| Lista vazia | "Nenhum pedido aqui."                                                                                                    | 13    |

### Tela 44 — Pedido (lado do dono) 🆕

| Botão             | O que faz                                                                                                            | Etapa |
| ----------------- | -------------------------------------------------------------------------------------------------------------------- | ----- |
| Voltar            | Volta para onde veio (Pedidos ou Problemas)                                                                          | 13    |
| Etapa e horários  | A etapa do pedido e o horário de cada mudança                                                                        | 13    |
| Loja / Cliente    | Nomes, com "Ligar para a loja" e "Ligar para o cliente" (janela com o celular e "Ligar"; sem celular, sem o botão)   | 13    |
| Itens e valores   | Itens, totais, forma de pagamento, conta rachada e a divisão: parte da loja, parte da Zupt (8%) e taxa do entregador | 13    |
| Entregador        | O nome, quando houver                                                                                                | 13    |
| Conversa          | As mensagens entre o cliente e a loja, só para leitura                                                               | 13    |
| Avaliação         | Estrelas e comentário, quando houver                                                                                 | 13    |
| Problema relatado | Motivo, texto, foto e a etiqueta "Sem resposta" ou "Respondido" (com a resposta)                                     | 13    |
| Responder         | Só com problema sem resposta: janela com o texto (obrigatório) e "Enviar resposta" → Respondido                      | 13    |

### Tela 45 — Problemas 🆕

| Botão       | O que faz                                                                     | Etapa |
| ----------- | ----------------------------------------------------------------------------- | ----- |
| Filtros     | Sem resposta e Respondidos, com a contagem de cada um; começa em Sem resposta | 13    |
| Um problema | Cartão com o pedido, a loja, o motivo e a data; abre Pedido (lado do dono)    | 13    |
| Lista vazia | "Nenhum problema aqui."                                                       | 13    |

---

## 8. Regras de funcionamento (sem banco de dados)

**Onde os dados ficam.** Tudo fica no aparelho: sacola, pedidos, lojas, itens, fotos enviadas, endereços, conta, favoritos, avisos e mensagens. O app começa **dentro da conta de exemplo (Marina)**.

- Até a Etapa 8: guardado na aba (`sessionStorage`). Recarregar a página mantém tudo; fechar a aba ou tocar em "Recomeçar com os dados de exemplo" volta ao começo.
- **A partir da Etapa 9: guardado no aparelho (`localStorage`).** Fechar o app instalado, a aba ou o navegador mantém tudo; só "Recomeçar com os dados de exemplo" volta ao começo. Motivo: no app instalado, fechar o app apagava tudo o que a pessoa tinha feito.
- Na primeira abertura depois da Etapa 9, o que estava guardado na aba passa para o aparelho: ninguém perde o que já fez.
- Duas abas abertas ao mesmo tempo mostram sempre os mesmos dados: o que muda numa aparece na outra.

**Dados de exemplo iniciais** (`src/lib/sample-data.ts`):

- As lojas Brasa do Bairro, Cantina da Nona e Mercado Sol, com os itens de hoje.
- **Desde 27/12/2026 (Etapa C1 do [plano das telas do cliente](plano-cliente.md)), só no banco de teste:** a Farmácia Saúde e o Pet Amigo, aprovados, da conta de loja de exemplo, sem fotos (aparece o desenho do Z), "Nova" e sem pedidos de exemplo (os pedidos e os números de exemplo continuam iguais). A farmácia vende só produtos sem receita (Higiene, Cuidados e Bem-estar); o pet shop tem Cachorro, Gato e Brinquedos, com uma ração vendida por peso (de 500 em 500 g) e pedido mínimo de R$ 20,00. Um entregador em cada uma, sem conta de entregador: Bruno na farmácia e Diego no pet shop.
- O pedido 1042 em "Saiu para entrega".
- Os pedidos 1031, 1024 e 1017 entregues.
- Os avisos de hoje e um entregador de exemplo por loja (Rafael, na Brasa do Bairro).
- Farmácia e Pet começam sem lojas e mostram a mensagem de lista vazia que já existe (até 27/12/2026: desde a Etapa C1, cada uma tem a sua loja de exemplo no banco de teste; no banco de verdade, continuam sem lojas até alguém cadastrar uma).
- A partir da Etapa 10, o perfil das lojas de exemplo (as fotos de hoje continuam como logo e capa):

| Loja                      | Endereço                                          | Celular         | Horário                                                   | Sobre a loja                                                       |
| ------------------------- | ------------------------------------------------- | --------------- | --------------------------------------------------------- | ------------------------------------------------------------------ |
| Brasa do Bairro           | Rua das Palmeiras, 85, Centro, Pouso Alegre       | (35) 99801-1020 | Todos os dias, 18:00 às 23:30 (Etapa 44)                  | Hambúrguer artesanal feito na brasa, com pão da casa.              |
| Cantina da Nona           | Rua dos Ipês, 210, Jardim Novo, Pouso Alegre      | (35) 99702-3344 | Todos os dias, 11:00 às 23:00                             | Massas frescas feitas como na casa da nona.                        |
| Mercado Sol               | Rua do Comércio, 300, Centro, Pouso Alegre        | (35) 99603-5566 | Segunda a sábado, 07:00 às 21:00; domingo, 08:00 às 13:00 | Mercado do bairro com hortifrúti, padaria e o básico do dia a dia. |
| Farmácia Saúde (Etapa C1) | Rua das Hortênsias, 52, Centro, Pouso Alegre      | (35) 99504-2121 | Todos os dias, 07:00 às 22:00                             | Farmácia do bairro com higiene, cuidados e bem-estar.              |
| Pet Amigo (Etapa C1)      | Rua dos Girassóis, 140, Jardim Novo, Pouso Alegre | (35) 99405-6767 | Segunda a sábado, 08:00 às 19:00; domingo, 09:00 às 13:00 | Pet shop com ração, petiscos e brinquedos para cachorro e gato.    |

- A partir da Etapa 12, as três lojas de exemplo começam **Aprovadas**.

**Pedido** (regras em `src/lib/orders.ts`, com testes):

- **Número**: o próximo depois do maior que existe (o primeiro novo é 1043).
- **Código de entrega**: 4 números sorteados quando o pedido é feito.
- **Horários**: o relógio do aparelho em cada mudança de etapa. "Chega às" = hora do aceite + tempo médio da loja.
- **Congelado ao fazer o pedido**: itens, observações, preços, totais, endereço, forma de pagamento, troco e conta rachada. Mudanças posteriores na loja não alteram pedidos já feitos.
- **Mudanças permitidas** (nenhuma outra):

| De                | Para                               | Quem    |
| ----------------- | ---------------------------------- | ------- |
| Aguardando a loja | Aceito                             | Loja    |
| Aguardando a loja | Recusado (com motivo)              | Loja    |
| Aguardando a loja | Cancelado                          | Cliente |
| Aceito            | Preparando                         | Loja    |
| Preparando        | Saiu para entrega (com entregador) | Loja    |
| Saiu para entrega | Chegou                             | Loja    |
| Chegou            | Entregue (com o código certo)      | Loja    |

- **Avisos criados**: Pedido aceito; [loja] está preparando; [entregador] saiu com o seu pedido; [entregador] chegou; Pedido entregue; Como foi a [loja]?; Pedido recusado; Nova mensagem de [loja]; e, a partir da Etapa 13, A Zupt respondeu o seu relato.

**Sacola** (regras de hoje mantidas): uma loja por vez; valor mínimo; endereço obrigatório; entrar na conta para fazer pedido. Loja fechada ou item indisponível impedem o pedido, com a explicação na tela.

**Conta rachada** (regras em `src/lib/cart.ts`, em centavos, com testes):

- Participantes: você e até 5 amigos.
- Cada unidade de cada item é de uma pessoa; por padrão, tudo é seu.
- A entrega é dividida por igual entre quem tem pelo menos um item; os centavos que sobram ficam com você.
- Cada amigo paga a parte dele no Pix (simulado com "Marcar como pago").
- **Você paga na entrega**: o total menos o que os amigos já pagaram. O troco é calculado sobre esse valor.
- Dá para fazer o pedido mesmo com amigo pendente: a parte dele entra no que você paga na entrega.

**Avaliação**: a nota fica no pedido e atualiza a nota da loja (média com as avaliações de exemplo).

**Vendas**: contam só os pedidos entregues da loja. Parte da Zupt = 8% dos itens; parte da loja = itens − 8%; taxas de entrega = do entregador.

**Conta (simulada)**: e-mail precisa de "@" e ponto; senha com 6 letras ou mais; celular com 11 números; nome obrigatório. Entrar aceita qualquer e-mail e senha válidos (não há banco para conferir). Criar conta e Editar perfil trocam os dados mostrados no app.

**Loja nova**: começa fechada e sem itens. Só aparece para o cliente quando tem pelo menos um item. Sem foto, usa o desenho do "Z" (`ZMark`) sobre um fundo `tint`. A partir da Etapa 10, começa também sem logo, sem capa, sem horário e sem texto "Sobre", com o endereço e o celular do cadastro. A partir da Etapa 12, começa em "Aguardando aprovação" e só aparece para o cliente depois de aprovada (e com pelo menos um item).

**App instalável (PWA)** (Etapa 8, pedido do dono em 19/12/2026):

- O Zupt pode ser instalado no celular como um app, com o ícone do Zupt (o mesmo desenho do `favicon.svg`) e o nome "Zupt".
- Aberto pelo ícone, ocupa **a tela inteira**: no Android, esconde a barra de cima (horário) e a barra de navegação de baixo do celular. Arrastando a borda da tela, o próprio Android mostra as barras por um instante.
  - **Desfeito na versão 7.31, a pedido do dono (o gesto de minimizar não funcionava):** ~~na versão 7.30, no Android, o primeiro toque na tela pede a tela inteira ao Chrome, para o celular não deixar uma faixa preta no lugar da câmera. Com a tela inteira pedida, o primeiro "voltar" do Android só sai dela (a faixa preta volta até o próximo toque); o segundo volta a tela. Na página da loja, a capa sobe até o topo, por trás da câmera, enquanto está no topo.~~
- No iPhone, o sistema não deixa esconder a barra de cima; o app abre sem a barra do navegador.
- Ao abrir, aparece a tela de abertura com o fundo verde do Zupt e o ícone.
- **Perfil → "Baixar o app"**: abre a instalação do celular. Quando o celular não oferece a instalação direta, mostra como instalar pelo menu do navegador. A linha não aparece quando o app já está aberto pelo ícone.
- O app instalado sempre busca a versão mais nova: nada fica guardado antigo no celular.

**Mensagens novas** (Etapa 9, regras em `src/lib/chat.ts`, com testes):

- Cada lado sabe quantas mensagens do outro lado ainda não viu, em cada pedido.
- Painel da loja: o cartão do pedido mostra a etiqueta "Nova mensagem" e o botão Mensagens mostra o número.
- Cliente: o botão Mensagem do acompanhamento mostra o número (o aviso no sininho continua igual).
- Abrir a conversa marca tudo como visto; do lado do cliente, os avisos "Nova mensagem" daquele pedido também ficam lidos.
- Barra do Painel da loja: a aba Pedidos mostra o número de pedidos em "Aguardando a loja".

**Fotos enviadas do celular** (Etapa 10, regras em `src/lib/upload.ts`, com testes):

- Logo, capa e foto de item podem vir da galeria ou da câmera ("Enviar do celular"). Na Etapa 13, a foto do relato de problema passa a seguir a mesma regra.
- Antes de guardar, o app reduz a foto: logo quadrada de 256 px; capa com até 960 px de largura; item e relato com até 600 px no lado maior (desde o Polimento 21, o item guarda também uma grande, até 1440 px, só para a tela do item). Assim cabem muitas fotos no aparelho.
  - **Desde a versão 7.29 (pedido do dono, 23/12/2026):** a capa é sempre 16 por 9, em 960 × 540. A logo e a capa passam antes pela janela "Enquadre a logo" ou "Enquadre a capa": a loja arrasta a foto e usa o "Aproximar" (até 3 vezes); começa no meio da foto. "Usar esta foto" guarda o que está no quadro; "Cancelar" deixa a foto de antes. O quadro nunca passa da borda da foto.
  - No Perfil da loja, embaixo de "Logo": "Foto quadrada, de pelo menos 256 × 256. JPG, PNG ou WEBP. Depois de escolher, você enquadra."; embaixo de "Capa": "Foto deitada, no formato 16 por 9 (como 1920 × 1080). JPG, PNG ou WEBP. Depois de escolher, você enquadra."
  - A capa aparece no formato 16 por 9 na página da loja, no "Sobre" e no Perfil da loja (no computador, até 480 px de largura, como na página da loja).
  - **Desde o Polimento 8 (7.42):** a capa é guardada em 1440 × 810 (três vezes os 480 px da página), nítida nos celulares de tela boa. Vale para as capas enviadas depois; as de antes continuam em 960 × 540 até a loja enviar de novo. Uma foto cheia de detalhes que passaria de 2 MB vai de novo um pouco mais leve, para sempre caber.
  - **Desde o Polimento 18 (7.52):** as fotos da loja (até 6, a galeria de Sobre a loja) passam pela janela "Enquadre a foto", no formato 4 por 3, e são guardadas em 1200 × 900. Embaixo de "Fotos da loja": "Até 6 fotos deitadas, no formato 4 por 3: a fachada, a cozinha, a equipe, o ambiente. JPG, PNG ou WEBP. Depois de escolher, você enquadra."
- Só fotos JPG, PNG ou WEBP (o celular só oferece esses; o iPhone transforma as fotos dele em JPG): outro tipo de arquivo mostra "Escolha uma foto JPG, PNG ou WEBP."
- Se o aparelho não tiver espaço, a foto não entra e aparece "Não deu para guardar a foto. Tente outra foto."
- A logo aparece nas listas (Início, Buscar, Lojas favoritas, Suas lojas, Painel da Zupt) e sobre a capa na página da loja. A capa é a foto grande do topo da página da loja. Sem logo ou sem capa, aparece o desenho do Z, como hoje.
- Sem banco, as fotos enviadas ficam só no aparelho.

**Perfil, endereço e contato da loja** (Etapa 10, regras em `src/lib/catalog.ts`, com testes):

- Nome, tipo e especialidade: as mesmas conferências do cadastro.
- Sobre a loja: opcional, até 300 letras ("O texto pode ter até 300 letras.").
- Endereço: rua (até 80 letras), número (até 10), complemento (opcional, até 40), bairro (até 50) e cidade (até 50), com as mensagens de Endereço ("Preencha rua." etc.).
- Celular da loja: 11 números, com a mesma mensagem do celular da conta.
- Lojas criadas em testes antes da Etapa 10 ficam sem endereço, celular e horário até a loja preencher: as linhas de Dados da loja mostram "Falta preencher" e, em Sobre a loja, o endereço e o "Ligar para a loja" não aparecem.

**Horário da loja** (Etapas 10 e 11, regras em `src/lib/hours.ts`, com testes):

- Para cada dia da semana: Aberto, com a hora de abrir e a de fechar, ou Fechado.
- Hora de fechar menor que a de abrir quer dizer que fecha depois da meia-noite (ex.: 18:00 às 02:00). As duas não podem ser iguais.
- Mensagens: "Digite a hora de abrir e a de fechar." e "A hora de fechar precisa ser diferente da de abrir."
- O horário é **informativo**: aparece para o cliente como "Hoje: 18:00 às 23:30" ou "Hoje: fechado". **Quem liga e desliga os pedidos continua sendo o botão Aberta / Fechada.**
- "Hoje" é o dia da semana do relógio do aparelho.
- Loja sem horário salvo: a linha "Hoje" não aparece e Sobre a loja mostra "Horário não informado."

**Link da loja** (Etapas 10 e 11):

- Cada loja tem um link próprio: o endereço do app + `/loja/` + o nome da loja sem acentos (ex.: `/loja/brasa-do-bairro`).
- O link nasce no cadastro e **não muda**, nem se a loja trocar de nome: quem já tem o link continua achando a loja.
- Compartilhar usa o compartilhar do celular (WhatsApp, Instagram etc.); sem essa opção, copia o link e mostra "Link copiado" com o texto "Cole o link onde quiser divulgar a sua loja."
- Quem abre o link vê a página da loja e pede normalmente (para fazer o pedido, entra na conta, como hoje).
- O link aberto direto (e a prévia do WhatsApp e o Google, que leem a página) já vem com o nome da loja na aba e na prévia, lido no banco do endereço: "Curto Burguer | Zupt"; o link de um item, "X-Salada | Curto Burguer | Zupt"; o de "Sobre a loja", "Sobre a Curto Burguer | Zupt". Loja que o cliente não vê (não aprovada, sem itens ou que não existe) fica "Loja | Zupt", sem o Google guardar (fechamento, Etapa 3).

**Prévia** (Etapa 11):

- "Ver minha loja" (Painel da loja) e "Ver a loja" (Painel da Zupt) abrem a página da loja como o cliente vê, com a faixa "Prévia: é assim que os clientes veem esta loja".
- Abre em qualquer situação: aguardando aprovação, fechada ou sem itens (sem itens, mostra "Ainda sem itens.").
- Na prévia não dá para pedir: sem coração, sem "+", sem "Ver sacola", e os itens não abrem. Sobre a loja abre normalmente. Voltar volta para o painel de onde veio.

**Situação da loja** (Etapa 12, regras em `src/lib/admin.ts`, com testes). Mudanças permitidas (nenhuma outra):

| De                   | Para                                      | Quem |
| -------------------- | ----------------------------------------- | ---- |
| Aguardando aprovação | Aprovada                                  | Dono |
| Aguardando aprovação | Não aprovada (com motivo)                 | Dono |
| Aprovada             | Suspensa (com motivo)                     | Dono |
| Suspensa             | Aprovada (Reativar)                       | Dono |
| Não aprovada         | Aguardando aprovação (Pedir nova análise) | Loja |

- O cliente só vê (listas, busca, Lojas favoritas e link) a loja **Aprovada com pelo menos um item**. Fora da prévia, as outras mostram "Loja não encontrada" e os itens delas, "Item não encontrado".
- Só a loja Aprovada pode abrir (nas outras, o botão Aberta / Fechada fica desligado) e receber pedido; a regra do pedido recusa loja não aprovada.
- **Suspender fecha a loja na hora.** Os pedidos que já estavam em andamento continuam até o fim, normalmente. Reativar volta para Aprovada, ainda fechada: a loja abre quando quiser.
- Motivo: obrigatório, até 200 letras ("Escreva o motivo." e "O motivo pode ter até 200 letras.").
- Lojas criadas em testes antes da Etapa 12 ficam Aprovadas: nada some de quem já testou.
- Faixa no topo das 4 abas do Painel da loja:
  - Aguardando aprovação: "Sua loja está esperando a aprovação da Zupt. Enquanto isso, monte os itens e o perfil."
  - Não aprovada: "A Zupt não aprovou a sua loja: [motivo]". Em Dados da loja, com o botão "Pedir nova análise".
  - Suspensa: "A Zupt suspendeu a sua loja: [motivo]"

**Dono da Zupt** (Etapa 12, regras em `src/lib/admin.ts`, com testes):

- A conta do dono é a do e-mail `dono@exemplo.com`. Entra com qualquer senha válida, como as outras contas do protótipo.
- Dentro da conta do dono, o Perfil mostra "Painel da Zupt". Saindo da conta, ou entrando com outro e-mail (ou com o Google), o Painel da Zupt fecha.
- Ninguém cria conta com o e-mail do dono ("Este e-mail já tem conta. Toque em Entrar.") nem troca o próprio e-mail para ele ("Este e-mail já tem conta."). Se o dono trocar o próprio e-mail, deixa de ser dono: é o e-mail que identifica o dono.
- O dono também compra como cliente, normalmente.
- O dono vê lojas, pedidos, mensagens e relatos, mas não muda a etapa de nenhum pedido.
- Números do Painel da Zupt: comissão da Zupt = soma dos 8% de todos os pedidos entregues (a mesma conta de Vendas); vendido em itens = soma dos itens dos pedidos entregues; em andamento = pedidos em Aguardando a loja, Aceito, Preparando, Saiu para entrega ou Chegou.

**Problemas relatados** (Etapa 13, regras em `src/lib/admin.ts`, com testes):

- Todo relato enviado pelo cliente aparece em Problemas, como "Sem resposta".
- Responder: texto obrigatório, até 300 letras ("Escreva a resposta." e "A resposta pode ter até 300 letras."). Enviada, o problema fica "Respondido" e a resposta não muda mais.
- O cliente recebe o aviso "A Zupt respondeu o seu relato" (o texto do aviso é a resposta; abre o Resumo) e vê a "Resposta da Zupt" no acompanhamento e no Resumo do pedido.
- A loja vê "Respondido pela Zupt" e a resposta no Pedido (lado da loja).
- Um relato novo no mesmo pedido substitui o anterior e volta para "Sem resposta".

**Termos de uso e Política de privacidade** (Etapa 14). Textos curtos, em português simples, que só contam o que o app faz de verdade. No topo de cada um: "Texto provisório, para teste. Será revisado por um advogado antes do lançamento." Contato do responsável: "(a definir)", até o dono informar (pendência no checklist).

- **Termos de uso** — tópicos:
  1. O que é o Zupt: liga clientes a lojas de comida, mercado, farmácia e pet; a Zupt não prepara nem entrega os pedidos, cada loja cuida do seu pedido e do seu entregador.
  2. Sua conta: dados verdadeiros; a senha é sua; dá para excluir a conta quando quiser, em Editar perfil.
  3. Pedidos e pagamento: o pagamento é feito na entrega (Pix, cartão ou dinheiro), direto para a loja; dá para cancelar enquanto a loja não aceitou; a loja pode recusar, sempre com motivo.
  4. Conta rachada: cada amigo paga a parte dele no Pix e quem fez o pedido paga o resto na entrega.
  5. Lojas: cada loja responde pelos itens, preços, preparo, entrega e pelas informações da sua página; a Zupt fica com 8% do valor dos itens de cada pedido entregue; a taxa de entrega é do entregador; a Zupt aprova, não aprova ou suspende lojas, sempre com motivo.
  6. Problemas: relate pelo pedido, em "Tive um problema"; a Zupt responde pelo app.
  7. Mudanças nestes termos: avisadas no app.
  8. Contato: (a definir).
- **Política de privacidade** — tópicos:
  1. Dados que guardamos: nome, celular, e-mail, endereços de entrega, pedidos, mensagens com a loja, avaliações e relatos (com a foto, se você mandar). Das lojas: nome, endereço, celular, horário, fotos e o nome e o celular dos entregadores.
  2. Para que usamos: fazer o pedido chegar (a loja vê o seu nome, celular, endereço e o pedido), mostrar os seus pedidos, responder aos problemas e calcular as vendas.
  3. Quem vê: a loja do pedido e a equipe da Zupt, para ajudar em problemas. Não vendemos os seus dados.
  4. Onde ficam: no banco de dados do Zupt (Supabase), em servidores no Brasil (São Paulo); na versão de teste, só com dados de teste. **(Etapa 58, 17.17.)**
  5. Seus direitos (LGPD): ver e corrigir os seus dados (Editar perfil) e excluir a conta (Editar perfil → Excluir minha conta).
  6. Contato do responsável pelos dados: (a definir).

**Aceite dos termos** (Etapa 14): Criar conta só funciona com a caixinha "Li e aceito os Termos de uso e a Política de privacidade" marcada. Entrar com Google mostra a frase "Ao entrar com o Google, você aceita os Termos de uso e a Política de privacidade".

**Excluir minha conta** (Etapa 14, regras em `src/lib/account.ts`, com testes; exigência da LGPD e da loja de apps do Google):

- Fica no fim do Editar perfil. Não aparece para o dono.
- Com pedido em andamento, não exclui: "Você tem um pedido em andamento. Espere ele terminar para excluir a conta."
- A janela "Excluir sua conta?" diz: "Seus dados, endereços e lojas favoritas serão apagados. Os pedidos que você já fez continuam com as lojas, sem o seu nome, o seu celular e o seu endereço (só o bairro). Isso não tem volta." Botões: "Excluir conta" (vermelho) e "Voltar".
- Confirmando: apaga nome, celular, e-mail, endereços, favoritos, sacola, conta rachada e avisos. Nos pedidos já feitos, o nome vira "Cliente" e o celular sai; esses pedidos somem de Pedidos e de "Seu último pedido", mas continuam no Painel da loja e no Painel da Zupt (e as conversas também). Sai da conta e abre Entrar com "Sua conta foi excluída."
- As lojas não são apagadas: no protótipo, as lojas não pertencem a uma conta.
- Sem banco, depois de excluir não sobra conta no aparelho: Entrar passa a usar os dados da conta de exemplo, com o e-mail digitado (como o Entrar com Google), e Criar conta cria uma conta nova.

**Onde fica cada coisa no código**:

- Regras em `src/lib` (`cart.ts`, `orders.ts`, e `validation.ts` para os campos).
- Regras das etapas novas: `storage.ts` (guardar no aparelho, Etapa 9), `chat.ts` (mensagens novas, Etapa 9), `upload.ts` (fotos, Etapa 10), `catalog.ts` (perfil, endereço e contato, Etapa 10), `hours.ts` (horário, Etapa 10), `admin.ts` (dono, situação da loja e problemas, Etapas 12 e 13) e `account.ts` (excluir conta, Etapa 14).
- Estado do app no `AppProvider` (`useApp`).
- Telas em `src/routes`.
- Testes em `src/test`.

---

## 9. Etapas (nesta ordem, uma por vez)

Ciclo de **toda** etapa:

1. Atualizar a `main` e ler esta fonte da verdade e o checklist.
2. Criar a branch `etapa-N`.
3. Fazer **só** os itens da etapa.
4. Rodar testes e build; abrir cada tela no tamanho de celular; conferir item por item.
5. Fazer o merge na `main` (o Lovable sincroniza).
6. Marcar o checklist com a data.
7. Avisar o dono em português simples: o que mudou, como testar e qual é a próxima etapa.
8. **Esperar o "pode seguir".**

Se um teste falhar ou algo não bater com este arquivo, **não fazer o merge**.

| Etapa | Nome                                | O que entrega                                                                                                                                                                                                                        |
| ----- | ----------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| 0     | Fonte da verdade                    | Este arquivo, o checklist e as regras no `CLAUDE.md` e no `AGENTS.md`                                                                                                                                                                |
| 1     | Pedido de verdade                   | Regras do pedido; pedidos guardados; Fazer pedido cria o pedido; acompanhamento, Pedidos, Avisos, Resumo, Avaliar e Relatar problema ligados ao pedido real; Cancelar; Seu último pedido real; Recomeçar com os dados de exemplo     |
| 2     | Painel da loja: pedidos             | Suas lojas; Pedidos da loja; Pedido (lado da loja) com Aceitar, Recusar, Começar a preparar, Saiu para entrega, Entregador chegou e Confirmar entrega; sai o "Só para teste"; link "Abrir no painel"                                 |
| 3     | Conta e perfil                      | Entrar, Google, Criar conta, Esqueci a senha, Sair; conta exigida para pedir, ver Pedidos, Perfil e Painel; Editar perfil; favoritos e Lojas favoritas; Buscar na loja                                                               |
| 4     | Rache a conta                       | Tela Rachar a conta; divisão por item; Pix dos amigos; você paga o resto na entrega; cartão na Sacola; Resumo; Ajuda; Convidar amigos no Início                                                                                      |
| 5     | Itens e dados da loja               | Itens da loja; Item da loja; Dados da loja (aberta ou fechada, entregadores); Cadastrar loja; barra do painel; efeitos no app do cliente                                                                                             |
| 6     | Conversa, notas e vendas            | Conversa com a loja e com o cliente; Ligar; avaliação e problema no painel; nota da loja atualizada; Vendas                                                                                                                          |
| 7     | Revisão final                       | Percorrer todos os fluxos da seção 6; conferir **todos** os botões da seção 7; zero "Em breve"; textos, palavras e cores; celular pequeno; testes e build                                                                            |
| 8     | App instalável (PWA)                | Instalar no celular com o ícone do Zupt; abrir em tela inteira (sem a barra de cima e a de baixo do celular); tela de abertura; "Baixar o app" no Perfil (seção 8)                                                                   |
| 9     | Ajustes do que já existe            | Dados guardados no aparelho até "Recomeçar" (passando o que estava na aba); duas abas sempre iguais; mensagens novas dos dois lados ("Nova mensagem" no cartão, número no botão); bolinha de pedidos novos na barra do painel        |
| 10    | Perfil da loja                      | Dados da loja vira o menu da loja; Perfil da loja (logo, capa, nome, sobre), Endereço e contato, Horário, Entrega e entregadores; fotos enviadas do celular (também no item); Cadastrar loja em 4 passos; dados de exemplo das lojas |
| 11    | A loja como site próprio            | Página da loja com logo, "Hoje", Sobre a loja e Compartilhar; tela Sobre a loja (endereço, Ligar, horário, avaliações); Prévia, aberta pelo "Ver minha loja" de Dados da loja                                                        |
| 12    | Painel da Zupt: lojas               | Conta do dono; Painel da Zupt no Perfil; Início do dono; Lojas; Loja (lado do dono) com Aprovar, Não aprovar, Suspender e Reativar; situação da loja e os efeitos no app do cliente e no Painel da loja; Enviar para aprovação       |
| 13    | Painel da Zupt: pedidos e problemas | Pedidos e Pedido (lado do dono); Problemas; Responder; aviso e "Resposta da Zupt" para o cliente; "Respondido pela Zupt" para a loja; foto do relato guardada; Ajuda atualizada                                                      |
| 14    | Conta e privacidade                 | Termos de uso; Política de privacidade; aceite no Criar conta e frase no Entrar com Google; links na Ajuda; Excluir minha conta                                                                                                      |
| 15    | Revisão final 2                     | Percorrer todos os fluxos da seção 6 (F1 a F13); conferir **todos** os botões da seção 7 (telas 1 a 45); zero "Em breve"; textos, palavras e cores; celular pequeno; app instalado; testes e build                                   |

**O que consultar em cada etapa nova** (ler tudo antes de começar e conferir tudo no fim):

| Etapa | Telas (seções 5 e 7)                                                      | Regras (seção 8)                                                                               | Fluxos (seção 6) |
| ----- | ------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------- | ---------------- |
| 9     | 9, 15, 23, 26, 27, 28 (e a barra do painel nas telas 26, 29, 31 e 32)     | Onde os dados ficam; Mensagens novas                                                           | F7, F8           |
| 10    | 25, 30, 31, 36, 37, 38, 39                                                | Dados de exemplo iniciais; Loja nova; Fotos; Perfil, endereço e contato; Horário; Link da loja | F6, F9           |
| 11    | 3, 31, 33                                                                 | Horário; Link da loja; Prévia                                                                  | F9, F10          |
| 12    | 1, 2, 3, 4, 5, 14, 17, 18, 20, 21, 24, 25, 26, 29, 31, 32, 33, 40, 41, 42 | Loja nova; Situação da loja; Dono da Zupt                                                      | F6, F11          |
| 13    | 9, 10, 12, 15, 16, 27, 40, 43, 44, 45                                     | Fotos; Problemas relatados                                                                     | F4, F12          |
| 14    | 1, 13, 14, 16, 17, 18, 20, 27, 28, 34, 35, 44                             | Termos de uso e Política de privacidade; Aceite dos termos; Excluir minha conta                | F5, F13          |
| 15    | Todas (1 a 45)                                                            | Todas                                                                                          | F1 a F13         |

**Etapas 16 a 25 (versão 4):** a tabela das etapas e a tabela "O que consultar" delas estão na seção 14.9. O ciclo é o mesmo desta seção.

---

## 10. Testes

- **Automáticos** (`bun run test`), mantidos e ampliados:
  - dinheiro e sacola (`cart.test.ts`, já existe);
  - conta rachada;
  - mudanças de etapa, número, código e horário do pedido;
  - nota da loja;
  - conferência dos campos;
  - todas as rotas abrem;
  - nas etapas novas: guardar no aparelho e passar o que estava na aba (9); mensagens novas (9); tamanho das fotos reduzidas (10); conferência do perfil, do endereço, do celular e do horário, "Hoje" e horário depois da meia-noite (10); link da loja (10); situação da loja e quem o cliente vê (12); pedido recusado em loja não aprovada (12); e-mail do dono (12); números do Painel da Zupt (12); resposta aos problemas (13); excluir conta (14); as 45 telas abrem (15).
- **Build** (`bun run build`) sempre passando.
- **No tamanho de celular**: o Claude abre cada tela tocada na etapa num navegador do tamanho de um celular e confere com o mapa de botões.
- **Pelo dono**: o checklist de cada etapa traz o passo a passo "Como testar no celular".

---

## 11. Fora do escopo (não será feito)

- Banco de dados, login real, pagamento real, e-mail ou SMS de verdade. A partir da versão 7, o banco de dados entra pelo plano da seção 17, **só com o "pode seguir" do dono** para a Etapa 48.
- Mapa ou GPS do entregador. (As notificações com o app fechado entraram na Etapa 54, seção 17.13: o aviso de pedido novo para a loja e o de chamado para o entregador.)
- Mapa dentro do app do entregador e aviso com o app do entregador fechado (a versão 5 faz o app do entregador sem eles, seção 15).
- Fotos guardadas na internet (sem banco, as fotos enviadas pelas lojas ficam só no aparelho).
- Endereço próprio (domínio) para cada loja: o link é do Zupt (`/loja/nome-da-loja`).
- Pedido pelo WhatsApp.
- Cadastro de clientes e de entregadores no Painel da Zupt (só com banco de dados).
- Cupons, fidelidade, chat com o suporte, outros idiomas, modo escuro.
- Lojas de exemplo de Farmácia e Pet (as categorias ficam com a mensagem de vazio até alguém cadastrar uma loja). **Feito em 27/12/2026, só no banco de teste** (Etapa C1 do plano das telas do cliente, decisão D1): a Farmácia Saúde e o Pet Amigo (seção 8). No banco de verdade, continua fora.
- Cobrança da comissão de verdade (Pix automático, boleto ou nota fiscal): na versão 4, a loja paga fora do app e o dono marca como recebida (seção 14.8). O pagamento pelo app com a parte da Zupt descontada sozinha (Mercado Pago) entra **depois do banco de dados** (16.18).
- Impressão pela internet, sem um aparelho da loja ligado na impressora.
- Automação com o n8n (decisão do dono na versão 6). Na versão 7, o dono disse que pretende usar o n8n: ele fica como **opcional, depois da fase de segurança** (seção 17.3), se o dono confirmar. A partir da Etapa 43 (16.17), o WhatsApp automático entra **depois do banco de dados**; antes dele, só a base, sem enviar nada.

## 12. Ideias para depois (NÃO fazer agora)

Qualquer ideia que surgir durante as etapas é anotada aqui e só vira trabalho se o dono aprovar uma mudança deste arquivo.

- QR code da loja, para imprimir no balcão ou em panfletos.
- **Atendimento em mesa, ideia do dono em 26/12/2026** ("Deixar essa etapa aí lá na frente, a gente faz quando finalizar tudo que é necessário primeiro"). No Painel da loja, a área "Mesas": a loja cadastra as mesas e imprime uma folha com um QR code por mesa (gerado no próprio app). O cliente lê o QR code com a câmera do celular, o Zupt abre na mesa certa e ele escolhe "Pedir pelo celular" ou "Chamar o garçom"; "Pedir a conta" fica sempre à mão. O pedido usa o mesmo cardápio, sem endereço, taxa de entrega nem entregador, e chega no Painel e na impressora com o número da mesa (recebido, preparando, pronto, servido). A loja vê cada mesa (livre, ocupada, chamando, pedindo a conta) com o total e toca em "Fechar a conta"; o pagamento é na mesa ou no caixa, direto para a loja. A decidir antes: pedir na mesa só com o nome, sem conta e sem o código do celular; a proteção contra pedido falso (a loja aceita cada pedido; a mesa aberta pelo garçom); a comissão sobre pedido de mesa; os 10% do garçom; a conta rachada na mesa; perguntar à loja piloto se ela tem salão. Umas 8 a 10 etapas, com mudança no banco. **Só depois de terminar o necessário (o piloto do delivery rodando bem) e com o "pode fazer" do dono.**
- Abrir e fechar a loja sozinha pelo horário. Feito na Etapa 36 (16.10).
- Comissão diferente por loja (hoje é 8% para todas). Feito na Etapa 42 (16.16).
- Renomear e mudar a ordem das seções do cardápio.
- CNPJ e dados bancários da loja no cadastro.
- Lista de clientes e de entregadores no Painel da Zupt (com banco de dados).
- Endereço próprio (domínio) para a loja, como `brasadobairro.com.br` (precisa de servidor).
- App instalável separado para o Painel da loja (com ícone próprio e a tela deitada no tablet).
- Excluir conta de loja (com banco de dados: decidir o que acontece com as lojas e os pedidos).
- Relatório mensal do financeiro em PDF.
- Entregador livre da cidade, que qualquer loja pode chamar, com conferência de documentos (com banco de dados).
- Ponto exato do endereço (latitude e longitude), para o Waze abrir direto (com banco de dados).
- Esconder o número do cliente na ligação do entregador (com banco de dados).
- App do entregador (e do cliente) nas lojas de aplicativos, Play Store e depois App Store, com o mesmo código (depois do banco de dados).
- "Entrar com Google" no Painel da loja e no app do entregador (a chave do Google já está ligada; o dono deixou para depois, 22/12/2026). No Painel da loja, feito no Acerto A5 (7.141); no app do entregador, feito em 28/12/2026 a pedido do dono ("Sim, pode fazer o Entrar com Google no automático"), na fonte da verdade 7.165.
- **Polimento da página da loja (tela 3), proposto a pedido do dono em 23/12/2026** ("quero saber o que daria para fazer nessa tela aí sem estar atrapalhando o funcionamento"). Só a aparência; preços, sacola, pedido e regras não mudam; cores, fonte e logo também não. **Aprovado pelo dono em 23/12/2026** ("Faz uma por etapa. (…) Vamos fazer todas, mas por etapa, para não ter erro."): Polimentos 1 a 8, um por vez (7.34):
  1. Abrir sem espera feia: no lugar de "Carregando…", o desenho da loja em cinza claro com um brilho passando; as fotos entram suaves, sem buracos brancos. **Feito no Polimento 1 (7.35).**
  2. Topo que acompanha a rolagem: a capa sobe mais devagar que a lista; ao rolar, aparece em cima uma barra fina com voltar, o nome da loja e a lupa; os botões redondos da capa ficam translúcidos. **Feito no Polimento 2 (7.36).**
  3. Abas vivas: a linha rosa desliza entre as abas; a barra de abas anda sozinha para a aba atual ficar à vista; sombra leve quando grudam no topo. **Feito no Polimento 3 (7.37).**
  4. Itens com cara de vitrine: nome em duas linhas mais juntas; resposta ao toque; a foto do item cresce e vira a foto grande da página do item. **Feito no Polimento 4 (7.38).**
  5. Pôr na sacola com emoção: o "+" dá um pulinho, o celular vibra de leve (Android) e a foto voa até a barra da sacola; a barra sobe deslizando e mostra "Faltam R$ X para o pedido mínimo" com uma linha enchendo. **Feito no Polimento 5 (7.39).**
  6. Aberta e fechada mais claras: bolinha verde pulsando em "Aberta"; loja fechada mostra quando abre ("Abre amanhã às 08:00"). **Feito no Polimento 6 (7.40).**
  7. O aviso "Baixe o app do Zupt", no navegador, sem cobrir os botões da capa nem as abas. **Feito no Polimento 7 (7.41).**
  8. Capa guardada maior, mais nítida nos celulares bons (vale para as capas enviadas depois). **Feito no Polimento 8 (7.42).** Com ele, os 8 polimentos da página da loja estão feitos.
- **Polimento da tela Sobre a loja (tela 33), proposto a pedido do dono em 23/12/2026** ("Eu quero ela bem profissional mesmo, bem personalizada"). Preços, sacola e pedido não mudam; cores, fonte e logo também não. **Aprovado pelo dono em 23/12/2026** ("pode fazer a próxima etapa então"): Polimentos 9 a 18, um por vez (7.43):

  9. Avaliações para todos os clientes: qualquer cliente, com ou sem conta, vê a nota da loja, quantas avaliações ela tem e os comentários, só com o primeiro nome, as estrelas, a data e o comentário (telefone, endereço e número do pedido nunca). Antes, cada um só via as avaliações dos próprios pedidos (cada um só lê os pedidos de que participa), e o cliente novo via sempre "Nova no Zupt". A nota continua aparecendo só a partir de 5 avaliações; com 1 a 4: "Nova no Zupt · 1 avaliação". Ela é lida de novo logo depois de uma avaliação enviada, tirada ou devolvida. Os comentários são até 100, do mais novo ao mais antigo, e só das lojas que a pessoa já vê. A Política de privacidade ganha em Quem vê: "A avaliação que você dá à loja aparece para todos na página da loja, só com o seu primeiro nome, as estrelas, a data do pedido e o comentário." **Feito no Polimento 9 (7.43).**
  10. Avaliações mais bonitas: um resumo no alto com a nota grande e as estrelas, cada comentário num cartão e "Ver mais". As estrelas do resumo enchem até a nota (4,5 enche quatro e meia), com a contagem embaixo; a loja com menos de 5 avaliações mostra "Nova no Zupt", a contagem e "A nota aparece depois de 5 avaliações.". O cartão tem a primeira letra do nome num círculo, o primeiro nome, as estrelas, a data e o comentário, com as quebras de linha. Aparecem os 3 primeiros; "Ver mais avaliações (12)" mostra mais 10 por vez. **Feito no Polimento 10 (7.44).**
  11. Aberta ou fechada na hora: "Aberta" com a bolinha verde e "Fecha às 18:00", ou "Fechada" e "Abre amanhã às 08:00". Fica embaixo do nome e da nota e muda sozinho na hora, sem recarregar. Fechando depois da meia-noite: "Fecha às 02:00"; abrindo em outro dia da semana: "Abre segunda às 08:00". Sem horário salvo, só "Aberta" ou "Fechada". **Feito no Polimento 11 (7.45).**
  12. Resumo da loja: quatro quadrinhos com o tempo de entrega, a taxa (ou as taxas por bairro), o pedido mínimo e as formas de pagamento. Ficam embaixo do topo, dois por linha: "Tempo de entrega" ("40 min"), "Taxa de entrega" (a do bairro do endereço do cliente, como na página da loja; "Grátis"), "Pedido mínimo" ("Livre" sem mínimo) e "Pagamento" ("Pix, cartão e dinheiro na entrega"). Com bairros de taxa própria, o botão "Taxa por bairro" abre a lista: cada bairro com a sua taxa, "Outros bairros" com a taxa da loja e o bairro do cliente marcado ("seu bairro"). **Feito no Polimento 12 (7.46).**
  13. Contato completo: "Chamar no WhatsApp" ao lado de "Ligar" e "Abrir no mapa" no endereço (um link comum de mapa, sem chave). "Abrir no mapa" fica embaixo do endereço e abre o Google Maps com o endereço da loja. "Ligar" e "WhatsApp" ficam lado a lado (o botão diz só "WhatsApp", como na tela do entregador, para caber no celular estreito; o leitor de tela lê "Chamar a loja no WhatsApp"), e o WhatsApp abre com a mensagem pronta "Olá! Vi a Brasa do Bairro no Zupt.". **Feito no Polimento 13 (7.47).**
  14. Fotos do cardápio: uma faixa de fotos dos itens que anda para o lado; tocando, abre o item. Fica entre "Sobre" e "Endereço": até 12 fotos dos itens com foto que não estão pausados, na ordem do cardápio, cada uma com o nome e o preço; a foto seguinte aparece um pedaço na borda, para mostrar que a faixa anda, e a faixa para certinho em cada foto. Tocando, abre o item e a foto cresce para a foto grande, como na loja (Polimento 4). Na prévia da loja as fotos não abrem; loja sem fotos no cardápio não mostra a parte. **Feito no Polimento 14 (7.48).**
  15. Topo ao rolar, como na página da loja: barra fina com voltar, nome, coração e compartilhar, e a capa subindo mais devagar. A capa sobe a 60% da velocidade da página (com "menos movimento" no celular, não anda). Quando os botões redondos da capa saem da tela, aparece em cima a barra fina, igual à da página da loja, com Voltar, o nome da loja (cortado com "…" se não couber), Compartilhar e o coração; o coração também passou a ficar na capa, ao lado do Compartilhar, como na página da loja, e é o mesmo coração da loja. Na prévia da loja não tem coração, e o Voltar volta para a prévia. **Feito no Polimento 15 (7.49).**
  16. Botão fixo "Ver cardápio" embaixo; vira "Ver sacola" com o valor quando a sacola tem itens da loja. O botão fica sempre embaixo da tela, mesmo rolando, e "Ver cardápio" leva para a página da loja (na prévia, para a prévia). Com itens desta loja na sacola, ele é a mesma barra rosa da página da loja: a bolinha com a quantidade, "Ver sacola" e o valor, que abre a sacola; abaixo do pedido mínimo, diz quanto falta, com a linha enchendo. Sacola vazia ou de outra loja: "Ver cardápio". Na prévia, sempre "Ver cardápio". Ele só aparece depois de ler a sacola guardada no aparelho, para não trocar na frente do cliente, e o fim da página não fica escondido atrás dele. **Feito no Polimento 16 (7.50).**
  17. Abrir sem espera feia: o desenho da tela com brilho enquanto carrega e as fotos entrando suaves. Como na página da loja (Polimento 1): enquanto o banco responde pela primeira vez, no lugar de "Carregando…" aparece o desenho de Sobre a loja, com formas claras com brilho nos mesmos lugares da página (a capa com Voltar, Compartilhar e o coração, a logo, o nome, os quadrinhos do resumo, as fotos do cardápio, o endereço, o contato, o horário e o lugar do "Ver cardápio"). Aberta por um link, já vem com a capa, a logo e o nome, que o servidor lê. A capa e a logo esperam num fundo claro com brilho e entram suaves; a que já chegou no desenho aparece na hora, sem piscar; foto que não abre mostra o Z do Zupt. Na prévia, o desenho não tem coração. Com "menos movimento" no celular, o brilho fica parado. **Feito no Polimento 17 (7.51).**
  18. Galeria da loja: a loja escolhe até 6 fotos no painel (fachada, cozinha, equipe, ambiente) e elas aparecem aqui. No Perfil da loja, depois da capa, "Fotos da loja" com "Enviar do celular": cada foto passa pela janela "Enquadre a foto" (formato 4 por 3, guardada em 1200 × 900) e aparece na hora entre as miniaturas, com o contador ("2 de 6 fotos"); o X tira a foto; com 6, o botão sai e aparece "Já são 6 fotos, o máximo. Para pôr outra, tire uma." Tudo vale ao tocar em Salvar. Em Sobre a loja, "Fotos da loja" fica entre "Sobre" e "Fotos do cardápio": duas fotos por linha, todas 4 por 3 e com os cantos redondos; com número ímpar, a primeira ocupa a largura toda. Cada foto espera com brilho e entra suave; a que não abre mostra o Z. Sem fotos, essa parte não aparece. O banco guarda as fotos numa coluna nova das lojas, com a mesma regra de até 6. **Feito no Polimento 18 (7.52).**

- **Polimento da tela do item (tela 4), proposto a pedido do dono em 24/12/2026** ("Essa tela que eu quero polir essa parte da imagem que aparece, deixar bem mais moderna. Tem que ser o padrão do que a gente tá fazendo"; "faz um checklist e vê o que dá para melhorar aí tanto nessa tela"). Só a aparência; preços, sacola, pedido e regras não mudam; cores, fonte e logo também não. Uma etapa por vez, cada uma com a aprovação do dono. **A 19 aprovada pelo dono em 24/12/2026** ("Pode fazer a foto moderna no topo"); **a 20 aprovada em 24/12/2026** ("Pode fazer a etapa 20"); **a 21 aprovada em 24/12/2026** ("Pode fazer a etapa 21"); **a 22 aprovada em 24/12/2026** ("Pode fazer a etapa 22"); **a 23 aprovada em 24/12/2026** ("Pode fazer a etapa 23"); **a 24 aprovada em 24/12/2026** ("Pode fazer a etapa 24"); **a 25 aprovada em 24/12/2026** ("Pode fazer a etapa 25"); **a 26 aprovada em 24/12/2026** ("Pode fazer a etapa 26"); **a 27 aprovada em 24/12/2026** ("Pode fazer a etapa 27"):

  19. Foto moderna no topo: a foto inteira e quadrada, como na lista da loja; o Voltar redondo e de vidro, como na loja, com uma sombra leve no alto; brilho enquanto a foto chega, entrada suave e o Z se ela não abrir. O quadrado tem a largura da página (no máximo 70% da altura da tela, para o celular deitado). A foto deitada ou em pé também fica inteira, e o resto do quadrado é a mesma foto desfocada; o texto começa embaixo da foto inteira, com os cantos redondos de antes (embaixo deles, a foto desfocada). Item sem foto: o Z numa faixa mais baixa, como a loja sem capa. A foto do item tocado na loja continua crescendo até esta (Polimento 4). **Feito no Polimento 19 (7.53).**
  20. Foto que acompanha a rolagem: ao rolar, a foto sobe mais devagar, como a capa da loja, e aparece em cima a barra fina com Voltar e o nome do item. **Feito no Polimento 20 (7.54).**
  21. Foto mais nítida: as fotos de item enviadas daqui em diante ficam guardadas também em tamanho grande, só para esta tela; a lista da loja continua leve. A loja que quiser a foto nítida envia de novo. **Feito no Polimento 21 (7.55).**
  22. Voltar com a foto encolhendo: ao voltar, ou depois de "Adicionar", a foto faz o caminho de volta e encolhe até o lugar dela na loja. **Feito no Polimento 22 (7.56).**
  23. Ver a foto em tela cheia: tocando na foto, ela abre grande, com zoom de dois dedos; arrastando para baixo, fecha. **Feito no Polimento 23 (7.57).**
  24. Abrir sem "Carregando…": aberto por um link, no lugar de "Carregando…", o desenho da tela com brilho, já com o nome do item, como na loja e em Sobre a loja. **Feito no Polimento 24 (7.58).**
  25. Opções mais claras: quando o cliente escolhe a opção obrigatória, "Obrigatório" vira um ✓ verde; nos adicionais, "1 de 3"; a opção escolhida ganha um fundo de destaque. **Feito no Polimento 25 (7.59).**
  26. Botão Adicionar com emoção: o valor do botão muda suave; ao adicionar, o celular vibra de leve e a sacola da loja dá um pulinho, como no "+" da loja. **Feito no Polimento 26 (7.60).**
  27. Exemplo certo na observação: o exemplo muda conforme o tipo de loja (comida, mercado, farmácia ou pet). **Feito no Polimento 27 (7.61).**

- **Polimento da sacola (tela 5), proposto a pedido do dono em 24/12/2026** ("Pode fazer a lista da tela da sacola"). Só a aparência; preços, sacola, pedido e regras não mudam; cores, fonte e logo também não. Uma etapa por vez, cada uma com a aprovação do dono. **A 28 aprovada pelo dono em 24/12/2026** ("Sim faz"); **as 29 a 36 também** ("Pode fazer a etapa 29", … "Pode fazer a etapa 35", "Pode fazer a próxima etapa"):

  28. Fotos como na loja: brilho enquanto a foto chega, entrada suave e o Z se ela não abrir (hoje, uma foto que não abre mostra o texto dela, quebrado). **Feito no Polimento 28 (7.63).**
  29. Tirar um item com cuidado: com 1 unidade, o "−" vira uma lixeira; o item sai deslizando e aparece "Desfazer" por alguns segundos, para quem tirou sem querer. **Feito no Polimento 29 (7.65).**
  30. Valores que mudam suave: o total e o valor do "Fazer pedido" mudam com o movimento do Polimento 26; com 2 ou mais, a linha mostra "2 × R$ 6,50". **Feito no Polimento 30 (7.66).**
  31. Pedido mínimo com a linha que enche: a mesma linha da página da loja (Polimento 5), em vez de só o texto "Faltam R$ …". **Feito no Polimento 31 (7.67).**
  32. Abrir sem tela em branco: aberta direto ou recarregada, enquanto o banco responde, o desenho da sacola com brilho, como nas outras telas. **Feito no Polimento 32 (7.68).**
  33. Topo que fica: ao rolar, o Voltar e "Sua sacola" ficam no alto, num fundo de vidro, como a barra fina da loja e do item. **Feito no Polimento 33 (7.69).**
  34. "Fazer pedido" com emoção: enquanto envia, uma rodinha girando no botão; quando a loja recebe, o celular vibra de leve. **Feito no Polimento 34 (7.70).**
  35. "Para onde vai o seu dinheiro" vivo: ao abrir, a barra enche suave, parte por parte (loja, entregador, Zupt). **Feito no Polimento 35 (7.71).**
  36. Sacola vazia mais simpática: o desenho da sacola com um movimento leve e, se o cliente acabou de tirar tudo, também "Voltar para a loja", além do Início. **Feito no Polimento 36 (7.72).**

- **Polimento do acompanhamento do pedido (tela 9), proposto a pedido do dono em 25/12/2026** ("Pode fazer a lista da tela de acompanhamento"). Só a aparência; etapas do pedido, código de entrega, cancelar, conversa, ligar e regras não mudam; cores, fonte e logo também não. Uma etapa por vez, cada uma com a aprovação do dono. **As 37 a 46 aprovadas pelo dono em 25/12/2026** ("Pode fazer a etapa 37", … "Pode fazer a etapa 42", "Pode fazer a próxima etapa", "Pode fazer a etapa 44", "Pode fazer a etapa 45", "Pode fazer a etapa 46").

  37. Abrir sem "Carregando…": aberta por um link ou recarregada, enquanto o banco responde, o desenho da tela com brilho (o verde em cima, o Z e o cartão branco), como na loja e na sacola. **Feito no Polimento 37 (7.74).**
  38. O Z que anda: quando a loja muda a etapa com a tela aberta, o rosa corre suave pelo Z até o ponto novo, e o círculo da etapa atual pulsa de leve (hoje ele pula de uma vez). **Feito no Polimento 38 (7.75).**
  39. Aguardando mais vivo: enquanto espera a loja, um brilho leve passa no começo do Z, mostrando que o pedido está esperando, e não parado. **Feito no Polimento 39 (7.76).**
  40. Aviso da etapa nova: quando a etapa muda com a tela aberta, o título ("Chega às …") muda suave e o celular vibra de leve (no Android; o iPhone não deixa). **Feito no Polimento 40 (7.77).**
  41. Entregador a caminho: em "Saiu", a bicicleta no Z balança de leve, como quem pedala. **Feito no Polimento 41 (7.78).**
  42. "Chegou" em destaque: quando o entregador chega, o cartão do código de entrega ganha um pulso leve e os 4 números ficam maiores, porque é a hora de dizer o código. **Feito no Polimento 42 (7.79).**
  43. Entregue com festa: se o pedido é entregue com a tela aberta, o ✓ da "Sua casa" aparece com um movimento alegre, uma vez só. **Feito no Polimento 43 (7.80).**
  44. Avaliar com um toque: em "Como foi o pedido?", cinco estrelas para tocar; a estrela tocada abre Avaliar já com essa nota marcada (o cliente ainda confirma lá). **Feito no Polimento 44 (7.81).**
  45. Topo que fica: ao rolar, o Voltar, "Pedido 1042" e a etapa ficam no alto, numa barra fina de vidro, como na loja e na sacola. **Feito no Polimento 45 (7.82).**
  46. Recusado e cancelado mais acolhedores: um desenho leve (a sacola com um X suave) acima do motivo, no lugar do espaço vazio; os botões e o texto "Nada foi cobrado" continuam. **Feito no Polimento 46 (7.83).**

- **Polimento da tela Pedidos (tela 13), proposto a pedido do dono em 26/12/2026** ("Pode fazer a lista da tela de Pedidos"). Só a aparência; Acompanhar, abrir o Resumo, Repetir, a etiqueta de Recusado e Cancelado, a tela fora da conta e as regras não mudam; cores, fonte e logo também não. Uma etapa por vez, cada uma com a aprovação do dono. **As 47 a 55 aprovadas pelo dono em 26/12/2026** ("Pode fazer a etapa 47", "Pode fazer a etapa 48", "Pode fazer a etapa 49", "Pode fazer a etapa 50", "Pode fazer a etapa 51", "Pode fazer a etapa 52", "Pode fazer a etapa 53", "Pode fazer a etapa 54", "Pode fazer a etapa 55").

  47. Abrir sem "Carregando…": aberta por um link ou recarregada, enquanto o banco responde, o desenho da tela com brilho (o título, um cartão verde e as linhas dos pedidos anteriores), como na loja, na sacola e no acompanhamento. **Feito no Polimento 47 (7.85).**
  48. Fotos que não quebram: nos Anteriores, a foto da loja espera num quadrado claro com brilho e entra suave; se não abrir, aparece o desenho do Z (hoje aparece o nome da foto, quebrado). **Feito no Polimento 48 (7.86).**
  49. Sem pedidos, uma tela simpática: a conta que ainda não pediu nada vê um desenho leve, "Você ainda não fez nenhum pedido" e o botão "Ver lojas", para o Início (hoje aparece só o título "Anteriores", vazio). **Feito no Polimento 49 (7.87).**
  50. O cartão em andamento mostra a etapa: no lugar do Z parado, uma barrinha com as etapas do pedido (enviado, aceito, preparo, saiu, chegou), com a etapa atual pintada de rosa. **Feito no Polimento 50 (7.88).**
  51. Etapa nova com aviso suave: quando a loja muda a etapa com a tela aberta, o título do cartão ("Chega às …") muda suave, como no acompanhamento. **Feito no Polimento 51 (7.89).**
  52. Vários pedidos em andamento mais enxutos: com 2 ou mais pedidos em andamento, cada cartão fica mais baixo, para os Anteriores não ficarem lá embaixo; com 1 só, o cartão continua como hoje. **Feito no Polimento 52 (7.90).**
  53. Lista que entra suave: os pedidos anteriores aparecem um depois do outro, de leve; parada para quem desligou as animações. **Feito no Polimento 53 (7.91).**
  54. Repetir com resposta: ao tocar Repetir, o botão afunda de leve e mostra "Pondo na sacola…" até a Sacola abrir (hoje parece que nada aconteceu). **Feito no Polimento 54 (7.92).**
  55. Topo que fica: ao rolar, "Pedidos" fica no alto, numa barra fina de vidro, como na sacola. **Feito no Polimento 55 (7.93).**

- **Aviso de endereço na sacola (tela 5), pedido do dono em 26/12/2026** ("muitas pessoas não sabe que é porque não colocou o endereço"; "Pode anotar no plano o aviso de endereço"). Hoje, sem endereço, o botão do pedido fica apagado e o único aviso é uma frase pequena e cinza; a linha do endereço mostra "Trocar", mesmo sem endereço nenhum. Com endereço, nada muda: preços, sacola, pedido e regras continuam iguais; cores, fonte e logo também. Uma etapa por vez, cada uma só depois do "pode fazer" do dono. **As 56 a 59 aprovadas pelo dono em 26/12/2026** ("Pode fazer a etapa 56", "Pode fazer a etapa 57", "Pode fazer a etapa 58", "Pode fazer a etapa 59").

  56. Linha do endereço em destaque: sem endereço, a linha fica em rosa, com o botão "Adicionar endereço" no lugar de "Trocar". **Feito no Polimento 56 (7.95).**
  57. Aviso claro acima do botão: a frase "Escolha o endereço de entrega para fazer o pedido." fica mais forte, com o botão "Escolher o endereço" logo ali. **Feito no Polimento 57 (7.96).**
  58. Tocar no botão sem endereço explica: em vez de não fazer nada, o app diz que falta o endereço e abre a tela "Onde entregar?". **Feito no Polimento 58 (7.97).**
  59. Voltar direto para a sacola: vindo da sacola, depois de salvar o primeiro endereço o cliente volta para a sacola com ele já escolhido (hoje volta para a lista e ainda precisa tocar em "Entregar aqui"). **Feito no Polimento 59 (7.101).** Com ele, o aviso de endereço na sacola (56 a 59) está completo.

- **Aviso dos entregadores (Termos, Painel da loja e app do entregador), pedido do dono em 26/12/2026** ("a responsabilidade é exclusivamente da loja, que a loja tem que conhecer o entregador para aceitar"; "Pode anotar no plano o aviso dos entregadores"). Hoje o entregador só recebe pedidos da loja que o convidou pelo celular, e os Termos dizem que cada loja cuida do seu entregador, mas não dizem com todas as letras que a loja é a responsável por conhecê-lo e conferi-lo. Pedidos, chamados, entregas e valores não mudam; cores, fonte e logo também não. O texto final deve passar pela revisão do advogado (lista de depois do piloto). **Anotado, ainda não aprovado:** só é feito depois do "pode fazer" do dono, uma etapa por vez, depois do aviso de endereço. **As 60 a 62 aprovadas pelo dono em 26/12/2026, no modo automático** ("Você consegue fazer essas etapas todas aí que tá faltando aí até 62 aí no automático? … sem precisar de mim?"): uma etapa atrás da outra, com teste e correção em cada uma e 1 minuto entre elas.

  60. Termos de uso mais claros: na parte "Entregadores", a frase "A loja escolhe e convida os seus entregadores e é a única responsável por conhecê-los e conferir quem são. A Zupt não confere documentos nem responde pelos entregadores." (a versão dos textos sobe). **Feito no Polimento 60 (7.102).**
  61. Caixinha ao convidar: no Painel da loja, para convidar um entregador, a loja marca "Conheço este entregador e me responsabilizo por ele."; sem marcar, o convite não sai. **Feito no Polimento 61 (7.103).** Ideia anotada no Polimento 61: a mesma caixinha também no **Aprovar** dos "Pedidos para entregar" (quando o entregador pede para entrar na loja). Aprovada pelo dono em 27/12/2026 e feita no Polimento 69 (item 69).
  62. Aviso no app do entregador: ao ver o convite de uma loja, um aviso curto de que ele entrega para essa loja, que o convidou, e não para a Zupt. **Feito no Polimento 62 (7.104).** Com ele, o aviso dos entregadores (60 a 62) está completo.

- **Impressora e bloqueio de clientes (Painel da loja), pedido do dono em 26/12/2026** ("Questão da impressora térmica as notas serem mais completas sair 2 notas de cada pedido um pra cozinha e outra para grampear no pedido"; "ter uma forma de dar ban em clientes"; "Pode anotar no plano as duas vias e o bloqueio"). Hoje a opção "2 vias" da Impressora imprime duas comandas iguais, a comanda não traz o bairro nem o ponto de referência, e a loja não tem como bloquear um cliente (só recusar cada pedido). Preços, pedidos, etapas e regras não mudam; cores, fonte e logo também não. **Anotado, ainda não aprovado:** cada item só é feito depois do "pode fazer" do dono, uma etapa por vez (sugestão do Claude: as duas vias primeiro, porque ajudam o piloto, que vai imprimir). **As 63 a 65 aprovadas pelo dono em 26/12/2026, no modo automático** ("Quer que eu faça as etapas 63, 64 e 65 em seguida, no automático…?" — "Sim pode fazer no automático"): uma etapa atrás da outra, com teste e correção em cada uma e 1 minuto entre elas.

  63. Duas vias diferentes na impressora: no Painel, em Impressora, a loja escolhe "1 via", "2 vias iguais" ou "Cozinha + entrega". A via da cozinha traz o número do pedido grande, a hora e os itens em letra grande, com as opções e as observações em destaque ("SEM CEBOLA"), sem preço, endereço nem telefone. A via da entrega, para grampear no pedido, traz o nome e o telefone do cliente, o endereço completo com o bairro e o ponto de referência, os itens com os preços, o total, a forma de pagamento, o troco e o "COBRAR NA ENTREGA" em letra grande. O código de entrega continua fora da comanda. Sem mudança no banco. **Feito no Polimento 63 (7.105).**
  64. Bloquear cliente na loja: no pedido, o botão "Bloquear cliente", sempre com o motivo (trote, calote, ameaça ou outro, escrito). O bloqueio vale pelo celular confirmado do cliente e só nessa loja: o banco recusa o pedido dele ali, e ele continua podendo pedir nas outras lojas. A loja vê a lista dos bloqueados e pode desbloquear quando quiser; o cliente vê um aviso neutro de que a loja não está recebendo pedidos da conta dele. Com mudança no banco (teste primeiro, depois o de verdade, que não perde nada). Pela lei do consumidor, a loja só pode recusar um cliente com motivo sério, por isso o motivo é obrigatório; o texto passa pelo advogado. **Feito no Polimento 64 (7.106).**
  65. Bloqueio pela Zupt: no Painel da Zupt, bloquear um cliente em todas as lojas, em caso de fraude, também com motivo e com desbloqueio. **Feito no Polimento 65 (7.107).**
  66. Correção do código do celular: quem entra na conta com o app já aberto e já tem o celular confirmado não recebe mais o pedido de código (antes o app pedia um código que nunca chegava, porque o banco não manda código para o celular já confirmado). Achado pelo dono no site publicado em 27/12/2026; aprovado pelo dono em 27/12/2026 ("Sim, pode corrigir depois da 65"). Sem mudança no banco. **Feito no Polimento 66 (7.108).**

- **Retirada na loja, pedido do dono em 27/12/2026** ("durante o pedido não dá opção de retirada no estabelecimento, onde a pessoa marca que vai buscar, aí não tem frete"; "Pode anotar para fazer também nas próximas etapas retirada no local"). Aprovado para fazer nas próximas etapas, depois da 66, uma por vez:

  67. Retirada na loja (sacola, servidor e banco): no Painel, em Dados da loja, a loja liga "Aceito retirada" (desligado no começo). Na sacola, se a loja aceita, o cliente escolhe **Entrega** ou **Retirar na loja**. Retirando, não paga entrega, não precisa de endereço e vê o endereço da loja. O servidor refaz o preço com a entrega zero e grava o pedido como retirada; o banco só acrescenta (o "Aceito retirada" da loja). O pedido mínimo e as formas de pagamento continuam iguais; a parte da Zupt continua sendo sobre os itens. **Feito no Polimento 67 (7.110).**
  68. Retirada na loja (o pedido): no Painel da loja, o pedido mostra "Retirada na loja"; em Preparando, no lugar de chamar o entregador, **Pronto para buscar**, e o cliente recebe o aviso "Seu pedido está pronto. Pode buscar na loja." com o endereço. Quando o cliente chega, a loja confere o código do pedido, como na entrega, e marca **Retirado**. A comanda sai com "RETIRADA NA LOJA", sem endereço de entrega; o Painel da Zupt mostra a retirada; nenhum entregador é chamado. **Feito no Polimento 68 (7.111).** Com ele, a retirada na loja (67 e 68) está completa.

- **Caixinha ao aprovar o entregador, aprovada pelo dono em 27/12/2026** (à pergunta "Posso fazer da 65 à 68 no automático e, se sobrar tempo, também a 69 e a lista do teste no celular?", o dono respondeu "Sim pode fazer"):

  69. Caixinha ao aprovar: no Painel, em Entrega e entregadores, cada pedido de um entregador para entrar na loja tem a caixinha "Conheço este entregador e me responsabilizo por ele."; sem marcar, Aprovar não aprova e diz o que falta. Recusar continua igual. **Feito no Polimento 69 (7.112).**

- **Acertos da retirada na loja, pedido do dono em 27/12/2026**, depois de ligar a retirada na Curto Burguer ("Pode anotar as 2 correções de texto"; e perguntou se o cliente tem um ícone para abrir o GPS até a loja, um botão "Cheguei" que avisa a loja e um botão no Painel da loja para confirmar que viu). **Aprovados pelo dono em 27/12/2026** (à pergunta "Posso fazer as etapas 70, 71 e 72 no automático, uma depois da outra, com as conferências em cada uma?", o dono respondeu "Sim pode fazer no automático").

  70. Dois textos da sacola na retirada (tela 5): com "Retirar na loja", o pagamento "Pix na entrega" passa a se chamar "Pix na retirada", e a "Conta rachada" deixa de dizer "A entrega é dividida por igual" (sem entrega, não há o que dividir). O valor e o pedido não mudam. **Feito no Polimento 70 (7.114).**
  71. Como chegar na loja: no acompanhamento do pedido de retirada (tela 9), no quadro "Buscar na loja", o botão "Como chegar", que abre o mapa do celular (Google Maps) já com o caminho até o endereço da loja, como o "Abrir no mapa" do entregador. **Feito no Polimento 71 (7.115).**
  72. Cheguei na loja: no acompanhamento do pedido de retirada, o botão "Cheguei" para o cliente avisar que está esperando na loja. No Painel da loja, o pedido mostra "O cliente chegou" em destaque, com a hora e o som do aviso, e o botão "Vi, já vou entregar", que manda ao cliente o aviso "A loja viu que você chegou". O "Retirado", com o código do pedido, continua como está. **Feito no Polimento 72 (7.116).** Com ele, os acertos da retirada (70 a 72) estão completos.

- **Impressora mais completa (Painel da loja, tela 55), pedido do dono em 27/12/2026** ("Teria como dar uma polida melhor nas funções da impressora? Com ter também a quanto tempo esse cliente não compra na impressão que sai na cozinha?"; sobre a via da cozinha, "o lanche nome do cliente, e oque de ingledientes vai em cada lanche … teria uma opção de ativar para sair os ingredientes"; "Sim pode anotar tudo"). **Não fazer sem a aprovação do dono, registrada na seção 13.**

  73. Há quanto tempo o cliente não compra: nas duas vias, uma linha só, pelos pedidos dele nesta loja: "CLIENTE NOVO – primeiro pedido na loja", "8º pedido – o último foi há 25 dias" ou "Voltou depois de 3 meses". **Feito no Polimento 73 (7.118).**
  74. O primeiro nome do cliente na via da cozinha, para chamar o pedido (sobretudo na retirada). **Feito no Polimento 74 (7.119).**
  75. Ingredientes na via da cozinha: em Impressora, o interruptor "Ingredientes na via da cozinha" (desligado no começo); em cada item do cardápio, o campo "Ingredientes para a cozinha", que o cliente não vê. Ligado, cada lanche sai com os seus ingredientes, em letra normal, para quem está aprendendo a montar. **Feito no Polimento 75 (7.120).**
  76. "Pronto até 19:40" na via da cozinha: a hora em que o pedido tem que ficar pronto. **Feito no Polimento 76 (7.121).**
  77. "Total: 3 itens" no fim da via da cozinha, para conferir que nada ficou de fora. **Feito no Polimento 77 (7.122).**
  78. Na via da retirada, o pagamento "Pix na retirada" (e cartão e dinheiro), como na sacola (item 70). **Feito no Polimento 78 (7.123).**
  79. Uma frase da loja no fim da via do cliente, escrita por ela (por exemplo "Obrigado pela preferência!" e o Instagram). **Feito no Polimento 79 (7.124).**
  80. Tamanho da letra da impressão: normal ou grande. **Feito no Polimento 80 (7.125).**
  81. "Imprimir pedido" com a escolha da via: as duas, só a da cozinha ou só a da entrega. **Feito no Polimento 81 (7.126).**

- **Aceitar pedidos automático (Painel da loja), ideia do dono em 27/12/2026** ("no sistema da loja existe algum botão aceitar pedidos automático aí quando liga o pedido é impresso automático na impressora térmica?"; "Sim pode anotar tudo"). **Não fazer sem a aprovação do dono, registrada na seção 13.**

  82. Em Configurações da loja, o interruptor "Aceitar pedidos automático" (desligado no começo): com ele, o pedido novo é aceito sozinho e, com "Imprimir ao aceitar o pedido" e a impressora ligada direto, já sai impresso. Só funciona com o Painel aberto no aparelho da loja; com ele fechado, o pedido espera como hoje. **Feito no Polimento 82 (7.128).**

- **Cidades liberadas (Painel da Zupt), ideia do dono em 27/12/2026** ("no painel do dono ter opção de liberar a cidade também para usar o sistema"; "Sim pode anotar tudo"). **Não fazer sem a aprovação do dono, registrada na seção 13.**

  83. No Painel da Zupt, a tela "Cidades": a lista das cidades liberadas, "Liberar cidade" e pausar uma cidade sem apagar nada. O cliente vê só as lojas da cidade do endereço dele; numa cidade não liberada, "O Zupt ainda não chegou na sua cidade" com "Me avise quando chegar" (o Painel da Zupt conta quantos pediram, por cidade). A loja de uma cidade não liberada cria a conta, e o Painel da Zupt mostra que a cidade dela ainda não foi liberada. No banco, só acréscimos.

- **Pagamento na retirada nas telas do pedido, pedido do dono em 27/12/2026** ("Pode corrigir o Pix na entrega no pedido de retirada").

  84. No pedido de retirada, as telas do Painel da loja (o pedido e a lista) e do Painel da Zupt (o pedido, a lista e a planilha baixada) dizem "Pix na retirada", "Cartão na retirada" ou "Dinheiro na retirada", e não "na entrega". **Feito no Polimento 84 (7.127).**

- **Plano das telas do cliente (Início e as quatro categorias: Comida, Mercado, Farmácia e Pet), pedido do dono em 27/12/2026** ("Eu quero que você faça um plano para polir essas telas"; "cada um desses tem que ser específico"; "no plano fazer um modo automático"; "Depois dessa finalização (…) aí a gente começa nesse outro plano aqui"). O plano, com a análise, as decisões e as etapas C1 a C7, está em [`plano-cliente.md`](plano-cliente.md). **Começa quando o dono mandar, depois da finalização**; então segue no modo automático, como está lá. O dono mandou começar em 27/12/2026, antes do piloto: "Pode começar agora no automático". Etapa C1 feita em 27/12/2026 (7.130). Etapa C2 feita em 27/12/2026 (7.131). Etapa C3 feita em 27/12/2026 (7.132). Etapa C4 feita em 27/12/2026 (7.133). Etapa C5 feita em 27/12/2026 (7.134). Etapa C6 feita em 27/12/2026 (7.135). Etapa C7 feita em 27/12/2026 (7.136). Acerto A1 feito em 27/12/2026 (7.137). Acerto A2 feito em 27/12/2026 (7.138). Acerto A3 feito em 27/12/2026 (7.139). Acerto A4 feito em 27/12/2026 (7.140). Acerto A5 feito em 27/12/2026 (7.141).
- **Achados na Etapa C2 do plano das telas do cliente (27/12/2026), fora do plano: esperam o dono.** (1) O botão "Ver produtos" de Sobre a loja continua com o desenho de garfo e faca no Mercado, na Farmácia e no Pet. (2) As mensagens do WhatsApp automático (ainda desligado) dizem "Bom apetite!" e "Ver o cardápio" em qualquer loja. **O item (1) foi feito no Acerto A3 (7.139); o (2) continua esperando o dono.** O item (2) está no plano de polimento (Etapa T9, 7.143), que espera o dono. **O (2) foi feito em 28/12/2026 na Etapa T9 (7.158):** o pedido entregue termina como no app de cada categoria e o robô diz "Ver os produtos" fora da comida.
- **Achado na Etapa C4 do plano das telas do cliente (27/12/2026), fora do plano: espera o dono.** Na Buscar, "Ver todas" sem nenhuma loja aprovada (uma cidade sem lojas ainda) diz "Nenhuma loja combina com esses filtros.", mesmo sem filtro. Está no plano de polimento (Etapa T9, 7.143), que espera o dono. **Feito em 28/12/2026 na Etapa T9 (7.158):** sem filtro, diz "Ainda não há lojas perto de você.".
- **Achados na Etapa C5 do plano das telas do cliente (27/12/2026), fora do plano: esperam o dono.** (1) O "Imprimir teste" de uma loja de Mercado, Farmácia ou Pet já sai com "SEPARAÇÃO", mas os itens de exemplo continuam "Lanche de teste" e "Refrigerante lata". (2) A dica das fotos da loja (Perfil da loja) fala em "a cozinha" em qualquer loja. (3) O exemplo do campo "Ingredientes para a cozinha" e o "Ex.: Tamanho" do nome das opções não mudaram (só aparecem na comida ou servem a todas). **O item (1) foi feito no Acerto A4 (7.140); o (2) e o (3) continuam esperando o dono.** O (2) e o (3) estão no plano de polimento (Etapa T9, 7.143), que espera o dono; o (3) foi conferido de novo e está certo (fecha sem mudança, se o dono aprovar). **Fechados em 28/12/2026 na Etapa T9 do plano de polimento (7.158), no modo automático aprovado pelo dono:** o (2) foi feito (no Mercado, na Farmácia e no Pet a dica diz "a fachada, os produtos, a equipe, o ambiente"; na comida ficou igual); o (3) fechou sem mudança.
- **Achado na Etapa C6 do plano das telas do cliente (27/12/2026), fora do plano: espera o dono.** Na Buscar, em 320 px, os quatro quadrados das categorias também ficam encostados (2 px um por cima do outro), como os do Início antes da Etapa C6. **Feito no Acerto A1 (7.137).**
- **Achado na Etapa C7 do plano das telas do cliente (27/12/2026), fora do plano: espera o dono.** Quando dois entregadores tocam "Peguei o pedido" quase ao mesmo tempo, só um leva o pedido (certo). Mas, às vezes, quem perdeu vê "Entrega não encontrada" em vez do aviso "Outro entregador já pegou este pedido.": o pedido sai da tela dele uma fração de segundo antes do toque. Já era assim antes do plano das telas do cliente (o app do entregador não mudou). **Feito no Acerto A2 (7.138).**
- **Tirar o teste grátis a qualquer momento, pedido do dono em 27/12/2026, para a próxima correção** ("Sim tem que ter uma maneira de tirar também o teste grátis a qualquer momento, pode salvar aí para a próxima correção"). Hoje, depois do dia da aprovação, o teste grátis de uma loja só diminui até um prazo que ainda não acabou ("Nenhum" só no dia da aprovação); por isso a Curto Burguer continua com 3 meses (até 21/03/2027), mesmo com a regra geral em "Nenhum". O pedido: na Cobrança da loja (Painel da Zupt), poder escolher "Nenhum" em qualquer dia, valendo a partir desse dia. **Aprovado pelo dono para a próxima correção; feito em 27/12/2026 na correção do teste grátis (7.142), a pedido do dono: "Sim, pode fazer no automático".**
- **Plano de polimento das telas e correção das funções, pedido do dono em 27/12/2026** ("Quero uma análise de polimento de tela e correção de funções."). O plano, com a análise das quatro áreas, as decisões e as etapas F1 a F4 (funções) e T1 a T11 (telas), está em [`plano-polimento.md`](plano-polimento.md). Os achados das Etapas C2, C4 e C5 que esperavam o dono entram na Etapa T9. **Começa quando o dono mandar**; então segue no modo automático, como está lá. O dono mandou começar em 27/12/2026: "Sim, pode começar no automático". Feito: F1 (7.144), F2 (7.145), F3 (7.146), F4 (7.147), T1 (7.148). Etapa T12 nova, pedido do dono em 27/12/2026: os textos do app do cliente sem o "Copiar", menos o número do pedido e o endereço (7.149), T2 (7.151), T3 (7.152), T4 (7.153), T5 (7.154), T6 (7.155), T7 (7.156), T8 (7.157), T9 (7.158), T10 (7.159), T12 (7.160), T11 (7.161).

- **Seis ideias vindas de outra plataforma de cardápio, pedido do dono em 27/12/2026** (fotos da tela de uma hamburgueria nessa plataforma; "pode anotar os seis no plano"). Só anotadas: **nenhuma é feita** sem o dono mandar.
  1. Pegar o mesmo adicional mais de uma vez (cada adicional com − 0 +, como 2 bacons). Hoje cada adicional é marcado uma vez só.
  2. Lista grande de adicionais: hoje a loja cadastra até 12 por grupo e o cliente escolhe até 4; lá eram 18 adicionais, escolhendo até 5.
  3. Uma frase curta embaixo do adicional (como "Hambúrguer artesanal 120 grs"). Hoje o adicional tem só o nome e o preço.
  4. Um selo no produto, escolhido pela loja (como "Especial").
  5. As formas de pagamento da loja mostradas antes de pedir, em Sobre a loja.
  6. Cartão de débito e de crédito separados, e "Pix na maquininha" separado do Pix.
  - O recomendado: 1, 2 e 3 primeiro (o piloto é numa hamburgueria); 4, 5 e 6 depois.
  - **As ideias 1, 2 e 3 foram feitas em 28/12/2026 a pedido do dono ("Sim, pode fazer as 3 ideias do cardápio no automático"), na fonte da verdade 7.163 e na seção 16.14.** **As ideias 4 e 5 foram feitas em 28/12/2026 a pedido do dono ("Sim, pode fazer o selo e as formas de pagamento no automático"), na fonte da verdade 7.164.** **A ideia 6 foi feita em 28/12/2026 a pedido do dono ("Sim, pode fazer os cartões separados no automático"), na fonte da verdade 7.166.**
- **Achados na Etapa T11 do plano de polimento (28/12/2026), fora do plano: esperam o dono.** (1) No Painel da loja, o aviso cor-de-rosa "Cliente esperando há mais de 1 hora" tem a letra vermelha um pouco clara para o fundo rosa (contraste 3,99; o mínimo é 4,5). Mudar é mexer nas cores (seção 1), por isso espera o dono. (2) No Perfil do cliente, na linha "Avisos pelo WhatsApp", o número do celular pode quebrar no meio, no hífen ("(35) 90000-" numa linha e "0000" na outra), no celular comum. Já era assim antes do polimento. O recomendado: o número sempre inteiro na mesma linha. **Os dois foram feitos em 28/12/2026 a pedido do dono ("Sim, pode arrumar as duas no automático"), na fonte da verdade 7.162.**

- **Plano do WhatsApp automático, direto na Meta, pedido do dono em 28/12/2026** ("Queria deixar pronto o SMS"; depois de comparar SMS, e-mail, Twilio e Meta: "Sim, pode escrever o plano do WhatsApp direto na Meta"). O plano, com as etapas W0 a W7 (o código do celular chegando sozinho pelo WhatsApp, os avisos do pedido e o robô de atendimento), as decisões DW1 e DW2 e os custos, está em [`plano-whatsapp.md`](plano-whatsapp.md). **Começa só quando o dono mandar.** Até lá, o código continua pelo botão "Mandar pelo WhatsApp" do Painel da Zupt (Etapa F4). **O dono mandou começar em 28/12/2026: "Sim, pode começar pela W0 com o robô junto"** (DW1: o robô agora; DW2: o texto padrão da Meta para o código).

- **Plano do fechamento final, sem o WhatsApp e o SMS, pedido do dono em 28/12/2026** ("faça uma análise ponta a ponta oque daria para já adiantar no sistema então sem ser o whatsapp e SMS, quero algo que traga valor ao app e que já faça o fechamento dele"). A análise e as Etapas 73 a 79 estão em [`plano-fechamento-final.md`](plano-fechamento-final.md): o aviso do pedido no celular do cliente, com o app fechado; a foto da loja no link mandado no WhatsApp; o cartaz com o QR code (a primeira ideia desta seção); renomear e mudar a ordem das seções do cardápio (também anotado nesta seção); a loja mais leve na internet fraca; e a cópia de segurança no Painel da Zupt. **Começa só quando o dono mandar.** **O dono mandou começar em 28/12/2026: "Sim, pode começar as etapas 73 a 79 no automático". A Etapa 73 foi feita no banco de teste (fonte da verdade 7.170); o banco de verdade fica para a Etapa 79. A Etapa 74 foi feita (7.171).**

## 13. Registro de mudanças deste arquivo

| Versão | Data       | O que mudou                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             | Aprovado por                                                                                                                                       |
| ------ | ---------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1      | 18/12/2026 | Criação do plano completo                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                               | Dono (pedido de 18/12/2026)                                                                                                                        |
| 2      | 19/12/2026 | Etapa 8: app instalável (PWA) em tela inteira, com "Baixar o app" no Perfil                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             | Dono (pedido de 19/12/2026)                                                                                                                        |
| 3      | 19/12/2026 | Plano das Etapas 9 a 15 (45 telas): dados guardados no aparelho, mensagens novas, perfil da loja (logo, capa, endereço, horário), a loja como site próprio com link, Painel da Zupt (lojas, pedidos e problemas), termos, privacidade e excluir conta; seção 3.1 (desenho das telas novas)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              | Dono (pedido de 19/12/2026)                                                                                                                        |
| 4      | 19/12/2026 | Plano das Etapas 16 a 25 (55 telas), na seção 14: três áreas separadas (app do cliente, Painel da loja e Painel da Zupt), cada uma com a sua conta; painéis no computador; datas completas e pedidos de exemplo; financeiro do dono, comissões e lançamentos; Painel da loja com formas de pagamento, som de pedido novo e financeiro; impressora térmica                                                                                                                                                                                                                                                                                                                                                                                                                                               | Dono (pedido de 19/12/2026)                                                                                                                        |
| 5      | 20/12/2026 | Plano das Etapas 26 a 31 (66 telas), na seção 15: app do entregador (quarta área, instalável), etapa Pronto para retirar, entrega na rua com Google Maps ou Waze, várias lojas por entregador, ganhos e pagamentos ao entregador, avaliações da loja e do entregador                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                    | Dono ("pode seguir com as recomendações", 20/12/2026)                                                                                              |
| 6      | 20/12/2026 | Etapa 32, na seção 16: o Rache a conta vira uma calculadora (os amigos pagam a parte deles para quem fez o pedido, e quem fez o pedido paga o total na entrega); sai o "Já pago no Pix" e o "Pix dos amigos"; o n8n não entra                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           | Dono ("Faça o primeiro ajuste então", 20/12/2026)                                                                                                  |
| 6.1    | 20/12/2026 | Etapa 33, na seção 16.7: a loja pode cancelar o pedido depois de aceitar, sempre com motivo; o cliente vê o motivo; o pedido cancelado não entra em vendas, ganhos nem comissão                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                         | Dono ("vamos fazer [...] a próxima correção", 20/12/2026)                                                                                          |
| 6.2    | 20/12/2026 | Etapa 34, na seção 16.8: a loja pode confirmar a entrega sem o código, sempre com motivo; o motivo fica no pedido, e o dono vê no Painel da Zupt                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                        | Dono ("Pode fazer a próxima", 20/12/2026)                                                                                                          |
| 6.3    | 20/12/2026 | Etapa 35, na seção 16.9: pedido parado; depois de 10 minutos em Aguardando a loja, o cliente vê "A loja ainda não respondeu" com Ligar para a loja e Cancelar pedido, e o pedido fica em destaque no quadro da loja                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                     | Dono ("Pode fazer a próxima", 20/12/2026)                                                                                                          |
| 6.4    | 20/12/2026 | Etapa 36, na seção 16.10: a loja abre e fecha sozinha pelo horário que cadastrou; o botão Aberta / Fechada vale até a próxima mudança do horário                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                        | Dono ("Pode fazer a próxima", 20/12/2026)                                                                                                          |
| 6.5    | 20/12/2026 | Etapa 37, na seção 16.11: em Procurar loja, a loja que já convidou o entregador mostra "Esta loja já te convidou" com Ver convite, no lugar de Pedir para entregar                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                      | Dono ("Sim pode fazer", 20/12/2026)                                                                                                                |
| 6.6    | 20/12/2026 | Etapa 38, na seção 16.12: três textos do plano acertados para dizer o que o app já faz ("Voltar para os pedidos", "Adicionar endereço" e o Baixar planilha dos Lançamentos)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             | Dono ("Pode fazer a próxima", 20/12/2026)                                                                                                          |
| 6.7    | 20/12/2026 | Etapa 39, na seção 16.13: no Início do app do cliente, ao rolar, uma faixa fina com a busca e os Filtros fica presa no topo                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             | Dono ("Sim poderia melhorar ela agora?", 20/12/2026)                                                                                               |
| 6.8    | 20/12/2026 | Etapa 40, na seção 16.14: opções do item (tamanho, meio a meio e adicionais pagos), cadastradas pela loja e escolhidas pelo cliente antes de adicionar                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                  | Dono ("Pode fazer esses 2 extras", 20/12/2026)                                                                                                     |
| 6.9    | 21/12/2026 | Etapa 41, na seção 16.15: taxa de entrega por bairro; a loja dá uma taxa própria para os bairros que quiser, e o cliente paga a do bairro do endereço escolhido                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                         | Dono ("Pode fazer esses 2 extras", 20/12/2026)                                                                                                     |
| 6.10   | 21/12/2026 | Etapa 42, na seção 16.16: cobrança das lojas; regra geral em Configurações (porcentagem por venda, mensalidade e teste grátis de até 3 meses) e regra própria por loja (tela 67); o fechamento do mês soma mensalidade e comissão                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                       | Dono ("Pode fazer então a etapa", 21/12/2026)                                                                                                      |
| 6.11   | 21/12/2026 | Etapa 43, na seção 16.17: a base do WhatsApp automático, sem enviar nada; a loja escolhe os avisos e o atendimento automático (tela 68), o cliente autoriza no Perfil; o envio começa depois do banco de dados ([docs/whatsapp.md](whatsapp.md))                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                        | Dono ("vamos fazer então a configuração… faça aí que seja coerente", 21/12/2026)                                                                   |
| 6.12   | 21/12/2026 | Seção 16.18: plano do pagamento pelo app com o Mercado Pago, para depois do banco de dados; o dinheiro vai direto para a loja e a parte da Zupt sai sozinha; nada muda no app agora ([docs/pagamentos.md](pagamentos.md))                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                               | Dono ("Sim, pode fazer, eu quero sim", 21/12/2026)                                                                                                 |
| 6.13   | 21/12/2026 | Etapa 44, na seção 16.19: acertos pequenos da análise antes do banco ([docs/analise-pre-banco.md](analise-pre-banco.md)); nome da aba igual dentro de cada área, com o nome da loja e o número do pedido no Painel da Zupt; "Voltar ao início" leva para o início da área do endereço; nomes falados dos menus com número e da lista de endereços; a Brasa do Bairro dos exemplos abre todos os dias; três textos do plano                                                                                                                                                                                                                                                                                                                                                                              | Dono ("Pode seguir com as duas recomendações", 21/12/2026)                                                                                         |
| 6.14   | 21/12/2026 | Etapa 45, na seção 16.20: limpeza do código, sem mudança para quem usa o app; saem 43 peças de tela prontas que nenhuma tela usava, 1 ajudante, 34 pacotes sem uso e 2 funções que ninguém chamava                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                      | Dono ("Pode seguir com a Etapa 45", 21/12/2026)                                                                                                    |
| 6.15   | 21/12/2026 | Etapa 46, na seção 16.21: vender por peso; a loja marca o item como "Vendido por peso", dá o preço do kg e escolhe de quanto em quanto (50, 100, 250 ou 500 g); o cliente escolhe o peso e paga exatamente o peso escolhido; o pedido guarda o peso e o preço do kg; dois itens por peso nos exemplos do Mercado Sol                                                                                                                                                                                                                                                                                                                                                                                                                                                                                    | Dono ("Pode preparar a etapa de vender por peso", 21/12/2026; "O peso escolhido" e "A loja escolhe")                                               |
| 7.0    | 21/12/2026 | Seção 17 e [docs/plano-banco.md](plano-banco.md): plano do banco de dados (Supabase no nome do dono, GitHub e Lovable; n8n opcional, depois da segurança); regra do dono: primeiro o banco todo funcional, testado só pelo dono com dados de teste, e a segurança como última fase, antes de qualquer usuário de verdade; Etapas 48 a 54 (B0 a B6) até o Zupt funcionar no banco; nada do banco começa sem o "pode seguir"                                                                                                                                                                                                                                                                                                                                                                              | Dono ("um plano para gente colocar o banco de dados nele… a parte de segurança para o final… isso daí tem que ser uma regra", 21/12/2026)          |
| 7.1    | 21/12/2026 | Seção 17 e [docs/plano-banco.md](plano-banco.md) etapa por etapa: o que o dono, o Lovable e o Claude fazem em cada etapa, como testar e quando está pronta; Etapas 55 a 59 para a segurança (S1 a S5); Lovable Cloud não é ligado; limite do Supabase grátis (os projetos do Vanzeiro contam); confirmação do e-mail desligada no banco de teste até a Etapa 57; "Recarregar dados de teste" no lugar do "Recomeçar"; o fechamento do mês continua calculado, sem tarefa agendada; o banco só ganha tabelas até a Etapa 54                                                                                                                                                                                                                                                                              | Dono ("Faça um plano por etapas para a gente colocar o banco de dados e fazer tudo ficar funcional no banco de forma rápida e segura", 21/12/2026) |
| 7.2    | 21/12/2026 | Seção 17 e [docs/plano-banco.md](plano-banco.md): o Lovable fica fora do banco (não liga o banco, não cria tabelas, o Lovable Cloud não é usado; só publica o app); o Claude cria as tabelas direto no Supabase do Zupt, registrando cada mudança no GitHub; o que precisa da chave secreta roda dentro do Supabase                                                                                                                                                                                                                                                                                                                                                                                                                                                                                     | Dono ("tem que ser o Supabase mesmo, Supabase, sem ser Lovable", 21/12/2026)                                                                       |
| 7.3    | 21/12/2026 | Etapa 48, na seção 17.7: o Supabase do Zupt criado (projeto "zupt-teste", organização "zupt", São Paulo, conta só do Zupt) e ligado ao app sem o Lovable; regras do repositório atualizadas; nenhuma tela muda                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          | Dono ("Pode seguir com a Etapa 48", 21/12/2026)                                                                                                    |
| 7.4    | 21/12/2026 | Etapa 49, na seção 17.8: contas de verdade no banco de teste; a senha é conferida nas quatro áreas, em qualquer aparelho; perfil, endereços, cadastro do entregador e aceite do WhatsApp no banco; "Esqueci a senha" manda o e-mail; "Entrar com Google" escondido; "Recomeçar" sai do Perfil e vira "Recarregar dados de teste" no Painel da Zupt (F8)                                                                                                                                                                                                                                                                                                                                                                                                                                                 | Dono ("Pode seguir com a Etapa 49", 21/12/2026)                                                                                                    |
| 7.5    | 21/12/2026 | Etapa 50, na seção 17.9: lojas e cardápio no banco de teste; o que a loja muda no Painel (dados, horário, aberta ou fechada, pagamento, entrega e bairros, seções, itens com opções e peso, WhatsApp) e o que o dono decide (Situação da loja, cobrança) aparece em todos os aparelhos; fotos das lojas no Supabase; favoritas do cliente no banco; "Recarregar dados de teste" volta também as lojas (F6)                                                                                                                                                                                                                                                                                                                                                                                              | Dono ("Pode seguir com a Etapa 50", 21/12/2026)                                                                                                    |
| 7.6    | 21/12/2026 | Etapa 51, na seção 17.10: pedidos ao vivo no banco de teste; o pedido é gravado de uma vez só, com número, hora e código de entrega dados pelo banco; cada etapa fica com quem mudou, data e hora completas e o motivo; conversa, problema com foto, avaliações e avisos no banco; o pedido chega na hora no Painel da loja em outro aparelho (F1, F2)                                                                                                                                                                                                                                                                                                                                                                                                                                                  | Dono ("Pode seguir com a Etapa 51", 21/12/2026)                                                                                                    |
| 7.7    | 21/12/2026 | Etapa 52, na seção 17.11: entregadores no banco de teste; convite pelo celular, pedido para entrar, aceito, recusado ou removido; o Disponível visto pela loja em outro aparelho; o entregador vê só os pedidos das lojas em que trabalha; "quem pega primeiro leva" garantido pelo banco; o código de entrega conferido pelo banco; ganhos, pagamentos e desfeitos (F28)                                                                                                                                                                                                                                                                                                                                                                                                                               | Dono ("Pode fazer a próxima", 21/12/2026)                                                                                                          |
| 7.171  | 28/12/2026 | Etapa 74 do plano do fechamento final (`plano-fechamento-final.md`, branch `etapa-74`): a foto do link mandado no WhatsApp. O link da loja e o do Sobre a loja mostram a capa (sem capa, o logo; sem os dois, a imagem da Zupt). O link de um item mostra a foto dele (sem foto, a capa da loja). Os outros links mostram a imagem da Zupt (`public/zupt-link.png`, 1200 × 630): o logo de sempre no verde da Zupt e "Delivery de comida, mercado, farmácia e pet", no lugar da imagem antiga com as lojas de exemplo. Nada muda nas telas nem no banco. O WhatsApp guarda por um tempo a foto de um link que já foi mandado.                                                                                                                                                                           | dono, 28/12/2026: "Sim, pode começar as etapas 73 a 79 no automático"                                                                              |
| 7.170  | 28/12/2026 | Etapa 73 do plano do fechamento final (`plano-fechamento-final.md`, branch `etapa-73`): o aviso do pedido no celular do cliente, com o app fechado. Na tela 9, enquanto o pedido não terminou, o cartão "Quer saber quando o pedido mudar?" com Ligar aviso e Agora não; no iPhone sem o app instalado e com o aviso bloqueado, o cartão explica como ligar. No Perfil, a linha Avisos no celular (Ligar e Desligar). Na Privacidade, uma frase. O banco de teste avisa o cliente em Aceito, Saiu para entrega, Chegou, Entregue, Pronto para buscar (retirada), Recusado e Cancelado pela loja; os dados de teste não avisam. Um celular pode ter o aviso da loja e o do cliente. O aviso da loja e o do entregador continuam iguais. O banco de verdade fica para a Etapa 79.                         | dono, 28/12/2026: "Sim, pode começar as etapas 73 a 79 no automático"                                                                              |
| 7.169  | 28/12/2026 | Plano do fechamento final (`plano-fechamento-final.md`, branch `plano-fechamento-final`), na seção 12: a análise ponta a ponta sem o WhatsApp e o SMS e as Etapas 73 a 79. Só o plano; nada muda no app nem no banco.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                   | dono, 28/12/2026: "faça uma análise ponta a ponta oque daria para já adiantar no sistema"                                                          |
| 7.168  | 28/12/2026 | Plano do WhatsApp (`plano-whatsapp.md`, branch `whatsapp-0`): o dono mandou começar pela Etapa W0, com o robô junto (DW1: agora; DW2: o texto padrão da Meta para o código). A W0 é do dono, com o Claude guiando.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                      | dono, 28/12/2026: "Sim, pode começar pela W0 com o robô junto"                                                                                     |
| 7.167  | 28/12/2026 | Plano do WhatsApp automático direto na Meta (`plano-whatsapp.md`, branch `plano-whatsapp`), na seção 12: etapas W0 a W7 e decisões DW1 e DW2. Só o plano; nada muda no app nem no banco. Começa quando o dono mandar.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                   | dono, 28/12/2026: "Sim, pode escrever o plano do WhatsApp direto na Meta"                                                                          |
| 7.166  | 28/12/2026 | Ideia 6 do cardápio (branch `cartoes-separados`): débito, crédito e Pix na maquininha separados. Na tela 54, com Cartão ligado, "A maquininha aceita" (pelo menos um; as lojas de antes ficam com débito e crédito). Na tela 6, o cliente escolhe o tipo em "Na maquininha". Sacola, pedido, impressão, entregador, planilha e Painel da Zupt mostram "Cartão de crédito na entrega" ou "Pix na maquininha, na entrega"; Sobre a loja mostra cada tipo; Vendas e Financeiro separam por tipo. Tipo que a loja não aceita para a sacola e é recusado pelo servidor. Pedidos de antes continuam "Cartão". Sem coluna nova no banco. 1083 testes e os 17 roteiros certos.                                                                                                                                  | dono, 28/12/2026: "Sim, pode fazer os cartões separados no automático"                                                                             |
| 7.165  | 28/12/2026 | Entrar com Google no app do entregador (branch `google-no-entregador`), como no Painel da loja (7.141): na tela 56, o botão "Entrar com Google", só com o Google ligado no banco (o de verdade tem; o de teste não), com a frase dos Termos de uso e da Política de privacidade. Quem já é entregador entra direto. Uma conta do Google que ainda não é de entregador abre "Falta pouco": Nome (vem do Google) e Celular ("As lojas acham você por este celular."; o de outro entregador não serve), e "Criar conta de entregador" entra no app; "Entrar com outra conta" sai e volta. O e-mail do dono continua só para o Painel da Zupt. Sem mudança no banco. 1068 testes e os 17 roteiros certos.                                                                                                   | dono, 28/12/2026: "Sim, pode fazer o Entrar com Google no automático"                                                                              |
| 7.164  | 28/12/2026 | Ideias 4 e 5 do cardápio (branch `cardapio-selo-e-pagamentos`, seção 12): (4) o selo do item: em Editar item, o campo "Selo (opcional)", até 20 letras, com os prontos Mais pedido, Especial, Novo e Promoção; aparece em rosa em cima do nome, na loja e na tela do item; o banco ganhou só a coluna badge em menu_items (teste antes, depois o de verdade; nada apagado); (5) em Sobre a loja, a parte "Formas de pagamento": Pix sempre, e Cartão e Dinheiro quando a loja aceita, com "Você paga na entrega" (ou "na entrega ou na retirada"). 1060 testes e os 17 roteiros certos.                                                                                                                                                                                                                 | dono, 28/12/2026: "Sim, pode fazer o selo e as formas de pagamento no automático"                                                                  |
| 7.163  | 28/12/2026 | As 3 ideias do cardápio (branch `cardapio-3-ideias`, seção 12, ideias 1 a 3): (1) em Escolhe vários, a loja liga "Pode repetir o mesmo" e o cliente usa − e + em cada opção (2 bacons); o máximo conta cada um; na sacola, no pedido e na comanda, "2x Bacon"; (2) até 20 opções por grupo (eram 12) e Escolhe vários até 10 (eram 4); sabores continuam até 4; (3) "Frase embaixo (opcional)", até 60 letras, mostrada embaixo do nome da opção. Sem ligar, tudo como antes. A função do pedido foi atualizada nos dois bancos (teste antes). 1054 testes e os 17 roteiros certos.                                                                                                                                                                                                                     | dono, 28/12/2026: "Sim, pode fazer as 3 ideias do cardápio no automático"                                                                          |
| 7.162  | 28/12/2026 | Acertos da Etapa T11 (branch `acertos-t11`), pedidos pelo dono: (1) no Painel da loja, o aviso Cliente esperando há… passou a usar a letra rosa escura dos outros avisos rosa do app, fácil de ler (antes, vermelho sobre rosa, contraste 3,99); nenhuma cor nova, as cores do app não mudaram; (2) no Perfil do cliente, o número do celular de Avisos pelo WhatsApp fica sempre inteiro na mesma linha. Conferido em 390, 820 e 1366 px (o aviso) e em 320, 360, 390 e 412 px (o Perfil), com a conferência de acessibilidade. 1044 testes e os 17 roteiros certos.                                                                                                                                                                                                                                   | dono, 28/12/2026: "Sim, pode arrumar as duas no automático"                                                                                        |
| 7.161  | 28/12/2026 | Etapa T11 do plano de polimento (`plano-polimento.md`, branch `tela-11`): Etapa T11 do plano de polimento (branch tela-11): a conferência final. As 335 aberturas de tela nas quatro áreas, nas mesmas larguras da análise, sem nada novo de errado (13 telas ficaram melhores; o Adicionar não apareceu só porque a loja de exemplo estava fechada de madrugada). As 43 telas com o banco demorando abrem com o desenho delas. Os 248 testes do banco certos, os 17 roteiros certos e só 1 aviso de segurança em cada banco (o da senha vazada). 10 linhas novas na lista do teste no celular. Dois achados pequenos foram para a seção 12. Falta a conferência no endereço publicado, depois que o dono publicar.                                                                                     | dono, 27/12/2026: "Sim, pode começar no automático"                                                                                                |
| 7.160  | 28/12/2026 | Etapa T12 do plano de polimento (`plano-polimento.md`, branch `tela-12`): Etapa T12 do plano de polimento (branch tela-12; pedido do dono, Isso que eu não queria): no app do cliente, segurar o dedo ou tocar duas vezes num texto não marca nem abre o Copiar. Continuam podendo ser copiados o número do pedido e o endereço (da loja, no pedido, na sacola e em Sobre a loja). Os campos de escrever (busca, observação do item e os outros) continuam normais, o pinçar para aumentar continua, e o Compartilhar convite e o link da loja continuam copiando. O Painel da loja, o app do entregador e o Painel da Zupt não mudaram. Conferido em 320 e 390 px nas telas do cliente e nas outras três áreas. 1041 testes e os 17 roteiros certos.                                                   | dono, 27/12/2026: "Sim, pode começar no automático"                                                                                                |
| 7.159  | 28/12/2026 | Etapa T10 do plano de polimento (`plano-polimento.md`, branch `tela-10`): Etapa T10 do plano de polimento (branch tela-10; decisão D2, opção b): no Perfil do cliente, enquanto o WhatsApp está desligado no app, a linha Avisos pelo WhatsApp diz também Os avisos pelo WhatsApp começam em breve. O interruptor continua e guarda a escolha (conferido ligando, recarregando e desligando). Quando o WhatsApp for ligado, a frase some sozinha. Conferido em 320, 390 e 1366 px, sem rolagem de lado e sem aviso de acessibilidade. 1036 testes e os 17 roteiros certos.                                                                                                                                                                                                                              | dono, 27/12/2026: "Sim, pode começar no automático"                                                                                                |
| 7.158  | 28/12/2026 | Etapa T9 do plano de polimento (`plano-polimento.md`, branch `tela-9`): Etapa T9 do plano de polimento (branch tela-9): os textos que esperavam o dono, com as palavras de cada categoria. Buscar, Ver todas sem nenhuma loja e sem filtro: Ainda não há lojas perto de você. (com filtro, continua Nenhuma loja combina com esses filtros.). Perfil da loja: no Mercado, na Farmácia e no Pet a dica das fotos diz a fachada, os produtos, a equipe, o ambiente. WhatsApp automático (ainda desligado): o pedido entregue termina como no app (Bom apetite!, Obrigado por pedir pelo Zupt! ou Seu pet agradece!) e o robô diz Ver os produtos fora da comida. A comida ficou igual, letra por letra. Achados C2 e C5 fechados. 1034 testes e os 17 roteiros certos.                                    | dono, 27/12/2026: "Sim, pode começar no automático"                                                                                                |
| 7.157  | 28/12/2026 | Etapa T8 do plano de polimento (`plano-polimento.md`, branch `tela-8`): Etapa T8 do plano de polimento (branch tela-8): a página que não existe ficou no jeito das outras telas de aviso, sem o 404: Página não encontrada, Esta página não existe ou mudou de lugar. e o botão grande Voltar para o início. A tela de erro geral ganhou os dois botões grandes, Tentar de novo e Voltar para o início. A volta continua indo para o começo certo de cada área (cliente, loja, entregador e Zupt). Conferido em 320, 390 e 1366 px nas quatro áreas, 1029 testes e os 17 roteiros de sempre certos.                                                                                                                                                                                                     | dono, 27/12/2026: "Sim, pode começar no automático"                                                                                                |
| 7.156  | 28/12/2026 | Etapa T7 do plano de polimento (`plano-polimento.md`, branch `tela-7`): Etapa T7 do plano de polimento (branch tela-7; decisão D3, o recomendado): de 768 px em diante, o Painel da loja tem o menu verde do lado, como no computador, e no meio as telas do celular; o menu de baixo some. Os botões de baixo (por exemplo, Salvar) ficam no meio da parte ao lado do menu. As quatro colunas dos pedidos continuam começando em 1024 px. Conferido em 20 telas em 390, 768, 820, 1024 e 1366 px; no celular e no computador, as 40 fotos iguais às de antes, ponto por ponto. 1027 testes e os 17 roteiros de sempre certos.                                                                                                                                                                          | dono, 27/12/2026: "Sim, pode começar no automático"                                                                                                |
| 7.155  | 27/12/2026 | Etapa T6 do plano de polimento (`plano-polimento.md`, branch `tela-6`): Etapa T6 do plano de polimento (branch tela-6): no celular e no tablet, cada aba vazia do Painel da loja (Novos, Em preparo, Na rua e Concluídos) mostra no meio, como no app do entregador, o círculo verde-claro com o ícone, a frase de hoje e uma segunda frase (por exemplo, Os pedidos novos aparecem aqui na hora.). No computador, as quatro colunas iguais a antes. Conferido em 390, 820 e 1366 px em 3 lojas, 1023 testes e os 17 roteiros de sempre certos, com o pedido novo chegando na hora.                                                                                                                                                                                                                     | dono, 27/12/2026: "Sim, pode começar no automático"                                                                                                |
| 7.154  | 27/12/2026 | Etapa T5 do plano de polimento (`plano-polimento.md`, branch `tela-5`): Etapa T5 do plano de polimento (branch tela-5): o Ver todas e o Limpar do Início, o Limpar da Buscar e os links de baixo de Entrar, Criar conta e Esqueci a senha ganharam 44 px de toque para o dedo, sem mudar o desenho nem empurrar nada. A procura no app do cliente achou só esses toques pequenos. O Termos de uso e a Política de privacidade, no meio da frase, ficam como estão, para não cobrir a caixinha. Conferido em 320 e 390 px, 1019 testes e os 17 roteiros de sempre certos.                                                                                                                                                                                                                                | dono, 27/12/2026: "Sim, pode começar no automático"                                                                                                |
| 7.153  | 27/12/2026 | Etapa T4 do plano de polimento (`plano-polimento.md`, branch `tela-4`): Etapa T4 do plano de polimento (branch tela-4): o Painel da loja abre com o desenho do menu verde do lado no computador e, no celular, com o título e o menu de baixo (Pedidos, Itens, Financeiro, Configurações) ou o voltar; o Painel da Zupt igual, com o botão Menu no celular; o app do entregador com o título e o menu de baixo (Entregas, Ganhos, Lojas, Conta). O desenho não toca som, não aceita pedido e não liga o Disponível. Conferido com o banco demorando em 10 telas em 390 e 1366 px, 1015 testes e os 17 roteiros de sempre certos.                                                                                                                                                                        | dono, 27/12/2026: "Sim, pode começar no automático"                                                                                                |
| 7.152  | 27/12/2026 | Etapa T3 do plano de polimento (`plano-polimento.md`, branch `tela-3`): Etapa T3 do plano de polimento (branch tela-3): as outras telas do cliente (Como vai pagar?, Onde entregar?, os endereços, Perfil, Editar perfil, Avisos, Lojas favoritas, Ajuda, Termos, Privacidade, Rachar a conta, Avaliar, Tive um problema, o resumo e a conversa do pedido) abrem com o título, o voltar ou o menu de baixo e blocos cinza; as de Entrar e Criar conta das quatro áreas com o topo verde, o logo e o título. Conferido com o banco demorando nas 23 telas em 390 px, o Sem internet igual, 1010 testes e os 17 roteiros de sempre certos.                                                                                                                                                                | dono, 27/12/2026: "Sim, pode começar no automático"                                                                                                |
| 7.151  | 27/12/2026 | Etapa T2 do plano de polimento (`plano-polimento.md`, branch `tela-2`): Etapa T2 do plano de polimento (branch tela-2): o Início e a Buscar abrem com o desenho da tela enquanto o banco responde, e não com "Carregando…" sozinho. O Início: o topo verde com o logo, o lugar do endereço e da busca, os quatro quadrados das categorias e o lugar das lojas. A Buscar: a busca, os filtros, as categorias e o lugar da lista. O menu de baixo já no lugar, e quem não enxerga ouve "Carregando". Conferido com o banco demorando de propósito em 320 e 390 px (acessibilidade sem erro, nada de lado), 1005 testes e os 17 roteiros de sempre certos.                                                                                                                                                 | dono, 27/12/2026: "Sim, pode começar no automático"                                                                                                |
| 7.150  | 27/12/2026 | Seção 12: seis ideias vindas de outra plataforma de cardápio, só anotadas: o mesmo adicional mais de uma vez, lista grande de adicionais, frase curta no adicional, selo no produto, formas de pagamento em Sobre a loja, e débito, crédito e Pix na maquininha separados. Nada feito.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                  | dono, 27/12/2026: "Sim, pode anotar os seis no plano"                                                                                              |
| 7.149  | 27/12/2026 | Seção 12 e `plano-polimento.md`: a Etapa T12 nova, feita antes da T11. No app do cliente, segurar o dedo num texto não marca nem abre o "Copiar"; continua copiando o número do pedido e o endereço; os campos de escrever e o pinçar continuam iguais; o Painel da loja, o app do entregador e o Painel da Zupt não mudam.                                                                                                                                                                                                                                                                                                                                                                                                                                                                             | dono, 27/12/2026: "Sim, pode colocar no plano e fazer no automático"                                                                               |
| 7.148  | 27/12/2026 | Etapa T1 do plano de polimento (`plano-polimento.md`, branch `tela-1`): Etapa T1 do plano de polimento (branch tela-1): no celular pequeno nada fica cortado: o preço do Adicionar inteiro (mais justo abaixo de 360 px e, com preço de R$ 100 ou mais, até 389 px, porque em 360 px também cortava), o nome do item na sacola em até duas linhas, "Seu último pedido" e "Entregador da loja" sem cortar, e o campo "Nome do amigo" em cima do botão abaixo de 390 px (em 360 px também cortava). Conferido nas quatro categorias em 320, 360, 390 e 412 px, 999 testes e os 17 roteiros de sempre certos.                                                                                                                                                                                              | dono, 27/12/2026: "Sim, pode começar no automático"                                                                                                |
| 7.147  | 27/12/2026 | Etapa F4 do plano de polimento (`plano-polimento.md`, branch `funcao-4`): os botões de letra vermelha sobre o cinza claro ganharam o fundo branco e a borda, como o "Cancelar pedido": "Apagar" e "Tirar a opção" (opções do item) e "Tirar" (cada bairro, em Entrega). A cor das letras não mudou. Procurados os outros botões vermelhos do app: não há outro sobre o cinza. Conferido no computador e no celular: a acessibilidade sem erro, apagar a opção e tirar o bairro funcionando, e os 17 roteiros de sempre certos.                                                                                                                                                                                                                                                                          | dono, 27/12/2026: "Sim, pode começar no automático"                                                                                                |
| 7.146  | 27/12/2026 | Etapa F3 do plano de polimento (`plano-polimento.md`, branch `funcao-3`): o teste do banco da lei de dados (`supabase/tests/lgpd.sql`) voltou a rodar: o pedido de entrega passa por "saiu" e "chegou" antes de "entregue", como no app desde a retirada na loja (Polimento 68). Só o teste mudou; o app e o banco não mudaram. Os 10 testes do banco rodaram no banco de teste: 248 conferências certas, sem nada gravado.                                                                                                                                                                                                                                                                                                                                                                             | dono, 27/12/2026: "Sim, pode começar no automático"                                                                                                |
| 7.145  | 27/12/2026 | Etapa F2 do plano de polimento (`plano-polimento.md`, branch `funcao-2`): as 8 funções novas do banco (bloqueio pela loja e pela Zupt e "Cheguei na loja") no jeito seguro da Etapa 59: a função no esquema private, com o mesmo conteúdo, e a porta no público, com o mesmo nome e campos, rodando como quem chamou (`20261227070000_portas_das_funcoes.sql`). Primeiro no banco de teste (9 testes do banco e os 17 roteiros de sempre certos), depois no de verdade, conferindo o nome "zupt" e a organização. Avisos de segurança do Supabase de 9 para 1 nos dois bancos. Os dois bancos iguais; nenhum dado mudou.                                                                                                                                                                                | dono, 27/12/2026: "Sim, pode começar no automático"                                                                                                |
| 7.144  | 27/12/2026 | Etapa F1 do plano de polimento (`plano-polimento.md`, branch `funcao-1`): um link escrito à mão com número ou true/false (como `/buscar?q=123`) não abre mais a tela de erro: a regra `linkText` (`src/lib/link-texto.ts`) faz do número o mesmo texto e deixa de fora o que não é texto; as 13 telas que leem o link usam a regra. A volta depois de entrar continua aceitando só uma tela do app. Conferido: 21 links no navegador sem erro, 991 testes e os 17 roteiros de sempre (254 conferências) certos.                                                                                                                                                                                                                                                                                         | dono, 27/12/2026: "Sim, pode começar no automático"                                                                                                |
| 7.143  | 27/12/2026 | Seção 12: o plano de polimento das telas e correção das funções, pedido do dono em 27/12/2026 ("Quero uma análise de polimento de tela e correção de funções."). Análise das quatro áreas (331 aberturas de tela, o banco demorando de propósito, os links escritos à mão, os dois bancos, os avisos do Supabase, os testes do banco e os roteiros de sempre) e o plano em `docs/plano-polimento.md`: 12 achados, 4 decisões e as etapas F1 a F4 e T1 a T11. Os achados das Etapas C2, C4 e C5 que esperavam o dono entram na Etapa T9. Nada feito: começa quando o dono mandar.                                                                                                                                                                                                                        | dono, 27/12/2026: "Quero uma análise de polimento de tela e correção de funções."                                                                  |
| 7.142  | 27/12/2026 | Correção do teste grátis (branch `teste-gratis`): tirar o teste grátis de uma loja a qualquer momento, na Cobrança da loja (tela 67, seção 16.16). Enquanto o teste dura, "Nenhum (tirar a partir de hoje)"; ao salvar, o teste acaba no dia anterior (`trialStopped` na cobrança da loja, sem mudar o banco): pedidos novos pagam, os do teste continuam sem cobrança, a mensalidade começa no primeiro mês inteiro depois. A função do pedido foi mandada de novo aos dois bancos, para conferir a mesma regra.                                                                                                                                                                                                                                                                                       | dono, 27/12/2026: "Sim, pode fazer no automático"                                                                                                  |
| 7.141  | 27/12/2026 | Acerto A5 do plano das telas do cliente (seção 9 do `plano-cliente.md`, branch `acerto-5`): na tela de entrar do Painel da loja, o botão "Entrar com Google", como no app do cliente, só quando o banco tem o Google ligado (o de verdade tem; o de teste não), com a frase dos Termos de uso e da Política de privacidade. Volta para o Painel (ou para a página pedida) já dentro da conta da loja, com o aceite dos termos. O e-mail do dono do Zupt continua só para o Painel da Zupt. E-mail e senha e o Google do cliente continuam iguais. No app do entregador, o Google continua para depois.                                                                                                                                                                                                  | dono, 27/12/2026: "Pode fazer os cinco acertos no automático"                                                                                      |
| 7.140  | 27/12/2026 | Acerto A4 do plano das telas do cliente (seção 9 do `plano-cliente.md`, branch `acerto-4`): o "Imprimir teste" de uma loja de Mercado, Farmácia ou Pet sai com "Produto de teste" (observação "embalar separado") e 2 de "Água mineral 1,5 L" (Mercado), "Álcool em gel 500 ml" (Farmácia) ou "Petisco de teste" (Pet), com os mesmos preços e o mesmo total. A comida continua igual, letra por letra ("Lanche de teste" e "Refrigerante lata").                                                                                                                                                                                                                                                                                                                                                       | dono, 27/12/2026: "Pode fazer os cinco acertos no automático"                                                                                      |
| 7.139  | 27/12/2026 | Acerto A3 do plano das telas do cliente (seção 9 do `plano-cliente.md`, branch `acerto-3`): em Sobre a loja, o botão "Ver produtos" do Mercado, da Farmácia e do Pet mostra o desenho da categoria (a cesta, o remédio e a patinha, os mesmos do Início). A comida continua com o garfo e a faca em "Ver cardápio".                                                                                                                                                                                                                                                                                                                                                                                                                                                                                     | dono, 27/12/2026: "Pode fazer os cinco acertos no automático"                                                                                      |
| 7.138  | 27/12/2026 | Acerto A2 do plano das telas do cliente (seção 9 do `plano-cliente.md`, branch `acerto-2`): no app do entregador, a tela da entrega guarda o pedido que esteve na tela para ele pegar. Quando esse pedido some (outro entregador pegou, ou a loja mandou com outro), diz "Outro entregador já pegou este pedido.", e não "Entrega não encontrada". Cancelado pela loja continua "A loja cancelou este pedido.". Um link de um pedido que nunca esteve na tela dele continua "Entrega não encontrada". A regra fica em `goneText` (`src/lib/courier.ts`).                                                                                                                                                                                                                                                | dono, 27/12/2026: "Pode fazer os cinco acertos no automático"                                                                                      |
| 7.137  | 27/12/2026 | Acerto A1 do plano das telas do cliente (seção 9 do `plano-cliente.md`, branch `acerto-1`): na Buscar, em 320 px, os quatro quadrados das categorias ficam com 62 px e 10 px de espaço entre eles, como os do Início desde a Etapa C6. Em 360 px ou mais, iguais (74 px). Também anotado na seção 12, a pedido do dono, "tirar o teste grátis a qualquer momento", para a próxima correção.                                                                                                                                                                                                                                                                                                                                                                                                             | dono, 27/12/2026: "Pode fazer os cinco acertos no automático"                                                                                      |
| 7.136  | 27/12/2026 | Etapa C7 do plano das telas do cliente (branch `cliente-7`): a conferência final. Todas as telas do cliente nas quatro categorias (Início, Buscar, loja, Sobre a loja, item, sacola, pedido, avaliação, Pedidos, Avisos e Perfil), em 390 e 320 px, sem conta e com conta, no banco de teste, com cada link aberto e a acessibilidade; um pedido de teste do começo ao fim em cada categoria, com entrega e com retirada; as conferências de sempre. Linhas C20 a C26 e L18 na lista do teste no celular (`docs/teste-no-celular.md`). O banco de verdade não mudou. O plano das telas do cliente terminou; D3, D4 e D5 continuam esperando o dono.                                                                                                                                                     |                                                                                                                                                    |
| 7.135  | 27/12/2026 | Etapa C6 do plano das telas do cliente (branch `cliente-6`): o Início no celular pequeno. Abaixo de 360 px, os quatro quadrados das categorias ficam com 62 px e 10 px de espaço entre eles (antes passavam 2 px um por cima do outro) e "Convidar amigos" fica numa linha só; de 360 px para cima, igual a antes. As cores, o tamanho das letras e o topo não mudam. Testes em `src/test/inicio-celular-pequeno.test.ts`; conferido no navegador em 320, 360, 390 e 412 px. Um achado fora do plano (a Buscar em 320 px) foi para a seção 12. Sem mudança no banco.                                                                                                                                                                                                                                    |                                                                                                                                                    |
| 7.134  | 27/12/2026 | Etapa C5 do plano das telas do cliente (branch `cliente-5`): o Painel e a impressão de uma loja de Mercado, Farmácia ou Pet (seção 4). A primeira via sai "SEPARAÇÃO"; a impressora oferece "Separação + entrega" (a mesma escolha de antes, só o nome muda) e o Imprimir pedido "Só a da separação"; "Ingredientes na via da cozinha" e "Ingredientes para a cozinha" não aparecem; o exemplo das opções é o da categoria. Comida continua igual, letra por letra (conferido em todas as vias de todos os pedidos de exemplo). Testes em `src/test/painel-de-cada-categoria.test.tsx`; conferido no navegador. Três achados fora do plano foram para a seção 12. Sem mudança no banco.                                                                                                                 |                                                                                                                                                    |
| 7.133  | 27/12/2026 | Etapa C4 do plano das telas do cliente (branch `cliente-4`): a Buscar só com uma categoria e sem loja diz a frase do Início ("Ainda não há farmácias perto de você."); com filtro continua "com esses filtros" e com texto continua "Não achamos lojas nem itens para …". Testes em `src/test/buscar-a-frase-certa.test.ts`; conferido no navegador. Um achado fora do plano foi para a seção 12. Sem mudança no banco.                                                                                                                                                                                                                                                                                                                                                                                 |                                                                                                                                                    |
| 7.132  | 27/12/2026 | Etapa C3 do plano das telas do cliente (branch `cliente-3`): o Início. Uma categoria sem loja mostra o desenho da categoria, o título e a frase de cada categoria (seção 4, em `src/lib/palavras.ts`) e o botão "Ver todas as lojas"; sem categoria e sem nenhuma loja, "Ainda não há lojas perto de você."; o botão dos filtros leva para a Buscar o que a pessoa digitou e a categoria; o sininho fala o plural ("3 avisos não lidos"). Testes em `src/test/inicio-categoria-sem-loja.test.ts`; conferido no navegador. Sem mudança no banco.                                                                                                                                                                                                                                                         |                                                                                                                                                    |
| 7.131  | 27/12/2026 | Etapa C2 do plano das telas do cliente (branch `cliente-2`; decisão D2, o recomendado): as palavras de cada categoria em `src/lib/palavras.ts` (seção 4). Mercado, Farmácia e Pet dizem "produtos" em vez de "cardápio" (Sobre a loja, loja fechada, item que saiu, seções da loja, avaliar) e não dizem "Bom apetite!" no pedido entregue; a busca tem o texto da categoria escolhida e, sem categoria, "Buscar item ou loja". Comida continua igual. Testes em `src/test/palavras-de-cada-categoria.test.tsx`; conferido no navegador nas quatro categorias. Sem mudança no banco.                                                                                                                                                                                                                    |                                                                                                                                                    |
| 7.130  | 27/12/2026 | Etapa C1 do plano das telas do cliente (branch `cliente-1`; o dono mandou começar em 27/12/2026: "Pode começar agora no automático"; decisão D1, o recomendado): a Farmácia Saúde e o Pet Amigo de exemplo, só no banco de teste (seções 8 e 11), sem fotos e sem pedidos de exemplo; os pedidos e os números de exemplo continuam iguais. Testes em `src/test/lojas-de-exemplo-farmacia-e-pet.test.ts`; conferido no navegador, com um pedido de teste do começo ao fim em cada loja nova. O banco de verdade não mudou.                                                                                                                                                                                                                                                                               |                                                                                                                                                    |
| 7.129  | 27/12/2026 | Seção 12: o plano das telas do cliente, pedido do dono em 27/12/2026 ("Eu quero que você faça um plano para polir essas telas"; "no plano fazer um modo automático"; "Então você vai deixar tudo anotado para posteriormente a gente fazer"). Análise do Início e das quatro categorias (Comida, Mercado, Farmácia e Pet) e o plano em `docs/plano-cliente.md`: 13 achados, 5 decisões e as etapas C1 a C7. Nada feito: começa quando o dono mandar, depois da finalização.                                                                                                                                                                                                                                                                                                                             |                                                                                                                                                    |
| 7.128  | 27/12/2026 | Polimento 82 (branch `polimento-82`, aprovado pelo dono em 27/12/2026: "Pode fazer o aceitar pedidos automático no automático"): em Configurações da loja, o interruptor "Aceitar pedidos automático" (desligado no começo), guardado no aparelho, como a impressora. Ligado e com o Painel aberto, o pedido novo é aceito sozinho, uma vez, com o som curto de pedido novo; com "Imprimir ao aceitar o pedido" e a impressora ligada direto, já sai impresso (a janela de impressão não abre sozinha). Com o Painel fechado, o pedido espera como antes. Sem mudança no banco.                                                                                                                                                                                                                         |                                                                                                                                                    |
| 7.127  | 27/12/2026 | Polimento 84 (branch `polimento-84`, pedido do dono em 27/12/2026: "Pode corrigir o Pix na entrega no pedido de retirada"): no pedido de retirada, as telas do Painel da loja (o pedido e a lista) e do Painel da Zupt (o pedido, a lista e a planilha baixada) dizem "Pix na retirada", "Cartão na retirada" ou "Dinheiro na retirada", e não "na entrega". Na entrega, nada muda. Sem mudança no banco.                                                                                                                                                                                                                                                                                                                                                                                               |                                                                                                                                                    |
| 7.126  | 27/12/2026 | Polimento 81 (branch `polimento-81`, aprovado pelo dono em 27/12/2026: "Pode fazer as melhorias da impressora no automático"): "Imprimir pedido", no pedido do Painel da loja, pergunta "Qual via você quer imprimir?": "As duas vias" (cozinha e entrega), "Só a da cozinha" ou "Só a da entrega" ("Só a da retirada" no pedido de retirada), e "Voltar" fecha sem imprimir. Vale qualquer que seja o jeito salvo em Impressora; o "Imprimir ao aceitar o pedido" continua como está lá. Sem mudança no banco. Com ele, a impressora mais completa (73 a 81) está pronta.                                                                                                                                                                                                                              |                                                                                                                                                    |
| 7.125  | 27/12/2026 | Polimento 80 (branch `polimento-80`, aprovado pelo dono em 27/12/2026: "Pode fazer as melhorias da impressora no automático"): em Impressora, "Tamanho da letra": "Normal" (começa nela) ou "Grande". Na grande, as letras comuns saem com o dobro da altura e a mesma largura, então cabe o mesmo tanto em cada linha; fica mais fácil de ler de longe e gasta mais papel. Vale na janela de impressão e no ligar direto. Sem mudança no banco.                                                                                                                                                                                                                                                                                                                                                        |                                                                                                                                                    |
| 7.124  | 27/12/2026 | Polimento 79 (branch `polimento-79`, aprovado pelo dono em 27/12/2026: "Pode fazer as melhorias da impressora no automático"): em Impressora, o campo "Frase no fim da via do cliente" (até 120 letras, começa em branco). Escrita, sai centrada e em negrito no fim da comanda e da via da entrega, acima de "Pedido feito pelo Zupt" (por exemplo "Obrigado pela preferência! Siga @suapizzaria"); nunca na via da cozinha. Fica guardada no aparelho da loja, como o resto da impressora. Sem mudança no banco.                                                                                                                                                                                                                                                                                      |                                                                                                                                                    |
| 7.123  | 27/12/2026 | Polimento 78 (branch `polimento-78`, aprovado pelo dono em 27/12/2026: "Pode fazer as melhorias da impressora no automático"): na impressão do pedido de retirada, o pagamento sai "Pix na retirada", "Cartão na retirada" ou "Dinheiro na retirada", como na sacola (Polimento 70). Na entrega, nada muda. Sem mudança no banco.                                                                                                                                                                                                                                                                                                                                                                                                                                                                       |                                                                                                                                                    |
| 7.122  | 27/12/2026 | Polimento 77 (branch `polimento-77`, aprovado pelo dono em 27/12/2026: "Pode fazer as melhorias da impressora no automático"): "Total: 3 itens" no fim da via da cozinha, em negrito, para conferir que nada ficou de fora. Soma as quantidades; o item vendido por peso conta como um. Sem mudança no banco.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           |                                                                                                                                                    |
| 7.121  | 27/12/2026 | Polimento 76 (branch `polimento-76`, aprovado pelo dono em 27/12/2026: "Pode fazer as melhorias da impressora no automático"): na via da cozinha, a hora combinada com o cliente: "PRONTO ATÉ 19:40" na retirada e "CHEGA AO CLIENTE ÀS 19:40" na entrega (o app não sabe quanto o entregador leva, por isso não inventa a hora de ficar pronto na entrega). Só com o pedido aceito; com "Imprimir ao aceitar o pedido", já sai com a hora. Sem mudança no banco.                                                                                                                                                                                                                                                                                                                                       |                                                                                                                                                    |
| 7.120  | 27/12/2026 | Polimento 75 (branch `polimento-75`, aprovado pelo dono em 27/12/2026: "Pode fazer as melhorias da impressora no automático"): ingredientes na via da cozinha. No item (Itens, Editar item), o campo "Ingredientes para a cozinha" (até 300 letras), que o cliente não vê; em Impressora, o interruptor "Ingredientes na via da cozinha" (desligado no começo). No banco, a tabela nova public.item_kitchen, que só a conta de loja dona (e a Zupt) lê; só acréscimo, nos dois bancos.                                                                                                                                                                                                                                                                                                                  |                                                                                                                                                    |
| 7.119  | 27/12/2026 | Polimento 74 (branch `polimento-74`, aprovado pelo dono em 27/12/2026: "Pode fazer as melhorias da impressora no automático"): o primeiro nome do cliente na via da cozinha ("Cliente: Marina", em negrito, embaixo da hora), para chamar o pedido, sobretudo na retirada. Sem sobrenome, telefone nem endereço. O Imprimir teste passa a usar "Maria Teste". Sem mudança no banco.                                                                                                                                                                                                                                                                                                                                                                                                                     |                                                                                                                                                    |
| 7.118  | 27/12/2026 | Polimento 73 (branch `polimento-73`, aprovado pelo dono em 27/12/2026: "Pode fazer as melhorias da impressora no automático"): há quanto tempo o cliente não compra, nas duas vias da impressão: "CLIENTE NOVO: 1º pedido na loja", "8º pedido. O último foi há 25 dias" ou "Voltou depois de 3 meses (5º pedido)". Conta os pedidos dele nesta loja, pelo que o Painel da loja já tem (sem os recusados e cancelados). Sem mudança no banco.                                                                                                                                                                                                                                                                                                                                                           |                                                                                                                                                    |
| 7.117  | 27/12/2026 | Seção 12: anotadas as ideias do dono de 27/12/2026 ("Sim pode anotar tudo"): a impressora mais completa (itens 73 a 81: há quanto tempo o cliente não compra, o nome do cliente e os ingredientes na via da cozinha, "Pronto até", o total de itens, "Pix na retirada" na via, a frase da loja, o tamanho da letra e reimprimir escolhendo a via), "Aceitar pedidos automático" (82) e as cidades liberadas no Painel da Zupt (83). Nada feito: esperam a aprovação do dono.                                                                                                                                                                                                                                                                                                                            |                                                                                                                                                    |
| 7.116  | 27/12/2026 | Polimento 72 (branch `polimento-72`, aprovado pelo dono em 27/12/2026: "Sim pode fazer no automático"): Cheguei na loja. No pedido de retirada (Aceito, Preparando ou Pronto para buscar), o cliente toca "Cheguei"; o Painel da loja mostra "O cliente chegou", com a hora e o som do pedido novo, e "Vi, já vou entregar", que manda ao cliente o aviso "A loja viu que você chegou". Na lista, "O cliente chegou", "Cliente na loja" e, pronto, "Esperando o cliente". No banco, só duas funções novas (pickup_arrived e pickup_arrival_seen), primeiro no de teste, depois no de verdade; save_order não muda.                                                                                                                                                                                      |                                                                                                                                                    |
| 7.115  | 27/12/2026 | Polimento 71 (branch `polimento-71`, aprovado pelo dono em 27/12/2026: "Sim pode fazer no automático"): no acompanhamento do pedido de retirada (tela 9), no quadro "Buscar na loja", o botão "Como chegar", que abre o Google Maps do celular com o caminho até o endereço da loja (um link simples, sem chave e sem mapa dentro do app, como o "Abrir no mapa"). Só aparece na retirada, enquanto o pedido não foi retirado nem cancelado. Nenhuma mudança no banco.                                                                                                                                                                                                                                                                                                                                  |                                                                                                                                                    |
| 7.114  | 27/12/2026 | Polimento 70 (branch `polimento-70`, aprovado pelo dono em 27/12/2026: "Sim pode fazer no automático"): na sacola, retirando na loja, o pagamento se chama "Pix na retirada" (e "Cartão na retirada", "Dinheiro na retirada"), a conta dividida diz "Você paga na retirada", e a Conta rachada diz só "Cada um paga o que pediu.", sem a frase da entrega. Com entrega, tudo continua igual. O valor e o pedido não mudam; nenhuma mudança no banco.                                                                                                                                                                                                                                                                                                                                                    |                                                                                                                                                    |
| 7.113  | 27/12/2026 | Seção 12: anotados os acertos da retirada na loja (itens 70 a 72), pedido do dono em 27/12/2026 ("Pode anotar as 2 correções de texto"): 70, os dois textos da sacola ("Pix na retirada" e a Conta rachada sem a frase da entrega); 71, o botão "Como chegar", que abre o mapa até a loja; 72, o botão "Cheguei" do cliente, com "O cliente chegou" e "Vi, já vou entregar" no Painel da loja. Nada feito: esperam a aprovação do dono.                                                                                                                                                                                                                                                                                                                                                                 |                                                                                                                                                    |
| 7.112  | 27/12/2026 | Polimento 69 (branch `polimento-69`, aprovado pelo dono em 27/12/2026: "Sim pode fazer"): a caixinha "Conheço este entregador e me responsabilizo por ele." também no Aprovar dos "Pedidos para entregar", em Entrega e entregadores (tela 39). Sem marcar, Aprovar não aprova e diz o que falta; Recusar continua igual. Com ela, a ideia anotada no item 61 está feita. Nenhuma mudança no banco.                                                                                                                                                                                                                                                                                                                                                                                                     |                                                                                                                                                    |
| 7.111  | 27/12/2026 | Polimento 68 (branch `polimento-68`, modo automático pedido pelo dono em 27/12/2026: "Sim pode fazer"): retirada na loja, parte 2. No Painel da loja, o pedido mostra "Retirada na loja"; em Preparando, "Pronto para buscar", sem chamar entregador; depois "Retirado", com o código do pedido. O cliente recebe "Seu pedido está pronto" e vê onde buscar; o desenho do pedido mostra Pronto e Retirado. A comanda sai com "RETIRADA NA LOJA". No banco, a mudança de Pronto a Entregue só para a retirada, e uma trava que nunca deixa a retirada sair com entregador (migração 20261227040000).                                                                                                                                                                                                     |                                                                                                                                                    |
| 7.110  | 27/12/2026 | Polimento 67 (branch `polimento-67`, modo automático pedido pelo dono em 27/12/2026: "Sim pode fazer"): retirada na loja, parte 1. Em Dados da loja, "Aceito retirada" (desligado no começo). Na sacola, onde a loja aceita, Entrega ou Retirar na loja; retirando, sem entrega a pagar, sem endereço, com o endereço da loja e sem a parte do entregador. O servidor (a função "pedido", nos dois bancos) refaz o preço com a entrega zero e recusa a retirada onde a loja não aceita. O banco só ganhou a coluna do "Aceito retirada" (migração 20261227030000).                                                                                                                                                                                                                                      |                                                                                                                                                    |
| 7.109  | 27/12/2026 | Seção 12: anotada a retirada na loja (itens 67 e 68), pedido do dono em 27/12/2026 ("Pode anotar para fazer também nas próximas etapas retirada no local"): a loja liga "Aceito retirada"; na sacola, Entrega ou Retirar na loja, sem entrega a pagar e sem endereço; o servidor refaz o preço com a entrega zero; no pedido, Pronto para buscar, o aviso ao cliente, o código conferido na loja e Retirado, sem chamar entregador. Aprovado para fazer depois da 66, uma etapa por vez.                                                                                                                                                                                                                                                                                                                |                                                                                                                                                    |
| 7.108  | 27/12/2026 | Polimento 66 (branch `polimento-66`): correção do código do celular (seção 12, item 66), aprovada pelo dono em 27/12/2026 ("Sim, pode corrigir depois da 65"). Ao entrar na conta com o app já aberto, o app passa a guardar na hora o celular já confirmado da conta (`enterWith` em `src/components/AppProvider.tsx`), nas quatro áreas. Antes, ele só lia isso ao abrir e pedia um código que o banco não manda para o celular já confirmado. A conta nova continua confirmando o celular. Sem mudança no banco.                                                                                                                                                                                                                                                                                     |                                                                                                                                                    |
| 7.107  | 27/12/2026 | Polimento 65 (branch `polimento-65`): bloqueio pela Zupt (seção 12, item 65), aprovado pelo dono em 26/12/2026, no modo automático das etapas 63 a 65. No pedido do Painel da Zupt (tela 44), "Bloquear em todas as lojas", sempre com o motivo (Fraude, Trote, Calote, Ameaça ou Outro, escrito), pelo celular confirmado. No menu, a tela nova 70 Bloqueados, com Desbloquear. Na sacola, o aviso neutro "Sua conta não está podendo fazer pedidos no momento…" e o botão travado em todas as lojas. No banco (teste e depois o de verdade, só acrescentando): `zupt_blocks`, `zupt_block_customer`, `zupt_unblock_customer`, `my_block`; a trava do Polimento 64 passa a olhar também os bloqueios da Zupt.                                                                                          |                                                                                                                                                    |
| 7.106  | 27/12/2026 | Polimento 64 (branch `polimento-64`): bloquear cliente na loja (seção 12, item 64), aprovado pelo dono em 26/12/2026, no modo automático das etapas 63 a 65. No pedido (tela 27), "Bloquear cliente", sempre com o motivo (Trote, Calote, Ameaça ou Outro, escrito); vale pelo celular confirmado e só nesta loja. Em Dados da loja, a tela nova 69 Clientes bloqueados, com Desbloquear. Na sacola, um aviso neutro e o botão do pedido travado. No banco (teste e depois o de verdade, só acrescentando): `customer_blocks`, `block_customer`, `unblock_customer`, `am_i_blocked` e a trava `refuse_blocked_order`.                                                                                                                                                                                   |                                                                                                                                                    |
| 7.105  | 26/12/2026 | Polimento 63 (branch `polimento-63`): duas vias diferentes na impressora (tela 55), aprovado pelo dono em 26/12/2026, no modo automático das etapas 63 a 65. Em Vias, "1 via", "2 vias iguais" ou "Cozinha + entrega": a via da cozinha (número grande, hora, itens e observações em letra grande, sem preço, endereço nem telefone) e a via da entrega (a comanda de sempre, com o bairro, a cidade e a referência), em duas folhas. 1 via e 2 vias continuam iguais. Sem mudança no banco (`kitchenLines` e `ticketPages` em `src/lib/print.ts`).                                                                                                                                                                                                                                                     |                                                                                                                                                    |
| 7.104  | 26/12/2026 | Polimento 62 (branch `polimento-62`): o aviso no convite da loja, no app do entregador (tela 62), aprovado pelo dono em 26/12/2026, no modo automático das etapas 60 a 62. No cartão de cada convite, entre a loja e os botões, a frase "Você entrega para a loja [nome], que te convidou, e não para a Zupt."; o leitor de tela ouve o aviso junto do Aceitar. Aceitar e Recusar continuam iguais; em Minhas lojas o aviso não aparece. Com ele, o aviso dos entregadores (60 a 62) está completo (`inviteNotice` em `src/lib/courier.ts`).                                                                                                                                                                                                                                                            |                                                                                                                                                    |
| 7.103  | 26/12/2026 | Polimento 61 (branch `polimento-61`): a caixinha ao convidar um entregador (tela 39), aprovado pelo dono em 26/12/2026, no modo automático das etapas 60 a 62. Para adicionar um entregador, a loja marca "Conheço este entregador e me responsabilizo por ele."; sem marcar, o aviso "Marque que você conhece este entregador e se responsabiliza por ele." e o entregador não entra. A caixinha volta desmarcada a cada convite. O resto da tela não muda; anotada, sem aprovar, a mesma caixinha no Aprovar (`checkCourierInvite`).                                                                                                                                                                                                                                                                  |                                                                                                                                                    |
| 7.102  | 26/12/2026 | Polimento 60 (branch `polimento-60`): os Termos de uso dizem quem responde pelo entregador (tela 34), aprovado pelo dono em 26/12/2026, no modo automático das etapas 60 a 62. Na parte "Entregadores", depois do texto de antes, a frase "A loja escolhe e convida os seus entregadores e é a única responsável por conhecê-los e conferir quem são. A Zupt não confere documentos nem responde pelos entregadores." A versão dos textos passa a 2026-12-26: quem cria a conta agora fica com o aceite nessa versão. O texto vai para a revisão do advogado.                                                                                                                                                                                                                                           |                                                                                                                                                    |
| 7.101  | 26/12/2026 | Polimento 59 (branch `polimento-59`): voltar direto para a sacola, a última do aviso de endereço (tela 5 e telas de endereço), aprovado pelo dono em 26/12/2026 ("Pode fazer a etapa 59"). Quem não tinha endereço e adiciona o primeiro a partir da sacola volta direto para a sacola, com ele já escolhido e o botão do pedido liberado. O segundo endereço, a edição de um endereço e o primeiro endereço vindo do Perfil continuam voltando para a lista, como antes (`straightToBag` em `src/lib/addresses.ts`).                                                                                                                                                                                                                                                                                   |                                                                                                                                                    |
| 7.100  | 26/12/2026 | Seção 12: anotados as duas vias da impressora e o bloqueio de clientes (itens 63 a 65), pedido do dono em 26/12/2026 ("Pode anotar no plano as duas vias e o bloqueio"): na Impressora, "Cozinha + entrega" (a via da cozinha sem preço nem endereço, a via da entrega com o endereço completo, o bairro e o ponto de referência); o "Bloquear cliente" da loja, com motivo, pelo celular confirmado e só naquela loja, conferido pelo banco, com desbloqueio; e o bloqueio pela Zupt em todas as lojas. Só anotado: cada item é feito depois do "pode fazer" do dono; o texto do bloqueio passa pelo advogado.                                                                                                                                                                                         |                                                                                                                                                    |
| 7.99   | 26/12/2026 | Seção 12: anotado o "Atendimento em mesa", ideia do dono em 26/12/2026 ("Deixar essa etapa aí lá na frente, a gente faz quando finalizar tudo que é necessário primeiro"): QR code por mesa impresso no Painel da loja, pedido pelo celular ou "Chamar o garçom", o pedido com o número da mesa no Painel e na impressora, a conta da mesa e o pagamento direto para a loja, com as decisões que faltam. Só anotado: fica para depois de terminar o necessário, com o "pode fazer" do dono.                                                                                                                                                                                                                                                                                                             |                                                                                                                                                    |
| 7.98   | 26/12/2026 | Seção 12: anotado o "Aviso dos entregadores" (itens 60 a 62), pedido do dono em 26/12/2026 ("Pode anotar no plano o aviso dos entregadores"): nos Termos, a frase de que a loja escolhe, conhece e confere os seus entregadores e a Zupt não confere documentos nem responde por eles; no Painel da loja, a caixinha "Conheço este entregador e me responsabilizo por ele." ao convidar; no app do entregador, o aviso de que ele entrega para a loja que o convidou. Só anotado: cada item é feito depois do "pode fazer" do dono; o texto final passa pelo advogado.                                                                                                                                                                                                                                  |                                                                                                                                                    |
| 7.97   | 26/12/2026 | Polimento 58 (branch `polimento-58`): o botão do pedido explica quando falta o endereço, na sacola (tela 5), aprovado pelo dono em 26/12/2026 ("Pode fazer a etapa 58"). Sem endereço, "Fazer pedido" continua cinza (o leitor de tela ouve que está indisponível), mas o toque mostra o aviso "Falta o endereço de entrega" ("Escolha onde a loja vai entregar. Depois é só tocar em Fazer pedido.") e abre "Onde entregar?". Com endereço, o botão continua igual; loja fechada, item pausado, pagamento não aceito e pedido mínimo continuam travando o botão como antes.                                                                                                                                                                                                                            |                                                                                                                                                    |
| 7.96   | 26/12/2026 | Polimento 57 (branch `polimento-57`): aviso claro de endereço na sacola (tela 5), aprovado pelo dono em 26/12/2026 ("Pode fazer a etapa 57"). Sem endereço, acima do botão do pedido, a frase "Escolha o endereço de entrega para fazer o pedido." fica em negrito num fundo rosa, com o botão "Escolher o endereço" ao lado, que abre "Onde entregar?". A página ganha espaço embaixo para o aviso não cobrir o fim da sacola. Com endereço, nada muda; o botão do pedido, os preços e as regras também não.                                                                                                                                                                                                                                                                                           |                                                                                                                                                    |
| 7.95   | 26/12/2026 | Polimento 56 (branch `polimento-56`): linha do endereço em destaque na sacola (tela 5), aprovado pelo dono em 26/12/2026 ("Pode fazer a etapa 56"). Sem endereço, a linha do endereço fica num fundo rosa e, embaixo, o botão grande "Adicionar endereço" (no lugar de "Trocar"), que abre "Onde entregar?" como antes. Com endereço, a linha continua igual, com "Trocar". O botão do pedido, os preços e as regras não mudam.                                                                                                                                                                                                                                                                                                                                                                         |                                                                                                                                                    |
| 7.94   | 26/12/2026 | Seção 12: anotado o "Aviso de endereço na sacola" (itens 56 a 59), pedido do dono em 26/12/2026 ("Pode anotar no plano o aviso de endereço"): sem endereço, a linha do endereço em destaque com "Adicionar endereço", um aviso claro com o botão "Escolher o endereço", o botão do pedido que explica o que falta e a volta direta para a sacola depois de salvar o primeiro endereço. Só anotado: cada item é feito depois do "pode fazer" do dono, depois do Polimento 55.                                                                                                                                                                                                                                                                                                                            |                                                                                                                                                    |
| 7.93   | 26/12/2026 | Polimento 55 (branch `polimento-55`): topo que fica na tela Pedidos (tela 13), a última da lista dessa tela, aprovado pelo dono em 26/12/2026 ("Pode fazer a etapa 55"). Quando o título grande sai da tela, "Pedidos" fica no alto, numa barra fina de vidro, como na sacola; voltando ao alto, a barra some. A barra é só para os olhos: o leitor de tela continua com o título grande. Sem deslizar para quem desligou as animações. Com ela, a lista da tela Pedidos (Polimentos 47 a 55) está completa (`src/components/useTitleGone.ts`).                                                                                                                                                                                                                                                         |                                                                                                                                                    |
| 7.92   | 26/12/2026 | Polimento 54 (branch `polimento-54`): Repetir com resposta na tela Pedidos (tela 13), aprovado pelo dono em 26/12/2026 ("Pode fazer a etapa 54"). Ao tocar Repetir, o botão afunda de leve; quando o pedido entra na sacola, mostra "Pondo na sacola…" (o leitor de tela ouve o mesmo) até a Sacola abrir, e outro toque não põe o pedido duas vezes. Com a sacola de outra loja, o "Trocar de loja?" continua igual, e o botão só muda depois de Trocar de loja. Se a Sacola não abrir, volta a Repetir depois de 4 segundos. Sem o movimento para quem desligou as animações (`src/lib/repetir.ts`).                                                                                                                                                                                                  |                                                                                                                                                    |
| 7.91   | 26/12/2026 | Polimento 53 (branch `polimento-53`): lista que entra suave na tela Pedidos (tela 13), aprovado pelo dono em 26/12/2026 ("Pode fazer a etapa 53"). Ao abrir a tela, os pedidos anteriores aparecem um depois do outro, de leve (de 60 em 60 milésimos; só os 8 primeiros esperam a vez, para uma lista longa não fazer esperar); em menos de um segundo ficam parados. Parada para quem desligou as animações. Abrir o Resumo e Repetir continuam iguais (`src/lib/lista-suave.ts`).                                                                                                                                                                                                                                                                                                                    |                                                                                                                                                    |
| 7.90   | 26/12/2026 | Polimento 52 (branch `polimento-52`): vários pedidos em andamento mais enxutos na tela Pedidos (tela 13), aprovado pelo dono em 26/12/2026 ("Pode fazer a etapa 52"). Com 2 ou mais pedidos em andamento, cada cartão verde fica mais baixo: menos espaço, título um pouco menor e a barrinha das etapas sem os nomes à vista (o leitor de tela ainda ouve; o título já diz a etapa); o Acompanhar continua do tamanho de um dedo. Com 1 só, o cartão continua como antes; muda ao vivo quando entra ou sai um pedido em andamento.                                                                                                                                                                                                                                                                     |                                                                                                                                                    |
| 7.89   | 26/12/2026 | Polimento 51 (branch `polimento-51`): etapa nova com aviso suave no cartão em andamento da tela Pedidos (tela 13), aprovado pelo dono em 26/12/2026 ("Pode fazer a etapa 51"). Quando a loja muda a etapa com a tela aberta, o título do cartão ("Chega às …") e a linha de baixo entram suaves, como no acompanhamento (Polimento 40); só o cartão que mudou se mexe. Abrindo a tela, aparecem como antes. Na lista o celular não vibra. Parado para quem desligou as animações.                                                                                                                                                                                                                                                                                                                       |                                                                                                                                                    |
| 7.88   | 26/12/2026 | Polimento 50 (branch `polimento-50`): o cartão em andamento mostra a etapa, na tela Pedidos (tela 13), aprovado pelo dono em 26/12/2026 ("Pode fazer a etapa 50"). No lugar do Z parado, uma barrinha com as 5 etapas do pedido (Enviado, Aceito, Preparo, Saiu, Chegou), pintada de rosa até a etapa atual, que fica em negrito e marcada para o leitor de tela; "Pronto para retirar" ainda conta como Preparo. A barrinha muda junto quando a loja muda a etapa. O título, o texto, a loja e o Acompanhar continuam iguais (`src/lib/etapas-do-cartao.ts`).                                                                                                                                                                                                                                          |                                                                                                                                                    |
| 7.87   | 26/12/2026 | Polimento 49 (branch `polimento-49`): sem pedidos, uma tela simpática na tela Pedidos (tela 13), aprovado pelo dono em 26/12/2026 ("Pode fazer a etapa 49"). A conta que ainda não fez nenhum pedido vê um desenho leve, "Você ainda não fez nenhum pedido", "Quando você pedir, o pedido aparece aqui para acompanhar e repetir." e o botão "Ver lojas", para o Início, no lugar do título "Anteriores" vazio. Entra suave; parada para quem desligou as animações. Com pedidos, a lista continua igual; fora da conta, continua o pedido para entrar.                                                                                                                                                                                                                                                 |                                                                                                                                                    |
| 7.86   | 26/12/2026 | Polimento 48 (branch `polimento-48`): fotos que não quebram na tela Pedidos (tela 13), aprovado pelo dono em 26/12/2026 ("Pode fazer a etapa 48"). Nos Anteriores, a foto da loja espera num quadrado claro com brilho e entra suave; se não abrir, aparece o desenho do Z no mesmo quadrado, e o leitor de tela continua ouvindo o que é a foto. Antes aparecia o nome da foto, quebrado. Abrir o Resumo e Repetir continuam iguais.                                                                                                                                                                                                                                                                                                                                                                   |                                                                                                                                                    |
| 7.85   | 26/12/2026 | Polimento 47 (branch `polimento-47`): a tela Pedidos (tela 13) abre sem "Carregando…", aprovado pelo dono em 26/12/2026 ("Pode fazer a etapa 47"). Aberta por um link ou recarregada, enquanto o banco responde, aparece o desenho da tela com brilho: o título, um cartão verde, três pedidos anteriores e o menu de baixo, nos mesmos lugares da tela. Fora da conta, o desenho sai e aparece o pedido para entrar. Parado para quem desligou as animações. Nada mais muda (`src/components/OrdersSkeleton.tsx`).                                                                                                                                                                                                                                                                                     |                                                                                                                                                    |
| 7.84   | 26/12/2026 | Seção 12: lista do polimento da tela Pedidos (tela 13), itens 47 a 55, proposta a pedido do dono em 26/12/2026 ("Pode fazer a lista da tela de Pedidos"): abrir sem "Carregando…", fotos que não quebram, tela simpática sem pedidos, a etapa no cartão em andamento, etapa nova com aviso suave, cartões mais enxutos com vários pedidos, lista que entra suave, Repetir com resposta e topo que fica. Só a aparência; nada muda no app até o dono aprovar cada etapa.                                                                                                                                                                                                                                                                                                                                 |                                                                                                                                                    |
| 7.83   | 26/12/2026 | Polimento 46 (branch `polimento-46`): recusado e cancelado mais acolhedores no acompanhamento do pedido (tela 9), a última da lista do acompanhamento, aprovada pelo dono em 25/12/2026 ("Pode fazer a etapa 46"). Com o pedido recusado ou cancelado, um desenho leve (a sacola com um X suave) entra suave acima do motivo, no lugar do espaço vazio. Os botões e o texto "Nada foi cobrado" continuam. Parado para quem desligou as animações. Com ela, a lista do acompanhamento (Polimentos 37 a 46) está completa.                                                                                                                                                                                                                                                                                |                                                                                                                                                    |
| 7.82   | 25/12/2026 | Polimento 45 (branch `polimento-45`): topo que fica no acompanhamento do pedido (tela 9), aprovado pelo dono em 25/12/2026 ("Pode fazer a etapa 45"). Quando o título grande sai da tela, aparece no alto uma barra fina de vidro com o Voltar (para Pedidos), "Pedido N" e a etapa ("Chega às …"), como na loja, no item e na sacola; a etapa da barra muda junto. Voltando ao alto, a barra some e fica fora do caminho do leitor de tela. Sem deslizar para quem desligou as animações. Nada mais muda (`src/components/OrderTopBar.tsx`).                                                                                                                                                                                                                                                           |                                                                                                                                                    |
| 7.81   | 25/12/2026 | Polimento 44 (branch `polimento-44`): avaliar com um toque no acompanhamento do pedido (tela 9), aprovado pelo dono em 25/12/2026 ("Pode fazer a etapa 44"). Em "Como foi o pedido?", no lugar do botão "Avaliar pedido", cinco estrelas para tocar; a estrela tocada abre Avaliar (tela 11) já com essa nota marcada, e o cliente ainda escolhe os botões, troca a nota se quiser e confirma em "Enviar avaliação". Aberta pelos outros caminhos (Resumo, Avisos), Avaliar começa sem nota, como antes; uma nota estranha no link é ignorada. Nada mais muda (`src/lib/avaliar-com-um-toque.ts`).                                                                                                                                                                                                      |                                                                                                                                                    |
| 7.80   | 25/12/2026 | Polimento 43 (branch `polimento-43`): entregue com festa no acompanhamento do pedido (tela 9), aprovado pelo dono em 25/12/2026 ("Pode fazer a próxima etapa"). Se o pedido é entregue com a tela aberta, o círculo da "Sua casa" chega com um pulo alegre e um anel rosa abre em volta dele, uma vez só. Aberto um pedido já entregue, sem festa, como antes. Parado para quem desligou as animações. Nada mais muda (`src/components/OrderTrack.tsx`, utilidades `z-festa` e `z-estouro`).                                                                                                                                                                                                                                                                                                            |                                                                                                                                                    |
| 7.79   | 25/12/2026 | Polimento 42 (branch `polimento-42`): "Chegou" em destaque no acompanhamento do pedido (tela 9), aprovado pelo dono em 25/12/2026 ("Pode fazer a etapa 42"). Quando o entregador chega, o cartão do código de entrega pulsa de leve, sem parar, e os 4 números passam de 34 para 44 pontos, porque é a hora de dizer o código. Nas outras etapas, como antes. Para quem desligou as animações, os números crescem e o cartão fica parado. O código não muda. Nada mais muda (utilidade `cartao-pulsa`).                                                                                                                                                                                                                                                                                                 |                                                                                                                                                    |
| 7.78   | 25/12/2026 | Polimento 41 (branch `polimento-41`): entregador a caminho no acompanhamento do pedido (tela 9), aprovado pelo dono em 25/12/2026 ("Pode fazer a etapa 41"). Em "Saiu", a bicicleta no círculo do Z balança de leve, sem parar, como quem pedala (sobe e desce menos de 3 pontos). Nas outras etapas nada balança. Parada para quem desligou as animações. Nada mais muda (`src/components/OrderTrack.tsx`, utilidade `pedala`).                                                                                                                                                                                                                                                                                                                                                                        |                                                                                                                                                    |
| 7.77   | 25/12/2026 | Polimento 40 (branch `polimento-40`): aviso da etapa nova no acompanhamento do pedido (tela 9), aprovado pelo dono em 25/12/2026 ("Pode fazer a etapa 40"). Quando a etapa muda com a tela aberta (também recusado ou cancelado), o título ("Chega às …") e a linha embaixo entram suaves, e o celular vibra de leve uma vez (no Android; o iPhone não deixa). Abrir a tela continua como antes, sem movimento e sem vibrar. A linha que o leitor de tela lê continua a mesma. Parado para quem desligou as animações. Nada mais muda (`src/lib/etapa-nova.ts`).                                                                                                                                                                                                                                        |                                                                                                                                                    |
| 7.76   | 25/12/2026 | Polimento 39 (branch `polimento-39`): aguardando mais vivo no acompanhamento do pedido (tela 9), aprovado pelo dono em 25/12/2026 ("Pode fazer a etapa 39"). Enquanto o pedido espera a loja, um brilho leve corre sem parar no começo do Z (de "Aceito" a "Preparando"), mostrando que o pedido está esperando, e não parado. Some quando a loja aceita; não aparece no desenho da tela carregando (Polimento 37); escondido para quem desligou as animações. Nada mais muda (`src/components/OrderTrack.tsx`, utilidade `z-espera`).                                                                                                                                                                                                                                                                  |                                                                                                                                                    |
| 7.75   | 25/12/2026 | Polimento 38 (branch `polimento-38`): o Z que anda no acompanhamento do pedido (tela 9), aprovado pelo dono em 25/12/2026 ("Pode fazer a etapa 38"). Quando a loja muda a etapa com a tela aberta, o rosa corre suave pelo Z até o ponto novo (antes pulava de uma vez), e o círculo da etapa nova chega com um movimento quando o rosa chega lá. O círculo da etapa atual pulsa de leve até a entrega. Aberta, a tela mostra o Z já pintado, como antes. Parado para quem desligou as animações. Nada mais muda (`src/components/OrderTrack.tsx`, utilidades `z-anda`, `z-chega` e `z-pulsa`).                                                                                                                                                                                                         |                                                                                                                                                    |
| 7.74   | 25/12/2026 | Polimento 37 (branch `polimento-37`): o acompanhamento do pedido (tela 9) abre sem "Carregando…", aprovado pelo dono em 25/12/2026 ("Pode fazer a etapa 37"). Aberta por um link ou recarregada, enquanto o banco responde, aparece o desenho da tela com brilho, nos mesmos lugares: o verde em cima com o Voltar e o número do pedido, o Z ainda sem rosa e o cartão branco. Parado para quem desligou as animações; o leitor de tela ouve "Carregando…". Nada mais muda (`src/components/OrderSkeleton.tsx`, utilidade `brilho-no-verde` em `src/styles.css`).                                                                                                                                                                                                                                       |                                                                                                                                                    |
| 7.73   | 25/12/2026 | Lista do polimento do acompanhamento do pedido (tela 9), a pedido do dono em 25/12/2026 ("Pode fazer a lista da tela de acompanhamento"): itens 37 a 46 na seção 12, só a aparência, nenhum aprovado ainda. Nada no app muda com esta versão.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           |                                                                                                                                                    |
| 7.72   | 25/12/2026 | Polimento 36 (branch `polimento-36`): sacola vazia (tela 5) mais simpática, a última da lista da sacola, aprovada pelo dono em 25/12/2026 ("Pode fazer a próxima etapa"). O desenho da sacola vazia entra com um balanço leve, uma vez só (parado para quem desligou as animações). Se o cliente acabou de tirar tudo nesta tela, aparecem "Voltar para a loja" (a mesma loja) e, embaixo, "Voltar para o início"; aberta já vazia, só "Voltar para o início", como antes. O "Desfazer" (Polimento 29) continua. Nada mais muda (utilidade `balanca` em `src/styles.css`).                                                                                                                                                                                                                              |                                                                                                                                                    |
| 7.71   | 24/12/2026 | Polimento 35 (branch `polimento-35`): "Para onde vai o seu dinheiro" vivo na sacola (tela 5), aprovado pelo dono em 24/12/2026 ("Pode fazer a etapa 35"). Quando a caixa aparece na tela (e não antes, enquanto está embaixo), a barra enche da esquerda, parte por parte: a loja, depois o entregador, depois a Zupt; depois, cada parte cresce ou diminui suave quando os valores mudam. Para quem desligou as animações no celular, a barra já aparece cheia e parada. Os valores escritos e as contas não mudam (utilidades `parte-espera` e `parte-enche` em `src/styles.css`).                                                                                                                                                                                                                    |                                                                                                                                                    |
| 7.70   | 24/12/2026 | Polimento 34 (branch `polimento-34`): "Fazer pedido" com emoção na sacola (tela 5), aprovado pelo dono em 24/12/2026 ("Pode fazer a etapa 34"). Enquanto o pedido vai para o banco, o botão mostra "Enviando…" com uma rodinha girando (parada para quem desligou as animações) e continua rosa, em vez de ficar cinza como se não desse; continua sem deixar tocar de novo. Quando a loja recebe (o banco deu o número), o celular vibra de leve, duas vezes (onde o celular deixa: o iPhone não), e o resto segue como antes: o aviso "Pedido enviado" e o acompanhamento. O pedido em si não muda (`src/lib/pedido-enviado.ts`).                                                                                                                                                                     |                                                                                                                                                    |
| 7.69   | 24/12/2026 | Polimento 33 (branch `polimento-33`): o topo da sacola (tela 5) fica no alto ao rolar, aprovado pelo dono em 24/12/2026 ("Pode fazer a etapa 33"). O Voltar, "Sua sacola" e o nome da loja ficam presos no alto, num fundo de vidro (como a barra fina da loja e do item), e a lista passa por baixo; a linha fina e a sombra embaixo do topo só aparecem depois de rolar, e somem ao voltar ao alto (sem movimento para quem desligou as animações). No alto da página, tudo fica no mesmo lugar de antes. O Voltar continua levando para a loja; nada mais muda.                                                                                                                                                                                                                                      |                                                                                                                                                    |
| 7.68   | 24/12/2026 | Polimento 32 (branch `polimento-32`): a sacola (tela 5) abre sem tela em branco, aprovado pelo dono em 24/12/2026 ("Pode fazer a etapa 32"). Aberta direto, recarregada ou enquanto o banco responde, aparece o desenho da sacola (`src/components/BagSkeleton.tsx`): "Sua sacola", duas linhas com o lugar da foto e dos botões, a conta rachada, endereço e pagamento, os valores e o botão do pedido, em formas claras com brilho, nos mesmos lugares da sacola, como a loja (Polimento 1), Sobre a loja (17) e o item (24). O servidor já manda o desenho; o leitor de tela ouve "Carregando…"; para quem desligou as animações, o brilho fica parado. Nada mais muda.                                                                                                                              |                                                                                                                                                    |
| 7.67   | 24/12/2026 | Polimento 31 (branch `polimento-31`): o pedido mínimo na sacola (tela 5) com a linha que enche, aprovado pelo dono em 24/12/2026 ("Pode fazer a etapa 31"). Abaixo do mínimo, o texto de antes ("Faltam R$ 13,50 para o pedido mínimo de R$ 20,00.") vem com a mesma linha da página da loja (Polimento 5, `MinimumLine`), que enche aos poucos a cada item e some ao chegar no mínimo; para quem desligou as animações no celular, só troca de tamanho. Na loja e em Sobre a loja, nada muda. O botão do pedido continua desligado abaixo do mínimo; preços, sacola, pedido e regras não mudam.                                                                                                                                                                                                        |                                                                                                                                                    |
| 7.66   | 24/12/2026 | Polimento 30 (branch `polimento-30`): valores da sacola (tela 5) que mudam suave, aprovado pelo dono em 24/12/2026 ("Pode fazer a etapa 30"). O total, o "Você paga na entrega" (conta rachada) e o valor do "Fazer pedido" sobem suave quando mudam, com o movimento do botão Adicionar (Polimento 26); ao abrir, só aparecem, e para quem desligou as animações no celular, só trocam (`src/components/ChangingValue.tsx`). Com 2 ou mais unidades, a linha mostra a conta: "R$ 32,00 · 2 × R$ 16,00" (no item por peso, não). Preços, sacola, pedido e regras não mudam.                                                                                                                                                                                                                             |                                                                                                                                                    |
| 7.65   | 24/12/2026 | Polimento 29 (branch `polimento-29`): tirar um item da sacola (tela 5) com cuidado, aprovado pelo dono em 24/12/2026 ("Pode fazer a etapa 29"). Com 1 unidade, o "−" vira uma lixeira; a linha sai deslizando (na hora, para quem desligou as animações no celular) e aparece "<item> saiu da sacola" com "Desfazer" por 5 segundos, logo acima da barra de baixo, sem cobrir o botão do pedido. "Desfazer" põe o item de volta no mesmo lugar, com a mesma quantidade e a observação; também na sacola vazia, quando era o último. Preços, sacola, pedido e regras não mudam (`putBackLine` em `src/lib/cart.ts`).                                                                                                                                                                                     |                                                                                                                                                    |
| 7.64   | 24/12/2026 | Pedidos diretos do dono em 24/12/2026, fora das etapas: (1) "Este edit with lovable tira ele pra mim": o selo "Edit with Lovable", que a publicação põe por cima do app, fica escondido no site publicado (uma regra em `src/styles.css`); (2) "Você consegue mudar pra mim?": no banco de verdade, o grupo "Adicionais" dos 9 lanches da Curto Burguer passou de "Escolhe 1" (obrigatório) para "Escolhe vários", até 4 (o máximo do app); os adicionais, nomes e preços ficaram iguais. Assim o "+" da loja põe o lanche direto na sacola e o adicional é opcional, como o app já fazia com "Escolhe vários".                                                                                                                                                                                         |                                                                                                                                                    |
| 7.63   | 24/12/2026 | Polimento 28 (branch `polimento-28`): as fotos da sacola (tela 5) como as da loja, aprovado pelo dono em 24/12/2026 ("Sim faz", depois de "Posso fazer a etapa 28, das fotos da sacola?"). Cada foto fica num quadro de 62 × 62 com os cantos redondos de antes: enquanto chega, um brilho; quando chega, entra suave; se não abrir, o Z (antes, a foto quebrada mostrava o texto dela). Item sem foto também mostra o Z. Os botões, os valores e o resto da sacola não mudam.                                                                                                                                                                                                                                                                                                                          |                                                                                                                                                    |
| 7.62   | 24/12/2026 | Lista de melhorias da sacola (tela 5), pedida pelo dono em 24/12/2026 ("Pode fazer a lista da tela da sacola"): as etapas 28 a 36 entram na seção 12, só a aparência, cada uma só com a aprovação do dono. Nada mudou no app.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           |                                                                                                                                                    |
| 7.61   | 24/12/2026 | Polimento 27 (branch `polimento-27`): o exemplo certo na observação da tela do item (tela 4), aprovado pelo dono em 24/12/2026 ("Pode fazer a etapa 27"). Antes, toda loja mostrava o exemplo de hamburgueria ("Ex.: carne bem passada, sem cebola"). Agora o exemplo segue o tipo de loja: comida "Ex.: sem cebola, molho à parte"; mercado "Ex.: bananas mais verdes; se faltar, pode trocar a marca"; farmácia "Ex.: a caixa maior, se tiver"; pet "Ex.: se faltar, pode trocar o sabor". Um tipo que o app não conhece fica com o de comida. É a última etapa da tela do item (19 a 27).                                                                                                                                                                                                            |                                                                                                                                                    |
| 7.60   | 24/12/2026 | Polimento 26 (branch `polimento-26`): o botão Adicionar da tela do item com emoção (tela 4), aprovado pelo dono em 24/12/2026 ("Pode fazer a etapa 26"). Quando a quantidade, o peso ou uma opção muda o valor do botão, o valor novo sobe suave (ao abrir a tela, fica parado). Ao adicionar, o celular vibra de leve (no Android: o iPhone não deixa um site vibrar) e, de volta na loja, depois da foto voltar ao lugar (Polimento 22), o número da sacola dá o mesmo pulinho do "+" da loja (Polimento 5); se era o primeiro item, a barra da sacola sobe. Faltando uma escolha obrigatória, nada vibra e o aviso fica como antes. Com menos movimento no celular, sem animação (a vibração fica).                                                                                                  |                                                                                                                                                    |
| 7.59   | 24/12/2026 | Polimento 25 (branch `polimento-25`): opções mais claras na tela do item (tela 4), aprovado pelo dono em 24/12/2026 ("Pode fazer a etapa 25"). Quando o cliente escolhe a opção de um grupo obrigatório, "Obrigatório" vira um ✓ verde, que aparece com um pequeno zoom (o leitor de tela ouve "Escolhido"); nos sabores, o ✓ vem com quanto já foi escolhido ("1 de 2"). Nos adicionais, depois da primeira escolha, aparece "1 de 3", "2 de 3"…, que some quando tudo é tirado. A opção escolhida ganha um fundo verde claro com cantos redondos, que entra suave, e o nome em negrito. Com menos movimento no celular, sem animação. As regras de escolha, os preços e o aviso "Escolha uma opção para continuar." ficam como antes.                                                                 |                                                                                                                                                    |
| 7.58   | 24/12/2026 | Polimento 24 (branch `polimento-24`): abrir a tela do item sem "Carregando…" (tela 4), aprovado pelo dono em 24/12/2026 ("Pode fazer a etapa 24"). Aberta por um link, enquanto o banco responde pela primeira vez, a tela do item mostra o desenho dela em formas claras com brilho (a foto, o nome, o preço, a descrição, as opções, a observação e o botão Adicionar), como a página da loja (Polimento 1) e Sobre a loja (Polimento 17); o leitor de tela ouve "Carregando…". A foto e o nome do item já vêm prontos: o servidor, que já lia o nome e a descrição do item do link, lê também a foto. Quando o banco responde, a tela aparece no lugar, com a foto e o nome no mesmo ponto. Vindo da loja, a tela abre direto, como antes.                                                           |                                                                                                                                                    |
| 7.57   | 24/12/2026 | Polimento 23 (branch `polimento-23`): ver a foto em tela cheia na tela do item (tela 4), aprovado pelo dono em 24/12/2026 ("Pode fazer a etapa 23"). Tocando na foto do topo, ela abre inteira, em tela cheia, no fundo escuro (a grande do Polimento 21, quando a loja enviou). Dois dedos aproximam até 4 vezes; dois toques rápidos aproximam naquele ponto, ou voltam; de perto, um dedo mexe a foto; no computador, a roda do mouse aproxima. Arrastando para baixo, a foto desce e o fundo clareia; soltando longe (ou num gesto rápido), fecha. O X e o Esc também fecham, e o foco volta para a foto. Com menos movimento no celular, fecha sem deslizar. Foto que não abre (o Z) e item sem foto não abrem a tela cheia.                                                                       |                                                                                                                                                    |
| 7.56   | 24/12/2026 | Polimento 22 (branch `polimento-22`): voltar com a foto encolhendo na tela do item (tela 4), aprovado pelo dono em 24/12/2026 ("Pode fazer a etapa 22"). Tocando no Voltar (o redondo ou o da barra fina) ou em "Adicionar", a foto grande faz o caminho de volta e encolhe até a foto do item na lista da loja, como a ida do Polimento 4 ao contrário. A loja volta mostrando o item de onde a pessoa saiu (no meio da tela, quando dá), em vez de voltar para o alto. Com a foto grande do Polimento 21 já à vista, é ela que encolhe. Com menos movimento no celular, volta sem animação, também mostrando o item. O voltar do próprio celular continua como antes. Preços, sacola e o resto da tela não mudam.                                                                                     |                                                                                                                                                    |
| 7.55   | 24/12/2026 | Polimento 21 (branch `polimento-21`): foto mais nítida na tela do item (tela 4), aprovado pelo dono em 24/12/2026 ("Pode fazer a etapa 21"). A foto de item enviada do celular daqui em diante é guardada duas vezes no Supabase: a pequena, como sempre (até 600 no lado maior), que a lista da loja usa, e a grande, até 1440 no lado maior, com o mesmo nome terminado em "-grande" (a pequena termina em "-pequena"). Na tela do item, a pequena aparece primeiro e a grande entra suave por cima quando chega; se não abrir, fica a pequena. Foto que não é maior que 600 vai sozinha, como antes. As fotos já guardadas não mudam; a loja que quiser a nítida envia de novo. Sem mudança nas tabelas do banco.                                                                                    |                                                                                                                                                    |
| 7.54   | 24/12/2026 | Polimento 20 (branch `polimento-20`): foto que acompanha a rolagem na tela do item (tela 4), aprovado pelo dono em 24/12/2026 ("Pode fazer a etapa 20"). Como na página da loja e em Sobre a loja: ao rolar, a foto do topo sobe mais devagar que a página (anda 40% da rolagem, dentro do mesmo lugar), e, quando o Voltar redondo sai da tela, aparece em cima a barra fina de vidro com Voltar e o nome do item (uma linha, com reticências). Enquanto a barra aparece, só o Voltar dela funciona. Com menos movimento no celular, a foto não anda e a barra aparece igual. O item sem foto faz o mesmo com a faixa do Z. A foto do item tocado na loja continua crescendo até o topo (Polimento 4); preços, opções, sacola e o resto da tela não mudam.                                             |                                                                                                                                                    |
| 7.53   | 24/12/2026 | Polimento 19 (branch `polimento-19`): foto moderna no topo da tela do item (tela 4), o primeiro do plano da tela do item (seção 12). A foto fica inteira, num quadrado da largura da página (no máximo 70% da altura da tela): a quadrada ocupa tudo; a deitada ou em pé fica inteira, e o resto do quadrado é a mesma foto desfocada. O texto começa embaixo da foto inteira, com os cantos redondos de antes. Voltar redondo e de vidro, como na página da loja, com uma sombra leve no alto da foto. Brilho enquanto a foto chega, entrada suave e o Z se ela não abrir; item sem foto: o Z numa faixa mais baixa, como a loja sem capa. A foto do item tocado na loja continua crescendo até esta (Polimento 4). Nada mais da tela muda. Tela 4.                                                    |                                                                                                                                                    |
| 7.52   | 24/12/2026 | Polimento 18 (branch `polimento-18`): galeria da loja, o último dos 10 polimentos de Sobre a loja. No Perfil da loja, depois da capa, "Fotos da loja": até 6 fotos (fachada, cozinha, equipe, ambiente), enviadas do celular e enquadradas no formato 4 por 3 (guardadas em 1200 × 900); o X tira uma foto; com 6, o botão de enviar sai e a tela explica. Em Sobre a loja, entre "Sobre" e "Fotos do cardápio", as fotos duas por linha (com número ímpar, a primeira ocupa a largura toda), com brilho enquanto chegam e o Z se uma não abrir; sem fotos, nada aparece. Banco: `20261224073000_galeria_da_loja.sql`, só ganha a coluna `gallery` das lojas (até 6 fotos), no de teste e no de verdade. Regras em `src/lib/gallery.ts` e `src/lib/upload.ts`, com testes                               |                                                                                                                                                    |
| 7.51   | 23/12/2026 | Polimento 17 (branch `polimento-17`): Sobre a loja abre sem espera feia, como a página da loja (Polimento 1). Enquanto o banco responde pela primeira vez, no lugar de "Carregando…" aparece o desenho da tela (formas claras com brilho, nos mesmos lugares da página, até o lugar do "Ver cardápio" embaixo); aberta por um link, já vem com a capa, a logo e o nome da loja, lidos no servidor, e a página aparece no mesmo lugar do desenho, sem pulo. A capa e a logo agora esperam num fundo claro com brilho e entram suaves; a que já chegou no desenho aparece na hora, sem piscar, e foto que não abre mostra o Z do Zupt. Na prévia, o desenho não tem coração, como a página. As outras telas continuam com "Carregando…". Tela 33, linha "Enquanto carrega"                                |                                                                                                                                                    |
| 7.50   | 23/12/2026 | Polimento 16 (branch `polimento-16`): Sobre a loja ganhou um botão fixo embaixo da tela, que fica no lugar mesmo rolando. Com a sacola vazia (ou com itens de outra loja), ele é "Ver cardápio", com o desenho de garfo e faca, e leva para a página da loja; na prévia, volta para a prévia. Com itens desta loja na sacola, ele vira a mesma barra rosa da página da loja: a bolinha com a quantidade, "Ver sacola" e o valor, que abre a sacola; abaixo do pedido mínimo, diz quanto falta, com a mesma linha enchendo (a linha do mínimo agora é uma peça só, usada nas duas telas). Ele só aparece depois de ler a sacola guardada no aparelho, para não trocar na frente do cliente. O fim da página não fica escondido atrás dele e o convite "Baixe o app" fica em cima dele                    |                                                                                                                                                    |
| 7.49   | 23/12/2026 | Polimento 15 (branch `polimento-15`): o topo de Sobre a loja acompanha a rolagem, como o da página da loja (Polimento 2). A foto da capa sobe mais devagar que a página (a 60% da velocidade; com "menos movimento" no celular, a capa não anda). Quando os botões redondos da capa saem da tela, aparece em cima a barra fina, igual à da página da loja (a mesma altura, o mesmo vidro e a mesma letra), com Voltar, o nome da loja (cortado com "…" se não couber), Compartilhar e o coração. O coração também passou a ficar na capa, ao lado do Compartilhar, como na página da loja, e é o mesmo coração: favoritar em Sobre a loja marca a loja também na página da loja. Na prévia da loja não tem coração, e o Voltar volta para a prévia                                                      |                                                                                                                                                    |
| 7.48   | 23/12/2026 | Polimento 14 (branch `polimento-14`): fotos do cardápio em Sobre a loja. Entre "Sobre" e "Endereço", a parte "Fotos do cardápio": uma faixa que anda para o lado com até 12 fotos dos itens com foto que não estão pausados, na ordem do cardápio (a mesma da página da loja), cada uma com o nome e o preço. A foto seguinte aparece um pedaço na borda, para mostrar que a faixa anda, e a faixa para certinho em cada foto. Tocando, abre o item, e a foto tocada cresce para a foto grande da página do item, como na loja (Polimento 4); com menos movimento no celular, sem animação. Na prévia da loja as fotos aparecem, mas não abrem, como na loja; loja sem fotos no cardápio não mostra a parte. Regras em `src/lib/menu-photos.ts`, com testes                                             |                                                                                                                                                    |
| 7.47   | 23/12/2026 | Polimento 13 (branch `polimento-13`): contato completo em Sobre a loja. Embaixo do endereço, o botão "Abrir no mapa" abre o Google Maps com o endereço da loja (rua, número, bairro e cidade), num link comum, sem chave e sem mapa dentro do app, como o "Abrir no mapa" do entregador (Etapa 28). "Ligar para a loja" virou "Ligar" e, ao lado, "WhatsApp" abre a conversa com o celular da loja e a mensagem pronta "Olá! Vi a Brasa do Bairro no Zupt."; o "Ligar" abre a mesma janela de antes. Sem endereço, sem o mapa; sem celular, sem os dois botões; um celular salvo sem os 11 números fica só com "Ligar para a loja". Regras em `src/lib/maps.ts`, com testes                                                                                                                             |                                                                                                                                                    |
| 7.46   | 23/12/2026 | Polimento 12 (branch `polimento-12`): resumo da loja em Sobre a loja. Embaixo do topo, quatro quadrinhos, dois por linha: "Tempo de entrega", "Taxa de entrega" (a do bairro do endereço do cliente, a mesma da página da loja), "Pedido mínimo" ("Livre" sem mínimo) e "Pagamento" ("Pix, cartão e dinheiro na entrega", só as formas que a loja aceita). Com bairros de taxa própria (Etapa 41), o botão "Taxa por bairro" abre e fecha a lista: cada bairro com a sua taxa, "Outros bairros" com a taxa da loja e o bairro do cliente marcado ("seu bairro"). Os nomes dos quadrinhos cabem numa linha, e os valores de cada linha ficam alinhados até no celular estreito. Regras em `src/lib/store-summary.ts`, com testes                                                                         |                                                                                                                                                    |
| 7.45   | 23/12/2026 | Polimento 11 (branch `polimento-11`): aberta ou fechada na hora em Sobre a loja. Embaixo do nome e da nota, o selo "Aberta" com a bolinha verde (a mesma da página da loja, 7.40) e quando fecha ("Fecha às 18:00"; fechando depois da meia-noite, "Fecha às 02:00"), ou o selo "Fechada" e quando abre ("Abre hoje às 18:00", "Abre amanhã às 08:00", "Abre segunda às 08:00"). Muda sozinho na hora, sem recarregar (o relógio do app confere a cada 30 segundos). Sem horário salvo, só o selo. A hora só é desenhada no celular, porque o servidor está em outro fuso. Regras em `src/lib/hours.ts` (`closesText`) e `src/lib/catalog.ts` (`storeNow`), com testes                                                                                                                                  |                                                                                                                                                    |
| 7.44   | 23/12/2026 | Polimento 10 (branch `polimento-10`): avaliações mais bonitas em Sobre a loja. No alto de Avaliações, um quadro creme com a nota grande, as estrelas cheias até a nota (4,5 enche quatro e meia) e a contagem; com menos de 5 avaliações: "Nova no Zupt", a contagem e "A nota aparece depois de 5 avaliações.". Cada comentário vira um cartão com a primeira letra do nome num círculo, o primeiro nome, as estrelas, a data e o comentário (com as quebras de linha). Aparecem os 3 primeiros; "Ver mais avaliações (12)" mostra mais 10 por vez, entrando suaves (parados para quem desligou as animações). Enquanto o banco responde, o desenho de um cartão com brilho. Regras em `src/lib/reviews.ts`, com testes                                                                                |                                                                                                                                                    |
| 7.43   | 23/12/2026 | Pedido do dono: o polimento da tela Sobre a loja (seção 12) aprovado em 10 etapas, Polimentos 9 a 18, um por vez. Polimento 9 (branch `polimento-9`): avaliações para todos os clientes. A nota, a contagem e os comentários vêm do banco, iguais para qualquer cliente, com ou sem conta (só primeiro nome, estrelas, data e comentário; nunca telefone, endereço ou número do pedido). Com 1 a 4 avaliações: "Nova no Zupt · 1 avaliação". A Política de privacidade conta isso em Quem vê (versão dos textos `2026-12-23`). Banco: `20261223190000_avaliacoes_para_todos.sql`, só ganha funções, no de teste e no de verdade. Regras em `src/lib/sales.ts` e `src/lib/ratings-db.ts`, com testes                                                                                                     |                                                                                                                                                    |
| 7.42   | 23/12/2026 | Polimento 8 (branch `polimento-8`): a capa enviada é guardada maior, em 1440 × 810 (era 960 × 540), com a redução mais caprichada do celular, e fica nítida nos celulares de tela boa. Só vale para as capas enviadas depois; a loja que quiser a capa nítida envia de novo pelo Perfil da loja. Se a foto passaria de 2 MB (o máximo do banco), vai de novo um pouco mais leve. Regras em `src/lib/upload.ts`, com testes                                                                                                                                                                                                                                                                                                                                                                              |                                                                                                                                                    |
| 7.41   | 23/12/2026 | Polimento 7 (branch `polimento-7`): o convite "Baixe o app do Zupt" (7.25) sai de cima e aparece embaixo, logo acima das barras fixas no pé da tela (o menu, "Ver sacola", o botão de pôr na sacola do item), e sobe junto quando a barra da sacola sobe. Assim não cobre os botões da capa, a barra de cima nem as abas. O resto do convite não muda (5 segundos, uma vez por visita, nunca no app instalado). Regra em `src/lib/install-banner.ts` (`bannerLift`), com testes                                                                                                                                                                                                                                                                                                                         |                                                                                                                                                    |
| 7.40   | 23/12/2026 | Polimento 6 (branch `polimento-6`): aberta e fechada mais claras, na página da loja. A etiqueta "Aberta" ganha uma bolinha verde pulsando devagar (parada com "menos movimento" ligado no celular). A loja fechada que tem horário diz quando abre, em negrito, acima do aviso de fechada: "Abre hoje às 18:00", "Abre amanhã às 08:00" ou "Abre terça às 18:00". Sem horário salvo, só o aviso de sempre. Regra em `src/lib/hours.ts` (`opensText`), com testes                                                                                                                                                                                                                                                                                                                                        |                                                                                                                                                    |
| 7.39   | 23/12/2026 | Polimento 5 (branch `polimento-5`): pôr na sacola com emoção, na página da loja. Ao tocar no "+" de um item que vai direto para a sacola (na lista ou na busca), o "+" dá um pulinho, o celular vibra de leve (só no Android) e a foto do item voa até a bolinha da barra "Ver sacola". No primeiro item, a barra sobe deslizando. Abaixo do pedido mínimo da loja, a barra mostra "Faltam R$ X para o pedido mínimo" e uma linha que enche; no mínimo, o aviso some. Com a sacola de outra loja, nada disso acontece antes de "Trocar de loja". O "+" de item com escolhas ou por peso continua abrindo o item. Com "menos movimento", só vibra; o aviso e a linha aparecem já no lugar. Tela 3 ("Pôr na sacola").                                                                                     |                                                                                                                                                    |
| 7.38   | 23/12/2026 | Polimento 4 (branch `polimento-4`): itens com cara de vitrine na página da loja. O nome do item fica em até duas linhas, mais juntas (o nome comprido termina em reticências; inteiro na página do item). Ao toque, o item escurece de leve e afunda um pouco. Ao abrir um item (tocando nele, no "+" de um item com escolhas ou na busca da loja), a foto dele cresce e vira a foto grande da página do item, com a página trocando suave por baixo; o celular com "menos movimento" ligado, e o navegador que não sabe fazer isso, abrem o item direto, como antes. Voltar para a loja continua igual. Telas 3 ("Vitrine dos itens") e 4 ("Foto grande").                                                                                                                                             |                                                                                                                                                    |
| 7.37   | 23/12/2026 | Polimento 3 (branch `polimento-3`): abas vivas na página da loja. A linha rosa embaixo da aba marcada desliza até a aba nova (no celular com "menos movimento" ligado, ela pula direto). Quando as abas não cabem na tela, a barra de abas anda sozinha para a aba marcada ficar no meio, à vista, tanto ao tocar numa aba quanto ao rolar a página. Quando as abas grudam no topo, embaixo da barra fina, ganham uma sombra leve, que some quando elas voltam para o lugar. Tocar numa aba leva a linha direto para ela, sem passar pelas abas do caminho, para cima ou para baixo; depois, rolar com o dedo volta a marcar a seção que está na tela. Tela 3, linha "Abas vivas".                                                                                                                      |                                                                                                                                                    |
| 7.36   | 23/12/2026 | Polimento 2 (branch `polimento-2`): o topo da página da loja acompanha a rolagem. A foto da capa sobe mais devagar que a lista (a 60% da velocidade; no celular com "menos movimento" ligado, a capa não anda). Os botões redondos da capa ficam de vidro (translúcidos, com desfoque), também no desenho da loja (Polimento 1) e em Sobre a loja. Ao rolar, quando eles saem da tela, aparece em cima uma barra fina com Voltar, o nome da loja e a lupa, que fazem o mesmo que os de cima (na prévia, o Voltar volta para o painel); enquanto a barra aparece, só os botões dela funcionam, para não ter botões repetidos. As abas grudam logo embaixo da barra, e tocar numa aba leva a seção para logo embaixo das abas. Tela 3, linha "Topo ao rolar".                                             |                                                                                                                                                    |
| 7.35   | 23/12/2026 | Polimento 1 (branch `polimento-1`): a página da loja abre sem tela feia. Enquanto o banco responde pela primeira vez, no lugar de "Carregando…" aparece o desenho da loja (formas claras com brilho, nos mesmos lugares da página); aberta por um link, já vem com a capa, a logo e o nome da loja, que o servidor agora lê junto com o nome (só com a chave pública, só das lojas que o cliente vê). As fotos da capa, da logo e dos itens esperam num fundo claro com brilho e entram suaves; foto que não abre mostra o Z do Zupt; foto que chega logo (em até um quarto de segundo, como a capa e a logo que o desenho já trouxe) aparece na hora, sem brilho, e por isso nada pisca quando o desenho vira a página. As outras telas continuam com "Carregando…". Tela 3, linha "Enquanto carrega". |
| 7.34   | 23/12/2026 | Pedido do dono ("Faz uma por etapa. Vamos fazer por etapa isso aí, então. Vamos fazer todas, mas por etapa, para não ter erro."): o polimento da página da loja (seção 12) foi aprovado inteiro, em 8 etapas, **Polimento 1 a 8**, uma por vez, cada uma numa branch `polimento-N`, com testes, build e as conferências no navegador (inclusive os roteiros de pedido) antes de ir para a `main`. Depois de cada uma, o dono publica e confere; a próxima começa com o "pode seguir" dele. Só a aparência muda: preços, sacola, pedido e regras não; cores, fonte e logo também não.                                                                                                                                                                                                                    |
| 7.33   | 23/12/2026 | Pedido do dono ("coloca mais caracteres lá pra ser uma descrição mais completinha"): a descrição do item passa de 120 para **300 letras**, com o campo maior no painel. Na lista da página da loja, a descrição mostra até 3 linhas (com "…"); a descrição inteira aparece na página do item.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           |
| 7.32   | 23/12/2026 | Pedido do dono ("Porque que o cliente vê 2 lanches iguais na tela dele"): a página da loja tinha uma lista "Mais pedidos" no começo que repetia todos os itens, e o cliente via cada item duas vezes. A lista saiu: cada item aparece uma vez só, na seção dele, e as abas são as seções da loja. Item salvo sem uma seção da loja vai para "Outros itens", no fim, para nenhum sumir. Regra em `menuGroups` (`src/lib/catalog.ts`).                                                                                                                                                                                                                                                                                                                                                                    |
| 7.31   | 23/12/2026 | Pedido do dono: a versão 7.30 foi desfeita. Com a tela inteira pedida no toque, o gesto de subir o dedo para minimizar o app não funcionava (a barra do celular subia e descia rápido). O app voltou a ser como na versão 7.29.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                         |
| 7.30   | 23/12/2026 | Pedido do dono ("Eu quero que a tela seja fullscreen"): no Android, com o app aberto pelo ícone, alguns celulares deixavam uma faixa preta no lugar da câmera. Agora o primeiro toque na tela pede a tela inteira ao Chrome, e a faixa da câmera passa a ser do app (verde; na página da loja, a capa sobe até o topo, por trás da câmera, e a faixa volta a ser verde quando a capa sai da tela). No iPhone e no navegador, nada muda. Regras em `src/lib/tela-inteira.ts`.                                                                                                                                                                                                                                                                                                                            |
| 7.29   | 23/12/2026 | Pedido do dono ("a logo o sistema tem que especificar os formatos aceitos e também ele tem que enquadrar corretamente a logo e capa, especificar também o formato da capa"): no Perfil da loja, embaixo de "Logo" e de "Capa", o formato e os tipos de foto aceitos (JPG, PNG ou WEBP); depois de escolher a foto, a janela "Enquadre a logo" ou "Enquadre a capa" deixa arrastar e aproximar, e o que fica no quadro é o que aparece no app. A capa passa a ter sempre o formato 16 por 9 (960 × 540) e aparece nesse formato na página da loja, no "Sobre" e no Perfil da loja. Regras em `src/lib/upload.ts`.                                                                                                                                                                                        |
| 7.28   | 23/12/2026 | Fechamento: o plano passa a ser [`fechamento.md`](fechamento.md), escrito depois de uma análise completa (código, os dois bancos, todas as telas, os caminhos completos e os testes do banco). Este arquivo fica como o manual do app. As etapas do fechamento seguem no modo automático, sem esperar o "pode seguir", com teste e correção em cada uma e 1 minuto entre elas. Nenhuma ideia nova                                                                                                                                                                                                                                                                                                                                                                                                       | Dono ("eu não quero ideia nova (…) Eu quero só deixar esse sistema 100% redondo para já começar a usar", 23/12/2026)                               |
| 7.27   | 22/12/2026 | Pedido do dono: quando o dono aprova a loja, o Painel da loja mostra a janela "Parabéns! 🎉 A (loja) foi aprovada e agora faz parte do Zupt", uma vez por loja em cada aparelho. Sem itens, o botão "Cadastrar os itens" leva aos Itens; com itens, "Vamos lá" e "Boas vendas!". Tocar no botão fecha e ela não volta                                                                                                                                                                                                                                                                                                                                                                                                                                                                                   | Dono ("Quando a loja for aprovada… Parabéns, sua loja foi aprovada… alguma coisa bem bacana", 22/12/2026)                                          |
| 7.26   | 22/12/2026 | Pedido do dono: "Entrar com Google" de verdade na tela Entrar do cliente (decisão H). O botão aparece sozinho quando o Google está ligado no banco (o dono põe a chave do Google no Supabase). A conta do Google vira conta de cliente, com o aceite dos Termos pela frase embaixo do botão; o e-mail do dono continua só no Painel da Zupt. Sem celular na conta, a sacola leva ao Editar perfil antes do primeiro pedido. Painel da loja, entregador e Painel da Zupt continuam só com e-mail e senha                                                                                                                                                                                                                                                                                                 | Dono ("E o login com conta Google lá que sumiu? Tinha que ter o login com conta Google também", 22/12/2026)                                        |
| 7.25   | 22/12/2026 | Pedido do dono: quem abre o Zupt no navegador vê em cima, por 5 segundos, o ícone do app com "Baixe o app do Zupt" (ou "do entregador", na área do entregador), "Baixar" e o X. Uma vez por visita e nunca no app já instalado. "Baixar" abre a janela de instalar do celular; sem ela (iPhone), mostra o caminho e fica até a pessoa fechar                                                                                                                                                                                                                                                                                                                                                                                                                                                            | Dono ("Quando abrir no navegador, dê a opção dentro do próprio app… aparece para baixar por 5 segundos o ícone", 22/12/2026)                       |
| 7.24   | 22/12/2026 | Pedido do dono: nas Configurações do Painel da Zupt, embaixo de "Salvar" e de "Salvar cobrança", fica a linha verde "Configurações salvas." (ou "Cobrança salva.") enquanto nada mudou depois de salvar, além da janela que já aparecia; com um campo errado, a linha diz "Confira os campos marcados acima."                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           | Dono ("Quando eu salvo os dados não aparece uma mensagem dizendo que os dados foram salvos", 22/12/2026)                                           |
| 7.23   | 22/12/2026 | Pedido do dono: nas Configurações do Painel da Zupt, o "Tipo da chave Pix" (CPF, CNPJ, celular, e-mail ou chave aleatória) vem antes da chave. A chave toma a forma do tipo enquanto é digitada e é conferida (CPF e CNPJ pelos dígitos). O "Nome de quem recebe" continua, para a loja conferir antes de pagar. Na loja, o Pix mostra o tipo junto da chave, e "Copiar" copia no formato que o banco lê (CPF e CNPJ só os números, celular com +55). O banco ganha a coluna `pix_type` (mudança `tipo_da_chave_pix`, nos dois bancos); uma chave salva antes tem o tipo descoberto pelo jeito dela                                                                                                                                                                                                     | Dono ("Tinha que ter um seletor lá… se é telefone, se é CPF, se é CNPJ", 22/12/2026)                                                               |
| 7.22   | 22/12/2026 | Pedido do dono: as três telas de criar conta cabem no celular sem rolar (topo mais baixo, sem a frase de baixo do título, os nomes dos campos lidos em voz alta mas não mostrados, campos e espaços menores; no celular de 412 x 780 cabe com a caixinha "Não sou um robô"). E o app ocupa a tela inteira do celular: a faixa preta em cima, atrás da câmera e do relógio, passa a ser verde do Zupt, e as telas começam abaixo dela                                                                                                                                                                                                                                                                                                                                                                    | Dono ("A tela de cadastro eu quero sem rolagem… que ocupe 100% da tela do celular", 22/12/2026)                                                    |
| 7.21   | 22/12/2026 | Pedido do dono: criar conta (nas três áreas) e "Esqueci a senha" pedem "Confirme a senha" e mostram o termômetro da senha (fraca, razoável, forte). A senha nova precisa ser razoável: 8 ou mais, com letras e números; forte é 10 ou mais com maiúscula e minúscula ou um sinal. O olho mostra as duas. Entrar continua aceitando as senhas de antes. O banco de verdade também recusa senha nova fora dessa regra                                                                                                                                                                                                                                                                                                                                                                                     | Dono ("Não precisa ser muito forte também não, tem que ser razoável", 22/12/2026)                                                                  |
| 7.20   | 22/12/2026 | Pedido do dono depois de publicar: o campo do celular se formata sozinho enquanto é digitado, "(35) 99999-0000", em todas as telas com celular (criar conta nas três áreas, minha conta, perfil, endereço da loja, entregador e WhatsApp da loja). Para em 11 números e tira o +55 de um número colado                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                  | Dono ("Não tem como já arrumar isso daí para formatar automático lá o número?", 22/12/2026)                                                        |
| 7.19   | 22/12/2026 | Etapa F4 da finalização (pronta, textos aprovados pelo dono), na seção 17.19: o código do celular pelo WhatsApp, mandado pelo dono no Painel da Zupt; só o dono vê os códigos; tela do código e Política falam em WhatsApp; versão dos textos 2026-12-22.2                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              | Dono ("pode seguir" e "ok para os textos", 22/12/2026)                                                                                             |
| 7.18   | 22/12/2026 | Etapa F2 da finalização (em parte), na seção 17.19: no banco de verdade, o app começa sem nenhum exemplo (endereços, buscas, lojas, pedidos, avisos, entregadores, contas e Pix); no banco de teste, tudo igual; a frase de "Avisos" vazio espera o dono                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                | Dono ("pode seguir com as recomendações", 22/12/2026)                                                                                              |
| 7.17   | 22/12/2026 | Etapa F1 da finalização, na seção 17.19: os dois bancos pelo endereço (o publicado no de verdade; a prévia e os testes no de teste), com os dados de cada banco num lugar só; até a Etapa F3, tudo continua no de teste; nada muda nas telas                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            | Dono ("pode seguir com as recomendações", 22/12/2026)                                                                                              |
| 7.16   | 22/12/2026 | Plano de finalização (piloto numa hamburgueria, sem gastar nada no começo), na seção 17.19 e na [contraprova da finalização](contraprova-finalizacao.md): a auditoria, com o que impede o piloto e a saída grátis de cada ferramenta; as decisões D1 a D8; as etapas F0 a F7; correção: a chave secreta do robô vai só no banco de verdade. Só documentos                                                                                                                                                                                                                                                                                                                                                                                                                                               | Proposta, a pedido do dono ("faz um plano para a gente fazer por etapa", 22/12/2026); espera o "pode seguir"                                       |
| 7.15   | 22/12/2026 | Adiantar só a parte das Etapas 57, 58 e 59 que não depende do dono, cada item na sua branch: a caixinha "Não sou um robô" pronta e desligada até a chave (17.16); o contato do responsável pelos dados num lugar só, ainda "(a definir)", e a folha para o advogado (17.17); o roteiro do banco de verdade do zero, conferido num banco vazio e separado, e o passo a passo do dono (17.18). Sem mudar o que já funciona, sem mexer no "zupt-teste" nem no Vanzeiro, sem criar conta nem contratar nada                                                                                                                                                                                                                                                                                                 | Dono ("Autorizo adiantar, em sequência, só a parte das Etapas 57, 58 e 59 que não depende de mim.", 22/12/2026)                                    |
| 7.14   | 22/12/2026 | Etapa 59, na seção 17.18 (em parte): os avisos de segurança do Supabase de 13 para 1 (o que sobra só some no plano pago); "Para testar" e "Recarregar dados de teste" só no banco de teste; o teste final completo. Esperam o dono: a decisão do banco de verdade, o plano pago e o projeto novo                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                        | Dono ("Pode fazer a próxima", 22/12/2026)                                                                                                          |
| 7.13   | 22/12/2026 | Etapa 58, na seção 17.17 (em parte): o entregador vê o cliente só durante a entrega, também no banco; a conversa só entre a loja e o cliente; o aceite dos Termos e da Política com a data; excluir a conta guardando só o que a lei manda; a Política conta onde os dados ficam. Esperam o dono: o contato do responsável pelos dados e a revisão do advogado                                                                                                                                                                                                                                                                                                                                                                                                                                          | Dono ("Pode fazer a próxima", 22/12/2026)                                                                                                          |
| 7.12   | 22/12/2026 | Etapa 57, na seção 17.16 (em parte): o celular confirmado por código (o entregador sempre, o cliente no primeiro pedido), conferido pelo servidor e pelo banco; o quadro "Para testar" com o código; o limite de tentativas do código de entrega e do código do celular. Esperam o dono: o envio de SMS, o domínio e o envio de e-mail, e a proteção contra robôs                                                                                                                                                                                                                                                                                                                                                                                                                                       | Dono ("Pode fazer a próxima", 22/12/2026)                                                                                                          |
| 7.11   | 22/12/2026 | Etapa 56, na seção 17.15: o preço do pedido refeito no servidor com as mesmas regras do app, quem muda cada etapa, o código de entrega escondido da loja e do entregador, as avaliações, os pagamentos aos entregadores e os prazos pela hora do servidor                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                               | Dono ("Pode fazer a próxima", 22/12/2026)                                                                                                          |
| 7.10   | 22/12/2026 | Etapa 55, na seção 17.14: as travas do banco por conta (cliente, loja, entregador, dono e sem conta), a loja esperando aprovação só para ela e o dono, a cobrança de cada loja à parte, a avaliação do entregador para a loja só para a Zupt, a conversa do lado certo, as fotos dos problemas fechadas e o teste das travas                                                                                                                                                                                                                                                                                                                                                                                                                                                                            | Dono ("Pode fazer a próxima", 22/12/2026)                                                                                                          |
| 7.9    | 22/12/2026 | Etapa 54, na seção 17.13: aviso com o app fechado para a loja (pedido novo) e o entregador (chamado), no iPhone só com o app instalado; "Carregando…" e "Sem internet" em todas as telas; Pedidos do Painel da Zupt começa em Hoje e as listas longas mostram 50 de cada vez; o que cada lado já leu da conversa vai para o banco. O Zupt funciona no banco                                                                                                                                                                                                                                                                                                                                                                                                                                             | Dono ("Pode fazer a próxima", 22/12/2026)                                                                                                          |
| 7.8    | 21/12/2026 | Etapa 53, na seção 17.12: o dinheiro da Zupt no banco de teste; a regra geral de cobrança com o histórico e o teste grátis, as configurações do dono, "Avisar que paguei" e "Recebida", os lançamentos; os totais batem entre o Painel da Zupt e o de cada loja; as avaliações e as notas tiradas, com o motivo, conferidas no banco                                                                                                                                                                                                                                                                                                                                                                                                                                                                    | Dono ("Pode fazer a próxima", 21/12/2026)                                                                                                          |

---

## 14. Versão 4 — três áreas separadas, financeiro e impressora (Etapas 16 a 25)

Pedido do dono em 19/12/2026: "Tem que ser tudo separado, painel do dono, aplicativo do cliente, que é o cliente final, o painel também que é do […] dono da loja"; o painel do dono "tem que abrir no computador normal, como se fosse um painel administrativo mesmo, com as opções"; um "controle financeiro bem elaborado"; a loja conectar "aquelas impressoras térmicas lá para tirar pedido"; e o painel do lojista "das configurações, tudo certinho, mais bem elaborada". O dono pediu o plano feito "como dono".

**A partir da Etapa 16, esta seção manda.** Onde ela muda alguma coisa das seções 1 a 12, vale o que está aqui (a lista do que muda está em 14.11). O que não está aqui nem nas seções anteriores **não é feito**.

### 14.1 O que a análise achou (versão 3, em 19/12/2026)

1. **As três áreas estão misturadas.** O Painel da Zupt e o Painel da loja abrem pelo Perfil do cliente, usam a mesma conta e o mesmo tamanho de celular. Para ser dono, a pessoa sai da conta de cliente e entra com outro e-mail, mas o app continua mostrando o Início das compras, o nome "Marina" e a barra do cliente. Por isso parece que o painel do dono está dentro do app do cliente.
2. **Uma conta só para tudo.** Entrar como dono tira a pessoa da conta de cliente, e qualquer conta abre o painel de qualquer loja.
3. **Atalhos que misturam as áreas:** "Voltar às compras" nos dois painéis e "Abrir este pedido no painel da loja" no acompanhamento do cliente.
4. **Painel da Zupt em tamanho de celular.** No computador, fica uma faixa estreita no meio da tela, sem menu de opções, com listas no lugar de tabelas.
5. **Financeiro fraco.** O dono vê só a comissão somada de sempre: sem período (hoje, mês), sem divisão por loja ou por forma de pagamento, sem controle de quem já pagou a comissão e sem despesas. A loja vê só o total de Vendas.
6. **O pedido guarda o dia só como texto** ("12 de dezembro", sem o ano). Assim não dá para somar por mês nem por período.
7. **Poucos pedidos de exemplo** (só os 4 da Marina): os números e gráficos do financeiro ficariam quase vazios.
8. **A loja não imprime o pedido**, não ouve quando chega pedido novo e não escolhe as formas de pagamento que aceita.

### 14.2 As três áreas

| Área           | Quem usa                       | Por onde entra                                                       | Conta de teste                          | Tela                                          |
| -------------- | ------------------------------ | -------------------------------------------------------------------- | --------------------------------------- | --------------------------------------------- |
| App do cliente | Quem compra (cliente final)    | `/` (o app que já existe)                                            | marina@exemplo.com (o app já abre nela) | Celular (até 480 px), como hoje               |
| Painel da loja | O dono da loja (lojista)       | `/painel` (no app: Perfil → Quero vender no Zupt)                    | loja@exemplo.com                        | Celular e computador                          |
| Painel da Zupt | O dono da Zupt (administração) | `/admin`, só pelo endereço (o app do cliente não mostra esse acesso) | dono@exemplo.com                        | Computador em tela cheia; funciona no celular |

- Cada área tem **a sua conta, o seu Entrar e o seu Sair**. Entrar ou sair de uma não mexe nas outras: no mesmo aparelho dá para estar como Marina no app, como lojista no Painel da loja e como dono no Painel da Zupt, ao mesmo tempo (para testar os três lados).
- Cada área tem **a sua moldura**: o app do cliente continua igual; o Painel da loja e o Painel da Zupt ganham menu lateral no computador (14.4), com o nome da área no topo ("Painel da loja" ou "Painel da Zupt") e o nome de quem entrou.
- Nenhuma área tem atalho para dentro da outra, a não ser:
  - **Quero vender no Zupt**, no Perfil do app, que abre o Painel da loja; e, na volta, **Ir para o app de compras**, no Entrar (loja) e em Minha conta (loja), que abre o Início do app;
  - a **prévia** da página da loja ("Ver minha loja" e "Ver a loja"), que já existe.
- O Painel da Zupt não tem atalho para as outras áreas, e nenhuma delas tem atalho para ele.
- Senha: como hoje, qualquer senha com 6 letras ou mais (não há banco para conferir).

### 14.3 Mapa das telas da versão 4 (lista fechada: 55 telas)

As 45 telas da seção 5 continuam, com as mudanças desta seção. Entram 10 telas novas:

| #   | Tela                       | Endereço                        | Área           | Etapa |
| --- | -------------------------- | ------------------------------- | -------------- | ----- |
| 46  | Entrar (loja)              | `/painel/entrar`                | Painel da loja | 16    |
| 47  | Criar conta de loja        | `/painel/criar-conta`           | Painel da loja | 16    |
| 48  | Minha conta (loja)         | `/painel/conta`                 | Painel da loja | 16    |
| 49  | Entrar (dono)              | `/admin/entrar`                 | Painel da Zupt | 16    |
| 50  | Financeiro (resumo)        | `/admin/financeiro`             | Painel da Zupt | 19    |
| 51  | Comissões                  | `/admin/financeiro/comissoes`   | Painel da Zupt | 20    |
| 52  | Configurações (dono)       | `/admin/configuracoes`          | Painel da Zupt | 20    |
| 53  | Lançamentos                | `/admin/financeiro/lancamentos` | Painel da Zupt | 21    |
| 54  | Formas de pagamento (loja) | `/painel/:loja/pagamentos`      | Painel da loja | 22    |
| 55  | Impressora                 | `/painel/:loja/impressora`      | Painel da loja | 24    |

Telas que mudam de nome (o endereço continua o mesmo):

- 31 Dados da loja → **Configurações da loja** (Etapa 22).
- 32 Vendas → **Financeiro da loja** (Etapa 23).
- 40 Início do dono → **Visão geral** (Etapa 18).

Telas que mudam (os botões estão em 14.7):

- Etapa 16: 9, 14, 17, 18, 19, 20, 24, 25, 31, 35 e 40. Todas as telas do Painel da loja e do Painel da Zupt passam a pedir a conta da sua área, e o "Voltar às compras" sai das telas 24, 31, 40, 41, 43 e 45.
- Etapa 17: 1 e 13 (só os pedidos do cliente) e 26 (Concluídos só de hoje).
- Etapa 18: 40 a 45.
- Etapa 20: 34, 40 e 42.
- Etapa 22: 5, 6, 26, 27, 31 e a moldura de todas as telas do Painel da loja.
- Etapa 23: 32. Etapa 24: 27 e 31.

### 14.4 Desenho no computador

- **Computador = tela com 1024 px de largura ou mais.** Abaixo disso, vale o desenho de celular.
- **App do cliente: não muda.** No computador continua a coluna de celular no meio da tela.
- **Painel da loja e Painel da Zupt no computador:**
  - **Menu lateral fixo** à esquerda, com 256 px e fundo `brand` (verde Zupt): no topo, o logo `ZuptLogo` e o nome da área; no meio, as opções com ícone e nome (a opção aberta fica com fundo `brand-soft`; as bolinhas de número são `primary`, como hoje); no pé, o nome de quem entrou e **Sair**.
  - **Área da tela** com fundo `background`: o título da tela no topo e o conteúdo em cartões `card` arredondados, usando a largura da tela (até 1280 px).
  - **Tabelas** no lugar das listas: cabeçalho em `muted-foreground`, linhas separadas por `border`; tocar ou clicar em qualquer ponto da linha abre o detalhe. Busca e filtros ficam em cima da tabela.
  - **Telas de detalhe** (Loja e Pedido) em duas colunas: informações à esquerda; valores e botões à direita.
  - **Números em destaque**: cartões lado a lado, com o nome em cima (texto pequeno `muted-foreground`) e o número grande embaixo.
  - **Gráficos de barras**: barras em `brand`; quando há duas séries (entradas e saídas), as saídas em `sun`. Passando o mouse ou tocando numa barra, aparecem o dia e o valor.
  - Janelas, campos, botões e etiquetas: os mesmos que já existem (`appDialogClass`, `Field`, `appMainButtonClass` e as etiquetas da seção 3.1).
- **No celular:**
  - Painel da loja: barra de baixo, como hoje, com Pedidos, Itens, Financeiro e Configurações.
  - Painel da Zupt: barra no topo com o título da tela e o botão **Menu**, que abre o mesmo menu lateral por cima da tela; as tabelas viram as listas de cartões que já existem.
- **Cores, fonte e logo**: só os tokens de sempre (regra de ouro 3). Nenhuma cor nova.

### 14.5 Palavras novas (versão 4)

| Palavra             | Significado                                                                                       |
| ------------------- | ------------------------------------------------------------------------------------------------- |
| Conta de loja       | A conta do lojista, usada só no Painel da loja                                                    |
| Visão geral         | A primeira tela do Painel da Zupt                                                                 |
| Financeiro          | As telas de dinheiro (do dono ou da loja)                                                         |
| Período             | Os dias que os números somam: Hoje, 7 dias, 30 dias, Este mês, Mês passado ou as datas escolhidas |
| Ticket médio        | Vendido em itens dividido pelo número de pedidos entregues                                        |
| Fechamento          | A comissão de um mês de uma loja                                                                  |
| Em aberto           | Comissão do mês que ainda está correndo                                                           |
| A pagar             | Comissão de um mês que já acabou, antes do vencimento                                             |
| Vencida             | Comissão que não foi paga até o vencimento                                                        |
| Paga                | Comissão que o dono marcou como recebida                                                          |
| Pagamento informado | A loja avisou que pagou a comissão; falta o dono conferir                                         |
| Lançamento          | Uma entrada ou uma saída de dinheiro da Zupt                                                      |
| Entrada / Saída     | Dinheiro que entra na Zupt / que sai da Zupt                                                      |
| Saldo               | Entradas menos saídas                                                                             |
| Planilha            | O arquivo com a tabela, para abrir no Excel ou no Google Planilhas                                |
| Comanda             | O papel do pedido que sai da impressora (não confundir com cupom de desconto, fora do escopo)     |
| Impressora térmica  | A impressora de comanda da loja (papel de 58 ou 80 mm)                                            |

### 14.6 Fluxos novos

**F14 — Três áreas (Etapa 16).** App: Perfil → Quero vender no Zupt → Entrar (loja) com `loja@exemplo.com` → Suas lojas. No endereço `/admin` → Entrar (dono) com `dono@exemplo.com` → Início do dono (Visão geral, a partir da Etapa 18). De volta ao app (Minha conta → Ir para o app de compras), continua na conta da Marina. Sair do Painel da loja não sai do app nem do Painel da Zupt.

**F15 — Lojista novo (Etapa 16).** Entrar (loja) → Criar conta de loja (com o aceite dos termos) → Suas lojas vazia → Cadastrar loja → a loja é da conta nova; a conta `loja@exemplo.com` não a vê.

**F16 — Dono no computador (Etapa 18).** Visão geral → Precisa da sua atenção → Lojas (tabela, busca e filtros) → Loja (duas colunas) → Pedidos (tabela, filtros, loja e período) → Pedido → Problemas → Responder.

**F17 — Financeiro do dono (Etapa 19).** Financeiro → escolher o período → números, gráfico, por loja e por forma de pagamento → Baixar planilha.

**F18 — Fechar o mês (Etapas 20 e 23).** O mês acaba → o fechamento de cada loja vira "A pagar" → a loja, em Financeiro da loja, vê o valor e a chave Pix da Zupt → paga fora do app → Avisar que paguei → o dono vê "Pagamento informado" em Comissões → Marcar como recebida → fica "Paga" para os dois lados e entra em Lançamentos como entrada.

**F19 — Despesas (Etapa 21).** Lançamentos → Nova saída (descrição, valor, data e categoria) → o saldo do mês muda → Baixar planilha.

**F20 — Loja no computador (Etapa 22).** Painel da loja → Ativar o som → o pedido novo toca e aparece na coluna Novos → abrir → Aceitar → Começar a preparar → Saiu para entrega → Entregador chegou → Confirmar entrega. Configurações da loja → Formas de pagamento → o cliente só vê as formas aceitas.

**F21 — Imprimir (Etapa 24).** Configurações da loja → Impressora → largura do papel → como imprimir → Imprimir teste → ligar "Imprimir ao aceitar o pedido" → no pedido novo, Aceitar já imprime; "Imprimir pedido" imprime de novo quando quiser.

### 14.7 Mapa de botões (telas novas e telas que mudam)

**App do cliente**

| Tela                           | Botão                               | O que faz                                                                                                                                                       | Etapa |
| ------------------------------ | ----------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----- |
| 1 — Início                     | Seu último pedido                   | Conta só os pedidos da conta do cliente (nunca os pedidos de exemplo de outros clientes)                                                                        | 17    |
| 5 — Sacola                     | Forma não aceita                    | Se a forma escolhida não é aceita pela loja da sacola: "Esta loja não aceita [cartão / dinheiro]. Troque a forma de pagamento." e o Fazer pedido fica desligado | 22    |
| 6 — Forma de pagamento         | Pix / Cartão / Dinheiro             | Mostra só as formas que a loja da sacola aceita (Pix sempre); com a sacola vazia, mostra as três                                                                | 22    |
| 9 — Acompanhar pedido          | Abrir este pedido no painel da loja | **Sai**                                                                                                                                                         | 16    |
| 13 — Pedidos                   | Lista                               | Só os pedidos da conta do cliente                                                                                                                               | 17    |
| 14 — Perfil                    | Painel da Zupt                      | **Sai.** O Painel da Zupt só abre pelo endereço `/admin`                                                                                                        | 16    |
| 14 — Perfil                    | Quero vender no Zupt                | Abre o Painel da loja (Suas lojas); fora da conta de loja, abre o Entrar (loja)                                                                                 | 16    |
| 17 — Entrar / 18 — Criar conta | E-mail do dono                      | "Este e-mail é do Painel da Zupt." (no lugar das mensagens da Etapa 12)                                                                                         | 16    |
| 19 — Esqueci a senha           | Entrar / Voltar para entrar         | Aberta pelo Entrar (loja), volta para o Entrar (loja)                                                                                                           | 16    |
| 20 — Editar perfil             | E-mail do dono                      | "Este e-mail é do Painel da Zupt."                                                                                                                              | 16    |
| 20 — Editar perfil             | Excluir minha conta                 | Aparece em toda conta de cliente (o dono não usa mais a conta do app)                                                                                           | 16    |
| 34 — Termos de uso             | Tópico 5 (Lojas)                    | Ganha: "A comissão é somada por mês e paga pela loja à Zupt até o vencimento."                                                                                  | 20    |
| 35 — Política de privacidade   | Tópico 1 (Dados que guardamos)      | Ganha: "Das contas de loja: nome, celular e e-mail do lojista."                                                                                                 | 16    |

**Tela 46 — Entrar (loja) 🆕 (Etapa 16)**

| Botão                    | O que faz                                                                                                        |
| ------------------------ | ---------------------------------------------------------------------------------------------------------------- |
| Topo                     | Logo, "Painel da loja" e a frase "Receba pedidos e cuide da sua loja no Zupt."                                   |
| E-mail / Senha / olho    | Como no Entrar do cliente                                                                                        |
| Esqueci a senha          | Abre Esqueci a senha, que volta para cá                                                                          |
| Entrar                   | Confere o e-mail e a senha (as mesmas regras), entra na conta de loja e abre Suas lojas (ou a tela de onde veio) |
| Criar conta de loja      | Abre a tela 47                                                                                                   |
| Para testar              | Quadro: "Para testar: loja@exemplo.com e qualquer senha com 6 letras ou mais."                                   |
| E-mail do dono           | "Este e-mail é do Painel da Zupt."                                                                               |
| Ir para o app de compras | Link no pé da tela: abre o Início do app do cliente                                                              |
| Sem                      | Entrar com Google (a conta de loja usa e-mail e senha)                                                           |

**Tela 47 — Criar conta de loja 🆕 (Etapa 16)**

| Botão                                                    | O que faz                                                                                                                |
| -------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------ |
| Nome / Celular / E-mail / Senha                          | As mesmas conferências do Criar conta do cliente                                                                         |
| Li e aceito os Termos de uso e a Política de privacidade | Caixinha obrigatória, como no Criar conta do cliente; os nomes abrem as telas 34 e 35 e o Voltar delas volta para cá     |
| Criar conta de loja                                      | Cria a conta de loja, entra e abre Suas lojas (vazia)                                                                    |
| Entrar                                                   | Abre o Entrar (loja)                                                                                                     |
| E-mail que já tem loja                                   | "Este e-mail já tem conta. Toque em Entrar." (ex.: loja@exemplo.com); e-mail do dono: "Este e-mail é do Painel da Zupt." |

**Tela 48 — Minha conta (loja) 🆕 (Etapa 16)**

| Botão                    | O que faz                                                                                             |
| ------------------------ | ----------------------------------------------------------------------------------------------------- |
| Voltar                   | Volta para a tela de onde veio (Suas lojas, ou a tela do painel em que o menu foi usado), sem guardar |
| Nome / Celular / E-mail  | Campos com conferência; e-mail do dono ou de outra conta de loja: as mensagens da tela 47             |
| Salvar                   | Guarda e volta; trocar o e-mail leva as lojas junto                                                   |
| Sair da conta de loja    | Sai só do Painel da loja e abre o Entrar (loja)                                                       |
| Ir para o app de compras | Link no pé da tela: abre o Início do app do cliente (a conta de loja continua aberta)                 |

**Tela 49 — Entrar (dono) 🆕 (Etapa 16)**

| Botão                 | O que faz                                                                                                                                                      |
| --------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Topo                  | Logo e "Painel da Zupt"                                                                                                                                        |
| E-mail / Senha / olho | Como no Entrar do cliente                                                                                                                                      |
| Entrar                | Só o e-mail do dono entra, com qualquer senha válida, e abre a tela 40 (ou a tela de onde veio). Outro e-mail: "Este e-mail não tem acesso ao Painel da Zupt." |
| Para testar           | Quadro: "Para testar: dono@exemplo.com e qualquer senha com 6 letras ou mais."                                                                                 |
| Sem                   | Criar conta, Entrar com Google e Esqueci a senha (o Painel da Zupt tem uma conta só)                                                                           |

**Painel da loja — o que muda em todas as telas**

| Item                  | O que faz                                                                                                                                                                                                                                                        | Etapa  |
| --------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------ |
| Fora da conta de loja | Toda tela do Painel da loja abre o Entrar (loja); entrando, volta para a tela que estava abrindo                                                                                                                                                                 | 16     |
| Loja de outra conta   | Aberta pelo endereço, mostra "Loja não encontrada"                                                                                                                                                                                                               | 16     |
| Voltar às compras     | **Sai** das telas 24 (seta do topo) e 31 (link no fim)                                                                                                                                                                                                           | 16     |
| Menu no computador    | Menu lateral (14.4): logo e "Painel da loja"; a loja aberta (logo e nome) com "Trocar de loja" (abre Suas lojas); o botão Aberta / Fechada; Pedidos (bolinha), Itens, Financeiro e Configurações; "Ver minha loja"; no pé, o nome da conta, "Minha conta" e Sair | 22     |
| Barra no celular      | Pedidos (bolinha), Itens, Financeiro e Configurações                                                                                                                                                                                                             | 22     |
| Vendas → Financeiro   | Na Etapa 22, a opção do menu e da barra ainda se chama Vendas (abre a tela 32 como ela é); na Etapa 23, com a tela nova, passa a se chamar Financeiro                                                                                                            | 22, 23 |
| Faixa da situação     | A mesma que já existe, no topo da área da tela                                                                                                                                                                                                                   | 22     |

| Tela                       | Botão                      | O que faz                                                                                                                                                                                                                                                                                   | Etapa |
| -------------------------- | -------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----- |
| 24 — Suas lojas            | Lista                      | Só as lojas da conta de loja; sem nenhuma: "Você ainda não tem loja no Zupt." com o botão Cadastrar loja                                                                                                                                                                                    | 16    |
| 24 — Suas lojas            | Minha conta                | No topo, com o nome da conta: abre a tela 48                                                                                                                                                                                                                                                | 16    |
| 25 — Cadastrar loja        | Enviar para aprovação      | A loja nova fica com a conta de loja que cadastrou                                                                                                                                                                                                                                          | 16    |
| 26 — Pedidos da loja       | Concluídos                 | Só os pedidos concluídos hoje (entregues, recusados e cancelados); sem nenhum: "Nenhum pedido concluído hoje." Os entregues de outros dias ficam em Vendas (Financeiro da loja, a partir da Etapa 23)                                                                                       | 17    |
| 26 — Pedidos da loja       | Quadro (computador)        | As 4 abas viram 4 colunas lado a lado (Novos, Em preparo, Na rua e Concluídos), cada uma com a contagem e os cartões                                                                                                                                                                        | 22    |
| 26 — Pedidos da loja       | Cartão do pedido           | Número, cliente, hora em que chegou, resumo dos itens, total, forma de pagamento e "Nova mensagem"; abre o Pedido                                                                                                                                                                           | 22    |
| 26 — Pedidos da loja       | Ativar o som               | Faixa "Toque para ativar o som de pedido novo", enquanto o som está ligado e ainda não houve nenhum toque no painel nesta abertura (o navegador só deixa tocar depois de um toque); qualquer toque no painel ativa o som e a faixa some                                                     | 22    |
| 26 — Pedidos da loja       | Silenciar                  | Com pedido tocando: para o som até chegar outro pedido novo                                                                                                                                                                                                                                 | 22    |
| 27 — Pedido (lado da loja) | Duas colunas (computador)  | À esquerda: itens e observações, cliente e endereço, conversa, avaliação e problema. À direita: etapa, botões das mudanças, Cobrar na entrega e entregador                                                                                                                                  | 22    |
| 27 — Pedido (lado da loja) | Imprimir pedido            | Imprime a comanda do pedido (em qualquer etapa), pelo jeito escolhido na tela Impressora; sem impressora configurada, usa a janela de impressão                                                                                                                                             | 24    |
| 27 — Pedido (lado da loja) | Aceitar                    | Com "Imprimir ao aceitar o pedido" ligado, também imprime                                                                                                                                                                                                                                   | 24    |
| 27 — Pedido (lado da loja) | Bloquear cliente           | Polimento 64: abaixo do cliente; pede o motivo (Trote, Calote, Ameaça ou Outro, escrito) e bloqueia o celular confirmado só nesta loja                                                                                                                                                      |
| 27 — Pedido (lado da loja) | Retirada na loja           | Polimento 68: em Preparando, "Pronto para buscar" (sem chamar entregador); depois "Retirado", com o código que o cliente diz na loja                                                                                                                                                        |
| 27 — Pedido (lado da loja) | O cliente chegou           | Polimento 72: em destaque, com a hora e o som; "Vi, já vou entregar" avisa o cliente. Na lista dos pedidos, "O cliente chegou" e, depois, "Cliente na loja"; pronto para buscar, "Esperando o cliente"                                                                                      |
| 27 — Pedido (lado da loja) | Imprimir pedido (via)      | Polimento 81: pergunta "Qual via você quer imprimir?": "As duas vias", "Só a da cozinha" ou "Só a da entrega" ("Só a da retirada" na retirada); "Voltar" fecha sem imprimir Desde a Etapa C5 (7.134), "Só a da separação" no Mercado, na Farmácia e no Pet.                                 |
| 31 — Configurações da loja | Formas de pagamento        | Abre a tela 54 (texto da linha: as formas aceitas, ex.: "Pix, cartão e dinheiro")                                                                                                                                                                                                           | 22    |
| 31 — Configurações da loja | Som de pedido novo         | Interruptor (ligado no começo)                                                                                                                                                                                                                                                              | 22    |
| 31 — Configurações da loja | Aceito retirada            | Polimento 67: interruptor (desligado no começo); ligado, o cliente pode escolher Retirar na loja na sacola                                                                                                                                                                                  |
| 31 — Configurações da loja | Aceitar pedidos automático | Polimento 82: interruptor (desligado no começo), guardado neste aparelho. Ligado e com o Painel aberto, o pedido novo é aceito sozinho, com o som curto; com "Imprimir ao aceitar o pedido" e a impressora ligada direto, já sai impresso. Com o Painel fechado, o pedido espera como antes |
| 31 — Configurações da loja | Impressora                 | Abre a tela 55 (texto da linha: "Não configurada" ou, por exemplo, "58 mm, janela de impressão")                                                                                                                                                                                            | 24    |
| 31 — Configurações da loja | WhatsApp automático        | Abre a tela 68 (texto da linha: "4 avisos para o cliente · atendimento desligado"), como em 16.17                                                                                                                                                                                           | 43    |
| 31 — Configurações da loja | Clientes bloqueados        | Polimento 64: abre a tela 69 (texto da linha: "Quem não pode pedir na sua loja")                                                                                                                                                                                                            |
| 31 — Configurações da loja | O resto                    | Aberta / Fechada, cartão da loja, Ver minha loja, Compartilhar, Perfil da loja, Endereço e contato, Horário, Entrega e entregadores, faixa da situação, Pedir nova análise e Trocar de loja continuam iguais                                                                                | 22    |
| 32 — Financeiro da loja    | (a tela toda)              | Veja abaixo                                                                                                                                                                                                                                                                                 | 23    |

**Tela 32 — Financeiro da loja (antes Vendas) (Etapa 23)**

| Botão                           | O que faz                                                                                                                                                              |
| ------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Período                         | Hoje, 7 dias, 30 dias, Este mês (começa nele) e Mês passado                                                                                                            |
| Números                         | Vendido em itens, Comissão da Zupt (8%), Fica com a loja, Taxas de entrega (do entregador), Pedidos entregues e Ticket médio                                           |
| Gráfico                         | Vendido em itens por dia do período                                                                                                                                    |
| Recebido por forma de pagamento | Pix, Cartão e Dinheiro (o que foi cobrado na entrega) e Pix dos amigos (conta rachada)                                                                                 |
| Por entregador                  | Entregas e taxas de entrega de cada entregador no período                                                                                                              |
| Pedidos entregues               | A lista que já existe, só com os pedidos do período; um pedido abre o Pedido (lado da loja)                                                                            |
| Comissão da Zupt                | Os fechamentos da loja (mês, valor, vencimento e situação)                                                                                                             |
| Pagar com Pix                   | Só em A pagar ou Vencida: janela com o valor, a chave Pix e o nome de quem recebe (das Configurações do dono) e "Copiar chave" (mostra "Chave copiada")                |
| Avisar que paguei               | Só em A pagar ou Vencida, uma vez: pergunta "Avisar a Zupt que você pagou?"; confirmando, o fechamento mostra "Pagamento informado em [dia]" para a loja e para o dono |
| Sem pedidos no período          | "Nenhum pedido entregue neste período."                                                                                                                                |

**Tela 54 — Formas de pagamento (loja) 🆕 (Etapa 22)**

| Botão    | O que faz                                                                    |
| -------- | ---------------------------------------------------------------------------- |
| Voltar   | Volta para Configurações da loja sem guardar                                 |
| Pix      | Sempre ligado, com a frase "O Pix é sempre aceito: a conta rachada usa Pix." |
| Cartão   | Interruptor; ligado, mostra o que a maquininha aceita (7.166)                |
| Dinheiro | Interruptor (ligado no começo)                                               |
| Salvar   | Guarda e volta; o app do cliente já mostra só as formas aceitas              |

**Tela 55 — Impressora 🆕 (Etapa 24)**

| Botão                                | O que faz                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                      |
| ------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Voltar                               | Volta para Configurações da loja sem guardar                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                   |
| Largura do papel                     | 58 mm ou 80 mm (começa em 58 mm)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                               |
| Como imprimir                        | "Janela de impressão" (começa nela: funciona com qualquer impressora instalada no computador ou no celular) ou "Ligar direto" (Bluetooth ou cabo USB, sem a janela)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            |
| Procurar impressora Bluetooth / USB  | Só em "Ligar direto": abre a lista do navegador para escolher a impressora; ligada, mostra o nome dela e "Desligar". Aparelho sem essa opção (iPhone e alguns navegadores): "Este aparelho não liga direto na impressora. Use a janela de impressão."                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          |
| Vias                                 | 1 ou 2 (ex.: uma para a cozinha e uma para o entregador)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                       |
| Vias: Cozinha + entrega              | Polimento 63: "1 via", "2 vias iguais" ou "Cozinha + entrega". Com Cozinha + entrega saem duas folhas, cada uma cortada: a da cozinha (COZINHA, o número do pedido grande, a hora, os itens em letra grande, as opções em negrito e a observação em letra grande, como "SEM CEBOLA"; sem preço, endereço nem telefone) e a da entrega (VIA DA ENTREGA, a comanda de sempre com o endereço completo, o bairro, a cidade e "Referência: …"). O código de entrega continua fora. A escolha fica no aparelho, como o resto da impressora Desde a Etapa C5 do plano das telas do cliente (7.134), numa loja de Mercado, Farmácia ou Pet a escolha se chama "Separação + entrega" e a primeira via sai com o título "SEPARAÇÃO"; o que a loja já escolheu continua valendo (só o nome muda). Comida continua igual, letra por letra. |
| Imprimir ao aceitar o pedido         | Interruptor: ao tocar em Aceitar, já imprime (na janela de impressão, a janela abre sozinha)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                   |
| Imprimir sem acentos                 | Interruptor, para impressora que troca as letras com acento                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                    |
| Há quanto tempo o cliente não compra | Polimento 73: nas duas vias, embaixo do cliente, uma linha só pelos pedidos dele nesta loja (sem os recusados e cancelados): "CLIENTE NOVO: 1º pedido na loja", "8º pedido. O último foi há 25 dias" (ou hoje, ontem) ou, a partir de 60 dias, "Voltou depois de 3 meses (5º pedido)". O Imprimir teste mostra o exemplo                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                       |
| Nome do cliente na via da cozinha    | Polimento 74: na via da cozinha, embaixo da hora, "Cliente: Marina" (só o primeiro nome, em negrito), para chamar o pedido; sem sobrenome, telefone nem endereço. Conta apagada ("Cliente") não ganha a linha                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                  |
| Ingredientes na via da cozinha       | Polimento 75: interruptor (começa desligado). Ligado, cada item sai na via da cozinha (e na comanda de 1 via) com "Ingredientes: …", em letra normal, como a loja escreveu no campo "Ingredientes para a cozinha" do item (Itens, Editar item; até 300 letras; o cliente não vê). A via da entrega nunca leva Desde a Etapa C5 (7.134), só aparece numa loja de comida; no Mercado, na Farmácia e no Pet não aparece e os ingredientes não saem na via (e "Ingredientes para a cozinha" some da tela do item).                                                                                                                                                                                                                                                                                                                 |
| Até que horas (via da cozinha)       | Polimento 76: com o pedido aceito, embaixo do cliente, em negrito: na retirada "PRONTO ATÉ 19:40"; na entrega "CHEGA AO CLIENTE ÀS 19:40" (a hora que o cliente vê no "Chega às", que já conta o caminho). Antes de aceitar não sai. Com "Imprimir ao aceitar o pedido", já sai com a hora                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                     |
| Total de itens (via da cozinha)      | Polimento 77: no fim da via da cozinha, em negrito, "Total: 3 itens" (soma as quantidades; o item vendido por peso conta como um), para conferir que nada ficou de fora                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                        |
| Pagamento na retirada (impressão)    | Polimento 78: no pedido de retirada, a comanda e a via da retirada dizem "Pix na retirada", "Cartão na retirada" ou "Dinheiro na retirada", como a sacola (Polimento 70); na entrega, continua "na entrega"                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                    |
| Frase no fim da via do cliente       | Polimento 79: campo de até 120 letras (começa em branco). Escrita, sai centrada e em negrito no fim da comanda e da via da entrega, acima de "Pedido feito pelo Zupt"; nunca na via da cozinha. Fica neste aparelho, como o resto da impressora                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                |
| Tamanho da letra                     | Polimento 80: "Normal" (começa nela) ou "Grande": as letras comuns saem com o dobro da altura e a mesma largura (cabe o mesmo tanto por linha), mais fáceis de ler de longe; gasta mais papel. Vale na janela de impressão e no ligar direto                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                   |
| Imprimir teste                       | Imprime uma comanda de exemplo                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                 |
| Salvar                               | Guarda e volta                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                 |
| Ajuda                                | Três frases: no computador, a impressora precisa estar instalada (janela) ou ligada no cabo ou no Bluetooth (direto); no Android, pelo app de impressão da marca da impressora (janela) ou direto; no iPhone, só a janela                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                      |

**Painel da Zupt — Etapa 16 (antes da moldura nova)**

- Fora da conta do dono, toda tela do Painel da Zupt abre o Entrar (dono); entrando, volta para a tela que estava abrindo. A tela "Esta área é só para o dono da Zupt." sai.
- O "Voltar às compras" (seta do topo) sai das telas 40, 41, 43 e 45.
- A tela 40 ganha, no fim, a linha **Sair do Painel da Zupt**, igual ao "Sair da conta" do Perfil: sai só do Painel da Zupt e abre o Entrar (dono). Na Etapa 18, o Sair passa para o pé do menu.

**Painel da Zupt — o que muda em todas as telas (Etapa 18)**

- Menu (14.4): Visão geral, Lojas (bolinha das lojas aguardando aprovação), Pedidos, Problemas (bolinha dos sem resposta), Financeiro (com Resumo, Comissões e Lançamentos dentro; bolinha dos pagamentos informados em Comissões) e Configurações. No pé: "Dono da Zupt" e Sair (sai só do Painel da Zupt e abre o Entrar do dono).
- Cada opção do menu só entra na etapa em que a tela é feita (nunca "Em breve").
- "Voltar às compras" e a barra de baixo saem.
- O dono continua sem mudar a etapa de nenhum pedido.

**Tela 40 — Visão geral (antes Início do dono) (Etapa 18)**

| Botão                          | O que faz                                                                                                                                                                                                                               | Etapa |
| ------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----- |
| Hoje                           | Cartões: pedidos feitos hoje, vendido hoje em itens e comissão de hoje                                                                                                                                                                  | 18    |
| Este mês                       | Cartões: comissão do mês (em destaque), vendido em itens, pedidos entregues e ticket médio                                                                                                                                              | 18    |
| Precisa da sua atenção         | Cartões com o número, que abrem a tela certa: lojas aguardando aprovação (Lojas, no filtro), problemas sem resposta (Problemas) e pedidos em andamento (Pedidos, em Em andamento). Sem nada esperando: "Nada esperando por você agora." | 18    |
| Precisa da sua atenção (mais)  | Comissões vencidas e pagamentos informados (abrem Comissões no filtro certo)                                                                                                                                                            | 20    |
| Vendas dos últimos 30 dias     | Gráfico de barras por dia (vendido em itens)                                                                                                                                                                                            | 18    |
| Últimos pedidos                | Tabela com os 8 mais novos (número, loja, cliente, dia e hora, total e etapa); a linha abre o Pedido; "Ver todos" abre Pedidos                                                                                                          | 18    |
| Lojas que mais venderam no mês | As 5 primeiras: loja, pedidos entregues e vendido em itens; a linha abre a Loja                                                                                                                                                         | 18    |

**Telas 41 a 45 (Etapa 18)**

| Tela                       | Botão                      | O que faz                                                                                                                                                                                                   |
| -------------------------- | -------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 41 — Lojas                 | Busca                      | Filtra pelo nome da loja                                                                                                                                                                                    |
| 41 — Lojas                 | Filtros                    | Os que já existem, com a contagem                                                                                                                                                                           |
| 41 — Lojas                 | Tabela                     | Logo e nome, tipo, situação (etiqueta), Aberta ou Fechada, pedidos entregues, vendido em itens e comissão (desde o começo); a linha abre a Loja                                                             |
| 42 — Loja (lado do dono)   | Duas colunas               | À esquerda, as informações que já existem e o e-mail da conta de loja. À direita, as vendas da loja (Este mês e Desde o começo), Ver a loja, Ligar para a loja e os botões de situação que já existem       |
| 42 — Loja (lado do dono)   | Pedidos da loja            | Abre Pedidos já filtrado pela loja                                                                                                                                                                          |
| 42 — Loja (lado do dono)   | Fechamentos da loja        | Tabela com mês, valor, vencimento e situação; a linha abre Comissões filtrado pela loja (Etapa 20)                                                                                                          |
| 43 — Pedidos               | Busca                      | Pelo número do pedido, nome da loja ou nome do cliente                                                                                                                                                      |
| 43 — Pedidos               | Filtros                    | Os que já existem, com a contagem; e mais **Loja** (Todas ou uma) e **Período** (Hoje, 7 dias, 30 dias, Este mês, Mês passado e Tudo; começa em Hoje desde a Etapa 54)                                      |
| 43 — Pedidos               | Tabela                     | Número, dia e hora, loja, cliente, forma de pagamento, total e etapa; a linha abre o Pedido                                                                                                                 |
| 43 — Pedidos               | Baixar planilha            | Os pedidos da tabela, com a busca e os filtros (Etapa 19)                                                                                                                                                   |
| 44 — Pedido (lado do dono) | Duas colunas               | À esquerda: etapa e horários, itens, conversa, avaliação e problema. À direita: loja e cliente (com Ligar), valores e divisão, entregador e Responder. O Voltar continua voltando para Pedidos ou Problemas |
| 44 — Pedido (lado do dono) | Bloquear em todas as lojas | Polimento 65: abaixo do cliente; pede o motivo (Fraude, Trote, Calote, Ameaça ou Outro, escrito) e bloqueia o celular confirmado em todas as lojas. O menu ganha Bloqueados (tela 70)                       |
| 45 — Problemas             | Tabela                     | Pedido, dia, loja, cliente, motivo e situação; os filtros que já existem; a linha abre o Pedido                                                                                                             |

**Tela 50 — Financeiro (resumo) 🆕 (Etapa 19)**

| Botão                  | O que faz                                                                                                                                                             |
| ---------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Período                | Hoje, 7 dias, 30 dias, Este mês (começa nele), Mês passado e Escolher datas (De e Até)                                                                                |
| Números                | Comissão da Zupt (em destaque), Vendido em itens, Pedidos entregues, Ticket médio, Taxas de entrega (das lojas) e Cancelados e recusados (quantos e o valor em itens) |
| Gráfico                | Vendido em itens por dia do período; com mais de 62 dias, uma barra por mês                                                                                           |
| Por loja               | Tabela: loja, pedidos entregues, vendido em itens, comissão, ticket médio e parte do total (%); a linha abre a Loja                                                   |
| Por forma de pagamento | Pix, Cartão e Dinheiro (pedidos e valor cobrado na entrega) e Pix dos amigos (conta rachada)                                                                          |
| Baixar planilha        | Os pedidos entregues do período                                                                                                                                       |
| Sem pedidos            | "Nenhum pedido entregue neste período."                                                                                                                               |

**Tela 51 — Comissões 🆕 (Etapa 20)**

| Botão                | O que faz                                                                                                                                         |
| -------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------- |
| Números              | A receber (A pagar e Vencidas), Vencido, Recebido neste mês e Em aberto (o mês atual, ainda somando)                                              |
| Filtros              | Todas, Em aberto, A pagar, Vencidas e Pagas, com a contagem; e Loja (Todas ou uma)                                                                |
| Tabela               | Mês, loja, pedidos entregues, vendido em itens, comissão, vencimento e situação (etiqueta, e "Pagamento informado em [dia]" quando a loja avisou) |
| Marcar como recebida | Só em A pagar ou Vencida: janela "Marcar como recebida?" com o valor, a forma (Pix, Dinheiro ou Transferência) e o dia (hoje); Confirmar → Paga   |
| Desfazer recebimento | Só em Paga: janela "Desfazer o recebimento?"; confirmando, volta para A pagar ou Vencida e a entrada automática sai de Lançamentos                |
| Baixar planilha      | Os fechamentos da tabela                                                                                                                          |
| Lista vazia          | "Nenhum fechamento aqui."                                                                                                                         |

**Tela 52 — Configurações (dono) 🆕 (Etapa 20)**

| Botão                             | O que faz                                                                                                                                              |
| --------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Chave Pix da Zupt                 | Texto até 77 letras (obrigatório). Aparece para as lojas em "Pagar com Pix". Mensagens: "Escreva a chave Pix." e "A chave Pix pode ter até 77 letras." |
| Nome de quem recebe               | Até 60 letras (obrigatório). Mensagens: "Escreva o nome de quem recebe." e "O nome pode ter até 60 letras."                                            |
| Vencimento das comissões          | Dia do mês, de 1 a 28 (começa no dia 10)                                                                                                               |
| Salvar                            | Confere, guarda e mostra "Configurações salvas"                                                                                                        |
| Recomeçar com os dados de exemplo | O mesmo do Perfil do cliente: pergunta "Recomeçar?" e volta tudo ao começo, nas três áreas (regra em 14.8, Contas das três áreas)                      |

**Tela 53 — Lançamentos 🆕 (Etapa 21)**

| Botão                     | O que faz                                                                                                                                  |
| ------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------ |
| Mês                       | Escolhe o mês (começa no atual)                                                                                                            |
| Números                   | Entradas, Saídas e Saldo do mês                                                                                                            |
| Gráfico                   | Entradas e saídas dos últimos 6 meses                                                                                                      |
| Filtros                   | Todos, Entradas e Saídas, com a contagem                                                                                                   |
| Tabela                    | Dia, descrição, categoria, tipo e valor (saídas com "−")                                                                                   |
| Nova entrada / Nova saída | Janela com descrição, valor, dia e categoria; Salvar confere e guarda                                                                      |
| Apagar                    | Só nos lançamentos feitos à mão: pergunta "Apagar lançamento?"; Apagar tira da lista. A comissão recebida sai só pelo Desfazer recebimento |
| Baixar planilha           | Os lançamentos da tabela (o mês e o filtro escolhidos); não aparece quando a lista está vazia                                              |
| Lista vazia               | "Nenhum lançamento neste mês."                                                                                                             |

### 14.8 Regras de funcionamento (versão 4, sem banco de dados)

**Contas das três áreas** (Etapa 16, regras em `src/lib/account.ts`, com testes):

- Ficam guardadas no aparelho, separadas: a conta do cliente (a que já existe), a conta de loja e a conta do dono.
- O app começa dentro da conta de exemplo da Marina (app do cliente), como hoje, e **fora da conta** no Painel da loja e no Painel da Zupt.
- Conta de loja de exemplo: Paulo, celular (35) 98888-0000, e-mail `loja@exemplo.com`, dona das três lojas de exemplo.
- Entrar (loja): como no app do cliente, aceita qualquer e-mail e senha válidos e usa os dados da conta de exemplo com o e-mail digitado. As lojas que aparecem são as daquele e-mail: com `loja@exemplo.com`, as três de exemplo; com outro, só as que ele cadastrar.
- Criar conta de loja: nome, celular, e-mail, senha e o aceite. Com um e-mail que já tem loja: "Este e-mail já tem conta. Toque em Entrar."
- Painel da Zupt: só o e-mail `dono@exemplo.com` entra. Esse e-mail não entra no app do cliente nem no Painel da loja: "Este e-mail é do Painel da Zupt."
- Sair: sai só daquela área.
- Excluir minha conta (cliente): continua igual e passa a aparecer em toda conta de cliente. Não mexe nas lojas: elas são da conta de loja.
- Recomeçar com os dados de exemplo (no Perfil do app e, a partir da Etapa 20, nas Configurações do dono): volta os dados das três áreas ao começo. Quem tocou continua na área em que estava (no Painel da Zupt, continua dentro como dono); as outras áreas voltam ao começo (o app na conta da Marina; o Painel da loja e o Painel da Zupt fora da conta).
- Quem já usava o app antes da Etapa 16: quem estava na conta do dono passa a estar dentro do Painel da Zupt, e o app do cliente volta para a conta de exemplo (Marina); o Painel da loja começa fora da conta.

**Lojas com dono** (Etapa 16, regras em `src/lib/catalog.ts`, com testes):

- Cada loja pertence a uma conta de loja, pelo e-mail.
- O Painel da loja mostra só as lojas da conta. A loja de outra conta, aberta pelo endereço, mostra "Loja não encontrada".
- Cadastrar loja dá a loja nova à conta que cadastrou. Trocar o e-mail em Minha conta leva as lojas junto.
- Lojas criadas antes da Etapa 16 ficam com a conta de exemplo (`loja@exemplo.com`): nada some de quem já testou.
- O Painel da Zupt vê todas as lojas e mostra o e-mail da conta de loja em Loja (lado do dono).
- Limite do protótipo: sem banco, a conta de loja e as lojas ficam só no aparelho.

**Data completa do pedido** (Etapa 17, regras em `src/lib/orders.ts`, com testes):

- Todo pedido guarda o dia completo (dia, mês e ano) em que foi feito. O app do cliente e o Painel da loja continuam mostrando o dia do jeito que já mostram ("12 de dezembro"; o pedido de exemplo 1042, "Hoje"). As tabelas do Painel da Zupt mostram a data com o ano (19/12/2026).
- Pedidos guardados antes da Etapa 17: o ano é o do relógio do aparelho, ou o anterior quando aquele mês ainda não chegou; "Hoje" vira o dia da primeira abertura depois da etapa.
- Os números por período contam o dia em que o pedido foi feito.

**Períodos** (Etapas 18 a 23, regras em `src/lib/finance.ts`, com testes): Hoje; 7 dias (hoje e os 6 dias antes); 30 dias (hoje e os 29 dias antes); Este mês (do dia 1 até hoje); Mês passado (o mês inteiro); Escolher datas (De e Até, com as mensagens "Escolha as duas datas." e "A data De precisa ser antes da Até."); Tudo (só em Pedidos).

**Pedidos de exemplo da operação** (Etapa 17, em `src/lib/sample-data.ts`):

- Os pedidos da Marina continuam (1017, 1024, 1031 e 1042), agora com a data contada a partir do dia em que os dados de exemplo nascem: 1042 hoje, 1031 há 7 dias, 1024 há 11 dias e 1017 há 17 dias (a mesma distância de hoje, 19/12/2026).
- Entram pedidos de **outros clientes**, de exemplo, dos últimos 90 dias: de 1 a 2 por dia, nas três lojas, só nos dias e horários em que cada loja abre. A maioria entregue; alguns recusados (com motivo) e cancelados; com Pix, cartão e dinheiro; alguns com conta rachada.
- Hoje, antes do 1042: um pedido entregue no Mercado Sol e um na Cantina da Nona, no fim da manhã (horários em que as duas abrem todos os dias); e, na Cantina da Nona (que abre todos os dias até as 23:00), um em "Preparando" e um em "Aguardando a loja", feitos pouco antes do 1042.
- Os clientes de exemplo são 12: João Pereira, Beatriz Lima, Rafaela Costa, Pedro Alves, Camila Rocha, Lucas Martins, Juliana Ferreira, Gabriel Santos, Larissa Oliveira, Thiago Ribeiro, Fernanda Gomes e Rodrigo Carvalho, com celulares e endereços de exemplo em Pouso Alegre.
- São sempre os mesmos (feitos por uma regra fixa) e numerados pela ordem da data e da hora, terminando no 1042. Os da Marina mantêm os seus números; entre eles entram só os números que sobram (por isso, nos últimos 17 dias há pouco mais de 1 pedido por dia). O primeiro pedido feito no app continua sendo o 1043.
- Sem avaliação, sem problema relatado e sem conversa: a nota das lojas e Sobre a loja não mudam.
- Aparecem no Painel da loja (da loja de cada pedido) e no Painel da Zupt, **nunca no app do cliente**: Pedidos e "Seu último pedido" mostram só os pedidos da conta do cliente (os da Marina e os feitos no app).
- "Recomeçar com os dados de exemplo" refaz tudo a partir do dia de hoje.

**Financeiro** (Etapas 19 a 23, regras em `src/lib/finance.ts`, com testes, dinheiro sempre em centavos):

- Contam só os pedidos **entregues**, pelo dia em que foram feitos.
- Comissão da Zupt = os 8% dos itens de cada pedido (a mesma conta que o app já faz), somados. Fica com a loja = itens − comissão. Taxas de entrega = do entregador da loja.
- Ticket médio = vendido em itens ÷ pedidos entregues; sem pedido entregue, mostra "—".
- Cancelados e recusados: quantos e a soma dos itens que deixaram de ser vendidos.
- Por forma de pagamento: o valor cobrado na entrega em cada forma; na conta rachada, o que os amigos pagaram no Pix aparece separado, como "Pix dos amigos".

**Comissões — fechamentos** (Etapa 20, regras em `src/lib/finance.ts`, com testes):

- Um fechamento por loja e por mês que tem pelo menos um pedido entregue: a soma da comissão dos pedidos entregues daquele mês. O valor vem sempre dos pedidos: um fechamento nunca é editado.
- Vencimento: o dia escolhido em Configurações (começa no dia 10) do mês seguinte. Mudar o dia vale para os fechamentos que ainda não foram pagos; os pagos guardam o vencimento que tinham.
- Situação: **Em aberto** (o mês atual), **A pagar** (o mês acabou e o vencimento não passou), **Vencida** (passou do vencimento) e **Paga** (o dono marcou como recebida).
- Marcar como recebida: com a forma (Pix, Dinheiro ou Transferência), no dia de hoje. Cria uma entrada automática em Lançamentos: "Comissão de [mês] — [loja]", categoria Comissões. Desfazer recebimento volta a situação e tira essa entrada.
- Avisar que paguei (loja): uma vez por fechamento; marca "Pagamento informado em [dia]" e acende a bolinha de Comissões no Painel da Zupt até o dono marcar como recebida.
- Exemplo: os fechamentos dos meses antes do mês passado começam Pagos (recebidos por Pix no dia 8 do mês seguinte, com a entrada em Lançamentos). Os do mês passado começam sem pagar (A pagar ou, se hoje já passou do vencimento, Vencida); o do Mercado Sol já com "Pagamento informado" no dia 1 do mês atual.
- Configurações de exemplo: chave Pix "financeiro@zupt.exemplo", recebedor "Zupt (exemplo)", vencimento no dia 10.

**Lançamentos** (Etapa 21, regras em `src/lib/finance.ts`, com testes):

- Entrada ou saída, com descrição (obrigatória, até 60 letras), valor (maior que zero, até R$ 100.000,00), dia (até hoje) e categoria.
- Categorias de saída: Marketing, Pessoal, Tecnologia, Impostos, Aluguel e Outras despesas. Categorias de entrada: Outras receitas (feita à mão) e Comissões (só as automáticas).
- Mensagens: "Escreva a descrição.", "A descrição pode ter até 60 letras.", "Digite um valor maior que zero.", "O valor pode ser de até R$ 100.000,00." e "Escolha um dia até hoje."
- Saldo do mês = entradas − saídas do mês.
- Exemplos, em cada um dos 3 meses antes do atual: "Anúncios nas redes sociais" R$ 150,00 (Marketing), "Hospedagem do app" R$ 89,90 (Tecnologia) e "Contador" R$ 250,00 (Outras despesas).

**Planilha** (Etapas 19 a 21): arquivo `.csv` que abre no Excel e no Google Planilhas, com ponto e vírgula entre as colunas, valores com vírgula (1234,56), datas como 19/12/2026 e acentos certos. As colunas são as da tabela na tela. Nomes: `zupt-pedidos-AAAA-MM-DD.csv`, `zupt-comissoes-AAAA-MM-DD.csv` e `zupt-lancamentos-AAAA-MM.csv`. No celular, vai para a pasta de downloads.

**Formas de pagamento da loja** (Etapa 22, regras em `src/lib/catalog.ts` e `src/lib/cart.ts`, com testes):

- O Pix é sempre aceito (a conta rachada usa Pix). A loja liga ou desliga Cartão e Dinheiro; lojas de exemplo e lojas novas começam aceitando as três.
- App do cliente: Forma de pagamento mostra só as formas que a loja da sacola aceita. Se a forma escolhida não é aceita (por exemplo, depois de trocar de loja), a Sacola mostra "Esta loja não aceita [cartão / dinheiro]. Troque a forma de pagamento." e o Fazer pedido fica desligado.
- Pedidos já feitos não mudam.

**Som de pedido novo** (Etapa 22):

- Com o Painel da loja aberto (em qualquer tela da loja) e um pedido em "Aguardando a loja", toca um aviso curto a cada 10 segundos até a loja aceitar ou recusar todos. "Silenciar", na tela Pedidos, para o som até chegar outro pedido novo. Com o interruptor "Som de pedido novo" desligado, não toca.
- O som é feito pelo próprio app (sem arquivo de música). O navegador só deixa tocar depois do primeiro toque na tela: por isso a faixa "Toque para ativar o som de pedido novo" na tela Pedidos. Qualquer toque no painel ativa o som.
- Com pedidos esperando, o título da aba do navegador ganha na frente o número entre parênteses, por exemplo "(2) Pedidos da loja".
- Com o celular de tela apagada ou o painel fechado, não toca. **A partir da Etapa 54 (17.13):** chega um aviso no celular ("Pedido novo"), se a loja deixou o celular mandar avisos.

**Impressora térmica** (Etapa 24, regras em `src/lib/print.ts`, com testes):

- **Comanda**: nome da loja; "Pedido 1043"; dia e hora; "ENTREGAR PARA" com nome, celular e endereço; os itens (quantidade, nome, preço e observação); itens, taxa de entrega e total; a forma de pagamento (com troco: "Troco para R$ 50,00: levar R$ 8,30"); na conta rachada, "Já pago no Pix: R$ …"; e, em letras grandes, "COBRAR NA ENTREGA: R$ …" (ou "PAGO" quando não há nada a cobrar). No fim: "Pedido feito pelo Zupt".
- **A comanda nunca leva o código de entrega**: só o cliente sabe, e é ele que confirma a entrega.
- Largura: 58 mm = 32 letras por linha; 80 mm = 48 letras. O que não cabe passa para a linha de baixo.
- **Janela de impressão**: abre a janela de imprimir do navegador com a comanda no tamanho do papel; a pessoa escolhe a impressora térmica e imprime. O navegador sempre mostra essa janela.
- **Ligar direto**: Bluetooth ou cabo USB, pelo próprio navegador (Chrome ou Edge no computador; Chrome no Android). Imprime sem a janela, com os comandos das impressoras térmicas (ESC/POS), e corta o papel no fim quando a impressora tem corte. O nome da impressora escolhida fica lembrado no aparelho; depois de fechar e abrir o painel, o navegador pode pedir para escolher a impressora de novo: a lista abre no primeiro Imprimir (ou Aceitar com impressão).
- Imprimir sem acentos: troca "ã" por "a", "ç" por "c" e assim por diante.
- Vias: imprime 1 ou 2 comandas iguais.
- Erro (impressora desligada, sem papel, fora do alcance): "Não deu para imprimir. Confira se a impressora está ligada." O pedido continua como estava (aceito, se foi no Aceitar).
- **Limites (o dono precisa saber)**: nem toda impressora aceita "Ligar direto" pelo navegador (por exemplo, algumas impressoras Bluetooth mais antigas e, no Windows, impressoras USB já instaladas no computador); nesses casos, a janela de impressão funciona. O Claude testa a comanda e os comandos com uma impressora simulada; **o teste de verdade é na impressora da loja**, feito pelo dono.

### 14.9 Etapas 16 a 25 (nesta ordem, uma por vez)

O ciclo de cada etapa é o da seção 9. Nos testes no navegador, além do celular (360 px e 320 px), as telas dos painéis são conferidas no computador (1366 px e 1920 px de largura).

| Etapa | Nome                         | O que entrega                                                                                                                                                                                                                                              |
| ----- | ---------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 16    | Três áreas separadas         | Contas separadas (cliente, loja e dono); Entrar (loja), Criar conta de loja, Minha conta e Entrar (dono); lojas com dono; Perfil sem Painel da Zupt; saem "Voltar às compras" e "Abrir este pedido no painel da loja"; e-mail do dono só no Painel da Zupt |
| 17    | Datas e pedidos de exemplo   | Data completa em cada pedido; pedidos de outros clientes dos últimos 90 dias; pedidos da Marina contados a partir de hoje; Pedidos e "Seu último pedido" só com os pedidos do cliente                                                                      |
| 18    | Painel da Zupt no computador | Menu lateral (no celular, botão Menu); Visão geral; Lojas, Pedidos e Problemas em tabela, com busca, filtros, loja e período; Loja e Pedido em duas colunas                                                                                                |
| 19    | Financeiro do dono           | Tela Financeiro: períodos, números, gráfico, por loja e por forma de pagamento; Baixar planilha (também em Pedidos)                                                                                                                                        |
| 20    | Comissões                    | Fechamentos por loja e mês, situações, Marcar como recebida e Desfazer; Configurações do dono; fechamentos na Loja (lado do dono); comissões na Visão geral; frase nos Termos                                                                              |
| 21    | Lançamentos                  | Entradas e saídas, saldo, gráfico de 6 meses, planilha e lançamentos de exemplo                                                                                                                                                                            |
| 22    | Painel da loja no computador | Moldura nova (menu lateral; barra de baixo no celular); quadro de pedidos; Pedido em duas colunas; Configurações da loja; Formas de pagamento (com o efeito no app do cliente); som de pedido novo                                                         |
| 23    | Financeiro da loja           | Períodos, números, gráfico, por forma de pagamento, por entregador e comissão da Zupt, com Pagar com Pix e Avisar que paguei                                                                                                                               |
| 24    | Impressora térmica           | Tela Impressora; comanda de 58 e 80 mm; janela de impressão e ligar direto; Imprimir teste; Imprimir pedido; Imprimir ao aceitar                                                                                                                           |
| 25    | Revisão final 3              | Todos os fluxos (F1 a F21); todos os botões das 55 telas; nenhum "Em breve"; palavras e cores; celular (360 e 320 px), computador (1366 e 1920 px) e app instalado; testes e build                                                                         |

**O que consultar em cada etapa** (ler tudo antes de começar e conferir tudo no fim):

| Etapa | Telas (seções 5, 7, 14.3 e 14.7)          | Regras (seções 8 e 14.8)                                                 | Fluxos                |
| ----- | ----------------------------------------- | ------------------------------------------------------------------------ | --------------------- |
| 16    | 9, 14, 17 a 20, 24 a 32, 34 a 39, 40 a 49 | Contas das três áreas; Lojas com dono; Dono da Zupt; Excluir minha conta | F2, F5, F11, F14, F15 |
| 17    | 1, 13, 26, 43                             | Data completa do pedido; Pedidos de exemplo da operação; Pedido          | F1, F2                |
| 18    | 40 a 45, 49                               | Desenho no computador (14.4); Períodos; Situação da loja; Problemas      | F11, F12, F16         |
| 19    | 40, 43, 50                                | Financeiro; Períodos; Planilha                                           | F17                   |
| 20    | 34, 40, 42, 51, 52                        | Comissões — fechamentos; Planilha                                        | F18                   |
| 21    | 53                                        | Lançamentos; Planilha                                                    | F19                   |
| 22    | 5, 6, 24 a 32, 36 a 39, 46 a 48, 54       | Desenho no computador; Formas de pagamento da loja; Som de pedido novo   | F2, F6, F9, F20       |
| 23    | 32, 51                                    | Financeiro; Comissões — fechamentos                                      | F18                   |
| 24    | 27, 31, 55                                | Impressora térmica                                                       | F21                   |
| 25    | Todas (1 a 55)                            | Todas                                                                    | F1 a F21              |

### 14.10 Testes da versão 4

- **Automáticos** (`bun run test`), além dos que já existem: contas separadas das três áreas; lojista vê só as suas lojas; e-mail do dono; data completa e pedidos antigos; pedidos de exemplo (sempre os mesmos, números, só da loja e do dono); períodos; números do financeiro (por loja, por forma, ticket médio, cancelados); fechamentos e situações; recebimento e desfazer; lançamentos e saldo; planilha; formas de pagamento aceitas; comanda (texto, largura, sem o código de entrega, sem acentos e os comandos da impressora); as 55 telas abrem.
- **Build** (`bun run build`) sempre passando.
- **No navegador**: cada tela da etapa no celular (360 px e 320 px) e, nos painéis, no computador (1366 px e 1920 px).
- **Pelo dono**: o checklist de cada etapa traz o passo a passo "Como testar" (no celular e no computador). A impressora da Etapa 24 é testada pelo dono com a impressora da loja.

### 14.11 O que muda nas seções anteriores

| Onde              | O que muda                                                                                                                                                                                                                                                                                                                                                            |
| ----------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Seção 1, regra 10 | "Celular primeiro" e a largura de 480 px valem para o app do cliente; o Painel da loja e o Painel da Zupt seguem a seção 14.4                                                                                                                                                                                                                                         |
| Seção 2           | Três áreas separadas, cada uma com a sua conta (14.2); cada lojista vê só as suas lojas                                                                                                                                                                                                                                                                               |
| Seções 3 e 3.1    | A largura de celular (480 px) e a barra de baixo do Painel da Zupt valem só no celular; no computador, os dois painéis seguem a seção 14.4. O Painel da Zupt troca a barra de baixo pelo botão Menu                                                                                                                                                                   |
| Seção 4           | Painel da loja e Painel da Zupt passam a ser áreas separadas do app do cliente, cada uma com a sua conta (14.2); entram as palavras de 14.5                                                                                                                                                                                                                           |
| Seção 5           | 55 telas (14.3)                                                                                                                                                                                                                                                                                                                                                       |
| Seção 6           | F2 e F6: o Painel da loja pede a conta de loja; F5: cada área tem o seu Entrar; F8: "Recomeçar" também nas Configurações do dono; F11 e F12: o dono entra pelo `/admin`                                                                                                                                                                                               |
| Seção 7           | Telas 1, 5, 6, 9, 13, 14, 17 a 20, 24 a 27, 31, 32, 34, 35 e 40 a 45, como em 14.7                                                                                                                                                                                                                                                                                    |
| Seção 8           | "Onde os dados ficam" (três contas), "Dados de exemplo iniciais" (conta de loja e pedidos de outros clientes), "Pedido" (data completa), "Vendas" (vira Financeiro da loja), "Dono da Zupt" (o Perfil não mostra mais o Painel da Zupt e o e-mail do dono não compra no app), "Excluir minha conta" (aparece em toda conta de cliente; as lojas são da conta de loja) |
| Seção 9           | As Etapas 16 a 25 e a tabela "O que consultar" delas estão em 14.9                                                                                                                                                                                                                                                                                                    |
| Seção 10          | Ganha os testes de 14.10 (também no computador: 1366 e 1920 px)                                                                                                                                                                                                                                                                                                       |
| Seção 11          | Ganha: cobrança da comissão de verdade (Pix automático, boleto ou nota fiscal); aviso de pedido novo com o painel fechado (push); impressão pela internet, sem um aparelho da loja ligado na impressora                                                                                                                                                               |
| Seção 12          | "Vendas por período (hoje, semana, mês) no Painel da loja e no Painel da Zupt" sai das ideias: entra nas Etapas 19 e 23. Entram três ideias novas (veja a seção 12)                                                                                                                                                                                                   |

---

## 15. Versão 5 — app do entregador, ganhos e avaliações (Etapas 26 a 31)

Pedido do dono em 20/12/2026: um aplicativo para o entregador saber as entregas "que já está liberado", com aviso ("às vezes tem mototáxi que fica fora do restaurante esperando, aí o próprio aplicativo avisa"); abrir o endereço "no Google Maps [...] facinho" e "dá a opção" do Waze; "vincular lojas para ele pegar entrega de vários lugares"; "a avaliação do app do cliente final para o [...] entregador" e "a avaliação da loja", "algo bem completo"; "um aplicativo nativo, com barra de menu na parte de baixo"; "o controle de quanto que ele ganhou, de que loja que ele ganhou, quanto que ele tem de recebido de loja"; e, quando a loja marcar como pago, "já fica marcado automático lá no aplicativo do entregador". A análise está em [`analise-entregador.md`](analise-entregador.md); o dono aprovou "com as recomendações" em 20/12/2026.

**A partir da Etapa 26, esta seção manda.** Onde ela muda alguma coisa das seções 1 a 14, vale o que está aqui (a lista do que muda está em 15.11). O que não está aqui nem nas seções anteriores **não é feito**. Continua **sem banco de dados**: tudo funciona e é testado num aparelho só.

### 15.1 Decisões aprovadas (20/12/2026)

| #   | Assunto                           | Decisão                                                                                                                    |
| --- | --------------------------------- | -------------------------------------------------------------------------------------------------------------------------- |
| 1   | Como o entregador entra numa loja | A loja convida pelo celular **e** o entregador pede para entrar (a loja aprova). "Entregador livre da cidade" só com banco |
| 2   | Pedidos de uma vez                | Sem limite                                                                                                                 |
| 3   | Quando a loja paga o entregador   | Quando a loja quiser; "Marcar como pago" paga tudo o que falta pagar até aquele momento                                    |
| 4   | Dinheiro recebido do cliente      | Só um lembrete do valor; o app não desconta nada sozinho                                                                   |
| 5   | Loja com entrega grátis           | A loja informa quanto paga ao entregador por entrega                                                                       |
| 6   | Comentário escrito                | Só para a loja; o entregador recebe só estrelas e botões                                                                   |
| 7   | Prazo e nota                      | Avaliar até 7 dias depois do dia da entrega; a nota aparece com 5 avaliações                                               |
| 8   | App nativo                        | Agora, app do entregador instalável pelo navegador ("Zupt Entregador"); Play Store só depois do banco, com o mesmo código  |

Também aprovadas: a etapa "Pronto para retirar" entra sempre entre Preparando e Saiu para entrega; "Abrir no mapa" (só abre o Google Maps ou o Waze) e o app do entregador passam a ser permitidos; "Quero fazer entregas" no Perfil; a tela Avaliar com loja e entregador; loja nova com nota só a partir de 5 avaliações; prazo de 7 dias também para os pedidos de exemplo; o pedido guarda bairro, cidade e ponto de referência; e as sugestões da seção 13 da análise.

### 15.2 As quatro áreas

| Área                  | Quem usa                                          | Por onde entra                                                       | Conta de teste                          | Tela                                                                |
| --------------------- | ------------------------------------------------- | -------------------------------------------------------------------- | --------------------------------------- | ------------------------------------------------------------------- |
| App do cliente        | Quem compra                                       | `/`                                                                  | marina@exemplo.com (o app já abre nela) | Celular (até 480 px), como hoje                                     |
| Painel da loja        | O dono da loja                                    | `/painel`                                                            | loja@exemplo.com                        | Celular e computador, como hoje                                     |
| Painel da Zupt        | O dono da Zupt                                    | `/admin`                                                             | dono@exemplo.com                        | Computador em tela cheia, como hoje                                 |
| **App do entregador** | Quem entrega (motoboy, mototáxi, de bicicleta...) | `/entregador` (no app do cliente: Perfil → **Quero fazer entregas**) | entregador@exemplo.com (Rafael)         | Celular (até 480 px), com barra embaixo; instalável separado (15.8) |

- Cada área tem **a sua conta, o seu Entrar e o seu Sair**; entrar ou sair de uma não mexe nas outras. No mesmo aparelho dá para estar nas quatro ao mesmo tempo.
- Atalhos entre áreas, além dos de 14.2: **Quero fazer entregas** (Perfil do app → app do entregador) e **Ir para o app de compras** (Entrar e Conta do entregador → Início do app).
- O app do entregador é de celular: no computador, a coluna de celular no meio da tela, como o app do cliente. Usa as mesmas peças das outras telas (cabeçalho, cartões, campos, janelas, botões e etiquetas) e só os tokens de cor.

### 15.3 Mapa das telas da versão 5 (lista fechada: 66 telas)

As 55 telas de 14.3 continuam, com as mudanças desta seção. Entram 11 telas novas:

| #   | Tela                      | Endereço                      | Área              | Etapa  |
| --- | ------------------------- | ----------------------------- | ----------------- | ------ |
| 56  | Entrar (entregador)       | `/entregador/entrar`          | App do entregador | 26     |
| 57  | Criar conta de entregador | `/entregador/criar-conta`     | App do entregador | 26     |
| 58  | Entregas                  | `/entregador`                 | App do entregador | 26, 27 |
| 59  | Entrega                   | `/entregador/entrega/:numero` | App do entregador | 27, 28 |
| 60  | Ganhos                    | `/entregador/ganhos`          | App do entregador | 29     |
| 61  | Ganhos da loja            | `/entregador/ganhos/:loja`    | App do entregador | 29     |
| 62  | Lojas (entregador)        | `/entregador/lojas`           | App do entregador | 26     |
| 63  | Procurar loja             | `/entregador/lojas/procurar`  | App do entregador | 26     |
| 64  | Conta (entregador)        | `/entregador/conta`           | App do entregador | 26, 30 |
| 65  | Pagar entregadores        | `/painel/:loja/entregadores`  | Painel da loja    | 29     |
| 66  | Avaliações (dono)         | `/admin/avaliacoes`           | Painel da Zupt    | 30     |
| 67  | Cobrança da loja          | `/admin/lojas/:loja/cobranca` | Painel da Zupt    | 42     |
| 68  | WhatsApp automático       | `/painel/:loja/whatsapp`      | Painel da loja    | 43     |
| 69  | Clientes bloqueados       | `/painel/:loja/bloqueados`    | Painel da loja    | P64    |
| 70  | Bloqueados (dono)         | `/admin/bloqueados`           | Painel da Zupt    | P65    |

Telas que mudam (os botões estão em 15.7):

- Etapa 26: 14, 34, 35 e 39.
- Etapa 27: 9, 26, 27, 39 (Disponível agora), 43 e 44.
- Etapa 28: 5 e 8 só nas regras (o pedido guarda o endereço completo; as telas não mudam), 27 e 44 (endereço completo).
- Etapa 29: 32 e 39.
- Etapa 30: 9, 10, 11, 27, 33, 34, 35, 39 (a nota), 44 e o menu do Painel da Zupt.

### 15.4 Desenho do app do entregador

- **Moldura**: cabeçalho com o título da tela (como nas telas do app do cliente) e **barra embaixo** com 4 opções, ícone e nome: **Entregas** (bolinha `primary` com o número de pedidos para pegar), **Ganhos**, **Lojas** (bolinha com o número de convites) e **Conta**. A opção aberta fica destacada como na barra do app do cliente.
- **Cartões** arredondados `card`, um por entrega, com o botão principal grande (pelo menos 44 px) embaixo. Uma ação principal por tela.
- **Etiquetas** das etapas: as mesmas do app (seção 3.1), com a nova "Pronto para retirar".
- **Faixas** (ativar o aviso, chamado novo): as mesmas peças da faixa "Toque para ativar o som de pedido novo" do Painel da loja.
- **Cores, fonte e logo**: só os tokens de sempre (regra de ouro 3). Nenhuma cor nova, nenhum ícone de app novo.

### 15.5 Palavras novas (versão 5)

| Palavra                   | Significado                                                                           |
| ------------------------- | ------------------------------------------------------------------------------------- |
| App do entregador         | A área de quem entrega, com conta própria                                             |
| Conta de entregador       | A conta usada só no app do entregador                                                 |
| Pronto para retirar       | A loja terminou o pedido; esperando o entregador buscar                               |
| Chamar                    | A loja avisa os entregadores (todos os disponíveis ou um) de que o pedido está pronto |
| Para pegar                | Os pedidos prontos esperando entregador, na lista do entregador                       |
| Peguei o pedido           | O entregador pegou o pedido na loja: o pedido sai para entrega com o nome dele        |
| Comigo                    | As entregas que estão com o entregador agora                                          |
| Disponível / Indisponível | Se o entregador está trabalhando agora (só quem está Disponível é chamado)            |
| Loja vinculada            | Loja em que o entregador trabalha pelo app (os dois aceitaram)                        |
| Convite                   | A loja chamou o entregador para trabalhar com ela pelo app                            |
| No app / Sem app          | Entregador da loja que usa / que não usa o app do entregador                          |
| Ganhos                    | O que o entregador ganhou com as entregas                                             |
| A receber                 | O que a loja ainda não pagou ao entregador (visto pelo entregador)                    |
| Recebido                  | O que a loja já pagou ao entregador                                                   |
| Falta pagar               | O "A receber" visto pela loja (não é o "A pagar" da comissão)                         |
| Pagamento ao entregador   | Quando a loja marca como pago o que devia ao entregador                               |
| Valor por entrega         | Quanto a loja com entrega grátis paga ao entregador por entrega                       |
| Avaliação tirada          | Avaliação que o dono da Zupt tirou; não conta na nota e não aparece                   |

Muda o sentido de uma palavra da seção 4: **Entregue** = a loja **ou o entregador** confirmou a entrega com o código.

### 15.6 Fluxos novos

**F22 — Entregador pelo convite (Etapa 26).** Painel da loja → Configurações da loja → Entrega e entregadores → Adicionar entregador (nome e celular) → "Convite enviado" (se já existe conta com esse celular) ou "Sem app". App: Perfil → Quero fazer entregas → Criar conta de entregador com esse celular → Lojas → Convites → Aceitar → a loja vê "No app".

**F23 — Pedir para entrar (Etapa 26).** App do entregador → Lojas → Pedir para entrar numa loja → Procurar loja → Pedir para entregar → "Aguardando a loja" → Painel da loja → Entrega e entregadores → Pedidos para entregar → Aprovar → a loja aparece em Minhas lojas.

**F24 — Pedido pronto (Etapa 27).** Painel da loja: pedido em Preparando → Pronto para retirar → Chamar quem? → Confirmar → app do entregador (Disponível e aberto): toca, vibra e mostra a faixa → Para pegar → Peguei o pedido → Saiu para entrega com o nome dele, para a loja e para o cliente; o pedido some da lista dos outros. Sem entregador no app: a loja toca em Saiu para entrega e escolhe o nome, como hoje.

**F25 — Entrega na rua (Etapa 28).** Comigo → Entrega → Abrir no mapa → Google Maps ou Waze → Cheguei → cobrar e levar o troco → Confirmar entrega com o código que o cliente fala → Entregue nos três lados.

**F26 — Pagar o entregador (Etapa 29).** Painel da loja → Financeiro da loja → Pagar entregadores → Marcar como pago (Pix ou Dinheiro) → no app do entregador, Ganhos: o valor sai de "A receber" e entra em "Recebido". Desfazer pagamento volta tudo.

**F27 — Avaliações (Etapa 30).** Cliente: pedido entregue → Avaliar → loja e entregador → Enviar. Loja: pedido entregue → Avaliar o entregador. Entregador: entrega feita → Avaliar a loja. Dono: Avaliações → Tirar avaliação → Devolver.

**F28 — Quatro áreas no mesmo aparelho (Etapas 26 a 31).** Quatro abas no mesmo navegador: o app na conta da Marina faz o pedido; o Painel da loja (`loja@exemplo.com`) aceita, prepara e chama; o app do entregador (`entregador@exemplo.com`) pega, chega e confirma com o código; o Painel da Zupt (`dono@exemplo.com`) vê o pedido e as avaliações. O que muda numa aba aparece nas outras. **A partir da Etapa 52 (17.11):** também em quatro aparelhos diferentes.

### 15.7 Mapa de botões (telas novas e telas que mudam)

**App do entregador — o que vale em todas as telas (Etapa 26)**

| Item          | O que faz                                                                                                     |
| ------------- | ------------------------------------------------------------------------------------------------------------- |
| Fora da conta | Toda tela do app do entregador abre o Entrar (entregador); entrando, volta para a tela que estava abrindo     |
| Barra embaixo | Entregas, Ganhos, Lojas e Conta (15.4). Ganhos entra na Etapa 29; até lá, a barra tem Entregas, Lojas e Conta |
| Título da aba | Com entregas para pegar, o número entre parênteses na frente, por exemplo "(1) Entregas" (Etapa 27)           |

**Tela 56 — Entrar (entregador) 🆕 (Etapa 26)**

| Botão                     | O que faz                                                                                                                                                                                                                                       |
| ------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Topo                      | Logo, "App do entregador" e a frase "Pegue as entregas das lojas onde você trabalha."                                                                                                                                                           |
| E-mail / Senha / olho     | Como no Entrar do cliente                                                                                                                                                                                                                       |
| Esqueci a senha           | Abre Esqueci a senha, que volta para cá                                                                                                                                                                                                         |
| Entrar                    | Confere o e-mail e a senha (as mesmas regras) e entra na conta de entregador daquele e-mail; abre Entregas (ou a tela de onde veio). E-mail sem conta de entregador: "Este e-mail ainda não tem conta de entregador. Toque em Criar conta."     |
| Criar conta de entregador | Abre a tela 57                                                                                                                                                                                                                                  |
| Para testar               | Quadro: "Para testar: entregador@exemplo.com e qualquer senha com 6 letras ou mais."                                                                                                                                                            |
| E-mail do dono            | "Este e-mail é do Painel da Zupt."                                                                                                                                                                                                              |
| Ir para o app de compras  | Link no pé da tela: abre o Início do app do cliente                                                                                                                                                                                             |
| Entrar com Google         | Só com o Google ligado no banco (7.165), com a frase dos Termos de uso e da Política de privacidade embaixo. Quem já é entregador entra; conta nova abre "Falta pouco" (Nome e Celular, "Criar conta de entregador" e "Entrar com outra conta") |

**Tela 57 — Criar conta de entregador 🆕 (Etapa 26)**

| Botão                                                    | O que faz                                                                                                          |
| -------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------ |
| Nome / Celular / E-mail / Senha                          | As mesmas conferências do Criar conta do cliente. O celular é obrigatório: "As lojas acham você por este celular." |
| Li e aceito os Termos de uso e a Política de privacidade | Caixinha obrigatória; os nomes abrem as telas 34 e 35 e o Voltar delas volta para cá                               |
| Criar conta de entregador                                | Cria a conta, entra e abre Entregas. Se alguma loja já tinha esse celular na lista, o convite aparece em Lojas     |
| Entrar                                                   | Abre a tela 56                                                                                                     |
| E-mail ou celular que já tem conta                       | "Este e-mail já tem conta. Toque em Entrar." / "Este celular já tem conta de entregador. Toque em Entrar."         |
| E-mail do dono                                           | "Este e-mail é do Painel da Zupt."                                                                                 |

**Tela 58 — Entregas 🆕 (Etapas 26 e 27)**

| Botão                     | O que faz                                                                                                                                                                                                                         | Etapa |
| ------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----- |
| Sem loja vinculada        | "Você ainda não trabalha com nenhuma loja pelo app." com o botão Ver lojas (abre a tela 62)                                                                                                                                       | 26    |
| Olá                       | "Olá, [primeiro nome]" no topo                                                                                                                                                                                                    | 26    |
| Disponível / Indisponível | Interruptor no topo (15.8)                                                                                                                                                                                                        | 27    |
| Ativar o aviso            | Faixa "Toque para ativar o aviso de entrega", enquanto ainda não houve nenhum toque nesta abertura; qualquer toque ativa e a faixa some                                                                                           | 27    |
| Para pegar / Comigo       | Abas com a contagem                                                                                                                                                                                                               | 27    |
| Cartão de "Para pegar"    | Loja e bairro da loja, "Pedido 1043", bairro do cliente, "Você ganha R$ 4,90", forma de pagamento e valor a cobrar (com dinheiro: "cobrar R$ 41,70 e levar R$ 8,30 de troco") e "Pronto há 3 min". Tocar no cartão abre a tela 59 | 27    |
| Peguei o pedido           | No cartão: pega a entrega (15.8) e abre a tela 59. Se outro já pegou: "Outro entregador já pegou este pedido."                                                                                                                    | 27    |
| Abrir a loja no mapa      | No cartão: abre a janela do mapa com o endereço da loja (Etapa 28)                                                                                                                                                                | 28    |
| Cartão de "Comigo"        | Loja, pedido, etapa (Saiu para entrega ou Chegou) e bairro do cliente; abre a tela 59                                                                                                                                             | 27    |
| Faixa de chamado          | Chegou entrega para pegar: "Pedido pronto na [loja]" com o botão Ver (abre a aba Para pegar)                                                                                                                                      | 27    |
| Silenciar                 | Com o aviso tocando: para o som até chegar outro chamado                                                                                                                                                                          | 27    |
| Vazio                     | Para pegar: "Nenhuma entrega para pegar agora. Quando uma loja chamar, o celular toca." Comigo: "Nenhuma entrega com você agora." Indisponível: "Você está indisponível. Ligue o Disponível para receber chamados."               | 27    |

**Tela 59 — Entrega 🆕 (Etapas 27 e 28)**

| Botão             | O que faz                                                                                                                                                                        | Etapa |
| ----------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----- |
| Voltar            | Volta para Entregas                                                                                                                                                              | 27    |
| Topo              | "Pedido 1043", nome da loja e a etiqueta da etapa                                                                                                                                | 27    |
| Loja              | Endereço da loja, **Abrir no mapa** e **Ligar para a loja** (janela com o celular e "Ligar")                                                                                     | 28    |
| Cliente           | Antes de pegar: só o bairro e "O endereço aparece quando você pegar o pedido." Depois: nome, endereço completo, ponto de referência, **Abrir no mapa**, **Ligar** e **WhatsApp** | 28    |
| Abrir no mapa     | Janela "Abrir com" com **Google Maps**, **Waze** e Cancelar; abre o aplicativo escolhido com o endereço e a rota (15.8)                                                          | 28    |
| WhatsApp          | Abre o WhatsApp com o celular do cliente e a mensagem "Olá! Sou o [nome], entregador do seu pedido da [loja]."                                                                   | 28    |
| Cobrar na entrega | Valor a cobrar, forma de pagamento, troco a levar e, na conta rachada, "Já pago no Pix: R$ …" (as mesmas contas da comanda)                                                      | 28    |
| Você ganha        | O valor desta entrega (15.8)                                                                                                                                                     | 27    |
| Peguei o pedido   | Em Pronto para retirar, se ele foi chamado: pega a entrega                                                                                                                       | 27    |
| Cheguei           | Em Saiu para entrega com ele: → Chegou (o cliente recebe o aviso "[nome] chegou")                                                                                                | 28    |
| Confirmar entrega | Em Chegou: janela com o campo dos 4 números; código certo → Entregue; errado: "O código não confere."                                                                            | 28    |
| Entrega feita     | "Entrega feita! Você ganhou R$ 4,90", **Avaliar a loja** (Etapa 30) e **Voltar para Entregas**. Depois de entregue, a tela mostra só a loja, o dia, o bairro e o valor           | 28    |
| Pedido de outro   | Pedido que ele não pegou e para o qual não foi chamado: "Entrega não encontrada" com Voltar para Entregas                                                                        | 27    |

**Tela 60 — Ganhos 🆕 (Etapa 29)**

| Botão                | O que faz                                                                                                                            |
| -------------------- | ------------------------------------------------------------------------------------------------------------------------------------ |
| Período              | Hoje (começa nele), 7 dias, Este mês e Mês passado (as regras de período de 14.8)                                                    |
| Números              | **Ganhou** e **Entregas** (do período), **Recebido** (pagamentos do período) e **A receber** (tudo o que as lojas ainda não pagaram) |
| Por loja             | Cada loja com entregas e ganhou (do período), a receber e recebido; tocar abre a tela 61                                             |
| Dinheiro de clientes | Só em Hoje e se houver: "Dinheiro recebido de clientes hoje: R$ 85,40. Esse dinheiro é da loja."                                     |
| Vazio                | "Nenhuma entrega neste período."                                                                                                     |

**Tela 61 — Ganhos da loja 🆕 (Etapa 29)**

| Botão             | O que faz                                                                       |
| ----------------- | ------------------------------------------------------------------------------- |
| Voltar            | Volta para Ganhos                                                               |
| A receber         | O total e cada entrega ainda não paga (dia, pedido e valor)                     |
| Pagamentos        | Cada pagamento recebido: dia, forma (Pix ou Dinheiro), valor e quantas entregas |
| Ligar para a loja | Janela com o celular da loja e "Ligar"                                          |

**Tela 62 — Lojas (entregador) 🆕 (Etapa 26)**

| Botão                       | O que faz                                                                                                                                                                                                                                                     |
| --------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Convites                    | Cada loja que convidou, com **Aceitar** (vira loja vinculada) e **Recusar** (o convite some; na loja, o entregador volta a "Sem app")                                                                                                                         |
| Aviso do convite            | Polimento 62: no cartão de cada convite, entre a loja e os botões, num fundo creme: "Você entrega para a loja [nome], que te convidou, e não para a Zupt." O leitor de tela ouve o aviso junto do Aceitar. Em Minhas lojas e em Pedidos enviados, não aparece |
| Minhas lojas                | Nome, bairro e cidade de cada loja vinculada, com **Ligar para a loja**                                                                                                                                                                                       |
| Sair da loja                | Janela "Sair da [loja]?" (com o que falta receber, se houver: "A loja ainda vai te pagar R$ …") e Confirmar: desfaz o vínculo                                                                                                                                 |
| Pedidos enviados            | "Aguardando a loja", com **Cancelar pedido**. Recusado pela loja: o pedido some da lista e dá para pedir de novo                                                                                                                                              |
| Pedir para entrar numa loja | Abre a tela 63                                                                                                                                                                                                                                                |
| Vazio                       | "Você ainda não trabalha com nenhuma loja pelo app. Peça para entrar numa loja ou espere o convite."                                                                                                                                                          |

**Tela 63 — Procurar loja 🆕 (Etapa 26)**

| Botão               | O que faz                                                                                                                                                         |
| ------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Voltar              | Volta para Lojas                                                                                                                                                  |
| Buscar              | Filtra pelo nome da loja                                                                                                                                          |
| Lista               | As lojas que o cliente vê (aprovadas e com pelo menos um item), com logo, nome e bairro                                                                           |
| Pedir para entregar | Envia o pedido, mostra "Pedido enviado. Aguarde a loja aprovar." e volta para Lojas. Loja vinculada: "Você já trabalha aqui"; pedido já enviado: "Pedido enviado" |
| Vazio               | "Nenhuma loja com esse nome."                                                                                                                                     |

**Tela 64 — Conta (entregador) 🆕 (Etapas 26, 27 e 30)**

| Botão                    | O que faz                                                                                                                                         | Etapa |
| ------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------- | ----- |
| Nome / Celular / E-mail  | Campos com conferência (as mensagens da tela 57); embaixo do celular: "As lojas acham você por este celular."                                     | 26    |
| Salvar                   | Guarda; os vínculos continuam                                                                                                                     | 26    |
| Manter a tela ligada     | Interruptor (começa desligado): enquanto Disponível e com o app aberto, a tela do celular não apaga. Onde o celular não deixa, não aparece        | 27    |
| Sua nota                 | A nota (com 5 avaliações ou mais; antes: "Sua nota aparece depois de 5 avaliações.") e quantas vezes cada botão foi escolhido, sem dizer quem deu | 30    |
| Baixar o app             | Instala o "Zupt Entregador" (como o "Baixar o app" do Perfil do cliente); não aparece com o app já aberto pelo ícone                              | 26    |
| Termos de uso / Política | Abrem as telas 34 e 35                                                                                                                            | 26    |
| Ir para o app de compras | Abre o Início do app do cliente (a conta de entregador continua aberta)                                                                           | 26    |
| Sair                     | Sai só do app do entregador e abre a tela 56                                                                                                      | 26    |
| Excluir minha conta      | Janela "Excluir sua conta?" com o que acontece (15.8) e Excluir                                                                                   | 26    |

**Tela 65 — Pagar entregadores 🆕 (Painel da loja, Etapa 29)**

| Botão             | O que faz                                                                                                                                              |
| ----------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Voltar            | Volta para a tela de onde veio (Financeiro da loja ou Entrega e entregadores)                                                                          |
| Entregadores      | Cada entregador com valor a pagar, com ou sem app (também quem foi removido e ainda tem valor): **Falta pagar** R$ …, quantas entregas e "desde [dia]" |
| Ver entregas      | Mostra as entregas que faltam pagar (dia, pedido e valor)                                                                                              |
| Marcar como pago  | Janela com o entregador, o valor, a forma (Pix ou Dinheiro) e Confirmar: registra o pagamento de hoje                                                  |
| Pagamentos feitos | Dia, entregador, forma e valor de cada pagamento, com **Desfazer pagamento** (janela "Desfazer pagamento?")                                            |
| Vazio             | "Nenhum valor para pagar aos entregadores."                                                                                                            |
| Computador        | Tabela, como nas outras telas do painel (14.4)                                                                                                         |

**Tela 66 — Avaliações 🆕 (Painel da Zupt, Etapa 30)**

| Botão           | O que faz                                                                                                                           |
| --------------- | ----------------------------------------------------------------------------------------------------------------------------------- |
| Menu            | Opção **Avaliações**, depois de Problemas                                                                                           |
| Filtros         | Todas, Lojas, Entregadores, Notas baixas (1 e 2) e Tiradas, com a contagem                                                          |
| Tabela          | Dia, pedido, quem avaliou (Cliente, Loja ou Entregador), quem foi avaliado, nota, botões, comentário e situação (Visível ou Tirada) |
| Pedido          | Abre o Pedido (lado do dono)                                                                                                        |
| Tirar avaliação | Janela com os motivos ("Ofensiva", "Não tem a ver com o pedido", "Outro motivo" com texto) e Confirmar                              |
| Devolver        | Na avaliação tirada: volta a valer                                                                                                  |
| Vazio           | "Nenhuma avaliação."                                                                                                                |

**Telas que mudam**

| Tela                         | Botão                 | O que faz                                                                                                                                                                                                                                                                    | Etapa  |
| ---------------------------- | --------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------ |
| 9 — Acompanhar pedido        | Etapa do pedido       | Em Pronto para retirar: "O pedido está pronto. O entregador vai buscar." As 4 bolinhas e o "Chega às" continuam iguais. Não cria aviso novo                                                                                                                                  | 27     |
| 9 — Acompanhar pedido        | Avaliar               | Depois do prazo: "O prazo para avaliar acabou."                                                                                                                                                                                                                              | 30     |
| 10 — Resumo                  | Avaliação             | Mostra a nota da loja e a do entregador                                                                                                                                                                                                                                      | 30     |
| 11 — Avaliar                 | Loja                  | "Como foi a [loja]?": estrelas (obrigatório), botões rápidos (15.8) e comentário opcional                                                                                                                                                                                    | 30     |
| 11 — Avaliar                 | Entregador            | Só se o pedido teve entregador: "Como foi o [nome]?": estrelas e botões, opcional, sem comentário                                                                                                                                                                            | 30     |
| 11 — Avaliar                 | Nota baixa            | Com 1 ou 2 estrelas, só os botões de problema, e é preciso escolher um: "Escolha o que deu errado."                                                                                                                                                                          | 30     |
| 11 — Avaliar                 | Fora do prazo         | "O prazo para avaliar acabou." com Voltar para os pedidos                                                                                                                                                                                                                    | 30     |
| 14 — Perfil                  | Quero fazer entregas  | Linha nova, depois de "Quero vender no Zupt": abre Entregas; fora da conta de entregador, abre o Entrar (entregador)                                                                                                                                                         | 26     |
| 33 — Sobre a loja            | Avaliações            | A nota aparece com 5 avaliações ou mais; antes: "Nova no Zupt, ainda sem avaliações". Avaliação tirada não aparece                                                                                                                                                           | 30     |
| 34 — Termos de uso           | Tópicos               | Os textos de 15.8                                                                                                                                                                                                                                                            | 26, 30 |
| 35 — Política de privacidade | Tópicos               | Os textos de 15.8                                                                                                                                                                                                                                                            | 26, 30 |
| 26 — Pedidos da loja         | Em preparo            | Inclui Pronto para retirar, com a etiqueta "Esperando o entregador"                                                                                                                                                                                                          | 27     |
| 27 — Pedido (lado da loja)   | Pronto para retirar   | Em Preparando, no lugar de "Saiu para entrega": janela "Chamar quem?" com "Todos os disponíveis" e os entregadores no app que estão Disponíveis (com a nota, a partir da Etapa 30). Sem nenhum: "Nenhum entregador disponível no app agora." Confirmar → Pronto para retirar | 27     |
| 27 — Pedido (lado da loja)   | Chamado               | Em Pronto para retirar: "Chamado: todos os disponíveis" ou "Chamado: [nome]", com **Chamar de novo** (a mesma janela)                                                                                                                                                        | 27     |
| 27 — Pedido (lado da loja)   | Saiu para entrega     | Em Pronto para retirar: a janela de hoje, para escolher qualquer entregador da loja (com ou sem app)                                                                                                                                                                         | 27     |
| 27 — Pedido (lado da loja)   | Quem pegou            | "[nome] pegou o pedido às 19:20" quando foi pelo app do entregador                                                                                                                                                                                                           | 27     |
| 27 — Pedido (lado da loja)   | Endereço              | Endereço completo, com bairro, cidade e ponto de referência                                                                                                                                                                                                                  | 28     |
| 27 — Pedido (lado da loja)   | Avaliar o entregador  | No pedido entregue com entregador, até 7 dias: estrelas e os botões do entregador; depois de enviada, mostra a nota dada                                                                                                                                                     | 30     |
| 32 — Financeiro da loja      | Por entregador        | Mostra o que cada entregador ganhou (15.8) e o botão **Pagar entregadores** (abre a tela 65)                                                                                                                                                                                 | 29     |
| 39 — Entrega e entregadores  | Entregadores          | Cada um com "No app", "Sem app" ou "Convite enviado"; "Disponível agora" (Etapa 27); a nota (Etapa 30)                                                                                                                                                                       | 26     |
| 39 — Entrega e entregadores  | Adicionar entregador  | Como hoje; com celular de uma conta de entregador, envia o convite                                                                                                                                                                                                           | 26     |
| 39 — Entrega e entregadores  | Pedidos para entregar | Cada pedido com nome e celular, **Aprovar** e **Recusar**; Polimento 69: para aprovar, a caixinha "Conheço este entregador e me responsabilizo por ele."                                                                                                                     | 26     |
| 39 — Entrega e entregadores  | Remover               | Pergunta "Remover [nome]?"; com valor a pagar, avisa "Ainda falta pagar R$ … para [nome]." (o valor continua em Pagar entregadores)                                                                                                                                          | 26     |
| 39 — Entrega e entregadores  | Valor por entrega     | Só com a taxa de entrega R$ 0,00: campo "Quanto o entregador ganha por entrega" (obrigatório, maior que zero e até R$ 100,00)                                                                                                                                                | 29     |
| 39 — Entrega e entregadores  | Pagar entregadores    | Link que abre a tela 65                                                                                                                                                                                                                                                      | 29     |
| 43 — Pedidos (lado do dono)  | Em andamento          | Inclui Pronto para retirar, com a etiqueta nova                                                                                                                                                                                                                              | 27     |
| 44 — Pedido (lado do dono)   | Entregador            | Quem foi chamado e quem pegou; endereço completo (Etapa 28); a nota da loja, a do entregador e a que o entregador deu à loja (Etapa 30)                                                                                                                                      | 27     |

### 15.8 Regras de funcionamento (versão 5, sem banco de dados)

**Conta de entregador** (Etapa 26, regras em `src/lib/account.ts` e `src/lib/courier.ts`, com testes):

- Fica guardada no aparelho, separada das outras três. O app começa **fora da conta** no app do entregador.
- Entrar: aceita qualquer senha válida e entra na conta de entregador do e-mail digitado (feita neste aparelho, ou a de exemplo). E-mail sem conta: "Este e-mail ainda não tem conta de entregador. Toque em Criar conta."
- Criar conta: nome, celular com 11 números, e-mail, senha e o aceite. Um e-mail e um celular só podem ter uma conta de entregador. O e-mail do dono não entra.
- **Conta de exemplo**: Rafael, celular (35) 99812-3401 (o entregador de exemplo da Brasa do Bairro), e-mail `entregador@exemplo.com`. Começa vinculado à Brasa do Bairro e à Cantina da Nona (que ganha o Rafael na lista de entregadores), com um convite do Mercado Sol. Júlia e Carlos continuam "Sem app". O Rafael começa Disponível, com uma nota de exemplo de 4,9 em 48 avaliações.
- Sair: sai só do app do entregador. **Recomeçar com os dados de exemplo** volta as quatro áreas ao começo; o app do entregador fica fora da conta (quem tocou continua na área em que estava, como em 14.8).
- **Excluir minha conta** (LGPD): tira a conta, os vínculos, os convites e os pedidos para entregar. As entregas feitas e os pagamentos continuam nas lojas, com o nome, porque são o registro da loja; na loja, ele volta a "Sem app". Com valor a receber, a janela avisa: "Você ainda tem R$ … a receber de [loja]. Combine com a loja antes de excluir."

**Vínculo com as lojas** (Etapa 26):

- O elo é o celular. Adicionar entregador (tela 39) com o celular de uma conta de entregador cria o convite; sem conta, fica "Sem app" e, quando a conta for criada com esse celular, o convite aparece.
- Aceitar o convite ou ter o pedido para entregar aprovado vincula: a loja passa a ter o entregador (nome e celular da conta) na lista, como "No app".
- Sair da loja ou Remover desfaz o vínculo e tira o entregador da lista da loja. O que falta pagar continua para os dois até a loja marcar como pago.
- Sem limite de lojas por entregador e de entregadores por loja.

**Pronto para retirar e quem muda o pedido** (Etapa 27, regras em `src/lib/orders.ts`, com testes). A tabela "Mudanças permitidas" da seção 8 passa a ser:

| De                  | Para                               | Quem                                             |
| ------------------- | ---------------------------------- | ------------------------------------------------ |
| Aguardando a loja   | Aceito                             | Loja                                             |
| Aguardando a loja   | Recusado (com motivo)              | Loja                                             |
| Aguardando a loja   | Cancelado                          | Cliente                                          |
| Aceito              | Preparando                         | Loja                                             |
| Preparando          | Pronto para retirar                | Loja                                             |
| Pronto para retirar | Saiu para entrega (com entregador) | Loja (escolhe) ou Entregador ("Peguei o pedido") |
| Saiu para entrega   | Chegou                             | Loja ou o entregador do pedido ("Cheguei")       |
| Chegou              | Entregue (com o código certo)      | Loja ou o entregador do pedido                   |

- O horário de cada etapa é guardado, também o do Pronto. Pedidos que estavam em Preparando continuam lá e passam pelo Pronto; os que já saíram não mudam.
- **Chamar**: "Todos os disponíveis" = os entregadores vinculados à loja que estão Disponíveis (quem ficar Disponível depois também vê); ou um entregador vinculado e Disponível. Chamar de novo troca quem foi chamado. Pronto sem ninguém no app: fica "Chamado: ninguém no app", e a loja usa Saiu para entrega.
- **Peguei o pedido**: só vale com o pedido ainda em Pronto para retirar, com o entregador chamado, vinculado e Disponível. Leva o pedido para Saiu para entrega com o nome e o celular da conta. Quem pega primeiro leva.
- **Avisos ao cliente**: o Pronto não cria aviso. Cheguei e Confirmar entrega criam os mesmos avisos de quando a loja faz.

**Entregas, Disponível e o aviso** (Etapa 27, regras em `src/lib/courier.ts`, com testes):

- Para pegar: pedidos em Pronto para retirar em que ele foi chamado, das lojas vinculadas, com ele Disponível; o pronto há mais tempo primeiro.
- Comigo: pedidos em Saiu para entrega ou Chegou com o celular dele.
- Disponível: começa ligado na primeira entrada e o app lembra a escolha. Indisponível não é chamado e não vê Para pegar; continua vendo Comigo.
- Sem limite de entregas ao mesmo tempo.
- **Aviso**: com o app do entregador aberto (em qualquer tela dele), Disponível e com entrega em Para pegar, toca um aviso curto a cada 10 segundos (som feito pelo app, como o da loja) e vibra onde o celular deixa (Android), até não haver mais entrega para pegar. Silenciar para até chegar outro chamado. O celular só deixa tocar depois do primeiro toque: por isso a faixa "Toque para ativar o aviso de entrega".
- Com a tela apagada ou o app fechado, não toca. Manter a tela ligada (tela 64) ajuda enquanto o app está aberto. **A partir da Etapa 54 (17.13):** chega um aviso no celular ("Pedido pronto"), se ele deixou o celular mandar avisos.

**Endereço completo e Abrir no mapa** (Etapa 28, regras em `src/lib/maps.ts`, com testes):

- Ao fazer o pedido, ele guarda (congelado) rua, número, complemento, bairro, cidade e ponto de referência do endereço escolhido. Os pedidos de antes guardam só o que tinham. Os pedidos de exemplo ganham bairro e cidade (os dos outros clientes, um bairro de Pouso Alegre).
- O endereço que vai para o mapa: rua, número, bairro, cidade e "Brasil" (o complemento e o ponto de referência aparecem só na tela).
- Google Maps: `https://www.google.com/maps/dir/?api=1&destination=<endereço>&dir_action=navigate`. Waze: `https://waze.com/ul?q=<endereço>&navigate=yes`. WhatsApp: `https://wa.me/55<DDD><número>?text=<mensagem>`. Ligar: `tel:`.
- O Zupt não mostra mapa e não usa o GPS: só abre o aplicativo que o entregador escolheu. O Waze pode mostrar uma lista para escolher o endereço certo.

**O que o entregador vê do cliente** (Etapa 28, LGPD):

- Antes de pegar: só o bairro. Depois de pegar e até entregar: nome, celular, endereço completo e ponto de referência. Depois de entregue: só a loja, o dia, o bairro e o valor.
- A conversa do app continua só entre a loja e o cliente.

**Cobrar na entrega** (Etapa 28): o entregador vê o valor a cobrar na entrega, a forma, o troco e o "Já pago no Pix" pelas mesmas regras da comanda (`chargeAtDelivery` e o troco de hoje). Quem recebe o quê não muda.

**Ganhos e pagamentos** (Etapa 29, regras em `src/lib/courier.ts`, com testes, dinheiro sempre em centavos):

- **Valor da entrega para o entregador**: a taxa de entrega do pedido; se a taxa é R$ 0,00, o valor por entrega da loja (tela 39). Fica congelado no pedido quando ele sai para entrega. Exemplo: a Cantina da Nona paga R$ 5,00 por entrega.
- Contam só os pedidos Entregue com o celular do entregador. Os períodos são os de 14.8, pelo dia em que o pedido foi feito.
- **A receber** de uma loja = as entregas dele naquela loja que não estão em nenhum pagamento. **Recebido** = a soma dos pagamentos.
- **Marcar como pago**: cria um pagamento com a loja, o entregador (nome e celular), as entregas que faltavam pagar, o valor (a soma delas), a forma (Pix ou Dinheiro) e o dia de hoje. Um pagamento nunca é editado. **Desfazer pagamento** apaga o pagamento, e as entregas voltam a faltar pagar.
- Entregador sem app: a loja controla do mesmo jeito, pelo celular.
- Financeiro da loja, "Por entregador": entregas e o valor que cada entregador ganhou no período (o número "Taxas de entrega (do entregador)" continua sendo a soma das taxas cobradas dos clientes).
- **Dinheiro de clientes**: a soma do valor cobrado na entrega dos pedidos dele entregues hoje com "Dinheiro na entrega". Só lembrete.
- **Exemplo**: nos 90 dias dos pedidos de exemplo, cada loja pagou o seu entregador toda segunda-feira, por Pix, as entregas da semana anterior (segunda a domingo); as entregas da semana atual faltam pagar.
- Sem banco, o "Recebido" aparece na hora nas outras abas do mesmo aparelho; em outro celular, só com banco.

**Avaliações** (Etapa 30, regras em `src/lib/ratings.ts`, com testes):

- **Cliente → loja**: estrelas de 1 a 5 (obrigatório), botões e comentário opcional (com comentário, aparece em Sobre a loja, como hoje). **Cliente → entregador** (pedido com entregador): estrelas e botões, opcional, sem comentário.
- **Loja → entregador**: no pedido entregue, estrelas e botões do entregador. **Entregador → loja**: depois de entregar, estrelas e botões da loja para entregador, opcional; **só a Zupt vê**.
- Botões:

| Para quem                            | Bons                                      | Problemas                                                 |
| ------------------------------------ | ----------------------------------------- | --------------------------------------------------------- |
| Entregador (do cliente e da loja)    | Rápido, Educado, Cuidadoso com o pedido   | Atrasou, Pedido amassado, Foi grosso                      |
| Loja de comida (do cliente)          | Comida boa, Pedido certo, Bem embalado    | Veio frio, Veio faltando, Veio errado                     |
| Mercado, farmácia e pet (do cliente) | Pedido certo, Bem embalado, Boa qualidade | Veio faltando, Veio errado, Produto com problema          |
| Loja (do entregador)                 | Pedido pronto na hora, Bem embalado       | Demorou para ficar pronto, Mal embalado, Fui mal atendido |

- Nota de 1 ou 2: só os botões de problema, e pelo menos um. Nota de 3 a 5: todos os botões, nenhum obrigatório.
- Cada avaliação: uma vez por pedido, por quem pode dar (o cliente da conta que fez o pedido, a loja do pedido, o entregador do pedido), até 7 dias depois do dia da entrega (o próprio dia conta como o dia 0). Os pedidos de exemplo seguem a mesma regra.
- **Nota da loja**: como hoje (avaliações de exemplo + as do app), sem as tiradas; aparece com 5 avaliações ou mais. **Nota do entregador**: a média das notas dos clientes e das lojas (com a nota de exemplo do Rafael), sem as tiradas; aparece com 5 ou mais. O entregador vê a nota e a contagem de cada botão, sem saber quem deu nem em qual pedido; as lojas vinculadas veem a nota em Entrega e entregadores e na janela Chamar quem?.
- Pedidos guardados antes da Etapa 30: a nota antiga vale como a nota da loja (sem botões).
- **Tirar avaliação** (dono): com motivo; sai das notas, de Sobre a loja e da contagem do entregador. Devolver volta tudo.

**App instalável do entregador** (Etapa 26):

- Um segundo manifesto, `/entregador.webmanifest`, com nome "Zupt Entregador", abre em `/entregador` e vale só para as telas do app do entregador; os mesmos ícones e a mesma abertura do Zupt (nenhum desenho novo). As telas do app do entregador usam esse manifesto; as outras, o de hoje.
- No Android, o "Zupt Entregador" e o "Zupt" podem ficar instalados lado a lado. Se o celular não deixar instalar os dois, vale um só ícone, e cada área abre pelo seu endereço (anotar no checklist).
- Tela inteira, sempre a versão mais nova, como o app de hoje (seção 8).

**Termos de uso e Política de privacidade** (Etapas 26 e 30), com os mesmos avisos de texto provisório:

- Termos, tópico 2 (Sua conta), ganha: "A conta de entregador também pode ser excluída quando você quiser, em Conta." Novo tópico depois do 5, **Entregadores**: "O entregador combina o trabalho e o pagamento direto com cada loja. A Zupt não contrata nem paga o entregador e não fica com parte da taxa de entrega: o app só organiza os chamados, as entregas e os valores." **Polimento 60 (7.102):** o tópico ganha, depois dessa frase, "A loja escolhe e convida os seus entregadores e é a única responsável por conhecê-los e conferir quem são. A Zupt não confere documentos nem responde pelos entregadores.", e a versão dos textos passa a 2026-12-26 (os tópicos seguintes passam um número para baixo). Etapa 30, no tópico de Problemas: "As avaliações ficam no app; a Zupt pode tirar uma avaliação ofensiva ou que não tem a ver com o pedido."
- Privacidade, tópico 1, ganha: "Dos entregadores: nome, celular, e-mail, entregas, ganhos, pagamentos, avaliações e se está disponível." Tópico 3 (Quem vê) ganha: "O entregador vê o seu nome, celular e endereço só depois de pegar o seu pedido e até entregá-lo." Etapa 30, tópico 3: "A nota do entregador aparece sem dizer quem avaliou; a avaliação que o entregador dá à loja é vista só pela Zupt."
- **Ponto para o advogado** (pendência do dono): conferir que fica claro que a Zupt não é patrão do entregador.

**Limites do protótipo (somem quando houver banco de dados):** o chamado, o "quem pega primeiro" e o "Recebido" só aparecem em outro celular com o banco; sem banco, tudo vale para as abas do mesmo aparelho. O aviso só toca com o app aberto e a tela ligada.

### 15.9 Etapas 26 a 31 (nesta ordem, uma por vez)

O ciclo de cada etapa é o da seção 9. Nos testes no navegador, o app do entregador é conferido no celular (360 px e 320 px) e como app instalado; os painéis, também no computador (1366 px e 1920 px).

| Etapa | Nome                        | O que entrega                                                                                                                                                                                                                                                                                                                                                  |
| ----- | --------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 26    | Conta do entregador e lojas | Área nova (telas 56, 57, 58 vazia, 62, 63 e 64, moldura e barra embaixo); app instalável "Zupt Entregador"; convites, pedidos para entregar, Sair da loja; tela 39 com No app, Sem app, Convite enviado, Pedidos para entregar e Remover; Quero fazer entregas no Perfil; Excluir minha conta; Termos e Privacidade (parte do entregador); o Rafael de exemplo |
| 27    | Pronto para retirar         | Etapa nova e quem muda o pedido; Chamar e Peguei o pedido; Entregas (Para pegar, Comigo, Disponível, aviso com som e vibração, Silenciar); tela 59 (Peguei o pedido); Manter a tela ligada; telas 9, 26, 27, 39 (Disponível agora), 43 e 44                                                                                                                    |
| 28    | Entrega na rua              | Endereço completo no pedido; tela 59 completa (Abrir no mapa da loja e do cliente, Ligar, WhatsApp, Cobrar na entrega, Cheguei, Confirmar entrega, Entrega feita); o que o entregador vê do cliente; endereço completo nas telas 27 e 44                                                                                                                       |
| 29    | Ganhos e pagamentos         | Telas 60, 61 e 65; valor por entrega (tela 39); Por entregador e Pagar entregadores no Financeiro da loja; dinheiro de clientes; pagamentos de exemplo                                                                                                                                                                                                         |
| 30    | Avaliações                  | Avaliar com loja e entregador; botões; nota baixa; prazo de 7 dias; loja avalia o entregador; entregador avalia a loja; notas com 5 avaliações; Sua nota; tela 66; telas 9, 10, 27, 33 e 44; textos das avaliações nos Termos e na Privacidade                                                                                                                 |
| 31    | Revisão final 4             | Todos os fluxos (F1 a F28); todos os botões das 66 telas; nenhum "Em breve"; palavras e cores; celular (360 e 320 px), computador (1366 e 1920 px) e app instalado (o Zupt e o Zupt Entregador); testes e build                                                                                                                                                |

**O que consultar em cada etapa** (ler tudo antes de começar e conferir tudo no fim):

| Etapa | Telas (seções 5, 7, 14 e 15)          | Regras (seções 8, 14.8 e 15.8)                                                                                       | Fluxos             |
| ----- | ------------------------------------- | -------------------------------------------------------------------------------------------------------------------- | ------------------ |
| 26    | 14, 34, 35, 39, 56 a 58, 62 a 64      | Conta de entregador; Vínculo com as lojas; App instalável do entregador; Termos e Privacidade; Contas das três áreas | F14, F22, F23, F28 |
| 27    | 9, 26, 27, 39, 43, 44, 58, 59, 64     | Pronto para retirar e quem muda o pedido; Entregas, Disponível e o aviso; Pedido; Som de pedido novo                 | F2, F20, F24       |
| 28    | 5, 8, 27, 44, 58, 59                  | Endereço completo e Abrir no mapa; O que o entregador vê do cliente; Cobrar na entrega; Impressora térmica (comanda) | F1, F25            |
| 29    | 32, 39, 60, 61, 65                    | Ganhos e pagamentos; Financeiro; Períodos                                                                            | F26                |
| 30    | 9, 10, 11, 27, 33, 34, 35, 44, 64, 66 | Avaliações; Avaliação (seção 8); Termos e Privacidade                                                                | F4, F27            |
| 31    | Todas (1 a 66)                        | Todas                                                                                                                | F1 a F28           |

### 15.10 Testes da versão 5

- **Automáticos** (`bun run test`), além dos que já existem: conta de entregador separada (entrar, criar, celular e e-mail repetidos, e-mail do dono, sair, excluir, recomeçar); convites, pedidos para entregar, vínculo, sair e remover; mudanças permitidas com o Pronto e o entregador; chamar, Para pegar e Comigo; quem pega primeiro leva; Disponível; endereço completo congelado e os links do mapa, do WhatsApp e do Ligar; o que o entregador vê do cliente em cada etapa; valor da entrega (taxa ou valor por entrega); a receber, pagamentos e desfazer; dinheiro de clientes; avaliações (quem, prazo, nota baixa, botões por tipo, médias com mínimo de 5, tirar e devolver); as 66 telas abrem.
- **Build** (`bun run build`) sempre passando.
- **No navegador**: cada tela da etapa no celular (360 px e 320 px) e como app instalado; os painéis também no computador (1366 px e 1920 px); o roteiro com quatro abas (F28).
- **Pelo dono**: o checklist de cada etapa traz o "Como testar". Os testes com dois celulares (loja num, entregador no outro) só existem depois do banco.

### 15.11 O que muda nas seções anteriores

| Onde             | O que muda                                                                                                                                                                                                        |
| ---------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Seção 1, regra 1 | Continua sem mapa dentro do Zupt e sem GPS; "Abrir no mapa" só abre o Google Maps ou o Waze do celular com o endereço (15.8)                                                                                      |
| Seção 2 e 14.2   | Quatro áreas (15.2). O entregador continua sendo da loja, de uma ou de várias; a taxa de entrega continua com o entregador (na loja com entrega grátis, o valor por entrega)                                      |
| Seção 4 e 14.5   | Entram as palavras de 15.5; muda o sentido de "Entregue"                                                                                                                                                          |
| Seção 5 e 14.3   | 66 telas (15.3)                                                                                                                                                                                                   |
| Seção 6          | F2: entra o Pronto para retirar entre Começar a preparar e Saiu para entrega; F4: a avaliação tem loja e entregador; entram F22 a F28                                                                             |
| Seção 7 e 14.7   | Telas 9, 10, 11, 14, 26, 27, 32, 33, 34, 35, 39, 43, 44 e o menu do Painel da Zupt, como em 15.7                                                                                                                  |
| Seção 8 e 14.8   | "Mudanças permitidas" (15.8); "Avaliação" (15.8); "Dados de exemplo iniciais" (conta de entregador, Rafael na Cantina, pagamentos de exemplo, bairros); Termos e Privacidade; "Contas das três áreas" vira quatro |
| Seção 9 e 14.9   | As Etapas 26 a 31 e a tabela "O que consultar" delas estão em 15.9                                                                                                                                                |
| Seção 10 e 14.10 | Ganha os testes de 15.10                                                                                                                                                                                          |
| Seção 11         | Sai "App separado do entregador". Fica claro que continuam fora o mapa dentro do app, o GPS e o aviso com o app fechado (push)                                                                                    |
| Seção 12         | Entram: entregador livre da cidade; ponto exato do endereço; esconder o número do cliente; o app do entregador nas lojas de aplicativos (todos com banco de dados)                                                |

---

## 16. Versão 6 — ajustes depois da análise geral (Etapa 32)

A [análise geral](analise-geral.md) de 20/12/2026 conferiu o app depois das 31 etapas e propôs ajustes. O dono aprovou o primeiro ("Faça o primeiro ajuste então"): **o Rache a conta vira uma calculadora** (Caminho A da análise, seção 3). Os outros ajustes da análise só entram nesta seção se o dono aprovar.

### 16.1 Decisões aprovadas (20/12/2026)

- **O Rache a conta vira uma calculadora.** O app continua dividindo a conta por item e mostrando quanto cada um paga. Cada amigo paga a parte dele **para quem fez o pedido** (no Pix, fora do Zupt). **Quem fez o pedido paga o total do pedido na entrega.** Assim, a loja sempre recebe o valor inteiro do pedido.
- **O n8n não entra** no Zupt (o dono decidiu em 20/12/2026, depois da análise geral).

### 16.2 O que muda nas telas

| Tela                                                    | O que muda                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                        |
| ------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 22 — Rachar a conta                                     | Na lista "Quanto cada um paga", a sua linha fica sem o "Na entrega" (você paga o total, no quadro embaixo). Ver Pix: a janela "Pix de [nome]" diz "[Nome] paga R$ … para você no Pix.", sem o código Pix de exemplo e sem "Copiar código"; "Marcar como pago" (ou "Desmarcar") e "Fechar" continuam, para você saber quem já te pagou. O quadro mostra "Total do pedido", "Os amigos já te pagaram" e "Você paga na entrega" (o total do pedido), com a frase "Os amigos pagam a parte deles para você. Na entrega, você paga o total do pedido." |
| 5 — Sacola                                              | Na conta rachada: "Os amigos já te pagaram" e "Você paga na entrega" (o total do pedido)                                                                                                                                                                                                                                                                                                                                                                                                                                                          |
| 6 — Forma de pagamento                                  | O troco é calculado sobre o total do pedido                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                       |
| 10 — Resumo do pedido                                   | Conta rachada: cada amigo com "te pagou" ou "falta te pagar"; você, sem situação; embaixo, "Pago na entrega" com o total do pedido                                                                                                                                                                                                                                                                                                                                                                                                                |
| 27 — Pedido (lado da loja) e 44 — Pedido (lado do dono) | Sai o cartão "Conta rachada" (com o "Já pago no Pix"). Cobrar na entrega mostra o total do pedido                                                                                                                                                                                                                                                                                                                                                                                                                                                 |
| 59 — Entrega (app do entregador)                        | Sai o "Já pago no Pix" de Cobrar na entrega: o entregador cobra o total do pedido                                                                                                                                                                                                                                                                                                                                                                                                                                                                 |
| Comanda (impressora)                                    | Sai a linha "Já pago no Pix: R$ …"                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                |
| 32 — Financeiro da loja e 50 — Financeiro (dono)        | Sai a linha "Pix dos amigos" de "Recebido por forma de pagamento" (ficam Pix, Cartão e Dinheiro); a frase embaixo fica "O valor cobrado na entrega."                                                                                                                                                                                                                                                                                                                                                                                              |
| 54 — Formas de pagamento (loja)                         | A frase do Pix fica "O Pix é sempre aceito." (a regra não muda)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                   |
| 16 — Ajuda e 34 — Termos de uso                         | Os textos da conta rachada: os amigos pagam a parte deles para quem fez o pedido, e quem fez o pedido paga o total na entrega                                                                                                                                                                                                                                                                                                                                                                                                                     |

### 16.3 Regras (versão 6, sem banco de dados)

**Conta rachada** (no lugar dos dois últimos pontos da regra da seção 8):

- Cada amigo paga a parte dele para quem fez o pedido, no Pix, fora do Zupt. "Marcar como pago" só ajuda você a lembrar quem já te pagou: não muda o que a loja cobra.
- **Você paga na entrega o total do pedido.** O troco é calculado sobre o total.
- A divisão continua igual: cada unidade de cada item é de uma pessoa, e a entrega é dividida por igual entre quem tem pelo menos um item (os centavos que sobram ficam com você).

**Cobrar na entrega, comanda e financeiro**: o valor cobrado na entrega é sempre o total do pedido (com ou sem conta rachada). "Recebido por forma de pagamento" soma o total dos pedidos entregues em Pix, Cartão e Dinheiro.

**Pedidos guardados antes desta etapa** (os de exemplo e os feitos no aparelho): também passam a ser cobrados e somados pelo total do pedido; o "Já pago no Pix" que tinham deixa de valer. A lista de quem pagou continua no Resumo do pedido.

### 16.4 Etapa 32

O ciclo é o da seção 9. No navegador: as telas no celular (360 px e 320 px); os painéis também no computador (1366 px).

| Etapa | Nome                       | O que entrega                                                                                                                                                              |
| ----- | -------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 32    | Rache a conta: calculadora | Telas 5, 6, 10, 16, 22, 27, 32, 34, 44, 50, 54 e 59 e a comanda, como em 16.2; regras de 16.3 em `src/lib` (`cart.ts`, `orders.ts`, `print.ts` e `finance.ts`), com testes |

**O que consultar:**

| Etapa | Telas                                         | Regras                                                                                             | Fluxos            |
| ----- | --------------------------------------------- | -------------------------------------------------------------------------------------------------- | ----------------- |
| 32    | 5, 6, 10, 16, 22, 27, 32, 34, 44, 50, 54 e 59 | Conta rachada (16.3 e seção 8); Cobrar na entrega (15.8); Impressora térmica (comanda); Financeiro | F3, F18, F19, F25 |

### 16.5 Testes da versão 6

- **Automáticos**: a divisão continua a mesma; você paga na entrega o total, com ou sem amigo pago; Cobrar na entrega, a comanda e o financeiro com o total do pedido (também nos pedidos guardados antes, que tinham o "Já pago no Pix"); a comanda sem "Já pago no Pix"; o financeiro sem "Pix dos amigos".
- **Build** sempre passando.
- **No navegador**: o fluxo F3 de ponta a ponta (rachar, Ver Pix, Marcar como pago, pedido, a loja e o entregador cobrando o total); os roteiros das etapas que tocam essas telas rodam de novo.

### 16.6 O que muda nas seções anteriores

| Onde                       | O que muda                                                                                  |
| -------------------------- | ------------------------------------------------------------------------------------------- |
| Seção 6, F3                | "Quem paga na entrega acerta o que faltou" vira "Quem fez o pedido paga o total na entrega" |
| Seção 7, tela 22           | Ver Pix como em 16.2                                                                        |
| Seção 8, Conta rachada     | Os dois últimos pontos, como em 16.3                                                        |
| 14.7, telas 32, 50 e 54    | Sai "Pix dos amigos"; a frase do Pix como em 16.2                                           |
| 14.8, Comanda e Financeiro | Sai "Já pago no Pix" da comanda e "Pix dos amigos" do financeiro                            |
| 15.7, tela 59, e 15.8      | Cobrar na entrega sem "Já pago no Pix"                                                      |
| Seção 11                   | Entra: n8n                                                                                  |

### 16.7 Etapa 33 — a loja cancela depois de aceitar (aprovada em 20/12/2026)

O segundo ajuste da análise geral (seção 4.1, item 2). O dono aprovou: "vamos fazer [...] a próxima correção".

**Decisão:** depois de aceitar, a loja pode cancelar o pedido, sempre com o motivo. Na vida real acontece: acabou um item, o cliente não atende, o entregador não acha o endereço. O cliente continua sem poder cancelar depois do aceite (ele fala com a loja pela Conversa).

**Telas:**

| Tela                             | O que muda                                                                                                                                                                                                                                                                                                                                                                                                                              |
| -------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 27 — Pedido (lado da loja)       | Em Aceito, Preparando, Pronto para retirar, Saiu para entrega e Chegou, um botão **Cancelar pedido** (embaixo do botão da etapa, como o Recusar). Abre a janela "Cancelar o pedido?" ("O cliente vai ver o motivo. O pedido não entra nas vendas.") com os motivos "Acabou um item", "Cliente não atendeu", "Endereço não encontrado" e "Outro motivo" (com texto), Confirmar e Voltar. Depois, a faixa "Cancelado pela loja: [motivo]" |
| 9 — Acompanhar pedido            | Cancelado pela loja: "Pedido cancelado", "[Loja] cancelou o seu pedido." e o quadro "Motivo"; o resto igual ao de hoje ("Nada foi cobrado", Escolher outra loja, Voltar ao início)                                                                                                                                                                                                                                                      |
| 15 — Avisos                      | Aviso novo para o cliente: "Pedido cancelado" com "[Loja] cancelou o pedido [número]: [motivo]"                                                                                                                                                                                                                                                                                                                                         |
| 44 — Pedido (lado do dono)       | "Motivo: [motivo]" também no pedido cancelado pela loja                                                                                                                                                                                                                                                                                                                                                                                 |
| 59 — Entrega (app do entregador) | Se a loja cancelar um pedido que o entregador pegou ou para o qual foi chamado, a tela mostra "A loja cancelou este pedido." com Voltar para Entregas. O pedido sai de Para pegar e de Comigo                                                                                                                                                                                                                                           |

**Regras:**

- Mudanças permitidas: Aceito, Preparando, Pronto para retirar, Saiu para entrega e Chegou → **Cancelado**, só pela **loja** e sempre com motivo. Aguardando a loja → Cancelado continua só pelo cliente (sem motivo). Entregue, Recusado e Cancelado não mudam mais.
- O motivo fica guardado no pedido. O pedido cancelado não entra em vendas, comissão, ganhos do entregador nem pagamentos ao entregador (só contam os entregues, como hoje). A conversa fica só para ler, como nos outros pedidos encerrados.
- No Painel da Zupt, os cancelados pela loja aparecem no filtro "Recusados e cancelados", como os outros.
- Palavra "Cancelado" (seção 4): "O cliente cancelou antes de a loja aceitar, ou a loja cancelou depois de aceitar (sempre com motivo)".

**Etapa 33:**

| Etapa | Nome                      | O que entrega                                                                                           | Telas             | Regras                                  | Fluxos  |
| ----- | ------------------------- | ------------------------------------------------------------------------------------------------------- | ----------------- | --------------------------------------- | ------- |
| 33    | Cancelar depois de aceito | Cancelar pedido na tela 27, com motivo; telas 9, 15, 44 e 59; regras em `src/lib/orders.ts`, com testes | 9, 15, 27, 44, 59 | Mudanças permitidas; Avisos; Financeiro | F2, F20 |

**Testes:** a loja cancela em cada etapa de Aceito a Chegou, só com motivo; o cliente não cancela depois do aceite; o entregador não cancela; o pedido cancelado sai das vendas, da comissão e dos ganhos; o aviso do cliente com o motivo. No navegador: a loja cancela, o cliente vê o motivo e o aviso, o entregador vê "A loja cancelou este pedido.".

### 16.8 Etapa 34 — confirmar a entrega sem o código (aprovada em 20/12/2026)

O terceiro ajuste da análise geral (seção 4.1, item 3). O dono aprovou: "Pode fazer a próxima".

**Decisão:** quando o cliente está sem o código (esqueceu o celular, a bateria acabou, outra pessoa recebeu), a **loja** pode confirmar a entrega sem o código, sempre com o motivo. O entregador continua só com o código: quem não tem o código liga para a loja.

**Telas:**

| Tela                             | O que muda                                                                                                                                                                                                                                                                                                                                                                                                                          |
| -------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 27 — Pedido (lado da loja)       | Na janela "Código de entrega", embaixo de Confirmar e Voltar, o botão **Confirmar sem código**. Ele troca a janela por "Confirmar sem código?" ("Use só quando o cliente estiver sem o código. O motivo fica anotado no pedido.") com os motivos "Cliente sem o celular", "Outra pessoa recebeu" e "Outro motivo" (com texto), Confirmar e Voltar (volta para o código). Depois, a faixa "Entregue às [hora], sem código: [motivo]" |
| 44 — Pedido (lado do dono)       | No pedido entregue sem código: "Entregue sem código. Motivo: [motivo]"                                                                                                                                                                                                                                                                                                                                                              |
| 59 — Entrega (app do entregador) | Nada muda: o entregador confirma só com o código                                                                                                                                                                                                                                                                                                                                                                                    |

**Regras:**

- Chegou → Entregue continua pedindo o código certo. A única exceção é a **loja** com motivo: aí não precisa do código. O entregador e o cliente nunca confirmam sem o código.
- O motivo fica guardado no pedido. O resto é igual a uma entrega com código: entra nas vendas, na comissão e nos ganhos do entregador; o cliente recebe os mesmos avisos ("Pedido entregue" e "Como foi a [loja]?").
- A comanda continua sem o código de entrega.

**Etapa 34:**

| Etapa | Nome                 | O que entrega                                                                                             | Telas  | Regras                                 | Fluxos  |
| ----- | -------------------- | --------------------------------------------------------------------------------------------------------- | ------ | -------------------------------------- | ------- |
| 34    | Confirmar sem código | Confirmar sem código na tela 27, com motivo; motivo na tela 44; regras em `src/lib/orders.ts`, com testes | 27, 44 | Mudanças permitidas; Código de entrega | F2, F20 |

**Testes:** a loja confirma sem código só com motivo e só em Chegou; o entregador e o cliente não confirmam sem o código; sem motivo, continua pedindo o código certo; o pedido entregue sem código conta nas vendas e nos ganhos. No navegador: a loja confirma sem código, a faixa mostra o motivo, o Painel da Zupt mostra o motivo.

### 16.9 Etapa 35 — pedido parado (aprovada em 20/12/2026)

O quarto ajuste da análise geral (seção 4.1, item 4). O dono aprovou: "Pode fazer a próxima".

**Decisão:** se a loja não aceita nem recusa o pedido em **10 minutos** (esqueceu o painel fechado, ficou sem internet), o cliente fica sabendo e tem o que fazer, e a loja vê o pedido em destaque. Nada muda sozinho: o pedido continua em Aguardando a loja até a loja responder ou o cliente cancelar.

**Telas:**

| Tela                          | O que muda                                                                                                                                                                                                                                                                                                                                                                                                               |
| ----------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| 9 — Acompanhar pedido         | Depois de 10 minutos em Aguardando a loja, a frase do topo vira "[Loja] ainda não respondeu." e, acima do "Cancelar pedido" (que já existe), aparece o quadro "A loja ainda não respondeu" ("Faz mais de 10 minutos. Ligue para a loja ou cancele o pedido.") com o botão **Ligar para a loja** (abre a mesma janela de ligar que já existe, com o telefone da loja). Sem telefone da loja, o quadro aparece sem o botão |
| 26 — Pedidos (quadro da loja) | No cartão do pedido parado, a etiqueta "Cliente esperando há [N] min" (com 60 minutos ou mais, "Cliente esperando há mais de 1 hora")                                                                                                                                                                                                                                                                                    |

**Regras:**

- Parado: em Aguardando a loja há 10 minutos ou mais, contados do horário em que o pedido foi feito. As telas conferem a cada 30 segundos, sem recarregar.
- Não cria aviso novo, não cancela sozinho e não muda vendas, comissão nem ganhos.

**Etapa 35:**

| Etapa | Nome          | O que entrega                                                                                                                   | Telas | Regras           | Fluxos |
| ----- | ------------- | ------------------------------------------------------------------------------------------------------------------------------- | ----- | ---------------- | ------ |
| 35    | Pedido parado | Quadro "A loja ainda não respondeu" na tela 9 e etiqueta no quadro da loja (tela 26); regras em `src/lib/orders.ts`, com testes | 9, 26 | Etapas do pedido | F2     |

**Testes:** com 9 minutos não está parado, com 10 está; só em Aguardando a loja; a etiqueta com minutos e com mais de 1 hora; pedido de outro dia conta os minutos certos. No navegador: o cliente vê o quadro e Ligar para a loja, Cancelar pedido continua funcionando, a loja vê a etiqueta no cartão.

### 16.10 Etapa 36 — abrir e fechar pelo horário (aprovada em 20/12/2026)

O quinto ajuste da análise geral (seção 4.1, item 5, que já estava na seção 12). O dono aprovou: "Pode fazer a próxima".

**Decisão:** a loja que tem horário salvo abre e fecha sozinha nesse horário. O botão Aberta / Fechada continua para os imprevistos: o que a loja escolher nele vale até a próxima vez em que o horário mudaria sozinho (a próxima hora de abrir ou de fechar). Exemplo: a loja que abre das 18:00 às 23:30 e fecha às 20:00 por um imprevisto fica fechada e só abre sozinha no dia seguinte às 18:00; a que abre às 10:00, antes da hora, fica aberta e segue o horário (fecha às 23:30). A loja sem horário salvo continua só com o botão, como hoje. Isto troca a regra da seção 8 de que o horário era só informativo.

**Telas:**

| Tela                                        | O que muda                                                                                                                                                                                                                                                                      |
| ------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 31 — Configurações da loja e menu da loja   | Aberta / Fechada mostra quando muda sozinha: "Recebendo pedidos. Fecha às 23:30." ou "Os clientes não conseguem pedir. Abre às 18:00." (com "amanhã" ou o dia da semana quando não é hoje: "Abre amanhã às 18:00", "Abre terça às 18:00"). Sem horário salvo, os textos de hoje |
| 38 — Horário                                | Frase do topo: "A loja abre e fecha sozinha neste horário. Para um imprevisto, use o botão Aberta / Fechada."                                                                                                                                                                   |
| App do cliente, Suas lojas e Painel da Zupt | Mostram a loja aberta ou fechada pelo horário (e pelo botão, nos imprevistos), sem recarregar                                                                                                                                                                                   |

**Regras:**

- Com horário salvo e loja aprovada: aberta quando a hora de agora está dentro do horário do dia (a hora de abrir conta, a de fechar não; o horário que passa da meia-noite continua no dia seguinte). O botão vale até a próxima mudança; depois, volta o horário.
- Salvar um horário novo tira o efeito do botão: passa a valer o horário novo na hora.
- Sem horário salvo, ou loja não aprovada: só o botão, como hoje (a loja não aprovada continua sem poder abrir).
- As telas conferem o relógio a cada 30 segundos. A sacola e o pedido usam a mesma regra: loja fechada não recebe pedido.

**Etapa 36:**

| Etapa | Nome                        | O que entrega                                                                                                                                      | Telas                                                  | Regras                            | Fluxos |
| ----- | --------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------ | --------------------------------- | ------ |
| 36    | Abrir e fechar pelo horário | A loja abre e fecha sozinha pelo horário; textos de Aberta / Fechada e da tela 38; regras em `src/lib/hours.ts` e `src/lib/catalog.ts`, com testes | 31, 38 e as telas que mostram a loja aberta ou fechada | Horário da loja; Situação da loja | F1, F6 |

**Testes:** dentro e fora do horário; hora de abrir e de fechar; horário depois da meia-noite; dia fechado; o botão até a próxima mudança (fechar no meio do horário, abrir antes da hora); salvar horário novo; loja sem horário e loja não aprovada; os textos "Fecha às", "Abre amanhã às" e "Abre [dia] às". No navegador: a loja abre e fecha sozinha com o relógio andando, o botão vale até a próxima mudança, o cliente não consegue pedir na loja fechada pelo horário.

### 16.11 Etapa 37 — loja que já convidou, em Procurar loja (aprovada em 20/12/2026)

O sexto ajuste da análise geral (seção 4.1, item 6; o caso que o plano não previu, na seção 2, item 4). O dono aprovou: "Sim pode fazer".

**Decisão:** quando a loja já convidou o entregador (o celular dele está na lista da loja e ele ainda não respondeu), Procurar loja não oferece "Pedir para entregar": mostra que já existe um convite e leva até ele. Assim a loja não aparece duas vezes para ele (em Convites e em Pedidos enviados) nem duas vezes para a loja.

**Telas:**

| Tela                                   | O que muda                                                                                                                                                                                                                                                                  |
| -------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 63 — Procurar loja (app do entregador) | Na loja que já convidou: a etiqueta "Esta loja já te convidou" e, embaixo, o botão **Ver convite**, que abre Lojas (tela 62), onde o convite está em Convites, no topo. As outras lojas continuam iguais ("Você já trabalha aqui", "Pedido enviado" ou Pedir para entregar) |

**Regras:**

- A ordem da etiqueta: "Você já trabalha aqui" (vinculado), depois "Esta loja já te convidou" (convite sem resposta), depois "Pedido enviado".
- Pedir para entregar não é aceito para uma loja que já convidou o entregador (a regra recusa, mesmo fora da tela).
- Aceitar ou Recusar o convite continua em Lojas, como hoje.

**Etapa 37:**

| Etapa | Nome                 | O que entrega                                                                | Telas  | Regras               | Fluxos   |
| ----- | -------------------- | ---------------------------------------------------------------------------- | ------ | -------------------- | -------- |
| 37    | Loja que já convidou | Etiqueta e Ver convite na tela 63; regra em `src/lib/courier.ts`, com testes | 62, 63 | Entregadores da loja | F22, F23 |

**Testes:** a loja que convidou mostra "Esta loja já te convidou"; Pedir para entregar é recusado para ela; depois de aceitar, vira "Você já trabalha aqui"; depois de recusar, volta a ter Pedir para entregar. No navegador: a etiqueta, o Ver convite abrindo Lojas com o convite, e as outras lojas sem mudança.

### 16.12 Etapa 38 — três textos do plano (aprovada em 20/12/2026)

O sétimo e último ajuste da análise geral (seção 4.1, item 7; seção 2, itens 1 a 3). O dono aprovou: "Pode fazer a próxima".

**Decisão:** o plano passa a dizer exatamente o que o app já mostra. **O app não muda.**

| Onde                                           | Antes no plano                           | Agora no plano                                                                                        |
| ---------------------------------------------- | ---------------------------------------- | ----------------------------------------------------------------------------------------------------- |
| Tela 11 (Avaliar) e tela 12 (Relatar problema) | "Voltar para pedidos"                    | "Voltar para os pedidos" (nos 3 lugares: agradecimento, relato recebido e prazo acabado)              |
| Tela 7 (Meus endereços)                        | Botão "Novo endereço"                    | Botão "Adicionar endereço"; a tela que ele abre continua se chamando "Novo endereço"                  |
| Tela 53 — Lançamentos (Painel da Zupt)         | Baixar planilha: "Os lançamentos do mês" | Os lançamentos da tabela (o mês e o filtro escolhidos); o botão não aparece quando a lista está vazia |

**Etapa 38:**

| Etapa | Nome                 | O que entrega                           | Telas         | Regras | Fluxos |
| ----- | -------------------- | --------------------------------------- | ------------- | ------ | ------ |
| 38    | Três textos do plano | Só este plano; o app continua como está | 7, 11, 12, 53 | —      | —      |

**Conferência:** os textos novos batem com o que as telas mostram (busca no código e no navegador); testes e build continuam passando.

### 16.13 Etapa 39 — faixa da busca no Início (aprovada em 20/12/2026)

Pedido do dono, ao ver que o Início rola inteiro, com o cabeçalho junto: "Sim poderia melhorar ela agora?".

**Decisão:** o Início continua rolando, com o cabeçalho verde subindo junto (a lista de lojas pode ser comprida). Quando o campo de busca sai da tela, aparece no topo uma **faixa fina**, verde como o cabeçalho, com a busca e os Filtros, para buscar sem voltar lá em cima. O cabeçalho, as cores e a barra de baixo não mudam.

**Telas:**

| Tela       | O que muda                                                                                                                                                                                                                                                                                                |
| ---------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1 — Início | Ao rolar, a faixa da busca fica presa no topo (fundo `brand`, na largura da coluna do app). Tocar na busca da faixa volta ao topo com o campo de busca pronto para digitar (a faixa some); a faixa mostra o que já foi digitado. Filtros abre Buscar, como o do cabeçalho. Voltando ao topo, a faixa some |

**Etapa 39:**

| Etapa | Nome           | O que entrega                     | Telas | Regras | Fluxos |
| ----- | -------------- | --------------------------------- | ----- | ------ | ------ |
| 39    | Faixa da busca | A faixa na tela 1; só a tela muda | 1     | —      | F1     |

**Testes:** no navegador, em 360, 320 e 1366 px: sem faixa no topo da tela; ao rolar, a faixa aparece presa no topo e fina, na largura da coluna, com Filtros; a barra de baixo continua; tocar na faixa volta ao topo com o campo pronto para digitar; Filtros abre Buscar; sem rolagem para o lado.

### 16.14 Etapa 40 — opções do item (aprovada em 20/12/2026)

O primeiro extra da análise geral (seção 4.2, item 8). O dono aprovou: "Pode fazer esses 2 extras".

**Decisão:** a loja pode dar **opções** a um item, para não cadastrar o mesmo item várias vezes ("Pizza P", "Pizza M"...) nem cobrar o adicional por fora. Cada item pode ter até 5 grupos de opções, e cada grupo é de um destes 3 tipos:

| Tipo           | Como o cliente escolhe                                                                  | Exemplo                                                                                                                                                                    |
| -------------- | --------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Escolhe 1      | Exatamente 1 (obrigatório)                                                              | Tamanho, ponto da carne (desde a Etapa C5, 7.134, o exemplo da tela do item é o da categoria: Mercado "tamanho, marca"; Farmácia "tamanho da caixa"; Pet "tamanho, sabor") |
| Escolhe vários | De nenhuma até o número que a loja escolher (de 1 a 4); cada uma soma                   | Adicionais (bacon, borda)                                                                                                                                                  |
| Meio a meio    | De 1 até o número de sabores que a loja escolher (de 2 a 4); conta só o sabor mais caro | Pizza meio a meio                                                                                                                                                          |

Cada opção tem um nome e um **preço a mais** (vazio quando não muda o preço). O preço do item é o preço de base mais as opções escolhidas.

**Telas:**

| Tela                                                                                      | O que muda                                                                                                                                                                                                                                                                                                                                                                                                                                                |
| ----------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 30 — Item da loja                                                                         | Bloco **Opções**, embaixo do preço: a lista dos grupos (nome, como escolhe e as opções com o preço a mais), com Editar e Apagar, e o botão **Adicionar opções**. A janela "Adicionar opções" (ou "Editar opções") tem Nome, "Como o cliente escolhe" (Escolhe 1, Escolhe vários ou Meio a meio), "Até quantos" (−/+), as opções (nome e preço a mais, com Tirar e Adicionar opção, até 12), Salvar opções e Voltar. As opções valem quando o item é salvo |
| 3 — Loja, 1 — Início, 2 — Buscar e 29 — Itens da loja                                     | O item com opção que muda o preço mostra "A partir de R$ …" (o menor preço possível). Na Loja e na Buscar, o "+" de um item com escolha obrigatória (Escolhe 1 ou Meio a meio) abre o item (tela 4), para o cliente escolher; o item só com adicionais vai direto para a sacola, sem adicionais; o número no "+" soma as linhas do mesmo item                                                                                                             |
| 4 — Item                                                                                  | Cada grupo com o nome, a dica ("Escolha 1", "Escolha até 3", "Escolha até 2 sabores. Você paga o mais caro.") e a etiqueta "Obrigatório" quando é preciso escolher. Escolhe 1 marca uma bolinha; os outros marcam caixinhas, até o limite (as outras ficam desligadas). O botão Adicionar mostra o preço com as opções e a quantidade. Sem escolher o obrigatório, Adicionar mostra "Escolha uma opção para continuar." no grupo e não põe na sacola      |
| 5 — Sacola e 22 — Rachar a conta                                                          | O mesmo item com opções diferentes fica em linhas separadas; cada linha mostra as opções ("Tamanho: Grande · Sabores: Mussarela e Camarão") e o preço com elas                                                                                                                                                                                                                                                                                            |
| 10 — Resumo do pedido, 27 — Pedido (lado da loja), 44 — Pedido (lado do dono) e a comanda | As opções de cada item, embaixo do nome (na comanda, uma por linha), antes da observação                                                                                                                                                                                                                                                                                                                                                                  |

**Regras** (em `src/lib/options.ts`, com testes):

- O pedido guarda as opções como o cliente viu e o preço de cada item com elas: se a loja mudar as opções depois, os pedidos feitos não mudam.
- **Repetir** põe na sacola as mesmas opções. Uma opção que a loja tirou sai; se faltar uma escolha obrigatória (por exemplo, a loja criou um grupo novo), aquele item não volta, como já acontece com o item apagado.
- A observação vale para a linha (o item com aquelas opções).
- A comissão, os ganhos e os financeiros continuam somando o valor dos itens do pedido, agora com as opções.

**Desde 28/12/2026 (as 3 ideias do cardápio, 7.163):**

- **Pode repetir o mesmo:** em "Escolhe vários", a loja liga o interruptor "Pode repetir o mesmo" e o cliente pega a mesma opção mais de uma vez, com − e + em cada uma (antes da primeira, só o +). A dica fica "Escolha até 5. Pode repetir."; o máximo conta cada uma (2 bacons e 1 cheddar são 3). O preço soma cada uma; na sacola, no pedido e na comanda aparece "Adicionais: 2x Bacon, Cheddar". Desligado (como todos os grupos que já existiam), tudo continua como antes. Em "Escolhe 1" e "Meio a meio" não existe.
- **Lista maior:** até 20 opções por grupo (eram 12) e "Até quantos" de 1 a 10 em "Escolhe vários" (eram até 4), nunca mais que as opções, a não ser com "Pode repetir" (1 Bacon, até 3 dele). "Meio a meio" continua de 2 a 4 sabores.
- **Frase embaixo:** cada opção pode ter a "Frase embaixo (opcional)", até 60 letras (como "Hambúrguer artesanal 120 g"), mostrada em letra menor embaixo do nome, na tela do item.
- O servidor refaz o preço com as mesmas regras (a função do pedido foi atualizada nos dois bancos, primeiro no de teste).

**Exemplos:** Brasa Clássico com Adicionais (Bacon + R$ 4,00, Cheddar + R$ 3,00, Ovo + R$ 2,50, até 3); Brasa Duplo com Ponto da carne (Mal passada, Ao ponto, Bem passada, sem custo); Espaguete ao sugo com Tamanho (Individual ou Para dois + R$ 25,00). O meio a meio é testado criando uma pizza no Painel da loja.

**Etapa 40:**

| Etapa | Nome           | O que entrega                                                                                                 | Telas                                 | Regras         | Fluxos     |
| ----- | -------------- | ------------------------------------------------------------------------------------------------------------- | ------------------------------------- | -------------- | ---------- |
| 40    | Opções do item | Opções na tela 30 e escolha na tela 4; sacola, pedido e comanda com as opções; regras em `src/lib/options.ts` | 1, 2, 3, 4, 5, 10, 22, 27, 29, 30, 44 | Sacola; pedido | F1, F2, F3 |

**Testes:** preço com tamanho, adicionais e meio a meio (conta o sabor mais caro); "A partir de"; o que é obrigatório; o texto das opções; uma linha por item e opções; Repetir com as opções; Rache a conta por linha; o pedido guarda as opções e o preço; a comanda; o formulário da loja (nome, opções, limites). No navegador: escolher e pedir, a sacola, o resumo, o pedido da loja, Repetir e cadastrar uma pizza meio a meio, em 360, 320 e 1366 px.

### 16.15 Etapa 41 — taxa de entrega por bairro (aprovada em 20/12/2026)

O segundo extra da análise geral (seção 4.2, item 9). O dono aprovou: "Pode fazer esses 2 extras".

**Decisão:** a loja continua com uma taxa de entrega (ou entrega grátis) e pode dar uma **taxa própria** para os bairros que quiser (até 30), por exemplo os mais longe. O bairro que não está na lista paga a taxa de entrega da loja. O cliente paga a taxa do bairro do **endereço escolhido** (o endereço já tem o bairro, seção 5).

**Telas:**

| Tela                              | O que muda                                                                                                                                                                                                                                                      |
| --------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 39 — Entrega e entregadores       | Bloco **Taxa por bairro**, embaixo da Taxa de entrega, com "Para bairros mais longe. Os outros bairros pagam a taxa de entrega acima.": cada linha com Bairro e Taxa do bairro e o botão Tirar; o botão **Adicionar bairro**. Vale quando a loja toca em Salvar |
| 1 — Início, 2 — Buscar e 3 — Loja | A taxa de entrega mostrada é a do bairro do endereço escolhido                                                                                                                                                                                                  |
| 5 — Sacola e 22 — Rachar a conta  | A entrega é a do bairro; quando o bairro tem taxa própria, a linha diz "Entrega · [bairro]". No Rachar a conta, a entrega do bairro é dividida como antes                                                                                                       |
| 42 — Loja (lado do dono)          | A linha "Taxa por bairro" com cada bairro e a taxa ("São Geraldo: R$ 7,90"), só quando a loja tem bairros                                                                                                                                                       |

**Regras** (em `src/lib/catalog.ts` e `src/lib/cart.ts`, com testes):

- O nome do bairro é comparado sem acento, maiúscula ou espaço a mais ("Santa Doroteia" = "Santa Dorotéia").
- Ao salvar, cada bairro precisa de nome e de taxa maior que zero, e o mesmo bairro não pode aparecer duas vezes. As mensagens: "Digite o nome de cada bairro.", "Digite uma taxa maior que zero para cada bairro." e "O bairro [nome] está duas vezes.".
- Trocar o endereço muda a taxa na hora (Início, Buscar, Loja e Sacola).
- O pedido guarda a taxa que o cliente pagou: se a loja mudar os bairros depois, os pedidos feitos não mudam. Os pedidos de exemplo não mudam.
- O valor do entregador continua sendo a taxa de entrega do pedido (seção 15), agora a do bairro; a comissão da Zupt continua só sobre os itens.
- O filtro "Entrega grátis" olha a taxa do bairro do endereço escolhido.

**Exemplo:** Brasa do Bairro cobra R$ 4,90, R$ 6,90 em Santa Dorotéia e R$ 7,90 em São Geraldo. Os endereços de exemplo do cliente (Centro e Jardim Novo) pagam R$ 4,90.

**Etapa 41:**

| Etapa | Nome            | O que entrega                                                                                     | Telas                  | Regras         | Fluxos |
| ----- | --------------- | ------------------------------------------------------------------------------------------------- | ---------------------- | -------------- | ------ |
| 41    | Taxa por bairro | Bairros com taxa própria na tela 39; o cliente paga a taxa do bairro do endereço; o pedido guarda | 1, 2, 3, 5, 22, 39, 42 | Sacola; pedido | F1, F3 |

**Testes:** o bairro sem acento e maiúscula; a taxa do bairro e a da loja para os outros; a sacola, o Rachar a conta e o pedido com a taxa do bairro; o filtro Entrega grátis; as mensagens ao salvar; salvar, trocar e tirar os bairros. No navegador: cadastrar e conferir os bairros na tela 39, a taxa no Início, na Buscar, na Loja e na Sacola com um endereço em São Geraldo, o pedido feito e a Loja do lado do dono, em 360, 320 e 1366 px.

### 16.16 Etapa 42 — cobrança das lojas (aprovada em 21/12/2026)

O dono pediu para escolher como cobra as lojas: porcentagem por venda, mensalidade (ligar, desligar e o valor), uma regra própria por loja e até 3 meses de teste grátis. O dono aprovou: "Pode fazer então a etapa".

**Decisão:** a **regra geral** fica em Configurações (tela 52) e vale para todas as lojas. Cada loja pode ter uma **regra própria** (tela 67, nova). A regra tem duas partes, cada uma com ligar e desligar: **porcentagem por venda** (de 0,01% a 50% dos itens de cada pedido entregue) e **mensalidade** (um valor fixo por mês, cobrado mesmo no mês sem vendas). A loja nova pode ter **teste grátis** de 1, 2 ou 3 meses, contado do dia em que o dono aprova a loja; no teste, a loja não paga nada. O fechamento de cada mês soma **Mensalidade + Comissão = Total**, e a loja vê o seu plano no Financeiro.

**Telas:**

| Tela                         | O que muda                                                                                                                                                                                                                                                                                                    |
| ---------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 52 — Configurações (dono)    | Cartão **Cobrança das lojas**, entre a chave Pix e Recomeçar: Porcentagem por venda (ligar e o campo "Porcentagem (%)"), Mensalidade (ligar e o campo "Valor da mensalidade"), **Teste grátis para loja nova** (Nenhum, 1 mês, 2 meses ou 3 meses) e **Salvar cobrança** ("Cobrança salva")                   |
| 67 — Cobrança da loja (nova) | Aberta pelo botão **Mudar a cobrança** da tela 42. "Como esta loja paga": **Usar a regra geral** (mostra a regra e "Ela muda em Configurações.") ou **Regra própria** (os mesmos campos da tela 52); o **Teste grátis** da loja; Salvar volta para a tela 42                                                  |
| 42 — Loja (lado do dono)     | Bloco **Cobrança**, depois de Vendas da loja: a regra ("5% por venda + R$ 49,90 por mês" ou "Sem cobrança"), Regra geral ou Regra própria, o teste grátis ("Teste grátis até 20/03/2027") e Mudar a cobrança. Os fechamentos mostram o total                                                                  |
| 51 — Comissões               | A tabela ganha as colunas **Mensalidade** ("—" quando não tem) e **Total**; o número de pedidos entregues fica embaixo do Vendido em itens, para a tabela caber no computador; as janelas e o aviso dizem "Comissão de…", "Mensalidade de…" ou "Mensalidade e comissão de…"; Marcar como recebida usa o total |
| 32 — Financeiro da loja      | "**Seu plano:** [regra]" e o teste grátis, em cima dos fechamentos; cada fechamento mostra o total e, quando tem mensalidade, a comissão e a mensalidade; Pagar com Pix e Avisar pagamento usam o total                                                                                                       |
| 44 — Pedido (lado do dono)   | "Parte da Zupt ([a porcentagem do pedido])"                                                                                                                                                                                                                                                                   |
| 34 — Termos de Uso e Ajuda   | Lojas: a porcentagem e/ou a mensalidade, como combinado com a Zupt; o teste grátis de até 3 meses a partir da aprovação; comissão e mensalidade somadas por mês e pagas até o vencimento; a mensalidade vale mesmo no mês sem vendas, menos no mês em que a loja ficou suspensa o mês todo                    |

**Regras** (em `src/lib/billing.ts`, com testes; a conta do fechamento em `src/lib/finance.ts`):

- **Porcentagem:** o pedido guarda a porcentagem do dia em que foi feito. Mudar a porcentagem vale para os pedidos novos; os feitos não mudam. Os pedidos de antes da Etapa 42 continuam com 8%. No teste grátis, o pedido fica com 0%.
- **Mensalidade:** mudar o valor (ou ligar e desligar) vale a partir do mês seguinte; o mês atual fica como estava. A mensalidade vale mesmo no mês sem vendas. O primeiro mês cobrado é o primeiro mês inteiro depois do teste grátis (sem teste, o mês da aprovação só conta quando a loja foi aprovada no dia 1). No mês em que a loja ficou suspensa o mês todo, não tem mensalidade.
- **Teste grátis:** conta do dia em que o dono aprova a loja pela primeira vez (a loja nova ganha o teste da regra geral, ou o que o dono escolheu na tela 67 antes de aprovar). Reativar uma loja suspensa não dá teste novo. Depois da aprovação, o dono só pode escolher um teste que ainda não acabou, para o que já foi cobrado não mudar. **Tirar o teste a qualquer momento (correção do teste grátis, 7.142):** enquanto o teste dura, a escolha aparece como "Nenhum (tirar a partir de hoje)"; ao salvar, o teste acaba no dia anterior: os pedidos novos já pagam a porcentagem, os pedidos feitos no teste continuam sem cobrança (cada pedido guarda a sua porcentagem) e a mensalidade começa no primeiro mês inteiro depois (tirado no dia 1, já naquele mês). O aviso diz "O teste grátis acabou hoje: os pedidos novos já pagam. A mensalidade vale a partir de …". Os meses escolhidos ficam guardados, com o dia em que o teste foi tirado; a tela mostra "Nenhum" e "Teste grátis tirado em DD/MM/AAAA.". Para dar o teste de novo, o dono escolhe 1, 2 ou 3 meses, contando da aprovação (só os que ainda não acabaram). No dia da aprovação, "Nenhum" continua sendo sem teste, como antes. As lojas aprovadas antes da Etapa 42 não têm teste grátis.
- **Regra própria:** vale só para a loja; "Usar a regra geral" volta para a regra geral (com as mesmas datas acima).
- **Mensagens:** "Digite a porcentagem.", "Digite uma porcentagem de 0,01% a 50%." e "Digite o valor da mensalidade.".
- **Fechamento:** cada mês com pedidos entregues ou com mensalidade tem um fechamento: Mensalidade + Comissão = Total. O vencimento, a situação (A pagar, Vencida, Paga), o aviso de pagamento e o Desfazer recebimento continuam como na tela 51. O recebido entra em Lançamentos com o total, na categoria Comissões ("Mensalidade e comissão de [mês] — [loja]").
- **Começo:** a regra geral começa com 8% por venda, sem mensalidade e sem teste grátis, para nada mudar até o dono mudar.

**Onde muda nas seções anteriores:** onde o plano diz "8%" (seção 1, telas 13, 32, 42 e o Painel da Zupt, Termos), agora vale "a porcentagem da loja", como acima.

**Etapa 42:**

| Etapa | Nome               | O que entrega                                                                                                       | Telas                              | Regras                      | Fluxos |
| ----- | ------------------ | ------------------------------------------------------------------------------------------------------------------- | ---------------------------------- | --------------------------- | ------ |
| 42    | Cobrança das lojas | Regra geral (porcentagem, mensalidade e teste grátis), regra própria por loja e o fechamento Mensalidade + Comissão | 13, 32, 34, 42, 51, 52, 67 e Ajuda | Cobrança; comissões; pedido | —      |

**Testes:** a porcentagem guardada no pedido e os pedidos antigos com 8%; a porcentagem com vírgula; a mensalidade do mês seguinte, no mês sem vendas e no mês suspenso; o teste grátis (dias, nada cobrado, reativação sem teste novo, escolhas permitidas); a regra própria e a volta para a geral; as mensagens; os dados guardados. No navegador: salvar a regra geral, a regra própria da Brasa do Bairro, a tela 42, as colunas da tela 51, o Seu plano da tela 32, um pedido novo com a porcentagem nova e uma loja nova aprovada com teste grátis, em 360, 320 e 1366 px.

### 16.17 Etapa 43 — base do WhatsApp automático (aprovada em 21/12/2026)

O dono quer, no futuro, o atendimento automático pelo WhatsApp e pediu para deixar a base pronta: "vamos fazer então a configuração… para o comerciante fazer a configuração de WhatsApp automático… faça aí que seja coerente". O estudo completo (como funciona, regras da Meta, custos e o caminho depois do banco) está em [docs/whatsapp.md](whatsapp.md).

**Decisão:** a Zupt manda as mensagens por **um número oficial só, da Zupt** (WhatsApp Business Platform, da Meta), com o **nome da loja** no texto. Cada loja escolhe o que vai no nome dela (tela 68, nova). O cliente **autoriza** no Perfil (começa desligado). **Nada é enviado** nesta etapa: o envio começa depois do banco de dados, quando o dono mandar e a Zupt tiver o número oficial. Muda a decisão de 16.1 ("o n8n não entra"): a automação entra depois do banco, com o n8n ou com a parte de servidor do app (escolhido nesse momento).

**Telas:**

| Tela                            | O que muda                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                  |
| ------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 31 — Configurações da loja      | Linha **WhatsApp automático**, depois de Impressora, com o resumo ("4 avisos para o cliente · atendimento desligado"); abre a tela 68                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                       |
| 68 — WhatsApp automático (nova) | Faixa: "A Zupt manda as mensagens pelo WhatsApp oficial, com o nome da sua loja. Os envios ainda não começaram…". **Avisos para o cliente**: Pedido aceito, Saiu para entrega e Pedido entregue (cada um com o texto do aviso e o interruptor) e Pedido recusado ou cancelado ("Sempre avisado, com o motivo.", sempre ligado). **Avisos para a loja**: Pedido novo no WhatsApp e o Celular que recebe (começa com o da loja). **Atendimento automático**: Responder sozinho, a Mensagem de boas-vindas (opcional, até 300 letras) e "Como o cliente vê" (o menu). **Salvar** confere, guarda, mostra "Dados salvos" e volta para a tela 31 |
| 14 — Perfil                     | Linha **Avisos pelo WhatsApp** ("Dos seus pedidos, no [celular]"), com interruptor, depois de Avisos; começa desligado; Criar conta e Excluir minha conta desligam; enquanto o WhatsApp está desligado no app, diz também "Os avisos pelo WhatsApp começam em breve." (Etapa T10 do polimento)                                                                                                                                                                                                                                                                                                                                              |
| 34 — Termos de uso              | Tópico **Avisos pelo WhatsApp**                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             |
| 35 — Política de privacidade    | Em Quem vê: com os Avisos pelo WhatsApp ligados, o celular e a mensagem do pedido passam pelo WhatsApp (da Meta)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            |

**Regras** (em `src/lib/whatsapp.ts`, com testes):

- A loja que não salvou a tela 68: os 3 avisos para o cliente ligados, pedido novo e robô desligados.
- O cliente recebe o aviso só se autorizou **e** a loja deixou aquele aviso ligado. Recusado e cancelado pela loja vão sempre (com o motivo); o pedido que o próprio cliente cancelou não manda nada. Preparando, Pronto para retirar e Entregador chegou não mandam WhatsApp (o app já avisa).
- O pedido novo vai para o Celular que recebe, quando a loja ligou. Mensagem: "Digite o celular com DDD: 11 números."
- O robô responde com a boas-vindas da loja (ou "Olá! Aqui é a [loja].") e o menu fixo: 1. Onde está meu pedido? 2. Ver o cardápio (no Mercado, na Farmácia e no Pet, "Ver os produtos"; Etapa T9 do polimento) 3. Horário da loja 4. Falar com a loja. O que ele não souber, passa para a loja.
- Os textos dos avisos ficam num lugar só (são os que vão para a Meta aprovar). O número vai no formato do WhatsApp (55 + DDD + número).
- `WHATSAPP_ON` fica desligado até o dono mandar ligar, depois do banco.

**Etapa 43:**

| Etapa | Nome                        | O que entrega                                                                                                        | Telas              | Regras   | Fluxos |
| ----- | --------------------------- | -------------------------------------------------------------------------------------------------------------------- | ------------------ | -------- | ------ |
| 43    | Base do WhatsApp automático | Tela 68 da loja; autorização no Perfil; textos e regras de quem recebe o quê; Termos e Privacidade; docs/whatsapp.md | 14, 31, 34, 35, 68 | WhatsApp | —      |

**Testes:** os avisos de começo; quem recebe o quê (autorização, aviso desligado, recusado e cancelado, etapas do meio, pedido novo); os textos com o nome da loja; o menu do robô; o número do WhatsApp; Salvar e as mensagens; os dados guardados. No navegador: a tela 68 (escolher, salvar, abrir de novo), a linha nas Configurações, o Perfil do cliente, os Termos e a Privacidade, em 360, 320 e 1366 px.

### 16.18 Plano: pagamento pelo app com o Mercado Pago (depois do banco de dados)

O dono pediu: "eu não quero ficar com dinheiro de ninguém preso comigo… O cliente paga direto o comerciante… a plataforma já desconta minha porcentagem… Cada um entrava com a sua conta Mercado Pago… Aí tinha a opção de pagar com Pix, em mãos". E aprovou pôr no plano: "Sim, pode fazer, eu quero sim". O estudo completo está em [docs/pagamentos.md](pagamentos.md).

**Isto é só plano: nada muda no app agora.** O pagamento pelo app precisa de servidor e só começa **depois do banco de dados**, quando o dono mandar.

**Decisões:**

- **A Zupt não guarda dinheiro de ninguém.** O cliente paga pelo app (Pix ou cartão) e o dinheiro cai **direto na conta Mercado Pago da loja**. Na mesma hora, o Mercado Pago manda a **parte da Zupt** (a porcentagem da loja, 16.16) para a conta Mercado Pago da Zupt (divisão automática do Mercado Pago).
- **Cada loja conecta a sua conta Mercado Pago** uma vez, no Painel da loja ("Conectar Mercado Pago"). A Zupt não vê a senha da loja.
- **Entregador:** primeiro, a divisão em dois (loja e Zupt), e a loja paga o entregador como hoje (Etapa 29). Depois, se o Mercado Pago liberar, a divisão em três, com a taxa de entrega direto na conta Mercado Pago do entregador.
- **Mensalidade:** continua no fechamento do mês, como hoje (16.16). Depois, a estudar: a cobrança sozinha no cartão da loja.
- **Pagamento na entrega continua** (Pix, cartão na maquininha e dinheiro). Nele, a parte da Zupt continua no fechamento do mês. A loja escolhe as formas em Formas de pagamento (tela 54); "Pagar pelo app" só aparece para a loja conectada.
- **Fechamento do mês:** a comissão dos pedidos pagos pelo app aparece como já recebida; só a dos pedidos pagos na entrega fica para a loja pagar.

**A decidir antes de fazer** (docs/pagamentos.md, seção 6): a devolução quando a loja cancela um pedido pago pelo app; as tarifas do Mercado Pago; a conferência com o contador ou o advogado (e a nota fiscal da comissão).

**Ordem, depois do banco:** conta Mercado Pago da Zupt e cadastro da aplicação → Conectar Mercado Pago (loja) → "Pagar pelo app" nas formas de pagamento e no app do cliente → o pagamento com a divisão (o pedido só vai para a loja depois de pago) → o fechamento separando o já recebido → cancelamento com devolução → teste com poucas lojas → depois, a divisão em três e a mensalidade no cartão.

### 16.19 Etapa 44 — acertos pequenos antes do banco (aprovada em 21/12/2026)

A análise antes do banco ([docs/analise-pre-banco.md](analise-pre-banco.md)) testou as 68 telas e todos os botões e achou só coisas pequenas (seção 4 dela). O dono pediu: "Então vamos fazer as correções" e aprovou as duas recomendações: "Pode seguir com as duas recomendações" (corrigir os exemplos da Brasa e deixar o vermelho dos botões Apagar como está). Para a Brasa, escolheu o caminho menor: "Brasa abre todo dia".

**Decisões:**

- **Nome da aba do navegador:** um padrão só por área. App do cliente e Painel da loja terminam com "Zupt"; Painel da Zupt, com "Painel da Zupt"; app do entregador, com "App do entregador". O Painel da Zupt mostra o nome da loja e o número do pedido.
- **"Voltar ao início"** da página não encontrada, da página de erro e de "Loja não encontrada" leva para o início da área do endereço: `/painel`, `/admin`, `/entregador` ou o app do cliente.
- **Leitor de tela e comando de voz:** o nome falado dos botões com numerozinho começa pelo texto da tela e diz o número entre parênteses ("Lojas (1 convite)", "Pedidos (1 pedido novo)"); o resumo do pedido diz "Ver os itens do pedido em [loja]" junto com o que está escrito; os endereços são um grupo de escolha (sem lista solta).
- **Dados de exemplo:** a Brasa do Bairro abre **todos os dias**, das 18:00 às 23:30 (antes fechava às segundas e, numa segunda, aparecia fechada com o pedido 1042 saindo). A loja continua podendo marcar dias fechados no Horário.
- **Cores não mudam:** o vermelho dos botões Apagar fica como está (contraste 4,46, quase no mínimo de 4,5).
- **Textos do plano:** "13 — Pedido (lado do dono)" vira "44" em 16.16; "Abrir e fechar a loja sozinha pelo horário" fica marcado como feito na seção 12; o título de `docs/ideias.md` deixa de dizer "ainda sem análise".

**Telas:**

| Tela                                                          | O que muda                                                                     |
| ------------------------------------------------------------- | ------------------------------------------------------------------------------ |
| 46 — Entrar (loja) e 48 — Minha conta (loja)                  | Aba: "Entrar no Painel da loja \| Zupt" e "Minha conta de loja \| Zupt"        |
| 57 — Criar conta de entregador                                | Aba: "Criar conta \| App do entregador"                                        |
| 42 — Loja (lado do dono) e 44 — Pedido (lado do dono)         | Aba: "[nome da loja] \| Painel da Zupt" e "Pedido [número] \| Painel da Zupt"  |
| Página não encontrada, página de erro e "Loja não encontrada" | "Voltar ao início" leva para o início da área do endereço                      |
| Menu do app do entregador e menu do Painel da loja            | Nome falado: o texto da tela e o número entre parênteses                       |
| 9 — Acompanhar pedido                                         | Nome falado do resumo: "Ver os itens do pedido em [loja]" e o que está escrito |
| 7 — Meus endereços                                            | Os endereços são um grupo de escolha para o leitor de tela; nada muda na tela  |

**Regras:** a área de cada endereço em `src/lib/areas.ts`, com testes; o horário de exemplo da Brasa em `src/lib/sample-data.ts`.

**Etapa 44:**

| Etapa | Nome                            | O que entrega                                                                                                                                 | Telas                                       | Regras | Fluxos   |
| ----- | ------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------- | ------ | -------- |
| 44    | Acertos pequenos antes do banco | Abas, "Voltar ao início" da área certa, nomes falados, exemplos da Brasa, formatação, textos do plano e a lista "Não pode quebrar" atualizada | 7, 9, 42, 44, 46, 48, 57 e as do entregador | Áreas  | F14, F28 |

**Testes:** `areaHome` (as quatro áreas e os endereços parecidos); o horário da Brasa de exemplo; no navegador, as 68 telas no celular e no computador, todos os botões, a acessibilidade e os nomes das abas.

### 16.20 Etapa 45 — limpeza do código (aprovada em 21/12/2026)

A seção 5 da análise antes do banco ([docs/analise-pre-banco.md](analise-pre-banco.md)) achou código que nada usa. O dono aprovou: "Pode seguir com a Etapa 45".

**Decisão:** tirar o que nenhuma tela usa, antes do banco, para o código ficar menor justamente quando ele vai mudar mais. **Nada muda para quem usa o app.**

| O que sai                                                                                                                               | Quanto                             |
| --------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------- |
| Peças de tela prontas que vieram com o modelo do Lovable e nenhuma tela usava (ficam só `accordion`, `alert-dialog` e `button`)         | 43 arquivos de `src/components/ui` |
| Ajudante usado só por uma dessas peças (`src/hooks/use-mobile.tsx`)                                                                     | 1 arquivo                          |
| Pacotes instalados que nada usava (gráficos, avisos, formulários, datas, calendário, carrossel e outros), mais 1 que era para os testes | 34 pacotes                         |
| Funções que ninguém chamava (`currentCatalog` e `hasOptions`)                                                                           | 2                                  |

**Ficam:** `components.json` (para o Lovable acrescentar peças quando uma tela precisar); `src/routes/README.md` (instruções das rotas para o Lovable); e os pacotes `tailwindcss`, `tw-animate-css` e `@tanstack/router-plugin`, que parecem sem uso mas são usados pelos estilos e pelas rotas.

**Etapa 45:**

| Etapa | Nome              | O que entrega                                               | Telas | Regras | Fluxos |
| ----- | ----------------- | ----------------------------------------------------------- | ----- | ------ | ------ |
| 45    | Limpeza do código | Só o código sem uso sai; o app continua igual para quem usa | —     | —      | —      |

**Conferência:** testes, build e a verificação do código passando; no navegador, as 68 telas, os caminhos completos e a acessibilidade iguais aos da Etapa 44.

### 16.21 Etapa 46 — vender por peso (aprovada em 21/12/2026)

O dono perguntou se o Zupt atende mercadinhos, farmácias e pet shops. A base serve para todos; o que faltava era **vender por peso** (queijo, frios, frutas, ração a granel). O dono pediu: "Pode preparar a etapa de vender por peso" e escolheu "O peso escolhido" e "A loja escolhe".

**Decisões:**

- **Quem marca:** a loja, no item (tela 30): "Vendido por: Unidade ou Peso (kg)". Com peso, o preço digitado é o **preço do kg**.
- **De quanto em quanto:** a loja escolhe por item: 50, 100, 250 ou 500 g (começa em 100 g). O cliente escolhe de 1 a 99 vezes esse peso.
- **Cobrança:** o cliente paga **exatamente o peso que escolheu**. O preço de cada pedaço é o preço do kg vezes o pedaço, arredondado ao centavo (100 g de R$ 49,90 o kg = R$ 4,99), e o total é esse preço vezes o número de pedaços. O total não muda depois do pedido feito; não há acerto de peso na entrega.
- **Opções com preço** (Etapa 40) somam no preço do kg.
- **Na contagem da sacola,** um item por peso conta como 1 item, qualquer que seja o peso.
- **O pedido guarda** o peso e o preço do kg do dia, como guarda o preço de cada item.
- **Repetir** pede o mesmo peso, nos pedaços que a loja usa hoje (o mais perto). Se a loja passou o item para unidade, ele fica fora.
- **Rache a conta:** o item por peso se divide em pedaços do mesmo tamanho.
- **Se a loja mudar o pedaço** de um item que já está numa sacola, a sacola passa a mostrar o peso com o pedaço novo, e o cliente confere antes de fazer o pedido; o pedido feito não muda.
- **Dados de exemplo:** o Mercado Sol ganha "Muçarela fatiada" (R$ 49,90 o kg, de 100 em 100 g) e "Banana prata" (R$ 7,90 o kg, de 500 em 500 g), com fotos que já estão no app. Os pedidos de exemplo não mudam.

**Telas:**

| Tela                                                                                   | O que muda                                                                                                         |
| -------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------ |
| 1 — Início, 2 — Buscar, 3 — Loja e 29 — Itens da loja                                  | Preço "R$ 49,90 o kg"; o botão redondo do item por peso abre o item e, com ele na sacola, mostra um sinal de certo |
| 4 — Item                                                                               | "Quanto você quer?" com − e +, de quanto em quanto, e o botão "Adicionar 500 g" com o preço                        |
| 5 — Sacola                                                                             | O peso no lugar da quantidade ("500 g"), o preço do kg embaixo; − e + tiram e põem um pedaço                       |
| 22 — Rachar a conta                                                                    | O peso de cada um ("200 g") no lugar da quantidade                                                                 |
| 10 — Resumo do pedido, 27 — Pedido (lado da loja), 44 — Pedido (lado do dono), comanda | "500 g Muçarela fatiada" e o preço do kg embaixo (na comanda, só o peso)                                           |
| 13 — Pedidos e 26 — Pedidos da loja                                                    | O resumo dos itens diz o peso ("500 g Muçarela fatiada")                                                           |
| 30 — Item da loja                                                                      | "Vendido por: Unidade ou Peso (kg)"; com peso, "Preço do kg" e "De quanto em quanto: 50, 100, 250 ou 500 g"        |

**Regras:** os pesos em `src/lib/weight.ts`; o preço e a contagem na sacola em `src/lib/cart.ts`; o peso do pedido e o Repetir em `src/lib/orders.ts`; o item da loja em `src/lib/catalog.ts`; tudo com testes.

**Etapa 46:**

| Etapa | Nome            | O que entrega                                                                                      | Telas                                         | Regras                         | Fluxos      |
| ----- | --------------- | -------------------------------------------------------------------------------------------------- | --------------------------------------------- | ------------------------------ | ----------- |
| 46    | Vender por peso | A loja vende por kg, de quanto em quanto escolhe; o cliente escolhe o peso e paga o peso escolhido | 1, 2, 3, 4, 5, 10, 13, 22, 26, 27, 29, 30, 44 | Peso, Sacola, Pedido, Cardápio | F1, F3, F28 |

**Testes:** o preço do pedaço e do peso, o texto do peso (g e kg), a sacola (preço, total e contagem), o botão redondo, o pedido com peso e preço do kg, a comanda, o Repetir com outro pedaço e a loja salvando o item por peso; no navegador, a compra de 500 g de muçarela até o pedido na loja e no Painel da Zupt, o item da loja, as 68 telas, os caminhos completos e a acessibilidade.

## 17. Versão 7 — banco de dados

O dono pediu, em 21/12/2026, "um plano para gente colocar o banco de dados nele, já visando essas ferramentas… e também um plano para terminar, deixar ele funcional no banco de dados só. Aí depois a gente faz a parte de segurança" e, em seguida, "um plano por etapas para a gente colocar o banco de dados e fazer tudo ficar funcional no banco de forma rápida e segura". O plano completo, etapa por etapa (o que o dono faz, o que o Claude faz, como testar e quando está pronto), está em [docs/plano-banco.md](plano-banco.md). O dono deu o "pode seguir" para a Etapa 48 em 21/12/2026; cada etapa seguinte também espera o "pode seguir".

### 17.1 Regra do dono: segurança no final

- O banco entra em etapas até o Zupt ficar **todo funcional**. Enquanto isso, **só o dono testa**, com **dados de teste**.
- A **segurança é a última fase** (Etapas 55 a 59), antes de qualquer cliente, loja ou entregador de verdade.
- **Desde o primeiro dia** (não são a fase de segurança e não atrasam nada): nenhuma chave secreta no app nem no GitHub; só dados de teste no app; cada tabela já nasce dizendo de quem é cada coisa.
- **Funcionar certo com várias pessoas ao mesmo tempo** (número do pedido único, um entregador só por pedido, pedido gravado de uma vez só) é funcionamento, não segurança: entra nas Etapas 51 e 52.

### 17.2 Ferramentas

- **Supabase** no nome do dono, numa **organização nova, só do Zupt**, região São Paulo. **Separado do Vanzeiro**, sempre; nunca pausar, apagar ou reaproveitar um projeto do Vanzeiro.
- **GitHub**, como hoje.
- **Lovable fora do banco** (decisão do dono, 21/12/2026: "tem que ser o Supabase mesmo, Supabase, sem ser Lovable"): o Lovable não liga o banco, não cria tabelas e não guarda chaves do banco; o **Lovable Cloud não é usado**. Ele continua só publicando o app, como hoje.
- **Quem muda o banco:** o Claude, direto no projeto "zupt-teste" da organização "Zupt" (conferido antes de cada mudança, nunca um projeto do Vanzeiro), com cada mudança registrada no GitHub (`supabase/migrations`). A partir da Etapa 48, isso substitui a regra do `AGENTS.md` de pedir ao Lovable as mudanças do banco.
- **n8n:** não é preciso para o Zupt funcionar (17.3).

### 17.3 n8n

Não entra nas etapas do banco. Fica **opcional, depois da segurança**, só para avisos (WhatsApp, resumo do dia, alertas), se o dono confirmar. As regras de dinheiro e de pedido ficam sempre no banco e no app. Isso muda a decisão de 20/12/2026 (16.1), em que o n8n não entrava.

### 17.4 Decisões (valem com o "pode seguir" para a Etapa 48)

- **Agora, um banco só: o de teste.** Na Etapa 59, o banco de verdade começa limpo.
- **Uma conta por pessoa, com papéis**; cada área continua com o seu Entrar e o seu Sair (F14).
- **Celular por código e confirmação do e-mail na Etapa 57.** No banco de teste, a confirmação do e-mail fica desligada.
- **Uma cidade só** no começo.
- **Supabase grátis** para testar, se o limite de projetos grátis deixar (os do Vanzeiro contam); senão, o plano pago para a organização do Zupt.
- **Dados de exemplo** de hoje no banco de teste, com as contas de exemplo e a senha de teste 123456.
- **"Entrar com Google"** escondido até a chave do Google ficar pronta.
- **"Recomeçar com os dados de exemplo"** sai do Perfil do cliente e vira, no Painel da Zupt, **"Recarregar dados de teste"**, que só funciona no banco de teste (F8 muda assim a partir da Etapa 49).

### 17.5 Etapas

| Etapa | Fase                      | O que entrega                                                                                                                                     |
| ----- | ------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------- |
| 47    | Plano do banco            | Este plano (só documentos)                                                                                                                        |
| 48    | B0 — Ligar                | O Supabase do Zupt ligado ao app, sem o Lovable; as regras do repositório atualizadas; nenhuma tela muda                                          |
| 49    | B1 — Contas               | Entrar de verdade nas quatro áreas, papéis, perfil, endereços, cadastro do entregador, aceite do WhatsApp com a data, "Recarregar dados de teste" |
| 50    | B2 — Lojas e cardápio     | Lojas, cadastro e aprovação, horário, pagamento, entrega e bairros, seções, itens com opções e peso, fotos no Supabase, favoritas                 |
| 51    | B3 — Pedidos ao vivo      | Pedido gravado de uma vez, número e hora do banco, código de entrega, etapas, conversa, problemas, avisos e o pedido chegando na hora             |
| 52    | B4 — Entregadores         | Vínculos, chamados, quem pega primeiro leva, código conferido pelo banco, ganhos e pagamentos                                                     |
| 53    | B5 — Dinheiro e notas     | Cobrança das lojas (o fechamento continua calculado pelas regras de hoje), lançamentos, configurações e avaliações                                |
| 54    | B6 — Acabamento funcional | Aviso com o app fechado, "Carregando" e "Sem internet", listas por período; fim do que ficava só no aparelho. **O Zupt funciona no banco**        |
| 55    | S1 — Cada um vê só o seu  | Travas do banco por papel                                                                                                                         |
| 56    | S2 — O servidor confere   | Preço refeito no servidor com as mesmas regras do app, etapas, código de entrega escondido, avaliações, pagamentos e hora do servidor             |
| 57    | S3 — Contas e trote       | Celular por código, confirmação do e-mail com envio próprio, limite de tentativas e proteção contra robôs                                         |
| 58    | S4 — Lei de dados (LGPD)  | Excluir a conta, aceites com data, dados do cliente para o entregador só durante a entrega, contato do responsável e revisão do advogado          |
| 59    | S5 — Banco de verdade     | Banco de verdade limpo, chaves trocadas, cópias de segurança, avisos do Supabase zerados e teste final; depois, a primeira loja de verdade        |

Depois da Etapa 59: loja piloto, n8n e WhatsApp (se o dono confirmar), pagamento pelo Mercado Pago (16.18) e Play Store, cada um com a sua etapa.

### 17.7 Etapa 48 feita (21/12/2026)

- **O banco do Zupt:** projeto **"zupt-teste"**, na organização **"zupt"** (plano grátis), região São Paulo, numa conta do Supabase só do Zupt, separada do Vanzeiro. Código do projeto `ajgludnzgjplxvoaltom` (não é segredo).
- **O Lovable não tem banco ligado:** a janela de ligar o Supabase pelo Lovable foi cancelada; o projeto foi criado direto no Supabase.
- **O app ligado:** `src/lib/supabase.ts` tem o endereço e a chave pública, e um cliente do banco por área, cada um com a sua entrada guardada (F14). Nenhuma tela usa o banco ainda: tudo continua igual para quem usa o app.
- **As mudanças do banco** ficam em `supabase/migrations` (por enquanto, só a explicação; nenhuma tabela ainda).
- **O acesso do Claude:** um ambiente de trabalho só do Zupt, com uma chave que abre só o projeto "zupt-teste", guardada nos segredos do ambiente (nunca no chat nem no GitHub).
- **As regras do repositório** (`CLAUDE.md`) foram atualizadas: banco Supabase do Zupt, só de teste até a segurança; o Claude muda o banco, não o Lovable.

### 17.8 Etapa 49 feita (21/12/2026)

- **Contas de verdade:** e-mail e senha conferidos pelo banco no Entrar do app, do Painel da loja, do app do entregador e do Painel da Zupt. A conta criada num aparelho entra em qualquer outro.
- **Uma conta por pessoa, com papéis** (cliente, loja, entregador, dono). Cada área continua com o seu Entrar e o seu Sair (F14): sair do Painel da loja não sai do app. O papel de dono só existe na conta de exemplo do dono; ninguém vira dono criando conta.
- **No banco:** perfil (nome, celular, e-mail), endereços do cliente, cadastro do entregador (nome, celular, disponível, tela acesa; um celular por entregador) e o aceite dos avisos pelo WhatsApp com a data. O app não pede veículo hoje, então o veículo não entrou.
- **Criar conta com um e-mail que já existe:** se a senha for a mesma, a pessoa ganha o papel da área (por exemplo, a cliente vira também loja); se não for, aparece "Já existe uma conta com este e-mail. Entre com a sua senha."
- **"Esqueci a senha":** manda o e-mail de verdade; o link abre "Crie uma senha nova". No banco de teste, o e-mail só chega para quem é da equipe do Supabase (o dono) e no máximo 2 por hora.
- **"Para testar":** mostra a conta de exemplo e a senha 123456 (marina@, loja@, entregador@ e dono@exemplo.com).
- **"Entrar com Google":** escondido até a chave do Google ficar pronta.
- **"Recomeçar" saiu do Perfil do cliente** e virou, no Painel da Zupt → Configurações, **"Recarregar dados de teste"**: volta as contas de exemplo ao começo e limpa o aparelho. Uma trava no banco (`banco_de_teste`) impede de funcionar fora do banco de teste.
- **"Excluir minha conta"** (cliente e entregador) apaga a conta e os dados da pessoa no banco.
- **Não se entra mais sozinho como a Marina:** quem abre o app pela primeira vez está fora da conta.
- **Configuração do Supabase feita pelo Claude** (o dono não precisou mexer): confirmação de e-mail desligada (decisão I), endereço do app e do teste no computador liberados, senha com no mínimo 6 letras ou números.
- **No banco:** a mudança está em `supabase/migrations/20261221220000_contas.sql` e as contas de exemplo em `supabase/dados-de-teste.sql` (gerado por `scripts/dados-de-teste.ts` a partir de `src/lib/test-seed.ts`). Os avisos do Supabase sobre travas ficam para a Etapa 55 (17.1).
- **Continua no aparelho até a sua etapa:** lojas e cardápio (Etapa 50), pedidos (Etapa 51; por isso os pedidos de exemplo e "Meus pedidos" ainda são do aparelho, e um pedido de exemplo a caminho pode impedir "Excluir minha conta" naquele aparelho), entregadores ligados às lojas e ganhos (Etapa 52).

### 17.9 Etapa 50 feita (21/12/2026)

- **Lojas e cardápio no banco:** tudo o que a loja muda no Painel (perfil, endereço e contato, horário, "Aberta / Fechada", formas de pagamento, entrega, valor por entrega, taxa por bairro, som de pedido novo, WhatsApp da loja, seções e itens com opções e venda por peso) e o que o dono decide no Painel da Zupt (Situação da loja e cobrança) fica no banco e aparece igual em todos os aparelhos.
- **Quando aparece nos outros aparelhos:** ao abrir o app, quando ele volta para a tela e, com ele aberto, a cada 30 segundos. O aparelho guarda uma cópia, para abrir mesmo sem internet.
- **"Cadastrar loja"** grava a loja nova no banco, ligada à conta de loja que a criou; o dono aprova no Painel da Zupt e ela aparece para os clientes (com pelo menos um item, como antes).
- **As fotos das lojas** (logo, capa e itens) vão para o Supabase, sem o limite do celular. Se a foto não for enviada, aparece "Não deu para enviar a foto. Confira a internet e tente de novo." A foto do relato de problema continua no aparelho até a Etapa 51.
- **As favoritas** da cliente ficam na conta: marcadas num aparelho, aparecem no outro.
- **Continua no aparelho:** a impressora da loja (plano do banco, seção 8) e os entregadores de cada loja (Etapa 52).
- **Item apagado** fica marcado no banco (não some), para os pedidos antigos continuarem com o nome.
- **"Recarregar dados de teste"** volta também as lojas, os itens e as favoritas de exemplo; as lojas criadas nos testes saem.
- **No banco:** `supabase/migrations/20261221230000_lojas.sql` (tabelas das lojas, dos itens e das favoritas, a pasta "fotos" e os exemplos) e `20261221233000_lojas_ajuste.sql` (acerto do "Recarregar"); os exemplos em `supabase/dados-de-teste.sql`. Cada loja diz de qual conta é; a loja muda só as suas lojas e o dono muda a Situação e a cobrança. As travas completas ficam para a Etapa 55.

### 17.10 Etapa 51 feita (21/12/2026)

- **O pedido de uma vez só:** "Fazer pedido" manda tudo ao banco num passo só (itens com os preços do dia, opções e peso, endereço, pagamento e troco, conta rachada). Se uma parte falhar, nada é gravado e aparece "Não deu para fazer o pedido". O botão mostra "Enviando…" enquanto isso.
- **O banco dá o número, a hora e o código de entrega:** dois pedidos ao mesmo tempo nunca têm o mesmo número (o primeiro novo é o 1043). O código fica guardado à parte (na Etapa 56 ele fica escondido de quem não deve ver).
- **Cada etapa no banco:** quem mudou (cliente, loja, entregador ou dono), a data e a hora completas e o motivo (recusar, cancelar, confirmar sem código). "Pedido parado" conta pela hora que o banco deu ao pedido.
- **Ao vivo:** o banco avisa os aparelhos na hora quando um pedido, uma mensagem ou um aviso muda; o app também confere a cada 10 segundos e quando volta para a tela. O pedido toca no Painel da loja em outro aparelho (o som e o aviso de pedido novo valem para pedidos de qualquer aparelho).
- **Mudou em outro aparelho:** uma etapa nova só vale se o pedido ainda estava na etapa que o aparelho via. Se não, nada é gravado e aparece "Este pedido mudou em outro aparelho. Confira de novo."
- **No banco também:** a conversa, o problema relatado com a foto (a foto vai para o Supabase), a resposta da Zupt, as avaliações e os avisos da cliente ("Pedido aceito", "Saiu…"), com lido ou não.
- **"Meus pedidos"** mostra só os pedidos da conta que entrou; a loja vê os pedidos das suas lojas; o dono vê todos; até a Etapa 52, os entregadores veem todos (os vínculos com as lojas ainda ficam no aparelho).
- **Excluir minha conta:** os pedidos ficam com a loja e a Zupt como "Cliente", sem o celular, e os avisos saem.
- **"Recarregar dados de teste"** volta também os pedidos e os avisos de exemplo, feitos com a data de hoje.
- **No banco:** `supabase/migrations/20261222000000_pedidos.sql`. As travas completas ficam para a Etapa 55; o servidor conferindo preço, etapas e código, para a Etapa 56.
- **Continua no aparelho até a sua etapa:** os vínculos dos entregadores com as lojas, os ganhos e os pagamentos aos entregadores (Etapa 52); as comissões, os lançamentos e as configurações do dono (Etapa 53); quantas mensagens cada um já leu.

### 17.11 Etapa 52 feita (21/12/2026)

- **A lista de entregadores de cada loja fica no banco.** Pôr o celular de um entregador na lista é o convite. Ele vê o convite no celular dele e aceita ou recusa. Também pode pedir para entrar numa loja, e a loja aprova ou recusa. Tirar da lista ou "Sair da loja" desfaz o vínculo. Há um vínculo só por loja e entregador.
- **A loja vê o entregador como ele está:** "No app", "Sem app" ou "Convite enviado", e o "Disponível agora", mesmo com o entregador em outro aparelho.
- **O entregador vê só os pedidos das lojas em que trabalha** e os que estão (ou estiveram) com ele. Até a Etapa 51, todos viam todos.
- **"Quem pega primeiro leva", garantido pelo banco:** com dois entregadores tocando em "Peguei o pedido" juntos, o banco deixa um só levar; o outro vê "Outro entregador já pegou este pedido."
- **O código de entrega é conferido pelo banco:** com o código errado, nada é gravado e aparece "O código não confere." Confirmar sem o código, com o motivo, continua só para a loja (Etapa 34).
- **Ganhos e pagamentos no banco:** "Marcar como pago" fica gravado, e o entregador vê o valor como Recebido no celular dele. "Desfazer pagamento" volta as entregas para "Falta pagar", e o pagamento desfeito fica guardado no banco, com a data em que foi desfeito.
- **Ao vivo:** convite, vínculo, pedido para entrar, Disponível e pagamento aparecem nos outros aparelhos na hora, como os pedidos (17.10).
- **Excluir minha conta (entregador):** os vínculos e os pedidos para entrar saem; as lojas guardam o nome na lista e as entregas, e lá ele vira "Sem app".
- **"Recarregar dados de teste"** volta também as listas das lojas, os vínculos do Rafael e os pagamentos de exemplo.
- **No banco:** `supabase/migrations/20261222010000_entregadores.sql`. As travas completas ficam para a Etapa 55.
- **Continua no aparelho até a Etapa 53:** as comissões, os lançamentos e as configurações do dono, e quantas mensagens cada um já leu.

### 17.12 Etapa 53 feita (21/12/2026)

- **No banco agora:** a regra geral de cobrança, com o histórico das mudanças (cada mudança vale a partir de um mês) e o teste grátis; as configurações do dono (chave Pix, nome de quem recebe e dia do vencimento); "Avisar que paguei" (o dia em que a loja avisou) e "Recebida" (a forma, o dia e o vencimento); os lançamentos feitos à mão.
- **Já estavam no banco:** as regras próprias de cada loja, com o histórico, o teste grátis e a mensalidade (na loja, Etapa 50), e as avaliações (da loja, do entregador e as dos dois lados) e as notas que o dono tirou, com o motivo (nos pedidos, Etapa 51).
- **O fechamento do mês continua calculado pelo app**, pelas regras de hoje, a partir dos pedidos do banco. Os totais batem ao centavo entre o Painel da Zupt e o de cada loja. A comissão recebida entra sozinha nos lançamentos.
- **Ao vivo:** "Avisar que paguei" aparece na hora no Painel da Zupt, em outro aparelho, e "Recebida" aparece na hora no Painel da loja. A chave Pix nova aparece para as lojas.
- **Quem vê o quê, até a Etapa 55:** a regra geral e a chave Pix, todos; os fechamentos, a loja (os dela) e o dono; os lançamentos, só o dono.
- **Uma leitura do banco que cruzou uma mudança é jogada fora** e lida de novo, para a tela nunca voltar por um instante ao que era antes.
- **"Recarregar dados de teste"** volta também as configurações do dono, a regra geral, os fechamentos e os lançamentos de exemplo.
- **No banco:** `supabase/migrations/20261222020000_dinheiro.sql`.
- **Continua no aparelho:** quantas mensagens cada um já leu e as outras coisas que a Etapa 54 tira do aparelho.

### 17.13 Etapa 54 feita (22/12/2026) — o Zupt funciona no banco

- **Aviso com o app fechado:** chega no celular um aviso "Pedido novo" para a loja, quando entra um pedido, e "Pedido pronto" para os entregadores chamados (todos os disponíveis da loja ou o escolhido). Tocar no aviso abre o pedido. Vale com o Painel da loja ou o app do entregador fechado e com a tela apagada.
  - O celular pede licença no primeiro toque dentro do Painel da loja ou do app do entregador. Se a pessoa disser não, o app continua tocando só com ele aberto, como antes.
  - **No iPhone, só com o app instalado na tela de início** (o Safari não manda avisos de um site comum). No Android, funciona também pelo navegador.
  - O banco manda o aviso sozinho, pela função "avisos" do Supabase. A chave que assina os avisos fica guardada só no Supabase, nunca no app nem no GitHub.
  - Os pedidos de exemplo do "Recarregar dados de teste" não mandam aviso.
- **"Carregando…"** ao abrir o app, em qualquer tela, até o banco responder a primeira vez.
- **"Sem internet":** se o banco não responde ao abrir, a tela "Sem internet" com "Tentar de novo". Se a internet cai com o app aberto, aparece no alto a faixa "Sem internet" com "Tentar de novo", e a tela continua mostrando o que já tinha. Quando a internet volta, o app lê tudo de novo e a faixa some.
- **Listas por período:** em Pedidos, o Painel da Zupt começa em **Hoje**. As listas longas (Pedidos, Problemas e Avaliações) mostram 50 de cada vez, com o botão **"Mostrar mais"** embaixo.
- **Fim do que ficava só no aparelho:** quantas mensagens da conversa cada lado já leu agora fica no banco (a loja lê num aparelho e, no outro, a conversa já aparece lida).
- **Continua no aparelho de propósito (seção 8):** a sacola antes de pedir, a observação de cada item, as buscas recentes, a forma de pagamento escolhida, a divisão da conta antes de pedir e a impressora da loja.
- **No banco:** `supabase/migrations/20261222030000_acabamento.sql` e `20261222030100_acabamento_avisos.sql`; a função `supabase/functions/avisos`.
- **O teste do aviso no celular de verdade é do dono:** o navegador de teste do Claude não tem o serviço de avisos dos celulares. Foi conferido que o banco chama a função, que a função acha o celular certo (loja ou entregador) e manda o aviso, e que o app mostra o aviso que chega.

### 17.14 Etapa 55 feita (22/12/2026) — cada um vê só o seu

Começa a fase de segurança. O banco agora tranca, conta por conta, o que cada um vê e muda (a tabela "Quem vê o quê" da análise geral, 6.4):

- **Cliente:** vê só os pedidos, endereços, conversas e avisos dele; as lojas aprovadas e os itens. Não vê a cobrança das lojas, os fechamentos, os lançamentos, os pagamentos aos entregadores nem o perfil dos outros.
- **Loja:** vê só os pedidos das lojas dela, a cobrança e os fechamentos dela. Não abre o pedido de outra loja (a tela mostra "Loja não encontrada"). Não vê a avaliação que o entregador deu para ela (só a Zupt vê).
  - **Não muda o que é da Zupt:** a Situação da loja (só pede de novo a aprovação, de "Não aprovada" para "Aguardando"), a nota da loja, a cobrança e o "Recebida" da comissão. Uma loja nova nasce sempre "Aguardando".
  - Para criar loja, é preciso ter conta de loja.
- **Loja esperando aprovação:** só a própria loja e o dono veem; o cliente só vê depois de aprovada.
- **Entregador:** vê só as entregas que pegou e os pedidos prontos para os quais foi chamado (todos os disponíveis ou ele), numa loja à qual está ligado. Não vê os outros entregadores. Não se põe sozinho na lista de uma loja: só aceita ou recusa o convite de uma loja que o chamou, pede para entrar e sai.
- **Dono da Zupt:** vê tudo o que precisa: lojas, pedidos, problemas, avaliações (também a do entregador para a loja), comissões e lançamentos.
- **Conversa:** cada um escreve e marca como lido só do seu lado do pedido.
- **Fotos dos problemas:** ficam numa pasta fechada. Só o cliente do pedido, a loja e o dono abrem, e cada vez com um endereço que vale uma hora. A foto não abre pelo endereço aberto.
- **Sem conta** (quem só abre o site): vê só as lojas aprovadas e os itens; nenhum pedido.
- **Teste das travas:** `supabase/tests/travas.sql` entra com cada conta de exemplo e com uma segunda loja (criada só durante o teste) e tenta ler e mudar o que é dos outros. São 50 testes; tudo é desfeito no fim do teste.
- **No banco:** `supabase/migrations/20261222040000_travas.sql`, `20261222040100_travas_ajuste.sql`, `20261222040200_travas_ajuste_lojas.sql` e `20261222040300_travas_peguei.sql` (quando dois entregadores tocam em "Peguei" juntos, o segundo continua vendo "Outro entregador já pegou este pedido."). As funções que só as travas usam saíram do alcance do app; a cobrança de cada loja foi para uma tabela própria; as versões antigas de duas funções foram apagadas.
- **Depois desta etapa, o dono precisa publicar no Lovable:** a versão publicada antes desta etapa lê a cobrança no lugar antigo e não abre as lojas.
- **Fica para as próximas etapas, como no plano:**
  - Etapa 56: o código de entrega escondido da loja e do entregador; quem pode mudar cada etapa do pedido conferido no servidor;
  - Etapa 57: o celular do entregador confirmado por código (hoje quem muda o celular no cadastro pode se passar por outro entregador) e as senhas vazadas recusadas;
  - Etapa 58: o endereço e o celular do cliente para o entregador só durante a entrega;
  - Etapa 59: os avisos de segurança do Supabase que ainda aparecem para as funções que o app chama (elas conferem quem chamou por dentro).

### 17.15 Etapa 56 feita (22/12/2026) — o servidor confere

O que o celular decidia sozinho agora o servidor confere:

- **O preço do pedido vem do servidor.** O celular manda só a sacola e as escolhas (o endereço, a forma de pagamento e a conta rachada). O servidor, numa função do Supabase chamada "pedido", lê as lojas, os itens, a cobrança e a regra geral no banco e refaz o pedido **com as mesmas regras do app** (`src/lib/order-check.ts`, usado no app e no servidor; não há uma segunda cópia das regras). Ele também confere se a loja está aberta, o pedido mínimo, a forma de pagamento e os itens. O endereço e o nome do cliente vêm do banco.
  - Se o servidor não puder fazer o pedido, a sacola diz por quê (por exemplo, "A loja fechou. Dá para pedir quando ela abrir.").
  - O celular não grava mais o pedido direto no banco.
  - A função é montada com as regras de `src/lib` antes de ir para o Supabase. **Quando uma regra de preço mudar, a função é montada e enviada de novo** (o jeito está no começo de `supabase/functions/pedido/index.ts`). O servidor lê o dia e a hora de Brasília, como o celular.
- **Quem muda cada etapa:** o banco só aceita as mudanças de etapa da seção 8 (a mesma lista do app; um teste confere que as duas são iguais), por quem cuida do pedido:
  - o cliente só cancela antes da loja aceitar, manda o relato e avalia;
  - a loja só mexe nos pedidos das lojas dela e não pula etapas; Recusar e Cancelar pedem motivo;
  - o entregador só pega o pedido no nome dele e só leva até Entregue o pedido que está com ele, sempre com o código;
  - a Zupt só tira ou devolve avaliações e responde os relatos.
  - Cada um só muda o que é seu no pedido (por exemplo, ninguém muda o preço depois).
  - A hora de cada etapa e a previsão de chegada são as do servidor. O valor da entrega para o entregador é o do banco.
  - Os avisos de cada etapa para o cliente só entram se a mudança entrou. A loja só manda o aviso de mensagem, e a Zupt, o da resposta ao relato.
- **O código de entrega fica escondido da loja e do entregador:** só o cliente do pedido (e a Zupt) vê. Na tela da loja e na do entregador, digita-se o código que o cliente disser, e o banco confere.
- **Avaliações:** uma de cada tipo por pedido, até 7 dias depois do dia do pedido, de 1 a 5 estrelas, com o dia do servidor. Só o cliente escreve comentário, e só para a loja.
- **Pagamentos aos entregadores:** o valor é o das entregas dele naquela loja ainda não pagas, sem pagar a mesma entrega duas vezes. O dia é o do servidor. Desfazer só marca quando foi desfeito.
- **Os prazos usam a hora do servidor:** o app pergunta a hora ao banco e conta por ela os 7 dias para avaliar, o "parado" e o horário das lojas. Mudar a hora do celular não muda os prazos.
- **Testes:** `supabase/tests/servidor.sql` (51 testes, tudo desfeito no fim) e os testes do app.
- **No banco:** `supabase/migrations/20261222050000_servidor_confere.sql`, `20261222050100_servidor_confere_ajuste.sql` e `20261222050200_servidor_confere_leitura.sql`; a função `supabase/functions/pedido`.
- **Depois desta etapa, o dono precisa publicar no Lovable:** a versão publicada antes desta etapa grava o pedido do jeito antigo, que não existe mais.
- **Fica para as próximas etapas, como no plano:** o celular confirmado por código (Etapa 57); o endereço e o celular do cliente para o entregador só durante a entrega (Etapa 58); os avisos de segurança do Supabase zerados (Etapa 59).

### 17.16 Etapa 57 feita em parte (22/12/2026): contas e trote

O que já funciona no banco de teste:

- **O celular é confirmado por código.** O banco manda um código de 6 números para o celular. Digitar o código confirma o celular na conta. O código vale 10 minutos, e o banco manda no máximo um código por minuto.
  - **O entregador** confirma o celular antes de ver as entregas, os ganhos e as lojas (as lojas chamam o entregador pelo celular). A tela Conta continua aberta, para trocar o celular ou sair. Se ele trocar o celular, confirma o novo.
  - **O cliente** confirma o celular no primeiro pedido. Ao tocar em "Fazer pedido", a tela "Confirme o seu celular" aparece. Depois do código, a sacola volta e o pedido vai. Nos outros pedidos, não pede mais (só se ele trocar o celular).
  - **O servidor confere:** a função "pedido" não faz o pedido de quem não confirmou o celular. E o banco só reconhece o entregador pelo celular confirmado: mudar o celular no cadastro sem o código não faz ninguém virar outro entregador.
  - **Um celular só pode estar confirmado em uma conta.**
  - **Enquanto o envio de SMS não estiver ligado**, o código aparece na própria tela, num quadro "Para testar" (só no banco de teste; sai na Etapa 59, como os outros "Para testar"). As contas de exemplo (Marina e Rafael) já vêm com o celular confirmado.
- **Limite de tentativas:**
  - **código de entrega:** depois de 5 códigos errados no mesmo pedido, o banco para de conferir por 15 minutos ("Muitos códigos errados neste pedido…"). A loja ainda pode confirmar a entrega sem o código, com o motivo (Etapa 34);
  - **código do celular:** no máximo um por minuto;
  - **entrar:** o banco já limita as tentativas seguidas ("Muitas tentativas seguidas…").
- **Testes:** `supabase/tests/celular.sql` (16 testes, tudo desfeito no fim), os testes do app e testes no navegador: entregador novo, cliente no primeiro pedido, código errado, o celular de outra conta.
- **No banco:** `supabase/migrations/20261222060000_celular_por_codigo.sql` e `20261222060100_limite_de_tentativas.sql`. Nas configurações de contas do Supabase, o código pelo celular foi ligado: o código fica guardado no banco (para o "Para testar"), e o texto do SMS é "Zupt: o seu código é …".

**O que espera o dono** (cada um é uma conta num serviço de fora; as chaves são digitadas pelo dono no painel do Supabase, **nunca no chat nem no GitHub**):

1. **Envio de SMS de verdade:** uma conta num serviço de SMS que o Supabase aceita (por exemplo, Twilio). Com ela, o código chega no celular, e o quadro "Para testar" deixa de ser preciso. Cada SMS tem um custo pequeno (seção 7 do plano do banco).
2. **Confirmação do e-mail:** precisa do **domínio da Zupt** (seção 7 do plano do banco) e de um serviço de envio de e-mail (por exemplo, Resend), ligados no Supabase. Só então a confirmação do e-mail é ligada e os e-mails saem com os textos da Zupt em português. Os textos já estão prontos em `supabase/auth/textos-dos-emails.json`: o Supabase grátis só deixa trocar os textos com o envio próprio ligado.
3. **Proteção contra robôs no cadastro:** uma conta grátis da Cloudflare (Turnstile) ou do hCaptcha. O dono põe a chave secreta no Supabase, e o Claude liga a caixinha "Não sou um robô" nas telas de criar conta e entrar.

- **A senha vazada:** a proteção do Supabase que recusa senhas já vazadas na internet só existe no plano pago. Fica anotada para a Etapa 59 (banco de verdade).

**Adiantado em 22/12/2026 (versão 7.15): a caixinha "Não sou um robô" pronta, desligada.**

- **Onde fica:** no Entrar e no Criar conta das quatro áreas (app, Painel da loja, app do entregador e Painel da Zupt), logo acima do botão principal. Também no "Esqueci a senha": com a proteção ligada, o Supabase pede a caixinha para mandar o e-mail da senha nova. Sem ela, esse e-mail deixaria de sair.
- **Desligada e invisível até a chave:** sem a chave, nenhuma tela muda (conferido no navegador, imagem por imagem, nas 8 telas) e o app manda ao Supabase exatamente o que mandava antes.
- **Com a chave:** a caixinha aparece; sem marcá-la, o botão mostra "Confirme na caixinha que você não é um robô.". Se o Supabase recusar, aparece "Não deu para confirmar que você não é um robô. Confirme de novo na caixinha e tente outra vez.". Cada confirmação vale para uma tentativa; depois de uma tentativa que não deu certo, a caixinha confere de novo.
- **Serve para os dois serviços** do plano: Cloudflare Turnstile ou hCaptcha. No celular estreito (320 px), a caixinha usa o tamanho pequeno.
- **Como ligar, nesta ordem, para não trancar ninguém:**
  1. o dono cria a chave grátis (Cloudflare Turnstile ou hCaptcha), com o endereço do app;
  2. o dono passa ao Claude a **chave pública** (site key; não é segredo), e o Claude põe em `ROBOT_CHECK`, em `src/lib/robots.ts`;
  3. o dono publica o app no Lovable;
  4. só então o dono digita a **chave secreta** no Supabase (Authentication → Attack Protection → CAPTCHA), nunca no chat nem no GitHub.
- **Chave pública ligada em 22/12/2026:** o dono criou a chave grátis no Cloudflare Turnstile (widget "Zupt", endereço `zupt-bites-and-bills.lovable.app`) e passou a chave pública. A caixinha aparece **só no endereço publicado do app**: na prévia do Lovable a chave não funciona, e lá a caixinha continua desligada. Falta: publicar o app, conferir no celular e, depois, a chave secreta no Supabase. Como a chave secreta apareceu numa foto no chat, ela é trocada por uma nova no Cloudflare antes de ir para o Supabase.
- **No código:** `src/lib/robots.ts` (a chave e as regras), `src/components/RobotCheck.tsx` (a caixinha) e `src/lib/auth.ts` (a confirmação vai junto do Entrar, do Criar conta e do Esqueci a senha). Testes: `src/test/robots.test.ts` e `src/test/robot-check.test.tsx`.
- **Depois desta etapa, o dono precisa publicar no Lovable:** a versão publicada antes desta etapa não mostra a tela do código, e o servidor já recusa o pedido de quem não confirmou o celular.

### 17.17 Etapa 58 feita em parte (22/12/2026): lei de dados (LGPD)

O que já funciona no banco de teste:

- **O entregador vê o cliente só durante a entrega, também no banco.** A regra da Etapa 28 (antes de pegar, só o bairro; depois de pegar e até entregar, o nome, o celular e o endereço completo; depois de entregue, só a loja, o dia, o bairro e o valor) era seguida pelas telas, mas o banco mandava tudo para o celular do entregador. Agora o nome, o celular e o endereço do cliente ficam guardados à parte do pedido. O banco só entrega esses dados ao entregador enquanto o pedido está com ele (Saiu para entrega ou Chegou). No pedido fica só o bairro e a cidade. O cliente, a loja e a Zupt continuam vendo tudo.
- **A conversa do pedido é só da loja com o cliente** (e da Zupt): o banco deixou de mandar a conversa para o entregador.
- **Os aceites com data:** ao criar a conta (cliente, loja ou entregador), o banco guarda o aceite dos Termos de uso e da Política de privacidade com a data do servidor e a versão dos textos (`TERMS_VERSION` em `src/lib/account.ts`). O app não consegue mudar essa data. O aceite dos avisos pelo WhatsApp continua com a data, como na Etapa 49.
- **Excluir a conta guardando só o que a lei manda:**
  - apaga os dados, os endereços, as favoritas, os avisos, os aceites, os códigos do celular e os avisos no celular;
  - os pedidos já feitos ficam com a loja, porque são o registro dela, sem o nome, o celular e o endereço: só o bairro e a cidade;
  - a janela "Excluir sua conta?" diz isso.
- **A Política de privacidade conta onde os dados ficam** (no Supabase, em São Paulo), que guardamos a data do aceite e o que fica depois de excluir a conta.
- **Testes:** `supabase/tests/lgpd.sql` (25 testes, tudo desfeito no fim), os testes do app e testes no navegador.
- **No banco:** `supabase/migrations/20261222070000_lei_de_dados.sql`.

**O que espera o dono:**

1. **O contato do responsável pelos dados** (nome e e-mail de quem responde pelos dados na Zupt; a lei chama de "encarregado"). Ele entra na Política de privacidade e nos Termos, no lugar de "(a definir)".
2. **A revisão do advogado** nos Termos de uso e na Política de privacidade. Até lá, os dois continuam com o aviso "Texto provisório, para teste".

- **Depois desta etapa, o dono precisa publicar no Lovable:** a versão publicada antes desta etapa não lê o nome, o celular e o endereço do cliente no lugar novo.

**Adiantado em 22/12/2026 (versão 7.15):**

- **O contato do responsável pelos dados fica num lugar só** (`DATA_CONTACT`, em `src/lib/account.ts`), valendo para os Termos de uso ("Contato") e para a Política de privacidade ("Contato do responsável pelos dados"). Continua "(a definir)"; nada muda nas telas. Quando o dono informar o nome e o e-mail, o Claude muda só ali e sobe a versão dos textos (`TERMS_VERSION`).
- **A folha para o advogado:** [docs/revisao-do-advogado.md](revisao-do-advogado.md), em português simples, com o que o dono leva e as perguntas para a revisão dos Termos e da Política.

### 17.18 Etapa 59 feita em parte (22/12/2026): banco de verdade

O que já está pronto:

- **Os avisos de segurança do Supabase:** de 13, sobrou 1. As funções que o app chama passaram a rodar por dentro do banco, onde o app não enxerga, cada uma conferindo quem chamou. As duas tabelas internas ganharam regra escrita. O que sobrou ("senha vazada") só some no plano pago do Supabase.
- **O banco de verdade começa sem as coisas de teste.** O app pergunta ao banco se ele é o de teste. Só no banco de teste aparecem:
  - os quadros "Para testar" (Entrar das quatro áreas e o código do celular);
  - o "Recarregar dados de teste" do dono.
    No banco de verdade, eles somem, e o banco recusa recarregar e mostrar o código.
- **O teste final completo** passou no banco de teste: as quatro áreas em aparelhos separados (testes das Etapas 49 a 58), as 143 telas e os testes do banco (travas, servidor, celular e lei de dados).
- **No banco:** `supabase/migrations/20261222080000_avisos_de_seguranca.sql`.

**O que espera o dono:**

1. **A decisão B (seção 6 do plano do banco):** o banco de verdade é um projeto novo no Supabase, ou o banco de teste limpo. **Recomendação: um projeto novo**, só para o Zupt de verdade. O banco de teste continua para o dono testar, e o de verdade nasce limpo, com chaves novas.
2. **O plano pago do Supabase** na organização do Zupt (cerca de US$ 25 por mês, seção 12 do plano do banco): traz as cópias de segurança diárias e a proteção contra senha vazada. O plano grátis não tem cópia de segurança diária.
3. **Com o plano pago, o dono cria o projeto novo** (região São Paulo) e salva no ambiente do Claude um token que abra só esse projeto, como na Etapa 48. Depois, o Claude monta o banco com as mudanças registradas no GitHub, deixa o banco como "não é de teste", liga as cópias de segurança e confere os avisos de segurança.
4. **Antes da primeira loja de verdade:** os itens das Etapas 57 e 58 (SMS, domínio e e-mail próprio, proteção contra robôs, contato do responsável pelos dados e revisão do advogado).

**Adiantado em 22/12/2026 (versão 7.15): o roteiro do banco de verdade.**

- **O roteiro:** [`supabase/banco-de-verdade`](../supabase/banco-de-verdade/README.md). Ele aplica, na ordem, as mesmas mudanças do banco de teste, sem os dados de teste (`supabase/dados-de-teste.sql` fica de fora). Depois, o acerto final deixa o banco como "não é de teste" e manda os avisos para a função do projeto novo. Por fim, a conferência, que só lê. As funções de teste continuam no banco, mas recusam fora do banco de teste.
- **Conferido num banco vazio e separado:** um Postgres 17 na máquina do Claude, com a base de um projeto novo do Supabase. Não foi no Supabase, não foi no "zupt-teste" e não teve conta nova. As 19 mudanças montaram sem erro e a conferência deu **40 de 40 ok**: nenhuma conta, todas as tabelas vazias, as pastas de fotos certas, as travas ligadas e as funções de teste recusando. O resultado está em `supabase/banco-de-verdade/conferencia-local/`.
- **O passo a passo do dono:** [`docs/banco-de-verdade-passo-a-passo.md`](banco-de-verdade-passo-a-passo.md). Ele diz o que o dono decide antes, o que faz, o que o Claude faz e o que o dono faz depois.
- **Decisão do dono (22/12/2026):** "o plano pago aí, esse daí é por último, tá? Eu não quero pagar nada agora não." O plano pago, o projeto novo e a montagem do banco de verdade ficam para o fim. Até lá, nada é pago e o banco de teste continua como está.
- **Achado:** o banco novo começa sem nenhuma conta de dono. Depois de montado, o dono cria a conta dele no app de verdade e diz o e-mail ao Claude. O Claude libera o Painel da Zupt para essa conta. As Configurações do Painel da Zupt (Pix, quem recebe, vencimento e regra de cobrança) também começam vazias.

### 17.19 Plano de finalização (22/12/2026): piloto numa hamburgueria, sem gastar nada no começo

Pedido do dono: "Quero que você faça então uma outra auditoria completa (…) faz um plano para a gente fazer por etapa (…) Lembrando que eu não quero gastar nada de início nele (…) você vai salvar uma contraprova".

- **Onde está:** na [contraprova da finalização](contraprova-finalizacao.md). Ela é lida no começo e no fim de cada etapa da finalização e só ganha marcações e anotações.
- **O que tem:**
  - a auditoria: o que já funciona, o que impede o piloto (B1 a B9) e os riscos do plano grátis;
  - as ferramentas que faltam, com a saída grátis de cada uma;
  - as decisões do dono (D1 a D8);
  - as etapas F0 a F7: primeiro o que o dono faz à mão hoje, e o teste final por último, como o dono decidiu;
  - a lista "Não pode quebrar" da finalização.
- **Achados novos da auditoria:**
  - com o banco vazio, quem usa de verdade veria exemplos: endereços, "Buscas recentes", as lojas de exemplo sem nenhuma loja no banco e o Pix de exemplo na cobrança;
  - "Avisos" do cliente sem nenhum aviso fica em branco;
  - a tela de entrar do Painel da Zupt só aceita o e-mail de exemplo do dono;
  - no banco de verdade, sem envio de SMS e de e-mail próprio, o código do celular e o "Esqueci a senha" não chegam a ninguém.
- **Correção:** a chave secreta da caixinha "Não sou um robô" vai **só no banco de verdade**. No "zupt-teste", ela trancaria o Entrar da prévia do Lovable e dos testes, onde a caixinha não aparece. Esta correção vale mais que a anotação antiga do checklist, que dizia "zupt-teste".
- **Situação:** proposta. Nada começa antes das decisões e do "pode seguir" do dono.
- **Decisão do dono (22/12/2026):** "pode seguir com as recomendações". Valem D1 (projeto novo e grátis), D2 (código do celular pelo WhatsApp, com um toque), D3 (Gmail da Zupt) e D8 (os dois bancos pelo endereço). Esperam resposta: D4 (e-mail do dono), D5 (contato dos dados), D6 (advogado) e D7 (cobrança no piloto).
- **D4 respondida (22/12/2026):** "D4 pode ser o Gmail da Zupt". O e-mail do dono no app é o Gmail da Zupt (o mesmo da D3); entra no banco de verdade na Etapa F3. O banco de teste continua com `dono@exemplo.com`. Faltam D5, D6 e D7.
- **D5 respondida em parte (22/12/2026):** "D5 pode ser o Gmail da Zupt também". O contato dos dados é o Gmail da Zupt; faltam o endereço exato e o nome que aparece junto. O texto continua "(a definir)" até lá.
- **Nome do contato aprovado (22/12/2026):** "ok para Equipe Zupt". Falta só o endereço exato do Gmail da Zupt.
- **Projeto do banco de verdade criado pelo dono (22/12/2026):** "zupt", organização "zupt", São Paulo, plano grátis, código `yihzxcrwzivmagmhvxpx` (endereço `https://yihzxcrwzivmagmhvxpx.supabase.co`; chave pública `sb_publishable_ojA5Mgpna4LjWh7QEJiHKA_dVxFXCC5`). Ainda vazio; a outra conversa do Zupt monta na F3. O app só passa a usá-lo depois de montado e conferido.
- **F1 ligada (22/12/2026):** depois da F3 (feita pela outra conversa do Zupt: 21 mudanças, 40 de 40, funções ativas, Entrar igual ao teste, 0 avisos de segurança), o endereço publicado passa a usar o banco de verdade `yihzxcrwzivmagmhvxpx`, com o dono `zupt.br@gmail.com`. Vale quando o dono publicar no Lovable. A prévia do Lovable e os testes continuam no `zupt-teste`.
- **Gmail da Zupt informado (22/12/2026): zupt.br@gmail.com.** Os Termos e a Política mostram "Equipe Zupt — zupt.br@gmail.com" (versão dos textos `2026-12-22.3`). É o e-mail do dono no banco de verdade (entra na F3) e o que manda os e-mails do app (D3).
- **O dono deixou as escolhas com o Claude (22/12/2026):** "Sempre faça aí o que você achar recomendado, tá?" Vale para o recomendado dentro do plano, sem gastar nada, sem mudar o que já funciona e sem tocar no Vanzeiro. **D6:** o advogado revisa antes de abrir para outras lojas; no piloto, os textos ficam provisórios. **D7:** 1 mês de teste grátis só para a hamburgueria do piloto, marcado na cobrança da loja (F6); depois, 8%. A regra geral não muda.
- **Etapa F1 feita (22/12/2026, versão 7.17):** os dados de cada banco ficam num lugar só (`src/lib/bancos.ts`). O endereço publicado do app usa o banco de verdade, e a prévia do Lovable, o computador e os testes usam o de teste. Até a Etapa F3, o banco de verdade não existe, e tudo continua no de teste. Cada banco guarda a entrada e o estado com nomes próprios no aparelho; o de teste, com os mesmos de antes. Nada muda nas telas.
- **Etapa F2 feita em parte (22/12/2026, versão 7.18):** no banco de verdade, o app começa vazio e mostra só o que está no banco: nenhum endereço, busca, loja, item, pedido, aviso, entregador, conta, Pix ou quem recebe de exemplo (`src/lib/exemplos.ts`). No banco de teste, tudo igual. As telas vazias usam as frases que já existiam ("Ainda não há lojas…", "Você ainda não tem endereço…"). Falta a frase de "Avisos" sem nenhum aviso, que espera o dono.
- **Frase de "Avisos" aprovada (22/12/2026):** "Nenhum aviso por enquanto. Os avisos dos seus pedidos aparecem aqui.", com o sininho. Vale nos dois bancos (quem ainda não tem aviso). Etapa F2 feita.
- **Etapa F4 pronta (22/12/2026, versão 7.19), textos aprovados pelo dono no mesmo dia ("ok para os textos, pode seguir"):** o código do celular chega pelo WhatsApp. O banco guarda o código como antes; só o dono vê, no Painel da Zupt (Visão geral, cartão "Códigos do celular"), os códigos dos últimos 10 minutos, cada um com "Mandar pelo WhatsApp". A tela "Confirme o seu celular" e a Política passam a falar em WhatsApp; a versão dos textos sobe para `2026-12-22.2`. Mudança do banco `20261222090000_codigo_pelo_whatsapp.sql`, conferida num banco separado (40 de 40; teste novo 11 de 11).

### 17.6 Como cada etapa anda

- **Ciclo:** plano nesta seção e no checklist → o Claude cria as tabelas da etapa direto no Supabase do Zupt e registra no GitHub (o dono não cola nada) → código → testes, build e navegador com as quatro áreas em aparelhos separados → merge → o dono testa no celular → "pode seguir".
- **Nada do banco é pedido ao Lovable.**
- **Até a Etapa 54, o banco só ganha tabelas:** nada é apagado ou renomeado, para a versão anterior do app continuar funcionando.
- **Se algo der errado:** um "desfazer" volta o app para a versão anterior, sem reescrever o histórico; os dados de teste voltam com "Recarregar dados de teste".
- **Os nomes de hoje continuam** (endereço da loja, código do item, número do pedido); **dinheiro em centavos**; **horário de Brasília** nas telas.
