import { createFileRoute } from "@tanstack/react-router";

import { LegalPage, legalSearch } from "@/components/LegalPage";
import { pageHead } from "@/lib/head";

export const Route = createFileRoute("/termos")({
  validateSearch: legalSearch,
  head: () => pageHead("Termos de uso | Zupt", "As regras de uso do Zupt, em português simples."),
  component: TermsPage,
});

/** Tela 34 — Termos de uso, with the topics of seção 8. */
const sections = [
  {
    title: "O que é o Zupt",
    text: [
      "O Zupt liga clientes a lojas de comida, mercado, farmácia e pet.",
      "A Zupt não prepara nem entrega os pedidos: cada loja cuida do seu pedido e do seu entregador.",
    ],
  },
  {
    title: "Sua conta",
    text: [
      "Use dados verdadeiros. A senha é sua: não passe para ninguém.",
      "Você pode excluir a sua conta quando quiser, em Editar perfil.",
      "A conta de entregador também pode ser excluída quando você quiser, em Conta.",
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
      "A Zupt fica com 8% do valor dos itens de cada pedido entregue. A taxa de entrega é do entregador.",
      "A comissão é somada por mês e paga pela loja à Zupt até o vencimento.",
      "A Zupt aprova, não aprova ou suspende lojas, sempre com motivo.",
    ],
  },
  {
    title: "Entregadores",
    text: [
      "O entregador combina o trabalho e o pagamento direto com cada loja. A Zupt não contrata nem paga o entregador e não fica com parte da taxa de entrega: o app só organiza os chamados, as entregas e os valores.",
    ],
  },
  {
    title: "Problemas",
    text: [
      "Relate pelo pedido, em Tive um problema. A Zupt responde pelo app.",
      "As avaliações ficam no app; a Zupt pode tirar uma avaliação ofensiva ou que não tem a ver com o pedido.",
    ],
  },
  {
    title: "Mudanças nestes termos",
    text: ["Quando estes termos mudarem, avisamos no app."],
  },
  {
    title: "Contato",
    text: ["(a definir)"],
  },
];

function TermsPage() {
  const { de } = Route.useSearch();
  return <LegalPage title="Termos de uso" from={de} sections={sections} />;
}
