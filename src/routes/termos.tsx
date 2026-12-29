import { createFileRoute } from "@tanstack/react-router";

import { LegalPage, legalSearch } from "@/components/LegalPage";
import { DATA_CONTACT } from "@/lib/account";
import { pageHead } from "@/lib/head";

export const Route = createFileRoute("/termos")({
  validateSearch: legalSearch,
  head: () => pageHead("Termos de uso | Zupz", "As regras de uso do Zupz, em português simples."),
  component: TermsPage,
});

/** Tela 34 — Termos de uso, with the topics of seção 8. */
const sections = [
  {
    title: "O que é o Zupz",
    text: [
      "O Zupz liga clientes a lojas de comida, mercado, farmácia e pet.",
      "A Zupz não prepara nem entrega os pedidos: cada loja cuida do seu pedido e do seu entregador.",
    ],
  },
  {
    title: "Sua conta",
    text: [
      "Use dados verdadeiros. A senha é sua: não passe para ninguém.",
      "Você pode excluir a sua conta quando quiser, em Editar perfil.",
      "A conta de entregador também pode ser excluída quando você quiser, em Conta, com a foto, o veículo e a chave Pix.",
    ],
  },
  {
    title: "Pedidos e pagamento",
    text: [
      "O pagamento é feito na entrega (Pix, cartão ou dinheiro), direto para a loja.",
      "Dá para cancelar o pedido enquanto a loja não aceitou. A loja pode recusar um pedido, sempre com motivo.",
    ],
  },
  {
    title: "Conta rachada",
    text: [
      "Cada amigo paga a parte dele no Pix para quem fez o pedido, e quem fez o pedido paga o total na entrega.",
    ],
  },
  {
    title: "Lojas",
    text: [
      "Cada loja responde pelos itens, preços, preparo, entrega e pelas informações da sua página.",
      "A loja paga à Zupz uma porcentagem do valor dos itens de cada pedido entregue, uma mensalidade, ou as duas, como combinado com a Zupz. A taxa de entrega é do entregador.",
      "A loja nova pode ter um teste grátis de até 3 meses, contado da aprovação. No teste, ela não paga nada.",
      "A comissão e a mensalidade são somadas por mês e pagas pela loja à Zupz até o vencimento. A mensalidade é cobrada mesmo no mês sem vendas, menos no mês em que a loja ficou suspensa o mês inteiro.",
      "A Zupz aprova, não aprova ou suspende lojas, sempre com motivo.",
    ],
  },
  {
    title: "Entregadores",
    text: [
      "O entregador combina o trabalho e o pagamento direto com cada loja. A Zupz não contrata nem paga o entregador e não fica com parte da taxa de entrega: o app só organiza os chamados, as entregas e os valores.",
      // Polimento 60: who answers for the courier, with all the letters (seção 12, item 60).
      "A loja escolhe e convida os seus entregadores e é a única responsável por conhecê-los e conferir quem são. A Zupz não confere documentos nem responde pelos entregadores.",
      // Etapa 82 (plano do perfil do entregador).
      "A foto, o veículo e a chave Pix que o entregador põe no app aparecem para as lojas onde ele trabalha; a foto e o veículo, também para o cliente, só durante a entrega. A Zupz não guarda documentos do entregador.",
    ],
  },
  {
    title: "Avisos pelo WhatsApp",
    text: [
      "A Zupz pode mandar avisos do pedido pelo WhatsApp oficial, com o nome da loja, só para quem ligou Avisos pelo WhatsApp no Perfil. Dá para desligar quando quiser.",
      "A loja escolhe quais avisos manda e se usa o atendimento automático; o que o robô não souber, ele passa para a loja.",
    ],
  },
  {
    title: "Problemas",
    text: [
      "Relate pelo pedido, em Tive um problema. A Zupz responde pelo app.",
      "As avaliações ficam no app; a Zupz pode tirar uma avaliação ofensiva ou que não tem a ver com o pedido.",
    ],
  },
  {
    title: "Mudanças nestes termos",
    text: ["Quando estes termos mudarem, avisamos no app."],
  },
  {
    title: "Contato",
    text: [DATA_CONTACT],
  },
];

function TermsPage() {
  const { de } = Route.useSearch();
  return <LegalPage title="Termos de uso" from={de} sections={sections} />;
}
