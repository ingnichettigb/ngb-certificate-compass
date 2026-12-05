/*
 * File:          SelettoreCorsiDipendente.tsx
 * Percorso:      src/features/dipendenti/components/SelettoreCorsiDipendente.tsx
 * Data creazione: 2026-10-28
 * Revisioni:
 *   rev 8 — 05/12/2026 08:26 — Conferma data prima nomina alle nuove assegnazioni.
 *   - Rev 1 (2026-10-28 21:40): Menu a tendina con spunte per corsi del piano formativo,
 *     tasto per inserimento nuovo corso nel catalogo, bottoni attivi con verifica attestato e 
 *     sincronizzazione bidirezionale con la matrice generale.
 *   - Rev 2 (2026-11-08 11:10): Badge fabbisogno a 3 stati con indicazione data sintetica MM-AA
 *     (Verde = in regola, Arancione = entro MM-AA, Rosso = scaduto MM-AA o da svolgere).
 *   - Rev 3 (2026-11-11 10:45): I corsi di evacuazione (EME-…) si collegano al ruolo «Addetto all'evacuazione»
 *     tramite la mappatura ruoli-corsi, invece di creare un ruolo con il nome del corso.
 *   - Rev 4 (2026-11-21): Il ruolo del corso si trova sempre per codice (trovaRuoloPerCorso), non più per nome uguale al corso;
 *     non si creano più ruoli con il nome del corso (né spuntando un corso né aggiungendone uno al catalogo): un corso senza
 *     ruolo si collega dalla Tabella 02. Il codice scritto nel nuovo corso viene salvato.
 *   - Rev 5 (2026-11-21): Il ruolo del corso lo indica la Tabella 02 (useRegoleRuoloCorso).
 *   - Rev 6 (2026-11-21): Il corso è dovuto solo se la sua regola vale per la ditta (grado di rischio): come nella Matrice.
 *   - Rev 7 (2026-11-22): Le attrezzature di chi non ha completato la formazione Lavoratore risultano «in attesa» (badge grigio), non «da svolgere».
 */
import { impostaRuoloConConferma as impostaRuoloDipendente } from "@/features/nomine/conferma-nomina";
import { useState, useMemo } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import {
  ChevronDown,
  Search,
  Plus,
  X,
  FileCheck,
  Clock,
  AlertTriangle,
  Loader2,
  BookOpen,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { toast } from "sonner";
import {
  type Dipendente,
  type RuoloSicurezza,
  type AssegnazioneRuolo,
  type Attestato,
  type TipoCorso,
  getTipiCorso,
  aggiungiTipoCorso,
  CHIAVE_RUOLI,
  CHIAVE_ASSEGNAZIONI_RUOLI,
} from "@/lib/api";
import { valutaStatoFabbisognoCorso } from "../stato-fabbisogno";
import { trovaRuoloPerCorso } from "../matrice/mappatura-ruoli-corsi";
import { motivoInAttesaFormazione, valutaFormazioneDelDipendente } from "../formazione-lavoratore";
import { corsoApplicabile } from "../matrice/condizioni-regole";
import { useContestoRegole } from "../matrice/useContestoRegole";
import { useRegoleRuoloCorso } from "../matrice/useRegoleRuoloCorso";
import { validitaRspp } from "@/features/scadenze/esenzioni-rspp";

export function SelettoreCorsiDipendente({
  corrente,
  ruoliCatalogo,
  assegnazioni,
  attestati,
}: {
  corrente: Dipendente;
  ruoliCatalogo: RuoloSicurezza[];
  assegnazioni: AssegnazioneRuolo[];
  attestati: Attestato[];
}) {
  const qc = useQueryClient();
  const [aperto, setAperto] = useState(false);
  const [filtroRicerca, setFiltroRicerca] = useState("");
  const [salvandoCorsoId, setSalvandoCorsoId] = useState<string | null>(null);

  // Dialog nuovo corso
  const [dialogNuovoAperto, setDialogNuovoAperto] = useState(false);
  const [nuovoNome, setNuovoNome] = useState("");
  const [nuovoCodice, setNuovoCodice] = useState("");
  const [nuovaMacro, setNuovaMacro] = useState("Sicurezza Lavoratori");
  const [creazioneInCorso, setCreazioneInCorso] = useState(false);

  // Catalogo corsi dal database
  const { data: corsiDb = [], isLoading: caricandoCorsi } = useQuery<TipoCorso[]>({
    queryKey: ["tipi-corso"],
    queryFn: getTipiCorso,
  });

  /** Ruolo collegato al corso, deciso dalla Tabella 02 (per codice, mai per nome): vedi trovaRuoloPerCorso. */
  const regole = useRegoleRuoloCorso();
  const contesto = useContestoRegole();
  const ruoloDelCorso = (corso: TipoCorso): RuoloSicurezza | undefined =>
    trovaRuoloPerCorso(corso, ruoliCatalogo, regole) ?? undefined;

  /** Formazione Lavoratore di questo lavoratore: prerequisito delle attrezzature. */
  const formazione = useMemo(
    () => (regole && regole.length > 0 ? valutaFormazioneDelDipendente({ attestati, dipendenteId: corrente.id, regole, contesto }) : null),
    [attestati, corrente.id, regole, contesto],
  );

  const haObbligoCorso = (corso: TipoCorso): boolean => {
    const ruolo = ruoloDelCorso(corso);
    if (!ruolo) return false;
    if (regole && regole.length > 0 && !corsoApplicabile(regole, corso.codice, contesto)) return false;
    if (ruolo.obbligatorio_tutti) return true;
    return assegnazioni.some((a) => a.dipendente_id === corrente.id && a.ruolo_id === ruolo.id);
  };

  async function handleToggleCorso(corso: TipoCorso) {
    if (salvandoCorsoId === corso.id) return;
    setSalvandoCorsoId(corso.id);

    try {
      const ruolo = ruoloDelCorso(corso);
      if (!ruolo) {
        toast.error("Questo corso non è collegato a nessun ruolo", {
          description: "Collegalo in Impostazioni generali → Tabelle di raccordo (Tabella 02).",
        });
        return;
      }
      if (ruolo.obbligatorio_tutti) {
        toast.info("Corso obbligatorio per tutti i lavoratori");
        return;
      }

      const attivo = haObbligoCorso(corso);
      if (!attivo) setAperto(false);
      await impostaRuoloDipendente(corrente.id, ruolo.id, !attivo);
      await Promise.all([
        qc.invalidateQueries({ queryKey: CHIAVE_ASSEGNAZIONI_RUOLI }),
        qc.invalidateQueries({ queryKey: CHIAVE_RUOLI }),
      ]);

      toast.success(
        !attivo
          ? `Corso aggiunto: ${corso.nome_corso}`
          : `Corso rimosso: ${corso.nome_corso}`,
      );
    } catch (err) {
      toast.error("Errore durante l'aggiornamento", { description: (err as Error).message });
    } finally {
      setSalvandoCorsoId(null);
    }
  }

  async function handleCreaNuovoCorso() {
    const nome = nuovoNome.trim();
    if (!nome) {
      toast.error("Inserisci il nome del corso");
      return;
    }

    setCreazioneInCorso(true);
    try {
      await aggiungiTipoCorso({
        nome_corso: nome,
        macro_categoria: nuovaMacro.trim() || "Altro",
        livello_specifico: "Base",
        ordine: corsiDb.length + 1,
        codice: nuovoCodice,
      });

      await qc.invalidateQueries({ queryKey: ["tipi-corso"] });

      toast.success(`Nuovo corso "${nome}" inserito nel catalogo`, {
        description: "Per renderlo obbligatorio collegalo a un ruolo nella Tabella 02.",
      });
      setNuovoNome("");
      setNuovoCodice("");
      setDialogNuovoAperto(false);
    } catch (err) {
      toast.error("Errore nella creazione", { description: (err as Error).message });
    } finally {
      setCreazioneInCorso(false);
    }
  }

  const corsiFiltrati = useMemo(() => {
    const q = filtroRicerca.trim().toLowerCase();
    if (!q) return corsiDb;
    return corsiDb.filter((c) => {
      const cod = (c.codice || "").toLowerCase();
      const n = (c.nome_corso || "").toLowerCase();
      const cat = (c.macro_categoria || "").toLowerCase();
      return cod.includes(q) || n.includes(q) || cat.includes(q);
    });
  }, [corsiDb, filtroRicerca]);

  // RSPP valido: l'aggiornamento Preposto non è dovuto (il corso base resta obbligatorio)
  const rsppDelLavoratore = useMemo(
    () => validitaRspp(corrente.id, attestati),
    [attestati, corrente.id],
  );

  const corsiAttivi = useMemo(() => {
    return corsiDb.filter((c) => haObbligoCorso(c));
  }, [corsiDb, ruoliCatalogo, regole, contesto, assegnazioni, corrente.id]);

  return (
    <div className="space-y-3 rounded-xl border border-primary/40 bg-card p-3 shadow-xs">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <BookOpen className="h-4 w-4 text-primary" />
          <h3 className="text-sm font-semibold">Corsi e Fabbisogno Formativo</h3>
          <span className="rounded-full border border-primary/50 bg-primary/10 px-2 py-0.5 text-xs font-medium text-primary">
            {corsiAttivi.length} attivi
          </span>
        </div>

        {/* Menu a tendina di selezione */}
        <Popover open={aperto} onOpenChange={setAperto}>
          <PopoverTrigger asChild>
            <Button
              variant="outline"
              size="sm"
              className="border-primary bg-primary/10 hover:bg-primary/20 text-foreground font-medium"
            >
              <span>Seleziona corsi dal catalogo</span>
              <ChevronDown className="ml-2 h-4 w-4" />
            </Button>
          </PopoverTrigger>
          <PopoverContent className="w-80 p-2 sm:w-96" align="end">
            <div className="space-y-2">
              <div className="relative">
                <Search className="absolute left-2.5 top-2.5 h-3.5 w-3.5 text-muted-foreground" />
                <Input
                  value={filtroRicerca}
                  onChange={(e) => setFiltroRicerca(e.target.value)}
                  placeholder="Cerca per codice o corso..."
                  className="pl-8 text-xs h-8"
                />
              </div>

              <div className="max-h-60 overflow-y-auto divide-y divide-border/40 rounded-md border border-border/60">
                {caricandoCorsi ? (
                  <div className="flex items-center justify-center p-4 text-xs text-muted-foreground">
                    <Loader2 className="mr-2 h-4 w-4 animate-spin text-primary" />
                    Caricamento corsi...
                  </div>
                ) : corsiFiltrati.length === 0 ? (
                  <p className="p-3 text-center text-xs text-muted-foreground">
                    Nessun corso corrispondente trovato.
                  </p>
                ) : (
                  corsiFiltrati.map((c) => {
                    const spuntato = haObbligoCorso(c);
                    const occupato = salvandoCorsoId === c.id;
                    return (
                      <div
                        key={c.id}
                        onClick={() => handleToggleCorso(c)}
                        className={`flex cursor-pointer items-center gap-2.5 px-2.5 py-1.5 text-xs transition-colors hover:bg-muted/70 ${
                          spuntato ? "bg-primary/5 font-medium" : ""
                        }`}
                      >
                        {occupato ? (
                          <Loader2 className="h-4 w-4 animate-spin text-primary shrink-0" />
                        ) : (
                          <Checkbox
                            checked={spuntato}
                            onCheckedChange={() => handleToggleCorso(c)}
                            onClick={(e) => e.stopPropagation()}
                            className="shrink-0"
                          />
                        )}
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-1.5">
                            {c.codice && (
                              <span className="font-mono text-[10px] text-primary">
                                [{c.codice}]
                              </span>
                            )}
                            <span className="truncate">{c.nome_corso}</span>
                          </div>
                          <span className="text-[10px] text-muted-foreground">
                            {c.macro_categoria}
                            {c.ore_minime_legge ? ` · ${c.ore_minime_legge}h` : ""}
                          </span>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>

              {/* Tasto per inserire un nuovo corso */}
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  setAperto(false);
                  setDialogNuovoAperto(true);
                }}
                className="w-full border-primary/60 bg-primary/10 hover:bg-primary/20 text-xs font-medium"
              >
                <Plus className="mr-1.5 h-3.5 w-3.5" />
                Aggiungi nuovo corso al catalogo
              </Button>
            </div>
          </PopoverContent>
        </Popover>
      </div>

      {/* Riquadro Bottoni Attivi per il lavoratore */}
      {corsiAttivi.length > 0 ? (
        <div className="flex flex-wrap gap-1.5 pt-1">
          {corsiAttivi.map((c) => {
            const esito = valutaStatoFabbisognoCorso({
              corso: c,
              attestati,
              dipendenteId: corrente.id,
              rspp: rsppDelLavoratore,
              attesa: motivoInAttesaFormazione(ruoloDelCorso(c), formazione),
            });
            const inLavorazione = salvandoCorsoId === c.id;

            // Stile semantico del badge
            const stileBordoSfondo =
              esito.colore === "verde"
                ? "border-primary bg-primary/10 text-foreground"
                : esito.colore === "arancione"
                  ? "border-amber-500/70 bg-amber-500/10 text-amber-900 dark:text-amber-200"
                  : esito.colore === "grigio"
                    ? "border-border bg-muted/60 text-muted-foreground"
                    : "border-destructive/60 bg-destructive/10 text-destructive";

            return (
              <div
                key={c.id}
                className={`flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-xs shadow-2xs transition-all ${stileBordoSfondo}`}
                title={esito.descrizione}
              >
                {esito.colore === "verde" && (
                  <FileCheck className="h-3.5 w-3.5 text-primary shrink-0" />
                )}
                {esito.colore === "arancione" && (
                  <Clock className="h-3.5 w-3.5 text-amber-600 dark:text-amber-400 shrink-0" />
                )}
                {esito.colore === "grigio" &&
                  (esito.stato === "in_attesa" ? (
                    <Clock className="h-3.5 w-3.5 text-muted-foreground shrink-0" />
                  ) : (
                    <FileCheck className="h-3.5 w-3.5 text-muted-foreground shrink-0" />
                  ))}
                {esito.colore === "rosso" && (
                  <AlertTriangle className="h-3.5 w-3.5 text-destructive shrink-0" />
                )}

                <span className="font-medium">
                  {c.codice ? `[${c.codice}] ` : ""}
                  {c.nome_corso}
                </span>

                {esito.etichettaData && (
                  <span
                    className={`rounded px-1.5 py-0.2 font-mono text-[10px] font-semibold ${
                      esito.colore === "arancione"
                        ? "bg-amber-500/20 text-amber-800 dark:text-amber-300"
                        : esito.colore === "grigio"
                          ? "bg-muted text-muted-foreground"
                          : "bg-destructive/20 text-destructive"
                    }`}
                  >
                    {esito.etichettaData}
                  </span>
                )}

                <button
                  type="button"
                  disabled={inLavorazione}
                  onClick={() => handleToggleCorso(c)}
                  className="ml-1 rounded-sm p-0.5 text-muted-foreground hover:bg-destructive/20 hover:text-destructive"
                  title="Rimuovi corso per questo lavoratore"
                >
                  {inLavorazione ? (
                    <Loader2 className="h-3 w-3 animate-spin" />
                  ) : (
                    <X className="h-3 w-3" />
                  )}
                </button>
              </div>
            );
          })}
        </div>
      ) : (
        <p className="text-xs text-muted-foreground italic">
          Nessun corso specifico abilitato. Usa il menu a tendina per assegnare corsi o aggiornamenti.
        </p>
      )}

      {/* Finestra di dialogo per nuovo corso */}
      <Dialog open={dialogNuovoAperto} onOpenChange={setDialogNuovoAperto}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Nuovo Corso nel Catalogo</DialogTitle>
          </DialogHeader>
          <div className="space-y-3 py-2 text-xs">
            <div>
              <label className="font-semibold block mb-1">Nome del corso *</label>
              <Input
                value={nuovoNome}
                onChange={(e) => setNuovoNome(e.target.value)}
                placeholder="es. VVFF Livello 2 Base (FOR2)"
              />
            </div>
            <div>
              <label className="font-semibold block mb-1">Codice identificativo</label>
              <Input
                value={nuovoCodice}
                onChange={(e) => setNuovoCodice(e.target.value)}
                placeholder="es. ANT-MED-08"
              />
            </div>
            <div>
              <label className="font-semibold block mb-1">Macro-categoria</label>
              <Input
                value={nuovaMacro}
                onChange={(e) => setNuovaMacro(e.target.value)}
                placeholder="es. Antincendio, Primo Soccorso, Preposto..."
              />
            </div>
          </div>
          <DialogFooter className="gap-2">
            <Button variant="outline" onClick={() => setDialogNuovoAperto(false)}>
              Annulla
            </Button>
            <Button
              onClick={handleCreaNuovoCorso}
              disabled={creazioneInCorso}
              className="border-primary bg-primary/20 hover:bg-primary/30 text-foreground border"
            >
              {creazioneInCorso && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Salva e Aggiungi
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
