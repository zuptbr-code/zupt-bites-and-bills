# Contraprova da finalização do Zupt

> **Piloto numa hamburgueria, sem gastar nada no começo.** Criada em 22/12/2026, a pedido do dono: "faz um plano para a gente fazer por etapa (…) uma contraprova para a gente sempre (…) para não se perder". Fonte da verdade 17.19 e versão 7.16.
>
> **Situação:** proposta. **Nada deste plano começa antes do "pode seguir" do dono.**
>
> **Regra desta contraprova:** ela é lida no começo e no fim de cada etapa da finalização. Nunca é apagada nem reescrita do zero: só ganha marcações `[x]` e anotações com data.

## 1. Como trabalhar (para o Claude não se perder)

1. **Antes de cada etapa:** puxar a `main` e ler, nesta ordem:
   - o `CLAUDE.md` e o `AGENTS.md`;
   - a fonte da verdade (17.19);
   - o checklist;
   - esta contraprova.
2. **Uma etapa por vez, cada uma na sua branch.** Só junta na `main` com `bun run test` e `bun run build` passando. Marca aqui com a data.
3. **Depois de cada etapa com código:** o dono publica no Lovable ("Publish" → "Update").
4. **O que nunca muda:**
   - nada é pago e o Claude não cria conta em serviço nenhum;
   - chave secreta só é digitada pelo dono, no painel do serviço, nunca no chat nem no GitHub;
   - o "zupt-teste" continua sendo o banco de teste, e o Claude não apaga nem limpa nada nele;
   - nada do Vanzeiro é tocado;
   - o Lovable não mexe no banco.
5. **Quem faz cada coisa:**
   - **o dono**: o que é manual, como contas, chaves e decisões;
   - **o Claude**: o código, nas conversas com acesso ao GitHub do Zupt;
   - **o Claude do ambiente do Zupt**: o banco. É o ambiente onde está a chave do Supabase do Zupt (Etapa 48).

## 2. Resultado da auditoria (22/12/2026)

**O que foi conferido:**

- os documentos: fonte da verdade, checklist, plano do banco, pagamentos e WhatsApp;
- o código das quatro áreas;
- os limites do plano grátis, no site do Supabase;
- o app aberto como se o banco estivesse vazio, que é como o banco de verdade nasce.

### 2.1 O que já funciona (no banco de teste)

- **As quatro áreas:**
  - app do cliente;
  - Painel da loja;
  - app do entregador;
  - Painel da Zupt.
- **Os fluxos principais:**
  - contas, lojas e cardápio;
  - pedidos ao vivo;
  - entregadores e código de entrega;
  - dinheiro da Zupt e avaliações.
- **O resto do app:**
  - avisos com o app fechado;
  - impressora;
  - lei de dados (LGPD);
  - limite de tentativas.
- **Pagamento sempre na entrega** (Pix, cartão ou dinheiro). Não precisa de serviço de pagamento para o piloto.
- **A caixinha "Não sou um robô"** está pronta, com a chave pública do dono. Ela só aparece no endereço publicado.
- **O roteiro do banco de verdade** está pronto e conferido num banco vazio (40 de 40 ok).
- **Testes e build:** 498 testes passando, e o build também.

### 2.2 O que impede o piloto hoje

| #   | O que falta                                                                                                                                                                                                                                                                                                                                                                                | Onde (para o Claude)                                                                                                         |
| --- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------- |
| B1  | **Não existe banco de verdade.** O app publicado usa o banco de teste, que tem as contas de exemplo, a senha 123456 e os quadros "Para testar".                                                                                                                                                                                                                                            | `src/lib/supabase.ts` (um endereço só)                                                                                       |
| B2  | **O código do celular não chega.** Sem serviço de SMS, no banco de verdade o código fica guardado e ninguém recebe. Sem ele, o cliente não faz o primeiro pedido e o entregador não vê as entregas.                                                                                                                                                                                        | `private.send_sms`, `PhoneCode.tsx`, `sacola.tsx`, `Courier.tsx`                                                             |
| B3  | **Os e-mails não chegam para quem usa o app.** O e-mail grátis do Supabase só manda para a equipe do projeto, e poucos por hora. Sem um envio próprio, "Esqueci a senha" e "trocar o e-mail" não funcionam para clientes, lojas e entregadores.                                                                                                                                            | Supabase → Authentication → SMTP                                                                                             |
| B4  | **O Painel da Zupt não abre no banco de verdade.** O e-mail do dono no app é o de exemplo (`dono@exemplo.com`), e a tela de entrar do Painel recusa qualquer outro. Além disso, o banco novo nasce sem conta de dono.                                                                                                                                                                      | `src/lib/admin.ts` (`OWNER_EMAIL`), `src/lib/account.ts` (`ownerEmailError`)                                                 |
| B5  | **Os exemplos aparecem para quem usa de verdade** (achado novo, com o banco vazio). Quem não entrou vê os endereços de exemplo ("Rua das Flores, 120", "Casa", "Trabalho") e as "Buscas recentes" de exemplo (Hambúrguer, Lasanha, Pão caseiro). Sem nenhuma loja no banco, aparecem as lojas de exemplo. A cobrança das lojas mostra o Pix de exemplo até o dono salvar as Configurações. | `AppProvider.tsx` (`initialState`, `refreshCatalog`: "rows.stores.length === 0"; `ownerSettings` só troca com o banco cheio) |
| B6  | **Telas em branco com o banco vazio.** "Avisos" do cliente sem nenhum aviso fica em branco, sem uma frase. No banco de teste não aparece, porque as contas de exemplo têm avisos. As outras telas com conta nova são conferidas na Etapa F2.                                                                                                                                               | `src/routes/avisos.tsx`                                                                                                      |
| B7  | **Caixinha "Não sou um robô":** falta publicar o app, trocar a chave secreta (ela apareceu numa foto) e digitar a nova no Supabase. **Correção:** a chave secreta vai **só no banco de verdade**. No "zupt-teste", ela trancaria o Entrar da prévia do Lovable e dos testes, porque lá a caixinha não aparece (vale mais que a anotação antiga do checklist, que dizia "zupt-teste").      | `src/lib/robots.ts`                                                                                                          |
| B8  | **Contato do responsável pelos dados** continua "(a definir)" nos Termos e na Política.                                                                                                                                                                                                                                                                                                    | `src/lib/account.ts` (`DATA_CONTACT`, `TERMS_VERSION`)                                                                       |
| B9  | **O roteiro do banco de verdade conta com o plano pago:** o passo 7 espera nenhum aviso de segurança e as cópias diárias ligadas. No grátis sobra 1 aviso ("senha vazada") e não tem cópia diária.                                                                                                                                                                                         | `supabase/banco-de-verdade/README.md`                                                                                        |

### 2.3 O plano grátis no piloto (riscos aceitos, com a saída)

- **O projeto grátis "dorme"** depois de uns 7 dias sem uso.
  - O Supabase avisa por e-mail antes, e o dono acorda o projeto pelo painel.
  - Com pedidos todos os dias, ele não dorme.
  - **Proteção grátis proposta:** um acesso automático por dia, feito pelo GitHub, que mantém o banco acordado.
- **Sem cópia de segurança diária.**
  - O disco do Supabase é durável.
  - No piloto, a proposta é aceitar o risco. Se o dono quiser, ele baixa a planilha dos pedidos uma vez por semana pelo painel do Supabase.
  - A cópia diária entra com o plano pago, no fim.
- **"Senha vazada" só no plano pago:** 1 aviso de segurança continua.
- **Limites do grátis** (sobram para uma hamburgueria):
  - 500 MB de banco;
  - 1 GB de fotos;
  - 5 GB de tráfego por mês;
  - 50 mil pessoas por mês.
- **Envio de e-mail pelo Gmail:** algumas centenas por dia. Sobra.
- **O endereço do app** continua o do Lovable (`zupt-bites-and-bills.lovable.app`). O domínio próprio fica para depois.

### 2.4 Ferramentas: o que falta e a saída grátis

| Ferramenta                  | Para quê                         | Hoje                 | Saída grátis no piloto                                                                        | Quem faz                |
| --------------------------- | -------------------------------- | -------------------- | --------------------------------------------------------------------------------------------- | ----------------------- |
| Banco de verdade (Supabase) | Guardar tudo                     | Falta                | Projeto novo grátis na organização "zupt" (o grátis deixa 2 projetos por conta; o Zupt usa 1) | Dono cria; Claude monta |
| Envio de e-mail             | Esqueci a senha, trocar o e-mail | Falta                | Gmail da Zupt com "senha de app" (sem domínio)                                                | Dono cria e digita      |
| Código do celular           | Primeiro pedido e entregador     | Falta o envio        | Decisão D2 (recomendado: pelo WhatsApp, com um toque)                                         | Claude (código) e dono  |
| Proteção contra robôs       | Cadastro e entrar                | Chave pública no app | Cloudflare Turnstile (já criado)                                                              | Dono troca e digita     |
| Avisos com o app fechado    | Pedido novo e chamado            | Pronto               | Web Push (grátis); chaves novas no banco novo                                                 | Claude                  |
| Mapas                       | Endereço do cliente              | Pronto               | Link do Waze e do Google Maps                                                                 | —                       |
| Impressora                  | Comanda                          | Pronto               | Janela de impressão, ou Bluetooth e USB no Chrome                                             | Dono informa o modelo   |
| Publicar o app              | O endereço que todos usam        | Pronto               | Lovable                                                                                       | Dono clica em "Publish" |
| Código do app               | Guardar e versões                | Pronto               | GitHub                                                                                        | —                       |
| Pagamento                   | Receber                          | Na entrega           | Sem custo (Mercado Pago depois)                                                               | —                       |
| WhatsApp automático         | Avisos pelo WhatsApp             | Desligado            | Fica para depois (custa)                                                                      | —                       |
| Entrar com Google           | Entrar mais rápido               | Escondido            | Fica para depois (grátis, mas precisa de código)                                              | —                       |
| Domínio próprio             | Endereço e e-mail da Zupt        | Não tem              | Fica para depois (cerca de R$ 40 por ano)                                                     | —                       |

## 3. Decisões do dono (respostas curtas)

- [x] **D1. O banco de verdade.**
  - **Recomendado:** um projeto novo e grátis.
  - A outra saída é o "zupt-teste" limpo, mas aí o dono perde o banco de teste.
- [x] **D2. O código do celular, sem pagar SMS.**
  - **(a) Recomendado no piloto: pelo WhatsApp, com um toque.**
    - O código aparece no Painel da Zupt com um botão que abre o WhatsApp com a mensagem pronta ("Zupt: o seu código é …"), e o dono toca em enviar.
    - Grátis, mas precisa de alguém de olho no horário da loja.
    - Cada pessoa confirma uma vez só.
  - **(b) Um celular Android vira o "carteiro" de SMS**, com um aplicativo grátis.
    - Usa o SMS do plano do chip.
    - Automático, mas precisa de um celular sempre ligado e de um aplicativo de fora (a pesquisar antes).
  - **(c) SMS pago** (Twilio ou parecido).
    - Automático, por alguns centavos por código.
    - Precisa de cartão.
- [x] **D3. O e-mail.**
  - **Recomendado:** um Gmail só da Zupt, que manda os e-mails do app.
  - A confirmação do e-mail no cadastro continua desligada no piloto, como hoje no teste. Ligar exige uma tela nova e, de preferência, o domínio.
- [x] **D4. O e-mail do dono no app**, para o Painel da Zupt.
  - Use um e-mail só da Zupt; pode ser o mesmo Gmail da D3.
  - **Atenção:** o código do app é público no GitHub, então esse e-mail fica visível. Não use o pessoal.
  - Esse e-mail não serve para conta de cliente, loja ou entregador.
- [x] **D5. O contato do responsável pelos dados:** nome e e-mail. Pode ser o e-mail da Zupt. Entra nos Termos e na Política.
- [x] **D6. O advogado: antes do piloto ou antes de abrir para outras lojas?** Decidido (22/12/2026, pelo recomendado): **antes de abrir para outras lojas**. No piloto, os textos ficam como estão, com "Texto provisório, para teste".
  - A revisão custa.
  - Os textos de hoje cobrem o básico da LGPD, mas mostram "Texto provisório, para teste".
  - O Claude não é advogado.
- [x] **D7. A cobrança da hamburgueria no piloto.** Decidido (22/12/2026, pelo recomendado): **1 mês de teste grátis só para a hamburgueria do piloto**, marcado na cobrança da loja (Etapa F6); depois, a regra geral de 8%. A regra geral não muda. Nada de código muda.
  - A regra de hoje: 8%, sem mensalidade e sem teste grátis.
  - O app já tem "teste grátis" em dias.
  - O dono escolhe: cobrar ou dar teste grátis no piloto.
- [x] **D8. Os dois bancos pelo endereço.**
  - **Recomendado:** o endereço publicado usa o banco de verdade, e a prévia do Lovable e os testes continuam no banco de teste.
  - Sem isso, a prévia passa a gravar no banco de verdade e não consegue entrar quando a caixinha estiver ligada.

## 4. Etapas da finalização

### Etapa F0 — Hoje, o dono no computador (só coisas manuais, grátis)

- [x] **1. Publicar no Lovable a versão de hoje** ("Publish" → "Update").
  - A caixinha "Não sou um robô" passa a aparecer no endereço publicado.
  - O app publicado continua no banco de teste.
- [x] **2. Cloudflare → Turnstile → widget "Zupt" → "Rotate secret key".**
  - Guarde a chave secreta nova num lugar seguro.
  - Não mande no chat.
- [x] **3. Gmail da Zupt:** feito em 22/12/2026 (zupt.br@gmail.com: verificação em duas etapas ligada e senha de app "Supabase Zupt" criada e guardada pelo dono).
  - crie ou escolha a conta;
  - ligue a "Verificação em duas etapas";
  - crie uma "Senha de app" com o nome "Supabase Zupt";
  - guarde a senha. Não mande no chat.
- [x] **4. Supabase → organização "zupt" → "New project":** feito em 22/12/2026: projeto "zupt", código `yihzxcrwzivmagmhvxpx`, São Paulo, plano grátis.
  - nome "zupt" e região São Paulo;
  - guarde a senha do banco;
  - mande ao Claude o endereço do projeto (`https://….supabase.co`), que não é segredo;
  - se o Supabase recusar por limite de projetos grátis, avise o Claude.
- [x] **5. Dar ao Claude do ambiente do Zupt o acesso a esse projeto**, como na Etapa 48. O Claude manda o passo a passo na hora.
- [x] **6. Responder as decisões D1 a D8.** Feito em 22/12/2026 (D6 e D7 pelo recomendado, com a escolha deixada pelo dono).
- [ ] **7. Com a hamburgueria, juntar os dados da Etapa F6.**

### Etapa F1 — Os dois bancos pelo endereço (Claude, código; depende da D8)

- [x] **Um lugar só com os dados de cada banco:**
  - o endereço;
  - a chave pública;
  - a chave pública dos avisos;
  - o e-mail do dono.
- [x] **Quem usa cada banco:**
  - o endereço publicado (`zupt-bites-and-bills.lovable.app`) usa o banco de verdade;
  - qualquer outro (prévia, computador e testes) usa o de teste.
- [x] **Até o banco de verdade ficar pronto, tudo continua no de teste.** Nada muda para quem usa.
- [x] **A entrada guardada no aparelho fica separada por banco.** A entrada do banco de teste não vale no de verdade.
- [x] **Testes:**
  - testes novos para a escolha do banco;
  - os testes de hoje continuam passando;
  - build.

### Etapa F2 — Sem exemplos no banco de verdade (Claude, código)

- [x] **Só no banco de verdade:** no banco de teste nada muda, e os exemplos e os testes continuam.
- [x] **Quem não entrou** não vê os endereços nem as "Buscas recentes" de exemplo.
- [x] **Sem nenhuma loja no banco**, não aparecem as lojas de exemplo.
- [x] **A cobrança das lojas** não mostra o Pix de exemplo; ela espera as Configurações do dono.
- [x] **As telas em branco** com conta nova, nas quatro áreas, ganham uma frase curta.
  - Começa por "Avisos".
  - Os textos novos são mostrados ao dono antes.
- [x] **Testes:** os testes de hoje continuam passando; testes novos; build; conferência no navegador.

### Etapa F3 — Montar o banco de verdade (Claude do ambiente do Zupt; depende da F0.4, da F0.5 e da D1)

- [x] **Conferir o projeto:** é o novo, da organização "zupt", em São Paulo, e está vazio. Nunca mexer no "zupt-teste".
- [x] **O roteiro:**
  - as 19 mudanças, na ordem (foram 21, com as da F4);
  - o acerto final;
  - a conferência: 40 de 40 ok.
- [x] **As funções "avisos" e "pedido"**, com um par novo de chaves dos avisos. A secreta fica só nos segredos da função.
- [x] **As configurações do Entrar:**
  - o código do celular: o gancho, 10 minutos, um por minuto e o texto;
  - o endereço do app e os links de volta (`/esqueci-senha`);
  - a confirmação do e-mail desligada, como no teste.
- [x] **O passo 7 do roteiro ajustado para o grátis:** 1 aviso esperado ("senha vazada") e sem cópia diária.
- [x] **Manter acordado:** um acesso automático por dia, pelo GitHub, só com a chave pública. Aprovado pelo dono em 22/12/2026: `.github/workflows/manter-acordado.yml`, todo dia às 6h17 (Brasília), nos dois bancos.
- [x] **Ligar a F1:** o endereço publicado passa a usar o banco de verdade, valendo depois que o dono publicar.
- [x] **O dono digita no Supabase do projeto novo** (nunca no chat):
  - **o e-mail** (Authentication → Emails → SMTP Settings):
    - servidor `smtp.gmail.com`, porta 465;
    - usuário: o Gmail da Zupt; senha: a senha de app;
    - remetente: o Gmail da Zupt, com o nome "Zupt";
  - **a chave secreta nova do Turnstile** (Authentication → Attack Protection → CAPTCHA, Turnstile).
- [x] **Com o e-mail próprio ligado**, o Claude põe os textos dos e-mails em português (`supabase/auth/textos-dos-emails.json`).

### Etapa F4 — O código do celular sem SMS pago (Claude, código; depende da D2)

Itens da opção (a); se o dono escolher outra, esta etapa é refeita aqui.

- [x] **No Painel da Zupt:** os códigos pedidos nos últimos 10 minutos (o celular e a hora), cada um com "Mandar pelo WhatsApp".
- [x] **Só o dono vê os códigos** (trava no banco). O código continua valendo 10 minutos, um por minuto.
- [x] **A tela "Confirme o seu celular"** diz que o código chega pelo WhatsApp. O texto novo é mostrado ao dono antes.
- [x] **A Política de privacidade** diz que o código pode chegar pelo WhatsApp, e a versão dos textos sobe.
- [x] **Testes:** do banco e do app; build; conferência no navegador (feito em 22/12/2026, no "zupt-teste"; ver o Registro).

### Etapa F5 — A conta do dono e os textos (dono e Claude)

- [x] **O dono cria a conta** no app publicado, com o e-mail da D4, e avisa o Claude.
- [x] **O Claude libera o Painel da Zupt** para essa conta e põe o e-mail no banco de verdade do app (F1).
- [x] **O dono preenche as Configurações** no Painel da Zupt:
  - o Pix e quem recebe;
  - o vencimento;
  - a regra de cobrança (D7).
- [x] **O contato do responsável pelos dados** (D5) entra nos Termos e na Política, e a versão dos textos sobe.

### Etapa F6 — A hamburgueria piloto (dono e hamburgueria, no app publicado)

- [x] **A conta e a aprovação:** feito em 22/12/2026 (Curto Burguer, aprovada).
  - a hamburgueria cria a conta de loja no Painel da loja e cadastra a loja;
  - o dono aprova a loja no Painel da Zupt.
- [ ] **A loja preenche:**
  - dados, horário e formas de pagamento;
  - bairros com as taxas e o pedido mínimo;
  - seções e itens com fotos e preços;
  - o WhatsApp da loja.
- [ ] **A impressora:**
  - o modelo: 58 ou 80 mm, Bluetooth ou USB;
  - um teste na loja.
  - Ou fica só a janela de impressão.
- [ ] **Os entregadores:** o primeiro (Roberto) já está ligado à loja, em 23/12/2026; faltam os outros.
  - instalam o "Zupt Entregador" e criam a conta;
  - confirmam o celular (F4);
  - a loja chama cada um pelo celular.
- [ ] **O aparelho da loja**, celular, tablet ou computador:
  - com o Painel aberto e o som ligado;
  - os avisos com o app fechado aceitos.

### Etapa F7 — O teste final (por último, como o dono decidiu)

- [x] **Na prévia (banco de teste):** as quatro áreas, em aparelhos separados: feito pelo Claude em 23/12/2026, no banco de teste, com um navegador para cada área (cliente, loja, entregador e Zupt); ver o [fechamento](fechamento.md), seção 2.
- [x] **No endereço publicado (banco de verdade):** um pedido do começo ao fim: feito em 23/12/2026 (pedido 1043).
  - cliente, loja, entregador;
  - código de entrega;
  - financeiro.
- [ ] **Também no endereço publicado:**
  - a caixinha "Não sou um robô": feito em 23/12/2026 (marca sozinha);
  - "Esqueci a senha" chegando no e-mail: feito em 23/12/2026;
  - o código do celular: feito em 23/12/2026 (cliente e entregador);
  - os avisos com o app fechado, no Android e no iPhone com o app instalado.
- [x] **Os avisos de segurança do Supabase:** só "senha vazada": conferido em 23/12/2026, nos dois bancos.
- [ ] **Tudo certo:** o piloto começa.

## 5. Depois do piloto (custa ou precisa de conta de fora; só quando o dono mandar)

- **Plano pago do Supabase:** cerca de US$ 25 por mês. Traz a cópia diária, o projeto não dorme e liga a proteção "senha vazada".
- **Domínio da Zupt:** cerca de R$ 40 por ano. Traz o e-mail e o endereço próprios e a confirmação do e-mail no cadastro.
- **SMS automático pago,** se o WhatsApp com um toque ficar pesado.
- **WhatsApp automático** (n8n e Meta): cerca de 20 € por mês, mais uns R$ 0,035 por aviso.
- **Mercado Pago:** pagamento pelo app.
- **Entrar com Google:** feito em 22/12/2026 para o cliente (grátis). Painel da loja e entregador ficaram para depois.
- **Play Store:** uma taxa única do Google.
- **A revisão do advogado,** se não for antes (D6).

## 6. Não pode quebrar (conferido em toda etapa da finalização)

- [x] **O que já funciona continua igual** (conferido no fechamento, 23/12/2026, no banco de teste, com 13 roteiros no navegador, 145 aberturas de tela e 571 testes; cores, fonte e logo sem nenhuma mudança):
  - entrar e as contas;
  - lojas e cardápio;
  - pedidos e entregadores;
  - dinheiro e avaliações;
  - cores, fonte e logo (o `ZuptLogo` não muda).
- [x] **O banco de teste continua como está** (conferido no fechamento, 23/12/2026: as 4 contas de exemplo entram com 123456, os quadros "Para testar" aparecem e o "Recarregar dados de teste" volta tudo ao começo):
  - os exemplos e as contas de exemplo, com a senha 123456;
  - "Para testar" e "Recarregar dados de teste".
- [x] **Toda a lista "Não pode quebrar" do checklist** (conferida no fechamento, 23/12/2026, pelos 571 testes, a varredura das telas e os roteiros no navegador; o app instalado e os avisos com o app fechado só o dono confere, no celular).
- [x] **Sem segredos fora do lugar:** nenhuma chave secreta no app, no GitHub ou no chat; nada pago e nenhuma conta criada pelo Claude. (Procurado no repositório no fechamento, 23/12/2026: nenhuma chave secreta.)
- [x] **O Vanzeiro não é tocado.** (Fechamento, 23/12/2026: só os dois bancos do Zupt, conferidos pelo nome antes de cada mudança.)
- [x] **Em toda etapa:**
  - testes e build passando antes da `main` (no fechamento, em todas as etapas);
  - o dono publica no Lovable depois de cada etapa com código (a Etapa 3 do fechamento, o nome da loja no link, foi publicada pelo dono em 23/12/2026).

## 7. Registro desta contraprova

- 22/12/2026 — Criada com a auditoria e o plano (fonte da verdade 17.19, versão 7.16). Espera as decisões D1 a D8 e o "pode seguir".
- 22/12/2026 — Decisão do dono: "pode seguir com as recomendações". Ficam valendo D1 (projeto novo e grátis), D2 (código do celular pelo WhatsApp, com um toque), D3 (Gmail da Zupt) e D8 (os dois bancos pelo endereço), e também o acesso automático por dia para o banco não dormir (2.3) e a outra conversa do Zupt montando o banco (F3). Esperam resposta: D4, D5, D6 e D7.
- 22/12/2026 — Etapa F1 feita na branch `etapa-f1-dois-bancos` (fonte da verdade 17.19):
  - os dados de cada banco num lugar só: `src/lib/bancos.ts` (endereço, chave pública, chave pública dos avisos, e-mail do dono e os nomes do que fica no aparelho);
  - o endereço publicado usa o banco de verdade; a prévia, o computador e os testes, o de teste; o banco de verdade ainda é `null`, então tudo continua no de teste;
  - o banco de teste guarda tudo com os mesmos nomes de antes (`zupt:sessao:…` e `zupt:estado`): quem já entrou continua dentro;
  - 506 testes (8 novos em `src/test/bancos.test.ts`) e build passando; verificação do código com os mesmos 7 avisos de antes;
  - no navegador (360 px): no computador e no endereço publicado, o app chama só o "zupt-teste" e guarda só `zupt:estado`, como antes;
  - achado para depois: o link de uma loja compartilhado (no WhatsApp, por exemplo) mostra "Loja | Zupt", porque o título da página vem dos exemplos e não do banco; não impede o piloto.
- 22/12/2026 — Etapa F2 feita em parte, na branch `etapa-f2-sem-exemplos` (fonte da verdade 17.19, versão 7.18):
  - no banco de verdade, o app começa vazio (`src/lib/exemplos.ts`): nenhum endereço, busca, loja, item, pedido, aviso, entregador, conta, Pix ou quem recebe de exemplo; no banco de teste, tudo igual;
  - conferido no navegador (360 px), com um banco de verdade de mentira ligado só no teste daqui: Início com "Adicionar endereço" e "Ainda não há lojas de comida perto de você."; Buscar sem "Buscas recentes"; Onde entregar? com "Você ainda não tem endereço."; a loja de exemplo dá "Loja não encontrada"; o app guarda só `zupt:verdade:estado`. No computador (banco de teste), tudo como antes;
  - 509 testes (3 novos em `src/test/exemplos.test.ts`) e build passando;
  - **espera o dono:** a frase de "Avisos" sem nenhum aviso (proposta: "Nenhum aviso por enquanto. Os avisos dos seus pedidos aparecem aqui."). As telas com conta nova nas outras áreas são conferidas no banco de verdade (F3 e F7).
- 22/12/2026 — Frase de "Avisos" aprovada pelo dono ("ok para a frase dos Avisos"): "Nenhum aviso por enquanto. Os avisos dos seus pedidos aparecem aqui.", com o sininho, como as outras telas vazias (branch `etapa-f2-avisos`). Conferido no navegador em 360 e 320 px. Etapa F2 feita; as telas com conta nova nas outras áreas são conferidas de novo no teste final (F7).
- 22/12/2026 — Etapa F4 pronta na branch `etapa-f4-codigo-whatsapp`, **esperando o dono aprovar os textos** antes de juntar na main ("pode seguir" do dono):
  - banco: mudança nova `20261222090000_codigo_pelo_whatsapp.sql` (só o dono vê o último código de cada conta, dos últimos 10 minutos; some quando o celular já foi confirmado). Conferida num banco vazio e separado: as 20 mudanças montam, 40 de 40 na conferência, e o teste novo `supabase/tests/codigo-whatsapp.sql` deu 11 de 11 (o dono vê; cliente, entregador e quem não entrou não veem);
  - Painel da Zupt, Visão geral: o cartão "Códigos do celular" aparece só quando há código, olha o banco a cada 10 segundos e tem "Mandar pelo WhatsApp" em cada um (o código não aparece na tela, só dentro da mensagem);
  - textos para o dono aprovar: a tela "Confirme o seu celular" ("…pelo WhatsApp para…" e "Digite o código que chegou pelo WhatsApp em… Pode levar alguns minutos."), a mensagem ("Zupt: o seu código é 123456. Ele vale 10 minutos. Não passe para ninguém.") e a linha nova da Política; a versão dos textos sobe para `2026-12-22.2`;
  - 517 testes (8 novos) e build passando;
  - depois de juntar: a outra conversa do Zupt aplica a mudança no zupt-teste e roda o teste novo lá.
- 22/12/2026 — Textos da Etapa F4 aprovados pelo dono ("ok para os textos, pode seguir"): tela do código, mensagem do WhatsApp e linha da Política. Junta na main. Falta só a outra conversa do Zupt aplicar a mudança `20261222090000_codigo_pelo_whatsapp.sql` no zupt-teste e rodar lá `supabase/tests/codigo-whatsapp.sql` (o último item "Testes" é marcado depois disso).
- 22/12/2026 — D4 respondida pelo dono: "D4 pode ser o Gmail da Zupt". O e-mail do dono no app é o mesmo Gmail da Zupt da D3 (o endereço entra em `src/lib/bancos.ts`, no banco de verdade, na Etapa F3; o banco de teste continua com `dono@exemplo.com`). Faltam D5, D6 e D7.
- 22/12/2026 — D5 respondida em parte pelo dono: "D5 pode ser o Gmail da Zupt também". O e-mail do contato dos dados é o Gmail da Zupt. Falta o endereço exato desse Gmail e o nome que aparece junto (sugestão do Claude: "Equipe Zupt", esperando o dono). Com os dois, `DATA_CONTACT` muda e a versão dos textos sobe (Etapa F5). Faltam D6 e D7.
- 22/12/2026 — O dono aprovou o nome do contato dos dados: "ok para Equipe Zupt". Falta só o endereço exato do Gmail da Zupt; com ele, `DATA_CONTACT` vira "Equipe Zupt — <e-mail>" e a versão dos textos sobe.
- 22/12/2026 — O dono deixou as escolhas com o Claude: "Sempre faça aí o que você achar recomendado, tá?" Valem só para o recomendado dentro do plano, sem gastar nada, sem mudar o que já funciona (cores, logo, regras aprovadas) e sem tocar no Vanzeiro. Decididas assim: D6 (advogado antes de abrir para outras lojas) e D7 (1 mês grátis para a hamburgueria do piloto). O que só o dono tem continua com ele: o endereço do Gmail da Zupt, criar o projeto no Supabase, as senhas e chaves, e responder "pode aplicar" na outra conversa do Zupt.
- 22/12/2026 — O dono mandou o Gmail da Zupt: zupt.br@gmail.com (branch `contato-dos-dados`). D5 feita: os Termos e a Política mostram "Equipe Zupt — zupt.br@gmail.com" e a versão dos textos sobe para `2026-12-22.3`. D4: é o e-mail do dono no banco de verdade (`ownerEmail` em `src/lib/bancos.ts`, na Etapa F3); o banco de teste continua com `dono@exemplo.com`. É também o e-mail que manda os e-mails do app (D3).
- 22/12/2026 — O dono criou o projeto do banco de verdade: "zupt", organização "zupt", South America (São Paulo), plano Free, código `yihzxcrwzivmagmhvxpx` (endereço `https://yihzxcrwzivmagmhvxpx.supabase.co`, chave pública `sb_publishable_ojA5Mgpna4LjWh7QEJiHKA_dVxFXCC5`). Na criação: Data API ligada, "Grant API access to new tables automatically" ligado (como no banco de teste e na conferência local) e "Enable RLS automatically" desligado (o roteiro liga as travas e confere). A senha do banco ficou só com o dono. `BANCO_DE_VERDADE` continua vazio em `src/lib/bancos.ts` até o banco estar montado e conferido (F3), para o endereço publicado não apontar para um banco vazio. Pedido da F3 mandado para a outra conversa do Zupt; ela espera a palavra do dono.
- 22/12/2026 — O dono ligou a verificação em duas etapas no zupt.br@gmail.com e criou a senha de app "Supabase Zupt" (guardada só com ele). Ela é digitada pelo dono no Supabase do projeto novo depois da F3.
- 22/12/2026 — Contraprova da Etapa F4 no "zupt-teste", com a palavra do dono ("Pode aplicar a F4 no zupt-teste"), pela conversa das Etapas 57 a 59 (branch `f4-contraprova-banco`):
  - aplicada a mudança `20261222090000_codigo_pelo_whatsapp.sql` (nome "codigo_pelo_whatsapp");
  - **achado e corrigido:** o gancho de SMS da Etapa 57 guardava o código **sem o celular**. Na troca de celular, o Supabase manda o número novo no campo `new_phone`, e não em `phone_change`. Por isso o "Mandar pelo WhatsApp" abria sem o número e o código não saía da lista depois de confirmado. A correção é a mudança nova `20261222090100_codigo_com_o_celular.sql` (nome "codigo_com_o_celular"), aplicada no "zupt-teste". O roteiro do banco de verdade já a inclui, porque aplica todas as mudanças da pasta, na ordem. O código antigo sem celular foi apagado do banco de teste;
  - testes do banco: `codigo-whatsapp.sql` 11 de 11; `celular.sql` 17 de 17 (1 novo, para o celular novo no gancho); `lgpd.sql` 25 de 25; `travas.sql` 50 de 50; `servidor.sql` 51 de 51;
  - avisos de segurança do Supabase: só o da senha vazada, que só some no plano pago;
  - no navegador, com um entregador novo: a tela diz que o código vai pelo WhatsApp; o Painel da Zupt mostra "Códigos do celular" com o nome; "Mandar pelo WhatsApp" abre o WhatsApp com o celular e o código na mensagem; o código não aparece solto na tela; outra conta não vê os códigos; o código confirma o celular; depois disso, ele sai do Painel. 7 de 7;
  - testes do app e build passando.
- 22/12/2026 — Etapa F3 montada no projeto novo `yihzxcrwzivmagmhvxpx` ("zupt", organização "zupt", São Paulo), com a palavra do dono ("pode montar a F3 no projeto novo"), pela conversa das Etapas 57 a 59 (branch `f3-banco-de-verdade`). O dono trocou a chave de acesso do ambiente por uma que abre só a organização "zupt" e vence em 90 dias:
  - conferido antes: o projeto é o novo, da organização "zupt", e estava vazio (nenhuma tabela, função ou conta);
  - as 21 mudanças de `supabase/migrations`, na ordem e com os mesmos nomes, sem erro; depois o acerto final (nome "banco_de_verdade"); a conferência deu **40 de 40 ok**;
  - as funções "avisos" e "pedido" estão publicadas e respondem. As chaves dos avisos com o app fechado são um par novo: a secreta ficou só nos segredos do projeto novo, e a pública foi mandada à outra conversa do Zupt para `src/lib/bancos.ts` (que esta conversa não mexe);
  - o Entrar foi copiado do "zupt-teste": o endereço do app e os links de volta, o celular com o gancho do código, 10 minutos, um por minuto e o texto em português, e a confirmação do e-mail desligada;
  - avisos de segurança do Supabase: nenhum. Sem cópia diária (plano grátis);
  - pela chave pública: sem lojas, só a configuração `banco_de_teste` = falso, e "Recarregar dados de teste" não existe para fora;
  - falta: ligar o app ao banco novo (F1, outra conversa), o dono digitar o e-mail (SMTP do Gmail) e a chave secreta do Turnstile no projeto novo, e depois os textos dos e-mails em português.
- 22/12/2026 — F1 ligada (branch `etapa-f3-ligar`): `BANCO_DE_VERDADE` em `src/lib/bancos.ts` com o projeto `yihzxcrwzivmagmhvxpx`, a chave pública, a chave pública dos avisos mandada pela outra conversa, o dono `zupt.br@gmail.com` e o aparelho `zupt:verdade`. Vale quando o dono publicar no Lovable. Conferido no navegador (360 px, banco imitado): o endereço publicado vai só para `yihzxcrwzivmagmhvxpx.supabase.co`, sem nenhum exemplo; o computador e a prévia continuam no `zupt-teste`. 518 testes e build passando.
- 22/12/2026 — O dono ligou o e-mail próprio no projeto novo (servidor do Gmail, porta 465, usuário e remetente `zupt.br@gmail.com`, senha de app digitada só por ele). O Claude conferiu que ficou salvo, corrigiu o nome do remetente para "Zupt" e pôs os textos dos e-mails em português (`supabase/auth/textos-dos-emails.json`), todos conferidos iguais. O envio de verdade só pode ser testado quando existir a primeira conta (o "Esqueci a senha" da F5). Falta o dono pôr a chave secreta do Turnstile.
- 22/12/2026 — O dono trocou a chave secreta do Turnstile na Cloudflare ("Rotate secret key", a antiga tinha aparecido numa foto) e digitou a nova no projeto novo (Attack Protection, Turnstile). O Claude conferiu: a proteção está ligada com o Turnstile e a chave guardada, e um cadastro sem a caixinha "Não sou um robô" é recusado pelo banco ("captcha_failed"). O nome do remetente do e-mail continua "Zupt".
- 22/12/2026 — A conta do dono no banco de verdade. O app não deixa criar conta com o e-mail do Painel da Zupt ("Este e-mail é do Painel da Zupt."), de propósito: a conta de dono não nasce como cliente. Por isso o Claude criou a conta `zupt.br@gmail.com` direto no Supabase do projeto novo, **sem senha** e com o e-mail já confirmado, com o nome e o celular que o dono digitou, e deu a ela só o papel `dono`. A chave secreta do projeto foi usada só nessa hora, fora do chat e do GitHub. A senha quem cria é o dono, pelo "Esqueci a senha" (`/esqueci-senha`), que também prova o envio de e-mail pelo Gmail. Falta: o dono criar a senha e entrar no Painel da Zupt (`/admin/entrar`).
- 22/12/2026 — Etapa F5 completa. O dono criou a senha da conta de dono pelo "Esqueci a senha" e entrou no Painel da Zupt. Nas Configurações, salvou (conferido no banco de verdade): a chave Pix do tipo CPF e o nome de quem recebe, o vencimento no dia 5, e a regra geral de cobrança com 8% por venda, mensalidade de R$ 149,00 a partir de janeiro de 2027 e 3 meses grátis para loja nova (escolha do dono; a D7 falava em 1 mês para o piloto). O contato dos dados (D5) já estava nos Termos e na Política. O dono também instalou o app pelo convite de "Baixar" e disse que está tudo certo.
- 22/12/2026 — "Entrar com Google" ligado no banco de verdade. O dono criou no Google Cloud o projeto "zupt", a tela de entrada (Externo, publicada) e o cliente "Zupt" (Aplicativo da Web, com o endereço de volta do Supabase), e pôs o ID e a chave secreta no Supabase (a chave secreta só ele digitou). O Claude conferiu: Google ligado e a ida para a tela do Google com o cliente certo. O dono entrou pelo app publicado: a conta nova ficou com o papel de cliente, o aceite dos Termos guardado e o nome; o celular é pedido antes do primeiro pedido.
- 22/12/2026 — "Manter o banco acordado" feito, com a aprovação do dono: o GitHub visita os dois bancos uma vez por dia (lê uma linha pública de `app_settings` com a chave pública), para o plano grátis do Supabase não desligar o banco depois de 7 dias sem uso. Se a visita falhar 3 vezes, o GitHub avisa o dono por e-mail. Conferido antes: os dois bancos responderam.
- 22/12/2026 — Defeito achado na F6 e corrigido: no banco de verdade, que começa sem nenhuma loja, a primeira loja criada ficava só no aparelho e não ia para o banco (a leitura vazia não contava, e sem ela o app não mandava as mudanças). A conta de loja foi criada certinho; a loja não. Agora a leitura vazia conta no banco de verdade; no banco de teste, os exemplos continuam (`readingCounts` em `src/lib/catalog-db.ts`, com testes). Os pedidos, os entregadores e o dinheiro não tinham esse problema. A loja que ficou só no aparelho some depois de publicar e é cadastrada de novo.
- 22/12/2026 — Segundo defeito achado na F6 e corrigido: com o Painel da Zupt e a conta da própria loja entrados no mesmo celular, o "Aprovar" ia para o banco em nome da loja, e o banco recusava (a loja não se aprova). A Situação, o motivo e a cobrança da loja agora vão sempre em nome do dono quando o dono está entrado; o resto da loja continua em nome da loja (`storeSaveArea` em `src/lib/catalog-db.ts`, com testes).
- 23/12/2026 — Pedido de teste no endereço publicado (banco de verdade), feito pelo dono: pedido 1043 na Curto Burguer, 1 X-Salada completo, R$ 30,90 em dinheiro. Cliente entrou com Google, confirmou o celular e fez o pedido; a loja aceitou, preparou e chamou o entregador; o entregador tocou em Peguei o pedido, Cheguei e confirmou com o código de entrega; o cliente avaliou a loja e o entregador, e o entregador avaliou a loja (guardada só para a Zupt). No Painel da Zupt: o pedido entregue com todos os horários, a divisão (loja R$ 24,90, Zupt R$ 0,00 pelos meses grátis, entregador R$ 6,00) e as três avaliações. Tudo conferido no banco a cada passo. Visto no caminho: o celular do cliente não pode ser o mesmo de um entregador (cada número confirma uma conta só).
- 23/12/2026 — "Esqueci a senha" testado pelo dono no endereço publicado, com a conta da loja: o e-mail "Trocar a senha do Zupt" chegou, o link abriu o Zupt para a senha nova, e a entrada com a senha nova funcionou (conferido no banco). A caixinha "Não sou um robô" apareceu e marcou sozinha, sem toque, como deve ser.
- 23/12/2026 — Fechamento: depois de uma análise completa, o dono pediu o modo automático e nenhuma ideia nova. O plano está na [fonte da verdade do fechamento](fechamento.md) (6 etapas; versão 7.28). O que fica para o dono continua nesta contraprova (F6 e F7).
- 23/12/2026 — Fechamento feito no modo automático ([`fechamento.md`](fechamento.md)): o nome da loja no link (falta o dono publicar), as permissões do banco de verdade iguais às do banco de teste, os avisos de desempenho do Supabase e a conferência final de tudo. A seção 6 foi marcada com o que foi conferido.
