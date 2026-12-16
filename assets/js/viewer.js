import {S,lang,db,api,settings,flag} from './core.js';

export function viewer(host,id,admin=false){
 const ur=lang()==='ur',T=(en,u)=>ur?u:en;
 const title=T('Match centre','میچ سینٹر');
 host.classList.add('hm-viewer');
 host.setAttribute('aria-label',title);
 host.innerHTML=`<div class="viewer-bar"><div><strong>${title}</strong><small role="status"></small></div>
 <button type="button" data-expand aria-pressed="false">${T('Expand','بڑی سکرین')}</button>
 ${admin?'<button type="button" data-dismiss autofocus>× '+T('Close','بند کریں')+'</button>':'<a href="index.html#/live-score">← '+T('Back','واپس')+'</a>'}</div>
 <div class="viewer-body"><div class="viewer-empty" role="status">${T('Loading score…','اسکور لوڈ ہو رہا ہے')}</div></div>`;
 const content=host.querySelector('.viewer-body'),subtitle=host.querySelector('small'),expand=host.querySelector('[data-expand]');
 expand.onclick=()=>{
   const large=host.classList.toggle('viewer-large');
   expand.textContent=large?T('Restore','چھوٹا کریں'):T('Expand','بڑی سکرین');
   expand.setAttribute('aria-pressed',String(large));
 };
 let renderer,ended=false,pending=false,seq=0;
 const stop=()=>{
   if(ended)return;
   ended=true;clearInterval(timer);
   document.removeEventListener('visibilitychange',refresh);
   window.removeEventListener('online',refresh);
   renderer?.destroy();
   if(admin){host.close();host.remove()}
 };
 async function refresh(){
   if(ended||document.hidden||pending)return;
   pending=true;
   const ticket=++seq;
   try{
     const ui=await import('./viewer-ui.js');
     if(ended)return;
     renderer??=ui.mountViewer(content);
     if(!admin)await settings();
     if(ended||ticket!==seq)return;
     if(!db()||S.loadError)throw Error();
     const off=!admin&&(!flag('live')||S.config.flags.maintenance);
     const v=off?null:await api(db().rpc('hm_live_view',{p_match:id||null}));
     if(ended||ticket!==seq)return;
     const empty=!v||(!id&&(['completed','abandoned'].includes(v.state.phase)||Date.now()-Date.parse(v.updated_at)>=86400000));
     if(empty){
       subtitle.textContent=T('Waiting for updates','اپ ڈیٹ کا انتظار');
       renderer.show(null,S.config,lang(),off?T('Viewer is off.','لائیو اسکور بند ہے۔'):admin&&id?T('Start this match in Live scoring to see the score here.','اس میچ کا اسکور دیکھنے کے لیے میچ شروع کریں۔'):T('No live match right now.','ابھی کوئی میچ لائیو نہیں ہے۔'));
     }else{
       const scope=!v.published?'Draft':v.audience==='team'?'Team only':v.audience==='admin'?'Admin only':'Public';
       subtitle.textContent=(admin?scope+' · ':'')+T('Refreshes every 5s','ہر ۵ سیکنڈ');
       renderer.show(v,S.config,lang());
     }
   }catch{
     if(ended)return;
     subtitle.textContent=T('Reconnecting…','دوبارہ رابطہ');
     const msg=T('Score unavailable. Retrying automatically…','اسکور دستیاب نہیں، دوبارہ کوشش جاری ہے۔');
     if(renderer)renderer.show(null,S.config,lang(),msg);else content.textContent=msg;
   }finally{pending=false}
 }
 if(admin){
   host.querySelector('[data-dismiss]').onclick=stop;
   host.addEventListener('close',stop,{once:true});
   host.addEventListener('click',ev=>{
     if(ev.target!==host)return;
     const r=host.getBoundingClientRect();
     if(ev.clientX<r.left||ev.clientX>r.right||ev.clientY<r.top||ev.clientY>r.bottom)stop();
   });
   host.showModal();
 }
 const timer=setInterval(refresh,5000);
 document.addEventListener('visibilitychange',refresh);
 window.addEventListener('online',refresh);
 refresh();
 return stop;
}
