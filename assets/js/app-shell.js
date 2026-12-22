/* Ecosistema MANZO AI — Restaurant Manager: one app shell.
 * One side menu with the 9 areas (Oggi = the Home cockpit, then the Control Room areas
 * and Rapporti), "Altro" for tools, sources, simulator and guide. On a phone the menu
 * opens full screen and a bottom bar keeps four shortcuts.
 * It only navigates and reads state to show each area's status: it never writes or
 * merges saved data. On the Control Room it reuses the page's own buttons
 * (data-ux-area, data-nav, data-cc-tab), so every action keeps its existing behaviour.
 */
(function () {
  'use strict';
  const isCR = typeof uxSelect === 'function' && typeof render === 'function';
  const WS = './workspace.html', HOME = './index.html';
  const AREAS = [
    ['opening', 'Apertura e rischi'], ['crew', 'Squadra e turni'], ['facility', 'Agenda e manutenzione'],
    ['safety', 'Sicurezza alimentare'], ['decision', 'Decisione e servizio'], ['admin', 'Economia e cassa'], ['close', 'Chiusura e storico']
  ];
  const TAG = { u: 'Urgente', a: 'Da verificare', o: 'Completato' };
  const esc = v => String(v).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);

  /* ---------- Markup ---------- */
  // On the Control Room an item is a button the page already understands; on Home it is a link.
  function item(kind, id, label, n) {
    const num = '<span class="rm-n" aria-hidden="true">' + (n || '') + '</span><span class="rm-label">' + esc(label) + '</span><span class="rm-tag" data-rm-tag="' + id + '"></span>';
    if (kind === 'home') return isCR ? '<a class="rm-item" href="' + HOME + '" data-rm="home">' + num + '</a>' : '<a class="rm-item" href="' + HOME + '" data-rm="home" aria-current="page">' + num + '</a>';
    if (!isCR) return '<a class="rm-item" href="' + WS + '?' + kind + '=' + id + '" data-rm="' + id + '">' + num + '</a>';
    const attr = kind === 'area' ? 'data-ux-area="' + id + '"' : kind === 'nav' ? 'data-nav="' + id + '"' : 'data-cc-tab="' + id + '"';
    return '<button type="button" class="rm-item" ' + attr + ' data-rm="' + id + '">' + num + '</button>';
  }
  function extra(kind, id, label) {
    if (kind === 'link') return '<a class="rm-extra" href="' + id + '">' + esc(label) + '</a>';
    return isCR ? '<button type="button" class="rm-extra" data-cc-tab="' + id + '" data-rm="' + id + '">' + esc(label) + '</button>' : '<a class="rm-extra" href="' + WS + '?tab=' + id + '" data-rm="' + id + '">' + esc(label) + '</a>';
  }
  const side = document.createElement('nav');
  side.id = 'rm-side';
  side.className = (isCR ? 'ux-area-nav ' : '') + 'rm-side';
  side.setAttribute('aria-label', 'Aree del locale');
  side.innerHTML =
    '<div class="rm-side-head"><strong>Aree del locale</strong><button type="button" class="rm-close" id="rm-close">Chiudi</button></div>' +
    item('home', 'home', 'Oggi', '') +
    '<div class="rm-group"><span>Control Room · Simulazione 01</span>' + (isCR ? '<button type="button" class="rm-mini" data-ux-area="overview" data-rm="overview">Panoramica</button>' : '<a class="rm-mini" href="' + WS + '?area=overview" data-rm="overview">Panoramica</a>') + '</div>' +
    AREAS.map(([id, label], i) => item('area', id, label, i + 2)).join('') +
    item('nav', 'report', 'Rapporti', 9) +
    '<div class="rm-group"><span>Altro</span></div><div class="rm-extras">' +
    extra('tab', 'tools', 'Strumenti e laboratorio') + extra('tab', 'legal', 'Fonti e normativa') +
    extra('link', './dynamic-simulator.html', 'Simulatore di 6 settimane') + extra('tab', 'support', 'Guida') + '</div>' +
    (isCR ? '<div class="rm-backup"><span>Dati salvati solo in questo browser</span><div><button type="button" class="rm-small" data-backup>Esporta backup</button><button type="button" class="rm-small" data-restore>Importa backup</button></div></div>'
      : '<p class="rm-note">I dati della Home e della Control Room restano separati, salvati solo in questo browser.</p>');

  const bar = document.createElement('nav');
  bar.className = 'rm-bar';
  bar.setAttribute('aria-label', 'Scorciatoie');
  const short = (id, label) => isCR ? '<button type="button" data-ux-area="' + id + '" data-rm-short="' + id + '">' + label + '</button>' : '<a href="' + WS + '?area=' + id + '" data-rm-short="' + id + '">' + label + '</a>';
  bar.innerHTML = '<a href="' + HOME + '" data-rm-short="home"' + (isCR ? '' : ' aria-current="page"') + '>Oggi</a>' + short('crew', 'Squadra') + short('safety', 'Sicurezza') + '<button type="button" data-rm-open aria-controls="rm-side" aria-expanded="false">Tutte le aree</button>';

  const menuBtn = document.createElement('button');
  menuBtn.type = 'button';
  menuBtn.id = 'rm-menu';
  menuBtn.className = 'rm-menu';
  menuBtn.setAttribute('aria-controls', 'rm-side');
  menuBtn.setAttribute('aria-expanded', 'false');
  menuBtn.innerHTML = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16"/></svg><span>Aree</span>';

  /* ---------- Placement ---------- */
  const main = document.querySelector('main');
  const layout = document.createElement('div');
  layout.className = 'rm-layout';
  main.before(layout);
  layout.append(side, main);
  document.body.append(bar);
  document.body.classList.add('rm-app', isCR ? 'rm-cr' : 'rm-home');
  const header = document.querySelector('.site-header .head-row, .header .header-inner');
  const brand = header && header.querySelector('.brand');
  if (brand) brand.before(menuBtn); else if (header) header.prepend(menuBtn);

  /* ---------- Open and close on a phone ---------- */
  const phone = matchMedia('(max-width: 960px)');
  function setOpen(open, focus) {
    document.body.classList.toggle('rm-open', open);
    [menuBtn, bar.querySelector('[data-rm-open]')].forEach(b => b.setAttribute('aria-expanded', String(open)));
    if (open && focus) (side.querySelector('[aria-current="page"]') || side.querySelector('.rm-item')).focus();
    if (!open && focus) menuBtn.focus();
  }
  menuBtn.onclick = () => setOpen(!document.body.classList.contains('rm-open'), true);
  bar.querySelector('[data-rm-open]').onclick = () => setOpen(true, true);
  side.querySelector('#rm-close').onclick = () => setOpen(false, true);
  side.addEventListener('keydown', e => { if (e.key === 'Escape' && document.body.classList.contains('rm-open')) { e.stopPropagation(); setOpen(false, true); } });
  side.addEventListener('click', e => { if (e.target.closest('.rm-item,.rm-extra,.rm-mini')) setOpen(false, false); });
  phone.addEventListener?.('change', () => setOpen(false, false));

  /* ---------- Control Room: active item and status ---------- */
  function current() {
    if (!isCR) return 'home';
    if (page === 'report') return 'report';
    if (page !== 'home') return 'tools';
    if (ccTab === 'ba') return uxArea;
    return ccTab;
  }
  function states() {
    try {
      const b = baData(), r = baCalc(b), p = baPriority(b, r, baEvidence), f = facSummary(b), ok = i => p.ops[i] && p.ops[i].status === BS[2];
      const ev = (from, to) => b.events.slice(from, to).some((e, i) => e.status !== STAT[2] || !baEvidence(e, i + from));
      return {
        opening: !b.started || r.clockBlock || !f.opening || ev(0, 2) ? 'u' : ev(2) ? 'a' : 'o',
        crew: r.crewBlock ? 'u' : ok(0) && ok(1) ? 'o' : 'a',
        facility: f.critical || f.anomalies ? 'u' : f.overdue || f.dueNow || !ok(3) || !ok(4) ? 'a' : 'o',
        safety: r.foodBlock ? 'u' : ok(2) ? 'o' : 'a',
        decision: b.decision === 'STOP' ? 'u' : b.decision ? 'o' : 'a',
        admin: ok(5) ? 'o' : 'a'
      };
    } catch { return {}; }
  }
  function refresh() {
    const cur = current();
    side.querySelectorAll('[data-rm]').forEach(el => {
      el.removeAttribute('aria-pressed');
      if (el.dataset.rm === cur) el.setAttribute('aria-current', 'page'); else if (isCR || el.dataset.rm !== 'home') el.removeAttribute('aria-current');
    });
    bar.querySelectorAll('[data-rm-short]').forEach(el => {
      el.removeAttribute('aria-pressed');
      if (el.dataset.rmShort === cur) el.setAttribute('aria-current', 'page'); else if (isCR) el.removeAttribute('aria-current');
    });
    if (!isCR) return;
    const s = states();
    side.querySelectorAll('[data-rm-tag]').forEach(t => { const k = s[t.dataset.rmTag]; t.textContent = k ? TAG[k] : ''; t.className = 'rm-tag' + (k ? ' rm-' + k : ''); });
  }
  let queued = false;
  const later = () => { if (!queued) { queued = true; setTimeout(() => { queued = false; refresh(); }, 0); } };

  if (isCR) {
    // The side menu replaces the header menu, the environment tabs and the in-page area bar.
    uxBar = function () { return ''; };
    const entry = new URLSearchParams(location.search), area = entry.get('area'), tab = entry.get('tab'), nav = entry.get('nav');
    if (!recoveryActive()) {
      if (nav === 'report') navigate('report');
      else if (['tools', 'legal', 'support'].includes(tab)) { ccTab = tab; render('home'); }
      else render(page);
      if (area && UX_AREAS.some(x => x[0] === area)) uxSelect(area, false);
    }
    document.addEventListener('click', later);
    document.addEventListener('change', later);
    new MutationObserver(later).observe(document.getElementById('view'), { childList: true });
  }
  refresh();

  /* ---------- Styles ---------- */
  const st = document.createElement('style');
  st.textContent = `
.rm-layout{display:flex;align-items:flex-start;gap:0;min-width:0}
.rm-layout>main{flex:1 1 auto;min-width:0}
.rm-cr .rm-layout>main.shell{width:auto;max-width:1360px;margin:0 auto;padding:0 28px;box-sizing:border-box}
.rm-side{flex:0 0 304px;box-sizing:border-box;position:sticky;top:var(--rm-top,64px);max-height:calc(100vh - var(--rm-top,64px));overflow:auto;display:flex;flex-direction:column;gap:2px;padding:16px 12px 24px;margin:0;border:0;border-right:1px solid #D5DFEB;background:#fff;font-family:inherit}
.rm-side.ux-area-nav{display:flex;flex-wrap:nowrap;grid-template-columns:none;border-bottom:0;margin:0}
.rm-side-head{display:none}
.rm-item{display:flex;align-items:center;gap:8px;width:100%;min-height:42px;padding:6px 10px;border:0;border-radius:10px;background:transparent;color:#14233A;font:inherit;font-size:14px;font-weight:600;text-align:left;text-decoration:none;cursor:pointer;box-sizing:border-box}
.rm-item:hover{background:#EEF3FA}
.rm-item[aria-current=page]{background:#0B4FA8;color:#fff}
.rm-n{width:16px;flex:none;font-size:12px;font-weight:700;opacity:.75}
.rm-label{flex:1;line-height:1.25}
.rm-tag:empty{display:none}
.rm-tag{flex:none;font-size:11px;font-weight:700;padding:3px 7px;border-radius:999px}
.rm-u{background:#FDECEA;color:#8C1D13}.rm-a{background:#FFF4DB;color:#6E4400}.rm-o{background:#E7F5EC;color:#1E6B3A}
.rm-item[aria-current=page] .rm-tag{background:#fff;color:#0B3D82}
.rm-group{display:flex;align-items:center;justify-content:space-between;gap:8px;padding:14px 10px 4px;font-size:11px;font-weight:700;letter-spacing:.05em;text-transform:uppercase;color:#4A5B73}
.rm-mini{font:inherit;font-size:12px;font-weight:700;text-transform:none;letter-spacing:0;color:#0B4FA8;background:none;border:0;padding:6px 4px;min-height:32px;cursor:pointer;text-decoration:underline;text-underline-offset:3px}
.rm-mini[aria-current=page]{color:#14233A;text-decoration:none}
.rm-extras{display:flex;flex-direction:column}
.rm-extra{display:flex;align-items:center;min-height:38px;padding:0 10px;border:0;border-radius:10px;background:none;color:#14233A;font:inherit;font-size:14px;text-align:left;text-decoration:none;cursor:pointer}
.rm-extra:hover{background:#EEF3FA}.rm-extra[aria-current=page]{background:#E8EEF7;font-weight:700}
.rm-backup{margin-top:12px;padding:10px;border-radius:10px;background:#F4F7FB;font-size:13px;color:#4A5B73;display:flex;flex-direction:column;gap:8px}
.rm-backup div{display:flex;flex-wrap:wrap;gap:6px}
.rm-small{font:inherit;font-size:13px;min-height:36px;padding:0 10px;border:1px solid #9FB6D6;border-radius:8px;background:#fff;color:#0B3D82;cursor:pointer}
.rm-note{margin:12px 10px 0;font-size:12px;color:#4A5B73;line-height:1.4}
.rm-side :focus-visible,.rm-bar :focus-visible,.rm-menu:focus-visible{outline:3px solid #F2B01E;outline-offset:2px}
.rm-menu,.rm-bar{display:none}
.rm-app #nav,.rm-app #menuToggle,.rm-app .cc-tabs,.rm-home .header .nav{display:none!important}
.rm-home .rm-layout>main.wrap{margin:0 auto}
.rm-home .rm-side{flex-basis:248px;padding-top:12px}.rm-home .rm-item{min-height:38px}
@media (max-width:960px){
 .rm-layout{display:block}
 .rm-side{position:fixed;inset:0;z-index:60;max-height:none;width:100%;padding:12px 14px 24px;border:0;display:none!important}
 .rm-open .rm-side{display:flex!important}
 .rm-open{overflow:hidden}
 .rm-side-head{display:flex;align-items:center;justify-content:space-between;padding:0 4px 8px;border-bottom:1px solid #E8EEF7;margin-bottom:6px;font-size:16px}
 .rm-close{font:inherit;min-height:44px;padding:0 14px;border:1px solid #9FB6D6;border-radius:12px;background:#fff;color:#0B3D82;cursor:pointer}
 .rm-item{min-height:48px;font-size:15px}
 .rm-extras{flex-direction:row;flex-wrap:wrap;gap:6px;padding:0 6px}
 .rm-extra{min-height:40px;border-radius:999px;background:#F4F7FB;font-size:13px}
 .rm-menu{display:inline-flex;align-items:center;gap:6px;min-height:44px;padding:0 12px;border:1px solid #D5DFEB;border-radius:12px;background:#fff;color:#14233A;font:inherit;font-size:14px;font-weight:600;cursor:pointer;flex:none}
 .rm-bar{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));position:fixed;left:0;right:0;bottom:0;z-index:50;background:#fff;border-top:1px solid #D5DFEB;padding:4px 4px calc(4px + env(safe-area-inset-bottom))}
 .rm-bar a,.rm-bar button{display:flex;align-items:center;justify-content:center;min-height:48px;padding:0 4px;border:0;background:none;color:#14233A;font:inherit;font-size:13px;font-weight:600;text-align:center;text-decoration:none;cursor:pointer;border-radius:10px}
 .rm-bar [aria-current=page]{color:#0B4FA8;background:#EEF3FA;font-weight:800}
 .rm-app{padding-bottom:64px}
 .rm-cr .rm-layout>main.shell{padding:0 12px}
}
.rm-cr .head-row #ask-open{margin-left:auto}
@media (max-width:600px){
 .rm-home .header .brand h1,.rm-home .header .brand-name{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap}
 .rm-cr .site-header .brand>div:not(.brand-symbol){position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap}
 .rm-cr .site-header .head-row{flex-wrap:nowrap;gap:8px}
 .rm-menu{padding:0 10px}
 .rm-home .header-inner{gap:8px}
}
@media print{.rm-side,.rm-bar,.rm-menu{display:none!important}.rm-layout{display:block}}`;
  document.head.append(st);
  const topBar = document.querySelector('.site-header, .header');
  const setTop = () => document.documentElement.style.setProperty('--rm-top', (topBar ? Math.round(topBar.getBoundingClientRect().height) : 0) + 'px');
  setTop(); addEventListener('resize', setTop);

  globalThis.RMShell = { refresh, open: () => setOpen(true, true), close: () => setOpen(false, false), current };
})();
