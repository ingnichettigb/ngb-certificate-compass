/*
 * File:      selezione-periodo.test.ts
 * Percorso:  src/features/scadenze/selezione-periodo.test.ts
 * Data creazione: 04/12/2026 20:35
 * Revisioni:
 * - Rev 1 (04/12/2026 20:35): Test delle spunte cumulative e delle soglie progressive.
 */
import { describe, expect, it } from "vitest";
import { cambiaPeriodo, cambiaTutti, corrispondeSelezione, TUTTI_PERIODI } from "./selezione-periodo";
import type { PosizioneCiclo } from "./types";

const ciclo = (stato: PosizioneCiclo["stato"], giorni: number | null) =>
  ({ stato, giorniAllaScadenza: giorni }) as unknown as PosizioneCiclo;

describe("soglie progressive", () => {
  it("1 anno accende anche 90 e 60 gg", () => {
    expect(cambiaPeriodo([], "365", true)).toEqual(["60", "90", "365"]);
  });
  it("90 gg accende anche 60 gg", () => {
    expect(cambiaPeriodo(["scaduti"], "90", true)).toEqual(["scaduti", "60", "90"]);
  });
  it("spegnere 60 gg spegne anche 90 gg e 1 anno", () => {
    expect(cambiaPeriodo(TUTTI_PERIODI, "60", false)).toEqual(["da_formare", "scaduti"]);
  });
  it("la spunta principale accende tutto e, se tutto è acceso, spegne tutto", () => {
    expect(cambiaTutti(["scaduti"])).toEqual(TUTTI_PERIODI);
    expect(cambiaTutti(TUTTI_PERIODI)).toEqual([]);
  });
});

describe("corrispondeSelezione", () => {
  it("Da formare mostra chi non ha attestati", () => {
    expect(corrispondeSelezione(ciclo("da_formare", null), ["da_formare"])).toBe(true);
    expect(corrispondeSelezione(ciclo("da_formare", null), ["scaduti", "60"])).toBe(false);
  });
  it("Scaduti comprende i decaduti", () => {
    expect(corrispondeSelezione(ciclo("scaduto_sanabile", -5), ["scaduti"])).toBe(true);
    expect(corrispondeSelezione(ciclo("decaduto", -900), ["scaduti"])).toBe(true);
  });
  it("60 gg esclude chi scade a 75 giorni, 90 gg lo include", () => {
    expect(corrispondeSelezione(ciclo("in_scadenza", 75), ["60"])).toBe(false);
    expect(corrispondeSelezione(ciclo("in_scadenza", 75), ["60", "90"])).toBe(true);
  });
  it("1 anno include chi scade a 300 giorni ma non gli scaduti se Scaduti è spento", () => {
    expect(corrispondeSelezione(ciclo("valido", 300), ["60", "90", "365"])).toBe(true);
    expect(corrispondeSelezione(ciclo("scaduto_sanabile", -1), ["60", "90", "365"])).toBe(false);
  });
});
