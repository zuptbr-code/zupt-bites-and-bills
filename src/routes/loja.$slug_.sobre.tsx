import { clockNow } from "@/lib/clock";
import { createFileRoute } from "@tanstack/react-router";
import { Banknote, Clock, CreditCard, MapPin, QrCode, Star, Wallet } from "lucide-react";
import { useEffect, useState } from "react";
import { z } from "zod";

import { AboutOrderBar } from "@/components/AboutOrderBar";
import { AboutSkeleton } from "@/components/AboutSkeleton";
import { AboutTop } from "@/components/AboutTop";
import { useApp } from "@/components/AppProvider";
import { CallDialog } from "@/components/Chat";
import { MenuPhotos } from "@/components/MenuPhotos";
import { Picture } from "@/components/Picture";
import { OpenMapLink, StoreContactButtons } from "@/components/StoreContact";
import { StoreGallery } from "@/components/StoreGallery";
import { StoreNow } from "@/components/StoreNow";
import { StoreSummary } from "@/components/StoreSummary";
import { NoReviews, ReviewCards, ReviewsSummary, ReviewsWaiting } from "@/components/StoreReviews";
import { ScreenError, ScreenNotFound } from "@/components/ScreenMessage";
import { useFeeDistrict, useStoreCityOpen } from "@/components/useCityStores";
import { useShareStore } from "@/components/useShareStore";
import {
  acceptedMethods,
  cardKindsOf,
  getStore,
  storeAddressLine,
  storeShows,
} from "@/lib/catalog";
import { readLinkOnServer } from "@/lib/link-da-loja";
import { dayIndex, dayNames, dayText } from "@/lib/hours";
import { previewFrom, type PreviewFrom } from "@/lib/preview";
import { aboutBar } from "@/lib/about-bar";
import { menuPhotos } from "@/lib/menu-photos";
import { loadStoreCommentsDb } from "@/lib/ratings-db";
import {
  MIN_RATINGS,
  newStoreText,
  reviewsText,
  storeComments,
  type StoreComment,
} from "@/lib/sales";
import type { Store } from "@/lib/sample-data";
import { imageMeta, linkImage } from "@/lib/head";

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
      return { meta: [{ title: "Sobre a loja | Zupz" }, { name: "robots", content: "noindex" }] };
    return {
      meta: [
        { title: `Sobre a ${store.name} | Zupz` },
        { name: "description", content: `Endereço, horário e avaliações de ${store.name}.` },
        // Etapa 74: the same picture as the link of the store.
        ...imageMeta(linkImage([store.cover, store.photo], store.name)),
      ],
    };
  },
  component: StoreAboutPage,
  errorComponent: ScreenError,
});

function StoreAboutPage() {
  const { slug } = Route.useParams();
  const { previa } = Route.useSearch();
  const from = previewFrom(previa);
  const preview = from !== null;
  const { ready, catalog } = useApp();
  const { store: linkStore } = Route.useLoaderData();
  const store = getStore(slug, catalog);
  // Etapa 112 (D5): the same rule as the store page, with the store's city liberated.
  const cityOpen = useStoreCityOpen(store);
  // The same rule as the store page: customers only see a store with at least one item.
  const hidden = !store || (!preview && !storeShows(store, catalog));
  if (hidden || (!preview && cityOpen !== true)) {
    return ready && (hidden || cityOpen === false) ? (
      <ScreenNotFound title="Loja não encontrada" text="Esta loja não está no Zupz." />
    ) : (
      <AboutSkeleton store={linkStore} preview={preview} />
    );
  }
  return <StoreAbout store={store} from={from} />;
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
  const { orders, ready, catalog, favorites, toggleFavorite, cart, totals } = useApp();
  // Etapa 112: the bairro counts for the fee only in the store's city.
  const district = useFeeDistrict(store);
  const share = useShareStore();
  const [calling, setCalling] = useState(false);
  const address = storeAddressLine(store.address);
  const fromBanco = useStoreComments(store.slug);
  const comments = Array.isArray(fromBanco) ? fromBanco : storeComments(orders, store.slug);
  const waiting = fromBanco === null && comments.length === 0;
  const now = clockNow();
  const today = dayIndex(now);
  // Polimento 16: "Ver sacola" while the bag has items of this store, else "Ver cardápio".
  const bar = aboutBar(store.slug, cart, totals, from !== null);

  return (
    <div
      className={`mx-auto min-h-screen w-full max-w-[480px] bg-card ${bar.kind === "sacola" && bar.missingCents > 0 ? "pb-40" : "pb-28"}`}
    >
      <AboutTop
        store={store}
        from={from}
        favorite={from ? null : favorites.includes(store.slug)}
        onFavorite={() => toggleFavorite(store.slug)}
        onShare={() => void share(store)}
      />

      <main className="relative -mt-5 space-y-6 rounded-t-[28px] bg-card px-5 pt-6">
        <div>
          {/* Polimento 17: the logo waits on a light shape with a shine and comes in smoothly. */}
          <Picture
            src={store.photo}
            alt={`Logo da ${store.name}`}
            width={76}
            height={76}
            frame="relative -mt-16 mb-2 size-[76px] rounded-[22px] ring-4 ring-card"
            className="object-cover"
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
          <StoreNow store={store} now={now} ready={ready} />
        </div>

        <StoreSummary store={store} district={district} />

        {store.about && (
          <section aria-labelledby="sobre">
            <h2 id="sobre" className="text-xl font-bold">
              Sobre
            </h2>
            <p className="mt-2 text-base leading-relaxed whitespace-pre-line">{store.about}</p>
          </section>
        )}

        {/* Polimento 18: the photos the store chose in the Perfil da loja. */}
        <StoreGallery name={store.name} photos={store.gallery ?? []} />

        <MenuPhotos
          items={menuPhotos(store.slug, catalog)}
          preview={from !== null}
          category={store.category}
        />

        {address && (
          <section aria-labelledby="endereco">
            <h2 id="endereco" className="text-xl font-bold">
              Endereço
            </h2>
            <p className="mt-2 flex items-start gap-2 text-base">
              <MapPin className="mt-0.5 size-5 shrink-0 text-brand" strokeWidth={2} />
              <span data-pode-copiar="">{address}</span>
            </p>
            <OpenMapLink address={store.address} />
          </section>
        )}

        <StoreContactButtons store={store} onCall={() => setCalling(true)} />

        <StorePayments store={store} />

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
          <ReviewsSummary store={store} />
          {waiting ? (
            <ReviewsWaiting />
          ) : comments.length > 0 ? (
            <ReviewCards comments={comments} />
          ) : (
            <NoReviews />
          )}
        </section>
      </main>

      {/* Polimento 16: drawn once the saved bag was read, so it does not change under the finger. */}
      {ready && <AboutOrderBar slug={store.slug} from={from} bar={bar} category={store.category} />}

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

const methodNames = {
  pix: { name: "Pix", icon: QrCode },
  dinheiro: { name: "Dinheiro", icon: Banknote },
  // Ideia 6: in place of "Cartão", what the maquininha takes.
  debito: { name: "Débito", icon: CreditCard },
  credito: { name: "Crédito", icon: CreditCard },
  "pix-maquininha": { name: "Pix na maquininha", icon: QrCode },
} as const;

/**
 * Ideia 5 do cardápio (pedido do dono, 28/12/2026): the ways the store takes, before ordering.
 * The payment is made at delivery (or when picking up, in a store that lets pick up).
 */
function StorePayments({ store }: { store: Store }) {
  return (
    <section aria-labelledby="pagamento">
      <h2 id="pagamento" className="flex items-center gap-2 text-xl font-bold">
        <Wallet className="size-5 text-brand" strokeWidth={2} />
        Formas de pagamento
      </h2>
      <p className="mt-1 text-[15px] text-muted-foreground">
        {store.pickup ? "Você paga na entrega ou na retirada." : "Você paga na entrega."}
      </p>
      <ul className="mt-3 flex flex-wrap gap-2">
        {acceptedMethods(store)
          .flatMap((method) => (method === "cartao" ? cardKindsOf(store) : [method]))
          .map((method) => {
            const { name, icon: Icon } = methodNames[method];
            return (
              <li
                key={method}
                className="flex h-11 items-center gap-2 rounded-full bg-tint-mint px-4 text-base font-semibold text-brand"
              >
                <Icon aria-hidden className="size-5" strokeWidth={2} />
                {name}
              </li>
            );
          })}
      </ul>
    </section>
  );
}
