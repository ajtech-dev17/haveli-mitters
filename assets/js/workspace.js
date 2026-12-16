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
export const toolsBar=()=>`<button id="drawer" aria-label="Menu" aria-expanded="false">☰</button><button id="desk-return">← <span>${lang()==='ur'?'واپس':'Back'}</span></button><button id="finder" aria-label="Search">${icon('M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0M15 15l6 6')}<span>Search</span><kbd>Ctrl K</kbd></button><button id="personal" aria-label="Themes & fonts">Aa<span> Design</span></button>${S.config.flags.language_switch!==false?'<button data-language>'+(lang()==='ur'?'EN':'اردو')+'</button>':''}<button data-signout id="exit">${icon('M10 4H4v16h6M9 12h12m-5-5 5 5-5 5')} ${lang()==='ur'?'لاگ آؤٹ':'Log out'}</button>`;
export function overviewHero(){
 const ready=S.players.filter(p=>p.published&&p.status==='active'&&p.inSquad).length;
 const next=S.matches.filter(m=>m.published&&m.status==='upcoming'&&Date.parse(m.starts_at)>Date.now()).sort((a,b)=>Date.parse(a.starts_at)-Date.parse(b.starts_at))[0];
 return `<div class="control-hero"><div><small>${lang()==='ur'?'کلب مینجمنٹ':'CLUB MANAGEMENT'}</small><h2>${e(S.config.brand_name)}</h2>
 <p>${next?'Next · '+e(next.opponent)+' · '+e(new Date(next.starts_at).toLocaleString('en-PK',{timeZone:S.config.timezone||'Asia/Karachi',dateStyle:'medium',timeStyle:'short'})):'No upcoming published match'}</p>
 <div class="fast-links"><button id="manual-stats">Manual stats +</button><button data-jump="matches">Matches →</button><button data-jump="club">Homepage →</button><button data-jump="live">Live scoring →</button></div></div>
 <button data-jump="players" class="lineup-ring" style="--progress:${Math.min(ready/11,1)*360}deg"><span><b>${ready}/11</b>Playing XI</span></button></div>`;
}
export function mountWorkspace(sections,catalog){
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
   popup.innerHTML=`<div class="dialog-head"><h3>${title}</h3><button class="btn secondary" aria-label="Back">← Back</button></div><div class="dialog-body">${html}</div>`;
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
 $('#dev-card').onclick=()=>{developer()};
 const jump=key=>tabs.find(b=>b.dataset.tab===key)?.click();
 content.addEventListener('click',ev=>{const jumpTo=ev.target.closest('[data-jump]');if(jumpTo)jump(jumpTo.dataset.jump)});
 const find=()=>{
   if(!host.isConnected||document.querySelector('dialog[open]'))return;
   open('Search dashboard','<input id="desk-query" type="search" placeholder="Pages, players, jersey, matches, media, settings…" aria-label="Search dashboard"><select id="query-group" aria-label="Filter results"><option value="">All results</option><option value="players">Players</option><option value="matches">Matches</option><option value="media">Media & gallery</option><option value="pages">Pages & controls</option></select><div id="query-info" aria-live="polite"></div><div id="desk-results" role="listbox"></div>');
   const input=$('#desk-query'),results=$('#desk-results');
   const rows=sections.map(([key,title])=>[t(title),'Page',()=>{if(current()!==key)jump(key);else window.scrollTo({top:0})},title]);
   rows.push(['AJTech.dev · Developer card','Shortcut',developer],['Dashboard themes & fonts','Shortcut',()=>$('#personal').click()]);
   const current=()=>tabs.find(b=>b.classList.contains('active'))?.dataset.tab;

   const {club,configGroups,features}=catalog();
   const reveal=el=>{
     const filter=$('#toggle-search');
     if(filter){filter.value='';filter.oninput?.({target:filter})}
     for(let d=el.closest('details');d;d=d.parentElement?.closest('details'))d.open=true;
     requestAnimationFrame(()=>{
       if(!el.isConnected)return;
       el.scrollIntoView({block:'center'});
       el.animate([{outline:'3px solid var(--gold)'},{outline:'3px solid transparent'}],2100);
     });
   };
   const go=(key,target,click=false)=>()=>{
     if(current()!==key)jump(key);
     if(current()!==key)return;
     const locate=()=>{
       if(current()!==key)return true;
       const el=typeof target==='function'?target():document.querySelector(target);
       if(!el)return false;
       if(click)el.click();else reveal(el.closest('label')||el);
       return true;
     };
     if(locate())return;
     const watcher=new MutationObserver(()=>{if(locate())watcher.disconnect()});
     watcher.observe(content,{childList:true,subtree:true});
     setTimeout(()=>watcher.disconnect(),10000);
   };
   const add=(key,label,target,extra='',click=false)=>rows.push([label,t(sections.find(([id])=>id===key)[1]),go(key,target,click),extra]);
   for(const [key,name] of [['players','player'],['matches','match'],['moments','moment'],['media','media']])
     add(key,'Add '+name,'#add','create new '+(key==='moments'?'gallery photo':''),true);
   const fields='h2,h3,summary,label.field,label.toggle-row';
   const titleOf=el=>(el.querySelector('span,strong')?.textContent||el.firstChild?.textContent||'').trim();
   let section='';
   for(const el of club.querySelectorAll(fields)){
     const label=titleOf(el);
     if(!label)continue;
     if(el.matches('h2'))section=label;
     const name=el.querySelector('[name]')?.name;
     if(!name&&!el.matches('h2,h3'))continue;
     const heading=section;
     const aliases={'Footer':'bottom links copyright فٹر','Playing XI':'playing 11 lineup squad captain mobile','Colour themes':'color theme skin','Homepage announcement':'news notice اعلان',Logo:'background clean upload لوگو','Trials, messages & treasury':'inbox income expense finance'}[label]||'';
     add('club',name?heading+' · '+label:label,()=>name?content.querySelector('[name="'+CSS.escape(name)+'"]'):[...content.querySelectorAll('h2,h3')].find(h=>titleOf(h)===label),aliases+' '+(name||''));
   }
   for(const [groupName,list] of configGroups)for(const [key,label] of list)
     add('controls',t(label),'#settings-form [name="'+key+'"]',groupName+' '+label+' '+key);
   for(const [key,label] of features)add('controls',t(label)+' · On / off','[name="flag_'+key+'"]','enable disable visibility '+label);
   for(const [key,label] of [['body','Body'],['heading','Heading'],['urdu','Urdu']])add('appearance',label+' font','[name="font_'+key+'"]','typography');
   for(const [label,extra] of [['Match availability','attendance'],['Recycle bin','restore trash deleted'],['Latest activity','history log']])
     add('desk',label,()=>[...content.querySelectorAll('h2')].find(h=>titleOf(h)===label),extra);
   for(const [key,label] of [['display_name','Display name'],['email','New email'],['password','Change password']])
     add('account',label,'#account-form [name="'+key+'"]','update profile');
   for(const [key,label] of [['label','Location label'],['latitude','Latitude'],['longitude','Longitude'],['minutes','Expiry in minutes']])
     add('location',label,'#location-form [name="'+key+'"]','map gps');
   add('location','Device GPS','#device','current location');
   add('live','Choose match for live scoring','#scoring-match','scoreboard');
   add('access','Invite player','#player-invite-form','invitation link');
   add('access','Player access','#access-search','login permissions');
   add('appearance','Appearance preview','#appearance-preview','theme contrast');
   add('club','Income & expense entry','#entry','treasury transaction');
   add('club','Search messages and trials','#inbox-search','inbox');
   add('players','Squad selection and captain','#admin-search','playing 11 vice captain leadership in squad');
   add('matches','Manual stats','#manual-stats','scorecard player performance add statistics batting bowling fielding',true);
   add('overview','Export backup','#backup','download data');
   add('club','Live score design & opponent logo','#board-editor','scoreboard match display theme layout');
   add('club','Clean logo background','#logo-pick','remove white transparent');
   for(const [key,name] of [['access','Invitations · team access'],['location','Map · GPS · location'],['live','Live scoring · overs · runs · wickets'],['appearance','Public appearance · dark and light mode']])rows.push([name,'Shortcut',()=>{if(current()!==key)jump(key)}]);
   for(const el of content.querySelectorAll(fields+',button:not([data-edit])')){
     const label=titleOf(el);
     if(!label||label.length>100||rows.some(r=>r[0]===label))continue;
     rows.push([label,'On this page',()=>reveal(el)]);
   }
   for(const [key,records] of [['players',S.players],['matches',S.matches],['media',S.media]])for(const r of records){
     const dest=r.kind==='moment'?'moments':key;
     const label=r.name||r.opponent||r.title||'';
     rows.push([label+(key==='players'?' #'+r.jersey:key==='matches'?' · '+String(r.starts_at).slice(0,10):''),dest,()=>{
       if(current()!==dest)jump(dest);const filter=$('#admin-search');if(!filter||!tabs.some(b=>b.dataset.tab===dest&&b.classList.contains('active')))return;
       $('#publication').value='';filter.value=label;filter.dispatchEvent(new Event('input'));
       [...content.querySelectorAll('[data-edit]')].find(b=>b.dataset.edit===String(r.id))?.click();
     },[r.name_ur,r.venue,r.opponent_ur,r.title_ur,r.category,r.role,r.season,r.published?"published":"draft"].join(' ')]);
   }
   const group=$('#query-group'),info=$('#query-info');
   const norm=v=>String(v||'').normalize('NFKC').toLowerCase().replace(/[۰-۹٠-٩]/g,c=>c.charCodeAt(0)%16).trim();
   let active=-1;
   input.setAttribute('role','combobox');input.setAttribute('aria-expanded','true');input.setAttribute('aria-controls','desk-results');
   function select(i,scroll=true){
     const items=results.children;
     if(!items.length)return;
     items[active]?.setAttribute('aria-selected','false');
     active=(i+items.length)%items.length;
     const item=items[active];item.setAttribute('aria-selected','true');
     input.setAttribute('aria-activedescendant',item.id);
     if(scroll)item.scrollIntoView({block:'nearest'});
   }
   group.onchange=input.oninput=()=>{
     const q=norm(input.value),words=q.split(/\s+/);
     results.replaceChildren();active=-1;input.removeAttribute('aria-activedescendant');
     const matches=[];
     for(const row of rows){
       const [label,type,,extra]=row;
       const category=type==='moments'?'media':['players','matches','media'].includes(type)?type:'pages';
       if(group.value&&category!==group.value)continue;
       const title=norm(label),hay=title+' '+norm(extra)+' '+norm(type);
       if(!words.every(w=>/^#\d+$/.test(w)?title.endsWith(' '+w):hay.includes(w)))continue;
       const rank=!q?0:title===q?5:title.endsWith(' #'+q)?4:title.startsWith(q)?3:title.includes(q)?2:1;
       matches.push({row,rank});
     }
     matches.sort((a,b)=>b.rank-a.rank);
     const cap=80;
     info.textContent=matches.length?(matches.length>cap?'First 80 of ':'')+matches.length+' results · ↑ ↓ Select · Enter Open':'No results. Try a setting, action or player name.';
     for(const {row:[label,type,run]} of matches.slice(0,cap)){
       const btn=document.createElement('button');btn.id='hit-'+results.children.length;btn.setAttribute('role','option');
       const index=norm(label).indexOf(q);
       const text=q&&index>=0?e(label.slice(0,index))+'<mark>'+e(label.slice(index,index+q.length))+'</mark>'+e(label.slice(index+q.length)):e(label);
       btn.innerHTML=`<span>${text}</span><small>${e(type)}</small>`;
       btn.onclick=()=>{popup.close();run()};results.append(btn);
     }
     results.scrollTop=0;select(0,false);
   };
   input.onkeydown=ev=>{
     if(ev.isComposing)return;
     if(ev.key==='ArrowDown'||ev.key==='ArrowUp'){ev.preventDefault();select(active+(ev.key==='ArrowDown'?1:-1))}
     if(ev.key==='Enter'){ev.preventDefault();results.children[active]?.click()}
     if(ev.key==='Escape'){ev.preventDefault();popup.close()}
   };
   input.oninput();input.focus();
 };
 $('#finder').onclick=find;
 document.addEventListener('keydown',ev=>{
   if(!host.isConnected)return;
   if(ev.key==='Escape')drawer(false);
   if((ev.ctrlKey||ev.metaKey)&&ev.key.toLowerCase()==='k'){ev.preventDefault();find()}
 });
 const buttons='#backup,#settings-form .savebar button,#appearance-form .savebar button,#design-form button[type=submit],#location-form button:not([type=button]),#entry button,#account-form button,#live-setup button.btn,#delivery-form .savebar button,#undo-delivery,#start-chase,#finalize-match,#retry-pending,#claim-scoring,#choose-bowler button[data-write],#choose-batters button[data-write]';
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
 new ResizeObserver(()=>{
   document.documentElement.style.scrollPaddingTop=(header.offsetHeight+16)+'px';
   host.style.setProperty('--bar-height',header.offsetHeight+'px');
 }).observe(header);
 refresh();
}
