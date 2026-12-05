/*
 * File:      stile-bottoni.ts
 * Percorso:  src/components/ui/stile-bottoni.ts
 * Data creazione: 05/12/2026 09:15
 * Revisioni:
 *   rev 1 — 05/12/2026 09:15 — Centro unico del formato bottoni: stesso aspetto della barra superiore
 *            (bordo verde vivo 2px, fondo verdino, testo verde scuro; attivo verde pieno).
 */

/** Aspetto a riposo di ogni bottone, menù a tendina e pillola-filtro. */
export const STILE_BOTTONE =
  "rounded-lg border-2 border-verde-vivo bg-verde-vivo/15 text-primary font-semibold shadow-sm transition-all hover:bg-verde-vivo/30 focus-visible:ring-verde-vivo/50";

/** Aspetto da attivo/selezionato (pagina corrente, menù aperto, linguetta scelta). */
export const STILE_BOTTONE_ATTIVO = "!bg-primary !text-primary-foreground ring-2 ring-verde-vivo/40";
