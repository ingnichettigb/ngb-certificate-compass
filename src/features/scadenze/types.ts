/*
 * File:      types.ts
 * Percorso:  src/features/scadenze/types.ts
 * Revisione: 8 — 04/12/2026 20:35
 * Data creazione: 2026-10-15
 * Revisioni:
 * - Rev 10 (12/12/2026 17:40): Colonna di ordinamento «documento».
 * - Rev 9 (05/12/2026 08:25): Termine da formare distinto da assunzione e prima nomina.
 * - Rev 1 (2026-10-15 10:00): Struttura base tipi per la pagina Scadenze.
 * - Rev 2 (2026-11-06 12:00): Stati di conformità ciclo, decadenza, monte ore frazionato e riga raggruppata.
 * - Rev 3 (2026-11-06 14:00): Cicli ed eventi già calcolati dal motore per la linea temporale.
 * - Rev 4 (2026-11-06 18:00): Regime transitorio Preposti: dataTaglio, scadenzaPortataAlTaglio, regolaPreposti,
 *   motivoScadenza; CicloVisuale.troncato.
 * - Rev 5 (2026-11-10): PosizioneCiclo.esenteRspp (aggiornamento Preposto non dovuto per RSPP valido).
 * - Rev 6 (28/11/2026 09:11): Viste «Scaduti o in scadenza» (90 gg, 6 mesi, 1 anno); colonna di ordinamento «ruolo»
 *   (ordine predefinito quando è scelto un ruolo: per persona, prima il corso base, poi gli altri in ordine di data).
 * - Rev 8 (04/12/2026 20:35): Selezione periodo a spunte cumulative (PeriodoScadenza): Da formare, Scaduti, 60 gg, 90 gg, 1 anno;
 *   le soglie sono progressive (1 anno comprende 90 e 60 gg, 90 gg comprende 60 gg).
 * - Rev 7 (28/11/2026 10:01): Vista «Da formare / Mancanti», stato «da_formare» e dati facoltativi «daFormare» della riga: lavoratori con un corso
 *   dovuto (secondo la matrice abilitazioni e ruoli) e nessun attestato nel ciclo, quindi senza riga nata dagli attestati.
 */
import type { Attestato } from "@/lib/api";

/** Voce del menù periodo che elenca chi deve ancora iniziare la formazione (nessun attestato nel ciclo). */
export const VISTA_DA_FORMARE = "Da formare / Mancanti" as const;

export type Vista =
  | "Scaduti"
  | typeof VISTA_DA_FORMARE
  | "Decaduti (> 10 anni)"
  | "In scadenza (90 gg)"
  | "In scadenza (6 mesi)"
  | "In scadenza (1 anno)"
  | "Scaduti o in scadenza (90 gg)"
  | "Scaduti o in scadenza (6 mesi)"
  | "Scaduti o in scadenza (1 anno)"
  | "Ore parziali"
  | "Tutti con scadenza";

/** Spunte cumulative del periodo: una riga compare se soddisfa almeno una spunta attiva. */
export type PeriodoScadenza = "da_formare" | "scaduti" | "60" | "90" | "365";

export const PERIODI_SCADENZA: { valore: PeriodoScadenza; etichetta: string; aiuto: string }[] = [
  { valore: "da_formare", etichetta: "Da formare", aiuto: "Hanno l'incarico o l'obbligo ma nessun attestato: da formare ex novo (es. nuovi arrivati)" },
  { valore: "scaduti", etichetta: "Scaduti", aiuto: "Attestati già scaduti o decaduti" },
  { valore: "60", etichetta: "Scadenza 60 gg", aiuto: "Attestati validi che scadono entro 60 giorni" },
  { valore: "90", etichetta: "Scadenza 90 gg", aiuto: "Attestati validi che scadono entro 90 giorni (comprende i 60 gg)" },
  { valore: "365", etichetta: "Scadenza 1 anno", aiuto: "Attestati validi che scadono entro 1 anno (comprende 90 e 60 gg)" },
];

/** Soglie progressive in giorni, dalla più corta alla più lunga. */
export const SOGLIE_GIORNI: { valore: "60" | "90" | "365"; giorni: number }[] = [
  { valore: "60", giorni: 60 },
  { valore: "90", giorni: 90 },
  { valore: "365", giorni: 365 },
];

/** Testo riassuntivo della selezione (intestazione, nome file esportato). */
export function etichettaSelezione(sel: PeriodoScadenza[]): string {
  if (sel.length === 0) return "Nessun periodo scelto";
  if (sel.length === PERIODI_SCADENZA.length) return "Tutti i periodi";
  // Le soglie sono progressive: basta nominare la più ampia (1 anno comprende 90 e 60 gg).
  const massima = [...SOGLIE_GIORNI].reverse().find((x) => sel.includes(x.valore))?.valore;
  return PERIODI_SCADENZA.filter((p) => sel.includes(p.valore) && (!SOGLIE_GIORNI.some((x) => x.valore === p.valore) || p.valore === massima))
    .map((p) => p.etichetta)
    .join(" + ");
}

export type StatoConformita =
  "valido" | "in_scadenza" | "scaduto_sanabile" | "decaduto" | "incompleto_ore" | "senza_scadenza" | "da_formare";

/** Stato di un singolo ciclo nella linea temporale. */
export type StatoCiclo = "completato" | "da_completare" | "scaduto" | "futuro" | "decaduto";

export type TipoEvento = "base" | "parziale" | "completo" | "ignorato";

export type MotivoIgnorato = "decaduto" | "in_eccesso" | "futuro" | "tardivo_non_ammesso" | "oltre_tolleranza";

export interface CicloVisuale {
  /** Numero del ciclo, da 1. */
  indice: number;
  inizio: string;
  fine: string;
  stato: StatoCiclo;
  /** Ore accumulate: valorizzate solo sul ciclo che definisce la scadenza (attivo). */
  oreAccumulate: number;
  oreRichieste: number;
  /** Ore degli aggiornamenti parziali con data dentro il ciclo (serve al colore: parziali = arancione anche a ciclo concluso). */
  oreNelCiclo: number;
  /** Numero di aggiornamenti parziali con data dentro il ciclo (le ore possono essere sconosciute). */
  parzialiNelCiclo: number;
  /** true per il primo ciclo non ancora coperto, quello che definisce la scadenza. */
  attivo: boolean;
  /** true per il ciclo del vecchio regime troncato alla data di taglio (Preposti). */
  troncato: boolean;
}

export interface EventoCiclo {
  id: string | number;
  data: string;
  ore: number | null;
  /** true se le ore sono una stima (ore minime di legge) e non quelle dichiarate. */
  oreStimate?: boolean;
  tipo: TipoEvento;
  /** Solo per tipo = "ignorato". */
  motivo?: MotivoIgnorato;
}

export interface PosizioneCiclo {
  /** Data del Corso Base che ancora i cicli. */
  dataAncora: string | null;
  /** Fine del primo ciclo non ancora coperto (scadenza da rispettare). */
  scadenzaEffettiva: string | null;
  oreRichieste: number;
  /** Ore di aggiornamento già accumulate ma non ancora sufficienti. */
  oreAccumulate: number;
  stato: StatoConformita;
  giorniAllaScadenza: number | null;
  anniDallUltimoCorso: number;
  richiedeNuovoCorsoBase: boolean;
  /** Data del Base o dell'ultimo aggiornamento che ha completato il monte ore. */
  dataUltimaEvidenza: string | null;
  /** true se almeno un aggiornamento contato non ha ore dichiarate (ore stimate o mancanti). */
  oreDaVerificare: boolean;
  /** Aggiornamenti non contati (decaduti, in eccesso, futuri o tardivi non ammessi). */
  aggiornamentiIgnorati: number;
  /** Durata del ciclo in anni (0 = senza scadenza). */
  durataCicloAnni: number;
  /** Data usata per la valutazione (YYYY-MM-DD): è anche la posizione di "Oggi" nel grafico. */
  dataValutazione: string;
  /** Data di taglio applicata (es. 19/05/2026 per i Preposti); null se non prevista. */
  dataTaglio: string | null;
  /** true se la scadenza mostrata è stata portata alla data di taglio (la fine ciclo rigida era anteriore). */
  scadenzaPortataAlTaglio: boolean;
  /** true se il gruppo è un corso Preposto (aggiornamento biennale). */
  regolaPreposti: boolean;
  /** Spiegazione da mostrare all'utente quando la scadenza deriva dal transitorio; altrimenti null. */
  motivoScadenza: string | null;
  /** true se l'aggiornamento Preposto non è dovuto perché il lavoratore ha un RSPP valido. */
  esenteRspp?: boolean;
  /**
   * Corsi con tolleranza sul ritardo (es. Primo Soccorso, 4 mesi): ultimo giorno in cui un aggiornamento fatto in ritardo
   * sana ancora il ciclo scaduto. Oltre, decade tutto e serve un nuovo Base. null = nessun limite (sanatoria illimitata).
   */
  limiteRecupero?: string | null;
  /** Mesi di tolleranza applicati al corso; null = nessuna regola. */
  tolleranzaRitardoMesi?: number | null;
  /** true se il gruppo è decaduto perché è passato il limite di recupero senza un aggiornamento valido. */
  decadutoPerRitardo?: boolean;
  /** Cicli da disegnare: dal primo al ciclo di oggi, più il successivo non ancora attivo. */
  cicli: CicloVisuale[];
  /** Base e aggiornamenti classificati dal motore (contati, parziali, completi, ignorati). */
  eventi: EventoCiclo[];
}

/** Dati delle righe «Da formare»: lavoratore con un corso dovuto e nessun attestato nel ciclo. */
export interface DatiDaFormare {
  /** Data di assunzione, conservata come dato anagrafico, non come termine. */
  dataAssunzione: string | null;
  dataNomina?: string | null;
  termine?: string | null;
}

/** Una riga della tabella: un lavoratore + un corso (o macro-categoria), non un singolo attestato. */
export interface RigaScadenzaDati {
  chiave: string;
  /**
   * Attestato più recente del gruppo (usato per mostrare dati del dipendente e del corso).
   * Nelle righe «Da formare» è un attestato fittizio (mai salvato) che porta solo lavoratore e corso atteso.
   */
  attestato: Attestato;
  attestatiGruppo: Attestato[];
  ciclo: PosizioneCiclo;
  /** Presente solo nelle righe «Da formare» (non nate da un attestato). */
  daFormare?: DatiDaFormare;
  /** Presente quando il monte ore Lavoratori è stato completato con un corso Evacuazione/Emergenze. */
  notaIntegrazione?: string;
}

export type ColonnaSort =
  "dipendente" | "codice_fiscale" | "reparto" | "corso" | "data_corso" | "scadenza" | "stato" | "ruolo" | "documento";

export type { DirezioneSort } from "@/components/IntestazioneOrdinabile";

export const TUTTI = "__tutti__";
