# Zupt — Fonte da verdade

> **Este arquivo manda.** Tudo o que o app vai ter está escrito aqui. O que não está aqui **não é feito**.
> Versão 2 — 19/12/2026. Só muda com aprovação expressa do dono (veja a seção 13).

Acompanhe o andamento em [`docs/checklist.md`](checklist.md).

---

## 1. Regras de ouro (nunca quebrar)

1. **Sem banco de dados.** Nada de Supabase, servidor, API, login real, pagamento real, e-mail real, mapa ou GPS. O app funciona só com **dados de exemplo**, guardados no próprio aparelho enquanto a aba estiver aberta.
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

O sistema tem **dois lados no mesmo app**:

- **Cliente** — escolhe a loja, monta a sacola, faz o pedido, acompanha, avalia.
- **Loja** (restaurante ou mercado) — recebe o pedido, aceita, prepara, envia e confirma a entrega; cuida dos itens, dos dados da loja e vê as vendas.

Regras do negócio (já estão no código e continuam valendo):

- O pagamento é **na entrega**: Pix, cartão ou dinheiro (com troco). Na conta rachada, a parte de cada amigo é paga no Pix (simulado).
- O **entregador é da loja**.
- A **Zupt fica com 8% dos itens**, a **loja com o resto** e o **entregador com a taxa de entrega**.
- A sacola tem **uma loja por vez**; trocar de loja pede confirmação.

No protótipo, **a mesma pessoa testa os dois lados**: compra como cliente e administra as lojas de exemplo pelo **Painel da loja**.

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

---

## 5. Mapa das telas (lista fechada: 32 telas)

**Situação:** ✅ pronta · 🔧 existe e será ajustada · 🆕 nova. A coluna "Etapa" diz quando entra.

### 5.1 App do cliente

| #   | Tela                      | Endereço                   | Situação | Etapa      |
| --- | ------------------------- | -------------------------- | -------- | ---------- |
| 1   | Início                    | `/`                        | 🔧       | 1, 4       |
| 2   | Buscar                    | `/buscar`                  | ✅       | —          |
| 3   | Loja                      | `/loja/:loja`              | 🔧       | 3, 5       |
| 4   | Item                      | `/loja/:loja/:item`        | 🔧       | 5          |
| 5   | Sacola                    | `/sacola`                  | 🔧       | 1, 3, 4, 5 |
| 6   | Forma de pagamento        | `/pagamento`               | 🔧       | 4          |
| 7   | Meus endereços            | `/enderecos`               | ✅       | —          |
| 8   | Endereço (novo ou editar) | `/enderecos/:id`           | ✅       | —          |
| 9   | Acompanhar pedido         | `/pedido/:numero`          | 🔧       | 1, 2, 6    |
| 10  | Resumo do pedido          | `/pedido/:numero/resumo`   | 🔧       | 1, 4       |
| 11  | Avaliar                   | `/pedido/:numero/avaliar`  | 🔧       | 1          |
| 12  | Relatar problema          | `/pedido/:numero/problema` | 🔧       | 1          |
| 13  | Pedidos                   | `/pedidos`                 | 🔧       | 1, 3       |
| 14  | Perfil                    | `/perfil`                  | 🔧       | 1, 2, 3    |
| 15  | Avisos                    | `/avisos`                  | 🔧       | 1          |
| 16  | Ajuda                     | `/ajuda`                   | 🔧       | 4          |
| 17  | Entrar                    | `/entrar`                  | 🔧       | 3          |
| 18  | Criar conta               | `/criar-conta`             | 🔧       | 3          |
| 19  | Esqueci a senha           | `/esqueci-senha`           | 🔧       | 3          |
| 20  | Editar perfil             | `/perfil/editar`           | 🆕       | 3          |
| 21  | Lojas favoritas           | `/favoritos`               | 🆕       | 3          |
| 22  | Rachar a conta            | `/rachar`                  | 🆕       | 4          |
| 23  | Conversa com a loja       | `/pedido/:numero/conversa` | 🆕       | 6          |

### 5.2 Painel da loja

| #   | Tela                          | Endereço                                | Situação | Etapa |
| --- | ----------------------------- | --------------------------------------- | -------- | ----- |
| 24  | Suas lojas                    | `/painel`                               | 🆕       | 2, 5  |
| 25  | Cadastrar loja (3 passos)     | `/painel/nova`                          | 🆕       | 5     |
| 26  | Pedidos da loja               | `/painel/:loja`                         | 🆕       | 2, 5  |
| 27  | Pedido (lado da loja)         | `/painel/:loja/pedido/:numero`          | 🆕       | 2, 6  |
| 28  | Conversa com o cliente        | `/painel/:loja/pedido/:numero/conversa` | 🆕       | 6     |
| 29  | Itens da loja                 | `/painel/:loja/itens`                   | 🆕       | 5     |
| 30  | Item da loja (novo ou editar) | `/painel/:loja/itens/:item`             | 🆕       | 5     |
| 31  | Dados da loja                 | `/painel/:loja/dados`                   | 🆕       | 5     |
| 32  | Vendas                        | `/painel/:loja/vendas`                  | 🆕       | 6     |

Também continuam existindo as telas de "página não encontrada" e "algo deu errado".

---

## 6. Fluxos completos (passo a passo)

**F1 — Comprar.** Início → loja → item (quantidade e observação) → Adicionar → Ver sacola → conferir endereço e pagamento → **Fazer pedido** → tela de acompanhamento em "Aguardando a loja".

**F2 — A loja atende o pedido.** Perfil → Quero vender no Zupt → escolher a loja → Pedidos (aba Novos) → abrir o pedido → **Aceitar** → **Começar a preparar** → **Saiu para entrega** (escolhe o entregador) → **Entregador chegou** → **Confirmar entrega** (digita o código que o cliente diz). Cada passo aparece na hora para o cliente, com aviso no sininho.

- A loja pode **Recusar** (escolhendo um motivo) enquanto o pedido está em "Aguardando a loja".
- O cliente pode **Cancelar pedido** enquanto ele está em "Aguardando a loja".

**F3 — Conta rachada.** Sacola → Convidar (ou Início → Convidar amigos) → adicionar os amigos pelo nome → dizer quem pediu cada item → cada amigo vê quanto paga → "Ver Pix" de cada amigo → Marcar como pago → Pronto → Fazer pedido. Quem paga na entrega acerta o que faltou.

**F4 — Depois da entrega.** Acompanhar → Avaliar (estrelas e comentário) ou Tive um problema (motivo, texto e foto). A nota e o relato chegam ao pedido no Painel da loja. "Repetir" põe os mesmos itens na sacola.

**F5 — Conta.** Entrar, Entrar com Google, Criar conta, Esqueci a senha, Editar perfil e Sair. Sem estar na conta dá para olhar as lojas e montar a sacola, mas para **fazer pedido**, ver **Pedidos**, **Perfil** e **Painel da loja** é preciso entrar.

**F6 — Cuidar da loja.** Painel → loja → Itens (criar, editar, pausar, apagar) → Dados da loja (aberta ou fechada, tempo, taxa, mínimo, entregadores) → Vendas. **Cadastrar loja** cria uma loja nova em 3 passos. Tudo aparece na hora no app do cliente.

**F7 — Conversar e ligar.** No acompanhamento: Mensagem (conversa com a loja) e Ligar (mostra o celular do entregador e liga). No painel: as mesmas mensagens e Ligar para o cliente.

**F8 — Recomeçar.** Perfil → Recomeçar com os dados de exemplo → tudo volta ao começo.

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

| Botão                   | O que faz                                                                                                                                     | Etapa |
| ----------------------- | --------------------------------------------------------------------------------------------------------------------------------------------- | ----- |
| Voltar                  | Volta para o Início                                                                                                                           |       |
| Lupa (Buscar na loja)   | Mostra um campo que filtra os itens da loja pelo nome ou descrição; "Limpar" tira o filtro; sem resultado mostra "Nenhum item com esse nome." | 3     |
| Coração                 | Favorita ou desfavorita a loja; fica guardado e aparece em Lojas favoritas                                                                    | 3     |
| Abas das seções         | Levam até a seção                                                                                                                             |       |
| Um item                 | Abre o item                                                                                                                                   |       |
| "+" no item             | Põe 1 unidade na sacola; mostra quantas já estão lá                                                                                           |       |
| Ver sacola (barra rosa) | Abre a Sacola                                                                                                                                 |       |
| Loja fechada            | Etiqueta "Fechada" no lugar de "Aberta" e os "+" desligados                                                                                   | 5     |
| Item indisponível       | Etiqueta "Indisponível" e sem "+"                                                                                                             | 5     |

### Tela 4 — Item

| Botão                             | O que faz                                                    | Etapa |
| --------------------------------- | ------------------------------------------------------------ | ----- |
| Voltar                            | Volta para a loja                                            |       |
| − / +                             | Muda a quantidade (de 1 a 99)                                |       |
| Observação                        | Texto de até 140 letras                                      |       |
| Adicionar R$ …                    | Põe na sacola com a observação e volta para a loja           |       |
| Item indisponível ou loja fechada | Botão desligado com o texto "Indisponível" ou "Loja fechada" | 5     |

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

### Tela 10 — Resumo do pedido

| Botão            | O que faz                                           | Etapa |
| ---------------- | --------------------------------------------------- | ----- |
| Voltar           | Volta para Pedidos                                  |       |
| Repetir pedido   | Põe os itens na sacola e abre a Sacola              |       |
| Acompanhar       | Só com o pedido em andamento: abre o acompanhamento | 1     |
| Avaliar          | Abre Avaliar                                        |       |
| Tive um problema | Abre Relatar problema                               |       |
| Conta rachada    | Mostra quanto cada um pagou                         | 4     |

### Tela 11 — Avaliar

| Botão            | O que faz                                                                                                       | Etapa |
| ---------------- | --------------------------------------------------------------------------------------------------------------- | ----- |
| Estrelas (1 a 5) | Escolhe a nota                                                                                                  |       |
| Comentário       | Texto opcional                                                                                                  |       |
| Enviar avaliação | Guarda a nota no pedido (vale para qualquer pedido entregue) e mostra o agradecimento com "Voltar para pedidos" | 1     |

### Tela 12 — Relatar problema

| Botão                                                   | O que faz                                                                             | Etapa |
| ------------------------------------------------------- | ------------------------------------------------------------------------------------- | ----- |
| Motivos (Não chegou, Veio errado, Veio faltando, Outro) | Escolhe o motivo                                                                      |       |
| Texto e Adicionar foto / tirar a foto                   | Descrevem o problema (a foto fica enquanto a página estiver aberta)                   |       |
| Enviar                                                  | Guarda o relato no pedido e mostra "Recebemos o seu relato" com "Voltar para pedidos" | 1     |

### Tela 13 — Pedidos

| Botão                     | O que faz                                                                                           | Etapa |
| ------------------------- | --------------------------------------------------------------------------------------------------- | ----- |
| Em andamento → Acompanhar | Um cartão para cada pedido ativo, com a etapa real e o horário certo. Sem pedido ativo, não aparece | 1     |
| Anteriores → um pedido    | Abre o Resumo. Recusado ou Cancelado aparecem com etiqueta                                          | 1     |
| Repetir                   | Põe os itens na sacola e abre a Sacola                                                              |       |
| Fora da conta             | Mostra "Entre na sua conta para ver seus pedidos" e o botão Entrar                                  | 3     |

### Tela 14 — Perfil

| Botão                                                 | O que faz                                                      | Etapa |
| ----------------------------------------------------- | -------------------------------------------------------------- | ----- |
| Lápis (Editar perfil)                                 | Abre Editar perfil                                             | 3     |
| Meus endereços / Formas de pagamento / Avisos / Ajuda | Abrem as telas                                                 |       |
| Lojas favoritas                                       | Abre Lojas favoritas                                           | 3     |
| Quero vender no Zupt                                  | Abre o Painel da loja                                          | 2     |
| Sair da conta                                         | Sai da conta e abre Entrar                                     | 3     |
| Recomeçar com os dados de exemplo                     | Pergunta "Recomeçar?"; confirmando, tudo volta ao começo       | 1     |
| Fora da conta                                         | Mostra "Entre na sua conta" com os botões Entrar e Criar conta | 3     |

### Tela 15 — Avisos

| Botão    | O que faz                                                                                                                                                           | Etapa |
| -------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----- |
| Voltar   | Volta para onde veio                                                                                                                                                |       |
| Um aviso | Abre a tela ligada a ele (pedido, resumo, avaliar ou conversa) e marca como lido. Os avisos nascem a cada mudança de etapa do pedido e a cada mensagem nova da loja | 1, 6  |

### Tela 16 — Ajuda

| Botão    | O que faz                                                                   | Etapa |
| -------- | --------------------------------------------------------------------------- | ----- |
| Voltar   | Volta para o Perfil                                                         |       |
| Pergunta | Abre ou fecha a resposta. Ganha a pergunta "Como funciona a conta rachada?" | 4     |

### Tela 17 — Entrar

| Botão                 | O que faz                                                                                                  | Etapa |
| --------------------- | ---------------------------------------------------------------------------------------------------------- | ----- |
| E-mail / Senha / olho | O olho mostra ou esconde a senha                                                                           |       |
| Esqueci a senha       | Abre Esqueci a senha                                                                                       |       |
| Entrar                | Confere o e-mail (formato) e a senha (6 letras ou mais), entra e volta para onde estava (ou para o Início) | 3     |
| Entrar com Google     | Entra com a conta de exemplo                                                                               | 3     |
| Criar conta           | Abre Criar conta                                                                                           |       |

### Tela 18 — Criar conta

| Botão       | O que faz                                                                                           | Etapa |
| ----------- | --------------------------------------------------------------------------------------------------- | ----- |
| Criar conta | Confere nome, celular (11 números), e-mail e senha (6 ou mais); cria a conta, entra e abre o Início | 3     |
| Entrar      | Abre Entrar                                                                                         |       |

### Tela 19 — Esqueci a senha

| Botão       | O que faz                                                                                                                                                                          | Etapa |
| ----------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----- |
| Enviar link | Confere o e-mail e mostra "Se houver uma conta com esse e-mail, você vai receber um link para criar uma nova senha." com "Voltar para entrar" (nenhum e-mail é enviado de verdade) | 3     |
| Entrar      | Abre Entrar                                                                                                                                                                        |       |

### Tela 20 — Editar perfil 🆕

| Botão                   | O que faz                                          | Etapa |
| ----------------------- | -------------------------------------------------- | ----- |
| Voltar                  | Volta para o Perfil sem guardar                    | 3     |
| Nome / Celular / E-mail | Campos com conferência                             | 3     |
| Salvar                  | Guarda e volta para o Perfil já com os dados novos | 3     |

### Tela 21 — Lojas favoritas 🆕

| Botão                    | O que faz                                                                                 | Etapa |
| ------------------------ | ----------------------------------------------------------------------------------------- | ----- |
| Voltar                   | Volta para o Perfil                                                                       | 3     |
| Uma loja                 | Abre a loja                                                                               | 3     |
| Coração                  | Tira a loja dos favoritos                                                                 | 3     |
| Sem favoritas: Ver lojas | Mostra "Toque no coração de uma loja para guardar aqui." e abre Buscar com todas as lojas | 3     |

### Tela 22 — Rachar a conta 🆕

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

### Tela 23 — Conversa com a loja 🆕

| Botão                                                                              | O que faz                       | Etapa |
| ---------------------------------------------------------------------------------- | ------------------------------- | ----- |
| Voltar                                                                             | Volta para o acompanhamento     | 6     |
| Mensagens prontas ("Pode deixar na portaria", "Estou descendo", "Onde você está?") | Enviam a mensagem               | 6     |
| Campo + Enviar                                                                     | Envia o texto (até 200 letras)  | 6     |
| Pedido terminado                                                                   | A conversa fica só para leitura | 6     |

### Tela 24 — Suas lojas (Painel) 🆕

| Botão             | O que faz                                                      | Etapa |
| ----------------- | -------------------------------------------------------------- | ----- |
| Voltar às compras | Abre o Início                                                  | 2     |
| Uma loja          | Abre os Pedidos da loja (mostra quantos pedidos novos ela tem) | 2     |
| Cadastrar loja    | Abre Cadastrar loja                                            | 5     |

### Tela 25 — Cadastrar loja 🆕 (Passo 1 de 3)

| Botão                  | O que faz                                                                                  | Etapa |
| ---------------------- | ------------------------------------------------------------------------------------------ | ----- |
| Passo 1 — Sobre a loja | Nome, tipo (Comida, Mercado, Farmácia ou Pet) e especialidade                              | 5     |
| Passo 2 — Entrega      | Tempo médio (10 a 120 min), taxa de entrega (zero é grátis) e pedido mínimo (zero é livre) | 5     |
| Passo 3 — Revisar      | Mostra tudo para conferir                                                                  | 5     |
| Continuar / Voltar     | Avança (conferindo os campos) / volta um passo                                             | 5     |
| Criar loja             | Cria a loja (fechada e sem itens) e abre Itens da loja                                     | 5     |

### Tela 26 — Pedidos da loja 🆕

| Botão                                         | O que faz                                                        | Etapa |
| --------------------------------------------- | ---------------------------------------------------------------- | ----- |
| Trocar de loja                                | Abre Suas lojas                                                  | 2     |
| Abas Novos / Em preparo / Na rua / Concluídos | Filtram os pedidos (com a contagem de cada aba)                  | 2     |
| Um pedido                                     | Abre o Pedido (lado da loja)                                     | 2     |
| Aberta / Fechada                              | Liga ou desliga o recebimento de pedidos                         | 5     |
| Barra inferior do painel                      | Pedidos / Itens / Dados (Etapa 5); a aba Vendas entra na Etapa 6 | 5, 6  |

### Tela 27 — Pedido (lado da loja) 🆕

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
| Mensagens                     | Abre a Conversa com o cliente                                                                                                              | 6     |
| Ligar para o cliente          | Janela com o celular do cliente e o botão "Ligar"                                                                                          | 6     |
| Avaliação e Problema relatado | Aparecem quando o cliente envia                                                                                                            | 6     |

### Tela 28 — Conversa com o cliente 🆕

Igual à tela 23, do lado da loja, com as mensagens prontas "Já saiu para entrega", "Estou chegando" e "Pode descer". **Etapa 6.**

### Tela 29 — Itens da loja 🆕

| Botão                    | O que faz                                               | Etapa |
| ------------------------ | ------------------------------------------------------- | ----- |
| Novo item                | Abre o formulário vazio                                 | 5     |
| Um item                  | Abre a edição                                           | 5     |
| Disponível (interruptor) | Pausa ou libera o item na hora para o cliente           | 5     |
| Sem itens                | Mostra "Adicione o primeiro item" com o botão Novo item | 5     |

### Tela 30 — Item da loja 🆕

| Botão                                                              | O que faz                                                             | Etapa |
| ------------------------------------------------------------------ | --------------------------------------------------------------------- | ----- |
| Nome, descrição (até 120 letras), preço, seção (existente ou nova) | Campos com conferência (nome e preço maior que zero são obrigatórios) | 5     |
| Foto                                                               | Escolhe uma das fotos de exemplo ou "Sem foto"                        | 5     |
| Disponível                                                         | Interruptor                                                           | 5     |
| Salvar item                                                        | Guarda e volta para Itens da loja                                     | 5     |
| Apagar item                                                        | Pergunta "Apagar item?"; confirmando, apaga                           | 5     |

### Tela 31 — Dados da loja 🆕

| Botão                                           | O que faz                                      | Etapa |
| ----------------------------------------------- | ---------------------------------------------- | ----- |
| Aberta / Fechada                                | Liga ou desliga o recebimento de pedidos       | 5     |
| Nome, especialidade, tipo, tempo, taxa e mínimo | Campos com conferência                         | 5     |
| Entregadores: Adicionar entregador / remover    | Nome e celular de cada entregador              | 5     |
| Salvar                                          | Guarda; o app do cliente já mostra o que mudou | 5     |
| Trocar de loja / Voltar às compras              | Abre Suas lojas / Início                       | 5     |

### Tela 32 — Vendas 🆕

| Botão              | O que faz                                                                                                       | Etapa |
| ------------------ | --------------------------------------------------------------------------------------------------------------- | ----- |
| Resumo             | Pedidos entregues, total vendido em itens, parte da loja, parte da Zupt (8%) e taxas de entrega (do entregador) | 6     |
| Um pedido da lista | Abre o Pedido (lado da loja)                                                                                    | 6     |

---

## 8. Regras de funcionamento (sem banco de dados)

**Onde os dados ficam.** Tudo fica no aparelho, guardado na aba (`sessionStorage`): sacola, pedidos, lojas, itens, endereços, conta, favoritos, avisos e mensagens. Recarregar a página mantém tudo; fechar a aba ou tocar em "Recomeçar com os dados de exemplo" volta ao começo. O app começa **dentro da conta de exemplo (Marina)**.

**Dados de exemplo iniciais** (`src/lib/sample-data.ts`):

- As lojas Brasa do Bairro, Cantina da Nona e Mercado Sol, com os itens de hoje.
- O pedido 1042 em "Saiu para entrega".
- Os pedidos 1031, 1024 e 1017 entregues.
- Os avisos de hoje e um entregador de exemplo por loja (Rafael, na Brasa do Bairro).
- Farmácia e Pet começam sem lojas e mostram a mensagem de lista vazia que já existe.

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

- **Avisos criados**: Pedido aceito; [loja] está preparando; [entregador] saiu com o seu pedido; [entregador] chegou; Pedido entregue; Como foi a [loja]?; Pedido recusado; Nova mensagem de [loja].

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

**Loja nova**: começa fechada e sem itens. Só aparece para o cliente quando tem pelo menos um item. Sem foto, usa o desenho do "Z" (`ZMark`) sobre um fundo `tint`.

**App instalável (PWA)** (Etapa 8, pedido do dono em 19/12/2026):

- O Zupt pode ser instalado no celular como um app, com o ícone do Zupt (o mesmo desenho do `favicon.svg`) e o nome "Zupt".
- Aberto pelo ícone, ocupa **a tela inteira**: no Android, esconde a barra de cima (horário) e a barra de navegação de baixo do celular. Arrastando a borda da tela, o próprio Android mostra as barras por um instante.
- No iPhone, o sistema não deixa esconder a barra de cima; o app abre sem a barra do navegador.
- Ao abrir, aparece a tela de abertura com o fundo verde do Zupt e o ícone.
- **Perfil → "Baixar o app"**: abre a instalação do celular. Quando o celular não oferece a instalação direta, mostra como instalar pelo menu do navegador. A linha não aparece quando o app já está aberto pelo ícone.
- O app instalado sempre busca a versão mais nova: nada fica guardado antigo no celular.

**Onde fica cada coisa no código**:

- Regras em `src/lib` (`cart.ts`, `orders.ts`, e `validation.ts` para os campos).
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

| Etapa | Nome                     | O que entrega                                                                                                                                                                                                                    |
| ----- | ------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 0     | Fonte da verdade         | Este arquivo, o checklist e as regras no `CLAUDE.md` e no `AGENTS.md`                                                                                                                                                            |
| 1     | Pedido de verdade        | Regras do pedido; pedidos guardados; Fazer pedido cria o pedido; acompanhamento, Pedidos, Avisos, Resumo, Avaliar e Relatar problema ligados ao pedido real; Cancelar; Seu último pedido real; Recomeçar com os dados de exemplo |
| 2     | Painel da loja: pedidos  | Suas lojas; Pedidos da loja; Pedido (lado da loja) com Aceitar, Recusar, Começar a preparar, Saiu para entrega, Entregador chegou e Confirmar entrega; sai o "Só para teste"; link "Abrir no painel"                             |
| 3     | Conta e perfil           | Entrar, Google, Criar conta, Esqueci a senha, Sair; conta exigida para pedir, ver Pedidos, Perfil e Painel; Editar perfil; favoritos e Lojas favoritas; Buscar na loja                                                           |
| 4     | Rache a conta            | Tela Rachar a conta; divisão por item; Pix dos amigos; você paga o resto na entrega; cartão na Sacola; Resumo; Ajuda; Convidar amigos no Início                                                                                  |
| 5     | Itens e dados da loja    | Itens da loja; Item da loja; Dados da loja (aberta ou fechada, entregadores); Cadastrar loja; barra do painel; efeitos no app do cliente                                                                                         |
| 6     | Conversa, notas e vendas | Conversa com a loja e com o cliente; Ligar; avaliação e problema no painel; nota da loja atualizada; Vendas                                                                                                                      |
| 7     | Revisão final            | Percorrer todos os fluxos da seção 6; conferir **todos** os botões da seção 7; zero "Em breve"; textos, palavras e cores; celular pequeno; testes e build                                                                        |
| 8     | App instalável (PWA)     | Instalar no celular com o ícone do Zupt; abrir em tela inteira (sem a barra de cima e a de baixo do celular); tela de abertura; "Baixar o app" no Perfil (seção 8)                                                               |

---

## 10. Testes

- **Automáticos** (`bun run test`), mantidos e ampliados:
  - dinheiro e sacola (`cart.test.ts`, já existe);
  - conta rachada;
  - mudanças de etapa, número, código e horário do pedido;
  - nota da loja;
  - conferência dos campos;
  - todas as rotas abrem.
- **Build** (`bun run build`) sempre passando.
- **No tamanho de celular**: o Claude abre cada tela tocada na etapa num navegador do tamanho de um celular e confere com o mapa de botões.
- **Pelo dono**: o checklist de cada etapa traz o passo a passo "Como testar no celular".

---

## 11. Fora do escopo (não será feito)

- Banco de dados, login real, pagamento real, e-mail ou SMS de verdade.
- Mapa ou GPS do entregador; notificações push.
- App separado do entregador; painel administrativo da Zupt.
- Envio de fotos novas pelas lojas (só as fotos de exemplo).
- Cupons, fidelidade, chat com o suporte, outros idiomas, modo escuro.
- Lojas de exemplo de Farmácia e Pet (as categorias ficam com a mensagem de vazio até alguém cadastrar uma loja).

## 12. Ideias para depois (NÃO fazer agora)

_Vazio. Qualquer ideia que surgir durante as etapas é anotada aqui e só vira trabalho se o dono aprovar uma mudança deste arquivo._

## 13. Registro de mudanças deste arquivo

| Versão | Data       | O que mudou                                                                 | Aprovado por                |
| ------ | ---------- | --------------------------------------------------------------------------- | --------------------------- |
| 1      | 18/12/2026 | Criação do plano completo                                                   | Dono (pedido de 18/12/2026) |
| 2      | 19/12/2026 | Etapa 8: app instalável (PWA) em tela inteira, com "Baixar o app" no Perfil | Dono (pedido de 19/12/2026) |
