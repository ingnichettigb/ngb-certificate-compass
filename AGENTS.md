<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.
<!-- LOVABLE:END -->

## Rules
- Keep A3 presentation helpers in their own module — the appointment-enabled A3 screen remains below the project file-size limit.
- Interactive role assignments use the shared first-appointment dialog; data imports use the API directly — keeps confirmation consistent without prompting during bulk imports.
- Store appointment dates per role assignment/site and use shared civil-date helpers for missing-training deadlines — keeps appointment dates separate from employment and course-cycle anchors.
- App ported from a colleague project; keep its code intact and change only branding unless asked — why: owner wants the working app as-is.
- Files live in private storage bucket "attestati" read via signed URLs — why: public buckets are blocked in this workspace.
- Store the normalized PNG logo on the Ditta record and use shared identity helpers and its query key for screens and PDFs — why: saved changes and removal propagate without expiring URLs or public storage.
- Tooltip informativi: un solo fumetto globale (`src/components/ui/aiuto-automatico.tsx`, testi in `aiuto-testi.ts`) letto da data-aiuto/title/aria-label/placeholder; per testi specifici aggiungere `data-aiuto` sull elemento — why: comportamento omogeneo e sempre dentro lo schermo.
- Scadenze period filter = cumulative checkboxes (`PeriodoScadenza`, `selezione-periodo.ts`, `SelettorePeriodo.tsx`), progressive thresholds (1 anno ⊃ 90 ⊃ 60 gg); reuse it on every screen that filters by expiry — why: one consistent, combinable filter across the app.
- Button/menu resting, active, open and checkbox-filter styles use one source, `src/components/ui/stile-bottoni.ts` (usato da Button, SelectTrigger, barra superiore, pillole-filtro); non definire stili di bottone locali — why: all menu states match the top navigation without local palettes.

- Keep print-selection filter presentation in FiltriStampaSelezione; the page owns existing selection state — why: preserve behavior while keeping both modules small.
- Evacuation-course top-up for worker refresher hours lives in src/features/scadenze/integrazione-evacuazione.ts and runs only on partial-hour Lavoratori groups — why: owner wants it counted only when needed, with a visible note.

- Keep training notices and printable texts in src/features/scadenze/informativa and reuse them in HR, upload and document verification — one source separates verified legal quotations from operational conclusions.
- Read notice history by the selected worker’s fiscal code and exclude the candidate certificate; evaluate at the candidate course date — filtered HR queues and the candidate itself cannot establish prior training credit.
