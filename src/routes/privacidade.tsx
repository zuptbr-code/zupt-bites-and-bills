import { createFileRoute } from "@tanstack/react-router";

import { LegalPage, legalSearch } from "@/components/LegalPage";
import { pageHead } from "@/lib/head";

export const Route = createFileRoute("/privacidade")({
  validateSearch: legalSearch,
  head: () =>
    pageHead(
      "Política de privacidade | Zupt",
      "Quais dados o Zupt guarda, para que usa e quem vê, em português simples.",
    ),
  component: PrivacyPage,
});

/** Tela 35 — Política de privacidade, with the topics of seção 8. */
const sections = [
  {
    title: "Dados que guardamos",
    text: [
      "Seu nome, celular, e-mail, endereços de entrega, pedidos, mensagens com a loja, avaliações e relatos (com a foto, se você mandar).",
      "Das lojas: nome, endereço, celular, horário, fotos e o nome e o celular dos entregadores.",
      "Das contas de loja: nome, celular e e-mail do lojista.",
      "Dos entregadores: nome, celular, e-mail, entregas, ganhos, pagamentos, avaliações e se está disponível.",
    ],
  },
  {
    title: "Para que usamos",
    text: [
      "Para fazer o pedido chegar (a loja vê o seu nome, celular, endereço e o pedido), mostrar os seus pedidos, responder aos problemas e calcular as vendas.",
    ],
  },
  {
    title: "Quem vê",
    text: [
      "A loja do pedido e a equipe da Zupt, para ajudar em problemas. Não vendemos os seus dados.",
      "O entregador vê o seu nome, celular e endereço só depois de pegar o seu pedido e até entregá-lo.",
      "A nota do entregador aparece sem dizer quem avaliou; a avaliação que o entregador dá à loja é vista só pela Zupt.",
      "Se você ligar Avisos pelo WhatsApp, o seu celular e a mensagem do pedido passam pelo WhatsApp (da Meta) para o aviso chegar. Desligando, os avisos param.",
    ],
  },
  {
    title: "Onde ficam",
    text: ["Nesta versão de teste, só neste aparelho."],
  },
  {
    title: "Seus direitos (LGPD)",
    text: [
      "Você pode ver e corrigir os seus dados em Editar perfil.",
      "E pode excluir a conta em Editar perfil → Excluir minha conta.",
    ],
  },
  {
    title: "Contato do responsável pelos dados",
    text: ["(a definir)"],
  },
];

function PrivacyPage() {
  const { de } = Route.useSearch();
  return <LegalPage title="Política de privacidade" from={de} sections={sections} />;
}
