import { Link, createFileRoute } from "@tanstack/react-router";
import { Bell, Star, Trash2 } from "lucide-react";
import { useState, type ReactNode } from "react";
import { z } from "zod";
import { linkText } from "@/lib/link-texto";

import {
  appDialogClass,
  appMainButtonClass,
  appQuietButtonClass,
  useApp,
} from "@/components/AppProvider";
import { BackIcon, ScreenHeader, backButtonClass } from "@/components/ScreenHeader";
import { ZMark } from "@/components/ZMark";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { returnPath } from "@/lib/addresses";
import { SAVE_FAILED } from "@/lib/auth";
import { pageHead } from "@/lib/head";
import type { Notice } from "@/lib/sample-data";

export const Route = createFileRoute("/avisos")({
  validateSearch: z.object({ de: linkText }),
  head: () => pageHead("Avisos | Zupz", "Os avisos dos seus pedidos no Zupz.", true),
  component: NoticesPage,
});

const rowClass = "grid grid-cols-[auto_minmax(0,1fr)_auto] gap-3.5 px-5 py-4";

function NoticeLink({
  notice,
  className,
  onOpen,
  children,
}: {
  notice: Notice;
  className: string;
  onOpen: () => void;
  children: ReactNode;
}) {
  const params = { numero: notice.orderNumber };
  if (notice.opens === "avaliar") {
    return (
      <Link to="/pedido/$numero/avaliar" params={params} onClick={onOpen} className={className}>
        {children}
      </Link>
    );
  }
  if (notice.opens === "conversa") {
    return (
      <Link to="/pedido/$numero/conversa" params={params} onClick={onOpen} className={className}>
        {children}
      </Link>
    );
  }
  // Etapa 112 (docs/plano-cidades.md): "O Zupz chegou na sua cidade" opens the Início.
  if (notice.opens === "inicio") {
    return (
      <Link to="/" onClick={onOpen} className={className}>
        {children}
      </Link>
    );
  }
  if (notice.opens === "resumo") {
    return (
      <Link to="/pedido/$numero/resumo" params={params} onClick={onOpen} className={className}>
        {children}
      </Link>
    );
  }
  return (
    <Link to="/pedido/$numero" params={params} onClick={onOpen} className={className}>
      {children}
    </Link>
  );
}

function NoticesPage() {
  const { de } = Route.useSearch();
  const { ready, notices, unread, markRead, clearNotices, notify } = useApp();
  const [clearing, setClearing] = useState(false);
  const groups = (["Hoje", "Antes"] as const)
    .map((name) => ({
      name,
      notices: notices.filter((notice) => notice.group === name),
    }))
    .filter((group) => group.notices.length > 0);

  return (
    <div className="mx-auto min-h-screen w-full max-w-[480px] bg-card pb-10">
      <div className="flex items-center justify-between gap-2 pr-3">
        <ScreenHeader title="Avisos">
          <Link to={returnPath(de)} aria-label="Voltar" className={backButtonClass}>
            <BackIcon />
          </Link>
        </ScreenHeader>
        {/* Teste no celular de 31/12/2026 (pedido do dono): limpar os avisos, perguntando antes. */}
        {ready && groups.length > 0 && (
          <AlertDialog>
            <AlertDialogTrigger asChild>
              <button
                type="button"
                disabled={clearing}
                className="flex h-12 shrink-0 items-center gap-1.5 px-2 text-base font-bold text-secondary-foreground"
              >
                <Trash2 className="size-5" strokeWidth={2} />
                Limpar
              </button>
            </AlertDialogTrigger>
            <AlertDialogContent className={appDialogClass}>
              <AlertDialogHeader className="space-y-2 text-left">
                <AlertDialogTitle className="text-[22px] font-bold">
                  Limpar os avisos?
                </AlertDialogTitle>
                <AlertDialogDescription className="text-base text-muted-foreground">
                  Todos os avisos saem desta lista. Os seus pedidos continuam como estão.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter className="flex-col gap-2 sm:flex-col sm:space-x-0">
                <AlertDialogAction
                  className={appMainButtonClass}
                  onClick={() => {
                    setClearing(true);
                    void clearNotices().then((cleared) => {
                      setClearing(false);
                      if (!cleared) notify("Não deu para limpar", SAVE_FAILED);
                    });
                  }}
                >
                  Limpar
                </AlertDialogAction>
                <AlertDialogCancel className={appQuietButtonClass}>Manter</AlertDialogCancel>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        )}
      </div>

      <main>
        {/* Etapa F2 (texto aprovado pelo dono em 22/12/2026): Avisos sem nenhum aviso. */}
        {ready && groups.length === 0 && (
          <div className="flex flex-col items-center px-8 pt-16 text-center">
            <span className="flex size-[72px] items-center justify-center rounded-full bg-tint-pink text-secondary-foreground">
              <Bell className="size-8" strokeWidth={1.75} />
            </span>
            <p className="mt-5 text-[17px] leading-snug text-muted-foreground">
              Nenhum aviso por enquanto. Os avisos dos seus pedidos aparecem aqui.
            </p>
          </div>
        )}
        {groups.map((group) => (
          <section key={group.name} aria-label={group.name}>
            <h2 className="border-b border-border bg-background px-5 py-3.5 text-[15px] font-bold text-muted-foreground">
              {group.name}
            </h2>
            <ul>
              {group.notices.map((notice) => {
                const isNew = unread.includes(notice.id);
                return (
                  <li key={notice.id} className="border-b border-border">
                    <NoticeLink
                      notice={notice}
                      onOpen={() => markRead(notice.id)}
                      className={`${rowClass} ${isNew ? "bg-tint-pink/50" : ""}`}
                    >
                      <span
                        className={`flex size-[52px] items-center justify-center rounded-[16px] ${isNew ? "bg-card" : "bg-background"}`}
                      >
                        {notice.icon === "star" ? (
                          <Star className="size-6 text-brand" strokeWidth={1.75} />
                        ) : (
                          <ZMark className="h-5 w-6" bottomClassName="stroke-muted" />
                        )}
                      </span>
                      <span className="min-w-0 leading-snug">
                        <span className="block text-[17px] font-bold">{notice.title}</span>
                        <span className="mt-0.5 block text-[15px] text-muted-foreground">
                          {notice.text}
                        </span>
                      </span>
                      <span className="flex flex-col items-end gap-2.5 text-sm text-muted-foreground">
                        {notice.when}
                        {isNew && (
                          <span className="size-2.5 rounded-full bg-primary">
                            <span className="sr-only">Não lido</span>
                          </span>
                        )}
                      </span>
                    </NoticeLink>
                  </li>
                );
              })}
            </ul>
          </section>
        ))}
      </main>
    </div>
  );
}
