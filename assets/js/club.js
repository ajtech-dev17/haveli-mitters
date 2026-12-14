import { S, e, lang, db, api, toast, local } from "./core.js";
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
export function editClub(node) {
  const pages=S.config.clubPages || {};
  node.innerHTML=`<form class="admin-card"><h2>Playing XI</h2>
    <p class="note">Select 11 active, published players under Players using In Squad. Edit leadership and display order on their profiles.</p>
    <div class="form-grid">${textField('toss','Toss announcement',S.config.lineup?.toss)}
    ${textField('tossUr','Toss announcement (Urdu)',S.config.lineup?.tossUr)}</div>
    <h2>Portal design</h2><div class="form-grid">
    ${textField("ground","Home ground",pages.ground)}
    ${textField("year","Founded",pages.year||"2016")}
    ${textField("banner","Homepage photo URL",pages.banner)}
    <label class="field">Default theme<select name="mode"><option>light</option><option ${pages.mode==="dark"?"selected":""}>dark</option></select></label>
    <label class="field">Main colour<input type="color" name="primary" value="${e(pages.primary||'#2c1208')}"></label>
    <label class="field">Button colour<input type="color" name="gold" value="${e(pages.gold||'#eab308')}"></label></div>
    <h2>Club page</h2><p>One entry per line. News uses Title | Story. Sponsors use Name | Tier. Tournaments use Title | Format | Venue | Status | Description | Team,Played,Won,Lost,NRR,Points. Add another team after each |.</p><p>Leave a section blank to hide it. For a poll, write the question on the first line and one choice per line below.</p>
    <div class="form-grid">${Object.entries(fields).map(([key,[label]])=>textField(key,label,pages[key],true)+textField(key+'_ur',label+' (Urdu)',pages[key+'_ur'],true)).join('')}</div>
    <button class="btn">Publish club page and toss</button></form>
    <section class="admin-card"><h2>Trials, messages & treasury</h2>
    <form id="entry"><select name="kind"><option>Income</option><option>Expense</option></select>
    <input name="amount" type="number" min="1" required placeholder="PKR"><input name="details" required placeholder="Description"><button class="btn">Record</button></form>
    <div id="inbox"></div></section>`;
  const form=node.querySelector("form");
  form.onsubmit=async event=>{
    event.preventDefault();
    const {toss,tossUr,...clubPages}=Object.fromEntries(new FormData(form));
    const config={...S.config,clubPages,lineup:{toss,tossUr}};
    form.querySelector("button").disabled=true;
    try {
      S.revision=await api(db().rpc("hm_publish_settings",{p_config:config,p_revision:S.revision}));
      S.config=config;
      toast("Published.");
    } catch(err){toast(err.message,true)}
    finally{form.querySelector("button").disabled=false}
  };
  const inbox=node.querySelector("#inbox");
  async function refresh(){
    try {
      const items=await api(db().from("hm_club_entries").select("*").order("created_at",{ascending:false}));
      const total=items.reduce((sum,x)=>sum+(x.kind==="Income"?1:-1)*Number(x.amount||0),0);
      inbox.innerHTML=`<h3>Balance · PKR ${total}</h3>`+items.map(x=>`<article class="panel feature"><strong>${e(x.kind)} · ${e(x.created_at.slice(0,10))} · ${e(x.amount || x.status)}</strong><p style="white-space:pre-line">${e(x.details)}</p>${x.portrait?.startsWith('data:image/webp;base64,')?'<img alt="Trial portrait" width="120" src="'+e(x.portrait)+'">':''}
      ${x.status==="Pending" && !x.amount?`<button class="btn" data-id="${e(x.id)}">Mark reviewed</button>`:""}</article>`).join("");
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
