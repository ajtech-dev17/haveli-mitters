export const blocks={club_stats:'Club statistics',matchdesk:'Match centre',upcoming_recent:'Fixtures & results',spotlight:'Player of the month',top_performers:'Leaders',formbook:'Head-to-head & rankings',latest_news:'News',awards:'Trophy cabinet',sponsors_strip:'Sponsors',join_cta:'Trials'};
export function ordered(value=''){
 return [...new Set([...String(value).split(','),...Object.keys(blocks)])].filter(k=>Object.hasOwn(blocks,k));
}
export function editor(form,value){
 const list=form.querySelector('#blocklist'), input=form.elements.namedItem('blockOrder');
 const order=ordered(value);
 let from;
 function move(i,j){
   if(j<0||j>=order.length||i===j||!Number.isInteger(i))return;
   order.splice(j,0,...order.splice(i,1));draw();
 }
 function draw(){
   input.value=order.join(',');
   list.innerHTML=order.map((k,i)=>`<div draggable="true" style="display:flex;align-items:center;gap:8px;padding:8px;border-bottom:1px solid #8885;cursor:grab"><strong style="flex:1">⠿ &nbsp; ${blocks[k]}</strong><button type="button" class="btn secondary" aria-label="Move up">↑</button><button type="button" class="btn secondary" aria-label="Move down">↓</button></div>`).join('');
   Array.from(list.children).forEach((row,i)=>{
     row.ondragstart=()=>from=i;row.ondragend=()=>from=undefined;row.ondragover=e=>e.preventDefault();
     row.ondrop=e=>{e.preventDefault();move(from,i);from=undefined};
     row.children[1].onclick=()=>move(i,i-1);row.children[2].onclick=()=>move(i,i+1);
   });
 }
 draw();
}
