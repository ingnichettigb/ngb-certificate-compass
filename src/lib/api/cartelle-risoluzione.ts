/*
 * File:      cartelle-risoluzione.ts
 * Percorso:  src/lib/api/cartelle-risoluzione.ts
 * Data creaz: 07/11/2026
 * Revisioni:
 *   rev 1 — 07/11/2026 — Estratto da cartelle-multiple.ts: risoluzione del documento di un attestato. Nessun cambio di comportamento.
 *   rev 2 — 23/11/2026 — Il percorso su database «Archivio Attestati Sicurezza/…» è riconosciuto (prima serviva «Archivio Attestati/»), come in TabellaAttestati.
 *   rev 3 — 01/12/2026 16:20 — Riconosciuti anche i file del Modulo auto invio («CF/numero-fronte.jpg»): si aprono dal Cloud.
 *     Se un percorso non si trova sul PC si prova comunque il Cloud prima di dichiararlo mancante.
 */
import { supabase } from "@/integrations/supabase/client";
import { recuperaFileDaPercorsoInTutte } from "./cartelle-apertura";

export type RisoluzioneDocumento = {
  url: string | null;
  tipo: "locale" | "storage" | "mancante";
  isPdf: boolean;
  nomeFile: string;
  percorsoOriginale: string;
  sorgente?: "locale" | "storage" | "non_trovato";
};

/** Il percorso indica un file conservato nel Cloud (archivio, coda operatore o foto del Modulo auto invio)? */
export function percorsoNelCloud(percorso: string | null | undefined): boolean {
  const p = (percorso || "").trim();
  return (
    p.startsWith("Archivio Attestati") ||
    p.startsWith("Coda/") ||
    /^[A-Za-z0-9]{11,16}\/\d{10,}-(fronte|retro)\.[A-Za-z0-9]+$/.test(p)
  );
}

async function urlFirmato(percorso: string): Promise<string | null> {
  try {
    const { data } = await supabase.storage.from("attestati").createSignedUrl(percorso, 3600);
    return data?.signedUrl ?? null;
  } catch {
    return null;
  }
}

export async function risolviDocumentoAttestato(
  percorso: string | null | undefined,
): Promise<RisoluzioneDocumento> {
  const r = await risolviInterno(percorso);
  return { ...r, sorgente: r.tipo === "mancante" ? "non_trovato" : r.tipo };
}

async function risolviInterno(
  percorso: string | null | undefined,
): Promise<RisoluzioneDocumento> {
  const percorsoPulito = (percorso || "").trim();
  const nomeFile = percorsoPulito.replace(/\\/g, "/").split("/").pop() || percorsoPulito;
  const isPdf = nomeFile.toLowerCase().endsWith(".pdf") || percorsoPulito.toLowerCase().includes(".pdf");

  if (!percorsoPulito) {
    return {
      url: null,
      tipo: "mancante",
      isPdf: false,
      nomeFile: "",
      percorsoOriginale: "",
    };
  }

  if (percorsoNelCloud(percorsoPulito)) {
    const url = await urlFirmato(percorsoPulito);
    if (url) return { url, tipo: "storage", isPdf, nomeFile, percorsoOriginale: percorsoPulito };
  }

  const fileLocale = await recuperaFileDaPercorsoInTutte(percorsoPulito);
  if (fileLocale) {
    const urlBlob = URL.createObjectURL(fileLocale);
    return {
      url: urlBlob,
      tipo: "locale",
      isPdf,
      nomeFile,
      percorsoOriginale: percorsoPulito,
    };
  }

  // Ultimo tentativo: lo stesso percorso nel Cloud
  if (!percorsoNelCloud(percorsoPulito)) {
    const url = await urlFirmato(percorsoPulito);
    if (url) return { url, tipo: "storage", isPdf, nomeFile, percorsoOriginale: percorsoPulito };
  }

  return {
    url: null,
    tipo: "mancante",
    isPdf,
    nomeFile,
    percorsoOriginale: percorsoPulito,
  };
}
