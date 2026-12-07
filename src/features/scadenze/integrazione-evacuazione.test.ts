/*
 * File:      integrazione-evacuazione.test.ts
 * Percorso:  src/features/scadenze/integrazione-evacuazione.test.ts
 * Data creazione: 2026-12-07
 * Revisioni:
 * - Rev 1 (2026-12-07 11:05): Evacuazione conteggiata solo se mancano ore all'aggiornamento Lavoratori.
 */
import { describe, expect, it, vi } from "vitest";

vi.mock("@/integrations/supabase/client", () => ({ supabase: {} }));

import type { Attestato } from "@/lib/api";
import { costruisciRighe } from "./raggruppa";

function att(id: string, codice: string, macro: string, livello: string, data: string, ore: number): Attestato {
  return {
    id, dipendente_id: "barbieri", tipo_corso_id: codice, data_corso: data, ore_dichiarate: ore,
    stato_validazione: "Approvato",
    tipi_corso: {
      id: codice, codice, nome_corso: codice, macro_categoria: macro, livello_specifico: livello,
      durata_validita_anni: 5, ore_aggiornamento: codice.startsWith("SIC") ? 6 : 2, ore_minime_legge: ore,
    },
  } as unknown as Attestato;
}

const oggi = new Date("2026-12-07T12:00:00Z");
const agg2019 = att("a1", "SIC-AGG-06", "Sicurezza Lavoratori", "Aggiornamento", "2019-02-12", 6);
const agg2024 = att("a2", "SIC-AGG-06", "Sicurezza Lavoratori", "Aggiornamento", "2024-10-31", 4);
const evac = att("e1", "EME-EVA-02", "Emergenze", "Base", "2024-11-15", 2);

const rigaLav = (lista: Attestato[]) => costruisciRighe(lista, oggi).find((r) => r.chiave.includes("Sicurezza Lavoratori"));

describe("integrazione Evacuazione nell'aggiornamento Lavoratori", () => {
  it("4 ore di aggiornamento + 2 ore di evacuazione chiudono il monte ore con nota", () => {
    const r = rigaLav([agg2019, agg2024, evac]);
    expect(r?.ciclo.oreAccumulate).toBe(0);
    expect(r?.ciclo.stato).not.toBe("scaduto_sanabile");
    expect(r?.notaIntegrazione).toContain("EME-EVA-02");
  });

  it("con 6 ore di aggiornamento l'evacuazione non viene conteggiata", () => {
    const pieno = att("a3", "SIC-AGG-06", "Sicurezza Lavoratori", "Aggiornamento", "2024-10-31", 6);
    const r = rigaLav([agg2019, pieno, evac]);
    expect(r?.notaIntegrazione).toBeUndefined();
  });

  it("senza evacuazione restano le ore parziali", () => {
    const r = rigaLav([agg2019, agg2024]);
    expect(r?.ciclo.oreAccumulate).toBe(4);
    expect(r?.notaIntegrazione).toBeUndefined();
  });

  it("il corso di evacuazione resta valido anche per il proprio ruolo", () => {
    const righe = costruisciRighe([agg2019, agg2024, evac], oggi);
    expect(righe.some((r) => r.chiave.includes("Emergenze"))).toBe(true);
  });
});
