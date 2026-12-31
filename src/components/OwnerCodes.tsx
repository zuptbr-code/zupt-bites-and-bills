import { MessageCircle } from "lucide-react";
import { useEffect, useState } from "react";

import { PanelCard } from "@/components/Admin";
import { phoneCodesForOwner } from "@/lib/auth";
import { codePhone, codeWhatsappLink, type OwnerCode } from "@/lib/phone-code";

/** Seconds between two looks at the banco while the Visão geral is open. */
const LOOK_SECONDS = 10;

const timeOf = (iso: string) =>
  new Date(iso).toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" });

/**
 * Etapa F4 da finalização (D2): the codes of the last 10 minutes, each with "Mandar pelo
 * WhatsApp". Shows only while there is a code; the banco gives them to the dono only.
 */
export function OwnerCodes() {
  const [codes, setCodes] = useState<OwnerCode[]>([]);

  useEffect(() => {
    let live = true;
    const look = async () => {
      const found = await phoneCodesForOwner();
      // Without connection, the list stays as it was until the next look.
      if (live && found) setCodes(found);
    };
    void look();
    const timer = setInterval(() => void look(), LOOK_SECONDS * 1000);
    return () => {
      live = false;
      clearInterval(timer);
    };
  }, []);

  if (codes.length === 0) return null;
  return (
    <PanelCard title="Códigos do celular">
      <p className="mb-3 text-base text-muted-foreground">
        Se a pessoa não receber o código por SMS, mande pelo WhatsApp. Ele vale 10 minutos.
      </p>
      <ul className="grid gap-3 lg:grid-cols-3">
        {codes.map((one) => (
          <li
            key={`${one.phone}-${one.createdAt}`}
            className="rounded-3xl border border-border bg-card p-[18px]"
          >
            <p className="text-lg leading-snug font-bold">{one.name || codePhone(one.phone)}</p>
            <p className="text-[15px] text-muted-foreground">
              {one.name ? `${codePhone(one.phone)} · ` : ""}pedido às {timeOf(one.createdAt)}
            </p>
            <a
              href={codeWhatsappLink(one.phone, one.code)}
              target="_blank"
              rel="noreferrer"
              className="mt-3 flex h-12 items-center justify-center gap-2 rounded-full bg-primary text-base font-bold text-primary-foreground"
            >
              <MessageCircle className="size-5" strokeWidth={2.25} />
              Mandar pelo WhatsApp
            </a>
          </li>
        ))}
      </ul>
    </PanelCard>
  );
}
