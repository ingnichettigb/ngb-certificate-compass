/*
 * File: conferma-nomina.ts
 * Percorso: src/features/nomine/conferma-nomina.ts
 * Data creazione: 05/12/2026 08:24
 * Revisioni: Rev 1 — 05/12/2026 08:24 — Conferma condivisa per assegnazioni interattive.
 */
import { getAssegnazioniRuoli, getRuoliSicurezza, impostaRuoloDipendente } from "@/lib/api/ruoli";
import { dataSpunta } from "./date-nomina";

export interface RichiestaNomina {
  nome: string;
  data: string;
  modifica: boolean;
  risolvi: (data: string | null) => void;
}
let mostra: ((richiesta: RichiestaNomina) => void) | null = null;
export function registraDialogNomina(handler: (richiesta: RichiestaNomina) => void) {
  mostra = handler;
  return () => { if (mostra === handler) mostra = null; };
}
export function chiediDataNomina(nome: string, data = dataSpunta(), modifica = false): Promise<string | null> {
  return new Promise((risolvi) => {
    if (!mostra) { risolvi(null); return; }
    mostra({ nome, data, modifica, risolvi });
  });
}
export async function impostaRuoloConConferma(dipendenteId: string, ruoloId: string, assegnato: boolean, sedeId?: string) {
  if (!assegnato) return impostaRuoloDipendente(dipendenteId, ruoloId, false, sedeId);
  const [assegnazioni, ruoli] = await Promise.all([getAssegnazioniRuoli(), getRuoliSicurezza()]);
  const esistente = assegnazioni.find((a) => a.dipendente_id === dipendenteId && a.ruolo_id === ruoloId && (!sedeId || a.sede_id === sedeId));
  if (esistente) return;
  const data = await chiediDataNomina(ruoli.find((r) => r.id === ruoloId)?.nome ?? "Incarico");
  if (!data) throw new Error("Assegnazione annullata: nessun incarico modificato");
  await impostaRuoloDipendente(dipendenteId, ruoloId, true, sedeId, data);
}