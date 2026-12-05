export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "14.18"
  }
  public: {
    Tables: {
      argomenti_corso: {
        Row: {
          created_at: string
          id: string
          nome: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          nome: string
        }
        Update: {
          created_at?: string
          id?: string
          nome?: string
        }
        Relationships: []
      }
      attestati_caricati: {
        Row: {
          codice_fiscale: string
          created_at: string
          data_corso: string
          data_scadenza_calcolata: string | null
          data_validazione: string | null
          dipendente_id: string
          equivalenza_corso_atteso: string | null
          equivalenza_corso_svolto: string | null
          equivalenza_data: string | null
          equivalenza_esito: string | null
          equivalenza_nota: string | null
          equivalenza_rischio: string | null
          id: string
          note_rifiuto: string | null
          numero_attestato: string | null
          ore_dichiarate: number | null
          stato_validazione: string
          tipo_corso_id: string
          updated_at: string
          url_foto_fronte: string | null
          url_foto_retro: string | null
        }
        ComputedFields: never
        Insert: {
          codice_fiscale: string
          created_at?: string
          data_corso: string
          data_scadenza_calcolata?: string | null
          data_validazione?: string | null
          dipendente_id: string
          equivalenza_corso_atteso?: string | null
          equivalenza_corso_svolto?: string | null
          equivalenza_data?: string | null
          equivalenza_esito?: string | null
          equivalenza_nota?: string | null
          equivalenza_rischio?: string | null
          id?: string
          note_rifiuto?: string | null
          numero_attestato?: string | null
          ore_dichiarate?: number | null
          stato_validazione?: string
          tipo_corso_id: string
          updated_at?: string
          url_foto_fronte?: string | null
          url_foto_retro?: string | null
        }
        Update: {
          codice_fiscale?: string
          created_at?: string
          data_corso?: string
          data_scadenza_calcolata?: string | null
          data_validazione?: string | null
          dipendente_id?: string
          equivalenza_corso_atteso?: string | null
          equivalenza_corso_svolto?: string | null
          equivalenza_data?: string | null
          equivalenza_esito?: string | null
          equivalenza_nota?: string | null
          equivalenza_rischio?: string | null
          id?: string
          note_rifiuto?: string | null
          numero_attestato?: string | null
          ore_dichiarate?: number | null
          stato_validazione?: string
          tipo_corso_id?: string
          updated_at?: string
          url_foto_fronte?: string | null
          url_foto_retro?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "attestati_caricati_codice_fiscale_fkey"
            columns: ["codice_fiscale"]
            isOneToOne: false
            referencedRelation: "dipendenti"
            referencedColumns: ["codice_fiscale"]
          },
          {
            foreignKeyName: "attestati_caricati_dipendente_id_fkey"
            columns: ["dipendente_id"]
            isOneToOne: false
            referencedRelation: "dipendenti"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "attestati_caricati_tipo_corso_id_fkey"
            columns: ["tipo_corso_id"]
            isOneToOne: false
            referencedRelation: "tipi_corso"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "attestati_equivalenza_atteso_fkey"
            columns: ["equivalenza_corso_atteso"]
            isOneToOne: false
            referencedRelation: "tipi_corso"
            referencedColumns: ["codice"]
          },
          {
            foreignKeyName: "attestati_equivalenza_svolto_fkey"
            columns: ["equivalenza_corso_svolto"]
            isOneToOne: false
            referencedRelation: "tipi_corso"
            referencedColumns: ["codice"]
          },
        ]
      }
      categorie_corso: {
        Row: {
          macro_categoria: string
          updated_at: string
          visibile_lavoratore: boolean
        }
        ComputedFields: never
        Insert: {
          macro_categoria: string
          updated_at?: string
          visibile_lavoratore?: boolean
        }
        Update: {
          macro_categoria?: string
          updated_at?: string
          visibile_lavoratore?: boolean
        }
        Relationships: []
      }
      classi_concorso: {
        Row: {
          attivo: boolean
          codice: string
          created_at: string
          da_lavoratore: boolean
          denominazione: string | null
          id: string
          usi: number
        }
        ComputedFields: never
        Insert: {
          attivo?: boolean
          codice: string
          created_at?: string
          da_lavoratore?: boolean
          denominazione?: string | null
          id?: string
          usi?: number
        }
        Update: {
          attivo?: boolean
          codice?: string
          created_at?: string
          da_lavoratore?: boolean
          denominazione?: string | null
          id?: string
          usi?: number
        }
        Relationships: []
      }
      coda_valutazioni: {
        Row: {
          archiviato: boolean
          argomenti: string[]
          argomenti_mancanti: string[]
          codice_ateco: string | null
          codice_fiscale: string | null
          cognome: string | null
          created_at: string
          data_corso: string | null
          data_nascita: string | null
          email: string | null
          ente: string | null
          esito: string
          id: string
          integrazione: string | null
          inviato: boolean
          luogo_nascita: string | null
          mime_file: string | null
          nome: string | null
          nome_file: string | null
          note: string | null
          numero_attestato: string | null
          ore: number | null
          percorso_file: string | null
          reparto: string | null
          tipo_corso_id: string | null
          tipo_corso_nome: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          archiviato?: boolean
          argomenti?: string[]
          argomenti_mancanti?: string[]
          codice_ateco?: string | null
          codice_fiscale?: string | null
          cognome?: string | null
          created_at?: string
          data_corso?: string | null
          data_nascita?: string | null
          email?: string | null
          ente?: string | null
          esito?: string
          id?: string
          integrazione?: string | null
          inviato?: boolean
          luogo_nascita?: string | null
          mime_file?: string | null
          nome?: string | null
          nome_file?: string | null
          note?: string | null
          numero_attestato?: string | null
          ore?: number | null
          percorso_file?: string | null
          reparto?: string | null
          tipo_corso_id?: string | null
          tipo_corso_nome?: string | null
          updated_at?: string
        }
        Update: {
          archiviato?: boolean
          argomenti?: string[]
          argomenti_mancanti?: string[]
          codice_ateco?: string | null
          codice_fiscale?: string | null
          cognome?: string | null
          created_at?: string
          data_corso?: string | null
          data_nascita?: string | null
          email?: string | null
          ente?: string | null
          esito?: string
          id?: string
          integrazione?: string | null
          inviato?: boolean
          luogo_nascita?: string | null
          mime_file?: string | null
          nome?: string | null
          nome_file?: string | null
          note?: string | null
          numero_attestato?: string | null
          ore?: number | null
          percorso_file?: string | null
          reparto?: string | null
          tipo_corso_id?: string | null
          tipo_corso_nome?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      dipendenti: {
        Row: {
          classe_concorso: string | null
          codice_ateco: string | null
          codice_fiscale: string
          cognome: string
          created_at: string
          data_assunzione: string | null
          data_cessazione: string | null
          data_fine_contratto: string | null
          data_nascita: string | null
          email: string | null
          id: string
          luogo_nascita: string | null
          materia: string | null
          nome: string
          note_contratto: string | null
          reparto: string | null
          sede_id: string
          sottoreparto: string | null
          stato_lavoratore: string
          tipo_contratto: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          classe_concorso?: string | null
          codice_ateco?: string | null
          codice_fiscale: string
          cognome: string
          created_at?: string
          data_assunzione?: string | null
          data_cessazione?: string | null
          data_fine_contratto?: string | null
          data_nascita?: string | null
          email?: string | null
          id?: string
          luogo_nascita?: string | null
          materia?: string | null
          nome: string
          note_contratto?: string | null
          reparto?: string | null
          sede_id: string
          sottoreparto?: string | null
          stato_lavoratore?: string
          tipo_contratto?: string
          updated_at?: string
        }
        Update: {
          classe_concorso?: string | null
          codice_ateco?: string | null
          codice_fiscale?: string
          cognome?: string
          created_at?: string
          data_assunzione?: string | null
          data_cessazione?: string | null
          data_fine_contratto?: string | null
          data_nascita?: string | null
          email?: string | null
          id?: string
          luogo_nascita?: string | null
          materia?: string | null
          nome?: string
          note_contratto?: string | null
          reparto?: string | null
          sede_id?: string
          sottoreparto?: string | null
          stato_lavoratore?: string
          tipo_contratto?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "dipendenti_sede_id_fkey"
            columns: ["sede_id"]
            isOneToOne: false
            referencedRelation: "sedi"
            referencedColumns: ["id"]
          },
        ]
      }
      dipendenti_ruoli: {
        Row: {
          created_at: string
          data_nomina: string | null
          dipendente_id: string
          id: string
          ruolo_id: string
          sede_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          data_nomina?: string | null
          dipendente_id: string
          id?: string
          ruolo_id: string
          sede_id: string
        }
        Update: {
          created_at?: string
          data_nomina?: string | null
          dipendente_id?: string
          id?: string
          ruolo_id?: string
          sede_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "dipendenti_ruoli_dipendente_id_fkey"
            columns: ["dipendente_id"]
            isOneToOne: false
            referencedRelation: "dipendenti"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "dipendenti_ruoli_ruolo_id_fkey"
            columns: ["ruolo_id"]
            isOneToOne: false
            referencedRelation: "ruoli_sicurezza"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "dipendenti_ruoli_sede_id_fkey"
            columns: ["sede_id"]
            isOneToOne: false
            referencedRelation: "sedi"
            referencedColumns: ["id"]
          },
        ]
      }
      ditta: {
        Row: {
          aspp: string | null
          cap: string | null
          codice_fiscale: string | null
          codici_ateco: NonNullable<Json>
          comune: string | null
          created_at: string
          datore_di_lavoro: string | null
          e_scuola: boolean
          email: string | null
          email_mittente_resend: string | null
          id: boolean
          indirizzo: string | null
          intestazione_ufficiale: string | null
          livello_antincendio: number | null
          logo_data_url: string | null
          medico_competente: string | null
          n_lavoratori_data_aggiornamento: string | null
          n_lavoratori_dichiarato: number | null
          organigramma_voci: NonNullable<Json>
          partita_iva: string | null
          pec: string | null
          presenze_contemporanee_max: number | null
          presenze_data_aggiornamento: string | null
          provincia: string | null
          ragione_sociale: string
          referente: string | null
          reparti_rischio_differenziato: boolean
          rischio_ditta: string | null
          rls: string | null
          rspp: string | null
          sito_web: string | null
          telefono: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          aspp?: string | null
          cap?: string | null
          codice_fiscale?: string | null
          codici_ateco?: NonNullable<Json>
          comune?: string | null
          created_at?: string
          datore_di_lavoro?: string | null
          e_scuola?: boolean
          email?: string | null
          email_mittente_resend?: string | null
          id?: boolean
          indirizzo?: string | null
          intestazione_ufficiale?: string | null
          livello_antincendio?: number | null
          logo_data_url?: string | null
          medico_competente?: string | null
          n_lavoratori_data_aggiornamento?: string | null
          n_lavoratori_dichiarato?: number | null
          organigramma_voci?: NonNullable<Json>
          partita_iva?: string | null
          pec?: string | null
          presenze_contemporanee_max?: number | null
          presenze_data_aggiornamento?: string | null
          provincia?: string | null
          ragione_sociale?: string
          referente?: string | null
          reparti_rischio_differenziato?: boolean
          rischio_ditta?: string | null
          rls?: string | null
          rspp?: string | null
          sito_web?: string | null
          telefono?: string | null
          updated_at?: string
        }
        Update: {
          aspp?: string | null
          cap?: string | null
          codice_fiscale?: string | null
          codici_ateco?: NonNullable<Json>
          comune?: string | null
          created_at?: string
          datore_di_lavoro?: string | null
          e_scuola?: boolean
          email?: string | null
          email_mittente_resend?: string | null
          id?: boolean
          indirizzo?: string | null
          intestazione_ufficiale?: string | null
          livello_antincendio?: number | null
          logo_data_url?: string | null
          medico_competente?: string | null
          n_lavoratori_data_aggiornamento?: string | null
          n_lavoratori_dichiarato?: number | null
          organigramma_voci?: NonNullable<Json>
          partita_iva?: string | null
          pec?: string | null
          presenze_contemporanee_max?: number | null
          presenze_data_aggiornamento?: string | null
          provincia?: string | null
          ragione_sociale?: string
          referente?: string | null
          reparti_rischio_differenziato?: boolean
          rischio_ditta?: string | null
          rls?: string | null
          rspp?: string | null
          sito_web?: string | null
          telefono?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      documenti_attestati: {
        Row: {
          codice_fiscale: string
          created_at: string
          data_scadenza: string
          dipendente_id: string
          id: string
          nome_file: string
          percorso_file: string
          tipo_attestato: string
          tipo_personalizzato: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          codice_fiscale: string
          created_at?: string
          data_scadenza: string
          dipendente_id: string
          id?: string
          nome_file: string
          percorso_file: string
          tipo_attestato: string
          tipo_personalizzato?: string | null
          updated_at?: string
        }
        Update: {
          codice_fiscale?: string
          created_at?: string
          data_scadenza?: string
          dipendente_id?: string
          id?: string
          nome_file?: string
          percorso_file?: string
          tipo_attestato?: string
          tipo_personalizzato?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "documenti_attestati_dipendente_id_fkey"
            columns: ["dipendente_id"]
            isOneToOne: false
            referencedRelation: "dipendenti"
            referencedColumns: ["id"]
          },
        ]
      }
      gruppi_primo_soccorso: {
        Row: {
          applica: boolean
          created_at: string
          gruppo: string
          id: string
          indice_inail: string
          lavoratori: string
          nota: string | null
          ordine: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          applica?: boolean
          created_at?: string
          gruppo: string
          id?: string
          indice_inail?: string
          lavoratori: string
          nota?: string | null
          ordine?: number
          updated_at?: string
        }
        Update: {
          applica?: boolean
          created_at?: string
          gruppo?: string
          id?: string
          indice_inail?: string
          lavoratori?: string
          nota?: string | null
          ordine?: number
          updated_at?: string
        }
        Relationships: []
      }
      gruppi_tariffa_inail: {
        Row: {
          anno: number | null
          applica: boolean
          created_at: string
          descrizione: string
          gestione: string | null
          id: string
          indice_inabilita: number | null
          oltre_4: boolean
          ordine: number
          tasso: number | null
          updated_at: string
          voce: string
        }
        ComputedFields: never
        Insert: {
          anno?: number | null
          applica?: boolean
          created_at?: string
          descrizione?: string
          gestione?: string | null
          id?: string
          indice_inabilita?: number | null
          oltre_4?: boolean
          ordine?: number
          tasso?: number | null
          updated_at?: string
          voce: string
        }
        Update: {
          anno?: number | null
          applica?: boolean
          created_at?: string
          descrizione?: string
          gestione?: string | null
          id?: string
          indice_inabilita?: number | null
          oltre_4?: boolean
          ordine?: number
          tasso?: number | null
          updated_at?: string
          voce?: string
        }
        Relationships: []
      }
      integrazioni_dvr: {
        Row: {
          argomenti_mancanti: string[]
          attestato_chiusura_id: string | null
          attestato_origine_id: string | null
          created_at: string
          data_chiusura: string | null
          data_richiesta: string
          descrizione: string
          dipendente_id: string
          id: string
          ore: number | null
          stato: string
          tipo_corso_nome: string | null
        }
        ComputedFields: never
        Insert: {
          argomenti_mancanti?: string[]
          attestato_chiusura_id?: string | null
          attestato_origine_id?: string | null
          created_at?: string
          data_chiusura?: string | null
          data_richiesta?: string
          descrizione: string
          dipendente_id: string
          id?: string
          ore?: number | null
          stato?: string
          tipo_corso_nome?: string | null
        }
        Update: {
          argomenti_mancanti?: string[]
          attestato_chiusura_id?: string | null
          attestato_origine_id?: string | null
          created_at?: string
          data_chiusura?: string | null
          data_richiesta?: string
          descrizione?: string
          dipendente_id?: string
          id?: string
          ore?: number | null
          stato?: string
          tipo_corso_nome?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "integrazioni_dvr_attestato_chiusura_id_fkey"
            columns: ["attestato_chiusura_id"]
            isOneToOne: false
            referencedRelation: "attestati_caricati"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "integrazioni_dvr_attestato_origine_id_fkey"
            columns: ["attestato_origine_id"]
            isOneToOne: false
            referencedRelation: "attestati_caricati"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "integrazioni_dvr_dipendente_id_fkey"
            columns: ["dipendente_id"]
            isOneToOne: false
            referencedRelation: "dipendenti"
            referencedColumns: ["id"]
          },
        ]
      }
      materie: {
        Row: {
          attivo: boolean
          classe_concorso: string | null
          created_at: string
          da_lavoratore: boolean
          id: string
          nome: string
          usi: number
        }
        ComputedFields: never
        Insert: {
          attivo?: boolean
          classe_concorso?: string | null
          created_at?: string
          da_lavoratore?: boolean
          id?: string
          nome: string
          usi?: number
        }
        Update: {
          attivo?: boolean
          classe_concorso?: string | null
          created_at?: string
          da_lavoratore?: boolean
          id?: string
          nome?: string
          usi?: number
        }
        Relationships: []
      }
      modelli_nomina: {
        Row: {
          chiusura: string
          corpo: string
          etichetta_firma: string
          formazione: string
          introduzione: string
          nota_firma: string
          oggetto: string
          tipo: string
          titolo: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          chiusura?: string
          corpo?: string
          etichetta_firma?: string
          formazione?: string
          introduzione?: string
          nota_firma?: string
          oggetto: string
          tipo: string
          titolo: string
          updated_at?: string
        }
        Update: {
          chiusura?: string
          corpo?: string
          etichetta_firma?: string
          formazione?: string
          introduzione?: string
          nota_firma?: string
          oggetto?: string
          tipo?: string
          titolo?: string
          updated_at?: string
        }
        Relationships: []
      }
      note_valutazione: {
        Row: {
          created_at: string
          id: string
          testo: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          testo: string
        }
        Update: {
          created_at?: string
          id?: string
          testo?: string
        }
        Relationships: []
      }
      opzioni_integrazione: {
        Row: {
          created_at: string
          etichetta: string
          id: string
          ore: number | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          etichetta: string
          id?: string
          ore?: number | null
        }
        Update: {
          created_at?: string
          etichetta?: string
          id?: string
          ore?: number | null
        }
        Relationships: []
      }
      regole_ruolo_corso: {
        Row: {
          applica: boolean
          corso_aggiornamento: string | null
          corso_base: string | null
          created_at: string
          id: string
          ordine: number
          parametro: string
          ruolo: string | null
          ruolo_codice: string
          updated_at: string
          valore: string
        }
        ComputedFields: never
        Insert: {
          applica?: boolean
          corso_aggiornamento?: string | null
          corso_base?: string | null
          created_at?: string
          id?: string
          ordine?: number
          parametro?: string
          ruolo?: string | null
          ruolo_codice: string
          updated_at?: string
          valore?: string
        }
        Update: {
          applica?: boolean
          corso_aggiornamento?: string | null
          corso_base?: string | null
          created_at?: string
          id?: string
          ordine?: number
          parametro?: string
          ruolo?: string | null
          ruolo_codice?: string
          updated_at?: string
          valore?: string
        }
        Relationships: [
          {
            foreignKeyName: "regole_ruolo_corso_agg_fkey"
            columns: ["corso_aggiornamento"]
            isOneToOne: false
            referencedRelation: "tipi_corso"
            referencedColumns: ["codice"]
          },
          {
            foreignKeyName: "regole_ruolo_corso_base_fkey"
            columns: ["corso_base"]
            isOneToOne: false
            referencedRelation: "tipi_corso"
            referencedColumns: ["codice"]
          },
          {
            foreignKeyName: "regole_ruolo_corso_ruolo_fkey"
            columns: ["ruolo_codice"]
            isOneToOne: false
            referencedRelation: "ruoli_sicurezza"
            referencedColumns: ["codice"]
          },
        ]
      }
      reparti: {
        Row: {
          attivo: boolean
          created_at: string
          id: string
          livello_rischio: string | null
          nome: string
          ordine: number
          richiede_classe_concorso: boolean
        }
        ComputedFields: never
        Insert: {
          attivo?: boolean
          created_at?: string
          id?: string
          livello_rischio?: string | null
          nome: string
          ordine?: number
          richiede_classe_concorso?: boolean
        }
        Update: {
          attivo?: boolean
          created_at?: string
          id?: string
          livello_rischio?: string | null
          nome?: string
          ordine?: number
          richiede_classe_concorso?: boolean
        }
        Relationships: []
      }
      rischio_ateco: {
        Row: {
          applica: boolean
          codice: string
          created_at: string
          descrizione: string
          fonte: string | null
          id: string
          ordine: number
          rischio: string
          updated_at: string
          versione_ateco: string
        }
        ComputedFields: never
        Insert: {
          applica?: boolean
          codice: string
          created_at?: string
          descrizione?: string
          fonte?: string | null
          id?: string
          ordine?: number
          rischio: string
          updated_at?: string
          versione_ateco?: string
        }
        Update: {
          applica?: boolean
          codice?: string
          created_at?: string
          descrizione?: string
          fonte?: string | null
          id?: string
          ordine?: number
          rischio?: string
          updated_at?: string
          versione_ateco?: string
        }
        Relationships: []
      }
      ruoli_sicurezza: {
        Row: {
          applica: boolean
          attivo: boolean
          codice: string | null
          created_at: string
          descrizione: string | null
          id: string
          macro_categoria: string | null
          nome: string
          obbligatorio_tutti: boolean
          ordine: number
          richiede: string | null
          tipo: string
        }
        ComputedFields: never
        Insert: {
          applica?: boolean
          attivo?: boolean
          codice?: string | null
          created_at?: string
          descrizione?: string | null
          id?: string
          macro_categoria?: string | null
          nome: string
          obbligatorio_tutti?: boolean
          ordine?: number
          richiede?: string | null
          tipo?: string
        }
        Update: {
          applica?: boolean
          attivo?: boolean
          codice?: string | null
          created_at?: string
          descrizione?: string | null
          id?: string
          macro_categoria?: string | null
          nome?: string
          obbligatorio_tutti?: boolean
          ordine?: number
          richiede?: string | null
          tipo?: string
        }
        Relationships: [
          {
            foreignKeyName: "ruoli_sicurezza_richiede_fkey"
            columns: ["richiede"]
            isOneToOne: false
            referencedRelation: "ruoli_sicurezza"
            referencedColumns: ["codice"]
          },
        ]
      }
      sedi: {
        Row: {
          attiva: boolean
          cap: string | null
          comune: string | null
          created_at: string
          id: string
          indirizzo: string | null
          is_principale: boolean
          nome: string
          ordine: number
          persone_max: number | null
          provincia: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          attiva?: boolean
          cap?: string | null
          comune?: string | null
          created_at?: string
          id?: string
          indirizzo?: string | null
          is_principale?: boolean
          nome: string
          ordine?: number
          persone_max?: number | null
          provincia?: string | null
          updated_at?: string
        }
        Update: {
          attiva?: boolean
          cap?: string | null
          comune?: string | null
          created_at?: string
          id?: string
          indirizzo?: string | null
          is_principale?: boolean
          nome?: string
          ordine?: number
          persone_max?: number | null
          provincia?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      soglie_ditta: {
        Row: {
          a: number | null
          ambito: string
          applica: boolean
          attiva: boolean
          da: number
          esito: string
          etichetta: string
          id: string
          note: string | null
          ordine: number
        }
        ComputedFields: never
        Insert: {
          a?: number | null
          ambito: string
          applica?: boolean
          attiva?: boolean
          da: number
          esito: string
          etichetta: string
          id?: string
          note?: string | null
          ordine?: number
        }
        Update: {
          a?: number | null
          ambito?: string
          applica?: boolean
          attiva?: boolean
          da?: number
          esito?: string
          etichetta?: string
          id?: string
          note?: string | null
          ordine?: number
        }
        Relationships: []
      }
      sottoreparti: {
        Row: {
          attivo: boolean
          codice: string | null
          created_at: string
          id: string
          nome: string
          ordine: number
          reparto_id: string
        }
        ComputedFields: never
        Insert: {
          attivo?: boolean
          codice?: string | null
          created_at?: string
          id?: string
          nome: string
          ordine?: number
          reparto_id: string
        }
        Update: {
          attivo?: boolean
          codice?: string | null
          created_at?: string
          id?: string
          nome?: string
          ordine?: number
          reparto_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "sottoreparti_reparto_id_fkey"
            columns: ["reparto_id"]
            isOneToOne: false
            referencedRelation: "reparti"
            referencedColumns: ["id"]
          },
        ]
      }
      tipi_corso: {
        Row: {
          anni_aggiornamento: number | null
          codice: string | null
          codice_corso_aggiornamento: string | null
          created_at: string
          durata_validita_anni: number | null
          id: string
          livello_rischio: string | null
          livello_specifico: string
          macro_categoria: string
          nome_corso: string
          ordine: number | null
          ore_aggiornamento: number | null
          ore_minime_legge: number | null
          tolleranza_ritardo_mesi: number | null
          updated_at: string
          visibile_lavoratore: boolean | null
        }
        ComputedFields: never
        Insert: {
          anni_aggiornamento?: number | null
          codice?: string | null
          codice_corso_aggiornamento?: string | null
          created_at?: string
          durata_validita_anni?: number | null
          id?: string
          livello_rischio?: string | null
          livello_specifico: string
          macro_categoria: string
          nome_corso: string
          ordine?: number | null
          ore_aggiornamento?: number | null
          ore_minime_legge?: number | null
          tolleranza_ritardo_mesi?: number | null
          updated_at?: string
          visibile_lavoratore?: boolean | null
        }
        Update: {
          anni_aggiornamento?: number | null
          codice?: string | null
          codice_corso_aggiornamento?: string | null
          created_at?: string
          durata_validita_anni?: number | null
          id?: string
          livello_rischio?: string | null
          livello_specifico?: string
          macro_categoria?: string
          nome_corso?: string
          ordine?: number | null
          ore_aggiornamento?: number | null
          ore_minime_legge?: number | null
          tolleranza_ritardo_mesi?: number | null
          updated_at?: string
          visibile_lavoratore?: boolean | null
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      registra_classe_concorso: {
        Args: { p_codice: string; p_denominazione?: string }
        Returns: undefined
      }
      registra_materia: {
        Args: { p_classe?: string; p_nome: string }
        Returns: undefined
      }
      sede_principale_id: { Args: Record<PropertyKey, never>; Returns: string }
    }
    Enums: {
      [_ in never]: never
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {},
  },
} as const
