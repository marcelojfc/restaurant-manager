'use strict';
(function(){
const sources=typeof LC_SRC!=='undefined'?LC_SRC:[];
const box=document.createElement('details');box.className='regulatory-hub';box.style.cssText='position:static;background:white;border:1px solid #cbd9eb;border-radius:14px;padding:12px;max-width:980px;margin:12px auto;color:#152a42;box-shadow:0 2px 12px #174b941a';
const summary=document.createElement('summary');summary.textContent='Normativa e conformità · fonti ufficiali';summary.style.cssText='cursor:pointer;color:#174b94;font-weight:700';box.append(summary);
const inner=document.createElement('div');inner.style.cssText='max-height:40vh;overflow:auto;padding:8px';const note=document.createElement('p');note.textContent='Indice orientativo: controllare vigenza, territorio e applicabilità. Nessun riferimento certifica la conformità.';inner.append(note);
const label=document.createElement('label');label.textContent='Territorio ';const select=document.createElement('select');for(const [id,title] of [['all','UE, Italia, Lazio, Roma'],['EU','Unione europea'],['IT','Italia'],['LAZ','Regione Lazio'],['ROM','Roma Capitale']]){const opt=document.createElement('option');opt.value=id;opt.textContent=title;select.append(opt)}label.append(select);inner.append(label);
const filterLabel=document.createElement('label');filterLabel.textContent=' Cerca ';const input=document.createElement('input');input.type='search';filterLabel.append(input);inner.append(filterLabel);
const rows=document.createElement('div');inner.append(rows);box.append(inner);
const territories=[['EU','Unione europea'],['IT','Italia'],['LAZ','Regione Lazio'],['ROM','Roma Capitale']];
function render(){
rows.replaceChildren();const q=input.value.trim().toLocaleLowerCase('it');
const matches=sources.filter(x=>territories.some(t=>t[0]===x[0])&&(select.value==='all'||x[0]===select.value)&&x.join(' ').toLocaleLowerCase('it').includes(q));
const count=document.createElement('p');count.textContent=matches.length+' riferimenti trovati · indice non esaustivo';count.setAttribute('role','status');rows.append(count);
for(const [id,title] of territories){const group=matches.filter(x=>x[0]===id);if(!group.length)continue;const details=document.createElement('details'),head=document.createElement('summary');head.textContent=title+' ('+group.length+')';details.append(head);details.open=!!q||select.value!=='all';
for(const [scope,m,type,title,url,desc] of group){const p=document.createElement('p'),a=document.createElement('a'),meta=document.createElement('small');p.className='reg-source';a.href=url;a.target='_blank';a.rel='noopener noreferrer';a.textContent=title;meta.textContent=m+' · '+type+' · Vigenza da verificare';p.append(a,meta,document.createTextNode(desc));details.append(p)}rows.append(details)}
}
document.addEventListener('manzo:legal-topic',event=>{const topic=event.detail;if(typeof topic!=='string')return;box.open=true;select.value='all';input.value=topic;render();summary.focus();box.scrollIntoView({block:'nearest'});});select.onchange=render;input.oninput=render;render();const mount=document.getElementById('sim-legal-mount');const main=document.querySelector('main');if(mount){mount.append(box);box.open=true}else if(main)main.append(box);
})();