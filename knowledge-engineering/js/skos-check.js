/* Verificatore delle condizioni di integrità SKOS su un piccolo tesauro di esempio */
(function(){
const T=[
 {id:1,on:true,t:['ex:desert','skos:prefLabel','"Desert"@en']},
 {id:2,on:false,t:['ex:desert','skos:prefLabel','"Arid land"@en']},
 {id:3,on:true,t:['ex:desert','skos:prefLabel','"Deserto"@it']},
 {id:4,on:false,t:['ex:desert','skos:altLabel','"Desert"@en']},
 {id:5,on:true,t:['ex:desert','skos:hiddenLabel','"Desrt"@en']},
 {id:6,on:true,t:['ex:gobi','skos:broader','ex:desert']},
 {id:7,on:true,t:['ex:desert','skos:broader','ex:aridZone']},
 {id:8,on:false,t:['ex:gobi','skos:related','ex:aridZone']},
 {id:9,on:true,t:['ex:gobi','skos:related','ex:sahara']},
 {id:10,on:true,t:['ex:desert','skos:exactMatch','ag:deserts']},
 {id:11,on:false,t:['ex:desert','skos:broadMatch','ag:deserts']},
 {id:12,on:true,t:['ex:desert','skos:notation','"D01"^^ex:code']},
 {id:13,on:false,t:['ex:desert','skos:notation','"D02"^^ex:code']},
 {id:14,on:false,t:['ex:desert','skos:notation','"5.2"^^ex:dewey']}
];
const esc=x=>String(x).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const lang=l=>{const m=/@([a-z-]+)$/.exec(l);return m?m[1]:''};
const dt=l=>{const m=/\^\^(.+)$/.exec(l);return m?m[1]:''};
function check(on){
  const tr=T.filter(x=>on[x.id]).map(x=>x.t),out=[];
  const by=(p)=>tr.filter(t=>t[1]===p);
  // 1. prefLabel, altLabel, hiddenLabel disgiunte a coppie
  const L=['skos:prefLabel','skos:altLabel','skos:hiddenLabel'];
  for(let i=0;i<3;i++)for(let j=i+1;j<3;j++)for(const a of by(L[i]))for(const b of by(L[j]))if(a[0]===b[0]&&a[2]===b[2])
    out.push(['err',`${L[i]} e ${L[j]} sono disgiunte: ${a[0]} non può avere ${a[2]} con entrambe.`,1]);
  // 2. al massimo un prefLabel per lingua
  const pl={};for(const t of by('skos:prefLabel')){const k=t[0]+'|'+lang(t[2]);(pl[k]=pl[k]||[]).push(t[2])}
  for(const k in pl)if(pl[k].length>1)out.push(['err',`${k.split('|')[0]} ha ${pl[k].length} skos:prefLabel nella lingua "${k.split('|')[1]}" (${pl[k].join(', ')}): al massimo uno per lingua.`,2]);
  // 3. related disgiunta da broaderTransitive
  const br=by('skos:broader').map(t=>[t[0],t[2]]);
  const reach=(a)=>{const seen=new Set(),st=[a];while(st.length){const x=st.pop();for(const [s,o] of br)if(s===x&&!seen.has(o)){seen.add(o);st.push(o)}}return seen};
  for(const t of by('skos:related')){if(reach(t[0]).has(t[2])||reach(t[2]).has(t[0]))out.push(['err',`${t[0]} skos:related ${t[2]}, ma i due concetti sono collegati anche dalla chiusura transitiva di skos:broader: related è disgiunta da broaderTransitive.`,3])}
  // 4. exactMatch disgiunta da broadMatch e relatedMatch
  for(const a of by('skos:exactMatch'))for(const b of tr.filter(t=>t[1]==='skos:broadMatch'||t[1]==='skos:relatedMatch'))if(a[0]===b[0]&&a[2]===b[2])
    out.push(['err',`${a[0]} è collegato a ${a[2]} sia con skos:exactMatch sia con ${b[1]}: sono disgiunte.`,4]);
  // 5. best practice: due notation con lo stesso datatype
  const nt={};for(const t of by('skos:notation')){const k=t[0]+'|'+dt(t[2]);(nt[k]=nt[k]||[]).push(t[2])}
  for(const k in nt)if(nt[k].length>1)out.push(['warn',`${k.split('|')[0]} ha due skos:notation con lo stesso datatype ${k.split('|')[1]}: è sconsigliato (best practice, non un errore).`,5]);
  return out;
}
for(const box of document.querySelectorAll('.skoscheck')){
  const on={};T.forEach(x=>on[x.id]=x.on);
  box.innerHTML='<div class="labhead"><b>Verifica di integrità SKOS</b><span>Accendi e spegni le triple del piccolo tesauro: il riquadro a destra applica le condizioni di integrità della slide e dice quali sono violate.</span></div><div class="labgrid"><ul class="sklist">'+
    T.map(x=>'<li><label><input type="checkbox" data-id="'+x.id+'"'+(x.on?' checked':'')+'> <code>'+esc(x.t.join(' '))+' .</code></label></li>').join('')+'</ul><div class="skout" aria-live="polite"></div></div>';
  const outEl=box.querySelector('.skout');
  const paint=()=>{const r=check(on);outEl.innerHTML=r.length?'<ul>'+r.map(([k,m,n])=>'<li class="'+k+'"><b>'+(k==='err'?'Violata':'Attenzione')+' la condizione '+n+'.</b> '+esc(m)+'</li>').join('')+'</ul>':'<p class="ok"><b>Nessuna violazione.</b> Il tesauro rispetta tutte le condizioni di integrità.</p>'};
  for(const c of box.querySelectorAll('input[type=checkbox]'))c.addEventListener('change',()=>{on[c.dataset.id]=c.checked;paint()});
  paint();
}
})();
