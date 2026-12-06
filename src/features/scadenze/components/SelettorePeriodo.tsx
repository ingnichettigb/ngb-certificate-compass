/*
 * File:      SelettorePeriodo.tsx
 * Percorso:  src/features/scadenze/components/SelettorePeriodo.tsx
 * Data creazione: 04/12/2026 20:35
 * Revisioni:
 * - Rev 2 (06/12/2026 09:40): Criteri selezionati con formato comune.
 * - Rev 1 (04/12/2026 20:35): Selettore periodo a spunte cumulative: spunta «Tutti» a sinistra in cima, poi Da formare, Scaduti,
 *   Scadenza 60 gg, 90 gg, 1 anno (soglie progressive). Riutilizzabile da ogni schermata che filtra per scadenza.
 */
import { CalendarClock, ChevronDown } from "lucide-react";
import { STILE_FILTRO_SPUNTA } from "@/components/ui/stile-bottoni";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { PERIODI_SCADENZA, etichettaSelezione, type PeriodoScadenza } from "../types";
import { cambiaPeriodo, cambiaTutti } from "../selezione-periodo";

export function SelettorePeriodo({
  selezione,
  onChange,
}: {
  selezione: PeriodoScadenza[];
  onChange: (v: PeriodoScadenza[]) => void;
}) {
  const tutte = selezione.length === PERIODI_SCADENZA.length;
  const statoTutte = tutte ? true : selezione.length > 0 ? "indeterminate" : false;
  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button type="button" variant="outline" className="h-9 max-w-[320px] justify-between gap-2 font-normal" aria-label="Periodo di scadenza">
          <CalendarClock className="size-4 shrink-0" />
          <span className="min-w-0 truncate">{etichettaSelezione(selezione)}</span>
          <ChevronDown className="size-4 shrink-0 opacity-60" />
        </Button>
      </PopoverTrigger>
      <PopoverContent align="start" className="w-72 p-2">
        <label className={`flex cursor-pointer items-center gap-2 px-2 py-2 text-sm ${STILE_FILTRO_SPUNTA}`}>
          <Checkbox checked={statoTutte} onCheckedChange={() => onChange(cambiaTutti(selezione))} aria-label="Tutti i periodi" />
          Tutti i periodi
        </label>
        <div className="my-1 border-t border-border" />
        {PERIODI_SCADENZA.map((p) => (
          <label key={p.valore} data-aiuto={p.aiuto} className={`my-1 flex cursor-pointer items-center gap-2 px-2 py-1.5 text-sm ${STILE_FILTRO_SPUNTA}`}>
            <Checkbox
              checked={selezione.includes(p.valore)}
              onCheckedChange={(v) => onChange(cambiaPeriodo(selezione, p.valore, v === true))}
              aria-label={p.etichetta}
            />
            {p.etichetta}
          </label>
        ))}
      </PopoverContent>
    </Popover>
  );
}
