import {S,e,api,db,toast} from './core.js';
const upcoming=()=>S.matches.filter(m=>m.published&&m.status==='upcoming'&&Date.parse(m.starts_at)>Date.now()).sort((a,b)=>Date.parse(a.starts_at)-Date.parse(b.starts_at));
const date=v=>new Date(v).toLocaleString('en-PK',{timeZone:'Asia/Karachi',dateStyle:'medium',timeStyle:'short'})+' PKT';
export async function availability(root,p){
 const matches=upcoming();
 if(!matches.length)return;
 const box=document.createElement('section');
 box.className="wrap section";
 root.prepend(box);
 try{
   const rows=await api(db().from('hm_rsvp').select('*').eq('player_id',p.id));
   box.innerHTML='<h2>My availability</h2>'+matches.map(m=>`<label class="field">${e(m.opponent)} · ${date(m.starts_at)}<select data-match="${e(m.id)}"><option disabled selected>Choose response</option>${['Available','Maybe','Unavailable'].map(v=>`<option ${rows.some(r=>r.match_id===m.id&&r.answer===v)?'selected':''}>${v}</option>`).join('')}</select></label>`).join('');
   box.querySelectorAll('select').forEach(s=>{
     const previous=()=>rows.find(r=>r.match_id===s.dataset.match)?.answer;
     s.onchange=async()=>{
       s.disabled=true;
       try{
         const record={player_id:p.id,match_id:s.dataset.match,answer:s.value};
         await api(db().from('hm_rsvp').upsert(record).select().single());
         rows.unshift(record);toast('Availability saved.');
       }catch(err){s.value=previous()||'Choose response';toast(err.message,true)}
       finally{s.disabled=false}
     }
   });
 }catch{box.textContent='Match availability unavailable.'}
}
export async function desk(parent,reload){
 const root=document.createElement('div');parent.replaceChildren(root);root.textContent='Loading…';
 try{
  const [answers,bin,history]=await Promise.all([
   api(db().from('hm_rsvp').select('*')),
   api(db().from('hm_bin').select('id,label,kind,deleted_at').order('deleted_at',{ascending:false})),
   api(db().from('hm_audit').select('actor,action,created_at,detail').order('id',{ascending:false}).limit(60))
  ]);
  const players=S.players.filter(p=>p.status==='active'&&p.published);
  root.innerHTML=`<section class="admin-card"><h2>Match availability</h2>${upcoming().map(m=>`<details><summary>${e(m.opponent)} · ${date(m.starts_at)} · ${answers.filter(r=>r.match_id===m.id&&r.answer==='Available').length} available</summary>${players.map(p=>`<p>${e(p.name)} · <select data-p="${e(p.id)}" data-m="${e(m.id)}"><option disabled selected>Pending</option>${['Available','Maybe','Unavailable'].map(v=>`<option ${answers.some(a=>a.player_id===p.id&&a.match_id===m.id&&a.answer===v)?'selected':''}>${v}</option>`).join('')}</select></p>`).join('')}</details>`).join('')||'No upcoming fixtures'}</section>
  <section class="admin-card"><h2>Recycle bin</h2><p>Restores drafts and saved scorecards. Account links, live event history, deleted files and availability responses are excluded.</p>
  ${bin.map(b=>`<div class="row between"><p>${e(b.label)} · ${e(b.kind)} · ${date(b.deleted_at)}</p><button class="btn secondary" data-restore="${e(b.id)}">Restore draft</button><button class="text-btn" data-purge="${e(b.id)}">Delete forever</button></div>`).join('')||'Empty'}</section>
  <section class="admin-card"><h2>Latest activity</h2><p>Actor · account ID</p>${history.map(a=>`<details><summary>${date(a.created_at)} · ${e(a.action)} · ${e(a.actor?.slice(0,8)||'System')}</summary>${e(a.actor||'')} · ${e(a.detail?.record||'')}</details>`).join('')||'No activity yet'}</section>`;
  const filter=document.createElement('input');
  filter.type='search';filter.placeholder='Search availability, recycle bin and activity';filter.setAttribute('aria-label',filter.placeholder);
  root.prepend(filter);
  filter.oninput=()=>{
    const q=filter.value.trim().toLowerCase();
    for(const el of root.querySelectorAll('details,.row.between'))el.hidden=!el.textContent.toLowerCase().includes(q);
  };
  root.querySelectorAll('select').forEach(sel=>{
    let old=sel.value;
    sel.onchange=async()=>{
      sel.disabled=true;
      try{
        await api(db().from('hm_rsvp').upsert({player_id:sel.dataset.p,match_id:sel.dataset.m,answer:sel.value}).select().single());
        old=sel.value;
        const d=sel.closest('details'),label=d.querySelector('summary');
        label.textContent=label.textContent.replace(/\d+ available$/,Array.from(d.querySelectorAll('select')).filter(el=>el.value==='Available').length+' available');
        toast("Saved.");
      }catch(err){sel.value=old;toast(err.message,true)}
      finally{sel.disabled=false}
    }
  });
  root.querySelectorAll('button').forEach(b=>b.onclick=async()=>{
    const {restore,purge}=b.dataset;
    if(!confirm(restore?'Recover as an unpublished draft?':'Permanently delete this backup?'))return;
    b.disabled=true;
    try{
     await api(restore?db().rpc('hm_recover',{p_id:restore}):db().from('hm_bin').delete().eq('id',purge).select('id').single());
     await reload();if(root.isConnected)desk(parent,reload);
    }catch(err){toast(err.message,true);b.disabled=false}
  });
 }catch(err){root.textContent='Check sql/HM-Upgrade.sql and your connection. '+err.message}
}
