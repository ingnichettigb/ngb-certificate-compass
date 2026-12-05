/*
 * File: date-nomina.test.ts
 * Percorso: src/features/nomine/date-nomina.test.ts
 * Data creazione: 05/12/2026 08:27
 * Revisioni: Rev 1 — 05/12/2026 08:27 — Regole concordate per prima nomina e termini.
 */
import { describe, expect, it } from "vitest";
import { dataSpunta, primaNominaPregressa, termineFormazione, dataIsoValida } from "./date-nomina";
describe("prima nomina", () => {
  it("prima di settembre usa il 1 settembre dell'anno precedente e il base più vecchio", () => {
    expect(primaNominaPregressa(["2025-10-03", "2022-03-21"], 2026)).toBe("2021-09-01");
  });
  it("da settembre usa il 1 settembre dello stesso anno", () => {
    expect(primaNominaPregressa(["2023-12-11", "2023-09-01"], 2026)).toBe("2023-09-01");
  });
  it("senza base pregresso usa il 1 settembre dell'anno corrente", () => {
    expect(primaNominaPregressa([], 2026)).toBe("2026-09-01");
  });
  it("propone il giorno della spunta per il nuovo incarico", () => {
    expect(dataSpunta(new Date(2026, 11, 5, 10))).toBe("2026-12-05");
  });
  it("il termine è 60 giorni dalla nomina", () => {
    expect(termineFormazione("2026-09-01")).toBe("2026-10-31");
  });
  it("senza data valida non inventa una scadenza", () => {
    expect(termineFormazione(null)).toBeNull();
    expect(dataIsoValida("2026-02-30")).toBeNull();
  });
});