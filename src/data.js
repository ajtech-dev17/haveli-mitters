import {S,getPref,db,api,settings,all,flag,lang,url,hydratePortraits,clearPortraits} from '../assets/js/core.js';
import {aggregate,overs} from '../assets/js/stats.js';

const roles={batter:'Batsman',bowler:'Bowler',all_rounder:'All-Rounder',wicket_keeper:'Wicketkeeper'};
const liveRequest=()=>flag('live')?api(db().rpc('hm_live_view',{p_match:null})):null;
const stamp=()=>api(db().rpc('hm_policy_stamp'));
let version, fixtures, roster;

const formatOf=n=>!n?'Unknown':n===20?'T20':n===50?'ODI':n<20?'Mini':'Custom';
function player(p,rows){
  const stats=aggregate(rows);
  return {
    performances:rows,id:p.id, fullName:p.name, fullNameUr:p.name_ur||p.name, role:roles[p.role],
    jerseyNumber:p.jersey, photoUrl:url(p.photo_url), battingStyle:p.batting_style||'—',
    bowlingStyle:p.bowling_style||'—', isCaptain:p.leadership==='captain',
    isViceCaptain:p.leadership==='vice_captain',isPlayingXI:p.inSquad && p.status==='active',
    city:p.city||'', bio:p.bio||'',joinedYear:p.joined_year||'—',availability:p.status,
    historicalBaseStats:{...stats,notOuts:stats.innings-stats.outs,ballsFaced:stats.balls,
      highestScore:stats.highest+(stats.highest_not_out?'*':''),oversBowled:overs(stats.bowling_balls),
      runsConceded:stats.conceded,bestWickets:stats.best?.wickets||0,bestRuns:stats.best?.conceded||0,
      runOuts:stats.run_outs,thirties:rows.filter(r=>r.runs>=30&&r.runs<50).length,
      fourWickets:rows.filter(r=>r.wickets===4).length,fiveWickets:stats.five,
      maidens:rows.reduce((n,r)=>n+(r.maidens||0),0),potm:rows.filter(r=>r.potm).length}
  };
}
function fixture(m,rows){
  const innings=prefix=>({runs:m[prefix+'_runs']??0,wickets:m[prefix+'_wickets']??0,
    legalBalls:m[prefix+'_balls']??0,batting:[],bowling:[],extras:{}});
  const clubInnings=innings('team'),opponentInnings=innings('opponent');
  clubInnings.batting=rows.filter(r=>r.batted).map(r=>({...r,playerId:r.player_id,out:!r.not_out}));
  opponentInnings.bowling=rows.filter(r=>r.bowling_balls||r.wickets).map(r=>({...r,playerId:r.player_id,
    legalBalls:r.bowling_balls,overs:overs(r.bowling_balls),runs:r.conceded}));
  const date=new Date(m.starts_at);
  const zone={timeZone:S.config.timezone||'Asia/Karachi'};
  return {id:m.id,startsAt:m.starts_at,outcome:m.result,completed:m.status==='completed',title:S.config.brand_name+' vs '+m.opponent,opponentName:m.opponent,
    opponentShort:m.opponent.slice(0,4),venue:m.venue,date:date.toLocaleDateString('en-CA',zone),
    time:date.toLocaleTimeString('en-PK',{...zone,hour:'2-digit',minute:'2-digit'}),
    format:formatOf(m.overs_limit),maxOvers:m.overs_limit||20,clubInnings,opponentInnings,
    status:m.status==='upcoming'?'Upcoming':'Completed',resultSummary:m.summary||m.result||m.status,
    liveState:{recentBalls:[]},commentary:[],currentInnings:1,battingTeam:'club',tossSummary:''};
}
function withScore(base,v){
  const matches=fixtures.slice();
  const current=v?.state?.innings?.at(-1);
  const fresh=Date.now()-Date.parse(v?.updated_at)<24*60*60*1000;
  const live=current && fresh && !['completed','abandoned'].includes(v.state.phase);
  if(live){
    const names=new Map(v.lineup.map(x=>[x.id,x.name]));
    const match=fixture({...v,id:v.match_id,status:'upcoming'},[]);
    const innings=v.state.innings;
    for(const i of innings){
      const target=i.side==='home'?'clubInnings':'opponentInnings';
      match[target]={runs:i.runs,wickets:i.wickets,legalBalls:i.balls,extras:i.extras,
        batting:Object.entries(i.batters||{}).map(([id,b])=>({...b,playerId:names.get(id)||'—'})),
        bowling:Object.entries(i.bowlers||{}).map(([id,b])=>({...b,name:names.get(id)||'—',overs:overs(b.balls),legalBalls:b.balls,runs:b.conceded??b.runs}))};
    }
    Object.assign(match,{broadcast:v,status:'Live',format:formatOf(Math.ceil(current.limit/6)),maxOvers:Math.ceil(current.limit/6),currentInnings:innings.length,
      battingTeam:current.side==='home'?'club':'opponent',revisedTarget:current.target,tossSummary:base.toss,
      liveState:{recentBalls:(current.recent||[]).map(b=>b.wicket?'W':String(b.runs??0)+(b.kind==='wide'?'wd':b.kind==='noball'?'nb':'')),freeHit:current.free_hit},
      resultSummary:current.target?'Target '+current.target+' · '+Math.max(0,current.target-current.runs)+' required from '+Math.max(0,current.limit-current.balls)+' balls':v.state.phase});
    match.commentary=(current.recent||[]).slice().reverse().map(b=>b.wicket?'Wicket':String(b.runs)+' runs · '+b.kind);
    if(v.config?.toss_winner && v.config?.toss_decision){
      const winner=v.config.toss_winner==='home'?S.config.brand_name:v.opponent;
      match.tossSummary=winner+' won the toss and chose to '+v.config.toss_decision;
    }
    const index=matches.findIndex(m=>m.id===match.id);
    if(index>=0) matches.splice(index,1);
    matches.unshift(match);
  }
  return {...base,matches,websiteSettings:{...base.websiteSettings,liveBannerEnabled:!!live,
    liveBannerText:live?'LIVE · '+matches[0].title+' · '+current.runs+'/'+current.wickets:''}};
}
export async function loadPortal(){
  const [,revision]=await Promise.all([settings(),stamp()]);
  if(!db()||S.loadError)throw Error('Connection unavailable');
  const c=S.config,pages=c.clubPages||{},f=c.flags;
  const [people,games,stats,media,score]=await Promise.all([
    all('players',true),all('matches',true),all('stats'),flag('moments')?all('media',true):[],
    liveRequest()]);
  version=revision;
  roster=people.sort((a,b)=>a.display_order-b.display_order||a.jersey-b.jersey);
  const allowed=new Set(people.map(p=>p.id));
  const played=new Set(games.filter(g=>g.status==='completed').map(g=>g.id));
  const matchIndex=new Map(games.map(g=>[g.id,g]));
  const byPlayer=new Map(), byMatch=new Map();
  for(const row of stats){
    if(!allowed.has(row.player_id)||!played.has(row.match_id))continue;
    const game=matchIndex.get(row.match_id);
    Object.assign(row,{season:game.season,format:formatOf(game.overs_limit),vs:game.opponent,when:Date.parse(game.starts_at)});
    for(const [map,key] of [[byPlayer,row.player_id],[byMatch,row.match_id]]){
      if(!map.has(key))map.set(key,[]);
      map.get(key).push(row);
    }
  }
  for(const rows of byPlayer.values())rows.sort((a,b)=>b.when-a.when);
  fixtures=games.filter(g=>g.status!=='upcoming'||Date.parse(g.starts_at)>=Date.now()).sort((a,b)=>a.status===b.status&&a.status==="upcoming"?Date.parse(a.starts_at)-Date.parse(b.starts_at):a.status==="upcoming"?-1:b.status==="upcoming"?1:Date.parse(b.starts_at)-Date.parse(a.starts_at)).map(m=>fixture(m,byMatch.get(m.id)||[]));
  const lines=k=>(pages[k]||'').split('\n').map(x=>x.trim()).filter(Boolean);
  const [question,...choices]=lines('poll');
  let counts={};
  if(choices.length>1){
    const result=await db().rpc('hm_portal_poll_totals');
    if(!result.error)counts=result.data||{};
  }
  const news=lines('news').map((item,i)=>{
    const [title,...rest]=item.split('|');
    const content=rest.join('|')||title;
    return {title,content,id:String(i),slug:encodeURIComponent(title),excerpt:content.slice(0,160),status:'published',author:c.brand_name};
  });
  const sponsors=lines('sponsors').map((item,id)=>{const [name,tier]=item.split('|');return {id,name,tier,logoText:name}});
  const tournaments=lines('tournaments').map((item,id)=>{
    const [title,format,venue,status,description,...table]=item.split('|');
    return {id,title,format,venue,status,description,slug:encodeURIComponent(title),standings:table.map(row=>{
      const [team,played,won,lost,nrr,points]=row.split(',');return {team,played,won,lost,nrr,points};
    })};
  });
  const gallery=media.filter(x=>x.kind==='moment').map(x=>({...x,imageUrl:url(x.url),date:x.created_at?.slice(0,10)}));
  const polls=choices.length>1?[{id:'poll',question,status:'active',options:choices.map((text,id)=>({id:String(id),text,votes:Number(counts[text])||0}))}]:[];
  const base={broadcastSettings:pages,summarize:rows=>player({},rows).historicalBaseStats,language:lang(),players:roster.map(p=>player(p,byPlayer.get(p.id)||[])),
    winRate:played.size?Math.round(100*games.filter(g=>played.has(g.id)&&g.result==='won').length/played.size)+'%':'—',
    news,sponsors,tournaments,gallery,polls,toss:c.lineup?.toss||'',
    clubSettings:{clubName:c.brand_name,clubNameUr:c.brand_name_ur,shortName:c.brand_name,logoUrl:url(c.logo_url),
      tagline:c.headline,taglineUr:c.headline_ur,description:pages.about||c.subtitle,descriptionUr:pages.about_ur||c.subtitle_ur,
      city:c.office_address,homeGround:pages.ground||c.office_address,foundedYear:pages.year||'2016'},
    websiteSettings:{themeMode:(f.theme_switch!==false && getPref('theme'))||pages.mode||c.default_theme||'light',
      primaryColor:pages.primary||'#2C1208',secondaryColor:pages.gold||'#EAB308',accentColor:'#9A3412',
      menuLayout:'horizontal',heroPosterUrl:url(pages.banner),bilingualEnabled:f.language_switch!==false,
      maintenanceMode:f.maintenance,pageToggles:{...f,roster:f.squad,live_score:f.live,statistics:f.stats,gallery:f.moments},
      homeSections:{hero:true,club_stats:f.stats,upcoming_recent:f.matches,top_performers:f.leaders,
        latest_news:news.length>0,sponsors_strip:sponsors.length>0,join_cta:f.club}}};
  for(const k in base.websiteSettings.homeSections)if(pages[k]==='off')base.websiteSettings.homeSections[k]=false;
  return withScore(base,score);
}
export function watchPortal(setState){
  let active=true,busy=false;
  let hydrated=false;
  function photos(){
    if(hydrated||!active)return;
    hydrated=true;
    hydratePortraits(roster,p=>{
    if(active)setState(s=>({...s,players:s.players.map(x=>x.id===p.id?{...x,photoUrl:p._photo}:x)}));
  });
  }
  const delay=setTimeout(photos,location.hash.includes('team')?0:550);
  window.addEventListener('hashchange',photos);
  async function refresh(){
    if(document.hidden||busy)return;
    busy=true;
    try{
      const [next,live]=await Promise.all([stamp(),liveRequest()]);
      if(!active)return;
      if(next!==version){document.body.hidden=true;location.reload();return}
      setState(s=>{
        const prev=s.matches.find(m=>m.broadcast)?.broadcast;
        if(!prev&&!live)return s;
        if(prev&&live&&prev.match_id===live.match_id&&prev.updated_at===live.updated_at&&Date.now()-Date.parse(live.updated_at)<86400000&&JSON.stringify(prev)===JSON.stringify(live))return s;
        return withScore(s,live);
      });
    }catch{if(active)setState(s=>withScore(s,null))}
    finally{busy=false}
  }
  const timer=setInterval(refresh,5000);
  document.addEventListener('visibilitychange',refresh);
  return ()=>{active=false;clearTimeout(delay);window.removeEventListener("hashchange",photos);clearInterval(timer);clearPortraits();document.removeEventListener('visibilitychange',refresh)};
}
export async function submitEntry(kind,data){
  const {photoUrl,...fields}=data;
  const details=Object.entries(fields).map(([k,v])=>k+' · '+v).join('\n');
  await api(db().from('hm_club_entries').insert({kind,details,amount:null,...(photoUrl?{portrait:photoUrl}:{})}));
}
