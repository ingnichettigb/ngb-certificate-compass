-- File: data_prima_nomina_incarichi.sql
-- Percorso: migrazione gestita per dipendenti_ruoli
-- Data creazione: 05/12/2026 08:23
-- Revisioni: Rev 1 — 05/12/2026 08:23 — Prima nomina con allineamento pregresso.
ALTER TABLE public.dipendenti_ruoli ADD COLUMN IF NOT EXISTS data_nomina date;
COMMENT ON COLUMN public.dipendenti_ruoli.data_nomina IS 'Data prima nomina dell incarico; distinta dalla data di assunzione e modificabile dall operatore.';
WITH prime AS (
 SELECT dr.id, min(a.data_corso) AS prima
 FROM public.dipendenti_ruoli dr
 JOIN public.ruoli_sicurezza r ON r.id = dr.ruolo_id
 LEFT JOIN public.regole_ruolo_corso reg ON reg.ruolo_codice = r.codice
 LEFT JOIN public.tipi_corso tc ON upper(tc.codice) = upper(reg.corso_base)
 LEFT JOIN public.attestati_caricati a ON a.dipendente_id = dr.dipendente_id AND a.tipo_corso_id = tc.id
   AND a.stato_validazione IN ('Approvato', 'File Attestato mancante', 'Manca attestato')
 GROUP BY dr.id
)
UPDATE public.dipendenti_ruoli dr SET data_nomina = CASE
 WHEN p.prima IS NULL THEN DATE '2026-09-01'
 WHEN extract(month FROM p.prima) < 9 THEN make_date(extract(year FROM p.prima)::int - 1, 9, 1)
 ELSE make_date(extract(year FROM p.prima)::int, 9, 1) END
FROM prime p WHERE dr.id = p.id AND dr.data_nomina IS NULL;