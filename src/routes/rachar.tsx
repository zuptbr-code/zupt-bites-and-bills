import { Link, createFileRoute } from "@tanstack/react-router";
import { Check, Minus, Plus, Share2, UserPlus, X } from "lucide-react";
import { useState } from "react";
import { z } from "zod";

import {
  appDialogClass,
  appMainButtonClass,
  appQuietButtonClass,
  useApp,
} from "@/components/AppProvider";
import { boxClass } from "@/components/Field";
import { BackIcon, ScreenHeader, backButtonClass } from "@/components/ScreenHeader";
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
import { returnPath } from "@/lib/addresses";
import {
  MAX_FRIENDS,
  YOU,
  examplePixCode,
  fitSplit,
  formatBRL,
  formatFee,
  inviteText,
  yourUnits,
} from "@/lib/cart";
import { pageHead } from "@/lib/head";
import { getStore } from "@/lib/sample-data";

export const Route = createFileRoute("/rachar")({
  validateSearch: z.object({ de: z.string().optional() }),
  head: () =>
    pageHead(
      "Rachar a conta | Zupt",
      "Cada um paga o que pediu e a entrega é dividida por igual.",
      true,
    ),
  component: SplitPage,
});

const stepButton =
  "flex size-11 items-center justify-center rounded-full bg-tint-mint text-brand disabled:opacity-40";
const sectionTitle = "text-[19px] font-bold";

function SplitPage() {
  const { de } = Route.useSearch();
  const {
    ready,
    cart,
    lines,
    totals,
    split,
    shares,
    addFriend,
    removeFriend,
    setFriendUnits,
    setFriendPaid,
    clearSplit,
    notify,
  } = useApp();
  const [name, setName] = useState("");
  const [problem, setProblem] = useState<string | null>(null);
  const [pixFor, setPixFor] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [askStop, setAskStop] = useState(false);

  const store = cart.storeSlug ? getStore(cart.storeSlug) : undefined;
  const hasBag = totals.count > 0 && store !== undefined;
  const fitted = fitSplit(split, cart);
  const full = split.friends.length >= MAX_FRIENDS;
  const pixPerson = shares.people.find((person) => person.id === pixFor);
  const back = returnPath(de === "inicio" ? undefined : "sacola");

  const add = () => {
    const found = addFriend(name);
    setProblem(found);
    if (!found) setName("");
  };

  const share = async () => {
    const text = inviteText(store?.name ?? null);
    if (typeof navigator.share === "function") {
      try {
        await navigator.share({ title: "Rachar a conta no Zupt", text });
        return;
      } catch (error) {
        // The person closed the share sheet: nothing else to do.
        if (error instanceof DOMException && error.name === "AbortError") return;
      }
    }
    try {
      await navigator.clipboard.writeText(text);
      notify("Convite copiado", "Cole o convite na conversa com os seus amigos.");
    } catch {
      notify("Não deu para copiar", text);
    }
  };

  const copyPix = async (code: string) => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
    } catch {
      setCopied(false);
    }
  };

  if (!ready) return <div className="mx-auto min-h-screen w-full max-w-[480px] bg-card" />;

  return (
    <div className="mx-auto min-h-screen w-full max-w-[480px] bg-card pb-32">
      <ScreenHeader title="Rachar a conta" subtitle={store?.name ?? "Cada um paga o que pediu"}>
        <Link to={back} aria-label="Voltar" className={backButtonClass}>
          <BackIcon />
        </Link>
      </ScreenHeader>

      <main className="px-5">
        <p className="text-base text-muted-foreground">
          Cada um paga o que pediu. A entrega é dividida por igual entre quem pediu algo.
        </p>

        <section aria-label="Quem está na conta" className="mt-5">
          <h2 className={sectionTitle}>Quem está na conta</h2>
          <ul className="mt-3 flex flex-wrap gap-2">
            <li className="flex h-11 items-center rounded-full bg-tint-mint px-4 text-base font-semibold text-brand">
              Você
            </li>
            {split.friends.map((friend) => (
              <li
                key={friend.id}
                className="flex h-11 items-center gap-1 rounded-full bg-tint-pink pr-1 pl-4 text-base font-semibold"
              >
                {friend.name}
                <button
                  type="button"
                  aria-label={`Tirar ${friend.name} da conta`}
                  onClick={() => removeFriend(friend.id)}
                  className="flex size-9 items-center justify-center rounded-full text-secondary-foreground"
                >
                  <X className="size-4" strokeWidth={2.5} />
                </button>
              </li>
            ))}
          </ul>

          <form
            noValidate
            onSubmit={(event) => {
              event.preventDefault();
              add();
            }}
            className="mt-4 flex gap-2"
          >
            <input
              type="text"
              aria-label="Nome do amigo"
              placeholder={full ? "A conta está cheia" : "Nome do amigo"}
              autoComplete="off"
              maxLength={30}
              disabled={full}
              value={name}
              onChange={(event) => {
                setName(event.target.value);
                setProblem(null);
              }}
              aria-invalid={problem ? true : undefined}
              className={`h-[52px] min-w-0 flex-1 px-5 ${boxClass}`}
            />
            <button
              type="submit"
              disabled={full}
              className="flex h-[52px] shrink-0 items-center gap-2 rounded-full bg-secondary px-5 text-base font-bold text-secondary-foreground disabled:opacity-50"
            >
              <UserPlus className="size-5" strokeWidth={2} />
              Adicionar
            </button>
          </form>
          <p
            role={problem ? "alert" : undefined}
            className={`mt-2 text-sm ${problem ? "font-semibold text-secondary-foreground" : "text-muted-foreground"}`}
          >
            {problem ?? `Até ${MAX_FRIENDS} amigos, além de você.`}
          </p>

          <button
            type="button"
            onClick={() => void share()}
            className="mt-3 flex h-12 w-full items-center justify-center gap-2.5 rounded-full border border-border bg-card text-base font-bold"
          >
            <Share2 className="size-5" strokeWidth={2} />
            Compartilhar convite
          </button>
        </section>

        {!hasBag ? (
          <p className="mt-6 rounded-3xl bg-background p-[18px] text-base text-muted-foreground">
            Sua sacola está vazia. Escolha uma loja e monte o pedido; depois diga aqui quem pediu
            cada item.
          </p>
        ) : (
          <>
            <section aria-label="Quem pediu o quê" className="mt-7">
              <h2 className={sectionTitle}>Quem pediu o quê</h2>
              {split.friends.length === 0 && (
                <p className="mt-1 text-[15px] text-muted-foreground">
                  Adicione um amigo para dividir os itens.
                </p>
              )}
              <ul className="mt-2 divide-y divide-border">
                {lines.map(({ item, qty }) => {
                  const mine = yourUnits(fitted, cart, item.id);
                  return (
                    <li key={item.id} className="py-3.5">
                      <p className="flex justify-between gap-3 text-[17px] font-bold">
                        <span className="min-w-0 truncate">{item.name}</span>
                        <span className="shrink-0 text-muted-foreground">{qty} no total</span>
                      </p>
                      <div className="mt-2 flex items-center justify-between gap-3 text-base">
                        <span>Você</span>
                        <span
                          aria-label={`${mine} de ${item.name} com você`}
                          className="w-9 text-center font-bold"
                        >
                          {mine}
                        </span>
                      </div>
                      {split.friends.map((friend) => {
                        const theirs = fitted.units[item.id]?.[friend.id] ?? 0;
                        return (
                          <div
                            key={friend.id}
                            className="mt-1.5 flex items-center justify-between gap-3 text-base"
                          >
                            <span className="min-w-0 truncate">{friend.name}</span>
                            <span className="flex items-center">
                              <button
                                type="button"
                                aria-label={`Tirar um ${item.name} de ${friend.name}`}
                                disabled={theirs === 0}
                                onClick={() => setFriendUnits(item.id, friend.id, theirs - 1)}
                                className={stepButton}
                              >
                                <Minus className="size-5" strokeWidth={2.25} />
                              </button>
                              <span
                                aria-label={`${theirs} de ${item.name} com ${friend.name}`}
                                className="w-9 text-center font-bold"
                              >
                                {theirs}
                              </span>
                              <button
                                type="button"
                                aria-label={`Passar um ${item.name} para ${friend.name}`}
                                disabled={mine === 0}
                                onClick={() => setFriendUnits(item.id, friend.id, theirs + 1)}
                                className={stepButton}
                              >
                                <Plus className="size-5" strokeWidth={2.25} />
                              </button>
                            </span>
                          </div>
                        );
                      })}
                    </li>
                  );
                })}
              </ul>
            </section>

            <section aria-label="Quanto cada um paga" className="mt-5">
              <h2 className={sectionTitle}>Quanto cada um paga</h2>
              <ul className="mt-2 divide-y divide-border">
                {shares.people.map((person) => (
                  <li
                    key={person.id}
                    className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 py-3"
                  >
                    <span className="min-w-0 leading-snug">
                      <span className="block truncate text-[17px] font-bold">
                        {person.name} · {formatBRL(person.totalCents)}
                      </span>
                      <span className="block text-[15px] text-muted-foreground">
                        {person.units === 0 && person.id !== YOU
                          ? "Nada a pagar"
                          : `Itens ${formatBRL(person.itemsCents)} + entrega ${formatFee(person.deliveryCents)}`}
                      </span>
                    </span>
                    {person.id === YOU ? (
                      <span className="text-[15px] text-muted-foreground">Na entrega</span>
                    ) : person.paid ? (
                      <button
                        type="button"
                        onClick={() => {
                          setCopied(false);
                          setPixFor(person.id);
                        }}
                        className="flex h-11 items-center gap-1.5 rounded-full bg-tint-mint px-4 text-[15px] font-bold text-success"
                      >
                        <Check className="size-4" strokeWidth={2.75} />
                        Pago
                      </button>
                    ) : person.totalCents > 0 ? (
                      <button
                        type="button"
                        onClick={() => {
                          setCopied(false);
                          setPixFor(person.id);
                        }}
                        className="h-11 rounded-full bg-secondary px-4 text-[15px] font-bold text-secondary-foreground"
                      >
                        Ver Pix
                      </button>
                    ) : null}
                  </li>
                ))}
              </ul>
              <dl className="mt-2 space-y-1.5 rounded-3xl bg-background p-[18px]">
                <div className="flex justify-between text-base text-muted-foreground">
                  <dt>Total do pedido</dt>
                  <dd>{formatBRL(totals.totalCents)}</dd>
                </div>
                <div className="flex justify-between text-base text-muted-foreground">
                  <dt>Os amigos já pagaram</dt>
                  <dd>{formatBRL(shares.paidCents)}</dd>
                </div>
                <div className="flex justify-between pt-1 text-[19px] font-bold">
                  <dt>Você paga na entrega</dt>
                  <dd>{formatBRL(shares.atDeliveryCents)}</dd>
                </div>
              </dl>
              <p className="mt-2 text-sm text-muted-foreground">
                Quem ainda não pagou o Pix entra no que você paga na entrega.
              </p>
            </section>
          </>
        )}

        {split.friends.length > 0 && (
          <button
            type="button"
            onClick={() => setAskStop(true)}
            className="mt-4 flex h-12 w-fit items-center gap-2.5 text-base font-semibold text-muted-foreground"
          >
            <X className="size-5" strokeWidth={2} />
            Não rachar mais
          </button>
        )}
      </main>

      <div className="fixed bottom-0 left-1/2 z-20 w-full max-w-[480px] -translate-x-1/2 border-t border-border bg-card px-5 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
        {hasBag ? (
          <Link
            to="/sacola"
            className="flex h-[58px] w-full items-center justify-center rounded-full bg-primary text-[17px] font-bold text-primary-foreground"
          >
            Pronto
          </Link>
        ) : (
          <Link
            to="/buscar"
            search={{ todas: "sim" }}
            className="flex h-[58px] w-full items-center justify-center rounded-full bg-primary text-[17px] font-bold text-primary-foreground"
          >
            Escolher uma loja
          </Link>
        )}
      </div>

      <AlertDialog
        open={pixPerson !== undefined}
        onOpenChange={(open) => {
          if (!open) setPixFor(null);
        }}
      >
        <AlertDialogContent className={appDialogClass}>
          {pixPerson && (
            <>
              <AlertDialogHeader className="space-y-2 text-left">
                <AlertDialogTitle className="text-[22px] font-bold">
                  Pix de {pixPerson.name}
                </AlertDialogTitle>
                <AlertDialogDescription className="text-base text-muted-foreground">
                  {pixPerson.name} paga {formatBRL(pixPerson.totalCents)} para você antes do pedido.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <div className="rounded-[22px] bg-background p-4">
                <p className="text-sm text-muted-foreground">Código Pix de exemplo</p>
                <p className="mt-1 text-base font-bold break-all">
                  {examplePixCode(pixPerson.name, pixPerson.totalCents)}
                </p>
                <button
                  type="button"
                  onClick={() => void copyPix(examplePixCode(pixPerson.name, pixPerson.totalCents))}
                  className="mt-2 flex h-11 items-center text-[15px] font-bold text-secondary-foreground"
                >
                  {copied ? "Código copiado" : "Copiar código"}
                </button>
              </div>
              <AlertDialogFooter className="flex-col gap-2 sm:flex-col sm:space-x-0">
                <AlertDialogAction
                  className={appMainButtonClass}
                  onClick={() => setFriendPaid(pixPerson.id, !pixPerson.paid)}
                >
                  {pixPerson.paid ? "Desmarcar" : "Marcar como pago"}
                </AlertDialogAction>
                <AlertDialogCancel className={appQuietButtonClass}>Fechar</AlertDialogCancel>
              </AlertDialogFooter>
            </>
          )}
        </AlertDialogContent>
      </AlertDialog>

      <AlertDialog open={askStop} onOpenChange={setAskStop}>
        <AlertDialogContent className={appDialogClass}>
          <AlertDialogHeader className="space-y-2 text-left">
            <AlertDialogTitle className="text-[22px] font-bold">Não rachar mais?</AlertDialogTitle>
            <AlertDialogDescription className="text-base text-muted-foreground">
              Os amigos saem da conta e todos os itens voltam para você.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter className="flex-col gap-2 sm:flex-col sm:space-x-0">
            <AlertDialogAction className={appMainButtonClass} onClick={clearSplit}>
              Não rachar mais
            </AlertDialogAction>
            <AlertDialogCancel className={appQuietButtonClass}>Voltar</AlertDialogCancel>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
