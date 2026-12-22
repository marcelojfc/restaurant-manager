/* Ecosistema MANZO AI — Restaurant Manager: "Chiedi al tuo locale".
 * A local question engine over the data already on the page (Home cockpit or Control
 * Room scenario 01). It runs only in this browser: no network request, no AI service.
 * It never certifies legal, HACCP, fiscal or labour compliance: it reports the
 * simulated status and sends the user to the documented area. Decisions stay human.
 */
(function () {
  'use strict';
  const norm = v => String(v || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[’']/g, ' ').replace(/[^a-z0-9%.,\s-]/g, ' ').replace(/\s+/g, ' ').trim();
  const has = (q, re) => re.test(q);
  const euro = n => Number(n).toLocaleString('it-IT', { style: 'currency', currency: 'EUR', maximumFractionDigits: 0, useGrouping: 'always' });
  const points = n => { const v = Math.abs(n).toLocaleString('it-IT'); return v + (Math.abs(n) === 1 ? ' punto' : ' punti'); };
  const lower = t => t ? t[0].toLowerCase() + t.slice(1) : t;
  const pctOf = (v, g) => Math.round(v / g * 100) + '%';
  const NO_CERT = 'Questa risposta non attesta conformità né autorizza la ripresa: la verifica e la decisione restano del responsabile, con le evidenze documentate.';

  function intentOf(q) {
    if (!q || has(q, /^(aiuto|help|esempi|\?|cosa (puoi|sai) fare.*)$/)) return 'help';
    if (has(q, /conform|a norma|in regola con|certific|legal|ispezion|asl|nas|sanzion/)) return 'compliance';
    if (has(q, /perche|stop|posso (aprire|ripartire|servire|riprendere)|si puo (aprire|servire)|\bgo\b|\blimit\b|blocc/)) return 'why';
    if (has(q, /food ?cost|costo (del )?cibo|materie prime/)) return 'food';
    if (has(q, /incass|fattur|ricav|soldi|vendit|cassa|pos\b/)) return 'revenue';
    if (has(q, /copert|clienti|domanda|capacita|prenotaz/)) return 'covers';
    if (has(q, /chi manca|personale|squadra|presenz|camerier|ranghi|pause|cambi|staff|turni/)) return 'staff';
    if (has(q, /scadenz|entro|agenda|calendario|manutenz|rifiuti|caffe/)) return 'deadlines';
    if (has(q, /chiusur|chiudere|fine turno|passaggio/)) return 'closing';
    if (has(q, /fornitor|consegn|ordin|merce|ricevim/)) return 'suppliers';
    if (has(q, /cucina|frigo|temperatur|igien|haccp|sicurezza alimentare|allag|piastra/)) return 'kitchen';
    if (has(q, /cosa (devo|posso) fare|cosa faccio|adesso|priorit|prossim|da fare|urgent|subito/)) return 'next';
    if (has(q, /come (sta|va)|riepilog|situazion|stato|obiettiv|kpi|oggi/)) return 'overview';
    return 'unknown';
  }

  /* ---------- Source 1: Home cockpit (index.html) ---------- */
  function cockpit() {
    const sev = { urgent: 2, attention: 1, ok: 0 }, lab = { urgent: 'Urgente', attention: 'Attenzione', ok: 'In regola' };
    const close = () => $('ask-dialog')?.close();
    const openA = a => ({ label: 'Apri: ' + a.label, run: () => { close(); openAction(a); } });
    const openAr = a => ({ label: 'Apri area ' + a.name, run: () => { close(); openArea(a); } });
    const tool = (dest, label) => ({ label: label || 'Apri lo strumento gestionale', run: () => { location.href = './workspace.html?area=' + dest; } });
    const m = id => metrics().find(x => x.id === id), area = id => getAreas().find(a => a.id === id);
    const open = () => actionDefs.filter(a => !store.done[a.id]).sort((a, b) => sev[b.state] - sev[a.state] || a.time.localeCompare(b.time));
    const deadlines = () => [...document.querySelectorAll('.deadline-list li')].map(li => [...li.children].map(c => c.textContent.trim()).join(' · '));
    return {
      name: 'cockpit',
      examples: ['Cosa devo fare adesso?', 'Perché è STOP?', 'Come sta andando oggi?', 'Chi manca in sala?', 'Come va il food cost?', 'Quali scadenze ho?'],
      next() {
        const list = open();
        if (!list.length) return { title: 'Azioni registrate', text: ['Le tre azioni sono registrate. Verifica gli esiti: la spunta non chiude il rischio.'], actions: [] };
        return { title: 'Cosa fare adesso', text: list.map((a, i) => `${i + 1}. ${a.label} — ${a.owner}, entro le ${a.time} (${lab[a.state]}).`), why: 'Ordine: prima gli urgenti, poi per orario.', actions: [openA(list[0])] };
      },
      why() {
        const areas = getAreas(), urg = areas.filter(a => a.state === 'urgent'), att = areas.filter(a => a.state === 'attention');
        const text = [];
        if (!store.done.cold) text.push('STOP consigliato in cucina: il frigorifero è in anomalia. Isola i prodotti e verifica secondo il piano di autocontrollo (azione 1).');
        else text.push('L’azione sul frigorifero è registrata, ma la ripresa richiede una verifica documentata dell’esito.');
        if (urg.length) text.push('Aree urgenti: ' + urg.map(a => a.name + ' (' + a.reason + ')').join(', ') + '.');
        if (att.length) text.push('In attenzione: ' + att.map(a => a.name + ' (' + a.reason + ')').join(', ') + '.');
        text.push(NO_CERT);
        return { title: 'Perché STOP', text, actions: [openA(actionDefs[0]), openAr(area('cucina'))] };
      },
      compliance() { const r = this.why(); r.title = 'Conformità'; r.text.unshift('Posso dirti lo stato della simulazione, non se il locale è conforme.'); return r; },
      overview() {
        const ms = metrics();
        const text = ms.map(x => Number.isFinite(x.value) ? `${x.name}: ${x.display} (${x.target}) — ${lab[x.state]}.` : `${x.name}: dato mancante.`);
        const areas = getAreas();
        text.push(`Aree: ${areas.filter(a => a.state === 'urgent').length} urgenti, ${areas.filter(a => a.state === 'attention').length} in attenzione, ${areas.filter(a => a.state === 'ok').length} in regola.`);
        return { title: 'Come sta andando oggi', text, why: rules, actions: [] };
      },
      food() {
        const f = m('food');
        if (!Number.isFinite(f.value)) return { title: 'Food cost', text: ['Il food cost non è inserito.'], actions: [{ label: 'Inserisci il dato di esempio', run: () => { close(); openData(); } }] };
        const gap = f.value - 30;
        return { title: 'Food cost', text: [`Food cost ${f.display}, massimo 30%: ${lab[f.state]}.`, gap > 0 ? `Sei ${points(gap)} sopra il limite.` : gap === 0 ? 'Sei esattamente al limite.' : `Sei ${points(gap)} sotto il limite.`], why: 'In regola fino al 30%, attenzione fino al 35%, urgente oltre.', actions: [{ label: 'Modifica il dato di esempio', run: () => { close(); openData(); } }] };
      },
      revenue() { const r = m('revenue'); return { title: 'Incasso', text: [`Incasso ${r.display} su ${euro(r.goal)} (${pctOf(r.value, r.goal)} dell’obiettivo): ${lab[r.state]}.`, `Mancano ${euro(r.goal - r.value)} all’obiettivo.`], why: 'In regola dal 90% dell’obiettivo, attenzione dal 60%.', actions: [openAr(area('cassa'))] }; },
      covers() { const c = m('covers'); return { title: 'Coperti', text: [`${c.display} coperti (${pctOf(c.value, c.goal)} dell’obiettivo): ${lab[c.state]}.`, 'Riesamina la capacità della sala con l’azione 2.'], actions: [openAr(area('sala'))] }; },
      staff() { const p = m('presence'); return { title: 'Personale', text: [`Presenze ${p.display}: manca ${p.goal - p.value} persona, un cameriere.`, 'Riassegna i ranghi e verifica i carichi (azione 2). Costo del personale dimostrativo 27%, massimo 30%.'], actions: [openA(actionDefs[1]), openAr(area('personale'))] }; },
      deadlines() { return { title: 'Prossime scadenze', text: deadlines().map(x => '• ' + x), actions: [] }; },
      closing() { const done = closingDefs.filter(c => store.closing[c.id]); const left = closingDefs.filter(c => !store.closing[c.id]); return { title: 'Chiusura turno', text: [`${done.length} di ${closingDefs.length} completate.`, ...(left.length ? ['Da fare: ' + left.map(c => c.label).join(', ') + '.'] : ['Tutto spuntato: esporta o archivia il turno.'])], actions: [{ label: 'Vai alla chiusura turno', run: () => { close(); $('close-title').scrollIntoView({ block: 'center' }); $('closing-list').querySelector('input')?.focus(); } }] }; },
      suppliers() { const a = area('fornitori'); return { title: 'Fornitori', text: [a.detail], actions: [openA(actionDefs[2]), tool('supply', 'Apri Fornitori negli strumenti')] }; },
      kitchen() { const a = area('cucina'); return { title: 'Cucina e sicurezza', text: [a.detail, NO_CERT], actions: [openA(actionDefs[0])] }; },
    };
  }

  /* ---------- Source 2: Control Room scenario 01 (workspace.html) ---------- */
  function controlRoom() {
    const close = () => $('ask-dialog')?.close();
    const go = (id, label) => ({ label, run: () => { close(); if (!uxGo(id)) uxSelect('overview'); } });
    const area = (id, label) => ({ label, run: () => { close(); uxSelect(id); } });
    const nd = v => v === null || v === undefined ? 'N/D' : v;
    const ctx = () => { const b = baData(), r = baCalc(b), p = baPriority(b, r, baEvidence); return { b, r, p, crew: ioCrewMetrics(b.crew), fac: facSummary(b), fs: fsSummary(b) }; };
    function reasons(c) {
      const { b, r, crew, fac, fs } = c, out = [];
      if (!b.started) out.push(['La giornata simulata non è avviata.', 'ba-start-panel', 'Avvia la giornata']);
      if (r.clockBlock) out.push(['Manca l’ora operativa: senza, non si distinguono attività dovute e future.', 'ba-clock-panel', 'Imposta l’ora']);
      if (!fac.opening) out.push(['Apertura non documentata: ' + lower(fac.suggestion || 'responsabile, mandato e chiavi') + '.', 'fac-opening', 'Apri Apertura']);
      if (fac.critical || fac.anomalies) out.push([`Attività con anomalie o critiche: ${fac.critical} critiche, ${fac.anomalies} anomalie.`, 'fac-panel', 'Apri Agenda']);
      if (r.crewBlock) out.push(['Squadra non confermata: ' + lower(crew.issues.join('; ') || 'presenze da verificare') + '.', 'io-crew-panel', 'Apri Squadra']);
      if (r.foodBlock) out.push([`${fs.open} non conformità di sicurezza alimentare aperte.`, 'fs-panel', 'Apri Sicurezza alimentare']);
      b.events.slice(0, 2).forEach((e, i) => { if (e.status !== STAT[2] || !baEvidence(e, i)) out.push([`Evento critico “${EV[i].title}”: ${e.status === STAT[2] ? 'evidenze incomplete' : e.status === STAT[0] ? 'ancora aperto' : 'contenuto, da riesaminare'}.`, 'ba-event-' + i, 'Apri evento']); });
      return out;
    }
    return {
      name: 'control-room',
      examples: ['Cosa devo fare adesso?', 'Perché è STOP?', 'Chi manca in squadra?', 'Quali scadenze ho?', 'Posso aprire?', 'Come sta andando?'],
      next() {
        const c = ctx(), rs = reasons(c);
        if (rs.length) return { title: 'Cosa fare adesso', text: rs.slice(0, 4).map((x, i) => `${i + 1}. ${x[0]}`), why: 'Ordine: avvio, ora, apertura, squadra, sicurezza alimentare, eventi critici.', actions: [go(rs[0][1], rs[0][2])] };
        const sig = c.p.signals.findIndex(s => s !== 'green');
        if (sig >= 0) return { title: 'Cosa fare adesso', text: [`Riesamina l’evento “${EV[sig].title}”: ${EV[sig].fact}`], actions: [go('ba-event-' + sig, 'Apri evento')] };
        const op = c.p.ops.findIndex(x => x.status !== BS[2]);
        if (op >= 0) return { title: 'Cosa fare adesso', text: [`${BA_OPS[op][1]}: ${BA_OPS[op][2]}`], actions: [go('ba-op-' + BA_OPS[op][0], 'Apri ' + BA_OPS[op][1])] };
        return { title: 'Cosa fare adesso', text: ['Le condizioni sono documentate: registra la decisione GO, LIMIT o STOP.'], actions: [go('ba-decision-panel', 'Apri Decisione')] };
      },
      why() {
        const c = ctx(), rs = reasons(c);
        const text = [`Stato: ${c.p.label} (${c.p.level === 'red' ? 'blocco o intervento' : c.p.level === 'yellow' ? 'attenzione o verifica' : 'documentato'}).`];
        if (rs.length) text.push(...rs.map(x => '• ' + x[0]));
        const lim = c.b.events.slice(2).map((e, i) => [e, i + 2]).filter(([e, i]) => e.status === STAT[0] || !baEvidence(e, i));
        if (lim.length) text.push('Limitano il servizio: ' + lim.map(([, i]) => EV[i].title).join(', ') + '.');
        text.push(NO_CERT);
        return { title: 'Perché ' + c.p.label, text, actions: rs.slice(0, 2).map(x => go(x[1], x[2])) };
      },
      compliance() { const r = this.why(); r.title = 'Conformità'; r.text.unshift('Posso dirti lo stato dello scenario simulato, non se il locale è conforme.'); r.actions.push(area('safety', 'Apri Sicurezza alimentare')); return r; },
      overview() {
        const c = ctx(), q = c.p.counts;
        return { title: 'Come sta andando', text: [`Scenario: ${c.p.label}. Eventi: ${q.red} urgenti, ${q.yellow} in attenzione, ${q.green} riesaminati.`, `Presenti ${nd(c.crew.present)} · domanda ${nd(c.r.demand)} · capacità ${nd(c.r.capacity)} · ricavi simulati ${c.r.revenue === null ? 'N/D' : euro(c.r.revenue)}.`, `Controlli operativi verificati: ${c.p.ops.filter(x => x.status === BS[2]).length} di ${c.p.ops.length}.`], why: 'N/D significa dato non ancora inserito, non zero.', actions: [area('overview', 'Apri la Panoramica')] };
      },
      staff() {
        const c = ctx(), k = c.crew;
        if (!k.total) return { title: 'Squadra', text: ['Nessun piano giornaliero acquisito: importa il calendario del locale per la data dello scenario.'], actions: [go('io-crew-panel', 'Apri Squadra e turni')] };
        return { title: 'Squadra', text: [`Coperti ${k.covered} ruoli su ${k.total}; mancano ${k.missing}, assenti ${k.absent}, da confermare ${k.unknown}.`, ...(k.issues.length ? ['Da risolvere: ' + k.issues.join('; ') + '.'] : [])], actions: [go('io-crew-panel', 'Apri Squadra e turni')] };
      },
      covers() { const c = ctx(); return { title: 'Domanda e capacità', text: [`Domanda attesa ${nd(c.r.demand)}, capacità ${nd(c.r.capacity)}, coperti serviti ${nd(c.r.served)}, non serviti ${nd(c.r.unserved)}.`], why: 'Capacità e domanda si inseriscono in Decisione e servizio.', actions: [go('ba-decision-panel', 'Apri Decisione e servizio')] }; },
      revenue() { const c = ctx(); return { title: 'Economia', text: [`Ricavi simulati ${c.r.revenue === null ? 'N/D' : euro(c.r.revenue)}; scontrino medio ${c.r.ticket === null ? 'N/D' : euro(c.r.ticket)}.`, 'Cassa, POS, fatture e scadenze si registrano in Economia e cassa.'], actions: [area('admin', 'Apri Economia e cassa')] }; },
      food() { return { title: 'Food cost', text: ['Nello scenario 01 il food cost si legge nei rapporti (Food, Beverage e Prime Cost), con i consuntivi inseriti.'], actions: [{ label: 'Apri Rapporti', run: () => { close(); navigate('report'); } }] }; },
      deadlines() { const f = ctx().fac; const rows = [...(f.dueRows || []), ...(f.pendingRows || [])].slice(0, 6).map(x => '• ' + (x.label || x.title || x.name || x.task || JSON.stringify(x)).toString().slice(0, 120)); return { title: 'Scadenze e agenda', text: [`Dovute ora ${f.dueNow}, in arrivo ${f.upcoming}, arretrate ${f.overdue}, oggi ${f.todayDone} di ${f.today} fatte.`, ...rows], actions: [go('fac-panel', 'Apri Agenda e manutenzione')] }; },
      closing() { return { title: 'Chiusura', text: ['Completa il rapporto giornaliero, verifica le attività aperte e archivia la giornata quando è pronta.'], actions: [area('close', 'Apri Chiusura e storico')] }; },
      suppliers() { const o = ctx().p.ops[3]; return { title: 'Fornitori e consegne', text: [`Stato: ${o.status}.`, BA_OPS[3][2]], actions: [go('ba-op-agenda', 'Apri Fornitori e consegne')] }; },
      kitchen() { const c = ctx(); return { title: 'Sicurezza alimentare', text: [`Registrazioni ${c.fs.total}, non conformità aperte ${c.fs.open}, fuori limite ${c.fs.out}.`, `Pulizia e igiene: ${c.p.ops[2].status}.`, NO_CERT], actions: [go('fs-panel', 'Apri Sicurezza alimentare')] }; },
    };
  }

  const source = typeof baData === 'function' && typeof uxGo === 'function' ? controlRoom() : typeof actionDefs !== 'undefined' && typeof metrics === 'function' ? cockpit() : null;
  if (!source) return;

  function answer(raw) {
    const q = norm(raw), kind = intentOf(q);
    let a;
    if (kind === 'help') a = { title: 'Chiedi al tuo locale', text: ['Rispondo con i dati di questa pagina: priorità, stato, personale, numeri del servizio, scadenze e chiusura.'], actions: [] };
    else if (kind === 'unknown') a = { title: 'Chiedi al tuo locale', text: ['Non ho capito la domanda. Prova con una di queste.'], actions: [] };
    else a = source[kind]();
    return Object.assign({ question: String(raw || '').trim(), kind, why: '', actions: [] }, a, { follow: source.examples.filter(x => norm(x) !== q).slice(0, 4) });
  }

  /* ---------- Interface ---------- */
  const make = (tag, cls, text) => { const n = document.createElement(tag); if (cls) n.className = cls; if (text !== undefined) n.textContent = text; return n; };
  const dlg = make('dialog', 'ask-dialog'); dlg.id = 'ask-dialog'; dlg.setAttribute('aria-labelledby', 'ask-title');
  const head = make('div', 'ask-head'), title = make('h2', '', 'Chiedi al tuo locale'); title.id = 'ask-title';
  const x = make('button', 'ask-close', 'Chiudi'); x.type = 'button'; x.onclick = () => dlg.close(); head.append(title, x);
  const form = make('form', 'ask-form'), lab = make('label', 'ask-label', 'La tua domanda'), inp = make('input'), send = make('button', 'ask-send', 'Chiedi');
  inp.id = 'ask-input'; inp.type = 'search'; inp.maxLength = 200; inp.autocomplete = 'off'; inp.placeholder = 'Es. Cosa devo fare adesso?'; lab.htmlFor = 'ask-input'; send.type = 'submit';
  form.append(lab, make('div', 'ask-row')); form.lastChild.append(inp, send);
  const out = make('div', 'ask-out'); out.id = 'ask-out'; out.setAttribute('aria-live', 'polite');
  dlg.append(head, form, out); document.body.append(dlg);
  function show(raw) {
    const a = answer(raw); out.replaceChildren();
    if (a.question) out.append(make('p', 'ask-q', '“' + a.question + '”'));
    const h = make('h3', 'ask-a-title', a.title); out.append(h);
    for (const t of a.text) out.append(make('p', '', t));
    if (a.why) out.append(make('p', 'ask-why', 'Perché: ' + a.why));
    if (a.actions.length) { const box = make('div', 'ask-actions'); a.actions.forEach((y, i) => { const b = make('button', i ? 'ask-btn' : 'ask-btn primary', y.label); b.type = 'button'; b.onclick = y.run; box.append(b); }); out.append(box); }
    const chips = make('div', 'ask-chips'); for (const f of a.follow) { const b = make('button', 'ask-chip', f); b.type = 'button'; b.onclick = () => { inp.value = f; show(f); }; chips.append(b); }
    out.append(make('p', 'ask-sub', a.question ? 'Altre domande' : 'Prova a chiedere'), chips, make('p', 'ask-note', 'Calcolato nel tuo browser sui dati della pagina. Nessun dato esce dal dispositivo. Dati dimostrativi.'));
    out.dataset.kind = a.kind;
    return a;
  }
  form.onsubmit = e => { e.preventDefault(); show(inp.value); };
  function openAsk() { if (!dlg.open) dlg.showModal(); if (!out.childNodes.length) show(''); inp.focus(); }
  const btn = make('button', 'ask-open', 'Chiedi'); btn.type = 'button'; btn.id = 'ask-open'; btn.setAttribute('aria-haspopup', 'dialog'); btn.setAttribute('aria-label', 'Chiedi al tuo locale'); btn.onclick = openAsk;
  const anchor = document.getElementById('turnButton') || document.querySelector('.header .nav');
  if (anchor) anchor.before(btn); else document.body.prepend(btn);
  const st = make('style'); st.textContent = `.ask-open{font:inherit;font-weight:700;font-size:14px;min-height:44px;padding:0 16px;border-radius:999px;border:1px solid #0b4fa8;background:#0b4fa8;color:#fff;cursor:pointer;white-space:nowrap}.ask-open:hover{background:#093f86}.ask-open:focus-visible,.ask-dialog button:focus-visible,.ask-dialog input:focus-visible{outline:3px solid #f2b01e;outline-offset:2px}
.ask-dialog{width:min(640px,calc(100vw - 24px));max-height:min(86vh,760px);border:0;border-radius:20px;padding:0;box-shadow:0 30px 80px -30px #0b1f3a99;color:#14233a}.ask-dialog::backdrop{background:#0b1f3a66}
.ask-head{display:flex;justify-content:space-between;align-items:center;gap:12px;padding:18px 20px 6px}.ask-head h2{margin:0;font-size:20px}.ask-close,.ask-btn,.ask-chip,.ask-send{font:inherit;min-height:44px;border-radius:12px;border:1px solid #9fb6d6;background:#fff;color:#0b3d82;padding:0 14px;cursor:pointer}
.ask-form{padding:6px 20px 0}.ask-label{display:block;font-size:13px;font-weight:700;margin-bottom:6px}.ask-row{display:flex;gap:8px}.ask-row input{flex:1;min-width:0;min-height:44px;font:inherit;padding:0 12px;border:1px solid #9fb6d6;border-radius:12px}.ask-send{background:#0b4fa8;border-color:#0b4fa8;color:#fff;font-weight:700}
.ask-out{padding:8px 20px 20px;line-height:1.55}.ask-q{color:#4a5b73;font-weight:600;margin:12px 0 0}.ask-a-title{font-size:17px;margin:10px 0 6px}.ask-out p{margin:6px 0}.ask-why{color:#4a5b73;font-size:14px}.ask-actions,.ask-chips{display:flex;flex-wrap:wrap;gap:8px;margin:12px 0}.ask-btn.primary{background:#0b4fa8;border-color:#0b4fa8;color:#fff;font-weight:700}.ask-chip{border-radius:999px;text-align:left;line-height:1.3;padding:8px 14px}.ask-sub{font-weight:700;font-size:14px;margin-top:14px!important}.ask-note{font-size:13px;color:#4a5b73}
@media (max-width:560px){.ask-open{padding:0 12px}.ask-dialog{width:100vw;max-width:100vw;max-height:100dvh;height:100dvh;border-radius:0;margin:0}}
@media print{.ask-open,.ask-dialog{display:none!important}}`;
  document.head.append(st);
  globalThis.RMAsk = { answer, intentOf: q => intentOf(norm(q)), ask: q => { openAsk(); inp.value = q || ''; return show(q); }, source: source.name };
})();
