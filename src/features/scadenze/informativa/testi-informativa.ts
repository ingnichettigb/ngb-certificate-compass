/*
 * File: testi-informativa.ts
 * Percorso: src/features/scadenze/informativa/testi-informativa.ts
 * Data creazione: 08/12/2026
 * Revisioni:
 *   rev 1 — 08/12/2026 09:20 — Testi unici per informativa decennale e valutazione Primo Soccorso.
 */
import type { RigaScadenzaDati } from "../types";
import { formatData } from "@/lib/api";

export const FONTE_ACCORDO = "https://www.ats-bg.it/system/files/pagina_standard/files/2778/13754/ASR%2059_17.04.2025.pdf";
export const RIFERIMENTO_ACCORDO = "Accordo Stato-Regioni del 17 aprile 2025 (Rep. atti n. 59/CSR), G.U. n. 119 del 24/05/2025 – Parte III, pag. 82";
export const CITAZIONE_ACCORDO = "L’assenza, nei limiti di 10 anni, della regolare frequenza ai corsi di aggiornamento non fa venir meno il credito formativo maturato dalla regolare frequenza ai corsi abilitanti e il completamento dell’aggiornamento, pur se effettuato in ritardo, consente di ritornare ad eseguire la funzione esercitata.";
export const CONCLUSIONE_DECADENZA = "Essendo decorsi oltre 10 anni senza la regolare frequenza ai corsi di aggiornamento, il credito formativo risulta decaduto. Ai sensi di legge(Accordo Stato-Regioni del 17 aprile 2025 (Rep. atti n. 59/CSR), pubblicato in G.U. n. 119 del 24/05/2025 – Parte III) non è pertanto ammissibile l'assolvimento tramite corso di aggiornamento, con obbligo di frequenza integrale del nuovo corso base abilitante prima della ripresa della mansione/funzione.";
export const AVVERTENZA_DECADENZA = "Conclusione operativa proposta: da confermare con l’ente formatore per il corso e la funzione interessati. Il passo citato non stabilisce espressamente un obbligo universale di ripetere il corso base oltre dieci anni; la segnalazione del programma non sostituisce tale verifica.";
export const NOTA_PRIMO_SOCCORSO = "L’ente che gestisce il corso di Primo Soccorso potrebbe effettuare un controllo approfondito sul livello delle conoscenze acquisite, per decidere se procedere con il rinnovo o con un corso ex novo. Il solo ritardo dell’aggiornamento non impone automaticamente di ripetere il corso base. La posizione rimane scaduta fino alla regolarizzazione.";

export type TipoInformativa = "decadenza" | "primo-soccorso";
export function testoInformativa(riga: RigaScadenzaDati, tipo: TipoInformativa): string {
  const { attestato: a, ciclo } = riga;
  return [
    `Lavoratore: ${a.dipendenti?.cognome ?? ""} ${a.dipendenti?.nome ?? ""}`,
    `Codice fiscale: ${a.codice_fiscale}`,
    `Corso: ${a.tipi_corso?.codice ?? ""} — ${a.tipi_corso?.nome_corso ?? "—"}`,
    `Corso base: ${formatData(ciclo.dataAncora)}`,
    `Ultima evidenza formativa valida: ${formatData(ciclo.dataUltimaEvidenza)}`,
    `Scadenza: ${formatData(ciclo.scadenzaEffettiva)}`,
    tipo === "decadenza" ? `${RIFERIMENTO_ACCORDO}\n\nCitazione normativa:\n${CITAZIONE_ACCORDO}\n\n${AVVERTENZA_DECADENZA}\n\n${CONCLUSIONE_DECADENZA}` : NOTA_PRIMO_SOCCORSO,
  ].join("\n\n");
}
