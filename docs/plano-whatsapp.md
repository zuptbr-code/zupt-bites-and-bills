# Zupt — Plano do WhatsApp automático, direto na Meta

> **Criado em 28/12/2026, a pedido do dono:** "Sim, pode escrever o plano do WhatsApp direto na Meta".
>
> **Quando começa:** quando o dono mandar, por exemplo: "pode começar o plano do WhatsApp". O Claude não começa sozinho.
>
> **Regra deste arquivo:** como os outros planos ([`plano-cliente.md`](plano-cliente.md) e [`plano-polimento.md`](plano-polimento.md)), ele só ganha marcações `[x]` e anotações com data. Nunca é apagado nem reescrito do zero. O estudo de antes continua em [`whatsapp.md`](whatsapp.md), e a [`fonte-da-verdade.md`](fonte-da-verdade.md) continua sendo o manual de como o app funciona.

## 1. O que este plano faz

- **O código do celular chega sozinho pelo WhatsApp.** Hoje o código aparece no Painel da Zupt e o dono manda na mão, com o botão "Mandar pelo WhatsApp" (Etapa F4 da finalização). Depois deste plano, ele sai sozinho, na hora.
- **Os avisos do pedido saem sozinhos pelo WhatsApp**, como a loja escolheu em "WhatsApp automático" (tela 68) e só para o cliente que autorizou no Perfil:
  - pedido aceito, saiu para entrega e pedido entregue;
  - pedido recusado ou cancelado pela loja (sempre, com o motivo);
  - pedido novo no celular da loja (se a loja ligou).
- **O robô de atendimento** (se a loja ligou): quando o cliente escreve para o número da Zupt, recebe a boas-vindas da loja e o menu (onde está meu pedido, ver o cardápio, horário, falar com a loja). Ver a decisão DW1.
- **Os textos e as regras já estão prontos** desde a Etapa 43 (`src/lib/whatsapp.ts`, [`whatsapp.md`](whatsapp.md), seção 3). Este plano liga o envio.

**Por que direto na Meta** (conversa com o dono em 28/12/2026):

- É o WhatsApp oficial, sem risco de o número ser bloqueado.
- Sem mensalidade: paga só o que for enviado.
- Sai mais barato que o SMS (uns R$ 0,04 contra uns R$ 0,10 por mensagem) e que a Twilio, que cobra US$ 0,005 a mais em cada mensagem.
- Telas em português.
- Tem teste grátis: um número de teste da Meta, para até 5 celulares, sem cartão.

**Fora deste plano:**

- SMS (fica guardado como saída, se um dia o WhatsApp não servir);
- um número de WhatsApp para cada loja;
- avisos para o entregador pelo WhatsApp (o app já avisa);
- robô que entende texto livre, com IA;
- pedir pelo WhatsApp (em 30/12/2026, o dono disse que quer, com o cliente escolhendo entre o app e o WhatsApp; anotado na seção 12 da fonte da verdade, 7.228, para depois deste plano);
- propaganda (mensagens de "marketing").

## 2. O que nunca muda (as regras de sempre)

- **A chave da Meta nunca vai no chat, no app nem no GitHub.** O dono cola direto nos "segredos" do Supabase, pelo link que o Claude manda.
- **Primeiro o banco de teste ("zupt-teste"), depois o de verdade ("zupt").** No banco de verdade, nada é apagado nem renomeado; só entra o que o plano diz, com a permissão do dono na hora.
- **Nenhuma mensagem para cliente de verdade antes da Etapa W6.** No teste, a própria Meta só deixa mandar para os 5 celulares que o dono cadastrar.
- **O botão "Mandar pelo WhatsApp" do Painel da Zupt continua.** Se a mensagem automática não chegar (a pessoa não tem WhatsApp, a Meta recusou, a chave venceu), o código continua lá, e ninguém fica travado.
- **Só recebe aviso do pedido quem autorizou** no Perfil ("Avisos pelo WhatsApp"). O código do celular vai para quem pediu o código.
- **Nada do que já funciona pode quebrar.** Cada etapa roda os testes, o build e os 17 roteiros de sempre (pedido do começo ao fim, retirada, "Cheguei", impressora, "Aceitar pedidos automático", bloqueio, busca, sacola e os outros).
- **O Claude não usa o Lovable** e nunca mexe no Vanzeiro.
- **Teste no celular só no fim** (regra do dono): o que precisa do celular do dono entra na lista [`teste-no-celular.md`](teste-no-celular.md).

## 3. Quanto custa (a conferir dentro da conta da Meta)

| O quê                                      | Quando cobra                                   | Preço (pesquisa de 28/12/2026)                  |
| ------------------------------------------ | ---------------------------------------------- | ----------------------------------------------- |
| Número de teste da Meta (até 5 celulares)  | nunca                                          | grátis                                          |
| Código do celular (modelo "autenticação")  | por mensagem entregue, com o número de verdade | uns R$ 0,04 (os sites vão de R$ 0,04 a R$ 0,19) |
| Aviso do pedido (modelo "utilidade")       | por mensagem entregue, com o número de verdade | uns R$ 0,04                                     |
| Respostas do robô quando o cliente escreve | dentro de 24 horas da mensagem do cliente      | grátis, pelas regras de 2026 (a conferir)       |
| Mensalidade                                | —                                              | nenhuma                                         |

**Exemplo no piloto:** 100 pessoas novas no mês (R$ 4) e 300 pedidos com 4 avisos (R$ 48): **uns R$ 52 por mês**. A quantidade de avisos depende do que cada loja deixa ligado.

**Como paga:** um cartão cadastrado na conta da Meta, que cobra depois o que foi enviado. O Claude confere o preço certo dentro da conta, com o dono, antes da Etapa W6.

## 4. Decisões do dono

- [x] **DW1. O robô de atendimento entra agora ou depois?** **Decidido em 28/12/2026: agora** (dono: "Sim, pode começar pela W0 com o robô junto").
  - **Recomendado: agora, como a última etapa do Claude (W4).** A tela 68 já deixa a loja ligar o robô; se o WhatsApp for ligado sem ele, a loja liga uma coisa que não funciona.
  - A outra saída: deixar o robô para depois e, na Etapa W5, a opção dele fica com "Em breve" na tela 68.
- [x] **DW2. O texto do código.** **Decidido em 28/12/2026: o padrão da Meta** (o dono respondeu "Sim" à pergunta com o texto padrão). A Meta não deixa escrever o texto do código: ele é o padrão dela, em português, como "**123456** é o seu código de verificação. Para sua segurança, não compartilhe este código.", com o botão "Copiar código". O nome que aparece no alto da conversa é o do número da Zupt. **Recomendado: aceitar o padrão** (é o único jeito permitido para código).

## 5. As etapas

Cada etapa do Claude é feita numa branch própria (`whatsapp-N`), só vai para a `main` com os testes, o build e os 17 roteiros passando, e termina com o checklist marcado e o aviso ao dono. As etapas do dono (W0 e a primeira parte da W6) esperam ele, com o passo a passo e o link exato de cada tela.

### Etapa W0 — A conta na Meta e o número de teste (dono, com o Claude guiando)

- [ ] O dono entra em https://developers.facebook.com/apps com o Facebook dele e cria um app do tipo "Empresa" (Business), com o produto **WhatsApp**. O Claude guia tela por tela.
- [ ] A Meta cria sozinha o **número de teste** e mostra o "ID do número de telefone".
- [ ] O dono cadastra o celular dele (e até mais 4) como **destinatários do teste** e confirma cada um com o código que a Meta manda.
- [ ] O dono cria a **chave que não vence** (um "usuário do sistema" nas configurações do negócio da Meta), com permissão para o WhatsApp. A chave de 24 horas da primeira tela não serve, porque para de funcionar no dia seguinte.
- [ ] O dono também copia o "ID da conta do WhatsApp Business" (da mesma tela do número de teste), que o Claude usa para mandar os textos para aprovação.
- [ ] O dono cola a chave e o ID do número nos segredos do **banco de teste**: https://supabase.com/dashboard/project/ajgludnzgjplxvoaltom/functions/secrets, com os nomes que o Claude passar (`WHATSAPP_TOKEN`, `WHATSAPP_PHONE_ID` e `WHATSAPP_ACCOUNT_ID`). **Nunca no chat.**
- [ ] O Claude confere, sem ver a chave, que a função do banco de teste consegue falar com a Meta.

### Etapa W1 — O código do celular pelo WhatsApp (Claude, banco de teste)

- [ ] O modelo de código ("autenticação", decisão DW2) é criado na conta da Meta e aprovado.
- [ ] **No banco:** quando alguém pede o código, ele continua guardado como hoje (para o Painel da Zupt) e, além disso, uma função nova do servidor manda o código pelo WhatsApp. Se a mensagem não sair, nada trava: o código continua no Painel.
- [ ] **No Painel da Zupt**, cada código mostra se foi enviado pelo WhatsApp ou se precisa do botão "Mandar pelo WhatsApp".
- [ ] **Sem a chave** (por exemplo, no computador de testes), tudo continua como hoje.
- [ ] Testes do banco e do app, build, os 17 roteiros e a conferência no navegador. O envio é conferido pela resposta da Meta; o "chegou no meu WhatsApp" entra na lista do teste no celular.

### Etapa W2 — Os modelos dos avisos (Claude)

- [ ] Os textos da seção 3 de [`whatsapp.md`](whatsapp.md) viram modelos de "utilidade" na Meta, com as partes que mudam (loja, número do pedido, hora, valor, motivo), e vão para aprovação.
- [ ] Um texto recusado pela Meta é ajustado sem mudar o sentido e mostrado ao dono antes de mandar de novo.
- [ ] Nada muda no app nesta etapa.

### Etapa W3 — Os avisos do pedido (Claude, banco de teste)

- [ ] **No banco:** quando um pedido muda de etapa (aceito, saiu, entregue, recusado, cancelado) ou chega um pedido novo, o servidor confere de novo, no banco, o que a loja ligou e se o cliente autorizou, e manda o aviso. Usa as mesmas regras do app (`src/lib/whatsapp.ts`).
- [ ] **Nunca o mesmo aviso duas vezes:** o que foi mandado fica guardado numa tabela nova.
- [ ] O pedido novo vai para o celular que a loja pôs na tela 68.
- [ ] Testes, build, os 17 roteiros e a conferência no navegador, com pedidos de teste.

### Etapa W4 — O robô de atendimento (Claude, banco de teste; se a decisão DW1 for "agora")

- [ ] Uma função nova recebe as mensagens que chegam ao número da Zupt e responde com a boas-vindas e o menu da loja do pedido mais novo do cliente.
- [ ] "Falar com a loja" passa o celular da loja; o que o robô não entende, ele passa para a loja.
- [ ] A função só aceita mensagens que vêm mesmo da Meta (conferidas com o segredo do app).
- [ ] O dono cola, no app da Meta, o endereço da função e a senha de conferência que o Claude passar (passo a passo, com o link).
- [ ] Testes, build, os 17 roteiros e a conferência.

### Etapa W5 — Ligar no app (Claude)

- [ ] O app deixa de dizer "Os avisos pelo WhatsApp começam em breve" (Perfil e tela 68).
- [ ] A tela "Confirme o seu celular" diz que o código chega sozinho pelo WhatsApp.
- [ ] Os Termos e a Política são conferidos (já falam do WhatsApp da Meta); se mudar alguma frase, a versão dos textos sobe.
- [ ] Testes, build, os 17 roteiros e a conferência.

### Etapa W6 — O número de verdade (dono e Claude, banco de verdade)

- [ ] **O dono:**
  - [ ] compra um chip só para a Zupt, que não esteja no WhatsApp comum;
  - [ ] cadastra esse número na conta da Meta, com o nome "Zupt";
    - Anotação de 29/12/2026 (Etapa 93 do plano do domínio): o nome que as pessoas veem no app passou a ser **Zupz**. O nome do número na Meta fica para o dono decidir quando chegar a este passo; o Claude recomenda "Zupz", igual ao app.
  - [ ] cadastra o cartão de pagamento;
  - [ ] se a Meta pedir, manda os documentos da empresa (verificação do negócio). Sem a verificação, a Meta deixa mandar para até 250 pessoas por dia, o que basta no piloto;
  - [ ] cola a chave e o ID do número novo nos segredos do **banco de verdade**: https://supabase.com/dashboard/project/yihzxcrwzivmagmhvxpx/functions/secrets.
- [ ] **O Claude:**
  - [ ] confere o preço por mensagem dentro da conta, com o dono;
  - [ ] cria os modelos na conta de verdade e espera a aprovação;
  - [ ] leva as mudanças do banco e as funções para o banco de verdade, **com a permissão do dono na hora**;
  - [ ] confere o endereço publicado, sem fazer pedido de verdade.
- [ ] O dono publica no Lovable (https://lovable.dev/projects/3e2a9957-8bb6-4791-bab4-4de98fc86736, Publish → Update).

### Etapa W7 — Conferência final e relatório (Claude)

- [ ] Os testes, o build e os 17 roteiros mais uma vez.
- [ ] A lista do teste no celular ganha as linhas do WhatsApp (o código chega, cada aviso chega, o robô responde, o botão de reserva funciona).
- [ ] O relatório ao dono, em português simples, com o que ficou ligado e quanto está custando.

## 6. O que pode dar errado, e o que acontece

| Situação                                    | O que acontece                                                                       |
| ------------------------------------------- | ------------------------------------------------------------------------------------ |
| A pessoa não tem WhatsApp                   | O código continua no Painel da Zupt, com o botão de reserva                          |
| A chave da Meta venceu ou foi apagada       | Nada trava; os códigos voltam a ir só pelo botão de reserva, e o Claude avisa o dono |
| A Meta recusa um modelo                     | O texto é ajustado sem mudar o sentido e mostrado ao dono                            |
| A Meta demora para aprovar                  | A etapa espera; as outras partes do app seguem normais                               |
| Muitos códigos pedidos de propósito (abuso) | Continua o limite de hoje: um código por minuto, valendo 10 minutos                  |
| O cliente desliga os avisos no Perfil       | Para de receber na hora, porque o servidor confere antes de cada mensagem            |

## 7. Registro deste plano

| Data       | O que mudou                                                                                                                                                                                                                                                        |
| ---------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| 28/12/2026 | Plano escrito a pedido do dono. Espera o dono mandar começar e as decisões DW1 e DW2.                                                                                                                                                                              |
| 28/12/2026 | O dono mandou começar: "Sim, pode começar pela W0 com o robô junto". DW1: agora; DW2: o padrão da Meta. A W0 começa, com o dono.                                                                                                                                   |
| 28/12/2026 | W0 travada: a Meta não deixou criar o portfólio empresarial (perfil com a publicidade restrita) nem com outros perfis no mesmo celular. Recomendado ao dono: pedir a análise da Meta e fazer o código do celular por SMS, deixando o WhatsApp oficial para depois. |
| 30/12/2026 | O dono quer também pedir pelo WhatsApp (o cliente escolhe entre o app e o WhatsApp). Anotado como ideia na fonte da verdade (seção 12, 7.228); continua fora deste plano até o dono aprovar.                                                                       |
| 01/01/2027 | Segunda tentativa da W0, a pedido do dono ("Vamos fazer o whatsapp automático?"). A Página Inicial do Suporte para Empresas mostrou "Nenhum problema com a conta ou ativo" nos últimos 30 dias, e o app "Zupz" chegou até o passo Empresa, mas pediu um portfólio empresarial; ao criar o portfólio "Zupz", a Meta respondeu de novo "Seu acesso à publicidade foi restringido" (não deixa criar portfólios). Próximo passo: o dono pedir a análise da restrição na Meta. Enquanto isso, o código do celular continua pelo SMS. |
| 01/01/2027 | O assistente da Meta (Página Inicial do Suporte para Empresas) explicou o bloqueio: a conta de anúncios do perfil do dono está restrita por "integridade da conta e identidade autêntica", e há uma restrição no perfil pessoal desde 03/10/2026 (por isso não aparece no filtro de 90 dias). O pedido foi encaminhado a um especialista, mas a Meta diz que a análise é feita em Qualidade da Conta, com a confirmação da identidade (documento com foto). Recomendado ao dono: fazer isso no computador, onde a Meta mostra o botão "Solicitar análise". Não cadastrar cartão: a Zupz não vai anunciar. |
