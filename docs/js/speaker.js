const originals=window.VREE_NOTES||[];
const editor=document.querySelector('#speech'),select=document.querySelector('#slideSelect'),follow=document.querySelector('#follow');
const status=document.querySelector('#saveState'),connection=document.querySelector('#connection');
const channel='BroadcastChannel' in window?new BroadcastChannel('vree-presentation'):null;
let index=0,overrides={},lastSeen=0,remoteConnection=null;
try{overrides=JSON.parse(localStorage.getItem('vree-speech-edits-editie2')||'{}');}catch{}
originals.forEach((n,i)=>{const o=document.createElement('option');o.value=i;o.textContent=String(i+1).padStart(2,'0')+' · '+n.title;select.append(o);});
function render(i){if(!Number.isInteger(i)||i<0||i>=originals.length)return;index=i;select.value=String(i);document.querySelector('#slideNumber').textContent='Sectie '+String(i+1).padStart(2,'0')+' / '+originals.length;document.querySelector('#slideTitle').textContent=originals[i].title;editor.value=Object.hasOwn(overrides,i)?overrides[i]:originals[i].notes;document.querySelector('#previousSlide').disabled=i===0;document.querySelector('#nextSlide').disabled=i===originals.length-1;status.textContent='Opgeslagen';}
function save(){overrides[index]=editor.value;try{localStorage.setItem('vree-speech-edits-editie2',JSON.stringify(overrides));status.textContent='Opgeslagen in deze browser';}catch{status.textContent='Opslaan niet beschikbaar — download een kopie';}}
function receive(state){if(!state||!Number.isInteger(state.index))return;lastSeen=Date.now();connection.textContent='Verbonden · presentatie op sectie '+(state.index+1);if(follow.checked&&state.index!==index)render(state.index);}
function navigate(i){if(i<0||i>=originals.length)return;render(i);const message={type:'navigate',index:i,time:Date.now()};channel?.postMessage(message);try{localStorage.setItem('vree-navigation',JSON.stringify(message));}catch{}if(remoteConnection?.open)remoteConnection.send(message);}
editor.addEventListener('input',save);
select.addEventListener('change',()=>{follow.checked=false;navigate(Number(select.value));});
follow.addEventListener('change',()=>{if(follow.checked){try{receive(JSON.parse(localStorage.getItem('vree-active-slide')));}catch{}channel?.postMessage({type:'request-state'});remoteConnection?.send({type:'request-state'});}});
channel?.addEventListener('message',e=>{if(e.data.type==='slide')receive(e.data.state);});
const hostId=new URLSearchParams(location.search).get('host');
if(hostId&&window.Peer){
 connection.textContent='Verbinden met de presentatie…';
 const remotePeer=new Peer();
 remotePeer.on('open',()=>{
  remoteConnection=remotePeer.connect(hostId,{reliable:true});
  remoteConnection.on('open',()=>{connection.textContent='Verbonden met de presentatie';lastSeen=Date.now();remoteConnection.send({type:'request-state'});});
  remoteConnection.on('data',message=>{if(message?.type==='slide')receive(message.state);if(message?.type==='heartbeat')lastSeen=Date.now();});
  remoteConnection.on('close',()=>{remoteConnection=null;connection.textContent='Verbinding met presentatie verbroken';});
  remoteConnection.on('error',()=>{connection.textContent='Verbinding mislukt · scan de code opnieuw';});
 });
 remotePeer.on('error',()=>{connection.textContent='Kan niet verbinden · controleer internet en scan opnieuw';});
}else if(!hostId){connection.textContent='Scan de code op het presentatiescherm om live mee te volgen';}

window.addEventListener('storage',e=>{if(e.key==='vree-active-slide'&&e.newValue){try{receive(JSON.parse(e.newValue));}catch{}}if(e.key==='vree-speech-edits-editie2'){try{overrides=JSON.parse(e.newValue||'{}');render(index);}catch{}}});
document.querySelector('#previousSlide').addEventListener('click',()=>navigate(index-1));document.querySelector('#nextSlide').addEventListener('click',()=>navigate(index+1));
document.querySelector('#resetText').addEventListener('click',()=>{if(!confirm('De tekst van deze sectie herstellen naar de oorspronkelijke versie?'))return;delete overrides[index];try{localStorage.setItem('vree-speech-edits-editie2',JSON.stringify(overrides));}catch{}render(index);});
document.querySelector('#exportNotes').addEventListener('click',()=>{const data=originals.map((n,i)=>({...n,notes:Object.hasOwn(overrides,i)?overrides[i]:n.notes}));const url=URL.createObjectURL(new Blob([JSON.stringify(data,null,2)],{type:'application/json'}));const a=document.createElement('a');a.href=url;a.download='vree-spreektekst.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);});
document.querySelector('#importNotes').addEventListener('change',async e=>{try{const data=JSON.parse(await e.target.files[0].text());if(!Array.isArray(data)||data.length!==originals.length||data.some(n=>typeof n.notes!=='string'))throw Error();data.forEach((n,i)=>overrides[i]=n.notes);localStorage.setItem('vree-speech-edits-editie2',JSON.stringify(overrides));render(index);status.textContent='Teksten geïmporteerd';}catch{status.textContent='Geen geldig spreektekstbestand';}e.target.value='';});
render(0);try{const stored=JSON.parse(localStorage.getItem('vree-active-slide'));if(stored&&Date.now()-stored.time<60000)receive(stored);}catch{}
channel?.postMessage({type:'request-state'});
setInterval(()=>{if(lastSeen&&Date.now()-lastSeen>45000)connection.textContent=remoteConnection?'Verbinding met presentatie onderbroken':'Geen recente verbinding · open de presentatie in dezelfde browser';channel?.postMessage({type:'request-state'});},15000);
