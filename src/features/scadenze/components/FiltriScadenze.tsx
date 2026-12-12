/*
 * File:      FiltriScadenze.tsx
 * Percorso:  src/features/scadenze/components/FiltriScadenze.tsx
 * Revisione: 6 — 04/12/2026 20:35
 * Menù a tendina per periodo, reparto, ruolo e corso (in quest'ordine), ricerca per testo e spunta incarichi.
 * Revisioni:
 * - Rev 8 (06/12/2026 09:40): Spunte attive in verde pieno dal formato unico.
 * - Rev 2 (2026-11-06 18:30): Aggiunta spunta «Solo incarichi attualmente assegnati» (attiva di default).
 * - Rev 3 (28/11/2026 09:11): Ordine dei filtri Periodo → Reparto → Ruolo → Corso; nuovo menù «Ruolo» (un solo ruolo);
 *   opzioni «Scaduti o in scadenza»; con un ruolo scelto la spunta incarichi è sempre attiva (e bloccata);
 *   i filtri non si stampano.
 * - Rev 4 (28/11/2026 10:01): Nuova voce «Da formare / Mancanti» nel menù periodo (dopo «Scaduti»).
 * - Rev 5 (02/12/2026 09:25): Spunta «Includi cessati / non in servizio» (spenta di default).
 * - Rev 6 (04/12/2026 20:35): Il menù periodo diventa SelettorePeriodo (spunte cumulative con spunta «Tutti»).
 * - Rev 9 (12/12/2026 17:40): Spunta «Solo senza link attestato».
 * - Rev 7 (05/12/2026 09:15): Spunte incarichi/cessati con il formato unico dei bottoni.
 */
import { Archive, FileX, Search, ShieldCheck } from "lucide-react";
import { SelettorePeriodo } from "./SelettorePeriodo";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { STILE_FILTRO_SPUNTA } from "@/components/ui/stile-bottoni";
import { TUTTI, type PeriodoScadenza } from "../types";

export function FiltriScadenze({
  selezione,
  setSelezione,
  ruoloSelezionato,
  cambiaRuolo,
  ruoli,
  corsoSelezionato,
  setCorsoSelezionato,
  corsi,
  reparto,
  setReparto,
  reparti,
  q,
  setQ,
  soloIncarichiAssegnati,
  setSoloIncarichiAssegnati,
  includiCessati,
  setIncludiCessati,
  soloSenzaLink,
  setSoloSenzaLink,
}: {
  selezione: PeriodoScadenza[];
  setSelezione: (v: PeriodoScadenza[]) => void;
  ruoloSelezionato: string;
  cambiaRuolo: (id: string) => void;
  ruoli: { id: string; nome: string }[];
  corsoSelezionato: string;
  setCorsoSelezionato: (v: string) => void;
  corsi: string[];
  reparto: string;
  setReparto: (v: string) => void;
  reparti: string[];
  q: string;
  setQ: (v: string) => void;
  soloIncarichiAssegnati: boolean;
  setSoloIncarichiAssegnati: (v: boolean) => void;
  includiCessati: boolean;
  setIncludiCessati: (v: boolean) => void;
  soloSenzaLink: boolean;
  setSoloSenzaLink: (v: boolean) => void;
}) {
  return (
  <div className="flex flex-wrap items-center gap-3 print:hidden">
    {/* Periodo: spunte cumulative */}
    <SelettorePeriodo selezione={selezione} onChange={setSelezione} />

    {/* Menù a tendina reparti */}
    <Select value={reparto} onValueChange={setReparto}>
      <SelectTrigger className="w-[180px]">
        <SelectValue placeholder="Tutti i reparti" />
      </SelectTrigger>
      <SelectContent>
        <SelectItem value={TUTTI}>Tutti i reparti</SelectItem>
        {reparti.map((r) => (
          <SelectItem key={r} value={r}>
            {r}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>

    {/* Menù a tendina ruoli (catalogo ruoli di sicurezza): un solo ruolo alla volta */}
    <Select value={ruoloSelezionato} onValueChange={cambiaRuolo}>
      <SelectTrigger className="w-[220px]" data-aiuto="Scegli un ruolo: vedi chi ha quell'incarico assegnato e i suoi corsi scaduti o in scadenza">
        <SelectValue placeholder="Tutti i ruoli" />
      </SelectTrigger>
      <SelectContent>
        <SelectItem value={TUTTI}>Tutti i ruoli</SelectItem>
        {ruoli.map((r) => (
          <SelectItem key={r.id} value={r.id}>
            {r.nome}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>

    {/* Menù a tendina corsi */}
    <Select
      value={corsoSelezionato}
      onValueChange={setCorsoSelezionato}
    >
      <SelectTrigger className="w-[220px]">
        <SelectValue placeholder="Tutti i corsi" />
      </SelectTrigger>
      <SelectContent>
        <SelectItem value={TUTTI}>Tutti i corsi</SelectItem>
        {corsi.map((c) => (
          <SelectItem key={c} value={c}>
            {c}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>

    {/* Ricerca per testo */}
    <div className="relative min-w-[220px] flex-1">
      <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
      <Input
        value={q}
        onChange={(e) => setQ(e.target.value)}
        placeholder="Cerca dipendente, CF o corso"
        className="pl-9"
      />
    </div>

    {/* Filtro incarichi attualmente assegnati */}
    <label
      data-aiuto={ruoloSelezionato !== TUTTI ? "Con un ruolo scelto si vedono solo le persone a cui l'incarico è realmente assegnato" : undefined}
      className={`flex h-9 cursor-pointer select-none items-center gap-2 px-3 text-sm ${STILE_FILTRO_SPUNTA}`}>
      <Checkbox
        checked={soloIncarichiAssegnati || ruoloSelezionato !== TUTTI}
        disabled={ruoloSelezionato !== TUTTI}
        onCheckedChange={(v) => setSoloIncarichiAssegnati(Boolean(v))}
      />
      <ShieldCheck className="size-4" />
      <span>Solo incarichi attualmente assegnati</span>
    </label>

    {/* Lavoratori cessati: esclusi di default */}
    <label
      data-aiuto="Di default si vedono solo i lavoratori in servizio; spunta per vedere anche i cessati"
      className={`flex h-9 cursor-pointer select-none items-center gap-2 px-3 text-sm ${STILE_FILTRO_SPUNTA}`}>
      <Checkbox checked={includiCessati} onCheckedChange={(v) => setIncludiCessati(Boolean(v))} />
      <Archive className="size-4" />
      <span>Includi cessati / non in servizio</span>
    </label>

    {/* Solo righe senza file attestato collegato */}
    <label
      data-aiuto="Mostra solo le righe senza il file dell'attestato collegato (e chi è da formare)"
      className={`flex h-9 cursor-pointer select-none items-center gap-2 px-3 text-sm ${STILE_FILTRO_SPUNTA}`}>
      <Checkbox checked={soloSenzaLink} onCheckedChange={(v) => setSoloSenzaLink(Boolean(v))} />
      <FileX className="size-4" />
      <span>Solo senza link attestato</span>
    </label>
  </div>
  );
}
