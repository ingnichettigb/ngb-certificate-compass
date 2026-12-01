/*
 * File:          archivia-da-cloud.ts
 * Percorso:      src/features/hr/archivia-da-cloud.ts
 * Data creazione: 2026-12-01
 * Revisioni:
 *   - Rev 1 (2026-12-01 16:20): Archiviazione alla validazione dei file presenti nel Cloud (Modulo auto invio):
 *     chiede la cartella del PC, salva la copia rinominata nella sottocartella del lavoratore e sposta il file
 *     nel Cloud in «Archivio Attestati Sicurezza/<lavoratore>/<nome standard>».
 */
import { supabase } from "@/integrations/supabase/client";
import { CARTELLA_ARCHIVIO, cartellaDipendente, type Dipendente } from "@/lib/api";
import { scriviInCartella } from "@/lib/api/cartella-locale";

type FinestraConCartelle = Window & {
  showDirectoryPicker?: (o?: object) => Promise<FileSystemDirectoryHandle>;
};

/**
 * Chiede dove salvare la copia sul PC. Va chiamata subito al clic (il browser lo richiede).
 * Restituisce null se il browser non lo consente o l'utente annulla.
 */
export async function chiediCartellaDestinazione(): Promise<FileSystemDirectoryHandle | null> {
  const w = window as FinestraConCartelle;
  if (!w.showDirectoryPicker) return null;
  try {
    return await w.showDirectoryPicker({ mode: "readwrite", id: "archivio-attestati" });
  } catch {
    return null;
  }
}

export type EsitoArchiviazioneCloud = {
  percorsoCloud: string;
  /** Nome della cartella del PC in cui è stata salvata la copia, null se non salvata. */
  cartellaLocale: string | null;
};

/** Sposta il file nel Cloud con il nome standard e, se indicata, ne salva una copia nella cartella del PC. */
export async function archiviaFileDalCloud(opzioni: {
  percorsoAttuale: string;
  nuovoNome: string;
  dipendente: Dipendente;
  cartella: FileSystemDirectoryHandle | null;
}): Promise<EsitoArchiviazioneCloud> {
  const { percorsoAttuale, nuovoNome, dipendente, cartella } = opzioni;
  const bucket = supabase.storage.from("attestati");

  const { data: blob, error: errScarica } = await bucket.download(percorsoAttuale);
  if (errScarica || !blob) throw new Error(`File non trovato nel Cloud: ${percorsoAttuale}`);

  const sottocartella = cartellaDipendente(dipendente);
  const percorsoCloud = `${CARTELLA_ARCHIVIO}/${sottocartella}/${nuovoNome}`;

  if (percorsoCloud !== percorsoAttuale) {
    const { error: errCarica } = await bucket.upload(percorsoCloud, blob, {
      upsert: true,
      ...(blob.type ? { contentType: blob.type } : {}),
    });
    if (errCarica) throw errCarica;
    // Il file provvisorio viene tolto solo dopo che la copia rinominata è al sicuro.
    await bucket.remove([percorsoAttuale]);
  }

  let cartellaLocale: string | null = null;
  if (cartella) {
    const file = new File([blob], nuovoNome, { type: blob.type });
    const ok = await scriviInCartella(cartella, file, nuovoNome, sottocartella);
    if (ok) cartellaLocale = `${cartella.name}/${sottocartella}`;
  }

  return { percorsoCloud, cartellaLocale };
}
