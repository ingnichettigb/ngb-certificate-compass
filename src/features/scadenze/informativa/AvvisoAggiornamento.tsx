/*
 * File: AvvisoAggiornamento.tsx
 * Percorso: src/features/scadenze/informativa/AvvisoAggiornamento.tsx
 * Data creazione: 08/12/2026
 * Revisioni:
 *   rev 1 — 08/12/2026 09:25 — Avviso informativo condiviso in caricamento, verifica documento e validazione HR.
 */
import { useQuery } from "@tanstack/react-query";
import type { TipoCorso } from "@/lib/api";
import { getStoricoFormazione } from "@/lib/api/storico-formazione";
import { eCorsoPrimoSoccorso } from "../regole-corso";
import { verificaAggiornamento } from "./verifica-aggiornamento";
import { InformativaFormazione } from "./InformativaFormazione";
import { NOTA_PRIMO_SOCCORSO } from "./testi-informativa";

export function AvvisoAggiornamento({ cf, corso, esclusoId = "", dataCorso }: { cf: string; corso: TipoCorso | null | undefined; esclusoId?: string; dataCorso: string }) {
  const attivo = corso?.livello_specifico?.toLowerCase() === "aggiornamento";
  const codice = cf.trim().toUpperCase();
  const { data: storico, isError, isLoading } = useQuery({
    queryKey: ["attestati", "storico-formazione", codice], queryFn: () => getStoricoFormazione(codice),
    enabled: attivo && /^[A-Z0-9]{16}$/.test(codice),
  });
  if (!attivo || !corso) return null;
  if (isError) return <p role="alert" className="text-sm text-destructive">Impossibile verificare lo storico formativo: controllalo prima di approvare.</p>;
  if (isLoading) return <p className="text-sm text-muted-foreground">Verifica dello storico formativo…</p>;
  const riga = verificaAggiornamento(storico ?? [], corso, esclusoId, dataCorso);
  const decadenza = riga?.ciclo.stato === "decaduto" && !riga.ciclo.decadutoPerRitardo && !!riga.ciclo.dataUltimaEvidenza;
  const ps = eCorsoPrimoSoccorso(corso) && (riga?.ciclo.stato === "scaduto_sanabile" || riga?.ciclo.stato === "decaduto");
  if (!decadenza && !ps) return null;
  return <div className="space-y-2 rounded-lg border border-destructive/30 bg-destructive/5 p-3 text-sm" role="note">
    {decadenza && riga && <><p className="font-semibold text-destructive">Oltre dieci anni dall’ultima evidenza formativa valida alla data indicata: verificare l’ammissibilità dell’aggiornamento con l’ente formatore.</p><InformativaFormazione riga={riga} tipo="decadenza" /></>}
    {ps && <p>{NOTA_PRIMO_SOCCORSO}</p>}
    <p className="text-xs text-muted-foreground">Avviso informativo: non modifica né respinge automaticamente l’attestato.</p>
  </div>;
}
