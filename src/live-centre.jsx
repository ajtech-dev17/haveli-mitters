import React,{useState,useRef,useEffect} from 'react';
import {board,ballText,rate} from '../assets/js/scoreboard.js';
import {overs} from '../assets/js/stats.js';

export function LiveCentre({match,state,lang,onShare,settings,embedded=false}){
 const [tab,setTab]=useState('now'),[big,setBig]=useState(false);
 const ref=useRef(null),ur=lang==='ur',T=(en,u)=>ur?u:en;
 const v=match.broadcast,club={name:ur?state.clubSettings.clubNameUr:state.clubSettings.clubName,logo:state.clubSettings.logoUrl};
 const innings=v.state.innings,i=innings.at(-1),names=new Map(v.lineup.map(x=>[x.id,x.name]));
 useEffect(()=>{
   if(!big)return;
   const close=e=>{if(e.key==='Escape')setBig(false)};
   const old=document.body.style.overflow;document.body.style.overflow='hidden';
   window.addEventListener('keydown',close);
   return ()=>{window.removeEventListener('keydown',close);document.body.style.overflow=old};
 },[big]);
 const stream=/^https:\/\/(?:[a-z0-9-]+\.)*(?:youtube\.com|youtu\.be|facebook\.com|fb\.watch)\//i.test(settings.stream||'')?settings.stream:null;
 function table(title,rows,bowl=false){
   if(!rows.length)return null;
   return <div className="sc-table" dir="ltr"><table><thead><tr><th>{title}</th>{(bowl?['Ov','R','W','Econ']:['R','B','4s','6s','SR']).map(x=><th key={x}>{x}</th>)}</tr></thead>
   <tbody>{rows.map(([id,r])=><tr key={id}><td>{names.get(id)}{id===i.striker&&v.state.phase==='live'?' *':''}{r.out&&<small>{r.dismissal?.replaceAll('_',' ')||'out'}</small>}{r.retired&&!r.out&&<small>retired</small>}</td>
   {bowl?<><td>{overs(r.balls)}</td><td>{r.conceded}</td><td>{r.wickets}</td><td>{rate(r.conceded,r.balls)}</td></>:<><td>{r.runs}</td><td>{r.balls}</td><td>{r.fours||0}</td><td>{r.sixes||0}</td><td>{r.balls?(100*r.runs/r.balls).toFixed(1):'—'}</td></>}</tr>)}</tbody></table></div>
 }
 const now=[i.striker,i.non_striker].filter(id=>id&&names.has(id)).map(id=>[id,i.batters[id]||{runs:0,balls:0}]);
 const bowler=i.bowler&&names.has(i.bowler)?[[i.bowler,i.bowlers[i.bowler]||{balls:0,conceded:0,wickets:0}]]:[];
 const recent=[...(i.recent||[])].reverse();
 const lineup=(side,label)=><div><h3>{label}</h3><ol>{v.lineup.filter(x=>x.side===side).map(x=><li key={x.id}>{x.name}</li>)}</ol></div>;
 return <section ref={ref} className={'sc-centre'+(big?' sc-expanded':'')}>
  <div className="sc-actions"><span>{T('Updated','اپ ڈیٹ')} {new Date(v.updated_at).toLocaleTimeString(ur?'ur-PK':'en-PK',{hour:'2-digit',minute:'2-digit',timeZone:'Asia/Karachi'})} PKT</span>
   {stream&&<a href={stream} target="_blank" rel="noopener noreferrer">{T('Watch live','لائیو دیکھیں')}</a>}
   {!embedded&&!big&&<button onClick={()=>onShare(match)}>{T('Share','شیئر')}</button>}
   {!embedded&&<button onClick={()=>setBig(!big)}>{big?T('Exit','واپس'):T('Expand','بڑی سکرین')}</button>}</div>
  <div onErrorCapture={ev=>{const img=ev.target;if(img.tagName==='IMG'){img.style.display='none';img.parentElement.dataset.missing='true'}}} dangerouslySetInnerHTML={{__html:board(v,club,settings,ur)}}/>
  <div className="sc-tabs">{[['now',T('Live','لائیو')],['card',T('Scorecard','اسکور کارڈ')],['balls',T('Balls','گیندیں')],['xi',T('Teams','ٹیمیں')]].filter(([k])=>k!=='balls'||settings.boardBalls!=='off').map(([k,label])=><button key={k} aria-pressed={tab===k} onClick={()=>setTab(k)}>{label}</button>)}</div>
  {tab==='now'&&<>
    {settings.boardPlayers!=='off'&&v.state.phase==='live'&&<>{table(T('At the crease','بلے باز'),now)}{table(T('Bowler','بولر'),bowler,true)}</>}
    <div className="sc-extras">{T('Extras','اضافی رنز')} · Wd {i.extras.wide} · Nb {i.extras.noball} · B {i.extras.bye} · Lb {i.extras.legbye}</div>
  </>}
  {tab==='card'&&[...innings].reverse().map(x=><section className="sc-innings" key={x.side}>
    <h3>{x.side==='home'?club.name:v.opponent} · {x.runs}/{x.wickets} ({overs(x.balls)} ov)</h3>
    {table(T('Batting','بیٹنگ'),Object.entries(x.batters).filter(([id])=>names.has(id)))}
    {table(T('Bowling','بولنگ'),Object.entries(x.bowlers).filter(([id])=>names.has(id)),true)}
    <div className="sc-extras">Wd {x.extras.wide} · Nb {x.extras.noball} · B {x.extras.bye} · Lb {x.extras.legbye}</div>
  </section>)}
  {tab==='balls'&&<div className="sc-feed"><h3>{T('Recent deliveries · latest first','حالیہ گیندیں')}</h3>
    {!recent.length&&T('No public deliveries yet.','گیندوں کی تفصیل دستیاب نہیں۔')}
    {recent.map((b,n)=><div key={n}><b>{ballText(b)}</b> {b.wicket?T('Wicket · ','وکٹ · '):''}{({wide:'Wide',noball:'No ball',bye:'Bye',legbye:'Leg bye',legal:'Delivery'})[b.kind]} · {b.runs} {T(b.runs===1?'run':'runs','رنز')}</div>)}</div>}
  {tab==='xi'&&<div className="sc-xi">{lineup('home',club.name)}{lineup('away',v.opponent)}</div>}
 </section>
}
