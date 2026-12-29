# Zupt — instruções para o Claude Code

Leia estes arquivos **antes de qualquer mudança**, nesta ordem:

1. [`docs/fechamento.md`](docs/fechamento.md) — o plano do fechamento (desde 23/12/2026). **Nada fora dele é feito.**
2. [`docs/fonte-da-verdade.md`](docs/fonte-da-verdade.md) — o manual de como o app funciona (telas, botões e regras). Foi o plano até 22/12/2026; desde o fechamento, o plano é o `docs/fechamento.md`.
3. [`docs/checklist.md`](docs/checklist.md) — o que já foi feito e o que falta.
4. [`docs/contraprova-finalizacao.md`](docs/contraprova-finalizacao.md) — a finalização (piloto numa hamburgueria).
5. [`AGENTS.md`](AGENTS.md) — regras técnicas do projeto e do Lovable (a do banco mudou: ver abaixo).
6. [`docs/plano-cliente.md`](docs/plano-cliente.md) — o plano das telas do cliente (Início e as quatro categorias), pedido do dono em 27/12/2026. **Só começa quando o dono mandar**, depois da finalização; então segue no modo automático, como está nele. O dono mandou começar em 27/12/2026, antes do piloto: "Pode começar agora no automático". As etapas C1 a C7 foram feitas em 27/12/2026; as decisões D3, D4 e D5 continuam esperando o dono. Os cinco acertos (A1 a A5, seção 9 do plano) foram feitos em 27/12/2026, a pedido do dono: "Pode fazer os cinco acertos no automático". A correção do teste grátis (tirar o teste a qualquer momento, fonte da verdade 7.142) foi feita em 27/12/2026, a pedido do dono: "Sim, pode fazer no automático".
7. [`docs/plano-polimento.md`](docs/plano-polimento.md) — o plano de polimento das telas e correção das funções, pedido do dono em 27/12/2026 ("Quero uma análise de polimento de tela e correção de funções."). **Só começa quando o dono mandar**; então segue no modo automático, como está nele. O dono mandou começar em 27/12/2026: "Sim, pode começar no automático".
8. [`docs/plano-whatsapp.md`](docs/plano-whatsapp.md) — o plano do WhatsApp automático direto na Meta (o código do celular, os avisos do pedido e o robô), pedido do dono em 28/12/2026 ("Sim, pode escrever o plano do WhatsApp direto na Meta"). **Só começa quando o dono mandar.** O dono mandou começar em 28/12/2026: "Sim, pode começar pela W0 com o robô junto".
9. [`docs/plano-fechamento-final.md`](docs/plano-fechamento-final.md) — o plano do fechamento final, sem o WhatsApp e o SMS (o aviso do pedido no celular do cliente, a foto da loja no link, o cartaz com QR code, as seções do cardápio, a loja mais leve, a cópia de segurança e a conferência final), pedido do dono em 28/12/2026 ("faça uma análise ponta a ponta oque daria para já adiantar no sistema então sem ser o whatsapp e SMS"). **Só começa quando o dono mandar**; então segue no modo automático, como está nele. O dono mandou começar em 28/12/2026: "Sim, pode começar as etapas 73 a 79 no automático". As etapas 73 a 79 foram feitas em 28/12/2026, com o banco de verdade incluído (permissão do dono: "publiquei, pode mudar o banco de verdade").
10. [`docs/plano-perfil-entregador.md`](docs/plano-perfil-entregador.md) — o plano do perfil do entregador (a foto, o veículo com a placa e a chave Pix, e o que a loja e o cliente veem), pedido do dono em 28/12/2026 ("Sim, pode escrever o plano do pacote 1"), a partir da análise [`docs/analise-entregador-2.md`](docs/analise-entregador-2.md). **Só começa quando o dono mandar**; então segue no modo automático, como está nele. O dono mandou começar em 28/12/2026, com as três recomendações: "Sim, pode começar o plano do perfil do entregador com as recomendações". As etapas 80 a 83 foram feitas em 28/12/2026, com o banco de verdade incluído (permissão do dono: "Sim, pode mudar o banco de verdade").
11. [`docs/plano-polimento-entregador.md`](docs/plano-polimento-entregador.md) — o plano do polimento na rua do app do entregador (a faixa só no topo, o "Pronto há" em rosa, o cliente subindo depois de pegar, os botões grandes lado a lado, "O que levar" e a comemoração com o total do dia), pedido do dono em 28/12/2026 ("Sim, pode escrever o plano do pacote 2"). **Só começa quando o dono mandar**; então segue no modo automático, como está nele. Não muda o banco. O dono mandou começar em 28/12/2026, com a recomendação: "Sim, pode começar o plano do polimento com a recomendação". As etapas 84 e 85 foram feitas em 28/12/2026, sem mudar o banco.
12. [`docs/plano-vercel.md`](docs/plano-vercel.md) — o plano da Vercel (o mesmo app, com o mesmo banco de verdade, aberto também por um endereço da Vercel, sem tirar o endereço do Lovable), pedido do dono em 29/12/2026 ("Sim, pode escrever o plano da Vercel"). **Só começa quando o dono mandar**, com as decisões D1 a D4. Partes dele só o dono faz (a conta na Vercel, o Turnstile e publicar); o banco de verdade só muda na Etapa 87, só a lista de endereços do login, com a permissão do dono na hora. O dono mandou começar só a Etapa 86 em 29/12/2026 ("Autorizo iniciar a Etapa 86, seguindo as quatro recomendações", com condições anotadas na seção 12 da fonte da verdade); ela foi feita em 29/12/2026, sem mudar nenhum banco. A Etapa 87 só começa quando o dono mandar.

## Regras que nunca mudam

- **Banco de dados (desde a Etapa 48):** só o Supabase do Zupt, organização **"zupt"**, com dois projetos (`src/lib/bancos.ts`):
  - **"zupt-teste"**: o banco de teste, com os exemplos, para a prévia do Lovable, o computador e os testes;
  - **"zupt"**: o banco de verdade, para o endereço publicado (desde a Etapa F3 da finalização).
  - **O Lovable não liga nem muda o banco** e o Lovable Cloud não é usado (decisão do dono, 21/12/2026). Isto vale por cima da linha "Database" do `AGENTS.md`: quem muda o banco é o Claude, numa etapa aprovada, registrando cada mudança em `supabase/migrations`.
  - Antes de cada mudança no banco, conferir o nome do projeto e a organização "zupt". A mudança vai primeiro para o banco de teste e só depois para o de verdade. **Nunca** usar os projetos do Vanzeiro.
  - O banco de verdade nunca perde dados: nada é apagado nem renomeado nele.
  - Nenhuma chave secreta nem senha no app ou no GitHub; a chave pública pode ficar no app.
  - Até a Etapa 54, o banco só ganha tabelas; nada é apagado ou renomeado.
- Sem pagamento real ou outra API externa até a etapa de cada um no plano.
- Só o que está no plano. Ideia nova vai para a seção 12 da fonte da verdade e **não é feita** sem aprovação do dono, registrada na seção 13.
- Cores, fonte e logo não mudam: tokens de `src/styles.css`; `ZuptLogo` intocável.
- Uma etapa por vez, na ordem do plano. Cada etapa:
  - é feita numa branch própria (`etapa-N`; no fechamento, `fechamento-N`);
  - só vai para a `main` com testes (`bun run test`) e build (`bun run build`) passando;
  - termina com o checklist marcado e o aviso ao dono;
  - a próxima só começa depois do "pode seguir" do dono. **Exceção, pedida pelo dono em 23/12/2026:** no fechamento, as etapas do `docs/fechamento.md` seguem no modo automático, uma atrás da outra, com teste e correção em cada uma e 1 minuto entre elas (seção 1 do `docs/fechamento.md`).
- Nunca reescrever o histórico publicado: o repositório sincroniza com o Lovable.
- O dono não é programador: explicar tudo em português simples, sem termos técnicos, sempre com o link exato da tela onde ele tem que entrar.
