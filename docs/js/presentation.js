document.documentElement.classList.add('js');
const sections = [...document.querySelectorAll('main > section')];
const prev = document.querySelector('#prev'), next = document.querySelector('#next');
const counter = document.querySelector('#counter'), progress = document.querySelector('#progress');
const contents = document.querySelector('#contents'), menuButton = document.querySelector('#menuButton');
const sync = 'BroadcastChannel' in window ? new BroadcastChannel('vree-presentation') : null;
function publishState(){const state={index:current,id:sections[current].id,title:titles[current],time:Date.now()};try{localStorage.setItem('vree-active-slide',JSON.stringify(state));}catch{}sync?.postMessage({type:'slide',state});}
sync?.addEventListener('message',e=>{if(e.data.type==='request-state')publishState();if(e.data.type==='navigate' && Number.isInteger(e.data.index))go(e.data.index);});
window.addEventListener('storage',e=>{if(e.key==='vree-navigation' && e.newValue){try{go(JSON.parse(e.newValue).index);}catch{}}});
let current = 0, ticking = false, navigationTarget = null;
const titles = window.VREE_TITLES;
const list = document.querySelector('#contentsList');
sections.forEach((section, index) => {
 section.querySelectorAll('.reveal').forEach((el, i) => el.style.setProperty('--delay', Math.min(i * 90, 360) + 'ms'));
 const li = document.createElement('li'), link = document.createElement('a'), num = document.createElement('span');
 num.textContent = String(index + 1).padStart(2, '0');
 link.href = '#' + section.id; link.append(num, document.createTextNode(titles[index])); li.append(link); list.append(li);
 link.addEventListener('click', e => { e.preventDefault(); setMenu(false); go(index); });
});
const links = [...list.querySelectorAll('a')];
function activate(index) {
 current = index;
 counter.textContent = String(index + 1).padStart(2, '0') + ' / ' + sections.length;
 progress.style.width = ((index + 1) / sections.length * 100) + '%';
 document.querySelector('#chapter').textContent = sections[index].dataset.chapter;
 prev.disabled = index === 0; next.disabled = index === sections.length - 1;
 links.forEach((link,i) => i === index ? link.setAttribute('aria-current', 'location') : link.removeAttribute('aria-current'));
 publishState();
}
function go(index) {
 if (index < 0 || index >= sections.length) return;
 navigationTarget = index;
 activate(index);
 sections[index].scrollIntoView({behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth', block:'start'});
 history.replaceState(null, '', '#' + sections[index].id);
}
function track() {
 if(navigationTarget!==null){
  const top=sections[navigationTarget].getBoundingClientRect().top;
  if(Math.abs(top)>3){ticking=false;return;}
  navigationTarget=null;
 }
 const point = innerHeight * .45;
 let best = 0, distance = Infinity;
 sections.forEach((s,i) => { const r=s.getBoundingClientRect(); const d = r.top <= point && r.bottom > point ? 0 : Math.min(Math.abs(r.top-point),Math.abs(r.bottom-point)); if(d<distance){best=i;distance=d;} });
 if(best !== current) activate(best);
 ticking = false;
}
window.addEventListener('scroll', () => { if(!ticking){requestAnimationFrame(track);ticking=true;} }, {passive:true});
const observer = new IntersectionObserver(entries => entries.forEach(entry => {
 if(entry.isIntersecting){entry.target.classList.add('visible');observer.unobserve(entry.target);}
}), {threshold:.12});
sections.forEach(s => observer.observe(s));
prev.addEventListener('click', () => go(current - 1));
next.addEventListener('click', () => go(current + 1));
function setMenu(open) {
 contents.hidden = !open; menuButton.setAttribute('aria-expanded', String(open));

 if(open) links[current]?.focus(); else menuButton.focus({preventScroll:true});
}
menuButton.addEventListener('click', () => setMenu(contents.hidden));
document.querySelector('#closeMenu').addEventListener('click', () => setMenu(false));
async function fullscreen() {
 try { if(document.fullscreenElement) await document.exitFullscreen(); else if(document.documentElement.requestFullscreen) await document.documentElement.requestFullscreen(); }
 catch { document.querySelector('#fullscreen').textContent='Gebruik het browsermenu'; }
}
document.querySelector('#fullscreen').addEventListener('click', fullscreen);
document.addEventListener('fullscreenchange', () => document.querySelector('#fullscreen').textContent = document.fullscreenElement ? 'Scherm verkleinen' : 'Volledig scherm');
document.addEventListener('keydown', e => {
 if(e.key==='Escape'){if(!contents.hidden)setMenu(false);return;}
 if(e.target.closest('input,textarea,select') || e.ctrlKey || e.metaKey || e.altKey) return;
 if(!contents.hidden) {
  if(e.key==='Tab') {
   const focusables=[...contents.querySelectorAll('button,a')];const first=focusables[0],last=focusables.at(-1);
   if(e.shiftKey && document.activeElement===first){e.preventDefault();last.focus();}
   else if(!e.shiftKey && document.activeElement===last){e.preventDefault();first.focus();}
  }
  return;
 }

 if(['ArrowDown','ArrowRight','PageDown'].includes(e.key) || (e.key===' ' && !e.target.closest('button,a'))){e.preventDefault();go(current+1);}
 if(['ArrowUp','ArrowLeft','PageUp'].includes(e.key)){e.preventDefault();go(current-1);}
 if(e.key==='Home'){e.preventDefault();go(0);}
 if(e.key==='End'){e.preventDefault();go(sections.length-1);}

 if(e.key.toLowerCase()==='f')fullscreen();
});
const start=sections.findIndex(s => '#' + s.id === location.hash);
activate(Math.max(0,start));sections[Math.max(0,start)].classList.add('visible');

window.addEventListener('hashchange', () => {const i=sections.findIndex(s => '#' + s.id === location.hash);if(i>=0)go(i);});

document.addEventListener('pointerdown',e=>{if(!contents.hidden&&!contents.contains(e.target)&&!menuButton.contains(e.target))setMenu(false);});

window.addEventListener('wheel',()=>{navigationTarget=null;},{passive:true});
window.addEventListener('touchstart',()=>{navigationTarget=null;},{passive:true});

const progressHandle=document.querySelector('.progress-track');
progressHandle.addEventListener('click',()=>document.querySelector('#menuButton').focus());
progressHandle.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();document.querySelector('#menuButton').focus();}});
