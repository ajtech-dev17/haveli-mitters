import {S,e,upload} from './core.js';
import {board,skins} from './scoreboard.js';
import {logoEditor} from './logo.js';
export function boardSettings(selector){
 const fixtures=S.matches.filter(m=>m.status==='upcoming').sort((a,b)=>Date.parse(a.starts_at)-Date.parse(b.starts_at));
 const choices=fixtures.map(m=>'<option value="'+e(m.id)+'">'+e(m.opponent)+' · '+e(m.starts_at.slice(0,10))+'</option>').join('');
 const show={on:'Show',off:'Hide'};
 return `<section class="admin-card" id="board-editor"><h2>Live score design</h2>
 <p class="note">One design for all matches. Choose a fixture to change its opponent logo. Logo files are public.</p>
 <div class="form-grid">${selector('boardStyle','Scoreboard layout',{duel:'Head to head',rows:'Broadcast rows',compact:'Compact'},'duel')}
 ${selector('boardSkin','Scoreboard colours',Object.fromEntries(Object.entries(skins).map(([k,v])=>[k,v[0]])),'ocean')}
 ${selector('boardBalls','Recent balls',show,'on')}${selector('boardInfo','Venue and toss',show,'on')}
 ${selector('boardPlayers','At the crease',show,'on')}</div>
 <div ${choices?'':'hidden'}><label class="field">Opponent logo · match<select id="board-match">${choices}</select></label>
 <label class="field">Opponent logo URL<input type="url" placeholder="https://" id="away-url"></label>
 <input type="file" id="away-file" accept="image/png,image/jpeg,image/webp">
 <button type="button" id="away-clear" class="btn secondary">Remove opponent logo</button></div>
 ${choices?'':'<p class="note">Add an upcoming match to upload the opponent logo.</p>'}
 <h3>Sample preview</h3><div id="board-sample"></div></section>`;
}
export function bindBoard(form){
 const get=id=>form.querySelector('#'+id);
 const select=get('board-match'),input=get('away-url'),pick=get('away-file'),box=get('board-editor');
 let current=select.value,changed=false;
 const logos=()=>S.config.clubPages?.boardLogos||{};
 const file=logoEditor(input,pick);
 const preview=()=>{
   const p=Object.fromEntries([...box.querySelectorAll('[name]')].map(el=>[el.name,el.value]));
   const image=box.querySelector('img');
   p.boardLogos={[current]:image.style.display==='none'?'':image.src};
   const match=S.matches.find(x=>x.id===current);
   get('board-sample').innerHTML=board({match_id:current,opponent:match?.opponent||'Visitors XI',venue:match?.venue||'Home ground',config:{overs:20,toss_winner:'away',toss_decision:'bat'},state:{phase:'live',innings:[
    {side:'away',runs:165,wickets:7,balls:120,limit:120},
    {side:'home',runs:128,wickets:3,balls:93,limit:120,target:166,extras:{wide:4},recent:[1,0,4,0,2,6].map((runs,i)=>({runs,kind:'legal',wicket:i===3}))}
   ]}},{name:S.config.brand_name,logo:get('logo-view').getAttribute('src')||''},p);
 };
 const reset=()=>{input.value=logos()[current]||'';input.oninput();changed=false;preview()};
 select.onchange=()=>{
   if(changed&&!confirm('Discard unpublished opponent logo changes?')){select.value=current;return}
   current=select.value;reset();
 };
 box.addEventListener('input',ev=>{
   if(ev.target===input||ev.target===pick||ev.target.matches('select:not([name]):not(#board-match)'))changed=true;
   if(ev.target.name)preview();
 });
 get('away-clear').onclick=()=>{input.value='';input.oninput();changed=true;preview()};
 box.addEventListener('error',event=>{
   if(event.target.matches('.sc-mark img')){event.target.hidden=true;event.target.parentElement.dataset.missing='true'}
 },true);
 const watch=new MutationObserver(preview);
 for(const img of [box.querySelector('img'),get('logo-view')])watch.observe(img,{attributes:true,attributeFilter:['src','style','hidden']});
 reset();
 return {reset,async apply(pages){
   if(!current)return;
   const blob=await file(),src=blob?await upload(blob):input.value.trim();
   if(src&&!/^https:\/\//i.test(src))throw Error('Use an HTTPS opponent logo URL.');
   const saved={...logos()};
   if(src)saved[current]=src;else delete saved[current];
   pages.boardLogos=saved;
 }};
}
