# Zupt — Fonte da verdade

> **Este arquivo manda.** Tudo o que o app vai ter está escrito aqui. O que não está aqui **não é feito**.
> Versão 3 — 19/12/2026. Só muda com aprovação expressa do dono (veja a seção 13).

Acompanhe o andamento em [`docs/checklist.md`](checklist.md).

**Antes de cada etapa**, leia a linha dela na seção 9 e tudo o que a tabela "O que consultar" (seção 9) manda ler: as telas da seção 5, os botões da seção 7 e as regras da seção 8. O que não estiver escrito ali não é feito.

---

## 1. Regras de ouro (nunca quebrar)

1. **Sem banco de dados.** Nada de Supabase, servidor, API, login real, pagamento real, e-mail real, mapa ou GPS. O app funciona só com **dados de exemplo** e com o que a pessoa faz nele, tudo guardado no próprio aparelho (seção 8).
2. **Só o que está neste arquivo.** Nenhuma tela, botão, campo, texto ou regra fora daqui. Ideia nova vai para a seção 12 ("Ideias para depois") e **não é feita**, a não ser que o dono aprove uma mudança deste arquivo.
3. **Cores, fonte e logo não mudam.** Só os tokens de `src/styles.css` (seção 3). O logo `ZuptLogo` é intocável. Nenhuma cor nova.
4. **O visual aprovado não muda.** As telas que já existem mantêm o desenho; ganham apenas o que a etapa manda.
5. **Todo botão tem uma ação** (seção 7). No final não pode sobrar nenhum aviso "Em breve".
6. **Dinheiro sempre em centavos**, calculado só em `src/lib/` (nunca na tela) e coberto por testes.
7. **Dados de exemplo só em `src/lib/sample-data.ts`; fotos só em `src/lib/photos.ts`** (regras do `AGENTS.md`).
8. **Uma etapa por vez, na ordem da seção 9.** Cada etapa termina com testes e build passando, checklist marcado, merge na `main` e o "pode seguir" do dono antes da próxima.
9. **O projeto é sincronizado com o Lovable.** Nunca reescrever o histórico (nada de force push). A `main` sempre funcionando.
10. **Celular primeiro.** Largura máxima de 480 px, botões com pelo menos 44 px, uma ação principal por tela, textos curtos em português simples.
11. **A mesma palavra sempre com o mesmo sentido** (seção 4).

---

## 2. O que é o Zupt

App de pedidos para **comida (restaurantes), mercado, farmácia e pet**, com o recurso **Rache a conta**: cada amigo escolhe e paga a sua parte no Pix.

O sistema tem **três lados no mesmo app**:

- **Cliente** — escolhe a loja, monta a sacola, faz o pedido, acompanha, avalia. Cada loja tem a sua página, como um site próprio, com um link para compartilhar (Etapa 11).
- **Loja** (restaurante, mercado, farmácia ou pet) — recebe o pedido, aceita, prepara, envia e confirma a entrega; cuida dos itens, do perfil da loja (logo, capa, endereço, horário), da entrega e vê as vendas.
- **Dono da Zupt** — no **Painel da Zupt** (Etapas 12 e 13): aprova, suspende e acompanha as lojas, vê todos os pedidos e a comissão, e responde aos problemas relatados pelos clientes.

Regras do negócio (já estão no código e continuam valendo):

- O pagamento é **na entrega**: Pix, cartão ou dinheiro (com troco). Na conta rachada, a parte de cada amigo é paga no Pix (simulado).
- O **entregador é da loja**.
- A **Zupt fica com 8% dos itens**, a **loja com o resto** e o **entregador com a taxa de entrega**.
- A sacola tem **uma loja por vez**; trocar de loja pede confirmação.

No protótipo, **a mesma pessoa testa os três lados**: compra como cliente, administra as lojas pelo **Painel da loja** e, entrando com o e-mail do dono (`dono@exemplo.com`), usa o **Painel da Zupt**.

**Limites do protótipo (somem quando houver banco de dados):**

- Qualquer conta abre o painel de qualquer loja, para dar para testar os dois lados. Com banco, cada lojista verá só as suas lojas.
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

| Palavra           | Significado                                                    |
| ----------------- | -------------------------------------------------------------- |
| Sacola            | Itens escolhidos antes de fazer o pedido                       |
| Fazer pedido      | Enviar a sacola para a loja                                    |
| Item              | Qualquer coisa vendida pela loja (prato ou produto de mercado) |
| Aguardando a loja | Pedido enviado, a loja ainda não aceitou                       |
| Aceito            | A loja aceitou                                                 |
| Preparando        | A loja está preparando                                         |
| Saiu para entrega | O entregador saiu com o pedido                                 |
| Chegou            | O entregador chegou ao endereço                                |
| Entregue          | A loja confirmou a entrega com o código                        |
| Recusado          | A loja não aceitou (sempre com motivo)                         |
| Cancelado         | O cliente cancelou antes de a loja aceitar                     |
| Código de entrega | 4 números que o cliente diz ao entregador                      |
| Conta rachada     | Pedido dividido entre amigos                                   |
| Aberta / Fechada  | Se a loja está recebendo pedidos                               |
| Indisponível      | Item que a loja pausou                                         |
| Painel da loja    | O lado da loja dentro do app                                   |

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

**F1 — Comprar.** Início → loja → item (quantidade e observação) → Adicionar → Ver sacola → conferir endereço e pagamento → **Fazer pedido** → tela de acompanhamento em "Aguardando a loja".

**F2 — A loja atende o pedido.** Perfil → Quero vender no Zupt → escolher a loja → Pedidos (aba Novos) → abrir o pedido → **Aceitar** → **Começar a preparar** → **Saiu para entrega** (escolhe o entregador) → **Entregador chegou** → **Confirmar entrega** (digita o código que o cliente diz). Cada passo aparece na hora para o cliente, com aviso no sininho.

- A loja pode **Recusar** (escolhendo um motivo) enquanto o pedido está em "Aguardando a loja".
- O cliente pode **Cancelar pedido** enquanto ele está em "Aguardando a loja".

**F3 — Conta rachada.** Sacola → Convidar (ou Início → Convidar amigos) → adicionar os amigos pelo nome → dizer quem pediu cada item → cada amigo vê quanto paga → "Ver Pix" de cada amigo → Marcar como pago → Pronto → Fazer pedido. Quem paga na entrega acerta o que faltou.

**F4 — Depois da entrega.** Acompanhar → Avaliar (estrelas e comentário) ou Tive um problema (motivo, texto e foto). A nota e o relato chegam ao pedido no Painel da loja. "Repetir" põe os mesmos itens na sacola.

**F5 — Conta.** Entrar, Entrar com Google, Criar conta (com o aceite dos Termos de uso e da Política de privacidade, Etapa 14), Esqueci a senha, Editar perfil, Excluir minha conta (Etapa 14) e Sair. Sem estar na conta dá para olhar as lojas e montar a sacola, mas para **fazer pedido**, ver **Pedidos**, **Perfil**, **Painel da loja** e **Painel da Zupt** é preciso entrar.

**F6 — Cuidar da loja.** Painel → loja → Itens (criar, editar, pausar, apagar) → Dados da loja (aberta ou fechada; e, a partir da Etapa 10, Perfil da loja, Endereço e contato, Horário, Entrega e entregadores) → Vendas. **Cadastrar loja** cria uma loja nova em 4 passos (Etapa 10) e, a partir da Etapa 12, a envia para aprovação. Tudo aparece na hora no app do cliente.

**F7 — Conversar e ligar.** No acompanhamento: Mensagem (conversa com a loja) e Ligar (mostra o celular do entregador e liga). No painel: as mesmas mensagens e Ligar para o cliente. A partir da Etapa 9, cada lado vê quantas mensagens novas chegaram, e a loja vê "Nova mensagem" no cartão do pedido.

**F8 — Recomeçar.** Perfil → Recomeçar com os dados de exemplo → tudo volta ao começo.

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

| Botão                             | O que faz                                                                                                                                               | Etapa |
| --------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------- | ----- |
| Sininho (topo)                    | Abre Avisos. Bolinha rosa se houver aviso não lido                                                                                                      |       |
| Endereço (topo)                   | Abre Meus endereços                                                                                                                                     |       |
| Campo "Buscar prato ou loja"      | Filtra lojas e itens na própria tela enquanto digita                                                                                                    |       |
| Filtros (ao lado da busca)        | Abre Buscar                                                                                                                                             |       |
| Comida / Mercado / Farmácia / Pet | Mostra só as lojas da categoria; tocar de novo tira o filtro                                                                                            |       |
| Repetir (Seu último pedido)       | Põe na sacola os itens do **último pedido entregue** e abre a Sacola (pergunta "Trocar de loja?" se preciso). Sem pedido entregue, o cartão não aparece | 1     |
| Convidar amigos (Rache a conta)   | Abre Rachar a conta                                                                                                                                     | 4     |
| Ver todas                         | Abre Buscar com todas as lojas                                                                                                                          |       |
| Limpar                            | Limpa a busca e a categoria                                                                                                                             |       |
| Uma loja da lista                 | Abre a loja                                                                                                                                             |       |
| Um item da lista (na busca)       | Abre o item                                                                                                                                             |       |
| Barra inferior                    | Início / Buscar / Pedidos / Perfil                                                                                                                      |       |
| Conta excluída                    | Os pedidos de uma conta excluída não contam para "Seu último pedido"                                                                                    | 14    |

### Tela 2 — Buscar

| Botão                                                                     | O que faz                                                       | Etapa |
| ------------------------------------------------------------------------- | --------------------------------------------------------------- | ----- |
| Campo de busca e "x"                                                      | Busca; o "x" apaga o texto                                      |       |
| Filtros (Até 30 min, Entrega grátis, Nota 4,5 ou mais, Sem pedido mínimo) | Liga ou desliga cada filtro                                     |       |
| Buscas recentes                                                           | Preenche a busca                                                |       |
| Categorias                                                                | Mostra as lojas da categoria                                    |       |
| Limpar                                                                    | Tira busca, filtros e categoria                                 |       |
| Loja / item                                                               | Abre a loja / abre o item                                       |       |
| "+" no item                                                               | Põe 1 unidade na sacola (pergunta "Trocar de loja?" se preciso) |       |

### Tela 3 — Loja

| Botão                   | O que faz                                                                                                                                                                                                        | Etapa |
| ----------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----- |
| Voltar                  | Volta para o Início                                                                                                                                                                                              |       |
| Lupa (Buscar na loja)   | Mostra um campo que filtra os itens da loja pelo nome ou descrição; "Limpar" tira o filtro; sem resultado mostra "Nenhum item com esse nome."                                                                    | 3     |
| Coração                 | Favorita ou desfavorita a loja; fica guardado e aparece em Lojas favoritas                                                                                                                                       | 3     |
| Abas das seções         | Levam até a seção                                                                                                                                                                                                |       |
| Um item                 | Abre o item                                                                                                                                                                                                      |       |
| "+" no item             | Põe 1 unidade na sacola; mostra quantas já estão lá                                                                                                                                                              |       |
| Ver sacola (barra rosa) | Abre a Sacola                                                                                                                                                                                                    |       |
| Loja fechada            | Etiqueta "Fechada" no lugar de "Aberta" e os "+" desligados                                                                                                                                                      | 5     |
| Item indisponível       | Etiqueta "Indisponível" e sem "+"                                                                                                                                                                                | 5     |
| Logo e "Hoje"           | A logo aparece sobre a capa; embaixo da nota, "Hoje: 18:00 às 23:30" (ou "Hoje: fechado"). Sem horário salvo, a linha não aparece                                                                                | 11    |
| Sobre a loja            | Link ao lado do "Hoje": abre Sobre a loja                                                                                                                                                                        | 11    |
| Compartilhar (topo)     | Abre o compartilhar do celular com o link da loja; sem essa opção, copia o link e mostra "Link copiado"                                                                                                          | 11    |
| Prévia                  | Aberta pelo Painel da loja ou pelo Painel da Zupt: faixa "Prévia: é assim que os clientes veem esta loja"; Voltar volta para o painel de onde veio; sem coração, sem "+", sem "Ver sacola", e os itens não abrem | 11    |
| Loja não aprovada       | Fora da prévia, mostra "Loja não encontrada", como já acontece com a loja sem itens                                                                                                                              | 12    |

### Tela 33 — Sobre a loja 🆕

| Botão             | O que faz                                                                                                                                                                | Etapa |
| ----------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ----- |
| Voltar            | Volta para a loja (na prévia, para a loja em prévia)                                                                                                                     | 11    |
| Topo              | Capa, logo, nome, especialidade e nota da loja                                                                                                                           | 11    |
| Sobre             | O texto que a loja escreveu; sem texto, essa parte não aparece                                                                                                           | 11    |
| Endereço          | Rua, número, complemento, bairro e cidade                                                                                                                                | 11    |
| Ligar para a loja | Janela com o celular da loja e o botão "Ligar", que abre a ligação do celular                                                                                            | 11    |
| Horário           | Os 7 dias da semana, com o dia de hoje em destaque. Sem horário salvo: "Horário não informado."                                                                          | 11    |
| Avaliações        | Nota e número de avaliações; as avaliações feitas no app que têm comentário (estrelas, primeiro nome, data e o comentário). Sem nenhuma: "Ainda sem comentários no app." | 11    |
| Compartilhar      | Igual ao da Loja                                                                                                                                                         | 11    |
| Loja não aprovada | Fora da prévia, mostra "Loja não encontrada", como a Loja                                                                                                                | 12    |

### Tela 4 — Item

| Botão                             | O que faz                                                    | Etapa |
| --------------------------------- | ------------------------------------------------------------ | ----- |
| Voltar                            | Volta para a loja                                            |       |
| − / +                             | Muda a quantidade (de 1 a 99)                                |       |
| Observação                        | Texto de até 140 letras                                      |       |
| Adicionar R$ …                    | Põe na sacola com a observação e volta para a loja           |       |
| Item indisponível ou loja fechada | Botão desligado com o texto "Indisponível" ou "Loja fechada" | 5     |
| Item de loja não aprovada         | Mostra "Item não encontrado", como já acontece hoje          | 12    |

### Tela 5 — Sacola

| Botão                             | O que faz                                                                                                                 | Etapa |
| --------------------------------- | ------------------------------------------------------------------------------------------------------------------------- | ----- |
| Voltar                            | Volta para a loja                                                                                                         |       |
| − / + de cada item                | Muda a quantidade; em zero, o item sai                                                                                    |       |
| Adicionar mais itens              | Volta para a loja                                                                                                         |       |
| Convidar / Editar (Conta rachada) | Abre Rachar a conta. Com a conta já rachada, o cartão mostra quanto cada um paga e o botão vira "Editar"                  | 4     |
| Trocar (endereço)                 | Abre Meus endereços e volta para a sacola                                                                                 |       |
| Trocar (pagamento)                | Abre Forma de pagamento e volta para a sacola                                                                             |       |
| Fazer pedido R$ …                 | **Cria o pedido** (número novo, "Aguardando a loja") e abre o acompanhamento                                              | 1     |
|                                   | Fica desligado, com a explicação, se faltar valor mínimo, endereço, se a loja estiver fechada ou houver item indisponível | 1, 5  |
|                                   | Fora da conta: abre Entrar e, depois de entrar, volta para a sacola                                                       | 3     |
| Sacola vazia                      | Mostra "Sua sacola está vazia" e o botão para o Início                                                                    |       |

### Tela 6 — Forma de pagamento

| Botão                   | O que faz                                                                                                                  | Etapa |
| ----------------------- | -------------------------------------------------------------------------------------------------------------------------- | ----- |
| Pix / Cartão / Dinheiro | Escolhe a forma                                                                                                            |       |
| Troco para quanto?      | Valor da nota em dinheiro; o troco é calculado sobre o que se paga **na entrega** (na conta rachada, só a parte que falta) | 4     |
| Pagar com …             | Guarda a forma e volta para onde veio                                                                                      |       |

### Tela 7 — Meus endereços

| Botão              | O que faz                               | Etapa |
| ------------------ | --------------------------------------- | ----- |
| Voltar             | Volta para onde veio                    |       |
| Um endereço        | Marca como escolhido                    |       |
| Lápis              | Abre a edição do endereço               |       |
| Novo endereço      | Abre o formulário vazio                 |       |
| Botão de confirmar | Guarda a escolha e volta para onde veio |       |

### Tela 8 — Endereço (novo ou editar)

| Botão           | O que faz                                                    | Etapa |
| --------------- | ------------------------------------------------------------ | ----- |
| Salvar endereço | Confere os campos obrigatórios, guarda e volta               |       |
| Apagar endereço | Pergunta "Apagar endereço?"; Apagar tira o endereço da lista |       |

### Tela 9 — Acompanhar pedido

| Botão                                            | O que faz                                                                                                              | Etapa |
| ------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------- | ----- |
| Voltar                                           | Volta para Pedidos                                                                                                     | 1     |
| Etapa do pedido                                  | Mostra a etapa real: Aguardando a loja, Aceito, Preparando, Saiu para entrega, Chegou, Entregue, Recusado ou Cancelado | 1     |
| Cancelar pedido                                  | Só em "Aguardando a loja". Pergunta "Cancelar pedido?"; confirmando, o pedido fica Cancelado                           | 1     |
| Mensagem                                         | Abre a Conversa com a loja                                                                                             | 6     |
| Ligar                                            | Janela com o nome e o celular do entregador e o botão "Ligar", que abre a ligação do celular                           | 6     |
| Código de entrega                                | Mostra os 4 números do pedido                                                                                          | 1     |
| Avaliar (pedido entregue)                        | Abre Avaliar                                                                                                           |       |
| Ver os itens                                     | Abre o Resumo                                                                                                          |       |
| Tive um problema                                 | Abre Relatar problema                                                                                                  |       |
| Recusado: Motivo                                 | Mostra o motivo escolhido pela loja                                                                                    | 1     |
| Recusado: escolher outra loja / Voltar ao início | Abre Buscar / Início                                                                                                   |       |
| Quadro "Só para teste"                           | Na Etapa 1, passa para a próxima etapa permitida do pedido real. **Sai na Etapa 2**                                    | 1, 2  |
| Abrir este pedido no painel da loja              | Abre o pedido no Painel da loja (para testar os dois lados)                                                            | 2     |
| Mensagens novas                                  | Bolinha no botão Mensagem com quantas mensagens da loja ainda não foram vistas                                         | 9     |
| Resposta da Zupt                                 | Aparece embaixo do pedido quando a Zupt responde ao problema relatado                                                  | 13    |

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

| Botão            | O que faz                                                                                                       | Etapa |
| ---------------- | --------------------------------------------------------------------------------------------------------------- | ----- |
| Estrelas (1 a 5) | Escolhe a nota                                                                                                  |       |
| Comentário       | Texto opcional                                                                                                  |       |
| Enviar avaliação | Guarda a nota no pedido (vale para qualquer pedido entregue) e mostra o agradecimento com "Voltar para pedidos" | 1     |

### Tela 12 — Relatar problema

| Botão                                                   | O que faz                                                                              | Etapa |
| ------------------------------------------------------- | -------------------------------------------------------------------------------------- | ----- |
| Motivos (Não chegou, Veio errado, Veio faltando, Outro) | Escolhe o motivo                                                                       |       |
| Texto e Adicionar foto / tirar a foto                   | Descrevem o problema (até a Etapa 13, a foto fica só enquanto a página estiver aberta) |       |
| Enviar                                                  | Guarda o relato no pedido e mostra "Recebemos o seu relato" com "Voltar para pedidos"  | 1     |
| Foto guardada                                           | A foto é reduzida e fica guardada com o relato, para a loja e a Zupt verem depois      | 13    |
| Relatar de novo                                         | Um relato novo no mesmo pedido substitui o anterior e volta para "Sem resposta"        | 13    |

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

| Botão                                                              | O que faz                                                                                               | Etapa |
| ------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------- | ----- |
| Nome, descrição (até 120 letras), preço, seção (existente ou nova) | Campos com conferência (nome e preço maior que zero são obrigatórios)                                   | 5     |
| Foto                                                               | Escolhe uma das fotos de exemplo ou "Sem foto". Na Etapa 10, ganha "Enviar do celular" (seção 8, Fotos) | 5, 10 |
| Disponível                                                         | Interruptor                                                                                             | 5     |
| Salvar item                                                        | Guarda e volta para Itens da loja                                                                       | 5     |
| Apagar item                                                        | Pergunta "Apagar item?"; confirmando, apaga                                                             | 5     |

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

| Botão                                        | O que faz                                                    | Etapa |
| -------------------------------------------- | ------------------------------------------------------------ | ----- |
| Voltar                                       | Volta para Dados da loja sem guardar                         | 10    |
| Tempo médio, taxa de entrega e pedido mínimo | Os mesmos campos e conferências que estavam em Dados da loja | 10    |
| Entregadores: Adicionar entregador / remover | Os mesmos de antes                                           | 10    |
| Salvar                                       | Confere, guarda e volta para Dados da loja                   | 10    |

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
- O pedido 1042 em "Saiu para entrega".
- Os pedidos 1031, 1024 e 1017 entregues.
- Os avisos de hoje e um entregador de exemplo por loja (Rafael, na Brasa do Bairro).
- Farmácia e Pet começam sem lojas e mostram a mensagem de lista vazia que já existe.
- A partir da Etapa 10, o perfil das lojas de exemplo (as fotos de hoje continuam como logo e capa):

| Loja            | Endereço                                     | Celular         | Horário                                                   | Sobre a loja                                                       |
| --------------- | -------------------------------------------- | --------------- | --------------------------------------------------------- | ------------------------------------------------------------------ |
| Brasa do Bairro | Rua das Palmeiras, 85, Centro, Pouso Alegre  | (35) 99801-1020 | Terça a domingo, 18:00 às 23:30; segunda fechado          | Hambúrguer artesanal feito na brasa, com pão da casa.              |
| Cantina da Nona | Rua dos Ipês, 210, Jardim Novo, Pouso Alegre | (35) 99702-3344 | Todos os dias, 11:00 às 23:00                             | Massas frescas feitas como na casa da nona.                        |
| Mercado Sol     | Rua do Comércio, 300, Centro, Pouso Alegre   | (35) 99603-5566 | Segunda a sábado, 07:00 às 21:00; domingo, 08:00 às 13:00 | Mercado do bairro com hortifrúti, padaria e o básico do dia a dia. |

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
- Antes de guardar, o app reduz a foto: logo quadrada de 256 px; capa com até 960 px de largura; item e relato com até 600 px no lado maior. Assim cabem muitas fotos no aparelho.
- Só fotos: outro tipo de arquivo mostra "Escolha uma foto."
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
  4. Onde ficam: nesta versão de teste, só neste aparelho.
  5. Seus direitos (LGPD): ver e corrigir os seus dados (Editar perfil) e excluir a conta (Editar perfil → Excluir minha conta).
  6. Contato do responsável pelos dados: (a definir).

**Aceite dos termos** (Etapa 14): Criar conta só funciona com a caixinha "Li e aceito os Termos de uso e a Política de privacidade" marcada. Entrar com Google mostra a frase "Ao entrar com o Google, você aceita os Termos de uso e a Política de privacidade".

**Excluir minha conta** (Etapa 14, regras em `src/lib/account.ts`, com testes; exigência da LGPD e da loja de apps do Google):

- Fica no fim do Editar perfil. Não aparece para o dono.
- Com pedido em andamento, não exclui: "Você tem um pedido em andamento. Espere ele terminar para excluir a conta."
- A janela "Excluir sua conta?" diz: "Seus dados, endereços e lojas favoritas serão apagados. Os pedidos que você já fez continuam com as lojas, sem o seu nome e o seu celular. Isso não tem volta." Botões: "Excluir conta" (vermelho) e "Voltar".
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

- Banco de dados, login real, pagamento real, e-mail ou SMS de verdade.
- Mapa ou GPS do entregador; notificações push.
- App separado do entregador.
- Fotos guardadas na internet (sem banco, as fotos enviadas pelas lojas ficam só no aparelho).
- Endereço próprio (domínio) para cada loja: o link é do Zupt (`/loja/nome-da-loja`).
- Pedido pelo WhatsApp.
- Cadastro de clientes e de entregadores no Painel da Zupt (só com banco de dados).
- Cupons, fidelidade, chat com o suporte, outros idiomas, modo escuro.
- Lojas de exemplo de Farmácia e Pet (as categorias ficam com a mensagem de vazio até alguém cadastrar uma loja).

## 12. Ideias para depois (NÃO fazer agora)

Qualquer ideia que surgir durante as etapas é anotada aqui e só vira trabalho se o dono aprovar uma mudança deste arquivo.

- QR code da loja, para imprimir no balcão ou em panfletos.
- Abrir e fechar a loja sozinha pelo horário.
- Comissão diferente por loja (hoje é 8% para todas).
- Vendas por período (hoje, semana, mês) no Painel da loja e no Painel da Zupt.
- Renomear e mudar a ordem das seções do cardápio.
- CNPJ e dados bancários da loja no cadastro.
- Lista de clientes e de entregadores no Painel da Zupt (com banco de dados).
- Endereço próprio (domínio) para a loja, como `brasadobairro.com.br` (precisa de servidor).

## 13. Registro de mudanças deste arquivo

| Versão | Data       | O que mudou                                                                                                                                                                                                                                                                                | Aprovado por                |
| ------ | ---------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | --------------------------- |
| 1      | 18/12/2026 | Criação do plano completo                                                                                                                                                                                                                                                                  | Dono (pedido de 18/12/2026) |
| 2      | 19/12/2026 | Etapa 8: app instalável (PWA) em tela inteira, com "Baixar o app" no Perfil                                                                                                                                                                                                                | Dono (pedido de 19/12/2026) |
| 3      | 19/12/2026 | Plano das Etapas 9 a 15 (45 telas): dados guardados no aparelho, mensagens novas, perfil da loja (logo, capa, endereço, horário), a loja como site próprio com link, Painel da Zupt (lojas, pedidos e problemas), termos, privacidade e excluir conta; seção 3.1 (desenho das telas novas) | Dono (pedido de 19/12/2026) |
