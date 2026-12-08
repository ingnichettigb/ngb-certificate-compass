/*
 * File: informativa.test.ts
 * Percorso: src/features/scadenze/informativa/informativa.test.ts
 * Data creazione: 08/12/2026
 * Revisioni:
 *   rev 1 — 08/12/2026 09:30 — Ritardo Primo Soccorso, soglia decennale, evidenza valida e documento candidato.
 */
import { describe, expect, it } from "vitest";
import type { Attestato, TipoCorso } from "@/lib/api";
import { verificaAggiornamento } from "./verifica-aggiornamento";
import { costruisciRighe } from "../raggruppa";
import { calcolaRighe, cella, FILTRI_INIZIALI } from "@/features/stampe/dati-stampa";

const corso = (livello: string) => ({ id: livello, codice: livello === "Base" ? "PSO-GAB-12" : "PSO-AGG-04", nome_corso: "Primo Soccorso", macro_categoria: "Primo Soccorso", livello_specifico: livello, durata_validita_anni: 3, ore_minime_legge: livello === "Base" ? 12 : 4, ore_aggiornamento: 4, tolleranza_ritardo_mesi: 4 }) as unknown as TipoCorso;
const att = (id: string, data: string, livello = "Base") => ({ id, dipendente_id: "d1", codice_fiscale: "RSSMRA80A01H501U", data_corso: data, data_scadenza_calcolata: null, tipo_corso_id: livello, tipi_corso: corso(livello), ore_dichiarate: livello === "Base" ? 12 : 4, stato_validazione: "Approvato", url_foto_fronte: "test.pdf", dipendenti: { id: "d1", cognome: "ROSSI", nome: "MARIO", codice_fiscale: "RSSMRA80A01H501U", stato_lavoratore: "in_forza" } }) as unknown as Attestato;
const oggi = new Date(2026, 11, 8, 12);

describe("Primo Soccorso: decide l’ente, non il solo ritardo", () => {
  it("dopo più di due anni dalla scadenza non impone il base", () => {
    const r = costruisciRighe([att("b", "2020-01-10")], oggi)[0]!;
    expect(r.ciclo.stato).toBe("scaduto_sanabile");
    expect(r.ciclo.richiedeNuovoCorsoBase).toBe(false);
    expect(r.ciclo.limiteRecupero).toBeNull();
  });
  it("conteggia un aggiornamento tardivo anche oltre due anni", () => {
    const r = costruisciRighe([att("b", "2020-01-10"), att("u", "2025-06-01", "Aggiornamento")], new Date(2025, 6, 1))[0]!;
    expect(r.ciclo.stato).toBe("valido");
    // Ciclo ordinario 2023–2026 completato: termine successivo 2029, ancora 10 gennaio invariata.
    expect(r.ciclo.scadenzaEffettiva).toBe("2029-01-10");
    expect(r.ciclo.richiedeNuovoCorsoBase).toBe(false);
  });
  it("nelle stampe non impone il base a un Primo Soccorso semplicemente scaduto", () => {
    const righe = calcolaRighe([att("b", "2020-01-10")], { ...FILTRI_INIZIALI, modello: "registro", senzaFinestra: true }, oggi);
    expect(righe).toHaveLength(1);
    expect(righe[0]!.daRifareBase).toBe(false);
    expect(cella(righe[0]!, "stato")).toBe("Scaduto da aggiornare");
  });
});

describe("controllo decennale prima del documento candidato", () => {
  it("oltre dieci anni senza evidenze valide segnala la posizione", () => {
    expect(verificaAggiornamento([att("b", "2014-01-10")], corso("Aggiornamento"), "", "2026-12-08")?.ciclo.stato).toBe("decaduto");
  });
  it("dieci anni esatti non sono oltre dieci anni", () => {
    expect(verificaAggiornamento([att("b", "2016-12-08")], corso("Aggiornamento"), "", "2026-12-08")?.ciclo.stato).toBe("scaduto_sanabile");
  });
  it("un aggiornamento valido recente mantiene il credito anche con base più vecchio", () => {
    expect(verificaAggiornamento([att("b", "2014-01-10"), att("u", "2020-01-10", "Aggiornamento")], corso("Aggiornamento"), "", "2026-12-08")?.ciclo.stato).toBe("scaduto_sanabile");
  });
  it("esclude il documento che si sta verificando", () => {
    const r = verificaAggiornamento([att("b", "2014-01-10"), att("u", "2020-01-10", "Aggiornamento")], corso("Aggiornamento"), "u", "2026-12-08");
    expect(r?.ciclo.stato).toBe("decaduto");
  });
  it("valuta alla data del corso storico, non alla data attuale", () => {
    expect(verificaAggiornamento([att("b", "2014-01-10")], corso("Aggiornamento"), "", "2018-01-10", oggi)?.ciclo.stato).toBe("scaduto_sanabile");
  });
  it("un nuovo base successivo non sana il documento storico in verifica", () => {
    expect(verificaAggiornamento([att("b", "2014-01-10"), att("b2", "2026-01-10")], corso("Aggiornamento"), "", "2025-01-11")?.ciclo.stato).toBe("decaduto");
  });
  it("non dichiara una decadenza senza evidenza formativa", () => {
    expect(verificaAggiornamento([], corso("Aggiornamento"), "", "2026-12-08")).toBeUndefined();
  });
  it("non controlla un nuovo corso base come se fosse aggiornamento", () => {
    expect(verificaAggiornamento([att("b", "2014-01-10")], corso("Base"), "", "2026-12-08")).toBeUndefined();
  });
  it("nelle stampe conserva la segnalazione del ciclo decennale", () => {
    const righe = calcolaRighe([att("b", "2014-01-10")], { ...FILTRI_INIZIALI, modello: "registro", senzaFinestra: true }, oggi);
    expect(righe[0]!.daRifareBase).toBe(true);
  });
});
