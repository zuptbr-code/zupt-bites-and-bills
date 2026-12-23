import { Link, createFileRoute } from "@tanstack/react-router";
import { Camera, Check, X } from "lucide-react";
import { useState } from "react";

import { useApp } from "@/components/AppProvider";
import { boxClass } from "@/components/Field";
import { PhotoError } from "@/components/PhotoUpload";
import { BackIcon, ChoiceDot, ScreenHeader, backButtonClass } from "@/components/ScreenHeader";
import { ScreenError, ScreenNotFound } from "@/components/ScreenMessage";
import { useMyOrder } from "@/components/useOrder";
import { pageHead } from "@/lib/head";
import { isActive } from "@/lib/orders";
import { uploadProblemPhoto } from "@/lib/catalog-db";
import { ACCEPTED_PHOTOS, NO_ROOM, PHOTO_NOT_SENT, reducePhoto } from "@/lib/upload";

export const Route = createFileRoute("/pedido/$numero_/problema")({
  loader: ({ params }) => ({ numero: params.numero }),
  head: () => pageHead("Tive um problema | Zupt", "Conte o que aconteceu com o seu pedido.", true),
  component: ProblemPage,
  errorComponent: ScreenError,
});

const reasons = ["Não chegou", "Veio errado", "Veio faltando", "Outro"];

function ProblemPage() {
  const { numero } = Route.useLoaderData();
  const [reason, setReason] = useState<string | null>(null);
  const [text, setText] = useState("");
  const [photo, setPhoto] = useState<string | null>(null);
  // Etapa 55: the photo is closed in the banco; here it shows from the phone itself.
  const [preview, setPreview] = useState<string | null>(null);
  const [photoError, setPhotoError] = useState("");
  const [sent, setSent] = useState(false);
  const { ready, reportProblem } = useApp();
  const order = useMyOrder(numero);
  const inProgress = order ? isActive(order) : false;

  if (!ready) return null;
  if (!order) {
    return (
      <ScreenNotFound title="Pedido não encontrado" text="Não achamos um pedido com esse número." />
    );
  }

  const back = inProgress ? (
    <Link to="/pedido/$numero" params={{ numero }} aria-label="Voltar" className={backButtonClass}>
      <BackIcon />
    </Link>
  ) : (
    <Link
      to="/pedido/$numero/resumo"
      params={{ numero }}
      aria-label="Voltar"
      className={backButtonClass}
    >
      <BackIcon />
    </Link>
  );

  if (sent) {
    return (
      <div className="mx-auto flex min-h-screen w-full max-w-[480px] flex-col bg-card">
        <ScreenHeader title="Tive um problema" subtitle={`Pedido ${numero}`}>
          {back}
        </ScreenHeader>
        <main className="flex flex-1 flex-col items-center justify-center px-8 pb-24 text-center">
          <span className="flex size-20 items-center justify-center rounded-full bg-tint-mint text-brand">
            <Check size={36} strokeWidth={2} />
          </span>
          <div role="status">
            <h2 className="mt-5 text-[22px] font-bold">Recebemos o seu relato</h2>
            <p className="mt-1.5 text-base text-muted-foreground">
              {reason} no pedido {numero}.
            </p>
          </div>
          <Link
            to="/pedidos"
            className="mt-6 flex h-12 items-center rounded-full bg-primary px-6 text-base font-bold text-primary-foreground"
          >
            Voltar para os pedidos
          </Link>
        </main>
      </div>
    );
  }

  return (
    <div className="mx-auto min-h-screen w-full max-w-[480px] bg-card pb-32">
      <ScreenHeader title="Tive um problema" subtitle={`Pedido ${numero}`}>
        {back}
      </ScreenHeader>

      <main className="px-5 pt-2">
        <h2 className="text-base font-bold">O que aconteceu?</h2>
        <div role="radiogroup" aria-label="O que aconteceu?" className="mt-2.5 space-y-2.5">
          {reasons.map((name) => {
            const on = reason === name;
            return (
              <button
                key={name}
                type="button"
                role="radio"
                aria-checked={on}
                onClick={() => setReason(name)}
                className={`flex h-[58px] w-full items-center justify-between rounded-[22px] border-2 px-[18px] text-left text-[17px] font-semibold ${on ? "border-primary" : "border-border"}`}
              >
                {name}
                <ChoiceDot chosen={on} />
              </button>
            );
          })}
        </div>

        <label htmlFor="relato" className="mt-6 block text-base font-bold">
          Conte o que houve
        </label>
        <textarea
          id="relato"
          rows={3}
          maxLength={500}
          placeholder="Ex.: faltou a batata rústica"
          value={text}
          onChange={(event) => setText(event.target.value)}
          className={`mt-2.5 block h-[110px] w-full resize-none px-[18px] py-4 ${boxClass}`}
        />

        <h2 className="mt-6 text-base font-bold">Foto (opcional)</h2>
        {photo ? (
          <div className="relative mt-2.5 w-fit">
            <img
              src={preview ?? ""}
              alt="Foto escolhida para o relato"
              className="size-28 rounded-3xl object-cover"
            />
            <button
              type="button"
              aria-label="Tirar a foto"
              onClick={() => {
                setPhoto(null);
                setPhotoError("");
              }}
              className="absolute -top-2 -right-2 flex size-11 items-center justify-center rounded-full bg-brand text-brand-foreground ring-[3px] ring-card"
            >
              <X className="size-5" strokeWidth={2.5} />
            </button>
          </div>
        ) : (
          <label className="mt-2.5 flex h-14 cursor-pointer items-center justify-center gap-2.5 rounded-full border-2 border-brand text-base font-bold text-brand focus-within:ring-3 focus-within:ring-ring">
            <Camera className="size-5" strokeWidth={2} />
            Adicionar foto
            <input
              type="file"
              accept={ACCEPTED_PHOTOS}
              className="sr-only"
              onChange={async (event) => {
                const input = event.currentTarget;
                const file = input.files?.[0];
                input.value = "";
                if (!file) return;
                // Made smaller before it is kept, like the store photos (seção 8, Fotos).
                const result = await reducePhoto(file, "relato");
                if (!result.ok) return setPhotoError(result.error);
                // Etapa 51: the photo goes to the Supabase, with the order.
                const address = await uploadProblemPhoto(result.url, numero);
                if (!address) return setPhotoError(PHOTO_NOT_SENT);
                setPhotoError("");
                setPhoto(address);
                setPreview(result.url);
              }}
            />
          </label>
        )}
        <PhotoError message={photoError} />
      </main>

      <div className="fixed bottom-0 left-1/2 z-20 w-full max-w-[480px] -translate-x-1/2 border-t border-border bg-card px-5 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
        <button
          type="button"
          disabled={reason === null || (reason === "Outro" && text.trim().length === 0)}
          onClick={() => {
            if (!reason) return;
            if (!reportProblem(numero, { reason, text: text.trim(), photo })) {
              return setPhotoError(NO_ROOM);
            }
            setSent(true);
          }}
          className="h-[58px] w-full rounded-full bg-primary text-[17px] font-bold text-primary-foreground disabled:bg-muted disabled:text-muted-foreground"
        >
          Enviar
        </button>
      </div>
    </div>
  );
}
