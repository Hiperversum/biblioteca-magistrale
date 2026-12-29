/* Intersezione, unione e complemento come regioni (deck 05, slide 20-22) */
(function(){
const ind=[['auto',150,150,['L']],['nave',370,150,['S']],['hovercraft',260,190,['L','S']],['bistecca',560,120,['M']],['mela',560,270,[]]];
const OPS={
 int:['LandVehicle ⊓ SeaVehicle','owl:intersectionOf (slide 20): gli individui che stanno in tutte le classi indicate.',i=>i.includes('L')&&i.includes('S')],
 uni:['LandVehicle ⊔ SeaVehicle','owl:unionOf (slide 21): gli individui che stanno in almeno una delle classi.',i=>i.includes('L')||i.includes('S')],
 com:['¬Meat','owl:complementOf (slide 22): tutto ciò che non è Meat, compresi i veicoli e la mela.',i=>!i.includes('M')]};
function svg(op){
  const u='vu'+Math.random().toString(36).slice(2,7);
  let fill='';
  if(op==='int')fill='<clipPath id="'+u+'"><circle cx="200" cy="170" r="120"/></clipPath><circle cx="320" cy="170" r="120" class="vf" clip-path="url(#'+u+')"/>';
  if(op==='uni')fill='<circle cx="200" cy="170" r="120" class="vf"/><circle cx="320" cy="170" r="120" class="vf"/>';
  if(op==='com')fill='<rect x="6" y="6" width="668" height="328" rx="12" class="vf"/><circle cx="560" cy="120" r="62" class="vbg"/>';
  const dots=ind.map(([n,x,y,c])=>'<g class="vd'+(OPS[op][2](c)?' in':'')+'"><circle cx="'+x+'" cy="'+y+'" r="7"/><text x="'+x+'" y="'+(y-14)+'">'+n+'</text></g>').join('');
  return '<svg viewBox="0 0 680 340" class="vsvg" role="img" aria-label="'+OPS[op][0]+'"><rect x="6" y="6" width="668" height="328" rx="12" class="vth"/>'+fill+
  '<circle cx="200" cy="170" r="120" class="vc"/><circle cx="320" cy="170" r="120" class="vc"/><circle cx="560" cy="120" r="62" class="vc"/>'+
  '<text x="120" y="70" class="vl">LandVehicle</text><text x="400" y="70" class="vl">SeaVehicle</text><text x="560" y="45" class="vl">Meat</text><text x="600" y="326" class="vl sm">owl:Thing</text>'+dots+'</svg>';
}
function mount(box){
  box.innerHTML='<div class="labhead"><b>Le tre operazioni sugli insiemi</b><span>Il rettangolo è owl:Thing, cioè tutti gli individui. Premi un\'operazione: la regione colorata è la classe che ne risulta, i punti pieni sono gli individui che le appartengono. Gli individui sono un\'Osservazione.</span></div>'+
  '<div class="rbtns">'+Object.keys(OPS).map(k=>'<button type="button" data-k="'+k+'">'+OPS[k][0]+'</button>').join('')+'</div><div class="vbox"></div><p class="vtxt" aria-live="polite"></p>';
  const vb=box.querySelector('.vbox'),tx=box.querySelector('.vtxt');
  const show=k=>{box.querySelectorAll('.rbtns button').forEach(b=>b.classList.toggle('on',b.dataset.k===k));vb.innerHTML=svg(k);
    tx.innerHTML=OPS[k][1]+' Appartengono: <b>'+ind.filter(i=>OPS[k][2](i[3])).map(i=>i[0]).join(', ')+'</b>.'};
  box.addEventListener('click',e=>{const b=e.target.closest('.rbtns button');if(b)show(b.dataset.k)});show('int');
}
document.querySelectorAll('.lab.venn').forEach(mount);
})();
