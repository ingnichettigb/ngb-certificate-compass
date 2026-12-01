/*
 * File:          nome-file-validazione.test.ts
 * Percorso:      src/features/hr/nome-file-validazione.test.ts
 * Data creazione: 2026-12-01
 * Revisioni:
 *   - Rev 1 (2026-12-01 16:20): Convenzione unica «CODICE - AAAA-MM_COGNOME_NOME_CF_CORSO.est».
 */
import { describe, expect, it } from "vitest";
import type { Attestato, TipoCorso } from "@/lib/api";
import { generaNomeFileRinominato } from "./nome-file-validazione";

const att = {
  data_corso: "2022-03-24",
  codice_fiscale: "GRNGLI88H20D150W",
  url_foto_fronte: "GRNGLI88H20D150W/1796133245611-fronte.jpg",
  url_foto_retro: null,
  dipendenti: { cognome: "Guernelli", nome: "Giulio", codice_fiscale: "GRNGLI88H20D150W" },
} as unknown as Attestato;
const corso = { codice: "PSO-BCB-12", nome_corso: "Primo Soccorso Gruppo B/C Base" } as TipoCorso;

describe("nome file in validazione HR", () => {
  it("segue la convenzione dell'archivio e conserva l'estensione della foto", () => {
    expect(generaNomeFileRinominato(att, corso)).toBe(
      "PSO-BCB-12 - 2022-03_GUERNELLI_GIULIO_GRNGLI88H20D150W_Primo_Soccorso_Gruppo_B_C_Base.jpg",
    );
  });
  it("usa la data corretta in validazione e l'estensione pdf del file indicato", () => {
    expect(generaNomeFileRinominato(att, corso, "2025-12-18", "x/doc.PDF")).toBe(
      "PSO-BCB-12 - 2025-12_GUERNELLI_GIULIO_GRNGLI88H20D150W_Primo_Soccorso_Gruppo_B_C_Base.pdf",
    );
  });
});
