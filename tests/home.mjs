import {buildSync} from 'esbuild';
import fs from 'node:fs';
import {createRequire} from 'node:module';
import assert from 'node:assert/strict';
const src=fs.readFileSync('src/portal.jsx','utf8').split('    function PlayingXIView')[0].replace(/^import .*from '.*(?:core|data).js';/gm,'');
const test=`
import {renderToStaticMarkup} from 'react-dom/server';
const S={config:{flags:{},clubPages:{blockOrder:'awards,club_stats',cups:'2026|Test Cup|Winner',star:'x',notice:'Test notice',stream:'https://youtu.be/test'}}};
const state={matches:[{id:'m',title:'Fixture',completed:true,status:'Completed',opponentName:'Away',date:'2026-01-01',opp:0,opponentInnings:{runs:111,wickets:3},clubInnings:{runs:123,wickets:2}}],news:[],players:[{id:'x',fullName:'Captain',historicalBaseStats:{runs:13,wickets:2}}],clubSettings:{clubName:'Club'},websiteSettings:{homeSections:{hero:true,club_stats:true,upcoming_recent:true,top_performers:true},pageToggles:{}}};
export default renderToStaticMarkup(<HomeView state={state} lang="en"/>);`;
const bundle=buildSync({stdin:{contents:src+test,loader:'jsx',resolveDir:process.cwd()+'/src'},write:false,bundle:true,platform:'node',packages:'external'}).outputFiles[0].text;
const m={exports:{}};
new Function('require','module','exports',bundle)(createRequire(import.meta.url),m,m.exports);
const html=m.exports.default;
for(const text of ['Test notice','Test Cup','Head-to-head','Watch stream','Player rankings','PLAYER OF THE MONTH','hm-numbers'])assert(html.includes(text),text);
assert(html.indexOf('Test Cup')<html.indexOf('hm-numbers'));
console.log('Homepage render and order passed');
