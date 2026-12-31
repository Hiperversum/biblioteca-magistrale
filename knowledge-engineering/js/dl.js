/* Formule DL: clic (o Invio) su una formula per leggerla in italiano, con il significato dei simboli */
(function(){
const NAMES={'⊑':'è sottoclasse di (rdfs:subClassOf)','⊒':'è superclasse di','≡':'equivale a (owl:equivalentClass)','⊓':'e (owl:intersectionOf)','⊔':'oppure (owl:unionOf)','∘':'seguita da (catena di proprietà)','∃':'almeno un valore (owl:someValuesFrom)','∀':'solo valori (owl:allValuesFrom)','¬':'non (owl:complementOf)','≥':'almeno n (cardinalità minima)','≤':'al più n (cardinalità massima)','⊥':'classe vuota (owl:Nothing)','⊤':'tutto (owl:Thing)','∋':'ha il valore (owl:hasValue)','⁻':'inversa (owl:inverseOf)'};
function lex(s){const t=[];const re=/\s*([⊑⊒≡⊓⊔∘∃∀¬≥≤⊥⊤∋(){},.=]|"[^"]*"(?:@\w+)?|[\w:'\-⁻…]+)/gy;let m;while((m=re.exec(s))){t.push(m[1]);if(re.lastIndex>=s.length)break}return t}
function parse(s){
 const t=lex(s);let i=0;const pk=()=>t[i],nx=()=>t[i++],ex=c=>{if(t[i]!==c)throw 0;i++};
 const id=()=>{const w=nx();if(!w||!/^([\w:'\-⁻…]+|"[^"]*"(@\w+)?)$/.test(w))throw 0;return w};
 function un(){const c=pk();
  if(c==='¬'){nx();return{k:'not',a:un()}}
  if(c==='∃'||c==='∀'){nx();const r=id();ex('.');if(pk()==='Self'){nx();return{k:'self',r}}return{k:c==='∃'?'some':'all',r,a:un()}}
  if(c==='≥'||c==='≤'||c==='='){nx();const n=id();const r=id();let a=null;if(pk()==='.'){nx();a=un()}return{k:'card',o:c,n,r,a}}
  if(c==='('){nx();const e=dis();ex(')');return{k:'par',a:e}}
  if(c==='{'){nx();const xs=[id()];while(pk()===','){nx();xs.push(id())}ex('}');return{k:'set',xs}}
  if(c==='⊥'){nx();return{k:'bot'}}if(c==='⊤'){nx();return{k:'top'}}
  const xs=[id()];if(pk()==='∋'){nx();return{k:'val',r:xs[0],v:id()}}while(pk()==='∘'){nx();xs.push(id())}return xs.length>1?{k:'chain',xs}:{k:'n',v:xs[0]}}
 function con(){const xs=[un()];while(pk()==='⊓'){nx();xs.push(un())}return xs.length>1?{k:'and',xs}:xs[0]}
 function dis(){const xs=[con()];while(pk()==='⊔'){nx();xs.push(con())}return xs.length>1?{k:'or',xs}:xs[0]}
 const l=dis();let r=null,o=null;if(['⊑','≡','⊒'].includes(pk())){o=nx();r=dis()}
 if(i<t.length)throw 0;return{l,o,r}}
const IT=x=>(x.k==='n'||x.k==='set'||x.k==='bot'||x.k==='top')?'è '+rd(x):(x.k==='par'?'('+rd(x.a)+')':rd(x));
const P=e=>e.k==='n'||e.k==='par'||e.k==='set'||e.k==='bot'||e.k==='top'||e.k==='self';
const R=r=>r.endsWith('⁻')?r+' (inversa di '+r.slice(0,-1)+')':r;
function rd(e,top){switch(e.k){
 case'n':return'<b>'+e.v+'</b>';case'bot':return'niente (la classe vuota)';case'top':return'qualunque cosa';
 case'par':return rd(e.a,top);
 case'set':return'uno tra '+e.xs.map(x=>'<b>'+x+'</b>').join(', ');
 case'not':{const a=e.a.k==='par'?e.a.a:e.a;return a.k==='n'?'non è '+rd(a):(['some','all','card','self'].includes(a.k)?'non '+rd(a):'non ('+IT(a)+')')}
 case'val':return'ha <b>'+R(e.r)+'</b> uguale a <b>'+e.v+'</b>';
 case'self':return'ha <b>'+e.r+'</b> verso se stesso';
 case'some':return'ha almeno un <b>'+R(e.r)+'</b> che è '+(P(e.a)?rd(e.a):'('+rd(e.a)+')');
 case'all':return'ha <b>'+R(e.r)+'</b> solo verso '+(P(e.a)?rd(e.a):'('+rd(e.a)+')');
 case'card':return'ha '+({'≥':'almeno','≤':'al più','=':'esattamente'})[e.o]+' '+e.n+' <b>'+e.r+'</b>'+(e.a?' che sono '+rd(e.a):'');
 case'and':return e.xs.map(IT).join(' e ').replace(/ e è /g,' ed è ');
 case'or':return e.xs.map(IT).join(' oppure ');
 case'chain':return e.xs.map(x=>'<b>'+x+'</b>').join(' seguita da ');}}
function reading(f){const{l,o,r}=parse(f);
 if(!o){return l.k==='n'?null:'la classe di chi '+IT(l)}
 if(l.k==='chain'&&o==='⊑'){const v=['x','y','z','w','v'];return'se '+l.xs.map((p,k)=>v[k]+' <b>'+p+'</b> '+v[k+1]).join(' e ')+', allora '+v[0]+' '+rd(r)+' '+v[l.xs.length]}
 if(l.k==='n'&&r&&r.k==='n'&&o==='⊑'&&/^[a-z]/.test(l.v)&&/^[a-z]/.test(r.v.replace(/^\w+:/,'')))return'ogni coppia collegata da '+rd(l)+' è collegata anche da '+rd(r)+' (sottoproprietà)';
 if(r.k==='bot'&&o==='⊑')return'nessuno '+IT(l)+(l.k==='and'?' insieme: le classi sono disgiunte':'');
 const L=l.k==='n'?rd(l):'chi '+IT(l);
 if(o==='⊑')return'ogni '+L+' '+IT(r);
 if(o==='≡')return L+' <b>equivale a</b> '+(r.k==='n'?rd(r):'chi '+IT(r))+'. Vale nei due sensi';
 return rd(l)+' '+o+' '+rd(r)}
let pop=null,cur=null;
function show(el){hide();cur=el;const f=el.textContent.replace(/\s+/g,' ').trim();let r=null;try{r=reading(f)}catch(e){r=null}
 const used=[...new Set([...f].filter(c=>NAMES[c]))];
 pop=document.createElement('div');pop.className='dlpop';pop.setAttribute('role','dialog');
 pop.innerHTML=(r?'<p class="dlr"><small>Si legge</small>'+r+'.</p>':'')+'<ul>'+used.map(c=>'<li><i class="op">'+c+'</i> '+NAMES[c]+'</li>').join('')+'</ul>';
 document.body.appendChild(pop);const b=el.getBoundingClientRect(),w=Math.min(460,innerWidth-24);pop.style.width=w+'px';
 let x=b.left+scrollX;if(x+w>scrollX+innerWidth-12)x=scrollX+innerWidth-12-w;pop.style.left=Math.max(12,x)+'px';pop.style.top=(b.bottom+scrollY+8)+'px';el.classList.add('on')}
function hide(){if(pop){pop.remove();pop=null}if(cur){cur.classList.remove('on');cur=null}}
document.addEventListener('click',e=>{const d=e.target.closest('.dl');if(d){if(d===cur)hide();else show(d);return}if(!e.target.closest('.dlpop'))hide()});
document.addEventListener('keydown',e=>{if(e.key==='Escape')hide();if(e.key==='Enter'&&document.activeElement.classList&&document.activeElement.classList.contains('dl'))show(document.activeElement)});
addEventListener('resize',hide);
window.__dlreading=reading;
})();
