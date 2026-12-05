/*
 * File: DialogDataNomina.tsx
 * Percorso: src/features/nomine/DialogDataNomina.tsx
 * Data creazione: 05/12/2026 08:24
 * Revisioni: Rev 1 — 05/12/2026 08:24 — Conferma e modifica della prima nomina.
 */
import { useEffect, useRef, useState } from "react";
import { CalendarDays, Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { registraDialogNomina, type RichiestaNomina } from "./conferma-nomina";
import { dataIsoValida } from "./date-nomina";

export function DialogDataNomina() {
  const [richiesta, setRichiesta] = useState<RichiestaNomina | null>(null);
  const [data, setData] = useState("");
  const corrente = useRef<RichiestaNomina | null>(null);
  useEffect(() => {
    const deregistra = registraDialogNomina((r) => {
      corrente.current?.risolvi(null);
      corrente.current = r;
      setData(r.data);
      setRichiesta(r);
    });
    return () => { deregistra(); corrente.current?.risolvi(null); };
  }, []);
  function chiudi(valore: string | null) {
    corrente.current?.risolvi(valore);
    corrente.current = null;
    setRichiesta(null);
  }
  return (
    <Dialog open={richiesta !== null} onOpenChange={(open) => { if (!open) chiudi(null); }}>
      <DialogContent className="z-[250] max-w-[calc(100%-2rem)] sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{richiesta?.modifica ? "Modifica data prima nomina" : "La data della nomina è questa?"}</DialogTitle>
          <DialogDescription>{richiesta?.nome}</DialogDescription>
        </DialogHeader>
        <form onSubmit={(e) => { e.preventDefault(); if (dataIsoValida(data)) chiudi(data); }} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="data-prima-nomina">Data prima nomina</Label>
            <Input id="data-prima-nomina" type="date" required value={data} onChange={(e) => setData(e.target.value)} />
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => chiudi(null)}>Annulla</Button>
            <Button type="submit" disabled={!dataIsoValida(data)}><Check className="h-4 w-4" />Conferma nomina<CalendarDays className="h-4 w-4" /></Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}