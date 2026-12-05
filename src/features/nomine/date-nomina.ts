/*
 * File: date-nomina.ts
 * Percorso: src/features/nomine/date-nomina.ts
 * Data creazione: 05/12/2026 08:23
 * Revisioni: Rev 1 — 05/12/2026 08:23 — Date civili per prima nomina e termini.
 */
export function dataIsoValida(data: string | null | undefined): string | null {
  if (!data || !/^\d{4}-\d{2}-\d{2}$/.test(data)) return null;
  const d = new Date(`${data}T12:00:00Z`);
  return Number.isFinite(d.getTime()) && d.toISOString().slice(0, 10) === data ? data : null;
}

export function dataSpunta(oggi = new Date()): string {
  return `${oggi.getFullYear()}-${String(oggi.getMonth() + 1).padStart(2, "0")}-${String(oggi.getDate()).padStart(2, "0")}`;
}

export function primaNominaPregressa(dateCorsiBase: string[], anno: number): string {
  const prima = dateCorsiBase.map(dataIsoValida).filter((d): d is string => d !== null).sort()[0];
  if (!prima) return `${anno}-09-01`;
  const annoCorso = Number(prima.slice(0, 4));
  return `${prima.slice(5) < "09-01" ? annoCorso - 1 : annoCorso}-09-01`;
}

export function termineFormazione(data: string | null | undefined): string | null {
  const valida = dataIsoValida(data);
  if (!valida) return null;
  const termine = new Date(`${valida}T12:00:00Z`);
  termine.setUTCDate(termine.getUTCDate() + 60);
  return termine.toISOString().slice(0, 10);
}