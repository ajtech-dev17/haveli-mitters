import {S,t,e,developer,lang} from './core.js';
const palettes={
 Midnight:['#0a1020','#121c31','#1b2943','#f2f6ff','#a2b3d0','#80c8ff'],
 Emerald:['#071713','#10251f','#19372d','#f0fff9','#a1c3b8','#64e7ac'],
 Imperial:['#151124','#211a36','#31254c','#fbf8ff','#c3b4de','#cea8ff'],
 Graphite:['#111315','#1a1d21','#252a30','#f9fafb','#b0bac5','#ff986a'],
 Heritage:['#19130e','#261d16','#36291f','#fff6e6','#ccb9a3','#f1c277'],
 Arctic:['#eff4fb','#ffffff','#e3edf9','#112340','#4e6380','#1857b5'],
 Ivory:['#f6f3eb','#fffefa','#efe9d9','#262218','#665c4e','#815117'],
 Mint:['#eef7f4','#ffffff','#def0e9','#122d27','#486862','#00674e']
};
const fonts={'DM Sans':'"DM Sans",sans-serif',Manrope:'Manrope,sans-serif',System:'system-ui,sans-serif',Arial:'Arial,sans-serif',Georgia:'Georgia,serif',Mono:'ui-monospace,monospace'};
const $=s=>document.querySelector(s);
const paths=[
'M3 3h7v7H3z M14 3h7v7h-7z M3 14h7v7H3z M14 14h7v7h-7z',
'M3 12a9 9 0 1 0 2-6L3 9m0-6v6h6m3-2v6l4 2',
'M4 4h16v16H4z M4 9h16M10 9v11',
'M3 21v-2a6 6 0 0 1 12 0v2M13 7a4 4 0 1 1-8 0 4 4 0 1 1 8 0M16 4q6 4 0 7M17 14q5 1 4 7',
'M4 5h16v16H4zM4 10h16M8 3v4m8-4v4M9 15h6',
'M3 12h5l3-8 4 16 2-8h4',
'M3 18 17 4l3 3L6 21H3zM13 8l3 3',
'M3 4h18v16H3zM3 17l6-6 5 5 3-3 4 4M15 8h1',
'M5 4v16l15-8z',
'M3 7h4m4 0h10M3 17h10m4 0h4M7 4h4v6H7zM13 14h4v6h-4z',
'M12 22S4 15 4 10a8 8 0 1 1 16 0c0 5-8 12-8 12M15 10a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
'M5 10h14v11H5zM8 10V7a4 4 0 1 1 8 0v3M12 14v3',
'M16 8a4 4 0 1 1-8 0 4 4 0 1 1 8 0M4 21a8 7 0 0 1 16 0'];
const icon=d=>`<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${d}"/></svg>`;
export const toolsBar=()=>`<button id="drawer" aria-label="Menu" aria-expanded="false">☰</button><button id="finder" aria-label="Search">${icon('M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0M15 15l6 6')}<span>Search</span><kbd>Ctrl K</kbd></button><button id="personal" aria-label="Themes & fonts">Aa<span> Design</span></button>${S.config.flags.language_switch!==false?'<button data-language>'+(lang()==='ur'?'EN':'اردو')+'</button>':''}<button data-signout id="exit">${icon('M10 4H4v16h6M9 12h12m-5-5 5 5-5 5')} ${lang()==='ur'?'لاگ آؤٹ':'Log out'}</button>`;
export function overviewHero(){
 const ready=S.players.filter(p=>p.published&&p.status==='active'&&p.inSquad).length;
 const next=S.matches.filter(m=>m.published&&m.status==='upcoming'&&Date.parse(m.starts_at)>Date.now()).sort((a,b)=>Date.parse(a.starts_at)-Date.parse(b.starts_at))[0];
 return `<div class="control-hero"><div><small>${lang()==='ur'?'کلب مینجمنٹ':'CLUB MANAGEMENT'}</small><h2>${e(S.config.brand_name)}</h2>
 <p>${next?'Next · '+e(next.opponent)+' · '+e(new Date(next.starts_at).toLocaleString('en-PK',{timeZone:S.config.timezone||'Asia/Karachi',dateStyle:'medium',timeStyle:'short'})):'No upcoming published match'}</p>
 <div class="fast-links"><button data-jump="matches">Matches →</button><button data-jump="club">Homepage →</button><button data-jump="live">Live scoring →</button></div></div>
 <button data-jump="players" class="lineup-ring" style="--progress:${Math.min(ready/11,1)*360}deg"><span><b>${ready}/11</b>Playing XI</span></button></div>`;
}
export function mountWorkspace(sections){
 const host=$('.admin-layout'),content=$('#content'),header=$('.admin-top'),actions=$('#primary-actions'),nav=$('.admin-sidebar');
 const tabs=[...nav.querySelectorAll('[data-tab]')];
 tabs.forEach((b,i)=>b.insertAdjacentHTML('afterbegin',icon(paths[i]||paths[0])));
 const store='hm-desk-ui-v1';
 let settings={};
 try{settings=JSON.parse(localStorage.getItem(store))||{}}catch{}
 function paint(){
   const skin=Object.hasOwn(palettes,settings.skin)?settings.skin:'Midnight',font=Object.hasOwn(fonts,settings.font)?settings.font:'DM Sans';
   const body=document.body;
   body.classList.add('hm-desk');
   body.style.colorScheme=['Arctic','Mint','Ivory'].includes(skin)?'light':'dark';
   ['bg','panel','panel2','text','muted','gold'].forEach((k,i)=>body.style.setProperty('--'+k,palettes[skin][i]));
   body.style.setProperty('--on-gold',body.style.colorScheme==='light'?'#fff':'#0b1420');
   body.style.setProperty('--desk-font',fonts[font]);body.style.setProperty('--desk-size',({Small:14,Normal:16,Large:18})[settings.size]||16);
   settings={skin,font,size:settings.size||'Normal'};
 }
 paint();
 const popup=document.createElement('dialog');popup.className='desk-popup';document.body.append(popup);
 function open(title,html){
   popup.innerHTML=`<div class="dialog-head"><h3>${title}</h3><button class="icon-btn" aria-label="Close">×</button></div><div class="dialog-body">${html}</div>`;
   popup.querySelector('button').onclick=()=>popup.close();popup.showModal();
 }
 $('#personal').onclick=()=>{
   open('Dashboard design',`<p class="note">Your preferences on this browser. Public site colours stay separate.</p><div class="skin-grid">${Object.entries(palettes).map(([k,v])=>`<button data-skin="${k}" style="background:${v[1]};color:${v[3]}"><i style="background:${v[5]}"></i>${k}</button>`).join('')}</div>
   <div class="form-grid">${[['font','Font',Object.keys(fonts)],['size','Text size',['Small','Normal','Large']]].map(([k,title,values])=>`<label class="field">${title}<select data-pref="${k}">${values.map(x=>`<option ${x===settings[k]?'selected':''}>${x}</option>`).join('')}</select></label>`).join('')}</div>
   <p class="sample-type">Haveli Mitters · Playing XI</p><button class="btn" id="design-done">Done</button>`);
   const sync=()=>{paint();popup.querySelectorAll('[data-skin]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.skin===settings.skin));try{localStorage.setItem(store,JSON.stringify(settings))}catch{}};
   popup.querySelectorAll('[data-skin]').forEach(b=>b.onclick=()=>{settings.skin=b.dataset.skin;sync()});
   popup.querySelectorAll('[data-pref]').forEach(b=>b.onchange=()=>{settings[b.dataset.pref]=b.value;sync()});
   $('#design-done').onclick=()=>popup.close();sync();
 };
 const drawer=on=>{host.classList.toggle('nav-open',on);$('#drawer').setAttribute('aria-expanded',String(on))};
 $('#drawer').onclick=()=>drawer(!host.classList.contains('nav-open'));
 $('#shade').onclick=()=>drawer(false);
 nav.addEventListener('click',ev=>{if(ev.target.closest('button,a'))drawer(false)});
 $('#dev-card').onclick=()=>{drawer(false);developer()};
 const jump=key=>tabs.find(b=>b.dataset.tab===key)?.click();
 content.addEventListener('click',ev=>{const jumpTo=ev.target.closest('[data-jump]');if(jumpTo)jump(jumpTo.dataset.jump)});
 const find=()=>{
   if(!host.isConnected||document.querySelector('dialog[open]'))return;
   open('Search dashboard','<input id="desk-query" type="search" placeholder="Pages, players, jersey, matches, media, settings…" aria-label="Search dashboard"><div id="desk-results"></div>');
   const input=$('#desk-query'),results=$('#desk-results');
   const rows=sections.map(([key,title])=>[t(title),'Page',()=>jump(key),title]);
   for(const [key,name] of [['club','Logo · banner · colour themes · announcement · toss · homepage builder · sponsors'],['controls','Site settings · privacy · language · login'],['desk','Recycle bin · activity · restore · availability'],['appearance','Public fonts · appearance'],['access','Invitations · team access'],['overview','Export backup']])rows.push([name,'Shortcut',()=>jump(key)]);
   for(const el of content.querySelectorAll('h2,h3,summary,label.field,label.toggle-row')){
     const label=(el.querySelector('span,strong')?.textContent||el.firstChild?.textContent||'').trim();
     if(!label||label.length>100)continue;
     rows.push([label,'On this page',()=>{
       if(!el.isConnected)return;
       const filter=$('#toggle-search');if(filter){filter.value='';filter.oninput?.({target:filter})}
       const d=el.closest('details');if(d)d.open=true;
       el.scrollIntoView({block:'center'});el.animate([{outline:'3px solid var(--gold)'},{outline:'3px solid transparent'}],1800)
     }]);
   }
   for(const [key,records] of [['players',S.players],['matches',S.matches],['media',S.media]])for(const r of records){
     const dest=r.kind==='moment'?'moments':key;
     const label=r.name||r.opponent||r.title||'';
     rows.push([label+(key==='players'?' #'+r.jersey:key==='matches'?' · '+String(r.starts_at).slice(0,10):''),dest,()=>{
       jump(dest);const filter=$('#admin-search');if(!filter||!tabs.some(b=>b.dataset.tab===dest&&b.classList.contains('active')))return;
       filter.value=label;filter.dispatchEvent(new Event('input'));
       [...content.querySelectorAll('[data-edit]')].find(b=>b.dataset.edit===r.id)?.click();
     },[r.name_ur,r.venue,r.opponent_ur,r.title_ur,r.category].join(' ')]);
   }
   input.oninput=()=>{
     const query=input.value.trim().toLowerCase();results.replaceChildren();
     for(const [label,group,run,extra] of rows.filter(([a,b,,c])=>(a+' '+b+' '+(c||'')).toLowerCase().includes(query)).slice(0,45)){
       const btn=document.createElement('button');btn.innerHTML=`<span>${e(label)}</span><small>${e(group)}</small>`;
       btn.onclick=()=>{popup.close();run()};results.append(btn);
     }
     if(!results.children.length)results.textContent='No matches';
   };
   input.onkeydown=event=>{if(event.key==='Enter'){event.preventDefault();results.querySelector('button')?.click()}};
   input.oninput();input.focus();
 };
 $('#finder').onclick=find;
 document.addEventListener('keydown',ev=>{
   if(!host.isConnected)return;
   if(ev.key==='Escape')drawer(false);
   if((ev.ctrlKey||ev.metaKey)&&ev.key.toLowerCase()==='k'){ev.preventDefault();find()}
 });
 const buttons='#backup,#add,#settings-form .savebar button,#appearance-form .savebar button,#design-form button[type=submit],#location-form button:not([type=button]),#entry button,#account-form button,#live-setup button.btn,#delivery-form .savebar button,#undo-delivery,#start-chase,#finalize-match,#retry-pending,#claim-scoring,#choose-bowler button[data-write],#choose-batters button[data-write]';
 let cached=[];
 function refresh(){
   const targets=[...content.querySelectorAll(buttons)].filter(b=>!b.closest('[hidden]'));
   if(targets.length!==cached.length||targets.some((b,i)=>b!==cached[i])){
     cached=targets;actions.replaceChildren();
     targets.forEach(b=>{
       const mirror=document.createElement('button');mirror.className='btn'+(b.classList.contains('secondary')?' secondary':'');
       mirror.onclick=()=>{
         if(!content.contains(b)||b.disabled)return;
         if(b.closest('#entry')&&!b.form.checkValidity()){b.form.scrollIntoView({block:'center'});b.form.reportValidity();return}
         b.click()
       };actions.append(mirror);
     });
   }
   targets.forEach((b,i)=>{
     const a=actions.children[i];a.disabled=b.disabled;
     const label=b.closest('#design-form')?'Publish design':b.closest('#entry')?'Record entry':b.textContent.trim();
     if(a.textContent!==label)a.textContent=label;
   });
   actions.hidden=!targets.length;
   header.classList.toggle('has-buttons',!!targets.length);
 }
 const observer=new MutationObserver(refresh);observer.observe(content,{subtree:true,childList:true,attributes:true,attributeFilter:['hidden','disabled'],characterData:true});
 new ResizeObserver(()=>document.documentElement.style.scrollPaddingTop=(header.offsetHeight+16)+'px').observe(header);
 refresh();
}
