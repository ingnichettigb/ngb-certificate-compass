/*
 * File:      stampe.predefinite.index.tsx
 * Percorso:  src/routes/stampe.predefinite.index.tsx
 * Data creaz: 08/11/2026
 * Revisioni:
 *   rev 2 — 05/12/2026 08:31 — Metadati specifici della pagina.
 *   rev 1 — 08/11/2026 — Rotta /stampe/predefinite: carte delle stampe predefinite.
 */
import { createFileRoute } from "@tanstack/react-router";
import { ElencoStampePredefinite } from "@/features/stampe/components/ElencoStampePredefinite";

export const Route = createFileRoute("/stampe/predefinite/")({
  head: () => ({ meta: [
    { title: "Stampe predefinite — Archivio Sicurezza" },
    { name: "description", content: "Organigramma, elenchi di formazione e report predefiniti degli incarichi di sicurezza." },
    { property: "og:title", content: "Stampe predefinite — Archivio Sicurezza" },
    { property: "og:description", content: "Organigramma, elenchi di formazione e report predefiniti degli incarichi di sicurezza." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary" },
  ] }),
  component: ElencoStampePredefinite,
});
