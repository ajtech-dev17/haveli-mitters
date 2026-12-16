import {toBalls} from './stats.js';

export function presets(input,cap){
 const box=document.createElement('fieldset');
 box.className='hm-presets';
 box.innerHTML='<legend>Match format</legend>'+[[20,'T20 · 20'],[50,'ODI · 50'],[6,'Mini · 6'],[8,'Mini · 8'],[10,'Mini · 10'],[0,'Custom']].map(([n,title])=>'<button type="button" data-overs="'+n+'">'+title+'</button>').join('');
 input.closest('.field').before(box);
 input.min=1;input.max=100;
 function sync(reset){
   const n=Number(input.value);
   const known=[20,50,6,8,10].includes(n);
   for(const b of box.querySelectorAll('button'))b.setAttribute('aria-pressed',String(n>0&&+b.dataset.overs===(known?n:0)));
   if(cap){cap.min=1;cap.max=n||100;if(reset&&n)cap.value=Math.ceil(n/5)}
 }
 input.addEventListener('input',()=>sync(true));
 box.onclick=ev=>{
   const b=ev.target.closest('button');
   if(!b)return;
   if(+b.dataset.overs===0){input.focus();input.select();return}
   input.value=b.dataset.overs;input.dispatchEvent(new Event('input',{bubbles:true}));
 };
 sync(false);
}
export function manualCards(table){
 const labels=[...table.querySelectorAll('th')].map(h=>h.textContent);
 table.querySelector('table').classList.add('manual-grid');
 const meter=document.createElement('output');meter.className='hm-totals';
 table.before(meter);
 const rows=[...table.querySelectorAll('[data-score-row]')];
 for(const row of rows){
   [...row.cells].slice(1).forEach((td,i)=>{
     const input=td.querySelector('input'),label=document.createElement('label');
     label.append(labels[i+1],input);td.append(label);
     if(input.type!=='checkbox')input.inputMode=input.type==='number'?'numeric':'decimal';
   });
   const detail=document.createElement('small');row.cells[0].append(detail);
   row.oninput=ev=>{
     const k=ev.target.dataset.key;
     if(k!=='played'){
       row.querySelector('[data-key=played]').checked=true;
       if(['runs','balls','fours','sixes','not_out'].includes(k))row.querySelector('[data-key=batted]').checked=true;
     }
     update();
   };
 }
 function update(){
   let count=0,runs=0,wickets=0;
   for(const row of rows){
     const inputs=row.querySelectorAll('input'),selected=inputs[0].checked;
     row.classList.toggle('selected',selected);
     if(!selected)continue;
     const v=k=>Number(row.querySelector('[data-key='+k+']').value);
     count++;runs+=v('runs');wickets+=v('wickets');
     let balls;
     try{balls=toBalls(row.querySelector('[data-key=bowling_overs]').value||'0')}catch{}
     row.querySelector('small').textContent='SR '+(v('balls')?(100*v('runs')/v('balls')).toFixed(1):'—')+' · Econ '+(balls?(6*v('conceded')/balls).toFixed(2):'—');
   }
   meter.textContent=count+' played · '+runs+' batting runs · '+wickets+' wickets';
 }
 update();
}
export function deliveryPad(form){
 const el=form.elements;
 const pad=document.createElement('div');pad.className='hm-pad';
 pad.innerHTML=[['wide','Wide'],['noball','No ball'],['bye','Bye'],['legbye','Leg bye'],['out','Wicket'],['legal','Reset']].map(([k,label])=>'<button type="button" data-kind="'+k+'" data-write>'+label+'</button>').join('')+'<output aria-live="polite"></output>';
 form.querySelector('.quick-runs').after(pad);
 function show(){
   const k=el.kind.value,n=+el.runs.value,extra=['wide','noball'].includes(k)?1:0;
   pad.querySelector('output').textContent=el.kind.selectedOptions[0].textContent+' · +'+(n+extra)+' runs'+(el.wicket.value==='none'?'':' · '+el.wicket.selectedOptions[0].textContent);
   for(const b of pad.querySelectorAll('button'))b.setAttribute('aria-pressed',String(b.dataset.kind==='out'?el.wicket.value!=='none':b.dataset.kind!=='legal'&&k===b.dataset.kind));
   for(const b of form.querySelectorAll('[data-quick]'))b.setAttribute('aria-pressed',String(n===+b.dataset.quick&&k==='legal'&&el.wicket.value==='none'));
 }
 pad.onclick=e=>{
   const b=e.target.closest('button');if(!b)return;
   if(b.dataset.kind==='out'){el.wicket.focus();el.wicket.scrollIntoView({block:'center'});return}
   el.kind.value=b.dataset.kind;el.runs.value=['bye','legbye'].includes(el.kind.value)?1:0;
   el.wicket.value='none';el.boundary.value='0';el.nb_kind.value='bat';el.crossed.checked=false;
   show();
 };
 form.addEventListener('input',show);
 form.addEventListener('click',ev=>{if(ev.target.closest('[data-quick]')){el.crossed.checked=false;el.nb_kind.value='bat';show()}});
 show();
}
