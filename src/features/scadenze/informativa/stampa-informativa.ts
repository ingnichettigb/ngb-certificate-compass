/*
 * File: stampa-informativa.ts
 * Percorso: src/features/scadenze/informativa/stampa-informativa.ts
 * Data creazione: 08/12/2026
 * Revisioni:
 *   rev 1 — 08/12/2026 09:20 — Stampa nominativa con identità Ditta, firma e testo protetto da HTML.
 */
import type { DittaRecord } from "@/lib/api/ditta";
import { COPYRIGHT_STAMPE, nomeDitta, indirizzoDitta, logoDitta } from "@/lib/identita-ditta";

export function escapeHtml(testo: string): string {
  return testo.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c] ?? c);
}
export function htmlInformativa(testo: string, ditta: Partial<DittaRecord>): string {
  const logo = logoDitta(ditta);
  return `<!doctype html><html lang="it"><head><meta charset="utf-8"><title>Nota formativa nominativa</title><style>body{font:14px/1.55 Arial,sans-serif;color:#172524;margin:24mm}header{border-bottom:2px solid #287c72;padding-bottom:12px}img{max-width:180px;max-height:75px}article{white-space:pre-wrap;margin:24px 0}footer{margin-top:32px;font-size:11px}@page{size:A4;margin:10mm}</style></head><body><header>${logo ? `<img src="${logo}" alt="Logo aziendale"><br>` : ""}<strong>${escapeHtml(nomeDitta(ditta))}</strong><div>${escapeHtml(indirizzoDitta(ditta))}</div></header><h1>Nota formativa nominativa</h1><article>${escapeHtml(testo)}</article><p>Data ____________________</p><p>Firma per presa visione ______________________________</p><footer>${COPYRIGHT_STAMPE}</footer></body></html>`;
}
/** La finestra viene aperta dal click: non si perde l'attivazione richiesta dal browser. */
export async function stampaInformativa(testo: string, caricaDitta: () => Promise<DittaRecord>) {
  const finestra = window.open("", "_blank");
  if (!finestra) throw new Error("Consenti l’apertura della finestra di stampa nel browser.");
  try {
    const ditta = await caricaDitta();
    finestra.document.open();
    finestra.document.write(htmlInformativa(testo, ditta));
    finestra.document.close();
    await Promise.all(Array.from(finestra.document.images).map((img) => img.decode().catch(() => {})));
    finestra.focus();
    finestra.print();
  } catch (e) { finestra.close(); throw e; }
}
