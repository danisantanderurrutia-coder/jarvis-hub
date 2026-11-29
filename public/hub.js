const $ = s => document.querySelector(s);
function show(v){
  document.querySelectorAll('.view').forEach(e=>e.classList.toggle('active',e.id==='view-'+v));
  document.querySelectorAll('nav a').forEach(a=>a.classList.toggle('active',a.dataset.view===v));
  const f=document.querySelector(`#view-${v} iframe`); if(f&&!f.src) f.src=f.dataset.src;
  location.hash=v;
}
document.querySelectorAll('nav a').forEach(a=>a.onclick=()=>show(a.dataset.view));
document.querySelectorAll('[data-go]').forEach(c=>c.onclick=()=>show(c.dataset.go));
const j = async u => { try{ const r=await fetch(u); return r.ok?await r.json():null }catch{return null} };

async function refresh(){
  $('#clock').textContent = new Date().toLocaleString('es-ES');
  const st = await j('/hub/status') || {};
  $('#status').innerHTML = Object.entries(st).map(([id,m])=>
    `<div class="row"><span>${m.name} · :${m.port}</span><span class="${m.online?'ok':'ko'}">${m.online?'ONLINE':'OFFLINE'}</span></div>`).join('');
  for (const id of ['operator','finance','security']) $('#d-'+id).className = st[id]?.online?'on':'';

  const op = await j('/api/jarvis/api/status');
  $('#w-operator').textContent = op ? (op.activeProject?.name || op.activeProject || 'Activo') : 'Offline';
  $('#w-operator-sub').textContent = op ? `Motor: ${op.activeEngine?.name||op.activeEngine||'—'}` : 'Arranca con start.sh';

  const fin = await j('/api/finance/sentinel_feed.json');
  $('#w-finance').textContent = fin ? fin.trafficLight : 'Offline';
  $('#w-finance-sub').textContent = fin ? fin.verdictTitle : 'Sin feed';

  const sec = await j('/api/sentinel/api/tracker');
  $('#w-security').textContent = sec ? `${sec.length} cuentas vigiladas` : 'Offline';
  $('#w-security-sub').textContent = sec ? 'Tracker de huella digital' : 'Sentinel no responde';
}
refresh(); setInterval(refresh,15000);
show(location.hash.slice(1)||'command');
