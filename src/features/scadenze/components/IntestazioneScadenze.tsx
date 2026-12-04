/*
 * File:      IntestazioneScadenze.tsx
 * Percorso:  src/features/scadenze/components/IntestazioneScadenze.tsx
 * Revisione: 4 — 04/12/2026 20:35
 * Intestazione della pagina: titolo, numero di risultati e filtri scelti (si vedono anche nella stampa).
 * Rev 2 (2026-11-07): tolta la freccia «Home» (c'è la barra di navigazione).
 * Rev 3 (28/11/2026 09:11): Mostra anche reparto, ruolo e corso scelti (parametro facoltativo «dettaglio»).
 * Rev 4 (04/12/2026 20:35): «vista» è il testo delle spunte scelte (es. «Da formare + Scaduti + Scadenza 60 gg»).
 */
import { AlertTriangle } from "lucide-react";

export function IntestazioneScadenze({ totale, vista, dettaglio }: { totale: number; vista: string; dettaglio?: string }) {
  return (
    <header className="border-b border-border bg-surface">
      <div className="mx-auto flex max-w-[1400px] items-center gap-3 px-5 py-4">
        <span className="grid size-10 place-items-center rounded-xl bg-destructive/10 text-destructive">
          <AlertTriangle className="size-5" />
        </span>
        <div>
          <h1 className="text-lg font-semibold">Scadenze attestati</h1>
          <p className="text-xs text-muted-foreground">
            {totale} risultati · {vista}
            {dettaglio ? ` · ${dettaglio}` : ""}
          </p>
        </div>
      </div>
    </header>
  );
}
