import { clockNow } from "@/lib/clock";
import { Link, Navigate, createFileRoute } from "@tanstack/react-router";
import { useState } from "react";

import { useApp } from "@/components/AppProvider";
import { boxClass } from "@/components/Field";
import { RatingPicker, StarsShown, TagList, type Draft } from "@/components/Rating";
import { BackIcon, ScreenHeader, backButtonClass } from "@/components/ScreenHeader";
import { ScreenError, ScreenNotFound } from "@/components/ScreenMessage";
import { useMyOrder } from "@/components/useOrder";
import { rateSearch } from "@/lib/avaliar-com-um-toque";
import { pageHead } from "@/lib/head";
import { getStore } from "@/lib/catalog";
import { wordsOf } from "@/lib/palavras";
import {
  RATE_TIME_OVER,
  buttonsFor,
  ratingError,
  ratingOf,
  rateTimeOver,
  type RatingDraft,
  type RatingKind,
} from "@/lib/ratings";

export const Route = createFileRoute("/pedido/$numero_/avaliar")({
  // Polimento 44: ?nota=1 to 5 comes from the stars of the order page.
  validateSearch: rateSearch,
  loader: ({ params }) => ({ numero: params.numero }),
  head: () => pageHead("Avaliar pedido | Zupt", "Dê uma nota de 1 a 5 para o seu pedido.", true),
  component: RateOrderPage,
  errorComponent: ScreenError,
});

const emptyDraft: Draft = { stars: 0, tags: [] };

const backToOrders =
  "mt-6 flex h-[58px] w-full items-center justify-center rounded-full bg-primary text-[17px] font-bold text-primary-foreground";

function RateOrderPage() {
  const { numero } = Route.useLoaderData();
  const { ready, rate } = useApp();
  const order = useMyOrder(numero);
  const { nota } = Route.useSearch();
  // Polimento 44: the star tapped on the order page comes already marked.
  const [storeDraft, setStoreDraft] = useState<Draft>(() =>
    nota ? { stars: nota, tags: [] } : emptyDraft,
  );
  const [courierDraft, setCourierDraft] = useState<Draft>(emptyDraft);
  const [comment, setComment] = useState("");
  const [errors, setErrors] = useState<{ store?: string | null; courier?: string | null }>({});

  if (!ready) return null;
  if (!order) {
    return (
      <ScreenNotFound title="Pedido não encontrado" text="Não achamos um pedido com esse número." />
    );
  }

  const store = getStore(order.storeSlug);
  const storeName = store?.name ?? "loja";
  const saved = order.rating;
  const savedCourier = ratingOf(order, "cliente-entregador");
  const storeButtons = buttonsFor("cliente-loja", store);
  const courierButtons = buttonsFor("cliente-entregador");
  // Only a delivered order is rated (tela 9 opens this screen).
  if (!saved && order.status !== "entregue") {
    return <Navigate to="/pedido/$numero" params={{ numero }} replace />;
  }

  const send = () => {
    const storeError = ratingError(storeDraft, storeButtons);
    const courierError =
      order.courier && courierDraft.stars > 0 ? ratingError(courierDraft, courierButtons) : null;
    setErrors({ store: storeError, courier: courierError });
    if (storeError || courierError) return;
    const given: Partial<Record<RatingKind, RatingDraft>> = {
      "cliente-loja": { ...storeDraft, comment },
    };
    if (order.courier && courierDraft.stars > 0) given["cliente-entregador"] = courierDraft;
    rate(numero, given);
  };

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
        {saved ? (
          <>
            <h2 className="text-[22px] font-bold">Obrigado pela avaliação</h2>
            <p className="mt-1.5 text-base text-muted-foreground">
              A sua nota ajuda a loja a melhorar.
            </p>
            <section className="mt-5 rounded-3xl bg-background p-[18px]">
              <h3 className="text-[17px] font-bold">{storeName}</h3>
              <div className="mt-1.5">
                <StarsShown stars={saved.stars} size="size-6" />
              </div>
              <TagList tags={saved.tags ?? []} />
              {saved.comment && <p className="mt-2 text-base break-words">{saved.comment}</p>}
            </section>
            {savedCourier && order.courier && (
              <section className="mt-3 rounded-3xl bg-background p-[18px]">
                <h3 className="text-[17px] font-bold">{order.courier.name}</h3>
                <div className="mt-1.5">
                  <StarsShown stars={savedCourier.stars} size="size-6" />
                </div>
                <TagList tags={savedCourier.tags ?? []} />
              </section>
            )}
            <Link to="/pedidos" className={backToOrders}>
              Voltar para os pedidos
            </Link>
          </>
        ) : rateTimeOver(order, clockNow()) ? (
          <>
            <h2 className="text-[22px] font-bold">{RATE_TIME_OVER}</h2>
            <Link to="/pedidos" className={backToOrders}>
              Voltar para os pedidos
            </Link>
          </>
        ) : (
          <>
            <section aria-labelledby="avaliar-loja">
              <h2 id="avaliar-loja" className="text-[22px] font-bold">
                Como foi a {storeName}?
              </h2>
              <p className="mt-1.5 mb-4 text-base text-muted-foreground">
                Toque em uma estrela para dar a nota.
              </p>
              <RatingPicker
                big
                name={storeName}
                buttons={storeButtons}
                value={storeDraft}
                onChange={(draft) => {
                  setStoreDraft(draft);
                  setErrors((current) => ({ ...current, store: null }));
                }}
                error={errors.store}
              />
              <label htmlFor="comentario" className="mt-5 block text-base font-bold">
                Quer contar mais? (opcional)
              </label>
              <textarea
                id="comentario"
                rows={3}
                maxLength={300}
                placeholder={wordsOf(store?.category).ratingHint}
                value={comment}
                onChange={(event) => setComment(event.target.value)}
                className={`mt-2.5 block h-[110px] w-full resize-none px-[18px] py-4 ${boxClass}`}
              />
            </section>

            {order.courier && (
              <section aria-labelledby="avaliar-entregador" className="mt-7">
                <h2 id="avaliar-entregador" className="text-[22px] font-bold">
                  Como foi o {order.courier.name}?
                </h2>
                <p className="mt-1.5 mb-3 text-base text-muted-foreground">(opcional)</p>
                <RatingPicker
                  name={order.courier.name}
                  buttons={courierButtons}
                  value={courierDraft}
                  onChange={(draft) => {
                    setCourierDraft(draft);
                    setErrors((current) => ({ ...current, courier: null }));
                  }}
                  error={errors.courier}
                />
              </section>
            )}

            <button
              type="button"
              disabled={storeDraft.stars === 0}
              onClick={send}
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
