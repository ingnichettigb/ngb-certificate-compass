/*
 * File:      nomine.index.tsx
 * Percorso:  src/routes/nomine.index.tsx
 * Data creaz: 12/11/2026
 * Revisioni:
 *   rev 2 — 05/12/2026 08:31 — Metadati specifici della pagina.
 *   rev 1 — 12/11/2026 — Rotta /nomine: elenco dei bottoni delle nomine.
 */
import { createFileRoute } from "@tanstack/react-router";
import { NominePage } from "@/features/nomine/NominePage";

export const Route = createFileRoute("/nomine/")({
  head: () => ({ meta: [
    { title: "Nomine e incarichi — Archivio Sicurezza" },
    { name: "description", content: "Registro delle nomine e lettere degli incarichi di sicurezza dei lavoratori." },
    { property: "og:title", content: "Nomine e incarichi — Archivio Sicurezza" },
    { property: "og:description", content: "Registro delle nomine e lettere degli incarichi di sicurezza dei lavoratori." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary" },
  ] }),
  component: NominePage,
});
