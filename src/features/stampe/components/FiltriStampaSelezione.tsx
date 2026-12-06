/*
 * File: FiltriStampaSelezione.tsx
 * Percorso: src/features/stampe/components/FiltriStampaSelezione.tsx
 * Data creazione: 06/12/2026 09:45
 * Revisioni: rev 1 — 06/12/2026 09:45 — Filtri estratti con formato unico, senza cambiare selezioni.
 */
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type { Dipendente } from "@/lib/api";
import { isCessato, type FiltroStato } from "@/features/contratti/contratto";
import { GRUPPI_ARGOMENTO, GRUPPO_ASPP_RSPP_VISIVO } from "@/features/tipi-corso/tipi-raggruppamento";
import { dataIt } from "../stampa-formati";

export const FILTRI: { id: FiltroStato; label: string }[] = [
  { id: "tutti", label: "Tutti" },
  { id: "in_forza", label: "In forza" },
  { id: "nuovi_arrivati", label: "Nuovi arrivati" },
  { id: "cessati", label: "Cessati" },
];
type ModalitaCorsi = "tutto" | "solo_argomento";
type Props = {
  filtroArgomento: number | null;
  applicaArgomento: (ordine: number | null) => void;
  modalitaCorsi: ModalitaCorsi;
  cambiaModalitaCorsi: (modo: ModalitaCorsi) => void;
  titoloArgomentoAttivo: string;
  filtro: FiltroStato;
  setFiltro: (filtro: FiltroStato) => void;
  conteggi: Record<FiltroStato, number>;
  ricerca: string;
  setRicerca: (testo: string) => void;
  selezionaVisibili: () => void;
  deselezionaVisibili: () => void;
  azzeraScelti: () => void;
  scelti: Set<string>;
  caricamento: boolean;
  visibili: Dipendente[];
  alterna: (id: string) => void;
};

export function FiltriStampaSelezione({
  filtroArgomento, applicaArgomento, modalitaCorsi, cambiaModalitaCorsi,
  titoloArgomentoAttivo, filtro, setFiltro, conteggi, ricerca, setRicerca,
  selezionaVisibili, deselezionaVisibili, azzeraScelti, scelti, caricamento,
  visibili, alterna,
}: Props) {
  return <>
        {/* Barra di selezione per argomenti con colori e i 2 bottoni mutuamente esclusivi */}
        <section className="space-y-3 rounded-lg border border-border bg-card p-4">
          <div className="flex flex-wrap items-center gap-1.5 text-xs">
            <span className="font-medium text-muted-foreground">Argomenti:</span>

            {/* Pulsante «Tutti» */}
            <Button
              type="button"
              aria-pressed={filtroArgomento === null}
              onClick={() => applicaArgomento(null)}
              variant="selezione" size="sm"
              title="Mostra tutti i lavoratori"
            >
              Tutti
            </Button>

            {/* Gruppi 1-9 */}
            {GRUPPI_ARGOMENTO.filter((g) => g.ordine < 10).map((g) => {
              const attivo = filtroArgomento === g.ordine;
              return (
                <Button
                  key={g.chiave}
                  type="button"
                  aria-pressed={attivo}
                  onClick={() => applicaArgomento(g.ordine)}
                  variant="selezione" size="sm"
                  title={`Seleziona addetti e corsi del tema: ${g.ordine}. ${g.titolo}`}
                >
                  {g.ordine}. {g.titolo}
                </Button>
              );
            })}

            {/* Gruppo 10. DL - Dir - ASPP - RSPP */}
            {(() => {
              const attivo = filtroArgomento === 10;
              return (
                <Button
                  type="button"
                  aria-pressed={attivo}
                  onClick={() => applicaArgomento(10)}
                  variant="selezione" size="sm"
                  title="Seleziona lavoratori DL, Dirigente, ASPP, RSPP"
                >
                  {GRUPPO_ASPP_RSPP_VISIVO.titolo}
                </Button>
              );
            })()}

            {/* Gruppo 11. Cantieri */}
            {GRUPPI_ARGOMENTO.filter((g) => g.ordine > 10).map((g) => {
              const attivo = filtroArgomento === g.ordine;
              return (
                <Button
                  key={g.chiave}
                  type="button"
                  aria-pressed={attivo}
                  onClick={() => applicaArgomento(g.ordine)}
                  variant="selezione" size="sm"
                  title={`Seleziona addetti e corsi del tema: ${g.ordine}. ${g.titolo}`}
                >
                  {g.ordine}. {g.titolo}
                </Button>
              );
            })}
          </div>

          {/* I due bottoni mutuamente esclusivi: Tutto vs Solo argomento */}
          <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-border/60">
            <span className="text-xs font-medium text-muted-foreground">Fascicolo PDF:</span>
            <div className="flex flex-wrap gap-1.5">
              <Button
                type="button"
                onClick={() => cambiaModalitaCorsi("tutto")}
                variant="selezione" size="sm" aria-pressed={modalitaCorsi === "tutto"}
                title="Include tutti i corsi svolti e allega tutte le copie PDF dei certificati"
              >
                Tutti i corsi (scheda completa + tutte le copie PDF)
              </Button>
              <Button
                type="button"
                onClick={() => cambiaModalitaCorsi("solo_argomento")}
                disabled={filtroArgomento === null}
                variant="selezione" size="sm" aria-pressed={modalitaCorsi === "solo_argomento"}
                title={
                  filtroArgomento === null
                    ? "Seleziona prima un argomento per limitare la stampa a quel tema"
                    : `Filtra scheda e copie PDF solo per ${titoloArgomentoAttivo}`
                }
              >
                Solo argomento (scheda e copie PDF solo di questo tema)
              </Button>
            </div>
          </div>
        </section>

        <section className="space-y-3 rounded-lg border border-border bg-card p-4">
          <div className="flex flex-wrap gap-1.5">
            {FILTRI.map(({ id, label }) => {
              const attivo = filtro === id;
              return (
                <Button
                  key={id}
                  type="button"
                  size="sm"
                  aria-pressed={attivo}
                  onClick={() => setFiltro(id)}
                  variant="selezione"
                >
                  {label} ({conteggi[id] ?? 0})
                </Button>
              );
            })}
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <Input
              className="max-w-xs"
              placeholder="Cerca per cognome o nome"
              value={ricerca}
              onChange={(e) => setRicerca(e.target.value)}
              aria-label="Cerca lavoratore"
            />
            <Button type="button" size="sm" variant="outline" onClick={selezionaVisibili}>
              Seleziona tutti quelli mostrati
            </Button>
            <Button type="button" size="sm" variant="outline" onClick={deselezionaVisibili}>
              Deseleziona quelli mostrati
            </Button>
            <Button
              type="button"
              size="sm"
              variant="outline"
              onClick={azzeraScelti}
              disabled={scelti.size === 0}
            >
              Nessuno
            </Button>
            <span className="text-sm font-medium" role="status">
              {scelti.size} {scelti.size === 1 ? "scelto" : "scelti"}
            </span>
          </div>
          <div className="max-h-[420px] overflow-y-auto rounded-lg border border-border">
            {caricamento ? (
              <p className="p-3 text-sm text-muted-foreground">Carico i lavoratori…</p>
            ) : visibili.length === 0 ? (
              <p className="p-3 text-sm text-muted-foreground">
                Nessun lavoratore con questo filtro.
              </p>
            ) : (
              <ul className="divide-y divide-border">
                {visibili.map((d) => (
                  <li key={d.id}>
                    <label className="flex cursor-pointer items-center gap-3 px-3 py-2 text-sm hover:bg-muted">
                      <input
                        type="checkbox"
                        checked={scelti.has(d.id)}
                        onChange={() => alterna(d.id)}
                      />
                      <span className="font-medium">
                        {d.cognome} {d.nome}
                      </span>
                      {isCessato(d) && (
                        <span className="text-xs text-muted-foreground">
                          Cessato{d.data_cessazione ? ` il ${dataIt(d.data_cessazione)}` : ""}
                        </span>
                      )}
                    </label>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </section>

  </>;
}
