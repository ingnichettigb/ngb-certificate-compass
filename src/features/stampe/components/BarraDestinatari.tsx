/*
 * File:      BarraDestinatari.tsx
 * Percorso:  src/features/stampe/components/BarraDestinatari.tsx
 * Data creaz: 08/11/2026
 * Revisioni:
 *   rev 1 — 08/11/2026 — Pillole «Tutti / Solo docenti / Solo ATA» con i lavoratori di ciascuna scelta, stile verde brand come le altre barre.
 * rev 2 — 06/12/2026 09:40 — Bottoni e selezioni dal formato unico.
 */
import { Button } from "@/components/ui/button";
import { Users } from "lucide-react";
import { ETICHETTA_PUBBLICO, type Pubblico } from "../stampa-pubblico";

type Props = {
  scelto: Pubblico;
  conteggi: Record<Pubblico, number>;
  onSeleziona: (p: Pubblico) => void;
};

const SCELTE: Pubblico[] = ["tutti", "docenti", "ata"];

export function BarraDestinatari({ scelto, conteggi, onSeleziona }: Props) {
  return (
    <div role="group" aria-label="Chi stampare" className="mb-2 flex flex-wrap items-center gap-1.5 print:hidden">
      <span className="mr-1 flex items-center gap-1 text-xs font-semibold text-foreground/80">
        <Users className="size-3.5 text-emerald-600" /> Stampa per:
      </span>
      {SCELTE.map((p) => (
        <Button
          key={p}
          type="button"
          aria-pressed={scelto === p}
          onClick={() => onSeleziona(p)}
          variant="selezione"
          size="sm"
        >
          <span>{ETICHETTA_PUBBLICO[p]}</span>
          <span className="opacity-80">({conteggi[p]})</span>
        </Button>
      ))}
      {scelto === "tutti" && <span className="text-[11px] text-muted-foreground">Docenti e ATA su pagine separate.</span>}
    </div>
  );
}
