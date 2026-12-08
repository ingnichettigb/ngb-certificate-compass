/*
 * File: InformativaFormazione.tsx
 * Percorso: src/features/scadenze/informativa/InformativaFormazione.tsx
 * Data creazione: 08/12/2026
 * Revisioni:
 *   rev 1 — 08/12/2026 09:20 — Informativa interattiva con mouse, tastiera e tocco; copia e stampa nominativa.
 */
import { useRef, useState, useEffect } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Popover, PopoverTrigger, PopoverContent } from "@/components/ui/popover";
import { getDitta } from "@/lib/api/ditta";
import type { RigaScadenzaDati } from "../types";
import { testoInformativa, FONTE_ACCORDO, type TipoInformativa } from "./testi-informativa";
import { stampaInformativa } from "./stampa-informativa";

export function InformativaFormazione({ riga, tipo }: { riga: RigaScadenzaDati; tipo: TipoInformativa }) {
  const [aperto, setAperto] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const testo = testoInformativa(riga, tipo);
  const nome = `${riga.attestato.dipendenti?.cognome ?? ""} ${riga.attestato.dipendenti?.nome ?? ""}`.trim();
  const titolo = tipo === "decadenza" ? "Informativa decadenza decennale" : "Valutazione ente Primo Soccorso";
  const entra = () => { clearTimeout(timer.current); setAperto(true); };
  const esci = () => { timer.current = setTimeout(() => setAperto(false), 300); };
  useEffect(() => () => clearTimeout(timer.current), []);

  return <Popover open={aperto} onOpenChange={setAperto}>
    <PopoverTrigger asChild>
      <Button type="button" size="sm" variant="outline" className="mt-1 h-auto whitespace-normal text-xs print:hidden" data-aiuto-off
        aria-label={`${titolo}: ${nome}`} onMouseEnter={entra} onMouseLeave={esci}
        onClick={(e) => e.stopPropagation()}>{titolo}</Button>
    </PopoverTrigger>
    <PopoverContent aria-label={`${titolo}: ${nome}`} className="w-[min(34rem,calc(100vw-2rem))] max-h-[80vh] overflow-y-auto"
      onMouseEnter={entra} onMouseLeave={esci} onOpenAutoFocus={(e) => e.preventDefault()}
      onClick={(e) => e.stopPropagation()} data-aiuto-off>
      <h3 className="font-semibold">{titolo}</h3>
      <p className="mt-2 whitespace-pre-line text-sm">{testo}</p>
      {tipo === "decadenza" && <a className="mt-2 inline-block text-sm text-primary underline" href={FONTE_ACCORDO} target="_blank" rel="noreferrer">Consulta il testo ufficiale (pagina 82)</a>}
      <div className="mt-3 flex flex-wrap gap-2">
        <Button type="button" size="sm" onClick={() => void stampaInformativa(testo, getDitta).catch((e: unknown) => toast.error(e instanceof Error ? e.message : "Stampa non riuscita"))}>Stampa nota</Button>
        <Button type="button" size="sm" variant="outline" onClick={() => void navigator.clipboard.writeText(testo).then(() => toast.success("Testo copiato"), () => toast.error("Copia non riuscita: seleziona il testo della nota"))}>Copia testo</Button>
      </div>
    </PopoverContent>
  </Popover>;
}
