# Zupt — pontos para o advogado revisar

> **Para quê:** a revisão dos **Termos de uso** e da **Política de privacidade** antes da primeira loja de verdade (Etapa 58, fonte da verdade 17.17). Folha preparada em 22/12/2026, a pedido do dono, só com o que o app faz hoje. Ela não muda nada no app: cada mudança de texto que o advogado pedir volta ao dono para aprovar.

**Onde ler os textos:** no app, em Ajuda → Termos de uso e Ajuda → Política de privacidade, ou no Criar conta (endereços `/termos` e `/privacidade`). Hoje os dois começam com o aviso "Texto provisório, para teste. Será revisado por um advogado antes do lançamento.". No código, ficam em `src/routes/termos.tsx` e `src/routes/privacidade.tsx`.

## 1. O que o dono precisa levar

- Os dados da empresa que responde pelo Zupt (nome, CNPJ e endereço). Os textos de hoje dizem só "Zupt".
- **Quem responde pelos dados** (o "encarregado" da LGPD): nome e e-mail. Desde 22/12/2026: "Equipe Zupt — zupt.br@gmail.com" nos dois textos (decisão D5 do dono), num lugar só (`DATA_CONTACT`, em `src/lib/account.ts`). O advogado confere se basta um nome de equipe ou se precisa do nome de uma pessoa.

## 2. Perguntas para o advogado

**Quem é quem**

1. A Zupt só liga clientes a lojas: não prepara nem entrega. O texto deixa clara a responsabilidade da loja pelo pedido, pelo preço e pela entrega? E a da Zupt, perante o cliente?
2. O entregador é da loja: a Zupt "não contrata nem paga o entregador e não fica com parte da taxa de entrega". A frase está bem escrita para não parecer vínculo de trabalho com a Zupt? Desde 26/12/2026 (Polimento 60), a parte "Entregadores" também diz: "A loja escolhe e convida os seus entregadores e é a única responsável por conhecê-los e conferir quem são. A Zupt não confere documentos nem responde pelos entregadores.", e a loja marca "Conheço este entregador e me responsabilizo por ele." para adicionar um entregador (Polimento 61). Isso basta para a responsabilidade ficar com a loja?
3. As lojas pagam à Zupt uma porcentagem, uma mensalidade ou as duas, com teste grátis de até 3 meses, e podem ser suspensas, sempre com motivo. Isso pode ficar nos Termos de uso de todos ou precisa de um contrato próprio para as lojas?

**Dados pessoais (LGPD)**

4. Para cada uso de dados, qual é a base legal? Os usos são: fazer o pedido chegar, mostrar os pedidos, responder a problemas, calcular vendas e comissões, e os avisos pelo WhatsApp (estes, só com a autorização da pessoa).
5. **Quem mais recebe dados**, e se a Política precisa dizer o nome de cada um:
   - a loja do pedido;
   - o entregador, só enquanto leva o pedido;
   - o Supabase, que guarda o banco em São Paulo;
   - o serviço que publica o app (Lovable);
   - o WhatsApp (Meta), se a pessoa ligar os avisos;
   - os avisos no celular (o serviço do navegador do celular);
   - depois de ligados: o serviço de SMS do código do celular e o serviço da caixinha "Não sou um robô" (Cloudflare ou hCaptcha).
6. **Excluir a conta:** os dados da pessoa somem, mas os pedidos ficam com a loja, só com o bairro e a cidade, porque são o registro dela. Por quanto tempo esses pedidos podem ficar? A Política precisa dizer um prazo?
7. **Direitos da pessoa:** hoje o app deixa ver, corrigir e excluir. Falta dizer como pedir os outros direitos, por exemplo uma cópia dos dados ou saber com quem foram divididos? Pelo contato do responsável basta?
8. **O que fica no próprio celular:** a sacola, as buscas recentes, a forma de pagamento escolhida e a impressora da loja ficam só no aparelho. A Política precisa contar isso?
9. **Idade mínima:** o app não pede idade. É preciso dizer uma idade mínima para criar conta?
10. **Fotos dos relatos de problema:** só o cliente do pedido, a loja e a Zupt abrem. Precisa de algum cuidado a mais no texto?

**Aceite e mudanças**

11. O app guarda a data e a versão do texto que a pessoa aceitou ao criar a conta. Quando os textos mudarem, basta avisar no app, como dizem os Termos, ou a pessoa precisa aceitar de novo?
12. **Avaliações:** a Zupt pode tirar uma avaliação ofensiva ou que não tem a ver com o pedido, sempre com motivo. O texto está suficiente?

**Pagamento e consumidor**

13. O pagamento é na entrega, direto para a loja, e a conta rachada é só uma conta: cada amigo paga a sua parte a quem fez o pedido, fora do app. O texto deixa claro que a Zupt não recebe esse dinheiro?
14. O que o Código de Defesa do Consumidor pede que os Termos digam: canal de atendimento, cancelamento, arrependimento e foro?
15. **Bloquear cliente (Polimento 64):** a loja pode bloquear um cliente só na loja dela, sempre com o motivo (trote, calote, ameaça ou outro, escrito). O cliente vê só "Esta loja não está recebendo pedidos da sua conta. Você pode pedir em outras lojas do Zupt.", sem o motivo, e continua pedindo nas outras lojas. A loja pode desbloquear quando quiser. Isso está de acordo com a lei do consumidor? Os Termos precisam dizer algo sobre o bloqueio?
16. **Bloqueio pela Zupt (Polimento 65):** a Zupt pode bloquear um cliente em todas as lojas, em caso de fraude, sempre com o motivo, e desbloquear quando quiser. O cliente vê só "Sua conta não está podendo fazer pedidos no momento. Se precisar, fale com a Zupt na Ajuda.". O texto e o caminho para o cliente pedir a revisão estão suficientes?

## 3. Depois da revisão

O Claude troca os textos aprovados pelo dono, muda a versão dos textos (`TERMS_VERSION`) e tira o aviso "Texto provisório", tudo numa etapa com o "pode seguir" do dono.
