/* PageRank con teletrasporto (deck 14, slide 65) sui dati foaf:knows delle slide 49 e 70 */
(function(){
const BASE=[['john','mary'],['john','philip'],['john','alice'],['mary','john'],['mary','philip'],['philip','john'],['philip','mary'],['alice','john']];
const EXTRA=[['bigGroup','john'],['bigGroup','mary'],['bigGroup','philip'],['mediumGroup','john'],['mediumGroup','alice'],
 ['john','users/john'],['mary','users/mary'],['philip','users/philip'],['alice','users/alice']];
const esc=x=>String(x).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
function mount(box){
  box.innerHTML='<div class="labhead"><b>Prova il PageRank dietro RDF Rank</b><span>Il navigatore casuale della slide 65 sui collegamenti tra le risorse: foaf:knows (slide 49) e, se vuoi, gruppi e homepage (slide 70). Le homepage non hanno link uscenti: sono dead end.</span></div>'+
  '<p class="r4jrow"><label><input type="checkbox" class="rkx"> aggiungi i dati della slide 70</label> <label>teleportation rate <input type="range" class="rka" min="0" max="0.5" step="0.05" value="0.15"> <b class="rkav">0.15</b></label></p>'+
  '<div class="labq"><button type="button" class="rk1">Un passo</button><button type="button" class="rkn">Fino alla convergenza</button><button type="button" class="rk0">Ricomincia</button></div>'+
  '<p class="labres rkit" aria-live="polite"></p><div class="rkbars"></div><p class="labtrace rknote"></p>';
  let nodes,out,r,it;
  const edges=()=>BASE.concat(box.querySelector('.rkx').checked?EXTRA:[]);
  const alpha=()=>+box.querySelector('.rka').value;
  function reset(){
    const E=edges();nodes=[];for(const [a,b] of E){if(!nodes.includes(a))nodes.push(a);if(!nodes.includes(b))nodes.push(b)}
    out={};for(const n of nodes)out[n]=[];for(const [a,b] of E)out[a].push(b);
    r={};for(const n of nodes)r[n]=1/nodes.length;it=0;draw(0);
  }
  function step(){
    const N=nodes.length,a=alpha(),nr={};let dead=0;
    for(const n of nodes){nr[n]=0;if(!out[n].length)dead+=r[n]}
    for(const n of nodes)for(const m of out[n])nr[m]+=r[n]/out[n].length;
    let d=0;for(const n of nodes){nr[n]=a/N+(1-a)*(nr[n]+dead/N);d+=Math.abs(nr[n]-r[n])}
    r=nr;it++;return d;
  }
  function draw(d){
    const mx=Math.max(...nodes.map(n=>r[n]));
    box.querySelector('.rkit').innerHTML='Iterazione <b>'+it+'</b>'+(it?' · variazione totale '+d.toFixed(4):'')+' · '+nodes.length+' risorse';
    box.querySelector('.rkbars').innerHTML=nodes.map(n=>'<div class="rkrow"><span class="rkn2">:'+esc(n)+(out[n].length?'':' <i>dead end</i>')+'</span><span class="rkbar"><span style="width:'+(100*r[n]/mx).toFixed(1)+'%"></span></span><span class="rkv">'+r[n].toFixed(3)+'</span></div>').join('');
    const top=nodes.slice().sort((x,y)=>r[y]-r[x])[0];
    box.querySelector('.rknote').textContent=it?'In questo momento la risorsa più importante è :'+top+'. I valori sommano a 1: sono la frazione di tempo che il navigatore passa su ogni risorsa.':'All\'inizio tutte le risorse hanno lo stesso rango, 1/'+nodes.length+'.';
  }
  box.querySelector('.rk1').addEventListener('click',()=>draw(step()));
  box.querySelector('.rkn').addEventListener('click',()=>{let d=1,k=0;while(d>1e-6&&k<500){d=step();k++}draw(d)});
  box.querySelector('.rk0').addEventListener('click',reset);
  box.querySelector('.rkx').addEventListener('change',reset);
  box.querySelector('.rka').addEventListener('input',e=>{box.querySelector('.rkav').textContent=(+e.target.value).toFixed(2);reset()});
  reset();
}
for(const box of document.querySelectorAll('.rank'))mount(box);
})();
