/*
 * File:      integrazione-evacuazione.ts
 * Percorso:  src/features/scadenze/integrazione-evacuazione.ts
 * Data creazione: 2026-12-07
 * Revisioni:
 * - Rev 1 (2026-12-07 11:05): Ore dei corsi Evacuazione/Emergenze usate solo se mancano ore all'aggiornamento Lavoratori, con nota.
 */
import type { Attestato } from "@/lib/api";
import type { AttestatoCiclo } from "./calcolo-ciclo";

/** Corsi Evacuazione / Emergenze dell'Istituto che possono integrare l'aggiornamento Lavoratori. */
export const CODICI_INTEGRAZIONE_EVACUAZIONE = ["EME-EVA-02", "EME-EAA-02"];

/** Gruppo «Sicurezza Lavoratori» (non ASPP/RSPP, RLS, generale o attrezzature, che hanno chiavi proprie). */
export function eGruppoLavoratori(chiave: string): boolean {
  return /\|macro:sicurezza lavoratori$/i.test(chiave);
}

/** Corsi di evacuazione del lavoratore utilizzabili come integrazione (non respinti, con data). */
export function candidatiEvacuazione(tutti: Attestato[], dipendenteId: string | null | undefined): Attestato[] {
  if (!dipendenteId) return [];
  return tutti
    .filter(
      (a) =>
        a.dipendente_id === dipendenteId &&
        a.stato_validazione !== "Respinto" &&
        !!a.data_corso &&
        CODICI_INTEGRAZIONE_EVACUAZIONE.includes((a.tipi_corso?.codice ?? "").trim().toUpperCase()),
    )
    .sort((a, b) => (a.data_corso ?? "").localeCompare(b.data_corso ?? ""));
}

/** Converte un corso di evacuazione in aggiornamento per il motore (ore dichiarate, altrimenti 2). */
export function comeAggiornamento(a: Attestato): AttestatoCiclo {
  return {
    id: `integrazione:${a.id}`,
    dataCorso: a.data_corso ?? "",
    ore: a.ore_dichiarate ?? a.tipi_corso?.ore_minime_legge ?? 2,
    eBase: false,
  };
}

function dataIt(iso: string): string {
  return `${iso.slice(8, 10)}/${iso.slice(5, 7)}/${iso.slice(0, 4)}`;
}

/** Testo della nota mostrata quando l'integrazione è stata usata. */
export function notaIntegrazione(usati: Attestato[]): string {
  const elenco = usati
    .map((a) => `${comeAggiornamento(a).ore}h ${a.tipi_corso?.codice ?? "Evacuazione"} del ${dataIt(a.data_corso ?? "")}`)
    .join(", ");
  return `Monte ore completato con corso Evacuazione: ${elenco}`;
}
