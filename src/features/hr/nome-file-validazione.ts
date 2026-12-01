/*
 * File:          nome-file-validazione.ts
 * Percorso:      src/features/hr/nome-file-validazione.ts
 * Data creazione: 2026-10-28
 * Revisioni:
 *   - Rev 1 (2026-10-28 14:15): Generatore nome file per rinomina e archiviazione
 *     secondo la convenzione: CODICE_CORSO-COGNOME-NOME-TIPO_DI_CORSO-ORE-CF.pdf
 *   - Rev 2 (2026-10-28 14:17): Campi reali del catalogo corsi (nome_corso, ore_minime_legge).
 *   - Rev 3 (2026-12-01 16:20): Uniformato all'unica convenzione dell'archivio (nomeFileStandard):
 *     «CODICE - AAAA-MM_COGNOME_NOME_CF_CORSO.est»; l'estensione del file originale (pdf, jpg, png…) è conservata.
 */
import type { Attestato, TipoCorso } from "@/lib/api";
import { nomeFileStandard } from "@/features/operatore/nome-file";

/** Estensione del file originale (in minuscolo), «pdf» se non riconoscibile. */
export function estensioneDaPercorso(percorso: string | null | undefined): string {
  const nome = (percorso || "").replace(/\\/g, "/").split("/").pop() || "";
  const m = nome.match(/\.([A-Za-z0-9]{2,5})$/);
  return m?.[1] ? m[1].toLowerCase().replace("jpeg", "jpg") : "pdf";
}

export function generaNomeFileRinominato(
  attestato: Attestato,
  corsoSelezionato?: TipoCorso | null,
  dataCorso?: string | null,
  percorsoOriginale?: string | null,
): string {
  const d = attestato.dipendenti;
  const corso = corsoSelezionato ?? attestato.tipi_corso ?? null;
  const nome = nomeFileStandard({
    data_corso: (dataCorso || attestato.data_corso || "").slice(0, 10),
    cognome: (d?.cognome || "").trim().toUpperCase(),
    nome: (d?.nome || "").trim().toUpperCase(),
    codice_fiscale: (d?.codice_fiscale || attestato.codice_fiscale || "").trim().toUpperCase(),
    tipo_corso_nome: corso?.nome_corso || "",
    tipo_corso_codice: corso?.codice || "",
  });
  const ext = estensioneDaPercorso(percorsoOriginale ?? attestato.url_foto_fronte ?? attestato.url_foto_retro);
  return nome.replace(/\.pdf$/, `.${ext}`);
}
