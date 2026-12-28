# WhatsApp automático do Zupt

> **O que é este arquivo:** o estudo e o caminho do WhatsApp automático, pedidos pelo dono em 21/12/2026 ("eu quero automatizar o WhatsApp para atendimentos via WhatsApp, automático… deixar preparado já a base"). A Etapa 43 (fonte da verdade, seção 16.17) fez a base **sem enviar nada**. O envio de verdade só começa **depois do banco de dados**, quando o dono mandar.

## 1. O que já está pronto (Etapa 43)

| Onde                                                         | O que faz                                                                                                                                                  |
| ------------------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Painel da loja → Configurações da loja → WhatsApp automático | A loja escolhe os avisos para o cliente, o aviso de pedido novo no celular da loja e o atendimento automático (robô), com a mensagem de boas-vindas        |
| App do cliente → Perfil → Avisos pelo WhatsApp               | O cliente autoriza (ou não) receber os avisos dos pedidos. Começa desligado                                                                                |
| Termos de uso e Política de privacidade                      | Explicam os avisos e que o celular passa pelo WhatsApp (da Meta)                                                                                           |
| `src/lib/whatsapp.ts`                                        | As regras e os textos: quem recebe o quê, o texto de cada aviso, o menu do robô e o número no formato do WhatsApp. O servidor vai usar estas mesmas regras |

Enquanto `WHATSAPP_ON` for `false`, nada é enviado, e a tela da loja diz isso.

## 2. Como o WhatsApp automático funciona

- **WhatsApp oficial (da Meta).** O Zupt usa a WhatsApp Business Platform, o jeito oficial de empresas mandarem mensagens por sistema. Os jeitos "não oficiais" (que imitam o WhatsApp Web) são mais baratos, mas o número pode ser bloqueado: não servem para um app de pedidos.
- **Um número só, da Zupt.** As mensagens saem do número da Zupt, com o nome da loja no texto ("Brasa do Bairro: seu pedido 1042 saiu para entrega…"). A loja não precisa ter conta na Meta. Um número próprio por loja fica para depois (seção 6).
- **Modelos aprovados.** Quando a Zupt começa a conversa (os avisos do pedido), o texto precisa ser um **modelo aprovado pela Meta**. Os textos de `src/lib/whatsapp.ts` são os que serão mandados para aprovação.
- **Janela de 24 horas.** Quando o cliente escreve, abre uma janela de 24 horas em que o robô responde livremente, sem modelo.
- **Autorização.** Só recebe aviso quem autorizou (Avisos pelo WhatsApp, no Perfil). A Meta exige, e a LGPD também.
- **Robô.** Desde 2026, a Meta proíbe robôs "de conversa geral" no WhatsApp. O robô que atende os clientes da própria empresa (ver o pedido, dúvidas, passar para uma pessoa) é permitido. O robô do Zupt faz só isso.

## 3. Quem recebe o quê (já nas regras)

| Quando                                  | Para quem                                     | Mensagem                                                                                                                                                                                                        |
| --------------------------------------- | --------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Pedido aceito                           | Cliente (se autorizou e a loja deixou ligado) | "[Loja]: seu pedido [número] foi aceito e já vai ser preparado."                                                                                                                                                |
| Saiu para entrega                       | Cliente (idem)                                | "[Loja]: seu pedido [número] saiu para entrega e chega às [hora]. O código de entrega está no app."                                                                                                             |
| Pedido entregue                         | Cliente (idem)                                | "[Loja]: seu pedido [número] foi entregue ([valor]). Bom apetite! Avalie o pedido no app." (fora da comida, o fim do app: "Obrigado por pedir pelo Zupt!" no Mercado e na Farmácia, "Seu pet agradece!" no Pet) |
| Pedido recusado, ou cancelado pela loja | Cliente (se autorizou; sempre, com o motivo)  | "[Loja] não pôde aceitar o seu pedido…" / "[Loja] cancelou o seu pedido…"                                                                                                                                       |
| Pedido novo                             | Celular da loja (se a loja ligou)             | "Pedido novo no Zupt: [número], [valor]. Abra o painel para aceitar."                                                                                                                                           |
| O cliente escreve                       | Cliente (se a loja ligou o robô)              | A boas-vindas da loja e o menu: 1. Onde está meu pedido? 2. Ver o cardápio ("Ver os produtos" fora da comida) 3. Horário da loja 4. Falar com a loja                                                            |

As etapas do meio (Preparando, Pronto para retirar, Entregador chegou) não mandam WhatsApp: o app já avisa.

## 4. O caminho depois do banco de dados

> **Desde 28/12/2026, o caminho certo está no [`plano-whatsapp.md`](plano-whatsapp.md)** (direto na Meta, etapas W0 a W7). Esta seção fica como o estudo de antes.

1. **Banco de dados** (quando o dono mandar): as escolhas da loja e a autorização do cliente passam a ficar no banco.
2. **O que o dono vai precisar:** um número de celular só para a Zupt (que não esteja em uso no WhatsApp comum), a empresa verificada na Meta (Meta Business) e um cartão para pagar as mensagens.
3. **Ligar o envio:** quando um pedido muda de etapa, o banco avisa o servidor; o servidor usa `messagesFor` (de `src/lib/whatsapp.ts`) e manda as mensagens pela API oficial. A ferramenta (o n8n ou a parte de servidor do próprio app) é escolhida nesse momento; as regras não mudam.
4. **Mandar os modelos para a Meta aprovar** (os textos da seção 3).
5. **O robô:** o WhatsApp avisa o servidor quando o cliente escreve; o servidor acha o pedido mais novo do cliente (pelo celular) e responde com o menu da loja. "Falar com a loja" passa o celular da loja ao cliente. O que o robô não entende, ele passa para a loja.
6. **Ligar `WHATSAPP_ON`**, testar com poucas lojas e só depois abrir para todas.

## 5. Quanto custa (a conferir na hora de contratar)

As fontes não concordam em todos os detalhes, e as regras da Meta mudaram em 2026. Pelo que foi pesquisado em 21/12/2026:

- **Aviso do pedido (modelo "utilidade"):** cerca de **R$ 0,035 por mensagem** no Brasil ([wabaindex](https://wabaindex.com/learn/whatsapp-api-pricing-brazil), [vectalk](https://vectalk.com.br/blog/en/whatsapp-api-pricing-brazil/)). Um site cita um valor um pouco maior a partir de outubro de 2026 ([Woztell](https://woztell.com/whatsapp-business-pricing/)).
- **Mensagem de propaganda (modelo "marketing"):** cerca de 9 vezes mais cara. O Zupt não manda propaganda.
- **Respostas do robô dentro das 24 horas:** as fontes não concordam se são grátis ou cobradas acima de um limite por mês ([botcadence](https://botcadence.com/blogs/whatsapp-business-api-pricing-2026)).
- **Ferramenta de automação:** n8n na nuvem a partir de uns 20 € por mês, ou a parte de servidor do próprio app (seção 7 da [análise geral](analise-geral.md)).

Exemplo: 1.000 pedidos no mês com 3 avisos cada ≈ 3.000 mensagens ≈ R$ 105 (a conferir no site da Meta).

Sobre os robôs com IA: [respond.io](https://respond.io/blog/whatsapp-general-purpose-chatbots-ban) e [Z-API](https://omni.z-api.io/academy/articles/whatsapp-business-ai-policy-general-purpose-chatbots/).

## 6. Para depois (não feito)

- Um número de WhatsApp próprio para cada loja (cada loja com a sua conta na Meta).
- Avisos para o entregador pelo WhatsApp.
- Robô que entende texto livre (com IA), dentro da regra da Meta.
- Pedir pelo WhatsApp (continua fora do escopo, seção 11 da fonte da verdade).
