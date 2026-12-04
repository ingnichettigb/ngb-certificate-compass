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
- App ported from a colleague project; keep its code intact and change only branding unless asked — why: owner wants the working app as-is.
- Files live in private storage bucket "attestati" read via signed URLs — why: public buckets are blocked in this workspace.
- Store the normalized PNG logo on the Ditta record and use shared identity helpers and its query key for screens and PDFs — why: saved changes and removal propagate without expiring URLs or public storage.
- Tooltip informativi: un solo fumetto globale (`src/components/ui/aiuto-automatico.tsx`, testi in `aiuto-testi.ts`) letto da data-aiuto/title/aria-label/placeholder; per testi specifici aggiungere `data-aiuto` sull elemento — why: comportamento omogeneo e sempre dentro lo schermo.
- Scadenze period filter = cumulative checkboxes (`PeriodoScadenza`, `selezione-periodo.ts`, `SelettorePeriodo.tsx`), progressive thresholds (1 anno ⊃ 90 ⊃ 60 gg); reuse it on every screen that filters by expiry — why: one consistent, combinable filter across the app.
