/*
 * File: conferma-nomina.test.tsx
 * Percorso: src/features/nomine/conferma-nomina.test.tsx
 * Data creazione: 05/12/2026 08:28
 * Revisioni: Rev 1 — 05/12/2026 08:28 — Conferma, annullamento e conservazione della nomina.
 */
import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
const api = vi.hoisted(() => ({ getAssegnazioniRuoli: vi.fn(), getRuoliSicurezza: vi.fn(), impostaRuoloDipendente: vi.fn() }));
vi.mock("@/lib/api/ruoli", () => api);
import { DialogDataNomina } from "./DialogDataNomina";
import { impostaRuoloConConferma } from "./conferma-nomina";
afterEach(() => { cleanup(); vi.clearAllMocks(); });
describe("conferma prima nomina", () => {
  function prepara() {
    api.getAssegnazioniRuoli.mockResolvedValue([]);
    api.getRuoliSicurezza.mockResolvedValue([{ id: "preposto", nome: "Preposto" }]);
    api.impostaRuoloDipendente.mockResolvedValue(undefined);
    render(<DialogDataNomina />);
  }
  it("la data proposta è modificabile prima di assegnare l'incarico", async () => {
    prepara();
    const salvataggio = impostaRuoloConConferma("lavoratore", "preposto", true);
    const campo = await screen.findByLabelText("Data prima nomina");
    fireEvent.change(campo, { target: { value: "2026-09-01" } });
    fireEvent.click(screen.getByRole("button", { name: "Conferma nomina" }));
    await salvataggio;
    expect(api.impostaRuoloDipendente).toHaveBeenCalledWith("lavoratore", "preposto", true, undefined, "2026-09-01");
  });
  it("annullare non assegna il ruolo e non salva una data", async () => {
    prepara();
    const esito = impostaRuoloConConferma("lavoratore", "preposto", true).catch(() => "annullato");
    await screen.findByLabelText("Data prima nomina");
    fireEvent.click(screen.getByRole("button", { name: "Annulla" }));
    expect(await esito).toBe("annullato");
    expect(api.impostaRuoloDipendente).not.toHaveBeenCalled();
  });
  it("un incarico già presente conserva la sua prima nomina", async () => {
    prepara();
    api.getAssegnazioniRuoli.mockResolvedValue([{ dipendente_id: "lavoratore", ruolo_id: "preposto", data_nomina: "2021-09-01" }]);
    await impostaRuoloConConferma("lavoratore", "preposto", true);
    await waitFor(() => expect(api.impostaRuoloDipendente).not.toHaveBeenCalled());
    expect(screen.queryByLabelText("Data prima nomina")).toBeNull();
  });
});