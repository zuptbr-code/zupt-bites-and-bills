// Polimento 64: "Bloquear cliente", on the order of the store (seção 12, item 64). From
// Polimento 65, also "Bloquear em todas as lojas", on the order in the Painel da Zupt (item 65).
import { Ban } from "lucide-react";
import { useState } from "react";

import {
  appDialogClass,
  appMainButtonClass,
  appQuietButtonClass,
  useApp,
} from "@/components/AppProvider";
import { boxClass } from "@/components/Field";
import { ChoiceDot } from "@/components/ScreenHeader";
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
  BLOCK_FAILED,
  BLOCK_NO_PHONE,
  BLOCK_NOTE_LENGTH,
  BLOCKED_TEXT,
  BLOCKED_TITLE,
  blockError,
  blockReasons,
  ZUPT_BLOCKED_TEXT,
  ZUPT_BLOCKED_TITLE,
  zuptBlockReasons,
  type BlockReason,
  type BlockScope,
} from "@/lib/bloqueio";
import { blockCustomerDb } from "@/lib/bloqueio-db";

const texts = {
  loja: {
    button: "Bloquear cliente",
    title: (name: string) => `Bloquear ${name}?`,
    text: "Não vai conseguir pedir na sua loja. Nas outras lojas do Zupz, continua pedindo. O motivo fica só com a sua loja e a Zupz.",
    reasons: blockReasons,
    done: [BLOCKED_TITLE, BLOCKED_TEXT],
  },
  zupt: {
    button: "Bloquear em todas as lojas",
    title: (name: string) => `Bloquear ${name} em todas as lojas?`,
    text: "Não vai conseguir pedir em nenhuma loja do Zupz. Use em caso de fraude. O motivo fica só com a Zupz.",
    reasons: zuptBlockReasons,
    done: [ZUPT_BLOCKED_TITLE, ZUPT_BLOCKED_TEXT],
  },
} as const;

export function BlockCustomer({
  orderNumber,
  name,
  scope = "loja",
}: {
  orderNumber: string;
  name: string;
  scope?: BlockScope;
}) {
  const words = texts[scope];
  const { notify } = useApp();
  const [open, setOpen] = useState(false);
  const [reason, setReason] = useState<BlockReason | null>(null);
  const [note, setNote] = useState("");
  const [tried, setTried] = useState(false);
  const [busy, setBusy] = useState(false);
  const error = tried ? blockError(reason, note) : null;
  const close = (next: boolean) => {
    setOpen(next);
    if (!next) {
      setReason(null);
      setNote("");
      setTried(false);
    }
  };
  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="mt-2 flex h-11 items-center gap-2 px-1 text-[15px] font-bold text-secondary-foreground"
      >
        <Ban className="size-5" strokeWidth={2} />
        {words.button}
      </button>
      <AlertDialog open={open} onOpenChange={close}>
        <AlertDialogContent className={appDialogClass}>
          <AlertDialogHeader className="space-y-2 text-left">
            <AlertDialogTitle className="text-[22px] font-bold">
              {words.title(name)}
            </AlertDialogTitle>
            <AlertDialogDescription className="text-base text-muted-foreground">
              {words.text}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <div role="radiogroup" aria-label="Motivo do bloqueio" className="space-y-2">
            {words.reasons.map((one) => (
              <button
                key={one.value}
                type="button"
                role="radio"
                aria-checked={reason === one.value}
                onClick={() => setReason(one.value)}
                className="flex h-12 w-full items-center gap-3 text-left text-base font-semibold"
              >
                <ChoiceDot chosen={reason === one.value} />
                {one.name}
              </button>
            ))}
            <input
              type="text"
              aria-label={reason === "outro" ? "Escreva o motivo" : "Detalhe (se quiser)"}
              placeholder={reason === "outro" ? "Escreva o motivo" : "Detalhe (se quiser)"}
              maxLength={BLOCK_NOTE_LENGTH}
              value={note}
              aria-invalid={error ? true : undefined}
              aria-describedby={error ? "bloqueio-erro" : undefined}
              onChange={(event) => setNote(event.target.value)}
              className={`h-12 w-full px-4 ${boxClass}`}
            />
            {error && (
              <p
                id="bloqueio-erro"
                role="alert"
                className="text-sm font-semibold text-secondary-foreground"
              >
                {error}
              </p>
            )}
          </div>
          <AlertDialogFooter className="flex-col gap-2 sm:flex-col sm:space-x-0">
            <button
              type="button"
              disabled={busy}
              onClick={async () => {
                setTried(true);
                if (blockError(reason, note) || !reason) return;
                setBusy(true);
                const done = await blockCustomerDb(orderNumber, reason, note, scope);
                setBusy(false);
                if (done !== "ok") {
                  notify(
                    "Não deu para bloquear",
                    done === "sem-celular" ? BLOCK_NO_PHONE : BLOCK_FAILED,
                  );
                  return;
                }
                close(false);
                notify(words.done[0], words.done[1]);
              }}
              className={appMainButtonClass}
            >
              {busy ? "Bloqueando…" : "Bloquear"}
            </button>
            <AlertDialogCancel className={appQuietButtonClass}>Voltar</AlertDialogCancel>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
