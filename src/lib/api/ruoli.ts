/*
 * File:      ruoli.ts
 * Percorso:  src/lib/api/ruoli.ts
 * Data creazione: non registrata nel file originale
 * Ruoli di sicurezza (Preposto, Antincendio, …).
 * Revisioni:
 *   - Rev 7 (05/12/2026 08:23): Prima nomina nelle letture e nel salvataggio; modifica per incarico/sede.
 *   - Rev 2 (2026-10-31 11:00): Chiavi di cache condivise (CHIAVE_RUOLI, CHIAVE_ASSEGNAZIONI_RUOLI) tra Matrice e Scheda.
 *   - Rev 3 (2026-11-13): creaRuoloSicurezza: crea un ruolo e restituisce la riga inserita (serve l'id per collegarlo a una voce dell'organigramma A3).
 *   - Rev 4 (2026-11-13): Incarichi per sede (sede_id). Senza sede indicata = sede principale; per togliere senza sede = da tutte le sedi.
 *   - Rev 5 (2026-11-21): RuoloSicurezza con codice, tipo e richiede (colonne già nel database); aggiungiRuolo e
 *     creaRuoloSicurezza accettano il codice stabile del ruolo.
 *   - Rev 6 (2026-11-23 10:40): DL-RSPP non assegnabile con più di 15 lavoratori (dichiarati o, se non dichiarati, in forza).
 */
import { leggiTutto, sb } from "./client";
import { dataIsoValida, dataSpunta } from "@/features/nomine/date-nomina";
import { CODICE_RUOLO, dlRsppConsentito, MAX_LAVORATORI_DL_RSPP, normalizzaCodice } from "./codici-ruoli";

/**
 * Chiavi TanStack Query dei ruoli. Matrice abilitazioni, scheda dipendente e impostazioni DEVONO usare queste:
 * con chiavi diverse una spunta cambiata in una schermata restava vecchia nell'altra.
 */
export const CHIAVE_RUOLI = ["ruoli-sicurezza"] as const;
export const CHIAVE_ASSEGNAZIONI_RUOLI = ["dipendenti-ruoli"] as const;

export type RuoloSicurezza = {
  id: string;
  nome: string;
  descrizione: string | null;
  macro_categoria: string | null;
  obbligatorio_tutti: boolean;
  attivo: boolean;
  ordine: number;
  /** Codice stabile del ruolo (es. ADD-DAE): è lui il riferimento, il nome si può cambiare. */
  codice?: string | null;
  /** «ruolo» o «incarico». */
  tipo?: string;
  /** Codice del ruolo che deve essere già assegnato (es. LAVORATORE per le attrezzature). */
  richiede?: string | null;
};

export type AssegnazioneRuolo = { id: string; dipendente_id: string; ruolo_id: string; sede_id?: string | null; data_nomina?: string | null };

export async function getRuoliSicurezza(): Promise<RuoloSicurezza[]> {
  const { data, error } = await sb.from("ruoli_sicurezza").select("*").order("ordine").order("nome");
  if (error) throw error;
  return (data ?? []) as RuoloSicurezza[];
}

export async function aggiungiRuolo(input: {
  nome: string;
  macro_categoria?: string | null;
  obbligatorio_tutti?: boolean;
  ordine: number;
  /** Codice stabile del ruolo (maiuscolo, senza spazi): da indicare sempre per i ruoli ufficiali. */
  codice?: string;
}) {
  const nome = input.nome.trim();
  if (!nome) throw new Error("Scrivi il nome del ruolo");
  const { error } = await sb.from("ruoli_sicurezza").insert({
    nome,
    codice: input.codice?.trim().toUpperCase() || null,
    macro_categoria: input.macro_categoria?.trim() || null,
    obbligatorio_tutti: input.obbligatorio_tutti ?? false,
    ordine: input.ordine,
  });
  if (error) {
    if (error.code === "23505") throw new Error(`"${nome}" è già presente`);
    throw error;
  }
}

/** Crea un ruolo di sicurezza e ne restituisce la riga (con l'id); «ordine» è l'ultimo + 1. */
export async function creaRuoloSicurezza(input: {
  nome: string;
  macro_categoria?: string | null;
  descrizione?: string | null;
  obbligatorio_tutti?: boolean;
  codice?: string;
}): Promise<RuoloSicurezza> {
  const nome = input.nome.trim();
  if (!nome) throw new Error("Scrivi il nome del ruolo");
  const { data: ultimo, error: errOrdine } = await sb
    .from("ruoli_sicurezza")
    .select("ordine")
    .order("ordine", { ascending: false })
    .limit(1);
  if (errOrdine) throw errOrdine;
  const ordine = ((ultimo?.[0] as { ordine?: number } | undefined)?.ordine ?? 0) + 1;
  const { data, error } = await sb
    .from("ruoli_sicurezza")
    .insert({
      nome,
      codice: input.codice?.trim().toUpperCase() || null,
      macro_categoria: input.macro_categoria?.trim() || null,
      descrizione: input.descrizione?.trim() || null,
      obbligatorio_tutti: input.obbligatorio_tutti ?? false,
      ordine,
    })
    .select("*")
    .single();
  if (error) {
    if (error.code === "23505") throw new Error(`"${nome}" è già presente`);
    throw error;
  }
  return data as RuoloSicurezza;
}

export async function aggiornaRuolo(
  id: string,
  patch: Partial<Pick<RuoloSicurezza, "nome" | "macro_categoria" | "obbligatorio_tutti" | "attivo">>,
) {
  const { error } = await sb.from("ruoli_sicurezza").update(patch).eq("id", id);
  if (error) throw error;
}

export async function eliminaRuolo(id: string) {
  const { error } = await sb.from("ruoli_sicurezza").delete().eq("id", id);
  if (error) throw error;
}

export async function getAssegnazioniRuoli(): Promise<AssegnazioneRuolo[]> {
  return leggiTutto<AssegnazioneRuolo>(() =>
    sb.from("dipendenti_ruoli").select("id, dipendente_id, ruolo_id, sede_id, data_nomina").order("id"),
  );
}

/**
 * Assegna (true) o toglie (false) un ruolo a un dipendente.
 * - assegna senza «sede_id»: va nella sede principale (comportamento di sempre);
 * - toglie senza «sede_id»: toglie l'incarico da tutte le sedi; con «sede_id»: solo da quella sede.
 */
export async function impostaRuoloDipendente(dipendente_id: string, ruolo_id: string, assegnato: boolean, sede_id?: string, data_nomina?: string) {
  if (assegnato) {
    await verificaSogliaDlRspp(ruolo_id);
    if (data_nomina !== undefined && !dataIsoValida(data_nomina)) throw new Error("Data prima nomina non valida");
    const esistenti = await getAssegnazioniRuoli();
    const esistente = esistenti.find((a) => a.dipendente_id === dipendente_id && a.ruolo_id === ruolo_id && (!sede_id || a.sede_id === sede_id));
    const dataNomina = data_nomina ?? esistente?.data_nomina ?? dataSpunta();
    // Senza sede il trigger del DB (imposta_sede_default) assegna la sede principale prima del controllo di unicità
    const { error } = await sb
      .from("dipendenti_ruoli")
      .upsert(sede_id ? { dipendente_id, ruolo_id, sede_id, data_nomina: dataNomina } : { dipendente_id, ruolo_id, data_nomina: dataNomina }, { onConflict: "dipendente_id,ruolo_id,sede_id" });
    if (error) throw error;
  } else {
    let q = sb.from("dipendenti_ruoli").delete().eq("dipendente_id", dipendente_id).eq("ruolo_id", ruolo_id);
    if (sede_id) q = q.eq("sede_id", sede_id);
    const { error } = await q;
    if (error) throw error;
  }
}

/** Aggiorna una sola assegnazione, senza cambiare le altre sedi. */
export async function aggiornaDataNomina(id: string, data_nomina: string) {
  if (!dataIsoValida(data_nomina)) throw new Error("Data prima nomina non valida");
  const { data, error } = await sb.from("dipendenti_ruoli").update({ data_nomina }).eq("id", id).select("id").single();
  if (error) throw error;
  if (!data) throw new Error("Incarico non trovato");
}

/** Ruoli effettivi del dipendente: quelli spuntati + quelli obbligatori per tutti. */
export function ruoliDelDipendente(
  dipendenteId: string,
  ruoli: RuoloSicurezza[],
  assegnazioni: AssegnazioneRuolo[],
): RuoloSicurezza[] {
  const ids = new Set(assegnazioni.filter((a) => a.dipendente_id === dipendenteId).map((a) => a.ruolo_id));
  return ruoli.filter((r) => r.attivo && (r.obbligatorio_tutti || ids.has(r.id)));
}

/** Blocca l'assegnazione del ruolo DL-RSPP quando la ditta supera i 15 lavoratori. */
async function verificaSogliaDlRspp(ruolo_id: string) {
  const { data: ruolo } = await sb.from("ruoli_sicurezza").select("codice").eq("id", ruolo_id).maybeSingle();
  if (normalizzaCodice(ruolo?.codice) !== CODICE_RUOLO.DL_RSPP) return;
  const { data: ditta } = await sb.from("ditta").select("n_lavoratori_dichiarato").maybeSingle();
  let n: number | null = ditta?.n_lavoratori_dichiarato ?? null;
  if (n === null) {
    const { count } = await sb.from("dipendenti").select("id", { count: "exact", head: true }).eq("stato_lavoratore", "in_forza");
    n = count ?? null;
  }
  if (!dlRsppConsentito(n)) {
    throw new Error(
      `Ruolo DL-RSPP non attivabile: la ditta ha ${n} lavoratori. Il datore di lavoro può svolgere i compiti del SPP solo fino a ${MAX_LAVORATORI_DL_RSPP} lavoratori (dal 16° serve un RSPP).`,
    );
  }
}
