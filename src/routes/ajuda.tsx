import { Link, createFileRoute } from "@tanstack/react-router";

import { BackIcon, ScreenHeader, backButtonClass } from "@/components/ScreenHeader";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { pageHead } from "@/lib/head";

export const Route = createFileRoute("/ajuda")({
  head: () =>
    pageHead("Ajuda | Zupt", "Respostas rápidas sobre pedidos, pagamento e entrega no Zupt."),
  component: HelpPage,
});

const questions = [
  {
    question: "Como acompanho o meu pedido?",
    answer: "Abra Pedidos e toque em Acompanhar. O Z mostra cada etapa, da loja até a sua casa.",
  },
  {
    question: "Como eu pago?",
    answer: "Só na entrega: Pix, cartão na maquininha ou dinheiro. Você escolhe na sacola.",
  },
  {
    question: "O que é o código de entrega?",
    answer: "São quatro números que aparecem no pedido. Diga ao entregador só quando ele chegar.",
  },
  {
    question: "Meu pedido veio errado. E agora?",
    answer:
      "Abra o pedido e toque em Tive um problema. Conte o que houve e, se puder, mande uma foto. A Zupt responde pelo sininho.",
  },
  {
    question: "Como funciona a conta rachada?",
    answer:
      "Na sacola, toque em Convidar e adicione os amigos. Diga quem pediu cada item: cada um paga o que pediu e a entrega é dividida por igual. Os amigos pagam a parte deles para você no Pix e você paga o total do pedido na entrega.",
  },
  {
    question: "Para onde vai o meu dinheiro?",
    answer:
      "A loja fica com o valor dos itens, menos a parte do Zupt. A taxa de entrega vai inteira para o entregador.",
  },
];

function HelpPage() {
  return (
    <div className="mx-auto min-h-screen w-full max-w-[480px] bg-background pb-10">
      <ScreenHeader title="Ajuda" subtitle="Perguntas mais comuns">
        <Link to="/perfil" aria-label="Voltar" className={backButtonClass}>
          <BackIcon />
        </Link>
      </ScreenHeader>
      <main className="px-5">
        <Accordion type="single" collapsible className="mt-2">
          {questions.map((item) => (
            <AccordionItem key={item.question} value={item.question} className="border-border">
              <AccordionTrigger className="min-h-[60px] gap-3 py-3 text-[17px] font-bold hover:no-underline [&>svg]:size-5 [&>svg]:text-brand">
                {item.question}
              </AccordionTrigger>
              <AccordionContent className="text-base leading-relaxed text-muted-foreground">
                {item.answer}
              </AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
        <nav aria-label="Termos e privacidade" className="mt-8 flex flex-col gap-1">
          <Link
            to="/termos"
            search={{ de: "ajuda" }}
            className="flex h-11 items-center text-base font-bold text-secondary-foreground"
          >
            Termos de uso
          </Link>
          <Link
            to="/privacidade"
            search={{ de: "ajuda" }}
            className="flex h-11 items-center text-base font-bold text-secondary-foreground"
          >
            Política de privacidade
          </Link>
        </nav>
      </main>
    </div>
  );
}
