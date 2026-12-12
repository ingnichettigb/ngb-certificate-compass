/*
 * File:      esporta-scadenze.test.ts
 * Percorso:  src/features/scadenze/esporta-scadenze.test.ts
 * Revisione: 1 — 28/11/2026 09:11
 * Data creazione: 28/11/2026 09:11
 * Test dell'esportazione dell'elenco della pagina Scadenze (colonne, ordine delle righe, nome del file).
 * Revisioni:
 * - Rev 2 (10/12/2026 18:50): Prime colonne anagrafiche.
 * - Rev 1 (28/11/2026 09:11): Prima stesura.
 */
import { describe, expect, it, vi } from "vitest";

vi.mock("@/integrations/supabase/client", () => ({ supabase: {} }));

import type { Attestato } from "@/lib/api";
import { tabellaScadenze } from "./esporta-scadenze";
import { filtraScadenze } from "./filtri";
import { TUTTI } from "./types";

const att = (id: string, cognome: string, dataCorso: string, extra: Record<string, unknown> = {}) =>
  ({
    id,
    codice_fiscale: "CF" + id,
    dipendente_id: "d" + id,
    tipo_corso_id: "t" + id,
    data_corso: dataCorso,
    ore_dichiarate: 6,
    stato_validazione: "Approvato",
    url_foto_fronte: "f.pdf",
    dipendenti: { cognome, nome: "Mario", reparto: "ATA", classe_concorso: "A027", luogo_nascita: "CREMONA", data_nascita: "1980-01-05" },
    tipi_corso: { nome_corso: "Antincendio", macro_categoria: "Antincendio", livello_specifico: "Base", durata_validita_anni: 5, ore_aggiornamento: 6, ore_minime_legge: 6 },
    ...extra,
  }) as unknown as Attestato;

const righe = filtraScadenze({
  attestati: [att("1", "ROSSI", "2021-01-10"), att("2", "BIANCHI", "2021-03-01", { url_foto_fronte: null })],
  vista: "Scaduti",
  q: "",
  reparto: TUTTI,
  corsoSelezionato: TUTTI,
  sortCol: "scadenza",
  sortDir: "asc",
  oggi: new Date("2026-10-20T12:00:00"),
});

describe("tabellaScadenze", () => {
  it("una riga per riga mostrata, nello stesso ordine, con date in formato italiano", () => {
    const t = tabellaScadenze(righe, { vista: "Scaduti" });
    expect(t.intestazioni).toEqual(["Cognome", "Nome", "classe", "Codice Fiscale", "Nato a", "Nato il", "Reparto", "Corso", "Data corso", "Ancora Base", "Scadenza", "Stato", "File presente", "Note"]);
    expect(t.righe.map((r) => r[0])).toEqual(["ROSSI", "BIANCHI"]);
    expect(t.righe[0]!.slice(1, 6)).toEqual(["Mario", "A027", "CF1", "CREMONA", "05/01/1980"]);
    expect(t.righe[0]![8]).toBe("10/01/2021");
    expect(t.righe[0]![10]).toBe("10/01/2026");
    expect(t.righe[0]![11]).toBe("Scaduto (sanabile con agg.)");
  });
  it("riporta «Manca attestato» tra le note", () => {
    const t = tabellaScadenze(righe, { vista: "Scaduti" });
    expect(t.righe[0]![12]).toBe("Sì");
    expect(t.righe[1]![12]).toBe("No");
    expect(t.righe[0]![13]).toBe("");
    expect(String(t.righe[1]![13])).toContain("Manca attestato");
  });
  it("con un ruolo aggiunge la colonna Ruolo e il nome del ruolo al file", () => {
    const t = tabellaScadenze(righe, { vista: "Scaduti o in scadenza (90 gg)", ruoloNome: "Addetto antincendio" });
    expect(t.intestazioni[7]).toBe("Ruolo");
    expect(t.righe[0]![7]).toBe("Addetto antincendio");
    expect(t.nomeBase).toBe("scadenze-addetto-antincendio-scaduti-o-in-scadenza-90-gg");
  });
  it("senza ruolo il nome del file contiene solo la vista", () => {
    expect(tabellaScadenze(righe, { vista: "Scaduti" }).nomeBase).toBe("scadenze-scaduti");
  });
});
