import { Link, createFileRoute, useNavigate } from "@tanstack/react-router";
import { ChevronRight, Phone, Plus, Trash2, User, Wallet, X } from "lucide-react";
import { useState } from "react";

import {
  appDialogClass,
  appMainButtonClass,
  appQuietButtonClass,
  useApp,
} from "@/components/AppProvider";
import { CourierAvatar } from "@/components/CourierAvatar";
import { MoneyField, TextField } from "@/components/Field";
import { panelBarClass, StoreFrame, StoreNotFound } from "@/components/Panel";
import { CourierScore } from "@/components/Rating";
import { BackIcon, ScreenHeader, backButtonClass } from "@/components/ScreenHeader";
import { PanelSignIn } from "@/components/SignInPrompt";
import { useSeenCouriers } from "@/components/useSeenCouriers";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import {
  DISTRICT_LENGTH,
  MAX_DISTRICT_FEES,
  MAX_MINUTES,
  MIN_MINUTES,
  KNOWS_COURIER_ERROR,
  KNOWS_COURIER_LABEL,
  checkCourierInvite,
  checkCourierPay,
  checkStoreDelivery,
  couriersOf,
  getStore,
  storeFormOf,
  type StoreForm,
} from "@/lib/catalog";
import {
  courierStatus,
  isAvailableNow,
  samePhone,
  storeRequestsOf,
  unpaidCents,
  type CourierStatus,
} from "@/lib/courier";
import { vehicleText } from "@/lib/courier-profile";
import { pageHead } from "@/lib/head";
import { centsFromDigits, formatBRL } from "@/lib/cart";
import { formatPhone } from "@/lib/validation";
import type { Courier } from "@/lib/orders";
import type { Store } from "@/lib/sample-data";

export const Route = createFileRoute("/painel/$slug_/entrega")({
  head: () =>
    pageHead(
      "Entrega e entregadores | Zupz",
      "Tempo médio, taxa de entrega, pedido mínimo e entregadores da loja.",
      true,
    ),
  component: StoreDeliveryPage,
});

function StoreDeliveryPage() {
  const { slug } = Route.useParams();
  const { ready, storeSignedIn, catalog, panelStore } = useApp();
  const store = panelStore(slug);

  if (!ready) return <div className="mx-auto min-h-screen w-full max-w-[480px] bg-card" />;
  if (!storeSignedIn) return <PanelSignIn back={`/painel/${slug}/entrega`} />;
  if (!store) return <StoreNotFound />;

  return <DeliveryForm key={slug} store={store} couriers={couriersOf(slug, catalog)} />;
}

/** How each courier of the list shows (tela 39, seção 15.7). */
const statusClass: Record<CourierStatus, string> = {
  "No app": "bg-tint-mint text-brand",
  "Convite enviado": "bg-tint-cream text-foreground",
  "Sem app": "bg-muted text-muted-foreground",
};

function DeliveryForm({ store, couriers: startCouriers }: { store: Store; couriers: Courier[] }) {
  const {
    saveStore,
    notify,
    courierApp,
    catalog,
    orders,
    approveCourierRequest,
    refuseCourierRequest,
  } = useApp();
  const [removing, setRemoving] = useState<number | null>(null);
  const requests = storeRequestsOf(courierApp, store.slug);
  // Etapa 81 (plano do perfil do entregador): the photo and the vehicle of who works with the
  // store by the app and of who asked to deliver. Read again when the list or a request changes.
  const navigate = useNavigate();
  const [form, setForm] = useState<StoreForm>(storeFormOf(store));
  const [couriers, setCouriers] = useState<Courier[]>(startCouriers);
  const { of: seenOf } = useSeenCouriers(
    "loja",
    [
      ...requests.map((one) => one.phone),
      ...couriers.map((one) => `${one.phone}:${courierStatus(courierApp, store.slug, one.phone)}`),
    ].join(","),
  );
  const [tried, setTried] = useState(false);
  const [adding, setAdding] = useState(false);
  const [courier, setCourier] = useState<Courier>({ name: "", phone: "" });
  const [courierTried, setCourierTried] = useState(false);
  // Polimento 61: "Conheço este entregador e me responsabilizo por ele.", marked for each invite.
  const [knowsCourier, setKnowsCourier] = useState(false);
  // Polimento 69: the same box to approve a courier who asked to deliver for the store.
  const [knowsAsking, setKnowsAsking] = useState<Record<string, boolean>>({});
  const [approveTried, setApproveTried] = useState<string | null>(null);
  const errors = tried ? { ...checkStoreDelivery(form), ...checkCourierPay(form) } : {};
  // Valor por entrega (Etapa 29): only asked with free delivery.
  const freeDelivery = centsFromDigits(form.delivery) === 0;
  // Remover (Etapa 26/29): what the store still has to pay the courier stays in Pagar entregadores.
  const removingCourier = removing !== null ? couriers[removing] : undefined;
  const owed = removingCourier
    ? unpaidCents(orders, courierApp.payments, catalog, store.slug, removingCourier.phone)
    : 0;
  const courierErrors = courierTried ? checkCourierInvite(courier, knowsCourier) : {};
  const set = <K extends keyof StoreForm>(field: K, value: StoreForm[K]) =>
    setForm((current) => ({ ...current, [field]: value }));

  const addCourier = () => {
    setCourierTried(true);
    if (Object.keys(checkCourierInvite(courier, knowsCourier)).length > 0) return;
    setCouriers((current) => [
      ...current,
      { name: courier.name.trim(), phone: formatPhone(courier.phone) },
    ]);
    setCourier({ name: "", phone: "" });
    setKnowsCourier(false);
    setCourierTried(false);
    setAdding(false);
  };

  return (
    <StoreFrame store={store} className="pb-32">
      <ScreenHeader title="Entrega e entregadores" subtitle={store.name}>
        <Link
          to="/painel/$slug/dados"
          params={{ slug: store.slug }}
          aria-label="Voltar"
          className={backButtonClass}
        >
          <BackIcon />
        </Link>
      </ScreenHeader>
      <form
        id="entrega-da-loja"
        noValidate
        onSubmit={(event) => {
          event.preventDefault();
          setTried(true);
          // The name, type and specialty stay as they are: they live in Perfil da loja.
          const changed = {
            ...storeFormOf(store),
            minutes: form.minutes,
            delivery: form.delivery,
            minimum: form.minimum,
            courier: form.courier ?? "",
            districtFees: form.districtFees ?? [],
          };
          if (saveStore(store.slug, changed, couriers)) {
            notify("Dados salvos", "O app do cliente já mostra o que mudou.");
            void navigate({ to: "/painel/$slug/dados", params: { slug: store.slug } });
          }
        }}
        className="space-y-5 px-5 pt-2"
      >
        <TextField
          label="Tempo médio de entrega (min)"
          type="text"
          inputMode="numeric"
          autoComplete="off"
          placeholder={`De ${MIN_MINUTES} a ${MAX_MINUTES}`}
          value={form.minutes}
          onChange={(event) => set("minutes", event.target.value.replace(/\D/g, "").slice(0, 3))}
          error={errors.minutes}
        />
        <MoneyField
          label="Taxa de entrega"
          digits={form.delivery}
          onDigits={(digits) => set("delivery", digits)}
          hint="Deixe em branco para entrega grátis."
        />
        {freeDelivery && (
          <MoneyField
            label="Quanto o entregador ganha por entrega"
            digits={form.courier ?? ""}
            onDigits={(digits) => set("courier", digits)}
            error={errors.courier}
          />
        )}
        <section aria-label="Taxa por bairro">
          <p className="text-[15px] font-bold">Taxa por bairro</p>
          <p className="mt-0.5 text-sm text-muted-foreground">
            Para bairros mais longe. Os outros bairros pagam a taxa de entrega acima.
          </p>
          {(form.districtFees ?? []).length > 0 && (
            <ul className="mt-3 space-y-3">
              {(form.districtFees ?? []).map((row, index) => (
                <li key={index} className="space-y-2 rounded-2xl bg-background p-3">
                  <TextField
                    label={`Bairro ${index + 1}`}
                    type="text"
                    autoComplete="off"
                    maxLength={DISTRICT_LENGTH}
                    placeholder="Ex.: São Geraldo"
                    value={row.district}
                    onChange={(event) =>
                      set(
                        "districtFees",
                        (form.districtFees ?? []).map((one, at) =>
                          at === index ? { ...one, district: event.target.value } : one,
                        ),
                      )
                    }
                  />
                  <MoneyField
                    label={`Taxa do bairro ${index + 1}`}
                    digits={row.fee}
                    onDigits={(digits) =>
                      set(
                        "districtFees",
                        (form.districtFees ?? []).map((one, at) =>
                          at === index ? { ...one, fee: digits } : one,
                        ),
                      )
                    }
                  />
                  <button
                    type="button"
                    aria-label={`Tirar o bairro ${index + 1}`}
                    onClick={() =>
                      set(
                        "districtFees",
                        (form.districtFees ?? []).filter((_, at) => at !== index),
                      )
                    }
                    className="flex h-11 items-center gap-2 rounded-full border-2 border-border bg-card px-4 text-base font-semibold text-destructive"
                  >
                    <Trash2 className="size-5" strokeWidth={2} />
                    Tirar
                  </button>
                </li>
              ))}
            </ul>
          )}
          {errors.districtFees && (
            <p role="alert" className="mt-2 text-sm font-semibold text-secondary-foreground">
              {errors.districtFees}
            </p>
          )}
          {(form.districtFees ?? []).length < MAX_DISTRICT_FEES && (
            <button
              type="button"
              onClick={() =>
                set("districtFees", [...(form.districtFees ?? []), { district: "", fee: "" }])
              }
              className="mt-3 flex h-11 items-center gap-2 rounded-full border-2 border-dashed border-border bg-card px-4 text-base font-semibold text-muted-foreground"
            >
              <Plus className="size-5" strokeWidth={2.25} />
              Adicionar bairro
            </button>
          )}
        </section>

        <MoneyField
          label="Pedido mínimo"
          digits={form.minimum}
          onDigits={(digits) => set("minimum", digits)}
          hint="Deixe em branco para pedido livre."
        />

        {requests.length > 0 && (
          <section aria-label="Pedidos para entregar">
            <p className="text-[15px] font-bold">Pedidos para entregar</p>
            <ul className="mt-1 divide-y divide-border">
              {requests.map((one) => (
                <li key={one.phone} className="py-2.5" data-pedido-para-entregar="">
                  <span className="flex min-w-0 items-center gap-3">
                    {seenOf(one.phone) && (
                      <CourierAvatar
                        name={one.name}
                        photoUrl={seenOf(one.phone)?.photoUrl}
                        alt={seenOf(one.phone)?.photoUrl ? `Foto de ${one.name}` : undefined}
                        className="size-11 text-base"
                      />
                    )}
                    <span className="min-w-0 leading-snug">
                      <span className="block truncate text-[17px] font-semibold">{one.name}</span>
                      <span className="block text-[15px] text-muted-foreground">{one.phone}</span>
                      {vehicleText(seenOf(one.phone)?.details ?? null) && (
                        <span className="block text-[15px] text-muted-foreground">
                          {vehicleText(seenOf(one.phone)?.details ?? null)}
                        </span>
                      )}
                    </span>
                  </span>
                  {/* Polimento 69: approving, the store also says it knows the courier. */}
                  <div className="mt-2 flex items-start gap-3">
                    <input
                      id={`conheco-${one.phone.replace(/\D/g, "")}`}
                      type="checkbox"
                      checked={knowsAsking[one.phone] === true}
                      aria-invalid={
                        approveTried === one.phone && !knowsAsking[one.phone] ? true : undefined
                      }
                      aria-describedby={
                        approveTried === one.phone && !knowsAsking[one.phone]
                          ? `conheco-${one.phone.replace(/\D/g, "")}-erro`
                          : undefined
                      }
                      onChange={(event) =>
                        setKnowsAsking((now) => ({ ...now, [one.phone]: event.target.checked }))
                      }
                      className="mt-0.5 size-6 shrink-0 accent-brand"
                    />
                    <label
                      htmlFor={`conheco-${one.phone.replace(/\D/g, "")}`}
                      className="text-[15px] leading-snug"
                    >
                      {KNOWS_COURIER_LABEL}
                    </label>
                  </div>
                  {approveTried === one.phone && !knowsAsking[one.phone] && (
                    <p
                      id={`conheco-${one.phone.replace(/\D/g, "")}-erro`}
                      role="alert"
                      className="mt-1.5 text-sm font-semibold text-secondary-foreground"
                    >
                      {KNOWS_COURIER_ERROR}
                    </p>
                  )}
                  <div className="mt-2 flex gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setApproveTried(one.phone);
                        if (!knowsAsking[one.phone]) return;
                        if (!approveCourierRequest(store.slug, one.phone)) return;
                        // The list on the screen gets the courier too, so Salvar keeps him.
                        setCouriers((current) =>
                          current.some((c) => samePhone(c.phone, one.phone))
                            ? current
                            : [...current, one],
                        );
                      }}
                      className="h-12 flex-1 rounded-full bg-secondary text-base font-bold text-secondary-foreground"
                    >
                      Aprovar
                    </button>
                    <button
                      type="button"
                      onClick={() => refuseCourierRequest(store.slug, one.phone)}
                      className="h-12 flex-1 rounded-full border border-border bg-card text-base font-bold"
                    >
                      Recusar
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          </section>
        )}

        <section aria-label="Entregadores">
          <p className="text-[15px] font-bold">Entregadores</p>
          {couriers.length === 0 && (
            <p className="mt-1 text-[15px] text-muted-foreground">
              Nenhum entregador ainda. Sem entregador, o pedido não sai para entrega.
            </p>
          )}
          <ul className="mt-1 divide-y divide-border">
            {couriers.map((one, index) => {
              const status = courierStatus(courierApp, store.slug, one.phone);
              // Etapa 81: only "No app" shows the photo and the vehicle (an invite shows nothing).
              const seen = status === "No app" ? seenOf(one.phone) : null;
              const vehicle = vehicleText(seen?.details ?? null);
              return (
                <li
                  key={`${one.name}-${index}`}
                  className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 py-2.5"
                >
                  <span className="flex min-w-0 items-center gap-3">
                    {seen && (
                      <CourierAvatar
                        name={one.name}
                        photoUrl={seen.photoUrl}
                        alt={seen.photoUrl ? `Foto de ${one.name}` : undefined}
                        className="size-11 text-base"
                      />
                    )}
                    <span className="min-w-0 leading-snug">
                      <span className="flex min-w-0 items-center gap-2">
                        <span className="truncate text-[17px] font-semibold">{one.name}</span>
                        <CourierScore phone={one.phone} className="shrink-0" />
                      </span>
                      <span className="block text-[15px] text-muted-foreground">{one.phone}</span>
                      {vehicle && (
                        <span className="block text-[15px] text-muted-foreground">{vehicle}</span>
                      )}
                      <span className="mt-1 flex flex-wrap gap-1.5">
                        <span
                          className={`inline-flex rounded-full px-2.5 py-0.5 text-sm font-bold ${statusClass[status]}`}
                        >
                          {status}
                        </span>
                        {status === "No app" &&
                          isAvailableNow(courierApp, catalog, store.slug, one.phone) && (
                            <span className="inline-flex rounded-full bg-tint-mint px-2.5 py-0.5 text-sm font-bold text-brand">
                              Disponível agora
                            </span>
                          )}
                      </span>
                    </span>
                  </span>
                  <button
                    type="button"
                    aria-label={`Remover ${one.name}`}
                    onClick={() => setRemoving(index)}
                    className="flex size-11 items-center justify-center rounded-full bg-background text-secondary-foreground"
                  >
                    <X className="size-5" strokeWidth={2.25} />
                  </button>
                </li>
              );
            })}
          </ul>
          {adding ? (
            <div className="mt-2 space-y-3 rounded-3xl bg-background p-4">
              <TextField
                label="Nome do entregador"
                icon={User}
                type="text"
                autoComplete="off"
                value={courier.name}
                onChange={(event) => setCourier((c) => ({ ...c, name: event.target.value }))}
                error={courierErrors.name}
              />
              <TextField
                label="Celular do entregador"
                icon={Phone}
                type="tel"
                inputMode="numeric"
                autoComplete="off"
                placeholder="(00) 00000-0000"
                value={courier.phone}
                onChange={(event) => setCourier((c) => ({ ...c, phone: event.target.value }))}
                error={courierErrors.phone}
              />
              <div>
                <div className="flex items-start gap-3">
                  <input
                    id="conheco-o-entregador"
                    type="checkbox"
                    checked={knowsCourier}
                    aria-invalid={courierErrors.knows ? true : undefined}
                    aria-describedby={courierErrors.knows ? "conheco-o-entregador-erro" : undefined}
                    onChange={(event) => setKnowsCourier(event.target.checked)}
                    className="mt-0.5 size-6 shrink-0 accent-brand"
                  />
                  <label htmlFor="conheco-o-entregador" className="text-[15px] leading-snug">
                    {KNOWS_COURIER_LABEL}
                  </label>
                </div>
                {courierErrors.knows && (
                  <p
                    id="conheco-o-entregador-erro"
                    role="alert"
                    className="mt-1.5 text-sm font-semibold text-secondary-foreground"
                  >
                    {courierErrors.knows}
                  </p>
                )}
              </div>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={addCourier}
                  className="h-12 flex-1 rounded-full bg-secondary text-base font-bold text-secondary-foreground"
                >
                  Adicionar
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setAdding(false);
                    setKnowsCourier(false);
                    setCourierTried(false);
                  }}
                  className="h-12 flex-1 rounded-full border border-border bg-card text-base font-bold"
                >
                  Cancelar
                </button>
              </div>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setAdding(true)}
              className="mt-1 flex h-12 items-center gap-2.5 text-base font-bold text-secondary-foreground"
            >
              <Plus className="size-5" strokeWidth={2.5} />
              Adicionar entregador
            </button>
          )}
        </section>

        <Link
          to="/painel/$slug/entregadores"
          params={{ slug: store.slug }}
          search={{ de: "entrega" }}
          className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3.5 rounded-3xl bg-background p-4"
        >
          <span className="flex size-11 items-center justify-center rounded-[14px] bg-tint-mint text-brand">
            <Wallet className="size-[22px]" strokeWidth={1.75} />
          </span>
          <span className="text-[17px] font-semibold">Pagar entregadores</span>
          <ChevronRight className="size-5 text-muted-foreground" strokeWidth={2.25} />
        </Link>
      </form>

      <AlertDialog
        open={removing !== null}
        onOpenChange={(open) => {
          if (!open) setRemoving(null);
        }}
      >
        <AlertDialogContent className={appDialogClass}>
          <AlertDialogHeader className="space-y-2 text-left">
            <AlertDialogTitle className="text-[22px] font-bold">
              Remover {removing !== null ? couriers[removing]?.name : ""}?
            </AlertDialogTitle>
            <AlertDialogDescription className="text-base text-muted-foreground">
              {removing !== null ? couriers[removing]?.name : ""} sai da lista de entregadores da
              loja quando você tocar em Salvar.
              {owed > 0 && (
                <span className="mt-2 block font-semibold text-foreground">
                  Ainda falta pagar {formatBRL(owed)} para {removingCourier?.name}.
                </span>
              )}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter className="flex-col gap-2 sm:flex-col sm:space-x-0">
            <AlertDialogAction
              className={appMainButtonClass}
              onClick={() => {
                const index = removing;
                setCouriers((current) => current.filter((_, i) => i !== index));
                setRemoving(null);
              }}
            >
              Remover
            </AlertDialogAction>
            <AlertDialogCancel className={appQuietButtonClass}>Voltar</AlertDialogCancel>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <div className={panelBarClass}>
        <button
          type="submit"
          form="entrega-da-loja"
          className="flex h-[58px] w-full items-center justify-center rounded-full bg-primary text-[17px] font-bold text-primary-foreground"
        >
          Salvar
        </button>
      </div>
    </StoreFrame>
  );
}
