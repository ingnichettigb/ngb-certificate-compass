/*
 * File:      stampe.index.tsx
 * Percorso:  src/routes/stampe.index.tsx
 * Data creaz: 08/11/2026
 * Revisioni:
 *   rev 2 — 05/12/2026 08:31 — Metadati specifici della pagina.
 *   rev 1 — 08/11/2026 — Rotta /stampe: scelta tra Stampa personalizzata e Stampe predefinite.
 */
import { createFileRoute } from "@tanstack/react-router";
import { SceltaTipoStampa } from "@/features/stampe/components/SceltaTipoStampa";

export const Route = createFileRoute("/stampe/")({
  head: () => ({ meta: [
    { title: "Stampe e report — Archivio Sicurezza" },
    { name: "description", content: "Selezione delle stampe personalizzate e predefinite della formazione aziendale." },
    { property: "og:title", content: "Stampe e report — Archivio Sicurezza" },
    { property: "og:description", content: "Selezione delle stampe personalizzate e predefinite della formazione aziendale." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary" },
  ] }),
  component: SceltaTipoStampa,
});
