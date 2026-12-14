import React,{useState,useEffect} from 'react';
const lines=s=>(s||'').split('\n').map(x=>x.trim()).filter(Boolean);
export function Ticker({page,news,ur}){
 const [paused,pause]=useState(false);
 if(page.ticker==='off')return null;
 const text=lines(page.tickerText).join('    ◆    ')||news.slice(0,5).map(n=>n.title).join('    ◆    ');
 if(!text)return null;
 return <div className="hm-wire"><b>{ur?'تازہ خبریں':'BREAKING'}</b><div><span dir="auto" style={{animationDuration:Math.max(18,text.length/6)+'s',animationPlayState:paused?'paused':'running'}}>{text}</span></div><button onClick={()=>pause(!paused)} aria-label={paused?'Play':'Pause'}>{paused?'▶':'Ⅱ'}</button></div>
}
function Clock({match}){
 const date=Date.parse(match.startsAt);
 const [now,set]=useState(Date.now);
 useEffect(()=>{const t=setInterval(()=>set(Date.now()),1000);return()=>clearInterval(t)},[]);
 if(!Number.isFinite(date))return null;
 const s=Math.ceil((date-now)/1000);
 function reminder(){
   const fmt=t=>new Date(t).toISOString().replace(/[-:]/g,'').split('.')[0]+'Z';
   const summary=match.title.replace(/[\r\n]/g,' ').replace(/([,;\\])/g,'\\$1');
   const file=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//HM//Club//EN','BEGIN:VEVENT','UID:'+match.id+'@hm','DTSTAMP:'+fmt(Date.now()),'DTSTART:'+fmt(date),'SUMMARY:'+summary,'BEGIN:VALARM','TRIGGER:-PT30M','ACTION:DISPLAY','DESCRIPTION:Match starts in 30 minutes','END:VALARM','END:VEVENT','END:VCALENDAR',''].join('\r\n');
   const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([file],{type:'text/calendar'}));a.download='match.ics';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),3000)
 }
 return s<=0?<b>Scheduled start reached</b>:<><b style={{fontVariantNumeric:'tabular-nums'}}>{Math.floor(s/86400)}d {Math.floor(s/3600)%24}h {Math.floor(s/60)%60}m {s%60}s</b><button onClick={reminder}>＋ Calendar reminder</button></>
}
export function MatchDesk({page,match,allowLive,ur}){
 const href=allowLive&&/^https:\/\/(?:[a-z0-9-]+\.)*(?:youtube\.com|youtu\.be|facebook\.com|fb\.watch)\//i.test(page.stream||'')?page.stream:null;
 if(!href&&!match)return null;
 return <section className="hm-extra hm-desk"><div><small>{ur?'میچ سینٹر':'MATCH CENTRE'}</small><h2>{match?.title||'Club broadcast'}</h2></div>{match?.status==='Upcoming'&&<Clock match={match}/>}{href&&<a href={href} target="_blank" rel="noopener noreferrer">▶ {ur?'لائیو دیکھیں':'Watch stream'}</a>}</section>
}
export function Spotlight({page,players,ur}){
 const p=players.find(x=>x.id===page.star);
 if(!p)return null;
 return <section className="hm-extra"><a className="flex items-center gap-5" href={'#/player/'+p.id}>{p.photoUrl&&<img loading="lazy" className="rounded-full object-cover w-20 h-20" alt="" src={p.photoUrl}/>}<div><small>{ur?'ماہ کا بہترین کھلاڑی':'PLAYER OF THE MONTH'}</small><h2>{ur?p.fullNameUr:p.fullName}</h2><p>{page.starText}</p></div></a></section>
}
export function Awards({page,ur}){
 const cups=lines(page.cups);
 if(!cups.length)return null;
 return <section className="hm-extra"><h2>{ur?'اعزازات':'Trophy cabinet'}</h2><div className="hm-rows">{cups.map((line,i)=>{const [year,title,award]=line.split('|');return <div key={i}><small>🏆 {year}</small><b>{title}</b><span>{award}</span></div>})}</div></section>
}
export function FormBook({state,ur}){
 const [mode,setMode]=useState(0),[team,choose]=useState('');
 const f=state.websiteSettings.homeSections;
 const games=f.upcoming_recent?state.matches.filter(m=>m.completed):[];
 const teams=[...new Set(games.map(g=>g.opponentName))];
 const selected=teams.includes(team)?team:teams[0],gamesVs=games.filter(g=>g.opponentName===selected);
 const metric=p=>{const s=p.historicalBaseStats;return [s.runs,s.wickets,s.runs+20*s.wickets][mode]};
 const ranks=f.club_stats&&f.top_performers?state.players.filter(p=>metric(p)>0).sort((a,b)=>metric(b)-metric(a)).slice(0,5):[];
 const high=games.reduce((a,b)=>!a||a.clubInnings.runs<b.clubInnings.runs?b:a,null);
 if(!games.length&&!ranks.length&&mode===0)return null;
 return <section className="hm-analysis">{!!games.length&&<div className="hm-extra"><h2>{ur?'باہمی مقابلے':'Head-to-head'}</h2>
 <select aria-label="Opponent" value={selected} onChange={e=>choose(e.target.value)}>{teams.map(t=><option key={t}>{t}</option>)}</select>
 <div className="hm-rows">{[['Played',gamesVs.length],['Won',gamesVs.filter(g=>g.outcome==='won').length],['Lost',gamesVs.filter(g=>g.outcome==='lost').length],['Tie / NR',gamesVs.filter(g=>!['won','lost'].includes(g.outcome)).length]].map(([k,v])=><div key={k}><small>{k}</small><h2>{v}</h2></div>)}</div>
 <small>Highest team total · all opponents</small><p>{high.clubInnings.runs}/{high.clubInnings.wickets} vs {high.opponentName} · {high.date}</p></div>}
 {f.club_stats&&f.top_performers&&<div className="hm-extra"><h2>{ur?'کھلاڑیوں کی درجہ بندی':'Player rankings'}</h2>
 <div className="hm-tabs">{['Runs','Wickets','All-round'].map((k,i)=><button key={i} aria-pressed={mode===i} onClick={()=>setMode(i)}>{k}</button>)}</div>
 {mode===2&&<small>Club points = runs + 20 per wicket</small>}
 {!ranks.length&&<p>No scores yet.</p>}
 {ranks.map((p,i)=><a key={p.id} href={'#/player/'+p.id} className="hm-rank"><span>{i+1}. {ur?p.fullNameUr:p.fullName}</span><b>{metric(p)}</b></a>)}</div>}</section>
}
