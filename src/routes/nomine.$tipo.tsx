/*
 * File:      nomine.$tipo.tsx
 * Percorso:  src/routes/nomine.$tipo.tsx
 * Data creaz: 12/11/2026
 * Revisioni:
 *   rev 2 — 05/12/2026 08:31 — Metadati specifici della lettera di nomina.
 *   rev 1 — 12/11/2026 — Rotta /nomine/:tipo: anteprima, modifica del testo e PDF della nomina scelta.
 */
import { createFileRoute } from "@tanstack/react-router";
import { NominaPage } from "@/features/nomine/NominaPage";

export const Route = createFileRoute("/nomine/$tipo")({
  head: ({ params }) => ({
    meta: [
      { property: "og:title", content: `Nomina ${params.tipo} — Archivio Sicurezza` },
      { property: "og:description", content: `Anteprima ed esportazione PDF della nomina ${params.tipo}.` },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { title: `Nomina ${params.tipo} — Archivio Sicurezza` },
      {
        name: "description",
        content: `Anteprima ed esportazione PDF della nomina ${params.tipo}.`,
      },
    ],
  }),
  component: function NominaRotta() {
    const { tipo } = Route.useParams();
    return <NominaPage tipo={tipo} />;
  },
});
