/*
 * File:          TabellaAttestati.tsx
 * Percorso:      src/features/dipendenti/components/TabellaAttestati.tsx
 * Data creazione: 2026-10-24
 * Revisioni:
 *   - Rev 1 (2026-10-24 16:30): Intestazioni ordinabili e scrollbar orizzontale sticky.
 *   - Rev 6 (2026-10-25 21:20): Inserimento esplicito dell'icona Occhio per visualizzare l'allegato.
 *   - Rev 7 (2026-10-29 21:50): Tasto Vedi allineato alla ricerca intelligente del Cruscotto HR.
 *   - Rev 8 (2026-10-30 10:35): Sfondo arancione per i doppioni (stesso corso e stessa data).
 *   - Rev 10 (2026-10-30 11:10): Apertura PDF robusta con autorizzazione cartelle e percorso relativo.
 *   - Rev 11 (2026-10-30 19:30): Messaggi d'errore distinti per «Vedi» (nessuna cartella, permesso, ecc.).
 *   - Rev 12 (2026-10-30 20:30): Toast condivisi (avvisi-cartella) al posto di quelli locali.
 *   - Rev 13 (2026-11-04 08:40): Colonna N° progressiva, intestazione fissa e scorrimento orizzontale.
 *   - Rev 14 (2026-11-06 18:37): Nuova colonna ordinabile "Ore" posizionata dopo "Scadenza".
 *   - Rev 15 (2026-11-20): Ordine per gruppo (predefinito) con sfondo tenue e intestazione per ogni gruppo di corsi.
 *   - Rev 16 (2026-12-01 16:20): «Vedi» apre dal Cloud anche le foto inviate dal Modulo auto invio.
 */
import { Fragment, useMemo, useState } from "react";
import { Search, RefreshCw, Unlink, Pencil, Trash2, Eye } from "lucide-react";
import {
  formatData,
  scaduto,
  statoBadgeClass,
  eliminaAttestato,
  trovaDuplicati,
  scollegaDocumentoAttestato,
  type Dipendente,
  type Attestato,
} from "@/lib/api";
import { type ColonnaSortAttestati, type DirezioneSort, type RigaAttestato } from "../types";
import { IntestazioneOrdinabile } from "@/components/IntestazioneOrdinabile";
import { DialogCercaAgganciaAttestato } from "./DialogCercaAgganciaAttestato";
import { DialogModificaAttestato } from "./DialogModificaAttestato";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { apriDaPercorsoInTutte, apriFileConControllo, percorsoNelCloud } from "@/lib/api/cartelle-multiple";
import { avvisoNessunaCartella, avvisoPermesso, avvisoPopupBloccato } from "@/features/cartelle/avvisi-cartella";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

export function TabellaAttestati({
  righe,
  dipendente,
  colonna,
  direzione,
  onOrdina,
  onAttestatoAggiornato,
}: {
  righe: RigaAttestato[];
  dipendente?: Dipendente;
  colonna: ColonnaSortAttestati;
  direzione: DirezioneSort;
  onOrdina: (colonna: ColonnaSortAttestati) => void;
  onAttestatoAggiornato?: () => void;
}) {
  const [attestatoDaAgganciare, setAttestatoDaAgganciare] = useState<Attestato | null>(null);
  const [attestatoDaModificare, setAttestatoDaModificare] = useState<Attestato | null>(null);
  const [attestatoDaEliminare, setAttestatoDaEliminare] = useState<Attestato | null>(null);
  const [eliminazioneInCorso, setEliminazioneInCorso] = useState(false);
  const doppioni = useMemo(
    () => trovaDuplicati(righe.filter((r) => r.isAttestato && r.attestato).map((r) => r.attestato as Attestato)),
    [righe],
  );

  async function apriDocumento(att: Attestato) {
    const percorso = att.url_foto_fronte ?? "";
    try {
      if (percorsoNelCloud(percorso)) {
        const { data } = await supabase.storage.from("attestati").createSignedUrl(percorso, 3600);
        if (data?.signedUrl) {
          window.open(data.signedUrl, "_blank", "noopener");
          return;
        }
      }

      const esito = await apriDaPercorsoInTutte(percorso);
      if (esito.motivo === "ok") return;

      if (esito.motivo === "nessuna_cartella") {
        avvisoNessunaCartella();
        return;
      }

      if (esito.motivo === "permesso") {
        avvisoPermesso({ cartelle: esito.cartelleSenzaPermesso, riprova: () => void apriDocumento(att) });
        return;
      }

      if (esito.motivo === "bloccato") {
        avvisoPopupBloccato();
        return;
      }

      const dove = esito.cartelleControllate.join(", ");
      const primoSimile = esito.simili[0];
      if (primoSimile) {
        const elenco = esito.simili
          .slice(0, 3)
          .map((f) => f.nome)
          .join(" · ");
        toast.info(`File «${esito.nomeFile}» non trovato`, {
          description: `Cercato in: ${dove}. File simili: ${elenco}. Oppure usa l'icona di sostituzione.`,
          action: {
            label: "Apri il più simile",
            onClick: async () => {
              if (!(await apriFileConControllo(primoSimile.handle))) avvisoPopupBloccato();
            },
          },
        });
        return;
      }

      toast.info(`File «${esito.nomeFile}» non trovato`, {
        description: `Cercato in: ${dove}. Controlla la cartella collegata o riaggancia il file.`,
        ...(dipendente
          ? { action: { label: "Aggancia file", onClick: () => setAttestatoDaAgganciare(att) } }
          : {}),
      });
    } catch (e) {
      toast.error("Impossibile aprire il file", { description: (e as Error).message });
    }
  }

  async function handleScollegaDocumento(a: Attestato) {
    if (!confirm("Vuoi scollegare il file PDF da questo attestato? Il record del corso rimarrà registrato.")) {
      return;
    }
    try {
      await scollegaDocumentoAttestato(a.id);
      toast.success("Documento PDF scollegato con successo");
      if (onAttestatoAggiornato) onAttestatoAggiornato();
    } catch (err) {
      toast.error("Errore durante lo scollegamento del file", { description: (err as Error).message });
    }
  }

  async function handleConfermaElimina() {
    if (!attestatoDaEliminare) return;
    try {
      setEliminazioneInCorso(true);
      await eliminaAttestato(attestatoDaEliminare.id);
      toast.success("Attestato eliminato definitivamente");
      setAttestatoDaEliminare(null);
      if (onAttestatoAggiornato) onAttestatoAggiornato();
    } catch (err) {
      toast.error("Errore durante l'eliminazione dell'attestato", { description: (err as Error).message });
    } finally {
      setEliminazioneInCorso(false);
    }
  }

  return (
    <>
      <div className="flex items-center justify-between gap-2">
        <h3 className="text-sm font-semibold">Tutti gli attestati</h3>
        {colonna !== "gruppo" && (
          <button
            type="button"
            onClick={() => onOrdina("gruppo")}
            className="rounded-md border border-border px-2 py-1 text-xs font-medium text-muted-foreground hover:bg-muted hover:text-foreground"
            title="Raggruppa per argomento: corso base e poi aggiornamenti in ordine di data"
          >
            Ordine per gruppo
          </button>
        )}
      </div>

      <div className="max-h-[380px] overflow-auto rounded-lg border border-border bg-surface">
        <table className="w-full min-w-[720px] text-sm">
          <thead className="sticky top-0 z-10 bg-muted/95 backdrop-blur text-left text-xs text-muted-foreground shadow-xs">
            <tr>
              <th className="w-12 px-3 py-2 text-center">N°</th>
              <IntestazioneOrdinabile colonna="corso" titolo="Corso" colonnaAttiva={colonna} direzione={direzione} onOrdina={onOrdina} />
              <IntestazioneOrdinabile colonna="data" titolo="Data" colonnaAttiva={colonna} direzione={direzione} onOrdina={onOrdina} />
              <IntestazioneOrdinabile colonna="scadenza" titolo="Scadenza" colonnaAttiva={colonna} direzione={direzione} onOrdina={onOrdina} />
              <IntestazioneOrdinabile colonna="ore" titolo="Ore" colonnaAttiva={colonna} direzione={direzione} onOrdina={onOrdina} />
              <IntestazioneOrdinabile colonna="stato" titolo="Stato" colonnaAttiva={colonna} direzione={direzione} onOrdina={onOrdina} />
              <th className="px-3 py-2 text-right">Documento e Azioni</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {righe.map((r, idx) => {
              if (r.isAttestato && r.attestato) {
                const a = r.attestato;
                const haFile = Boolean(a.url_foto_fronte);
                const gruppo = r.gruppo;
                const precedente = righe[idx - 1];
                const nuovoGruppo = colonna === "gruppo" && gruppo && precedente?.gruppo?.chiave !== gruppo.chiave;

                return (
                  <Fragment key={a.id}>
                  {nuovoGruppo && gruppo && (
                    <tr>
                      <td
                        colSpan={7}
                        className={`px-3 py-1 text-[11px] font-semibold uppercase tracking-wide ${gruppo.coloreSfondo.split(" ")[0]} ${gruppo.coloreTesto}`}
                      >
                        {gruppo.titolo}
                      </td>
                    </tr>
                  )}
                  <tr className={doppioni.has(a.id) ? "bg-warning/20 hover:bg-warning/30" : (gruppo?.coloreSfondo ?? "hover:bg-muted/40")}>
                    <td className="px-3 py-2 text-center font-mono text-xs text-muted-foreground">{idx + 1}</td>
                    <td className="px-3 py-2 font-medium">
                      {doppioni.has(a.id) && (
                        <span className="mr-1.5 rounded border border-warning bg-warning/30 px-1.5 py-0.5 text-[10px] font-semibold" title="Stesso corso e stessa data registrati più volte: verifica e cancella la copia superflua">
                          ⚠ Possibile doppione ({doppioni.get(a.id)})
                        </span>
                      )}
                      {a.tipi_corso?.codice && (
                        <span className="mr-1.5 font-mono text-xs text-muted-foreground">
                          [{a.tipi_corso.codice}]
                        </span>
                      )}
                      {a.tipi_corso?.nome_corso ?? "—"}
                      {a.numero_attestato && (
                        <span className="block font-mono text-[10px] text-muted-foreground">N. {a.numero_attestato}</span>
                      )}
                    </td>
                    <td className="px-3 py-2">{formatData(a.data_corso)}</td>
                    <td
                      className={`px-3 py-2 ${
                        scaduto(a.data_scadenza_calcolata) ? "font-medium text-destructive" : ""
                      }`}
                    >
                      {a.data_scadenza_calcolata
                        ? formatData(a.data_scadenza_calcolata)
                        : "senza scadenza"}
                    </td>
                    <td className="px-3 py-2 text-center font-mono text-xs">
                      {a.ore_dichiarate != null ? `${a.ore_dichiarate} h` : "—"}
                    </td>
                    <td className="px-3 py-2">
                      <span
                        className={`rounded-full border px-2 py-0.5 text-xs ${statoBadgeClass(
                          a.stato_validazione,
                        )}`}
                      >
                        {a.stato_validazione}
                      </span>
                    </td>
                    <td className="px-3 py-2 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        {/* Sezione Documento: Occhio per visualizzare se presente, o Aggancia se mancante */}
                        {haFile ? (
                          <>
                            <button
                              type="button"
                              onClick={() => apriDocumento(a)}
                              className="inline-flex items-center gap-1.5 rounded-md border border-emerald-600/30 bg-emerald-500/10 px-2 py-1 text-xs font-medium text-emerald-700 dark:text-emerald-400 hover:bg-emerald-500/20 transition-colors"
                              title={`Visualizza documento allegato: ${a.url_foto_fronte}`}
                            >
                              <Eye className="size-3.5" />
                              <span>Vedi</span>
                            </button>
                            {dipendente && (
                              <>
                                <button
                                  type="button"
                                  onClick={() => setAttestatoDaAgganciare(a)}
                                  className="inline-flex items-center gap-1 rounded p-1 text-muted-foreground hover:bg-muted hover:text-foreground"
                                  title="Sostituisci certificato con un altro file"
                                >
                                  <RefreshCw className="size-3.5" />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleScollegaDocumento(a)}
                                  className="inline-flex items-center gap-1 rounded p-1 text-muted-foreground hover:bg-muted hover:text-warning"
                                  title="Scollega file PDF (mantiene l'attestato)"
                                >
                                  <Unlink className="size-3.5" />
                                </button>
                              </>
                            )}
                          </>
                        ) : (
                          dipendente && (
                            <button
                              type="button"
                              onClick={() => setAttestatoDaAgganciare(a)}
                              className="inline-flex items-center gap-1 rounded-md border border-amber-500/30 bg-amber-500/10 px-2 py-1 text-xs font-medium text-amber-700 dark:text-amber-400 hover:bg-amber-500/20 transition-colors"
                              title="Cerca e collega il file da archivio"
                            >
                              <Search className="size-3.5" /> Aggancia
                            </button>
                          )
                        )}

                        {!haFile && (
                          <span
                            className="inline-flex items-center rounded-md border border-destructive/40 bg-destructive/10 px-2 py-1 text-xs font-semibold text-destructive"
                            data-aiuto="Il corso è registrato ma il file dell'attestato non è collegato: non è possibile visualizzarlo"
                          >
                            Manca attestato
                          </span>
                        )}
                        {/* Modifica dati attestato (matita) */}
                        {dipendente && (
                          <button
                            type="button"
                            onClick={() => setAttestatoDaModificare(a)}
                            className="rounded p-1 text-muted-foreground hover:bg-muted hover:text-foreground"
                            title="Modifica e imposta corso, date e ore"
                          >
                            <Pencil className="size-3.5" />
                          </button>
                        )}

                        {/* Cancella intero attestato (cestino) */}
                        {dipendente && (
                          <button
                            type="button"
                            onClick={() => setAttestatoDaEliminare(a)}
                            className="rounded p-1 text-muted-foreground hover:bg-muted hover:text-destructive"
                            title="Elimina definitivamente questo attestato"
                          >
                            <Trash2 className="size-3.5" />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                  </Fragment>
                );
              }
              if (!r.isAttestato && r.integrazione) {
                const i = r.integrazione;
                return (
                  <tr key={r.id} className="hover:bg-muted/40">
                    <td className="px-3 py-2 text-center font-mono text-xs text-muted-foreground">{idx + 1}</td>
                    <td className="px-3 py-2 font-medium">Integrazione DVR — {i.descrizione}</td>
                    <td className="px-3 py-2">{formatData(i.data_richiesta)}</td>
                    <td className="px-3 py-2 text-muted-foreground">—</td>
                    <td className="px-3 py-2 text-center font-mono text-xs text-muted-foreground">—</td>
                    <td className="px-3 py-2">
                      <span
                        className={`rounded-full border px-2 py-0.5 text-xs ${
                          i.stato === "Completata"
                            ? "border-success/40 bg-success/12 text-success"
                            : "border-warning/50 bg-warning/15 text-warning-foreground"
                        }`}
                      >
                        {i.stato}
                      </span>
                    </td>
                    <td className="px-3 py-2 text-right text-xs text-muted-foreground">—</td>
                  </tr>
                );
              }
              return null;
            })}
          </tbody>
        </table>
      </div>

      {attestatoDaAgganciare && dipendente && (
        <DialogCercaAgganciaAttestato
          open={Boolean(attestatoDaAgganciare)}
          onOpenChange={(open) => !open && setAttestatoDaAgganciare(null)}
          attestato={attestatoDaAgganciare}
          dipendente={dipendente}
          onAgganciato={() => {
            setAttestatoDaAgganciare(null);
            if (onAttestatoAggiornato) onAttestatoAggiornato();
          }}
        />
      )}

      {attestatoDaModificare && dipendente && (
        <DialogModificaAttestato
          open={Boolean(attestatoDaModificare)}
          onOpenChange={(open) => !open && setAttestatoDaModificare(null)}
          attestato={attestatoDaModificare}
          onSalvato={() => {
            setAttestatoDaModificare(null);
            if (onAttestatoAggiornato) onAttestatoAggiornato();
          }}
        />
      )}

      <AlertDialog
        open={Boolean(attestatoDaEliminare)}
        onOpenChange={(open) => !open && setAttestatoDaEliminare(null)}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Sei sicuro di voler eliminare questo attestato?</AlertDialogTitle>
            <AlertDialogDescription>
              Stai per cancellare la registrazione del corso{" "}
              <strong>
                {attestatoDaEliminare?.tipi_corso?.nome_corso ?? "selezionato"}
              </strong>
              . L'operazione non può essere annullata.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={eliminazioneInCorso}>Annulla</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleConfermaElimina}
              disabled={eliminazioneInCorso}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              {eliminazioneInCorso ? "Eliminazione..." : "Elimina definitivamente"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
