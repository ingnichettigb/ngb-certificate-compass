/*
 * File:      stampe.personalizzata.tsx
 * Percorso:  src/routes/stampe.personalizzata.tsx
 * Data creaz: 08/11/2026
 * Revisioni:
 *   rev 2 — 05/12/2026 08:31 — Metadati specifici della pagina.
 *   rev 1 — 08/11/2026 — Rotta /stampe/personalizzata: la pagina Stampe & Report di prima, invariata.
 */
import { createFileRoute } from "@tanstack/react-router";
import { StampePage } from "@/features/stampe/StampePage";

export const Route = createFileRoute("/stampe/personalizzata")({
  head: () => ({ meta: [
    { title: "Stampa personalizzata — Archivio Sicurezza" },
    { name: "description", content: "Report personalizzati dei lavoratori, corsi e attestati di sicurezza." },
    { property: "og:title", content: "Stampa personalizzata — Archivio Sicurezza" },
    { property: "og:description", content: "Report personalizzati dei lavoratori, corsi e attestati di sicurezza." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary" },
  ] }),
  component: () => <StampePage />,
});
