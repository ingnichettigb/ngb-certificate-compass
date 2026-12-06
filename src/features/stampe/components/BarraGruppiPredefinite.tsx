/*
 * File:      BarraGruppiPredefinite.tsx
 * Percorso:  src/features/stampe/components/BarraGruppiPredefinite.tsx
 * Data creaz: 08/11/2026
 * Revisioni:
 *   rev 2 — 09/11/2026 20:00 — Etichette facoltative («Squadra» / «Tutte le squadre») per l'Organigramma.
 *   rev 1 — 08/11/2026 14:40 — Barra orizzontale a pillole: «Tutti i gruppi» o selezione rapida di un gruppo (Preposti, Antincendio, Primo soccorso, Defibrillatore, Evacuazione, Privacy, Sicurezza lavoratori), con stile verde brand.
 * rev 3 — 06/12/2026 09:40 — Bottoni e selezioni dal formato unico.
 */
import { Button } from "@/components/ui/button";
import { Layers } from "lucide-react";
import type { InfoGruppo } from "../stampa-gruppi";

type Props = {
  gruppi: InfoGruppo[];
  totaleLavoratori: number;
  gruppoScelto: string | null;
  onSeleziona: (gruppo: string | null) => void;
  /** Testo davanti alle pillole (predefinito «Gruppo») e della pillola «Tutti» (predefinito «Tutti i gruppi»). */
  etichetta?: string;
  etichettaTutti?: string;
};

export function BarraGruppiPredefinite({
  gruppi,
  totaleLavoratori,
  gruppoScelto,
  onSeleziona,
  etichetta = "Gruppo",
  etichettaTutti = "Tutti i gruppi",
}: Props) {
  if (!gruppi.length) return null;

  return (
    <div className="mb-2 flex flex-wrap items-center gap-1.5 print:hidden">
      <span className="flex items-center gap-1 text-xs font-semibold text-foreground/80 mr-1">
        <Layers className="size-3.5 text-emerald-600" /> {etichetta}:
      </span>

      {/* Pillola Tutti */}
      <Button
        type="button"
        aria-pressed={gruppoScelto === null}
        onClick={() => onSeleziona(null)}
        variant="selezione"
        size="sm"
      >
        <span>{etichettaTutti}</span>
        <span className="opacity-80">({totaleLavoratori})</span>
      </Button>

      {/* Pillole per singolo gruppo */}
      {gruppi.map((g) => {
        const selezionata = gruppoScelto === g.nome;
        return (
          <Button
            key={g.nome}
            type="button"
            aria-pressed={selezionata}
            onClick={() => onSeleziona(selezionata ? null : g.nome)}
            variant="selezione"
        size="sm"
          >
            <span>{g.nome}</span>
            <span className="opacity-80">({g.conteggio})</span>
          </Button>
        );
      })}
    </div>
  );
}
