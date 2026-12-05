/*
 * File: elementi-organigramma-a3.tsx
 * Percorso: src/features/stampe/components/elementi-organigramma-a3.tsx
 * Data creazione: 05/12/2026 08:26
 * Revisioni: Rev 1 — 05/12/2026 08:26 — Elementi A3 estratti senza cambiare la tavola.
 */
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import type { BloccoOrganigramma, NomeBlocco } from "../organigramma-a3";
/** Area utile A3 orizzontale con margine 8 mm: 420−16 = 404 mm di larghezza, 297−16 = 281 mm di altezza. */
export const AREA_A3_MM = { larghezza: 404, altezza: 281 };
export const PX_PER_MM = 96 / 25.4;

export const STILE_A3 = `
  .tavola-a3 { width: 420mm; min-height: 297mm; }
  @media print {
    @page { size: A3 landscape; margin: 8mm; }
    html, body { height: auto !important; background: #fff !important; }
    .tavola-a3 {
      width: ${AREA_A3_MM.larghezza}mm !important;
      height: ${AREA_A3_MM.altezza}mm !important;
      min-height: 0 !important;
      margin: 0 !important;
      padding: 0 !important;
      overflow: hidden !important;
      box-sizing: border-box;
      break-inside: avoid; break-after: avoid; page-break-after: avoid;
      -webkit-print-color-adjust: exact; print-color-adjust: exact;
    }
    .tavola-a3-interno {
      transform: scale(var(--adatta, 1));
      transform-origin: top left;
      width: calc(${AREA_A3_MM.larghezza}mm / var(--adatta, 1));
    }
    .tavola-a3 .riquadro-a3 { padding: 1mm 1.5mm !important; }
    .tavola-a3 li { line-height: 1.15 !important; }
  }
`;

/** Bottone di scelta attivo: verde scuro con testo bianco (come i pulsanti del pannello filtri). */
export const ATTIVO = "border-emerald-950 bg-emerald-800 text-white shadow-md hover:border-emerald-950 hover:bg-emerald-900 hover:text-white active:bg-emerald-950 dark:bg-emerald-700";

/** Titolo apribile «Voci aggiuntive»: stile pulsanti verdi (sfondo verdino, bordo verde elettrico). */
export const TITOLO_VERDE =
  "cursor-pointer rounded-lg border-2 border-emerald-500 bg-emerald-50 px-3 py-2 text-sm font-semibold text-emerald-950 shadow-sm transition-all hover:border-emerald-600 hover:bg-emerald-100 dark:border-emerald-400 dark:bg-emerald-950/40 dark:text-emerald-100";

export function Suggerimento({ testo, children, lato = "bottom" }: { testo: string; children: React.ReactNode; lato?: "top" | "bottom" | "left" | "right" }) {
  return (
    <Tooltip>
      <TooltipTrigger asChild>{children}</TooltipTrigger>
      <TooltipContent side={lato} className="max-w-xs text-xs leading-snug">{testo}</TooltipContent>
    </Tooltip>
  );
}

const SUGG_SQUADRA = "Nominativi presi dagli incarichi assegnati ai lavoratori. L'asterisco indica chi è da formare (nessun attestato valido per l'incarico).";
export const SUGG_DITTA = "Dato preso dall'anagrafica Ditta: si modifica da lì.";
export const SUGG_VOCE = "Voce libera o ruolo dell'organigramma: titolo e nominativi si modificano da «Voci aggiuntive», in alto.";

export const annoScolastico = (d = new Date()) => {
  const y = d.getMonth() >= 8 ? d.getFullYear() : d.getFullYear() - 1;
  return `${y}-${y + 1}`;
};

function Nomi({ elenco }: { elenco: NomeBlocco[] }) {
  return (
    <>
      {elenco.map((n, i) => (
        <li key={`${n.testo}-${i}`} className="leading-tight" style={{ breakInside: "avoid" }}>{n.testo}{n.daFormare && <b> *</b>}</li>
      ))}
    </>
  );
}

export function Riquadro({ b, colonne = 1, className = "" }: { b: BloccoOrganigramma; colonne?: 1 | 2; className?: string }) {
  const vuoto = !b.ata.length && !b.docenti.length;
  return (
    <Suggerimento testo={SUGG_SQUADRA}>
      <section className={`riquadro-a3 border border-foreground p-1.5 ${className}`} style={{ breakInside: "avoid" }}>
        <h3 className="mb-1 text-[13px] font-bold uppercase">{b.titolo}</h3>
        <ul className="text-[12px]" style={{ columnCount: colonne, columnGap: "4mm" }}>
          <Nomi elenco={b.ata} />
          {colonne === 1 && b.ata.length > 0 && b.docenti.length > 0 && <li className="h-2" aria-hidden />}
          <Nomi elenco={b.docenti.map((n) => ({ ...n, testo: `Prof. ${n.testo}` }))} />
          {vuoto && <li className="italic text-muted-foreground">Nessun incarico assegnato</li>}
        </ul>
      </section>
    </Suggerimento>
  );
}

export function Figura({ etichetta, valore }: { etichetta: string; valore: string | null | undefined }) {
  return (
    <Suggerimento testo={SUGG_DITTA}>
      <div className="border border-foreground px-2 py-1 text-[13px]">
        <b>{etichetta}</b> {valore || "—"}
      </div>
    </Suggerimento>
  );
}

