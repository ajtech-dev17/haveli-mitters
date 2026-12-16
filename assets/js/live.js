import {viewer} from './viewer.js';
import {db} from './core.js';
const id=new URLSearchParams(location.search).get('match');
const main=document.querySelector('#main');
let stop=viewer(main,id);
const restart=()=>{stop();stop=viewer(main,id)};
db()?.auth.onAuthStateChange((event)=>{
 if(event==='SIGNED_OUT'||event==='SIGNED_IN')setTimeout(restart,0);
});
window.addEventListener('pagehide',()=>stop());
window.addEventListener('pageshow',ev=>{if(ev.persisted)restart()});
