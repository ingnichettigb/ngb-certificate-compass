/*
 * File:      selezione-periodo.ts
 * Percorso:  src/features/scadenze/selezione-periodo.ts
 * Data creazione: 04/12/2026 20:35
 * Revisioni:
 * - Rev 1 (04/12/2026 20:35): Spunte cumulative del periodo (Da formare, Scaduti, 60 gg, 90 gg, 1 anno) con soglie progressive
 *   e corrispondenza di una riga alla selezione.
 */
import { PERIODI_SCADENZA, SOGLIE_GIORNI, type PeriodoScadenza, type PosizioneCiclo, type StatoConformita } from "./types";

const ORDINE = PERIODI_SCADENZA.map((p) => p.valore);
const ordina = (s: Set<PeriodoScadenza>) => ORDINE.filter((v) => s.has(v));

/** Tutte le spunte accese. */
export const TUTTI_PERIODI: PeriodoScadenza[] = [...ORDINE];

/**
 * Accende o spegne una spunta. Le soglie sono progressive: accendere 90 gg accende anche 60 gg, accendere 1 anno accende 90 e 60 gg;
 * spegnere 60 gg spegne anche 90 gg e 1 anno (che la comprendono), spegnere 90 gg spegne anche 1 anno.
 */
export function cambiaPeriodo(sel: PeriodoScadenza[], valore: PeriodoScadenza, acceso: boolean): PeriodoScadenza[] {
  const s = new Set(sel);
  const i = SOGLIE_GIORNI.findIndex((x) => x.valore === valore);
  if (i < 0) {
    if (acceso) s.add(valore); else s.delete(valore);
    return ordina(s);
  }
  if (acceso) SOGLIE_GIORNI.slice(0, i + 1).forEach((x) => s.add(x.valore));
  else SOGLIE_GIORNI.slice(i).forEach((x) => s.delete(x.valore));
  return ordina(s);
}

/** Spunta principale: accende tutte le spunte, oppure le spegne tutte se erano già tutte accese. */
export function cambiaTutti(sel: PeriodoScadenza[]): PeriodoScadenza[] {
  return sel.length === ORDINE.length ? [] : [...ORDINE];
}

/** Giorni della soglia più ampia scelta (null = nessuna soglia di scadenza). */
export function sogliaMassima(sel: PeriodoScadenza[]): number | null {
  const scelte = SOGLIE_GIORNI.filter((x) => sel.includes(x.valore));
  return scelte.at(-1)?.giorni ?? null;
}

const STATI_ATTIVI: StatoConformita[] = ["valido", "in_scadenza", "incompleto_ore"];

/** Una riga compare se soddisfa almeno una spunta accesa. */
export function corrispondeSelezione(c: PosizioneCiclo, sel: PeriodoScadenza[]): boolean {
  if (c.stato === "da_formare") return sel.includes("da_formare");
  if (sel.includes("scaduti") && (c.stato === "scaduto_sanabile" || c.stato === "decaduto")) return true;
  const max = sogliaMassima(sel);
  return (
    max !== null &&
    STATI_ATTIVI.includes(c.stato) &&
    c.giorniAllaScadenza !== null &&
    c.giorniAllaScadenza >= 0 &&
    c.giorniAllaScadenza <= max
  );
}
