import {model,audit} from './engine.mjs';
const $=id=>document.getElementById(id);
const sourceHash='fb913a59125c4670f7f7a6520485cc220a926f7c57658452de33f29683117bac';
let data,current;
const label=p=>({SER1:'SER1 — Serpens Caput',SER2:'SER2 — Serpens Cauda',OPH:'OPH — Ophiuchus',AND:'AND — Andromeda',LIB:'LIB — Libra',PER:'PER — Perseus',CAS:'CAS — Cassiopeia'}[p]??p);
function option(v,t){const o=document.createElement('option');o.value=v;o.textContent=t;return o}
function route(){const r=current.sequences[Number($('routes').value)];$('routeResult').textContent=!r?'No admissible identity route.':r.ports?'Valid lift: '+r.ports.join(' → '):'NO LIFT: '+r.identities.join(' → ')+' cannot be expanded into consecutive permitted component contacts.';$('routeResult').className='result '+(r?.ports?'good':'bad')}
function update(a=$('start').value,b=$('end').value){
 const m=model(data,$('exclude').checked);
 for(const [id,preferred] of [['start',a],['end',b]]){const e=$(id);e.replaceChildren(...m.nodes.map(p=>option(p,label(p))));e.value=m.nodes.includes(preferred)?preferred:m.nodes[0]}
 current=m.inspect($('start').value,$('end').value);
 const r=current; $('identity').textContent=r.identityDistance??'Unreachable';$('physical').textContent=r.physicalDistance??'Unreachable';$('valid').textContent=r.validCount+'/'+r.sequences.length;
 $('verdict').textContent=r.identityDistance!==r.physicalDistance?'Compressed identity distance is not the component distance.':r.validCount<r.sequences.length?'Same distance, but some shortest routes lack a valid component witness.':'All enumerated shortest identity routes have a valid component witness.';
 $('witness').textContent='Actual shortest witness: '+(r.physical?.join(' → ')??'None');
 $('routes').replaceChildren(...r.sequences.map((x,i)=>option(i,(x.ports?'✓ ':'× ')+x.identities.join(' → '))));const bad=r.sequences.findIndex(x=>!x.ports);if(bad>=0)$('routes').value=String(bad);route();
}
function preset(a,b){$('exclude').checked=false; update(a,b)}
try{
 const res=await fetch('./ports.json');if(!res.ok)throw Error('Boundary model unavailable');
 const bytes=await res.arrayBuffer(),hash=[...new Uint8Array(await crypto.subtle.digest('SHA-256',bytes))].map(n=>n.toString(16).padStart(2,'0')).join('');
 if(hash!==sourceHash)throw Error('Boundary facts failed integrity check');
 data=JSON.parse(new TextDecoder().decode(bytes));model(data);
 for(const el of ['start','end','exclude'])$(el).addEventListener('change',()=>update());
 $('routes').addEventListener('change',route);
 $('mixed').addEventListener('click',()=>preset('AND','LIB'));$('serpens').addEventListener('click',()=>preset('SER1','SER2'));$('percas').addEventListener('click',()=>preset('PER','CAS'));
 $('export').disabled=false;$('audit').disabled=false;
 $('export').addEventListener('click',()=>{const receipt={schema:'aes.constellation-witness/1',sourceSHA256:sourceHash,boundarySource:data.source,observation:current};const url=URL.createObjectURL(new Blob([JSON.stringify(receipt,null,2)+'\n'],{type:'application/json'}));const a=document.createElement('a');a.href=url;a.download='cascade-constellation-witness.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),3000)});
 $('audit').addEventListener('click',()=>{const x=audit(data);$('auditResult').textContent=Object.entries(x).map(([k,v])=>k+': '+v.toLocaleString('en-US')).join('\n')});
 preset('AND','LIB');
}catch(e){$('verdict').textContent='Model refused: '+e.message;for(const x of ['start','end','exclude','mixed','serpens','percas','routes'])$(x).disabled=true}
