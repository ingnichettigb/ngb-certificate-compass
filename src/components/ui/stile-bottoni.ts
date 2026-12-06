/*
 * File:      stile-bottoni.ts
 * Percorso:  src/components/ui/stile-bottoni.ts
 * Data creazione: 05/12/2026 09:15
 * Revisioni:
 *   rev 2 — 06/12/2026 09:40 — Stati selezionati/aperti condivisi per tutti i controlli.
 *   rev 1 — 05/12/2026 09:15 — Centro unico del formato bottoni: stesso aspetto della barra superiore
 *            (bordo verde vivo 2px, fondo verdino, testo verde scuro; attivo verde pieno).
 */

/** Aspetto a riposo di ogni bottone, menù a tendina e pillola-filtro. */
export const STILE_BOTTONE =
  "rounded-lg border-2 border-verde-vivo bg-verde-vivo/15 text-primary font-semibold shadow-sm transition-all hover:bg-verde-vivo/30 focus-visible:ring-verde-vivo/50";

/** Aspetto da attivo/selezionato (pagina corrente, menù aperto, linguetta scelta). */
export const STILE_BOTTONE_ATTIVO = "!bg-primary !text-primary-foreground ring-2 ring-verde-vivo/40";

/** Stati dichiarativi: non si applicano ai comandi immediati senza uno stato persistente. */
export const STILE_BOTTONE_STATO =
  "aria-pressed:bg-primary! aria-pressed:text-primary-foreground! aria-pressed:ring-2 aria-pressed:ring-verde-vivo/40 aria-selected:bg-primary! aria-selected:text-primary-foreground! aria-selected:ring-2 aria-selected:ring-verde-vivo/40 aria-expanded:bg-primary! aria-expanded:text-primary-foreground! aria-expanded:ring-2 aria-expanded:ring-verde-vivo/40 data-[state=active]:bg-primary! data-[state=active]:text-primary-foreground! data-[state=active]:ring-2 data-[state=active]:ring-verde-vivo/40 data-[state=open]:bg-primary! data-[state=open]:text-primary-foreground! data-[state=open]:ring-2 data-[state=open]:ring-verde-vivo/40 data-[state=checked]:bg-primary! data-[state=checked]:text-primary-foreground!";

/** Voci interne: scelta confermata verde pieno, semplice passaggio verdino. */
export const STILE_VOCE_MENU =
  "rounded-md hover:bg-verde-vivo/30 focus:bg-verde-vivo/30 focus-visible:bg-verde-vivo/30 data-[highlighted]:bg-verde-vivo/30 aria-selected:bg-primary! aria-selected:text-primary-foreground! data-[state=checked]:bg-primary! data-[state=checked]:text-primary-foreground! data-[state=open]:bg-primary! data-[state=open]:text-primary-foreground!";

/** Contenitore di filtro a spunta: lo stato segue la casella interna. */
export const STILE_FILTRO_SPUNTA =
  `${STILE_BOTTONE} has-[[data-state=checked]]:bg-primary! has-[[data-state=checked]]:text-primary-foreground! has-[[data-state=checked]]:ring-2 has-[[data-state=checked]]:ring-verde-vivo/40`;
