/*
 * File: __root.tsx
 * Percorso: src/routes/__root.tsx
 * Data creazione: non registrata nel file originale
 * Revisioni:
 *   rev 3 — 05/12/2026 08:24 — Finestra unica di conferma e modifica prima nomina.
 *   rev 1 — 12/11/2026 06:53 — Metadati senza marchio fisso; anagrafica anche nel modulo pubblico.
 *   rev 2 — 13/11/2026 09:55 — Fumetti informativi globali (TooltipProvider + AiutoAutomatico).
 */
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  Outlet,
  Link,
  createRootRouteWithContext,
  useRouter,
  useRouterState,
  HeadContent,
  Scripts,
  type ErrorComponentProps,
} from "@tanstack/react-router";
import { useEffect, type ReactNode } from "react";

import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AiutoAutomatico } from "@/components/ui/aiuto-automatico";
import { DialogDataNomina } from "@/features/nomine/DialogDataNomina";
import { BarraNavigazioneFissa } from "@/components/layout/BarraNavigazioneFissa";
import { IdentitaDitta } from "@/components/IdentitaDitta";
import { mostraBarra } from "@/components/layout/voci-navigazione";
import appCss from "../styles.css?url";
import { reportLovableError } from "../lib/lovable-error-reporting";

function NotFoundComponent() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <h1 className="text-7xl font-bold text-foreground">404</h1>
        <h2 className="mt-4 text-xl font-semibold text-foreground">Page not found</h2>
        <p className="mt-2 text-sm text-muted-foreground">
          The page you're looking for doesn't exist or has been moved.
        </p>
        <div className="mt-6">
          <Link
            to="/"
            className="inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
          >
            Go home
          </Link>
        </div>
      </div>
    </div>
  );
}

function ErrorComponent({ error, reset }: ErrorComponentProps) {
  console.error(error);
  const router = useRouter();
  useEffect(() => {
    reportLovableError(error, { boundary: "tanstack_root_error_component" });
  }, [error]);

  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <h1 className="text-xl font-semibold tracking-tight text-foreground">
          This page didn't load
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Something went wrong on our end. You can try refreshing or head back home.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-2">
          <button
            onClick={() => {
              router.invalidate();
              reset();
            }}
            className="inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
          >
            Try again
          </button>
          <a
            href="/"
            className="inline-flex items-center justify-center rounded-md border border-input bg-background px-4 py-2 text-sm font-medium text-foreground transition-colors hover:bg-accent"
          >
            Go home
          </a>
        </div>
      </div>
    </div>
  );
}

export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { title: "Archivio Attestati Sicurezza" },
      { name: "description", content: "Archivio aziendale degli attestati di formazione sulla sicurezza." },
      { property: "og:title", content: "Archivio Attestati Sicurezza" },
      { property: "og:description", content: "Archivio aziendale degli attestati di formazione sulla sicurezza." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [
      {
        rel: "stylesheet",
        href: appCss,
      },
      { rel: "icon", href: "/favicon.png", type: "image/png" },
      { rel: "preconnect", href: "https://fonts.googleapis.com" },
      { rel: "preconnect", href: "https://fonts.gstatic.com", crossOrigin: "anonymous" },
      {
        rel: "stylesheet",
        href: "https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@500;600;700&family=DM+Sans:opsz,wght@9..40,400;9..40,500;9..40,700&display=swap",
      },
    ],
  }),
  shellComponent: RootShell,
  component: RootComponent,
  notFoundComponent: NotFoundComponent,
  errorComponent: ErrorComponent,
});

function RootShell({ children }: { children: ReactNode }) {
  return (
    <html lang="it">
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

function RootComponent() {
  const { queryClient } = Route.useRouteContext();
  const percorso = useRouterState({ select: (st) => st.location.pathname });

  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider delayDuration={250}>
      {/* Barra unica del gestionale; il modulo pubblico /carica ne è escluso. */}
      {mostraBarra(percorso) ? <BarraNavigazioneFissa /> : <div className="border-b border-border bg-surface p-3 print:hidden"><IdentitaDitta /></div>}
      {/* Required: nested routes render here. Removing <Outlet /> breaks all child routes. */}
      <Outlet />
      <Toaster richColors position="top-center" />
      <AiutoAutomatico />
      <DialogDataNomina />
      </TooltipProvider>
    </QueryClientProvider>
  );
}
