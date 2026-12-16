const e = (s) =>
  String(s ?? "").replace(
    /[&<>"']/g,
    (c) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[
        c
      ],
  );

import {overs} from './stats.js';
export const skins={ocean:['Midnight blue','#09234c','#75e5ff'],pitch:['Emerald','#06362d','#bcff7a'],royal:['Royal purple','#2d1853','#edb6ff'],gold:['Black & gold','#221b15','#ffd26e'],red:['Crimson','#461325','#ffa9a0'],slate:['Graphite','#182638','#c9daf8']};
export function ballText(b){
 const tag=({wide:'Wd',noball:'Nb',bye:'B',legbye:'Lb'})[b.kind]||'';
 return (b.wicket?'W':'')+(b.wicket&&!b.runs&&!tag?'':String(Number(b.runs)||0)+tag);
}
export function rate(r,b){return b>0?(6*r/b).toFixed(2):'—'}
export function board(v,club,p={},ur=false){
 const T=(en,u)=>ur?u:en;
 const inn=v.state.innings,i=inn.at(-1),phase=v.state.phase,limit=Number(i.limit),target=Number(i.target)||0;
 const left=Math.max(0,limit-i.balls),need=Math.max(0,target-i.runs);
 const isLive=phase==='live',format=Number(v.config?.overs)||limit/6;
 const style=['rows','duel','compact'].includes(p.boardStyle)?p.boardStyle:'duel';
 const [,bg,accent]=Object.hasOwn(skins,p.boardSkin)?skins[p.boardSkin]:skins.ocean;
 const phaseLabel=({break:T('Innings break','وقفہ'),review:T('Awaiting approval','نتیجے کا انتظار'),completed:T('Final','مکمل'),abandoned:T('Abandoned','منسوخ')})[phase]||T('LIVE','لائیو');
 const team=(side,name,logo)=>{
  const line=inn.find(x=>x.side===side),bat=i.side===side&&isLive;
  const letters=String(name||'Team').trim().split(/\s+/).slice(0,2).map(x=>x[0]||"").join('').toUpperCase();
  const src=/^(https?:|blob:|data:image\/(png|jpeg|webp);base64,)/i.test(logo||'')?logo:'';
  return `<div class="sc-team ${bat?'at-bat':''}"><div class="sc-mark" data-initials="${e(letters)}">${src?'<img alt="" src="'+e(src)+'" referrerpolicy="no-referrer">':'<b>'+e(letters)+'</b>'}</div>
   <div class="sc-name">${e(name)}<small>${bat?T('Batting','بیٹنگ'):!line?T('Yet to bat','بیٹنگ باقی'):T('Innings','اننگز')}</small></div>
   <div class="sc-score" dir="ltr">${line?Number(line.runs)+'/'+Number(line.wickets):'—'}<small>${line?overs(line.balls)+' / '+(line.limit/6)+' ov':'&nbsp;'}</small></div></div>`;
 };
 const status=phase==='break'?T('First innings complete','پہلی اننگز مکمل'):phase==='review'?T('Innings complete · result pending','اننگز مکمل'):target?T('Need '+need+' from '+left+' balls',left+' گیندوں پر '+need+' رنز درکار'):T(left+' balls remaining',left+' گیندیں باقی');
 const metric=(label,val)=>'<div><small>'+label+'</small><b dir="ltr">'+val+'</b></div>';
 const recent=(i.recent||[]).slice(-12);
 const toss=v.config?.toss_winner,decision=v.config?.toss_decision;
 const name=toss==='home'?club.name:v.opponent;
 return `<div class="sc-board sc-${style}" style="--sc-bg:${bg};--sc-pop:${accent}" dir="${ur?'rtl':'ltr'}">
  <div class="sc-top"><strong>${phaseLabel}</strong><span>${format===20?'T20':format===50?'ODI':format<20?'MINI':'CUSTOM'} · ${format} OV</span><span>${T('Innings','اننگز')} ${inn.length}</span></div>
  <div class="sc-teams">${team('home',club.name,club.logo)}<em>VS</em>${team('away',v.opponent,p.boardLogos?.[v.match_id])}</div>
  <div class="sc-chase" aria-live="polite">${isLive&&i.free_hit?'<b>FREE HIT</b> · ':''}${status}</div>
  <div class="sc-track"><i style="width:${Math.min(100,100*i.balls/limit)}%"></i></div>
  <div class="sc-metrics">${metric(T('Run rate','رن ریٹ'),rate(i.runs,i.balls))}${target?metric(T('Target','ہدف'),target)+metric(T('Required RR','درکار ریٹ'),need?rate(need,left):'0.00'):metric(T('At current rate','متوقع اسکور'),i.balls&&isLive?Math.round(i.runs*limit/i.balls):'—')}${metric(T('Extras','اضافی'),Object.values(i.extras||{}).reduce((n,x)=>n+Number(x),0))}</div>
  ${recent.length&&p.boardBalls!=='off'?'<div class="sc-recent"><small>'+T('Recent balls','حالیہ گیندیں')+'</small><div dir="ltr">'+recent.map(b=>'<span class="'+(b.wicket?'sc-out':b.kind==='legal'&&[4,6].includes(b.runs)?'sc-big':'')+'">'+ballText(b)+'</span>').join('')+'</div></div>':''}
  ${p.boardInfo!=='off'?'<div class="sc-info">'+[v.venue,toss&&decision?(ur?name+' نے ٹاس جیت کر '+(decision==='bat'?'بیٹنگ':'بولنگ')+' کا انتخاب کیا':name+' won the toss and chose to '+decision):''].filter(Boolean).map(e).join(' · ')+'</div>':''}
 </div>`;
}
