# Ecosistema MANZO AI — Restaurant Manager Control Room

Toolkit professionale autonomo per la direzione della ristorazione. Versione 0.20, International Compliance Index — Store Experience.

## Avvio

Sito statico HTML/CSS/JavaScript, senza build o dipendenze esterne. Aprire `index.html` tramite un server statico o GitHub Pages (branch `main`, cartella `/ (root)`).

Il progetto contiene dati sintetici e non è un gestionale certificato. Non inserire dati personali o aziendali reali. Lo storage è locale al browser e all'origine: prima di cambiare ambiente, esportare il backup JSON dal prototipo precedente e importarlo nel nuovo sito.

## Struttura

- `index.html`: struttura dell'applicazione
- `assets/css/style.css`: design Store responsive e stampa
- `assets/js/app.js`: logica applicativa e integrazione del laboratorio economico
- `docs/QA-v0.6.md`: rapporto QA del prototipo precedente
- `docs/ROADMAP.md`: prossimi traguardi

Progetto indipendente da [Risto-Lab](https://github.com/marcelojfc/risto-lab). Nessuna integrazione attiva. Le decisioni rimangono umane.

- `assets/js/finance.js`: modello economico e interfaccia del laboratorio mensile.
- `note-legali.html`: avvertenze di utilizzo e descrizione privacy.
- `docs/QA-v0.7.md`: esiti dei test di calcolo e limiti.

Uso personale didattico con dati sintetici. Nessuna vendita, account o backend. GitHub Pages può registrare IP per sicurezza. Vedi le note legali; prima di estendere il servizio serve definire l'informativa completa e i contatti del titolare.

- `assets/js/administration.js`: cassa, POS, RT simulato, prima nota, giornale, mastro e verifica documentale.
- `docs/QA-v0.8.md`: test aritmetici del modulo. I casi POS e contabili sono indipendenti dal turno.

- `assets/js/scheduler.js`: generatore automatico 7 giorni, 14 giorni e mese intero, con disponibilità ricorrenti e richieste per data. Proposta euristica, solo dati fittizi; limiti settimanali e riposi interni al periodo, non verifica CCNL. Export JSON e CSV.

- `assets/js/manager-home.js`: guida operativa dinamica, saluto locale facoltativo, tappe documentali e priorità della simulazione. Nessuna fase viene marcata automaticamente come verificata.

- `assets/js/journey.js`: giornate progressive, archivi locali (massimo 60 e limite dimensionale), verifiche pregresse, obiettivi settimanali e grafici; nessuna ripresa automatica. Il caso didattico esistente continua fra le giornate, non è un generatore di casi nuovi. Le configurazioni dei turni, il laboratorio mensile e i casi contabili indipendenti restano disponibili.

- `assets/js/control-room.js`: sala di controllo compatta, telemetria simulata, coda delle priorità, sequenza operativa e obiettivi settimanali. Schede separate per strumenti e storico. Nessun dato esterno in tempo reale.

- `assets/js/first-day.js`: preparazione al nuovo incarico, 10 schede documentali, tre casi con riscontro, dossier locale e collegamento alla giornata corrente senza sovrascrivere una data esistente. Roadmap orientativa 90 giorni, non simulazione integrale.

- `assets/js/daily-presidio.js`: apertura, chiavi e mandato, turni importati, presenze, proposta pause e cambi, pulizia, agenda ricorrente e manutenzione. Frequenze e procedure reali da configurare; nessuna certificazione.

- `assets/js/control-visual.js`: schema assonometrico, indicatori circolari e timeline turni derivati dal presidio locale. N/D per dati mancanti. Il prodotto appartiene all'Ecosistema MANZO AI.

- `assets/js/inspection.js`: sei casi istituzionali italiani, protocollo ACCO, richieste documentali, decisioni, azioni e riesame didattico. Registro persistente tra giornate, distinto dalle CAPA originali.

- `assets/js/ba-twin.js`: primo caso Digital Twin indipendente, scenario 01, 23 persone ipotizzate nell'organico, quattro emergenze, valutazione STOP/LIMIT/GO didattica, capacità e ricavi ipotetici, storico progressivo. Nessuna integrazione automatica con Bistrot MANZO.

- La simulazione 01 è il pannello iniziale; Bistrot resta laboratorio indipendente. Semafori con testo, registro ordinato, accessi diretti, presidio sintetico della simulazione e riporto anomalie. Nessun dato della simulazione proviene automaticamente da Bistrot.

- `assets/js/workspace.js`: profili locali di direzione/consulenza, selezione, archivi separati per chiave (legacy L1 invariato), confronto sintetico scenario, backup per locale. Limite 12 profili e quota browser. Nessun account o sincronizzazione.

- `assets/js/legal-index.js`: 22 riferimenti ufficiali iniziali, filtri territorio/materia/ricerca, giurisdizione locale, fonti distinte per UK. Indice documentale, non motore legale. Ricognizione 28/11/2026.

- v0.21 `assets/js/working-time.js`: screening ordinario adulti IT, ES, GB e NI, audit calendario e pause, riferimenti e JSON. Non certifica conformità. Scenario e laboratorio analitico del locale ancora separati.

- v0.22 (preview): `assets/js/command-center.js` e `assets/css/command-center.css` implementano il mockup approvato. Fondo bianco, palette semantica, pannelli compatti, indicatori derivati dal caso, accessi diretti. Nessun cambiamento ai motori operativi.

- v0.23: registro sicurezza alimentare dello scenario 01, fonti territoriali, temperature con limiti dichiarati, evidenze, non conformità e riesame persistente; blocco didattico GO/LIMIT. Non costituisce HACCP né attestazione.

- v0.24: registro amministrativo scenario 01 (cassa, POS, fatture, budget, scadenze), prima nota, EUR/GBP, eccezioni e fonti fiscali. Nessun invio o certificazione.

- v0.25: piano squadra nello scenario 01, importazione esplicita del calendario del locale, sostituzioni, pause e copertura, riferimento territoriale, riesame necessario per GO/LIMIT; giornate successive richiedono riconferma.

- v0.26: calendario operativo dello scenario (7/30 giorni), aperture e chiavi, fornitori, pulizia, rifiuti, manutenzione, caffè/rigenerazione/filtri; ricorrenze documentate e arretrati persistenti. Nessuna frequenza imposta; letture consumi manuali.

- v0.27: rapporto direzionale scenario 01 con fasce orarie, consuntivi e budget netti, coperti, conti, ore-persona e costo; totali per misura solo se completi, picco, ticket ponderato, CSV/JSON e stampa. Rapporto storico del laboratorio mantenuto separato.

- v0.28 (preview): rapporto settimanale lun–dom per locale e territorio, solo giornate archiviate, subtotali e medie ponderate sui giorni con tutte le misure complete, righe parziali e assenti esplicite; export JSON e stampa.

- v0.29 (preview): Performance Intelligence: confronto giorno precedente e stesso giorno settimana precedente, coppie settimanali omogenee, consuntivi categoria/reparto con quadrature, Food/Beverage/Prime Cost e report mensile con copertura esplicita. Dati manuali, solo scenario.

- v0.30 preview: Sprint 9.0, ora operativa esplicita, scadenze intra-giorno, gate conservativi, verifica sequenza e contenuto storico, recupero protetto di archivio non valido, ripristino atomico e separazione snapshot laboratorio/scenario. Nessuna autorizzazione reale.

- v0.31 preview: protezione registro locali, esportazione grezza di tutti gli archivi, ripristino registro validato, validazione prima di autosave e avviso persistente per modifiche non salvate, focus tastiera e reduced motion. Non ripristino atomico multi-locale.

- v0.32 preview: navigazione per otto aree dello scenario, accessi diretti e guida contestuale, laboratorio storico esplicitamente distinto. I registri esistenti non vengono cancellati o fusi; report e generatore turni mantengono le proprie fonti.
