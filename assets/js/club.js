import {boardSettings,bindBoard} from './board-editor.js';
import {logoEditor} from "./logo.js";
import {brand,applyPreferences} from "./core.js";
import {footerLink} from "./core.js";
import {editor} from "./home-order.js";
import { upload, S, e, lang, db, api, toast, local } from "./core.js";
const fields = {
  about: ["About the club","کلب کا تعارف"],
  news: ["Club news","کلب کی خبریں"],
  tournaments: ["Tournaments & standings","ٹورنامنٹس اور پوائنٹس"],
  sponsors: ["Sponsors","سپانسرز"],
  contact: ["Contact","رابطہ"],
  poll: ["Fan poll","رائے شماری"],
  privacy: ["Privacy policy","رازداری کی پالیسی"],
  terms: ["Terms","شرائط"]
};
const tr = (en, ur) => lang() === "ur" ? ur : en;
function textField(name, label, value="", multi=false) {
  const input = multi ? `<textarea name="${name}" rows="4">${e(value)}</textarea>`
    : `<input name="${name}" value="${e(value)}">`;
  return `<label class="field"><span>${e(label)}</span>${input}</label>`;
}
async function bannerFile(file){
  if(!globalThis.createImageBitmap || !['image/png','image/jpeg'].includes(file.type)||file.size<220000||file.size>5242880)return file;
  let bitmap;
  try{
    bitmap=await createImageBitmap(file);
    const scale=Math.min(1,1800/bitmap.width,1200/bitmap.height);
    const canvas=document.createElement('canvas');
    canvas.width=Math.max(1,Math.round(bitmap.width*scale));
    canvas.height=Math.max(1,Math.round(bitmap.height*scale));
    canvas.getContext('2d').drawImage(bitmap,0,0,canvas.width,canvas.height);
    const blob=await new Promise(done=>canvas.toBlob(done,'image/webp',0.84));
    if(blob?.type==='image/webp'&&blob.size<file.size)return new File([blob],'banner.webp',{type:blob.type});
  }catch{}finally{bitmap?.close()}
  return file;
}
export function editClub(node,indexOnly=false,onDirty=()=>{}) {
  const pages=S.config.clubPages || {};
  const themes=[
    ["Heritage","#401909","#ffcb45"],["Pakistan Green","#064736","#a6f592"],
    ["Royal Blue","#123781","#76dfff"],["Crimson","#730e26","#ffd294"],
    ["Midnight","#182237","#e2ecff"],["Violet","#462078","#edbaff"],
    ["Ocean","#09475b","#66f5df"],["Graphite","#27272a","#ff995e"]
  ];
  const switches={ticker:"News ticker",matchdesk:"Match centre",formbook:"Head-to-head & rankings",spotlight:"Player of the month",awards:"Trophy cabinet",hero:"Main banner",motion:"Logo animation",spot:"Match spotlight",club_stats:"Squad statistics",upcoming_recent:"Fixtures & results",top_performers:"Top players",latest_news:"News",sponsors_strip:"Sponsors",join_cta:"Join the club"};
  const imageControl=(key,label,value)=>`<section class="admin-card"><h3>${label}</h3>
    <img id="${key}-view" style="max-width:100%;height:104px;object-fit:contain" alt="" ${value&&/^https?:/.test(value)?'src="'+e(value)+'"':'hidden'}>
    ${textField(key,label+' URL',value)}
    <input type="file" id="${key}-pick" accept="image/png,image/jpeg,image/webp">
    <button type="button" class="btn secondary" id="${key}-clear">Remove ${label}</button></section>`;
  const layoutChoices={left:'Captain left · 5 + 5',right:'Captain right · 5 + 5',top:'Captain above · 5 + 5',cards:'Captain above · 2 columns'};
  const selector=(key,label,choices,base)=>`<label class="field">${label}<select name="${key}">${Object.entries(choices).map(([k,value])=>`<option value="${k}" ${(pages[key]||base)===k?'selected':''}>${value}</option>`).join('')}</select></label>`;
  node.innerHTML=`<form id="design-form" class="admin-card"><h2>Playing XI</h2>
    <div class="form-grid">
    ${selector('xiDesktop','Desktop layout',layoutChoices,'left')}
    ${selector('xiMobile','Phone & tablet layout',{same:'Same as desktop',...layoutChoices},'same')}
    </div><p class="note">Below 1024 px the phone setting applies. Same as desktop follows future desktop changes.</p>
    <p class="note">Select 11 active, published players under Players using In Squad. Edit leadership and display order on their profiles.</p>
    <div class="form-grid">${textField('toss','Toss announcement',S.config.lineup?.toss)}
    ${textField('tossUr','Toss announcement (Urdu)',S.config.lineup?.tossUr)}</div>
    ${boardSettings(selector)}
    <h2>Homepage announcement</h2>
    <p class="note">One pinned message above the banner. Leave both messages blank to remove. Optional dates use Pakistan time (UTC+5). Schedule display only. Saved messages are public data.</p>
    <div class="form-grid">
    ${textField("notice","Announcement",pages.notice,true)}
    ${textField("noticeUr","اعلان",pages.noticeUr,true)}
    <label class="field">Label<select name="noticeKind">${["News","Trials","Match day","Urgent"].map(k=>`<option ${pages.noticeKind===k?'selected':''}>${k}</option>`).join('')}</select></label>
    ${["Start","End"].map(k=>`<label class="field">${k} (PKT)<input type="datetime-local" name="notice${k}" value="${e(pages['notice'+k]||'')}"></label>`).join('')}
    </div>
    <h2>Footer</h2>
    <p class="note">Leave a field blank to remove it. Urdu falls back to English. Use {year} for the current year. The developer card is separate.</p>
    <div class="form-grid">
    ${[['footShow','Club footer','on','off'],['footLogo','Logo','on','off'],['footAlign','Layout','split','center']].map(([key,name,a,b])=>`<label class="field">${name}<select name="${key}"><option>${a}</option><option ${pages[key]===b?'selected':''}>${b}</option></select></label>`).join('')}
    ${textField('footImage','Footer logo URL (blank uses club logo)',pages.footImage)}
    ${textField('footTitle','Club title',pages.footTitle??S.config.brand_name)}
    ${textField('footTitleUr','Title in Urdu',pages.footTitleUr??S.config.brand_name_ur)}
    ${textField('footText','Address, contact & description',pages.footText??pages.ground??S.config.office_address,true)}
    ${textField('footTextUr','Details in Urdu',pages.footTextUr,true)}
    ${textField('footCopy','Copyright',pages.footCopy??('© {year} '+S.config.brand_name))}
    ${textField('footCopyUr','Copyright in Urdu',pages.footCopyUr)}
    ${textField('footLinks','Links · one Label | URL per line',pages.footLinks??'About | #/about\nPrivacy | #/privacy\nTerms | #/terms\nSocial | social.html\nLocation | location.html',true)}
    ${textField('footLinksUr','Links in Urdu',pages.footLinksUr,true)}
    <label class="field">Background<input name="footBg" type="color" value="${e(pages.footBg||pages.primary||'#102434')}"></label>
    <label class="field">Text colour<input name="footFg" type="color" value="${e(pages.footFg||'#ffffff')}"></label></div>
    <p class="note">Links can use https://, tel:, mailto: or internal pages such as #/team and #/matches. Reorder lines to change the link order.</p>
    <h2>Public menu</h2>
    <p class="note">Home stays first. Choose four shortcuts for desktop and the top of the phone menu. Remaining pages appear under More. Site controls still apply.</p>
    <div class="form-grid">${['team','matches','live_score','statistics'].map((defaultKey,i)=>`<label class="field">Shortcut ${i+1}<select name="nav${i}">${Object.entries({team:'Playing XI',matches:'Matches',live_score:'Live score',statistics:'Statistics',records:'Records',tournaments:'Tournaments',news:'News',gallery:'Gallery',polls:'Polls',sponsors:'Sponsors',join:'Join',contact:'Contact',about:'About'}).map(([key,title])=>`<option value="${key}" ${(pages['nav'+i]||defaultKey)===key?'selected':''}>${title}</option>`).join('')}</select></label>`).join('')}</div>
    <h2>Homepage logo size</h2>
    <div class="form-grid">
    ${selector('heroDesktop','Desktop logo',{small:'Compact · 205 px',normal:'Recommended · 250 px',large:'Large · 290 px'},'normal')}
    ${selector('heroPhone','Phone & tablet logo',{small:'Compact · 26%',normal:'Recommended · 35%',large:'Large · 43%'},'normal')}
    </div>
    <h2>Portal design</h2><div class="form-grid">
    ${textField("ground","Home ground",pages.ground)}
    ${textField("year","Founded",pages.year||"2016")}
    ${imageControl('logo','Logo',S.config.logo_url)}${imageControl('banner','Banner',pages.banner)}
    ${textField('headlineHome','Homepage title (optional)',pages.headlineHome)}
    ${textField('headlineUr','Homepage title in Urdu',pages.headlineUr)}
    ${textField('intro','Homepage introduction',pages.intro,true)}
    ${textField('introUr','Introduction in Urdu',pages.introUr,true)}
    </div><h3>Colour themes</h3><div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(135px,1fr));gap:10px;margin:16px 0">
    ${themes.map(([name,bg,fg],i)=>`<button type="button" data-preset="${i}" style="border:2px solid transparent;border-radius:12px;background:${bg};color:${fg};padding:18px;font-weight:bold">● ${name}</button>`).join('')}</div>
    <div id="sample" style="padding:24px;border-radius:12px;font-size:22px;font-weight:bold">${e(S.config.brand_name)}</div><div class="form-grid">
    <label class="field">Default theme<select name="mode"><option>light</option><option ${pages.mode==="dark"?"selected":""}>dark</option></select></label>
    <label class="field">Main colour<input type="color" name="primary" value="${e(pages.primary||'#2c1208')}"></label>
    <label class="field">Button colour<input type="color" name="gold" value="${e(pages.gold||'#eab308')}"></label></div>
    <h2>Homepage builder</h2><p>Drag sections or use the arrows. The announcement and main banner stay at the top.</p>
    <input type="hidden" name="blockOrder"><div id="blocklist"></div>
    <div class="form-grid">
    ${textField('stream','YouTube or Facebook live URL',pages.stream)}
    ${textField('tickerText','Breaking news · one headline per line',pages.tickerText,true)}
    <label class="field">Player of the month<select name="star"><option value="">Hidden</option>${S.players.filter(p=>p.published&&p.status!=='removed').map(p=>`<option value="${e(p.id)}" ${pages.star===p.id?'selected':''}>${e(p.name)}</option>`).join('')}</select></label>
    ${textField('starText','Award month and performance',pages.starText)}
    ${textField('cups','Trophy cabinet · one per line, Year | Tournament | Award',pages.cups,true)}
    </div><h3>Homepage sections</h3><div class="form-grid">${Object.entries(switches).map(([key,label])=>`<label class="field">${label}<select name="${key}"><option value="on">On</option><option value="off" ${pages[key]==='off'?'selected':''}>Off</option></select></label>`).join('')}</div>
    <h2>Club page</h2><p>One entry per line. News uses Title | Story. Sponsors use Name | Tier. Tournaments use Title | Format | Venue | Status | Description | Team,Played,Won,Lost,NRR,Points. Add another team after each |.</p><p>Leave a section blank to hide it. For a poll, write the question on the first line and one choice per line below.</p>
    <div class="form-grid">${Object.entries(fields).map(([key,[label]])=>textField(key,label,pages[key],true)+textField(key+'_ur',label+' (Urdu)',pages[key+'_ur'],true)).join('')}</div>
    <button type="submit" class="btn">Publish design, club page and toss</button></form>
    <section class="admin-card"><h2>Trials, messages & treasury</h2>
    <form id="entry"><select name="kind"><option>Income</option><option>Expense</option></select>
    <input name="amount" type="number" min="1" required placeholder="PKR"><input name="details" required placeholder="Description"><button class="btn">Record</button></form>
    <input type="search" id="inbox-search" placeholder="Search messages, trials and transactions" aria-label="Search inbox"><div id="inbox"></div></section>`;
  if(indexOnly)return;
  const form=node.querySelector("form");
  form.addEventListener("input",()=>onDirty(true));
  form.addEventListener("click",ev=>{if(ev.target.closest('button[type="button"]'))onDirty(true)});
  editor(form,pages.blockOrder);
  const control=k=>form.elements.namedItem(k);
  const sample=()=>{const bg=control('primary').value,fg=control('gold').value;
    Object.assign(form.querySelector('#sample').style,{background:bg,color:fg});
    form.querySelectorAll('[data-preset]').forEach(b=>{const [,a,c]=themes[b.dataset.preset];b.style.borderColor=a===bg&&c===fg?fg:'transparent';});
  };
  for(const b of form.querySelectorAll('[data-preset]')) b.onclick=()=>{
    const [,a,c]=themes[b.dataset.preset];control('primary').value=a;control('gold').value=c;sample();
  };
  control('primary').oninput=control('gold').oninput=sample;sample();
  for(const key of ['logo','banner']){
    const pick=form.querySelector('#'+key+'-pick'),view=form.querySelector('#'+key+'-view'),input=control(key);
    const show=v=>{if(view.src.startsWith('blob:'))URL.revokeObjectURL(view.src);view.hidden=!v;if(v)view.src=v;else view.removeAttribute('src')};
    pick.onchange=()=>show(pick.files.length?URL.createObjectURL(pick.files[0]):input.value);
    input.oninput=()=>{pick.value='';show(/^https?:/.test(input.value)?input.value:'')};
    form.querySelector('#'+key+'-clear').onclick=()=>{input.value='';input.oninput()};
  }
  const display=bindBoard(form);
  const logoFile=logoEditor(control('logo'),form.querySelector('#logo-pick'),form.querySelector('#logo-view'));
  form.onsubmit=async event=>{
    event.preventDefault();
    const {logo,toss,tossUr,...clubPages}=Object.fromEntries(new FormData(form));
    for(const key of ['footLinks','footLinksUr']){
      for(const row of clubPages[key].split('\n').filter(x=>x.trim())){
        const [name,href,...extra]=row.split('|');
        if(!name.trim()||!footerLink(href)||extra.length){control(key).focus();return toast('Footer link must use Label | URL. Check '+row,true)}
      }
    }
    if(clubPages.footImage&&!/^https:\/\//i.test(clubPages.footImage)){control('footImage').focus();return toast('Enter an HTTPS footer logo URL.',true)}
    if(new Set([0,1,2,3].map(i=>clubPages['nav'+i])).size!==4){control('nav0').focus();return toast('Choose four different menu shortcuts.',true)}
    if(clubPages.stream&&!/^https:\/\/(?:[a-z0-9-]+\.)*(?:youtube\.com|youtu\.be|facebook\.com|fb\.watch)\//i.test(clubPages.stream))return toast('Use an HTTPS YouTube or Facebook video link.',true);
    if(clubPages.noticeStart&&clubPages.noticeEnd&&clubPages.noticeEnd<=clubPages.noticeStart)return toast("End must be after start.",true);
    const config={...S.config,logo_url:logo.trim(),clubPages:{...pages,...clubPages},lineup:{...S.config.lineup,toss,tossUr}};
    form.querySelector("[type=submit]").disabled=true;
    try {
      for(const key of ['logo','banner']){
        const file=key==='logo'?await logoFile():form.querySelector('#banner-pick').files[0];
        const v=file?await upload(key==="banner"?await bannerFile(file):file):control(key).value.trim();
        if(v&&!/^https:\/\//i.test(v))throw Error("Use an HTTPS image URL.");
        if(key==='logo')config.logo_url=v;else config.clubPages.banner=v;
      }
      await display.apply(config.clubPages);
      S.revision=await api(db().rpc("hm_publish_settings",{p_config:config,p_revision:S.revision}));
      S.config=config;display.reset();onDirty(false);applyPreferences();const mark=document.querySelector(".admin-sidebar .brand");if(mark)mark.outerHTML=brand();
      control('logo').value=config.logo_url;control('logo').oninput();control('banner').value=config.clubPages.banner;
      for(const key of ['logo','banner'])form.querySelector('#'+key+'-pick').value='';
      toast("Published.");
    } catch(err){toast(err.message,true)}
    finally{form.querySelector("[type=submit]").disabled=false}
  };
  const inbox=node.querySelector("#inbox");
  const searchInbox=node.querySelector("#inbox-search");
  searchInbox.oninput=()=>{for(const row of inbox.querySelectorAll("article"))row.hidden=!row.textContent.toLowerCase().includes(searchInbox.value.trim().toLowerCase())};
  async function refresh(){
    try {
      const items=await api(db().from("hm_club_entries").select("*").order("created_at",{ascending:false}));
      const total=items.reduce((sum,x)=>sum+(x.kind==="Income"?1:-1)*Number(x.amount||0),0);
      inbox.innerHTML=`<h3>Balance · PKR ${total}</h3>`+items.map(x=>`<article class="panel feature"><strong>${e(x.kind)} · ${e(x.created_at.slice(0,10))} · ${e(x.amount || x.status)}</strong><p style="white-space:pre-line">${e(x.details)}</p>${x.portrait?.startsWith('data:image/webp;base64,')?'<img alt="Trial portrait" width="120" src="'+e(x.portrait)+'">':''}
      ${x.status==="Pending" && !x.amount?`<button class="btn" data-id="${e(x.id)}">Mark reviewed</button>`:""}</article>`).join("");
      searchInbox.oninput();
      inbox.querySelectorAll("button").forEach(b=>b.onclick=async()=>{
        try{await api(db().from("hm_club_entries").update({status:"Reviewed"}).eq("id",b.dataset.id));await refresh()}
        catch(err){toast(err.message,true)}
      });
    }catch{inbox.textContent="Inbox unavailable. Check the connection and sql/club.sql installation."}
  }
  bindSubmission(node.querySelector("#entry"),refresh);
  refresh();
}
function bindSubmission(form, after){
  form.onsubmit=async event=>{
    event.preventDefault();
    const data=Object.fromEntries(new FormData(form));
    const {kind,amount,...answers}=data;
    const details=Object.entries(answers).map(([key,v])=>key+' · '+v.trim()).join('\n');
    const button=form.querySelector("button");
    button.disabled=true;
    try{
      await api(db().from("hm_club_entries").insert({kind,details,amount:amount?Number(amount):null}));
      form.reset();
      toast(tr("Saved","محفوظ ہوگیا"));
      if(after) await after();
    }catch{toast(tr("Could not save. Please retry.","محفوظ نہیں ہوا، دوبارہ کوشش کریں۔"),true)}
    finally{button.disabled=false}
  };
}
export function showClub(main){
  const pages=S.config.clubPages||{};
  const content=Object.entries(fields).map(([key,labels])=>{
    const value=local(pages,key);
    if(!value || key==="poll")return "";
    return `<section class="panel feature"><h2>${tr(...labels)}</h2><p style="white-space:pre-wrap;overflow-wrap:anywhere">${e(value)}</p></section>`;
  }).join("");
  const [question,...options]=(local(pages,"poll")||"").split('\n').filter(x=>x.trim());
  main.innerHTML=`<div class="wrap page-head"><h1>${e(local(S.config,"brand_name"))}</h1>
  <div class="grid cols2">${content}
  <form class="panel feature"><h2>${tr("Join or contact us","شمولیت یا رابطہ")}</h2>
  <select name="kind"><option value="Trial">${tr("Player trial","کھلاڑی کا ٹرائل")}</option><option value="Contact">${tr("Contact","رابطہ")}</option></select>
  <label class="field">${tr("Name","نام")}<input name="name" maxlength="100" required></label>
  <label class="field">${tr("Phone or email","فون یا ای میل")}<input name="contact" maxlength="150" required></label>
  <label class="field">${tr("Message or cricket experience, age, role and jersey preference","پیغام یا تجربہ، عمر، کردار اور جرسی نمبر")}<textarea name="message" maxlength="1500" required></textarea></label>
  <button class="btn">${tr("Submit","جمع کریں")}</button></form>
  ${options.length>1?`<form class="panel feature"><h2>${e(question)}</h2><input type="hidden" name="kind" value="Vote"><input type="hidden" name="question" value="${e(question)}"><select name="choice">${options.map(x=>'<option>'+e(x)+'</option>').join('')}</select><button class="btn">${tr("Vote","ووٹ دیں")}</button></form>`:""}
  </div></div>`;
  main.querySelectorAll("form").forEach(form=>bindSubmission(form));
}
