import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  Outlet,
  createRootRouteWithContext,
  useRouter,
  useRouterState,
  HeadContent,
  Scripts,
  type ErrorComponentProps,
} from "@tanstack/react-router";
import { useEffect, type ReactNode } from "react";

import appCss from "../styles.css?url";
import { AppProvider } from "../components/AppProvider";
import { InstallProvider } from "../components/InstallApp";
import { StoreApproved } from "../components/StoreApproved";
import { StoreModeKeeper } from "../components/StoreMode";
import { reportLovableError } from "../lib/lovable-error-reporting";
import { areaHome } from "../lib/areas";
import { ScreenNotFound } from "../components/ScreenMessage";

/**
 * Plano de polimento, Etapa T8 (27/12/2026): the page that does not exist and the error screen in
 * the look of the other screens of aviso, with the big buttons. "Voltar para o início" goes to the
 * start of the area of the address, as before (Etapa 44).
 */
function NotFoundComponent() {
  return (
    <ScreenNotFound
      title="Página não encontrada"
      text="Esta página não existe ou mudou de lugar."
    />
  );
}

function ErrorComponent({ error, reset }: ErrorComponentProps) {
  console.error(error);
  const router = useRouter();
  const home = useRouterState({ select: (state) => areaHome(state.location.pathname) });
  useEffect(() => {
    reportLovableError(error, { boundary: "tanstack_root_error_component" });
  }, [error]);

  return (
    <div className="mx-auto flex min-h-screen w-full max-w-[480px] flex-col items-center justify-center bg-background px-8 text-center">
      <h1 className="text-2xl font-bold">Não foi possível abrir esta página</h1>
      <p className="mt-2 text-base text-muted-foreground">
        Algo deu errado por aqui. Tente de novo ou volte ao início.
      </p>
      <div className="mt-6 flex w-full max-w-[320px] flex-col gap-3">
        <button
          type="button"
          onClick={() => {
            router.invalidate();
            reset();
          }}
          className="flex h-12 items-center justify-center rounded-full bg-primary px-6 text-base font-bold text-primary-foreground"
        >
          Tentar de novo
        </button>
        <a
          href={home}
          className="flex h-12 items-center justify-center rounded-full border border-border bg-card px-6 text-base font-bold"
        >
          Voltar para o início
        </a>
      </div>
    </div>
  );
}

export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()({
  head: ({ matches }) => {
    // The screens of the courier app use its own manifest (Etapa 26, seção 15.8).
    const courier = matches.some((match) => match.routeId.startsWith("/entregador"));
    return {
      // Replace these placeholders with the app's name and description when first building the app.
      // Each content route, / included, must still set its own head(). Never add og:image or
      // twitter:image here: every page without its own would inherit the root's preview image.
      meta: [
        { charSet: "utf-8" },
        // "viewport-fit=cover": the app fills the whole phone, also behind the camera and the clock
        // (pedido do dono, 22/12/2026); styles.css paints that strip with the Zupt green.
        { name: "viewport", content: "width=device-width, initial-scale=1, viewport-fit=cover" },
        { title: "Zupz" },
        {
          name: "description",
          content: "Zupz: delivery de comida, mercado, farmácia e pet perto de você.",
        },
        { name: "author", content: "Zupz" },
        { property: "og:title", content: "Zupz" },
        {
          property: "og:description",
          content: "Zupz: delivery de comida, mercado, farmácia e pet perto de você.",
        },
        { property: "og:type", content: "website" },
        { name: "twitter:card", content: "summary_large_image" },
        // App instalável em tela inteira (fonte da verdade, seção 8, Etapa 8).
        { name: "theme-color", content: "#0F3D2E" },
        { name: "mobile-web-app-capable", content: "yes" },
        { name: "apple-mobile-web-app-capable", content: "yes" },
        { name: "apple-mobile-web-app-title", content: courier ? "Zupz Entregador" : "Zupz" },
        { name: "apple-mobile-web-app-status-bar-style", content: "black-translucent" },
      ],
      links: [
        {
          rel: "stylesheet",
          href: appCss,
        },
        { rel: "icon", href: "/favicon.svg", type: "image/svg+xml" },
        // The courier app installs on its own as "Zupt Entregador" (seção 15.8).
        { rel: "manifest", href: courier ? "/entregador.webmanifest" : "/manifest.webmanifest" },
        { rel: "apple-touch-icon", href: "/apple-touch-icon.png" },
        { rel: "preconnect", href: "https://fonts.googleapis.com" },
        { rel: "preconnect", href: "https://fonts.gstatic.com", crossOrigin: "anonymous" },
        {
          rel: "stylesheet",
          href: "https://fonts.googleapis.com/css2?family=Gabarito:wght@400;500;600;700;800&display=swap",
        },
      ],
    };
  },
  shellComponent: RootShell,
  component: RootComponent,
  notFoundComponent: NotFoundComponent,
  errorComponent: ErrorComponent,
});

function RootShell({ children }: { children: ReactNode }) {
  return (
    // suppressHydrationWarning: the small script of the store mode can mark <html> before the app
    // runs (data-modo-da-loja, src/components/StoreModeSketch.tsx).
    <html lang="pt-BR" suppressHydrationWarning>
      <head>
        <HeadContent />
      </head>
      <body>
        {children}
        <Scripts />
      </body>
    </html>
  );
}

/** Etapa T12: where the app do cliente still lets a text be marked (styles.css says the same). */
const CAN_COPY =
  'input, textarea, select, [contenteditable]:not([contenteditable="false"]), [data-pode-copiar]';

function RootComponent() {
  const { queryClient } = Route.useRouteContext();
  // Etapa T12 do plano de polimento: the app do cliente without the "Copiar" (styles.css).
  const customerArea = useRouterState({
    select: (state) => areaHome(state.location.pathname) === "/",
  });
  useEffect(() => {
    document.documentElement.toggleAttribute("data-sem-copiar", customerArea);
    if (!customerArea) return;
    // Without this, a double tap on a text that cannot be copied jumps to the nearest one that
    // can (the address, the number of the order): a selection only starts where copying is ok.
    const onSelectStart = (event: Event) => {
      const node = event.target instanceof Node ? event.target : null;
      const element = node instanceof Element ? node : (node?.parentElement ?? null);
      if (!element?.closest(CAN_COPY)) event.preventDefault();
    };
    document.addEventListener("selectstart", onSelectStart);
    return () => document.removeEventListener("selectstart", onSelectStart);
  }, [customerArea]);

  return (
    <QueryClientProvider client={queryClient}>
      {/* Required: nested routes render here. Removing <Outlet /> breaks all child routes. */}
      <InstallProvider>
        <AppProvider>
          <Outlet />
          <StoreApproved />
          {/* Etapa 115: o modo da loja (docs/plano-so-pelo-link.md). */}
          <StoreModeKeeper />
        </AppProvider>
      </InstallProvider>
    </QueryClientProvider>
  );
}
