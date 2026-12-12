/*
 * File:      esporta-scadenze.ts
 * Percorso:  src/features/scadenze/esporta-scadenze.ts
 * Revisione: 3 — 04/12/2026 20:35
 * Data creazione: 28/11/2026 09:11
 * Esportazione (Excel o CSV) dell'elenco mostrato nella pagina Scadenze, con le stesse righe e lo stesso ordine dello schermo.
 * Usa l'esportatore comune delle tabelle (nome file 030ArchAttestati_AAMMGGhhmm_<nome>.<estensione>).
 * Revisioni:
 * - Rev (12/12/2026 17:40): Colonna «File presente» (Sì/No).
 * - Rev 4 (05/12/2026 08:25): Esporta il termine da prima nomina, non la data di assunzione.
 * - Rev 5 (10/12/2026 18:50): Prime colonne anagrafiche: Cognome, Nome, classe, Codice Fiscale, Nato a, Nato il (senza N°).
 * - Rev 1 (28/11/2026 09:11): Prima stesura.
 * - Rev 2 (28/11/2026 10:01): Righe «Da formare»: stato «Da formare», «Da svolgere entro…» al posto della scadenza, nota «Nessun attestato registrato».
 * - Rev 3 (04/12/2026 20:35): «vista» accetta il testo delle spunte scelte.
 */
import { formatData } from "@/lib/api";
import {
  esportaTabella,
  nomeBaseDa,
  type FormatoEsportazione,
  type TabellaDaEsportare,
} from "@/components/tabella-comune/esporta-tabella";
import { etichettaClasse } from "@/features/insegnamento/classi-concorso";
import { testoDaSvolgere } from "./da-formare";
import type { RigaScadenzaDati, StatoConformita } from "./types";

const ETICHETTA_STATO: Record<StatoConformita, string> = {
  valido: "In regola",
  in_scadenza: "In scadenza",
  scaduto_sanabile: "Scaduto (sanabile con agg.)",
  decaduto: "Decaduto (rifare corso base)",
  incompleto_ore: "Parziale",
  senza_scadenza: "Permanente",
  da_formare: "Da formare",
};

export interface OpzioniEsportaScadenze {
  vista: string;
  /** Nome del ruolo scelto, se c'è: aggiunge la colonna «Ruolo» e il nome al file. */
  ruoloNome?: string | null | undefined;
}

/** Note della riga, le stesse informazioni che a schermo stanno sotto corso e stato. */
function noteRiga(r: RigaScadenzaDati): string {
  const { attestato: a, ciclo } = r;
  const note: string[] = [];
  if (r.daFormare) return "Nessun attestato registrato";
  if (!a.url_foto_fronte?.trim()) note.push("Manca attestato");
  if (ciclo.stato === "scaduto_sanabile" && ciclo.limiteRecupero) {
    note.push(`Recuperabile con aggiornamento entro il ${formatData(ciclo.limiteRecupero)}`);
  }
  if (ciclo.decadutoPerRitardo && ciclo.limiteRecupero) {
    note.push(`Limite di recupero scaduto il ${formatData(ciclo.limiteRecupero)}: rifare il corso base`);
  }
  if (ciclo.stato === "scaduto_sanabile" && ciclo.oreAccumulate > 0) {
    note.push(`Ore già svolte: ${ciclo.oreAccumulate}/${ciclo.oreRichieste}`);
  }
  if (ciclo.oreDaVerificare) note.push("Ore da verificare");
  if (ciclo.motivoScadenza) note.push("Scadenza anticipata per Accordo Stato-Regioni 2025");
  return note.join(" · ");
}

/** Tabella da esportare: una riga per ogni riga mostrata, nello stesso ordine. */
export function tabellaScadenze(righe: RigaScadenzaDati[], { vista, ruoloNome }: OpzioniEsportaScadenze): TabellaDaEsportare {
  const conRuolo = !!ruoloNome;
  const intestazioni = [
    "Cognome",
    "Nome",
    "classe",
    "Codice Fiscale",
    "Nato a",
    "Nato il",
    "Reparto",
    ...(conRuolo ? ["Ruolo"] : []),
    "Corso",
    "Data corso",
    "Ancora Base",
    "Scadenza",
    "Stato",
    "File presente",
    "Note",
  ];
  return {
    nomeBase: ["scadenze", ruoloNome ? nomeBaseDa(ruoloNome) : "", nomeBaseDa(vista)].filter(Boolean).join("-"),
    foglio: "Scadenze",
    intestazioni,
    righe: righe.map((r) => {
      const a = r.attestato;
      const d = a.dipendenti;
      return [
        d?.cognome ?? "",
        d?.nome ?? "",
        etichettaClasse(d?.classe_concorso),
        a.codice_fiscale || d?.codice_fiscale || "",
        d?.luogo_nascita ?? "",
        d?.data_nascita ? formatData(d.data_nascita) : "",
        a.dipendenti?.reparto ?? "",
        ...(conRuolo ? [ruoloNome] : []),
        a.tipi_corso?.nome_corso ?? "",
        r.daFormare ? "" : formatData(a.data_corso),
        r.ciclo.dataAncora ? formatData(r.ciclo.dataAncora) : "",
        r.daFormare
          ? testoDaSvolgere(r.daFormare.termine)
          : r.ciclo.scadenzaEffettiva
            ? formatData(r.ciclo.scadenzaEffettiva)
            : "Non scade",
        ETICHETTA_STATO[r.ciclo.stato],
        r.daFormare ? "" : a.url_foto_fronte?.trim() ? "Sì" : "No",
        noteRiga(r),
      ];
    }),
  };
}

export function esportaScadenze(
  righe: RigaScadenzaDati[],
  formato: FormatoEsportazione,
  opzioni: OpzioniEsportaScadenze,
): Promise<void> {
  return esportaTabella(tabellaScadenze(righe, opzioni), formato);
}
