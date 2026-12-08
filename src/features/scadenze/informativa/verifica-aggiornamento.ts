/*
 * File: verifica-aggiornamento.ts
 * Percorso: src/features/scadenze/informativa/verifica-aggiornamento.ts
 * Data creazione: 08/12/2026
 * Revisioni:
 *   rev 1 — 08/12/2026 09:25 — Verifica del ciclo prima del documento candidato, alla data del corso.
 */
import { statoRegistrato, type Attestato } from "@/lib/api/attestati";
import type { TipoCorso } from "@/lib/api/tipi-corso";
import { chiaveGruppo, costruisciRighe } from "../raggruppa";
import type { RigaScadenzaDati } from "../types";

export function verificaAggiornamento(storico: Attestato[], corso: TipoCorso, esclusoId: string, dataCorso: string, oggi = new Date()): RigaScadenzaDati | undefined {
  if (corso.livello_specifico?.toLowerCase() !== "aggiornamento") return undefined;
  const data = /^\d{4}-\d{2}-\d{2}$/.test(dataCorso) ? new Date(`${dataCorso}T12:00:00`) : oggi;
  if (Number.isNaN(data.getTime())) return undefined;
  const dataLimite = `${data.getFullYear()}-${String(data.getMonth() + 1).padStart(2, "0")}-${String(data.getDate()).padStart(2, "0")}`;
  const ammessi = storico.filter((a) => a.id !== esclusoId && statoRegistrato(a.stato_validazione) && (a.data_corso ?? "").slice(0, 10) <= dataLimite);
  const righe = costruisciRighe(ammessi, data);
  return righe.find((r) => chiaveGruppo({ ...r.attestato, tipi_corso: corso, tipo_corso_id: corso.id }) === r.chiave);
}
