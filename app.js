// Ricevitore Cast di Aiden: costruisce da sé stile e pagine (non dipende da altri file).
// Pagine: «casa» (sfera, data e ora: la pagina di default), «risposta» (testo grande mentre Aiden parla, poi casa),
// «immagine» (es. la pianta dei sensori, poi casa dopo un minuto), «timer» (conto alla rovescia: finché ce n'è uno prende
// il posto della casa come pagina di base). Nessun dato di casa in questo file.
const CSS = `
html,body{margin:0;height:100%;background:#15112f;color:#fde9ff;font-family:"Google Sans",Roboto,Arial,sans-serif;overflow:hidden}
.pag{position:absolute;inset:0;opacity:0;transition:opacity .45s;pointer-events:none}
.pag.on{opacity:1}
#casa{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:3vh}
#sfera{width:58vh;height:58vh}
#nome{font-size:5vh;letter-spacing:.3em;color:#a99bff}
#orologio{position:absolute;top:4vh;right:5vw;text-align:right}
#ora{font-size:9vh;font-weight:500;line-height:1;color:#fde9ff;letter-spacing:-.01em}
#data{font-size:3.4vh;color:#b8b3d9;margin-top:1vh}
#risposta{display:flex;align-items:center;padding:0 7vw;box-sizing:border-box}
#rtesto{line-height:1.3;color:#fde9ff;border-left:.6vh solid #a99bff;padding-left:3.5vw}
#img{width:100%;height:100%;object-fit:contain}
#briefing{padding:5vh 5vw;box-sizing:border-box;display:flex;flex-direction:column;gap:3.5vh}
#bhead{display:flex;justify-content:space-between;align-items:flex-end}
#btitolo{font-size:6.5vh;font-weight:500;letter-spacing:-.01em}
#bsotto{font-size:3.2vh;color:#b8b3d9;margin-top:.6vh}
#bora{font-size:7vh;font-weight:500;text-align:right;line-height:1}
#bgriglia{flex:1;display:grid;grid-template-columns:1fr 1fr;gap:2.4vh}
.bcard{background:#1f1947;border:.25vh solid #2c2466;border-radius:2vh;padding:2.6vh 2.8vh;opacity:.45;transition:opacity .5s,border-color .5s,transform .5s,box-shadow .5s}
.bcard.on{opacity:1;border-color:#a99bff;transform:scale(1.02);box-shadow:0 0 4vh rgba(169,155,255,.25)}
.bcard.fatta{opacity:.8}
.bct{font-size:2.6vh;letter-spacing:.18em;text-transform:uppercase;color:#a99bff;margin-bottom:1.4vh}
.bcr{font-size:3.4vh;line-height:1.35;color:#fde9ff}
.bcr .m{color:#b8b3d9}
#timer{display:flex;flex-direction:column;align-items:center;justify-content:center}
#tanello{position:relative;width:74vh;height:74vh}
#tanello svg{width:100%;height:100%;transform:rotate(-90deg)}
#tanello circle{fill:none;stroke-width:3.2;stroke:#2c2466}
#tarco{stroke:#a99bff!important;stroke-linecap:round}
#tcentro{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center}
#tnome{font-size:5.4vh;color:#b8b3d9;max-width:52vh;text-align:center;line-height:1.15}
#tnome::first-letter,.taltro::first-letter{text-transform:uppercase}
#tresto{font-size:19vh;font-weight:500;line-height:1.1;letter-spacing:-.02em;font-variant-numeric:tabular-nums}
#tresto.lungo{font-size:14vh}
#tresto.testo{font-size:11vh}
#taltri{display:flex;gap:2.5vw;margin-top:3vh;height:7vh}
.taltro{display:inline-block;font-size:4.2vh;color:#b8b3d9;background:#1f1947;border-radius:3.5vh;padding:.8vh 3vh;font-variant-numeric:tabular-nums}
#torologio{position:absolute;top:4vh;right:5vw;font-size:7vh;font-weight:500}
#timer.scaduto #tanello{animation:tlampo 1s infinite}
#timer.scaduto #tarco{stroke:#ffc15e!important}
#timer.scaduto #tresto{color:#ffc15e}
@keyframes tlampo{50%{opacity:.35}}
#allarme{position:absolute;inset:0;pointer-events:none}
#allarme.on{animation:lampo 1s infinite}
@keyframes lampo{50%{box-shadow:inset 0 0 0 2.5vh #ff5470}}
`;
document.head.insertAdjacentHTML('beforeend', '<style>' + CSS + '</style>');
document.body.innerHTML = `
<div id="casa" class="pag on"><canvas id="sfera" width="340" height="340"></canvas><div id="nome">A.I.D.E.N.</div>
 <div id="orologio"><div id="ora"></div><div id="data"></div></div></div>
<div id="risposta" class="pag"><div id="rtesto"></div></div>
<div id="immagine" class="pag"><img id="img" alt=""></div>
<div id="briefing" class="pag"><div id="bhead"><div><div id="btitolo"></div><div id="bsotto"></div></div><div id="bora"></div></div><div id="bgriglia"></div></div>
<div id="timer" class="pag"><div id="torologio"></div><div id="tanello"><svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="47"/><circle id="tarco" cx="50" cy="50" r="47" pathLength="100" stroke-dasharray="100 200"/></svg>
 <div id="tcentro"><div id="tnome"></div><div id="tresto"></div></div></div><div id="taltri"></div></div>
<div id="allarme"></div><audio id="audio"></audio>`;

const $ = id => document.getElementById(id);
const GIORNI = ['domenica','lunedì','martedì','mercoledì','giovedì','venerdì','sabato'];
const MESI = ['gennaio','febbraio','marzo','aprile','maggio','giugno','luglio','agosto','settembre','ottobre','novembre','dicembre'];
let pagina = 'casa', tPagina = null, testoInAttesa = null, timer = [];

const base = () => timer.length ? 'timer' : 'casa';   // la pagina a cui si torna
function mostra(p, secondi) {   // una pagina alla volta; con secondi torna da sola a quella di base
  clearTimeout(tPagina);
  ['casa', 'risposta', 'immagine', 'briefing', 'timer'].forEach(x => $(x).classList.toggle('on', x === p));
  pagina = p;
  if (secondi) tPagina = setTimeout(() => mostra(base()), secondi * 1000);
}

function orologio() {
  const d = new Date();
  $('ora').textContent = $('bora').textContent = $('torologio').textContent = d.getHours() + ':' + String(d.getMinutes()).padStart(2, '0');
  $('data').textContent = GIORNI[d.getDay()] + ' ' + d.getDate() + ' ' + MESI[d.getMonth()];
}
orologio(); setInterval(orologio, 5000);

// sfera, la stessa della dashboard; si ferma quando la casa non è a schermo. Stati (messaggio «sfera»):
// riposo = lilla, gira piano; ascolto = azzurra, respira (si espande e si contrae); pensa = viola, gira veloce.
// Colori e dimensione passano da uno stato all'altro con una transizione morbida.
const SFERA = {riposo: {chiaro: [253, 233, 255], base: [169, 155, 255], vel: .006, respiro: 0},
               ascolto: {chiaro: [225, 246, 255], base: [80, 185, 255], vel: .002, respiro: .13},
               pensa: {chiaro: [242, 220, 255], base: [158, 92, 255], vel: .022, respiro: .03},
               parla: {chiaro: [255, 240, 255], base: [190, 160, 255], vel: .008, respiro: 0}};
// «parla»: la sfera pulsa seguendo il volume della voce (inviluppo: valori 0-1, uno ogni 50 ms, dal PC)
let sferaStato = 'riposo', tSfera = null, inviluppo = null, tInviluppo = 0;
function sfera(stato, secondi, inv) {   // con secondi torna da sola a riposo (sicurezza se il PC non manda la fine)
  if (!SFERA[stato]) return;
  clearTimeout(tSfera);
  sferaStato = stato;
  inviluppo = stato === 'parla' && Array.isArray(inv) ? inv : null;
  tInviluppo = performance.now();
  if (stato !== 'riposo') {
    if (pagina !== 'casa') mostra('casa');
    const durata = inviluppo ? inviluppo.length * .05 + .5 : (secondi || (stato === 'ascolto' ? 20 : 120));
    tSfera = setTimeout(() => { sferaStato = 'riposo'; inviluppo = null; if (pagina === 'casa') mostra(base()); }, durata * 1000);
  } else if (pagina === 'casa') mostra(base());
}
function volumeVoce() {   // volume della voce in questo istante, dall'inviluppo
  if (!inviluppo) return 0;
  const i = Math.floor((performance.now() - tInviluppo) / 50);
  return i >= 0 && i < inviluppo.length ? inviluppo[i] : 0;
}
(function(){const c=$('sfera'),x=c.getContext('2d'),N=260,P=[];for(let i=0;i<N;i++){const y=1-2*(i+.5)/N,r=Math.sqrt(1-y*y),a=i*2.39996;P.push([Math.cos(a)*r,y,Math.sin(a)*r])}
const mix=(a,b,k)=>a.map((v,i)=>v+(b[i]-v)*k);
let t=0,sc=1,chiaro=SFERA.riposo.chiaro.slice(),base=SFERA.riposo.base.slice(),vel=SFERA.riposo.vel;
function f(){if(pagina==='casa'){const s=SFERA[sferaStato],ora=performance.now()/1000;
chiaro=mix(chiaro,s.chiaro,.05);base=mix(base,s.base,.05);vel+=(s.vel-vel)*.05;t+=vel;
const meta=1+s.respiro*Math.sin(ora*2*Math.PI/1.6)+.2*volumeVoce();sc+=(meta-sc)*(sferaStato==='parla'?.35:.2);const R=128*sc;
x.clearRect(0,0,340,340);const cs=Math.cos(t),sn=Math.sin(t),C=chiaro.map(Math.round).join(','),B=base.map(Math.round).join(',');
P.forEach(p=>{const X=p[0]*cs+p[2]*sn,Z=-p[0]*sn+p[2]*cs,d=(Z+1)/2;x.beginPath();x.arc(170+X*R,170+p[1]*R,(.8+d*1.8)*Math.sqrt(sc),0,6.3);x.fillStyle=d>.75?'rgba('+C+','+(.5+d*.5)+')':'rgba('+B+','+(.15+d*.7)+')';x.fill()})}requestAnimationFrame(f)}f()})();

function risposta(t, secondi) {   // testo grande, corpo adattato alla lunghezza
  const e = $('rtesto');
  e.textContent = t;
  e.style.fontSize = (t.length < 60 ? 8 : t.length < 140 ? 6 : t.length < 260 ? 4.6 : 3.6) + 'vh';
  mostra('risposta', secondi);
}

// --- timer: il più vicino in grande con l'anello che si svuota, gli altri sotto; la pagina conta da sola -------------
// {tipo:'timer', timer:[{nome, resta (secondi), durata (secondi), suona}]}; lista vuota = nessun timer
function tempo(s) {
  s = Math.max(0, Math.ceil(s));
  const h = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60), d = String(s % 60).padStart(2, '0');
  return h ? h + ':' + String(m).padStart(2, '0') + ':' + d : m + ':' + d;
}
function disegnaTimer() {
  if (!timer.length || pagina !== 'timer') return;
  const ora = performance.now(), t = timer[0], resta = (t.fine - ora) / 1000, scaduto = t.suona || resta <= 0;
  const testo = scaduto ? 'scaduto' : tempo(resta), e = $('tresto');
  if (e.textContent !== testo) e.textContent = testo;
  e.className = scaduto ? 'testo' : testo.length > 5 ? 'lungo' : '';
  $('tnome').textContent = t.nome || 'timer';
  $('timer').classList.toggle('scaduto', scaduto);
  $('tarco').style.strokeDashoffset = scaduto ? 0 : 100 - 100 * Math.min(1, resta / t.durata);
  const altri = timer.slice(1, 4).map(x => (x.nome || 'timer') + '  ' + (x.suona || x.fine <= ora ? 'scaduto' : tempo((x.fine - ora) / 1000)));
  if (timer.length > 4) altri.push('+' + (timer.length - 4));
  const g = $('taltri');
  while (g.children.length > altri.length) g.lastChild.remove();
  altri.forEach((x, i) => {
    if (!g.children[i]) { const c = document.createElement('span'); c.className = 'taltro'; g.appendChild(c); }
    if (g.children[i].textContent !== x) g.children[i].textContent = x;
  });
}
setInterval(disegnaTimer, 200);
function impostaTimer(lista) {
  const ora = performance.now();
  timer = lista.map(x => ({nome: x.nome, durata: Math.max(1, x.durata), suona: !!x.suona, fine: ora + x.resta * 1000}))
    .sort((a, b) => b.suona - a.suona || a.fine - b.fine);
  const libera = (pagina === 'casa' && sferaStato === 'riposo') || pagina === 'timer';
  if (libera || (pagina === 'immagine' && timer.some(x => x.suona))) mostra(base());   // il resto finisce e poi torna qui
  disegnaTimer();
}

// --- briefing: riquadri a schermo, quello letto è evidenziato; un audio per riquadro, in coda -------------------
let coda = [], inCorso = false, nSezioni = 0;
function briefing(m) {   // {titolo, sotto, sezioni:[{titolo, righe:[testo | [testo, nota]]}]}
  $('btitolo').textContent = m.titolo || '';
  $('bsotto').textContent = m.sotto || '';
  const g = $('bgriglia'); g.innerHTML = '';
  nSezioni = m.sezioni.length; coda = []; inCorso = false;
  m.sezioni.forEach((s, i) => {
    const c = document.createElement('div'); c.className = 'bcard'; c.id = 'bc' + i;
    const t = document.createElement('div'); t.className = 'bct'; t.textContent = s.titolo; c.appendChild(t);
    s.righe.forEach(r => {
      const d = document.createElement('div'); d.className = 'bcr';
      if (Array.isArray(r)) { d.textContent = r[0] + ' '; const n = document.createElement('span'); n.className = 'm'; n.textContent = r[1]; d.appendChild(n); }
      else d.textContent = r;
      c.appendChild(d);
    });
    g.appendChild(c);
  });
  mostra('briefing');
}
function evidenzia(i) {
  for (let k = 0; k < nSezioni; k++) { const c = $('bc' + k); if (!c) continue; c.classList.toggle('on', k === i); c.classList.toggle('fatta', k < i); }
}
function prossimo(mittente) {   // riproduce in ordine i pezzi audio del briefing
  coda.sort((a, b) => a.sezione - b.sezione);
  if (inCorso || !coda.length) return;
  const p = coda.shift(); inCorso = true;
  evidenzia(p.sezione);
  const a = $('audio');
  a.onended = () => { URL.revokeObjectURL(p.url); inCorso = false;
    if (p.sezione >= nSezioni - 1 && !coda.length) { evidenzia(-1); mostra('briefing', 6); ctx.sendCustomMessage(NS, mittente, {evento: 'briefing_finito'}); }
    else prossimo(mittente); };
  a.src = p.url; a.play().catch(() => { inCorso = false; prossimo(mittente); });
}

const NS = 'urn:x-cast:it.aiden';
const ctx = cast.framework.CastReceiverContext.getInstance();
const pezzi = {};

function completo(p, mittente, secondi) {
  const bin = atob(p.parti.join(''));
  const buf = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) buf[i] = bin.charCodeAt(i);
  const url = URL.createObjectURL(new Blob([buf], {type: p.mime}));
  if (p.tipo === 'immagine') {
    const img = $('img'), vecchio = img.src;
    img.onload = () => { if (vecchio.startsWith('blob:')) URL.revokeObjectURL(vecchio); mostra('immagine', secondi || 60); };
    img.src = url;
  } else if (p.tipo === 'audio' && p.sezione !== undefined && pagina === 'briefing') {
    coda.push({url, sezione: p.sezione}); prossimo(mittente);
  } else if (p.tipo === 'audio') {
    const a = $('audio');
    if (testoInAttesa) { risposta(testoInAttesa.testo, 0); testoInAttesa = null; }   // il testo resta finché parla
    sferaStato = 'riposo';
    a.onended = () => {
      URL.revokeObjectURL(url);
      if (pagina === 'risposta') mostra('risposta', 2);   // ancora 2 secondi, poi la casa
      ctx.sendCustomMessage(NS, mittente, {evento: 'audio_finito', id: p.id});
    };
    a.src = url;
    a.play().catch(e => { if (pagina === 'risposta') mostra('risposta', 8); ctx.sendCustomMessage(NS, mittente, {evento: 'errore', testo: String(e)}); });
  }
}

ctx.addCustomMessageListener(NS, ev => {
  const m = ev.data;
  if (m.tipo === 'pezzo') {   // {tipo:'pezzo', id, cosa:'immagine'|'audio', mime, n, totale, dati, secondi?}
    const p = pezzi[m.id] = pezzi[m.id] || {id: m.id, tipo: m.cosa, mime: m.mime, parti: [], ricevuti: 0, totale: m.totale, sezione: m.sezione};
    if (p.parti[m.n] === undefined) { p.parti[m.n] = m.dati; p.ricevuti++; }
    if (p.ricevuti === p.totale) { delete pezzi[m.id]; completo(p, ev.senderId, m.secondi); }
  } else if (m.tipo === 'testo') {   // il testo di una risposta: si mostra quando parte l'audio (o subito se è solo testo)
    if (pagina === 'immagine') { testoInAttesa = null; return; }   // con un'immagine a schermo la risposta si sente soltanto
    if (m.solo_testo) risposta(m.testo, m.secondi || 10);
    else { testoInAttesa = {testo: m.testo}; risposta(m.testo, m.secondi || 30); }
  } else if (m.tipo === 'briefing') {
    briefing(m);
  } else if (m.tipo === 'casa') {
    mostra(base());
  } else if (m.tipo === 'timer') {
    impostaTimer(m.timer || []);
  } else if (m.tipo === 'sfera') {   // {tipo:'sfera', stato:'riposo'|'ascolto'|'pensa'|'parla', secondi?, inviluppo?}
    sfera(m.stato, m.secondi, m.inviluppo);
  } else if (m.tipo === 'allarme') {
    $('allarme').classList.toggle('on', !!m.attivo);
  } else if (m.tipo === 'volume') {
    $('audio').volume = Math.max(0, Math.min(1, m.valore));
  } else if (m.tipo === 'ping') {
    let v = ''; try { v = String(ctx.getVisibilityState()); } catch (e) { /* non disponibile */ }
    ctx.sendCustomMessage(NS, ev.senderId, {evento: 'pong', visibile: v});
  }
});

const opz = new cast.framework.CastReceiverOptions();
opz.disableIdleTimeout = true;   // resta acceso finché il PC non chiude
opz.customNamespaces = {[NS]: cast.framework.system.MessageType.JSON};
ctx.start(opz);
