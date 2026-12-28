import { Link } from "@tanstack/react-router";
import { z } from "zod";

import { BackIcon, ScreenHeader, backButtonClass } from "@/components/ScreenHeader";

/** "?de=": the screen that opened the text, so Voltar goes back there (telas 34 and 35). */
export const legalSearch = z.object({
  de: z
    .enum([
      "criar-conta",
      "entrar",
      "entrar-loja",
      "ajuda",
      "criar-conta-loja",
      "criar-conta-entregador",
      "conta-entregador",
      "entrar-entregador",
    ])
    .optional()
    .catch(undefined),
});

export type LegalFrom = z.infer<typeof legalSearch>["de"];

const backTo = {
  "criar-conta": "/criar-conta",
  entrar: "/entrar",
  "entrar-loja": "/painel/entrar",
  ajuda: "/ajuda",
  "criar-conta-loja": "/painel/criar-conta",
  "criar-conta-entregador": "/entregador/criar-conta",
  "conta-entregador": "/entregador/conta",
  "entrar-entregador": "/entregador/entrar",
} as const;

export const PROVISIONAL =
  "Texto provisório, para teste. Será revisado por um advogado antes do lançamento.";

/** Termos de uso and Política de privacidade: short texts in plain Portuguese (seção 8). */
export function LegalPage({
  title,
  from,
  sections,
}: {
  title: string;
  from: LegalFrom;
  sections: { title: string; text: string[] }[];
}) {
  return (
    <div className="mx-auto min-h-screen w-full max-w-[480px] bg-card pb-10">
      <ScreenHeader title={title}>
        <Link to={from ? backTo[from] : "/"} aria-label="Voltar" className={backButtonClass}>
          <BackIcon />
        </Link>
      </ScreenHeader>
      <main className="px-5">
        <p
          role="note"
          className="rounded-3xl bg-tint-pink p-[18px] text-base font-semibold text-secondary-foreground"
        >
          {PROVISIONAL}
        </p>
        <ol className="mt-5 space-y-5">
          {sections.map((section, index) => (
            <li key={section.title}>
              <h2 className="text-[17px] font-bold">
                {index + 1}. {section.title}
              </h2>
              {section.text.map((line) => (
                <p key={line} className="mt-1.5 text-base leading-relaxed text-muted-foreground">
                  {line}
                </p>
              ))}
            </li>
          ))}
        </ol>
      </main>
    </div>
  );
}

/** "Termos de uso" and "Política de privacidade" as links, keeping where they were opened. */
export function LegalLinks({
  from,
  className,
}: {
  from: NonNullable<LegalFrom>;
  className: string;
}) {
  return (
    <>
      <Link to="/termos" search={{ de: from }} className={className}>
        Termos de uso
      </Link>{" "}
      e a{" "}
      <Link to="/privacidade" search={{ de: from }} className={className}>
        Política de privacidade
      </Link>
    </>
  );
}
