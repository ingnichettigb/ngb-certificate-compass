/*
 * File:      CellaDocumento.tsx
 * Percorso:  src/features/scadenze/components/CellaDocumento.tsx
 * Data creazione: 12/12/2026
 * Revisioni:
 * - Rev 1 (12/12/2026 17:40): Colonna «Documento» di Scadenze: «Vedi» apre l'attestato collegato, altrimenti «Manca file».
 */
import { Eye } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { apriDaPercorsoInTutte, percorsoNelCloud } from "@/lib/api/cartelle-multiple";
import { avvisoNessunaCartella, avvisoPermesso, avvisoPopupBloccato } from "@/features/cartelle/avvisi-cartella";
import type { RigaScadenzaDati } from "../types";

/** true se la riga ha un attestato con il file collegato. */
export function haLinkAttestato(r: RigaScadenzaDati): boolean {
  return !r.daFormare && !!r.attestato.url_foto_fronte?.trim();
}

async function apri(percorso: string): Promise<void> {
  if (percorsoNelCloud(percorso)) {
    const { data } = await supabase.storage.from("attestati").createSignedUrl(percorso, 3600);
    if (data?.signedUrl) {
      window.open(data.signedUrl, "_blank", "noopener");
      return;
    }
  }
  const esito = await apriDaPercorsoInTutte(percorso);
  if (esito.motivo === "ok") return;
  if (esito.motivo === "nessuna_cartella") return avvisoNessunaCartella();
  if (esito.motivo === "permesso") return avvisoPermesso({ cartelle: esito.cartelleSenzaPermesso, riprova: () => void apri(percorso) });
  if (esito.motivo === "bloccato") return avvisoPopupBloccato();
  toast.error(`File «${esito.nomeFile}» non trovato`, { description: "Apri la scheda del lavoratore per agganciarlo di nuovo." });
}

export function CellaDocumento({ riga }: { riga: RigaScadenzaDati }) {
  if (riga.daFormare) return <span className="text-xs text-muted-foreground">Da formare</span>;
  const percorso = riga.attestato.url_foto_fronte?.trim();
  if (!percorso) {
    return (
      <span className="inline-flex items-center rounded-full border border-destructive/30 bg-destructive/10 px-2 py-0.5 text-xs font-semibold text-destructive">
        Manca file
      </span>
    );
  }
  return (
    <button
      type="button"
      onClick={(e) => {
        e.stopPropagation();
        void apri(percorso).catch(() => toast.error("Impossibile aprire l'attestato"));
      }}
      title={`Apri l'attestato: ${percorso}`}
      className="inline-flex items-center gap-1.5 rounded-md border border-emerald-600/30 bg-emerald-500/10 px-2 py-1 text-xs font-medium text-emerald-700 hover:bg-emerald-500/20 dark:text-emerald-400"
    >
      <Eye className="size-3.5" /> Vedi
    </button>
  );
}
