import { clockNow } from "@/lib/clock";
import { Link, createFileRoute } from "@tanstack/react-router";
import { ArrowLeft, Clock, MapPin, Phone, Share2, Star } from "lucide-react";
import { useEffect, useState } from "react";
import { z } from "zod";

import { useApp } from "@/components/AppProvider";
import { CallDialog } from "@/components/Chat";
import { Picture } from "@/components/Picture";
import { ScreenError, ScreenNotFound } from "@/components/ScreenMessage";
import { useShareStore } from "@/components/useShareStore";
import { getStore, storeAddressLine, storeShows } from "@/lib/catalog";
import { readLinkOnServer } from "@/lib/link-da-loja";
import { dayIndex, dayNames, dayText } from "@/lib/hours";
import { previewFrom, type PreviewFrom } from "@/lib/preview";
import { loadStoreCommentsDb } from "@/lib/ratings-db";
import {
  MIN_RATINGS,
  newStoreText,
  reviewsText,
  storeComments,
  type StoreComment,
} from "@/lib/sales";
import type { Store } from "@/lib/sample-data";

export const Route = createFileRoute("/loja/$slug_/sobre")({
  validateSearch: z.object({ previa: z.string().optional().catch(undefined) }),
  // The page made on the server reads the name in the banco of the address (fechamento, Etapa 3).
  loader: async ({ params }) => {
    const read = await readLinkOnServer(params.slug);
    return { store: read.done ? (read.store ?? undefined) : getStore(params.slug) };
  },
  head: ({ loaderData }) => {
    const store = loaderData?.store;
    if (!store)
      return { meta: [{ title: "Sobre a loja | Zupt" }, { name: "robots", content: "noindex" }] };
    return {
      meta: [
        { title: `Sobre a ${store.name} | Zupt` },
        { name: "description", content: `Endereço, horário e avaliações de ${store.name}.` },
      ],
    };
  },
  component: StoreAboutPage,
  errorComponent: ScreenError,
});

// Of glass, like the store page (Polimento 2): the cover shows through them.
const roundButton =
  "flex size-11 items-center justify-center rounded-full bg-card/75 text-brand shadow-sm backdrop-blur-md";

function StoreAboutPage() {
  const { slug } = Route.useParams();
  const { previa } = Route.useSearch();
  const from = previewFrom(previa);
  const preview = from !== null;
  const { ready, catalog } = useApp();
  const store = getStore(slug, catalog);
  // The same rule as the store page: customers only see a store with at least one item.
  if (!store || (!preview && !storeShows(store, catalog))) {
    return ready ? (
      <ScreenNotFound title="Loja não encontrada" text="Esta loja não está no Zupt." />
    ) : (
      <div className="mx-auto min-h-screen w-full max-w-[480px] bg-card" />
    );
  }
  return <StoreAbout store={store} from={from} />;
}

function Stars({ count }: { count: number }) {
  return (
    <span className="flex items-center gap-0.5" aria-label={`${count} de 5 estrelas`}>
      {[1, 2, 3, 4, 5].map((n) => (
        <Star
          key={n}
          aria-hidden
          className={`size-4 ${n <= count ? "fill-rating text-rating" : "text-muted-foreground/40"}`}
        />
      ))}
    </span>
  );
}

// Polimento 9: the comments read in the banco stay while the app is open, so coming back to the
// page shows them at once (and they are read again).
const readComments = new Map<string, StoreComment[]>();

/**
 * Polimento 9 (pedido do dono, 23/12/2026): the avaliações with a comment come from the banco,
 * for anyone, not only from the orders of this device. Null while the banco has not answered;
 * "falhou" when it does not answer (then the ones of this device show, as before).
 */
function useStoreComments(slug: string) {
  const [comments, setComments] = useState<StoreComment[] | null | "falhou">(
    () => readComments.get(slug) ?? null,
  );
  useEffect(() => {
    let alive = true;
    void loadStoreCommentsDb(slug)
      .catch(() => null)
      .then((found) => {
        if (!alive) return;
        if (found) {
          readComments.set(slug, found);
          setComments(found);
        } else {
          setComments((now) => (Array.isArray(now) ? now : "falhou"));
        }
      });
    return () => {
      alive = false;
    };
  }, [slug]);
  return comments;
}

function StoreAbout({ store, from }: { store: Store; from: PreviewFrom | null }) {
  const { orders } = useApp();
  const share = useShareStore();
  const [calling, setCalling] = useState(false);
  const address = storeAddressLine(store.address);
  const fromBanco = useStoreComments(store.slug);
  const comments = Array.isArray(fromBanco) ? fromBanco : storeComments(orders, store.slug);
  const waiting = fromBanco === null && comments.length === 0;
  const today = dayIndex(clockNow());

  return (
    <div className="mx-auto min-h-screen w-full max-w-[480px] bg-card pb-10">
      <div className="relative">
        <Picture
          src={store.cover}
          alt={store.alt}
          fetchPriority="high"
          className="aspect-video w-full object-cover"
        />
        <div className="absolute inset-x-5 top-5 flex justify-between">
          <Link
            to="/loja/$slug"
            params={{ slug: store.slug }}
            search={from ? { previa: from } : {}}
            aria-label="Voltar"
            className={roundButton}
          >
            <ArrowLeft className="size-5" strokeWidth={2.25} />
          </Link>
          <button
            type="button"
            aria-label="Compartilhar a loja"
            onClick={() => void share(store)}
            className={roundButton}
          >
            <Share2 className="size-5" strokeWidth={2.25} />
          </button>
        </div>
      </div>

      <main className="relative -mt-5 space-y-6 rounded-t-[28px] bg-card px-5 pt-6">
        <div>
          <Picture
            src={store.photo}
            alt={`Logo da ${store.name}`}
            width={76}
            height={76}
            className="relative -mt-16 mb-2 size-[76px] rounded-[22px] object-cover ring-4 ring-card"
          />
          <h1 className="text-[28px] leading-tight font-bold">{store.name}</h1>
          <p className="mt-1 text-[15px] text-muted-foreground">{store.kind}</p>
          <p className="mt-1 flex items-center gap-1.5 text-[15px] text-muted-foreground">
            {store.reviews >= MIN_RATINGS ? (
              <>
                <Star className="size-4 fill-rating text-rating" />
                <span className="font-bold text-foreground">{store.rating}</span>
                {reviewsText(store.reviews)}
              </>
            ) : (
              newStoreText(store.reviews)
            )}
          </p>
        </div>

        {store.about && (
          <section aria-labelledby="sobre">
            <h2 id="sobre" className="text-xl font-bold">
              Sobre
            </h2>
            <p className="mt-2 text-base leading-relaxed whitespace-pre-line">{store.about}</p>
          </section>
        )}

        {address && (
          <section aria-labelledby="endereco">
            <h2 id="endereco" className="text-xl font-bold">
              Endereço
            </h2>
            <p className="mt-2 flex items-start gap-2 text-base">
              <MapPin className="mt-0.5 size-5 shrink-0 text-brand" strokeWidth={2} />
              {address}
            </p>
          </section>
        )}

        {store.phone && (
          <button
            type="button"
            onClick={() => setCalling(true)}
            className="flex h-12 w-full items-center justify-center gap-2 rounded-full bg-secondary text-base font-bold text-secondary-foreground"
          >
            <Phone className="size-5" strokeWidth={2.25} />
            Ligar para a loja
          </button>
        )}

        <section aria-labelledby="horario">
          <h2 id="horario" className="flex items-center gap-2 text-xl font-bold">
            <Clock className="size-5 text-brand" strokeWidth={2} />
            Horário
          </h2>
          {store.hours ? (
            <ul className="mt-2">
              {store.hours.map((day, index) => {
                const isToday = index === today;
                return (
                  <li
                    key={dayNames[index]}
                    aria-current={isToday ? "date" : undefined}
                    className={`flex justify-between gap-3 rounded-2xl px-3 py-2 text-base ${isToday ? "bg-tint-mint font-bold text-brand" : ""}`}
                  >
                    <span>
                      {dayNames[index]}
                      {isToday && " (hoje)"}
                    </span>
                    <span>{day.open ? dayText(day) : "Fechado"}</span>
                  </li>
                );
              })}
            </ul>
          ) : (
            <p className="mt-2 text-base text-muted-foreground">Horário não informado.</p>
          )}
        </section>

        <section aria-labelledby="avaliacoes">
          <h2 id="avaliacoes" className="text-xl font-bold">
            Avaliações
          </h2>
          <p className="mt-1 text-[15px] text-muted-foreground">
            {store.reviews >= MIN_RATINGS
              ? `Nota ${store.rating} · ${reviewsText(store.reviews)}`
              : newStoreText(store.reviews)}
          </p>
          {waiting ? (
            <div role="status" aria-busy="true" className="mt-2 space-y-2 py-3">
              <span className="sr-only">Carregando os comentários…</span>
              <span aria-hidden className="brilho block h-4 w-24 rounded-full" />
              <span aria-hidden className="brilho block h-4 w-3/4 rounded-full" />
            </div>
          ) : comments.length > 0 ? (
            <ul className="mt-2 divide-y divide-border">
              {comments.map((one, index) => (
                <li key={one.number ?? index} className="py-3">
                  <div className="flex items-center justify-between gap-3">
                    <Stars count={one.stars} />
                    <span className="text-sm text-muted-foreground">{one.date}</span>
                  </div>
                  <p className="mt-1 text-[15px] font-bold">{one.name}</p>
                  <p className="text-base">{one.comment}</p>
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-2 text-base text-muted-foreground">Ainda sem comentários no app.</p>
          )}
        </section>
      </main>

      {store.phone && (
        <CallDialog
          open={calling}
          onOpenChange={setCalling}
          title="Ligar para a loja"
          name={store.name}
          phone={store.phone}
        />
      )}
    </div>
  );
}
