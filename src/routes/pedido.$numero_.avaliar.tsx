import { Link, createFileRoute, notFound } from "@tanstack/react-router";
import { Star } from "lucide-react";
import { useState } from "react";

import { useApp } from "@/components/AppProvider";
import { boxClass } from "@/components/Field";
import { BackIcon, ScreenHeader, backButtonClass } from "@/components/ScreenHeader";
import { ScreenError, ScreenNotFound } from "@/components/ScreenMessage";
import { useOrder } from "@/components/useOrder";
import { pageHead } from "@/lib/head";
import { findOrder, getStore } from "@/lib/sample-data";

export const Route = createFileRoute("/pedido/$numero_/avaliar")({
  loader: ({ params }) => {
    if (!findOrder(params.numero)) throw notFound();
    return { numero: params.numero };
  },
  head: () => pageHead("Avaliar pedido | Zupt", "Dê uma nota de 1 a 5 para o seu pedido.", true),
  component: RateOrderPage,
  notFoundComponent: () => (
    <ScreenNotFound title="Pedido não encontrado" text="Não achamos um pedido com esse número." />
  ),
  errorComponent: ScreenError,
});

const starNames = ["Muito ruim", "Ruim", "Regular", "Bom", "Excelente"];

function RateOrderPage() {
  const { numero } = Route.useLoaderData();
  const { ratings, rate } = useApp();
  const order = useOrder(numero);
  const [stars, setStars] = useState(0);
  const [comment, setComment] = useState("");
  const saved = ratings[numero];
  const store = order ? getStore(order.storeSlug) : undefined;
  const shown = saved?.stars ?? stars;

  return (
    <div className="mx-auto flex min-h-screen w-full max-w-[480px] flex-col bg-card pb-10">
      <ScreenHeader title="Avaliar pedido" subtitle={`Pedido ${numero}, ${store?.name ?? ""}`}>
        <Link
          to="/pedido/$numero/resumo"
          params={{ numero }}
          aria-label="Voltar"
          className={backButtonClass}
        >
          <BackIcon />
        </Link>
      </ScreenHeader>

      <main className="px-5 pt-4">
        <h2 className="text-[22px] font-bold">
          {saved ? "Obrigado pela avaliação" : `Como foi o pedido em ${store?.name ?? "a loja"}?`}
        </h2>
        <p className="mt-1.5 text-base text-muted-foreground">
          {saved ? "A sua nota ajuda a loja a melhorar." : "Toque em uma estrela para dar a nota."}
        </p>

        <div role="radiogroup" aria-label="Nota de 1 a 5" className="mt-5 flex justify-between">
          {[1, 2, 3, 4, 5].map((value) => (
            <button
              key={value}
              type="button"
              role="radio"
              aria-checked={shown === value}
              aria-label={`${value} de 5, ${starNames[value - 1] ?? ""}`}
              disabled={saved !== undefined}
              onClick={() => setStars(value)}
              className="flex size-[58px] items-center justify-center rounded-full"
            >
              <Star
                size={42}
                strokeWidth={1.5}
                className={value <= shown ? "fill-rating text-rating" : "text-muted-foreground/60"}
              />
            </button>
          ))}
        </div>
        <p role="status" className="mt-2 h-6 text-center text-base font-bold">
          {shown > 0 ? starNames[shown - 1] : ""}
        </p>

        {saved ? (
          <>
            {saved.comment && (
              <p className="mt-4 rounded-3xl bg-background p-[18px] text-base break-words">
                {saved.comment}
              </p>
            )}
            <Link
              to="/pedidos"
              className="mt-6 flex h-[58px] w-full items-center justify-center rounded-full bg-primary text-[17px] font-bold text-primary-foreground"
            >
              Voltar para os pedidos
            </Link>
          </>
        ) : (
          <>
            <label htmlFor="comentario" className="mt-5 block text-base font-bold">
              Quer contar mais? (opcional)
            </label>
            <textarea
              id="comentario"
              rows={3}
              maxLength={300}
              placeholder="O que você achou da comida e da entrega"
              value={comment}
              onChange={(event) => setComment(event.target.value)}
              className={`mt-2.5 block h-[110px] w-full resize-none px-[18px] py-4 ${boxClass}`}
            />
            <button
              type="button"
              disabled={stars === 0}
              onClick={() => rate(numero, { stars, comment: comment.trim() })}
              className="mt-6 h-[58px] w-full rounded-full bg-primary text-[17px] font-bold text-primary-foreground disabled:bg-muted disabled:text-muted-foreground"
            >
              Enviar avaliação
            </button>
          </>
        )}
      </main>
    </div>
  );
}
