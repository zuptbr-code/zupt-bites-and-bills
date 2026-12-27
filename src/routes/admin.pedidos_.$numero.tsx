import { ProblemPhoto } from "@/components/ProblemPhoto";
import { Link, createFileRoute } from "@tanstack/react-router";
import { ClipboardList, Phone } from "lucide-react";
import { useState } from "react";
import { z } from "zod";

import { AdminGate, AdminLayout, EmptyList } from "@/components/Admin";
import {
  appDialogClass,
  appMainButtonClass,
  appQuietButtonClass,
  useApp,
} from "@/components/AppProvider";
import { BlockCustomer } from "@/components/BlockCustomer";
import { CallDialog } from "@/components/Chat";
import { boxClass } from "@/components/Field";
import { BackIcon, backButtonClass } from "@/components/ScreenHeader";
import { StarsShown, TagList } from "@/components/Rating";
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import {
  ANSWER_LENGTH,
  checkAnswer,
  isAnswered,
  orderShares,
  orderTimeline,
  problemDate,
} from "@/lib/admin";
import { formatBRL, formatFee, paymentLabelOf } from "@/lib/cart";
import { getItem, getStore } from "@/lib/catalog";
import { messagesOf } from "@/lib/chat";
import { pageHead } from "@/lib/head";
import {
  calledLabel,
  cancelledByStore,
  deliveredWithoutCode,
  pickedLabel,
  statusName,
  statusNameOf,
  type Order,
  lineAmount,
  lineKgText,
} from "@/lib/orders";
import { AddressLines } from "@/components/AddressLines";
import { rateText } from "@/lib/billing";
import { raterName, ratingEntries } from "@/lib/ratings";

export const Route = createFileRoute("/admin/pedidos_/$numero")({
  // "?de=problemas": opened from Problemas, so Voltar goes back there (tela 44).
  // "?de=avaliacoes": opened from Avaliações (Etapa 30).
  validateSearch: z.object({
    de: z.enum(["problemas", "avaliacoes"]).optional().catch(undefined),
  }),
  loader: ({ params }) => ({ numero: params.numero }),
  head: ({ loaderData }) =>
    pageHead(
      loaderData ? `Pedido ${loaderData.numero} | Painel da Zupt` : "Pedido | Painel da Zupt",
      "Um pedido visto pelo dono da Zupt.",
      true,
    ),
  component: AdminOrderPage,
});

const sectionTitle = "text-[17px] font-bold";
const card = "mt-3 rounded-3xl bg-background p-[18px]";
/** A column of the computer (a card); on the phone it opens up into the single column. */
const column = "contents lg:block lg:rounded-3xl lg:border lg:border-border lg:bg-card lg:p-6";
const roundButton = "flex size-12 items-center justify-center rounded-full bg-tint-mint text-brand";

/** Tela 44 — Pedido (lado do dono): everything about the order, read only, plus Responder. */
function AdminOrderPage() {
  const { numero } = Route.useParams();
  return (
    <AdminGate back={`/admin/pedidos/${numero}`}>
      <AdminOrder numero={numero} />
    </AdminGate>
  );
}

function AdminOrder({ numero }: { numero: string }) {
  const { de } = Route.useSearch();
  const { orders, catalog, chats } = useApp();
  const [calling, setCalling] = useState<"loja" | "cliente" | null>(null);
  const [answering, setAnswering] = useState(false);
  const order = orders.find((one) => one.number === numero);

  const active = de ?? "pedidos";
  const back =
    de === "problemas" ? (
      <Link to="/admin/problemas" aria-label="Voltar" className={backButtonClass}>
        <BackIcon />
      </Link>
    ) : de === "avaliacoes" ? (
      <Link to="/admin/avaliacoes" aria-label="Voltar" className={backButtonClass}>
        <BackIcon />
      </Link>
    ) : (
      <Link to="/admin/pedidos" aria-label="Voltar" className={backButtonClass}>
        <BackIcon />
      </Link>
    );

  if (!order) {
    return (
      <AdminLayout active={active} title="Pedido não encontrado" back={back}>
        <EmptyList
          icon={<ClipboardList className="size-8" strokeWidth={1.75} />}
          text="Não achamos um pedido com esse número."
        />
      </AdminLayout>
    );
  }

  const store = getStore(order.storeSlug, catalog);
  const storeName = store?.name ?? "Loja";
  const customerName = order.customer?.name ?? "Cliente";
  // Etapa 30: the store's rating, the courier's and the one the courier gave the store.
  const ratings = ratingEntries([order], catalog);
  const timeline = orderTimeline(order);
  const shares = orderShares(order);
  const messages = messagesOf(chats, numero);
  const canAnswer = order.problem !== null && !isAnswered(order.problem);

  return (
    <AdminLayout active={active} title={`Pedido ${numero}`} back={back}>
      {/*
        Etapa 18 (tela 44): two columns on the computer. On the phone the two columns open up
        (display: contents) and `order-*` keeps the parts in the order they had before.
      */}
      <main className="flex flex-col px-5 lg:grid lg:grid-cols-[minmax(0,1fr)_400px] lg:items-start lg:gap-6 lg:px-0">
        <div className={column}>
          <section
            aria-label="Etapa e horários"
            className="order-1 rounded-3xl bg-tint-mint p-[18px]"
          >
            <h2 className={`${sectionTitle} text-brand`}>{statusNameOf(order)}</h2>
            {timeline.length > 0 ? (
              <ol className="mt-2 space-y-1">
                {timeline.map(({ status, time }) => (
                  <li key={status} className="flex justify-between gap-3 text-base">
                    <span>
                      {status === "aguardando"
                        ? "Pedido feito"
                        : statusNameOf({ ...order, status })}
                    </span>
                    <span className="font-semibold">{time}</span>
                  </li>
                ))}
              </ol>
            ) : (
              <p className="mt-1 text-base">Feito em {order.date}</p>
            )}
            {order.refusalReason && <p className="mt-2 text-base">Motivo: {order.refusalReason}</p>}
            {deliveredWithoutCode(order) && (
              <p className="mt-2 text-base">Entregue sem código. Motivo: {order.noCodeReason}</p>
            )}
            {cancelledByStore(order) && (
              <p className="mt-2 text-base">Cancelado pela loja. Motivo: {order.cancelReason}</p>
            )}
          </section>

          <div className="order-3">
            <h2 className={`mt-5 ${sectionTitle}`}>Itens</h2>
            <ul className="mt-1 divide-y divide-border border-b border-border">
              {order.lines.map((line, index) => {
                const item = getItem(line.itemId);
                return (
                  <li
                    key={`${line.itemId}-${index}`}
                    className="grid grid-cols-[minmax(0,1fr)_auto] gap-3 py-3"
                  >
                    <div className="min-w-0 leading-snug">
                      <p className="text-[17px] font-bold">
                        {lineAmount(line)} {item?.name ?? "Item"}
                      </p>
                      {line.options && (
                        <p className="text-sm break-words text-muted-foreground">{line.options}</p>
                      )}
                      {lineKgText(line) && (
                        <p className="text-sm text-muted-foreground">{lineKgText(line)}</p>
                      )}
                      {line.note && (
                        <p className="text-sm break-words text-muted-foreground">
                          Obs.: {line.note}
                        </p>
                      )}
                    </div>
                    <p className="text-base font-bold">
                      {formatBRL((line.unitCents ?? item?.priceCents ?? 0) * line.qty)}
                    </p>
                  </li>
                );
              })}
            </ul>
          </div>

          {messages.length > 0 && (
            <section aria-labelledby="conversa" className={`order-8 ${card}`}>
              <h2 id="conversa" className={sectionTitle}>
                Conversa
              </h2>
              <ol className="mt-2 space-y-2">
                {messages.map((message) => (
                  <li key={message.id} className="text-base leading-snug">
                    <span className="font-bold">
                      {message.from === "loja" ? storeName : customerName}
                    </span>{" "}
                    <span className="text-sm text-muted-foreground">{message.time}</span>
                    <p className="break-words">{message.text}</p>
                  </li>
                ))}
              </ol>
            </section>
          )}

          {ratings.length > 0 && (
            <section aria-labelledby="avaliacoes" className={`order-9 ${card}`}>
              <h2 id="avaliacoes" className={sectionTitle}>
                Avaliações
              </h2>
              <ul className="mt-1 divide-y divide-border">
                {ratings.map((entry) => (
                  <li key={entry.kind} className="py-2.5">
                    <p className="text-[15px] font-semibold">
                      {raterName[entry.kind]} → {entry.rated}
                    </p>
                    <div className="mt-1">
                      <StarsShown stars={entry.stars} size="size-6" />
                    </div>
                    <TagList tags={entry.tags} />
                    {entry.comment && (
                      <p className="mt-1.5 text-base break-words">“{entry.comment}”</p>
                    )}
                    {entry.removed && (
                      <p className="mt-1.5 text-[15px] text-muted-foreground">
                        Tirada: {entry.removed}
                      </p>
                    )}
                  </li>
                ))}
              </ul>
            </section>
          )}

          {order.problem && (
            <div className="order-10">
              <ProblemCard order={order} onAnswer={() => setAnswering(true)} />
            </div>
          )}
        </div>

        <div className={column}>
          <div className="order-2 lg:[&>*:first-child]:mt-0">
            <PersonRow
              name={storeName}
              role="Loja"
              callLabel="Ligar para a loja"
              canCall={Boolean(store?.phone)}
              onCall={() => setCalling("loja")}
            />
            <PersonRow
              name={customerName}
              role="Cliente"
              callLabel="Ligar para o cliente"
              canCall={Boolean(order.customer?.phone)}
              onCall={() => setCalling("cliente")}
            />
            {/* Polimento 65: the Zupt blocks the customer at every store, always with the reason. */}
            {order.customer && !order.deletedAccount && (
              <BlockCustomer orderNumber={numero} name={customerName} scope="zupt" />
            )}
          </div>

          <div className="order-4">
            <dl className="mt-3 space-y-1.5">
              <div className="flex justify-between text-base text-muted-foreground">
                <dt>Itens</dt>
                <dd>{formatBRL(order.itemsCents)}</dd>
              </div>
              <div className="flex justify-between text-base text-muted-foreground">
                <dt>Entrega</dt>
                <dd>{formatFee(order.deliveryCents)}</dd>
              </div>
              <div className="flex justify-between pt-1 text-[21px] font-bold">
                <dt>Total</dt>
                <dd>{formatBRL(order.totalCents)}</dd>
              </div>
            </dl>
            <p className="mt-1 text-base">
              {paymentLabelOf(order.payment.method, order.pickup === true)}
            </p>
          </div>

          <section aria-labelledby="divisao" className={`order-6 ${card}`}>
            <h2 id="divisao" className={sectionTitle}>
              Divisão
            </h2>
            <dl className="mt-2 space-y-1.5">
              <div className="flex justify-between text-base">
                <dt>Parte da loja</dt>
                <dd className="font-semibold">{formatBRL(shares.storeCents)}</dd>
              </div>
              <div className="flex justify-between text-base">
                <dt>Parte da Zupt ({rateText(shares.zuptRate)})</dt>
                <dd className="font-semibold">{formatBRL(shares.zuptCents)}</dd>
              </div>
              <div className="flex justify-between text-base">
                <dt>Taxa do entregador</dt>
                <dd className="font-semibold">{formatBRL(shares.courierCents)}</dd>
              </div>
            </dl>
          </section>

          {/* Etapa 28: the full address, frozen with the order. */}
          <section className={`order-7 ${card}`}>
            {/* Polimento 68: picking up at the store, no address of the customer. */}
            <h2 className={sectionTitle}>{order.pickup ? "Retirada na loja" : "Entregar em"}</h2>
            {order.pickup ? (
              <p className="mt-0.5 text-base">O cliente busca na loja, sem entrega.</p>
            ) : (
              <AddressLines order={order} />
            )}
          </section>

          {(order.courier || order.called) && (
            <section className={`order-7 ${card}`}>
              <h2 className={sectionTitle}>Entregador</h2>
              {order.courier && <p className="mt-0.5 text-base">{order.courier.name}</p>}
              {/* Etapa 27: who the store called when the order was ready, and who took it. */}
              {order.called && (
                <p className="mt-0.5 text-[15px] text-muted-foreground">{calledLabel(order)}</p>
              )}
              {pickedLabel(order) && (
                <p className="mt-0.5 text-[15px] text-muted-foreground">{pickedLabel(order)}</p>
              )}
            </section>
          )}

          {canAnswer && (
            <button
              type="button"
              onClick={() => setAnswering(true)}
              className="mt-4 hidden h-[52px] w-full items-center justify-center rounded-full bg-primary text-[17px] font-bold text-primary-foreground lg:flex"
            >
              Responder
            </button>
          )}
        </div>
      </main>

      {store?.phone && (
        <CallDialog
          open={calling === "loja"}
          onOpenChange={(open) => !open && setCalling(null)}
          title="Ligar para a loja"
          name={storeName}
          phone={store.phone}
        />
      )}
      {order.customer?.phone && (
        <CallDialog
          open={calling === "cliente"}
          onOpenChange={(open) => !open && setCalling(null)}
          title="Ligar para o cliente"
          name={order.customer.name}
          phone={order.customer.phone}
        />
      )}
      <AnswerDialog numero={numero} open={answering} onOpenChange={setAnswering} />
    </AdminLayout>
  );
}

function PersonRow({
  name,
  role,
  callLabel,
  canCall,
  onCall,
}: {
  name: string;
  role: string;
  callLabel: string;
  canCall: boolean;
  onCall: () => void;
}) {
  return (
    <div className="mt-3 grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 rounded-3xl bg-background p-[18px]">
      <div className="min-w-0 leading-snug">
        <h2 className={`truncate ${sectionTitle}`}>{name}</h2>
        <p className="truncate text-[15px] text-muted-foreground">{role}</p>
      </div>
      {canCall && (
        <button type="button" aria-label={callLabel} onClick={onCall} className={roundButton}>
          <Phone className="size-[22px]" strokeWidth={2} />
        </button>
      )}
    </div>
  );
}

/** "Problema relatado": motivo, texto, foto, Sem resposta or Respondido (with the answer). */
function ProblemCard({ order, onAnswer }: { order: Order; onAnswer: () => void }) {
  const problem = order.problem;
  if (!problem) return null;
  const answered = isAnswered(problem);
  return (
    <section aria-labelledby="problema" className="mt-3 rounded-3xl bg-tint-pink p-[18px]">
      <div className="flex items-start justify-between gap-3">
        <h2 id="problema" className={sectionTitle}>
          Problema relatado
        </h2>
        <span
          className={`inline-flex h-7 shrink-0 items-center rounded-full px-3 text-sm font-semibold ${answered ? "bg-tint-mint text-brand" : "bg-card text-secondary-foreground"}`}
        >
          {answered ? "Respondido" : "Sem resposta"}
        </span>
      </div>
      <p className="text-[15px] text-muted-foreground">{problemDate(order)}</p>
      <p className="mt-1 text-base font-semibold">{problem.reason}</p>
      {problem.text && <p className="mt-1 text-base break-words">{problem.text}</p>}
      {problem.photo && <ProblemPhoto photo={problem.photo} area="dono" />}
      {answered ? (
        <div className="mt-3 rounded-3xl bg-card p-[18px]">
          <h3 className="text-[17px] font-bold text-brand">Resposta da Zupt</h3>
          <p className="mt-1 text-base break-words">{problem.answer}</p>
        </div>
      ) : (
        <button
          type="button"
          onClick={onAnswer}
          className="mt-4 flex h-[52px] w-full lg:hidden items-center justify-center rounded-full bg-primary text-[17px] font-bold text-primary-foreground"
        >
          Responder
        </button>
      )}
    </section>
  );
}

/** Responder: the text is required (up to 300 letters); once sent it does not change. */
function AnswerDialog({
  numero,
  open,
  onOpenChange,
}: {
  numero: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const { answerProblem } = useApp();
  const [text, setText] = useState("");
  const [error, setError] = useState<string | null>(null);
  const close = (next: boolean) => {
    if (!next) {
      setText("");
      setError(null);
    }
    onOpenChange(next);
  };

  return (
    <AlertDialog open={open} onOpenChange={close}>
      <AlertDialogContent className={appDialogClass}>
        <AlertDialogHeader className="space-y-2 text-left">
          <AlertDialogTitle className="text-[22px] font-bold">Responder</AlertDialogTitle>
          <AlertDialogDescription className="text-base text-muted-foreground">
            O cliente recebe a resposta pelo sininho. Depois de enviada, ela não muda mais.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <div>
          <label htmlFor="resposta" className="block text-[15px] font-bold">
            Resposta
          </label>
          <textarea
            id="resposta"
            rows={4}
            maxLength={ANSWER_LENGTH}
            placeholder="Escreva a resposta"
            aria-invalid={error ? true : undefined}
            value={text}
            onChange={(event) => {
              setText(event.target.value);
              setError(null);
            }}
            className={`mt-2 block h-[128px] w-full resize-none px-4 py-3 ${boxClass}`}
          />
          {error ? (
            <p role="alert" className="mt-1.5 text-sm font-semibold text-secondary-foreground">
              {error}
            </p>
          ) : (
            <p className="mt-1.5 text-sm text-muted-foreground">
              {text.length} de {ANSWER_LENGTH} letras
            </p>
          )}
        </div>
        <AlertDialogFooter className="flex-col gap-2 sm:flex-col sm:space-x-0">
          <button
            type="button"
            onClick={() => {
              const problem = checkAnswer(text);
              if (problem) return setError(problem);
              if (answerProblem(numero, text)) close(false);
            }}
            className={appMainButtonClass}
          >
            Enviar resposta
          </button>
          <AlertDialogCancel className={appQuietButtonClass}>Voltar</AlertDialogCancel>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
