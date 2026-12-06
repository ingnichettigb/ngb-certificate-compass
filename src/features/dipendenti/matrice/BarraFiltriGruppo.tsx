/*
 * File:          BarraFiltriGruppo.tsx
 * Percorso:      src/features/dipendenti/matrice/BarraFiltriGruppo.tsx
 * Data creazione: 2026-11-01
 * Revisioni:
 *   - Rev 1 (2026-11-01 21:40): Prima stesura barra filtri per macro-argomento corsi e selettore a 3 stati per lavoratori.
 * rev 2 — 06/12/2026 09:40 — Bottoni e selezioni dal formato unico.
 */
import { Button } from "@/components/ui/button";
import { GRUPPI_ARGOMENTO } from "@/features/tipi-corso/tipi-raggruppamento";
import { Users, UserCheck, UserX, Layers } from "lucide-react";

export type FiltroStatoLavoratori = "tutti" | "solo_assegnati" | "senza_incarico";

interface Props {
  gruppoSelezionato: string | null;
  onSelezionaGruppo: (chiave: string | null) => void;
  filtroStato: FiltroStatoLavoratori;
  onChangeFiltroStato: (stato: FiltroStatoLavoratori) => void;
  conteggiCorsiPerGruppo: Record<string, number>;
  totaleCorsi: number;
  conteggiLavoratori: {
    tutti: number;
    assegnati: number;
    senza: number;
  };
}

export function BarraFiltriGruppo({
  gruppoSelezionato,
  onSelezionaGruppo,
  filtroStato,
  onChangeFiltroStato,
  conteggiCorsiPerGruppo,
  totaleCorsi,
  conteggiLavoratori,
}: Props) {
  const gruppoAttivoInfo = GRUPPI_ARGOMENTO.find((g) => g.chiave === gruppoSelezionato);

  return (
    <div className="flex flex-col gap-2.5 border-b border-border bg-surface/80 px-6 py-2.5 backdrop-blur shrink-0">
      {/* 1. Barra Pillole Argomenti Corso */}
      <div className="flex flex-wrap items-center gap-1.5">
        <span className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground mr-1 flex items-center gap-1">
          <Layers className="size-3.5" /> Corsi:
        </span>

        <Button
          type="button"
          aria-pressed={gruppoSelezionato === null}
              onClick={() => onSelezionaGruppo(null)}
          variant="selezione"
              size="sm"
        >
          <span>Tutti</span>
          <span className="text-[10px] opacity-80 font-mono">({totaleCorsi})</span>
        </Button>

        {GRUPPI_ARGOMENTO.map((g) => {
          const isAttivo = gruppoSelezionato === g.chiave;
          const numCorsi = conteggiCorsiPerGruppo[g.chiave] || 0;
          if (numCorsi === 0) return null;

          return (
            <Button
              key={g.chiave}
              type="button"
              aria-pressed={isAttivo}
              onClick={() => onSelezionaGruppo(isAttivo ? null : g.chiave)}
              variant="selezione"
              size="sm"
            >
              <span>{g.titolo}</span>
              <span className="text-[10px] opacity-80 font-mono">({numCorsi})</span>
            </Button>
          );
        })}
      </div>

      {/* 2. Selettore a 3 stati per i Lavoratori (visibile e attivo quando un gruppo è selezionato) */}
      {gruppoSelezionato && gruppoAttivoInfo && (
        <div className="flex flex-wrap items-center gap-2 pt-1 border-t border-border/40 text-xs animate-in fade-in duration-150">
          <span className="text-[11px] font-semibold text-muted-foreground mr-1">
            Filtra lavoratori per {gruppoAttivoInfo.titolo}:
          </span>

          <div className="flex flex-wrap gap-1.5">
            <Button
              type="button"
              aria-pressed={filtroStato === "tutti"}
              onClick={() => onChangeFiltroStato("tutti")}
              variant="selezione"
              size="sm"
              title="Mostra tutti i lavoratori per assegnare nuovi ruoli"
            >
              <Users className="size-3.5" />
              <span>Tutti i lavoratori</span>
              <span className="text-[10px] opacity-80 font-mono ml-0.5">({conteggiLavoratori.tutti})</span>
            </Button>

            <Button
              type="button"
              aria-pressed={filtroStato === "solo_assegnati"}
              onClick={() => onChangeFiltroStato("solo_assegnati")}
              variant="selezione"
              size="sm"
              title={`Mostra solo chi ha già un ruolo ${gruppoAttivoInfo.titolo} assegnato`}
            >
              <UserCheck className="size-3.5" />
              <span>Solo con {gruppoAttivoInfo.titolo}</span>
              <span className="text-[10px] opacity-80 font-mono ml-0.5">({conteggiLavoratori.assegnati})</span>
            </Button>

            <Button
              type="button"
              aria-pressed={filtroStato === "senza_incarico"}
              onClick={() => onChangeFiltroStato("senza_incarico")}
              variant="selezione"
              size="sm"
              title={`Mostra solo chi non ha ruoli ${gruppoAttivoInfo.titolo}`}
            >
              <UserX className="size-3.5" />
              <span>Senza {gruppoAttivoInfo.titolo}</span>
              <span className="text-[10px] opacity-80 font-mono ml-0.5">({conteggiLavoratori.senza})</span>
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
