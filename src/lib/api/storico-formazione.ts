/*
 * File: storico-formazione.ts
 * Percorso: src/lib/api/storico-formazione.ts
 * Data creazione: 08/12/2026
 * Revisioni:
 *   rev 1 — 08/12/2026 09:25 — Lettura circoscritta allo storico di un lavoratore per le informative.
 */
import type { Attestato } from "./attestati";
import { leggiTutto, sb } from "./client";

export function getStoricoFormazione(cf: string): Promise<Attestato[]> {
  const codice = cf.trim().toUpperCase();
  if (!/^[A-Z0-9]{16}$/.test(codice)) return Promise.resolve([]);
  return leggiTutto<Attestato>(() => sb.from("attestati_caricati")
    .select("*, dipendenti!attestati_caricati_dipendente_id_fkey(*), tipi_corso!attestati_caricati_tipo_corso_id_fkey(*)")
    .eq("codice_fiscale", codice).order("data_corso").order("id"));
}
