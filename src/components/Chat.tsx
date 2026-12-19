import { Phone, SendHorizontal } from "lucide-react";
import { useEffect, useRef, useState, type ReactNode } from "react";

import {
  appDialogClass,
  appMainButtonClass,
  appQuietButtonClass,
  useApp,
} from "@/components/AppProvider";
import { boxClass } from "@/components/Field";
import { ScreenHeader } from "@/components/ScreenHeader";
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
  MESSAGE_LENGTH,
  canChat,
  messageProblem,
  messagesOf,
  quickMessages,
  type ChatSide,
} from "@/lib/chat";
import type { Order } from "@/lib/orders";

/** Conversa com a loja (side "cliente") or com o cliente (side "loja"). Telas 23 e 28. */
export function ChatScreen({
  order,
  side,
  title,
  back,
}: {
  order: Order;
  side: ChatSide;
  title: string;
  /** The back link. */
  back: ReactNode;
}) {
  const { chats, sendMessage, markChatSeen } = useApp();
  const messages = messagesOf(chats, order.number);
  const open = canChat(order);
  const [text, setText] = useState("");
  const [error, setError] = useState<string | null>(null);
  const endRef = useRef<HTMLDivElement>(null);

  // The newest message stays in sight.
  useEffect(() => {
    endRef.current?.scrollIntoView?.({ block: "end" });
  }, [messages.length]);

  // While the conversation is open, every message in it is seen (Etapa 9).
  useEffect(() => {
    markChatSeen(order.number, side);
  }, [markChatSeen, order.number, side, messages.length]);

  const send = (value: string) => {
    const problem = messageProblem(value);
    if (problem) return setError(problem);
    if (sendMessage(order.number, side, value)) {
      setText("");
      setError(null);
    }
  };

  return (
    <div
      // In the Painel da loja on the computer it fills the card of the frame (Etapa 22).
      className={`mx-auto flex h-dvh w-full max-w-[480px] flex-col bg-card ${side === "loja" ? "lg:h-[calc(100dvh-4.5rem-2px)] lg:max-w-none lg:rounded-3xl" : ""}`}
    >
      <ScreenHeader title={title} subtitle={`Pedido ${order.number}`}>
        {back}
      </ScreenHeader>

      <main className="min-h-0 flex-1 overflow-y-auto px-5 pt-2 pb-4">
        {messages.length === 0 ? (
          <div className="mt-10 text-center">
            <p className="text-[17px] font-bold">Nenhuma mensagem ainda</p>
            <p className="mt-1 text-[15px] text-muted-foreground">
              {open
                ? "Toque numa mensagem pronta ou escreva a sua."
                : "Este pedido terminou sem mensagens."}
            </p>
          </div>
        ) : (
          <ol aria-label="Mensagens" className="space-y-2.5">
            {messages.map((message) => {
              const mine = message.from === side;
              return (
                <li key={message.id} className={`flex ${mine ? "justify-end" : "justify-start"}`}>
                  <div
                    className={`max-w-[80%] rounded-3xl px-4 py-2.5 ${mine ? "rounded-br-lg bg-tint-mint" : "rounded-bl-lg bg-background"}`}
                  >
                    <p className="sr-only">{message.from === "loja" ? "Loja:" : "Cliente:"}</p>
                    <p className="text-base break-words">{message.text}</p>
                    <p className="mt-0.5 text-right text-xs text-muted-foreground">
                      {message.time}
                    </p>
                  </div>
                </li>
              );
            })}
          </ol>
        )}
        <div ref={endRef} />
      </main>

      <footer className="border-t border-border bg-card px-5 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
        {open ? (
          <>
            <div className="-mx-5 flex gap-2 overflow-x-auto px-5 pb-3">
              {quickMessages[side].map((quick) => (
                <button
                  key={quick}
                  type="button"
                  onClick={() => send(quick)}
                  className="h-10 shrink-0 rounded-full bg-tint-pink px-4 text-[15px] font-semibold whitespace-nowrap"
                >
                  {quick}
                </button>
              ))}
            </div>
            <form
              onSubmit={(event) => {
                event.preventDefault();
                send(text);
              }}
              className="flex items-center gap-2"
            >
              <input
                type="text"
                aria-label="Mensagem"
                placeholder="Escreva a mensagem"
                maxLength={MESSAGE_LENGTH}
                value={text}
                onChange={(event) => {
                  setText(event.target.value);
                  setError(null);
                }}
                className={`h-12 min-w-0 flex-1 px-4 ${boxClass}`}
              />
              <button
                type="submit"
                aria-label="Enviar"
                className="flex size-12 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground"
              >
                <SendHorizontal className="size-5" strokeWidth={2.25} />
              </button>
            </form>
            {error && (
              <p role="alert" className="mt-1.5 text-sm font-semibold text-secondary-foreground">
                {error}
              </p>
            )}
          </>
        ) : (
          <p role="status" className="py-2 text-center text-[15px] text-muted-foreground">
            Pedido terminado. A conversa fica só para leitura.
          </p>
        )}
      </footer>
    </div>
  );
}

/** "Ligar": a window with the name and the phone, and the button that starts the call. */
export function CallDialog({
  open,
  onOpenChange,
  title,
  name,
  phone,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  name: string;
  phone: string;
}) {
  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogContent className={appDialogClass}>
        <AlertDialogHeader className="space-y-2 text-left">
          <AlertDialogTitle className="text-[22px] font-bold">{title}</AlertDialogTitle>
          <AlertDialogDescription className="text-base text-muted-foreground">
            {name}, {phone}
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter className="flex-col gap-2 sm:flex-col sm:space-x-0">
          <a
            href={`tel:+55${phone.replace(/\D/g, "")}`}
            onClick={() => onOpenChange(false)}
            className={`${appMainButtonClass} flex items-center justify-center gap-2`}
          >
            <Phone className="size-5" strokeWidth={2.25} />
            Ligar
          </a>
          <AlertDialogCancel className={appQuietButtonClass}>Voltar</AlertDialogCancel>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
