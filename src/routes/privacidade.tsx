import { createFileRoute } from "@tanstack/react-router";

import { LegalPage, legalSearch } from "@/components/LegalPage";
import { DATA_CONTACT } from "@/lib/account";
import { pageHead } from "@/lib/head";

export const Route = createFileRoute("/privacidade")({
  validateSearch: legalSearch,
  head: () =>
    pageHead(
      "Política de privacidade | Zupz",
      "Quais dados o Zupz guarda, para que usa e quem vê, em português simples.",
    ),
  component: PrivacyPage,
});

/** Tela 35 — Política de privacidade, with the topics of seção 8. */
const sections = [
  {
    title: "Dados que guardamos",
    text: [
      "Seu nome, celular, e-mail, endereços de entrega, pedidos, mensagens com a loja, avaliações e relatos (com a foto, se você mandar).",
      // Nome no Google (fonte da verdade 7.250): what comes from Google when you enter with it.
      "Se você entrar com o Google, o Google manda ao Zupz o seu nome, o seu e-mail e a foto do seu perfil. O nome e o e-mail viram os da sua conta (a foto não é usada), e a sua senha do Google nunca chega ao Zupz.",
      "Das lojas: nome, endereço, celular, horário, fotos e o nome e o celular dos entregadores.",
      "Das contas de loja: nome, celular e e-mail do lojista.",
      // Etapa 82 (plano do perfil do entregador): a foto, o veículo, a placa e a chave Pix.
      "Dos entregadores: nome, celular, e-mail, a foto, como entrega (moto, bicicleta, carro ou a pé), o modelo e a cor, a placa, a chave Pix, entregas, ganhos, pagamentos, avaliações e se está disponível. A Zupz não guarda documentos.",
      "A data em que você aceitou estes textos e os Termos de uso, e se o seu celular foi confirmado por código.",
    ],
  },
  {
    title: "Para que usamos",
    text: [
      "Para fazer o pedido chegar (a loja vê o seu nome, celular, endereço e o pedido), mostrar os seus pedidos, responder aos problemas e calcular as vendas.",
      // Etapa 95 (plano do aviso do entregador): the same phrase for the customer, the courier
      // and the store. Ajuste dos avisos (fonte da verdade 7.283): the Sair of the three takes
      // it out.
      "Se você ligar o aviso no celular, guardamos o endereço de aviso deste celular só para mandar os avisos do Zupz: as mudanças do seu pedido, o chamado para o entregador e o pedido novo para a loja. Desligando ou tocando em Sair, ele é apagado.",
    ],
  },
  {
    title: "Quem vê",
    text: [
      "A loja do pedido e a equipe da Zupz, para ajudar em problemas. Não vendemos os seus dados.",
      "O entregador vê o seu nome, celular e endereço só depois de pegar o seu pedido e até entregá-lo.",
      "A nota do entregador aparece sem dizer quem avaliou; a avaliação que o entregador dá à loja é vista só pela Zupz.",
      "A foto e o veículo do entregador (com a placa) são vistos pelas lojas onde ele trabalha pelo app e pelas lojas que receberam o pedido dele para entrar. O cliente vê só durante a entrega do seu pedido. A chave Pix, só as lojas onde ele trabalha pelo app.",
      "A avaliação que você dá à loja aparece para todos na página da loja, só com o seu primeiro nome, as estrelas, a data do pedido e o comentário.",
      "O código que confirma o seu celular chega por SMS, mandado pela Comtele (empresa do Brasil), ou pelo WhatsApp (da Meta), mandado pela equipe da Zupz quando o SMS não chega. A Comtele e a equipe da Zupz veem o código e o seu celular só para isso.",
      "Se você ligar Avisos pelo WhatsApp, o seu celular e a mensagem do pedido passam pelo WhatsApp (da Meta) para o aviso chegar. Desligando, os avisos param.",
    ],
  },
  {
    title: "Onde ficam",
    text: [
      "No banco de dados do Zupz (Supabase), em servidores no Brasil (São Paulo). Nesta versão de teste, só com dados de teste.",
    ],
  },
  {
    title: "Seus direitos (LGPD)",
    text: [
      "Você pode ver e corrigir os seus dados em Editar perfil.",
      "E pode excluir a conta em Editar perfil → Excluir minha conta.",
      "Ao excluir, apagamos os seus dados, endereços, favoritas e avisos. Os pedidos que você já fez ficam com as lojas, porque são o registro delas, sem o seu nome, o seu celular e o seu endereço (só o bairro).",
      "O entregador exclui a conta em Conta → Excluir minha conta: a foto, o veículo e a chave Pix são apagados junto.",
    ],
  },
  {
    title: "Contato do responsável pelos dados",
    text: [DATA_CONTACT],
  },
];

function PrivacyPage() {
  const { de } = Route.useSearch();
  return <LegalPage title="Política de privacidade" from={de} sections={sections} />;
}
