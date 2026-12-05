/*
 * File:      BloccoRuoli.tsx
 * Percorso:  src/features/dipendenti/components/BloccoRuoli.tsx
 * Data creazione: non registrata nel file originale
 * Revisioni: Rev 1 — 05/12/2026 08:25 — Due gruppi, prima nomina e modifica per sede.
 * Ruoli e incarichi assegnati al dipendente, con i corsi ancora da svolgere.
 */
import { Checkbox } from "@/components/ui/checkbox";
import { Pencil } from "lucide-react";
import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { aggiornaDataNomina, CHIAVE_ASSEGNAZIONI_RUOLI } from "@/lib/api/ruoli";
import { formatData } from "@/lib/api";
import { getSedi, CHIAVE_SEDI } from "@/lib/api/sedi";
import { chiediDataNomina } from "@/features/nomine/conferma-nomina";
import {
  type Dipendente,
  type AssegnazioneRuolo,
  type Attestato,
  type RuoloSicurezza,
} from "@/lib/api";

export function BloccoRuoli({
  corrente,
  ruoliAttivi,
  assegnazioni,
  ruoliCorrente,
  suoi,
  onSpunta,
}: {
  corrente: Dipendente;
  ruoliAttivi: RuoloSicurezza[];
  assegnazioni: AssegnazioneRuolo[];
  ruoliCorrente: RuoloSicurezza[];
  suoi: Attestato[];
  onSpunta: (ruoloId: string, v: boolean) => void;
}) {
  const qc = useQueryClient();
  const [salvando, setSalvando] = useState(false);
  const { data: sedi = [] } = useQuery({ queryKey: CHIAVE_SEDI, queryFn: getSedi });
  const perLunghezza = [...ruoliAttivi].sort((a, b) => a.nome.length - b.nome.length || a.ordine - b.ordine);
  const corti = new Set(perLunghezza.slice(0, Math.ceil(perLunghezza.length / 2)).map((r) => r.id));
  const gruppi = [ruoliAttivi.filter((r) => corti.has(r.id)), ruoliAttivi.filter((r) => !corti.has(r.id))];
  async function modifica(a: AssegnazioneRuolo, nome: string) {
    const data = await chiediDataNomina(nome, a.data_nomina ?? undefined, true);
    if (!data) return;
    setSalvando(true);
    try {
      await aggiornaDataNomina(a.id, data);
      await qc.invalidateQueries({ queryKey: CHIAVE_ASSEGNAZIONI_RUOLI });
      toast.success("Data prima nomina aggiornata");
    } catch (e) {
      toast.error("Modifica non riuscita", { description: (e as Error).message });
    } finally { setSalvando(false); }
  }
  return (
    <div className="space-y-2 rounded-xl border border-border p-3">
      <h3 className="text-sm font-semibold">Ruoli e incarichi assegnati</h3>
      {ruoliAttivi.length ? (
        <div className="grid gap-4 xl:grid-cols-2">
          {gruppi.map((gruppo, indice) => <div key={indice} className="min-w-0">
            <div className="grid grid-cols-[20px_minmax(0,1fr)_120px] gap-2 border-b border-border pb-2 text-xs font-semibold text-muted-foreground">
              <span aria-label="Spunta" /><span>Incarico</span><span>Data prima nomina</span>
            </div>
          {gruppo.map((r) => {
            const incarichi = assegnazioni.filter((a) => a.dipendente_id === corrente.id && a.ruolo_id === r.id);
            const spuntato =
              r.obbligatorio_tutti ||
              incarichi.length > 0;
            return (
              <div key={r.id} className="grid grid-cols-[20px_minmax(0,1fr)_120px] items-center gap-2 border-b border-border/50 py-2 text-sm">
                <Checkbox
                  id={`incarico-${r.id}`}
                  aria-label={r.nome}
                  checked={spuntato}
                  disabled={r.obbligatorio_tutti || salvando}
                  onCheckedChange={(v) => onSpunta(r.id, v === true)}
                />
                <label htmlFor={`incarico-${r.id}`} className="min-w-0 break-words">{r.nome}
                {r.obbligatorio_tutti && (
                  <span className="text-[10px] text-muted-foreground">(per tutti)</span>
                )}</label>
                <div className="space-y-1">
                  {incarichi.length ? incarichi.map((a) => <div key={a.id}>
                    {incarichi.length > 1 && <div className="text-xs text-muted-foreground">{sedi.find((s) => s.id === a.sede_id)?.nome ?? "Sede"}</div>}
                    <div className="flex items-center justify-between gap-1">
                      <span className="whitespace-nowrap font-mono text-xs">{a.data_nomina ? formatData(a.data_nomina) : "—"}</span>
                      <Button type="button" size="icon" variant="ghost" className="h-7 w-7 shrink-0" disabled={salvando} aria-label={`Modifica data prima nomina ${r.nome}`} data-aiuto="Modifica la data di prima nomina dell’incarico" onClick={() => void modifica(a, r.nome)}><Pencil className="h-3.5 w-3.5" /></Button>
                    </div>
                  </div>) : <span className="text-muted-foreground">—</span>}
                </div>
              </div>
            );
          })}
          </div>)}
        </div>
      ) : (
        <p className="text-xs text-muted-foreground">
          Nessun ruolo: aggiungili da Impostazioni → Ruoli.
        </p>
      )}
      {ruoliCorrente
        .filter(
          (r) =>
            r.macro_categoria &&
            !suoi.some((a) => a.tipi_corso?.macro_categoria === r.macro_categoria),
        )
        .map((r) => (
          <p
            key={r.id}
            className="rounded-lg border border-destructive/30 bg-destructive/10 px-2 py-1 text-xs text-destructive"
          >
            Da svolgere: corso {r.macro_categoria} per il ruolo {r.nome}
          </p>
        ))}
    </div>
  );
}
