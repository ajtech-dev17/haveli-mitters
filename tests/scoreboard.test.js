import test from 'node:test';
import assert from 'node:assert/strict';
import {board,ballText,rate,skins} from '../assets/js/scoreboard.js';
const game={state:{phase:'live',innings:[{side:'away',balls:120,limit:120,runs:165,wickets:7},{side:'home',limit:120,target:166,balls:93,runs:128,wickets:3,free_hit:true,recent:[{wicket:true,runs:0,kind:'legal'}]}]},match_id:'x',opponent:'Away <script>',venue:'Box <script>',config:{overs:20}};
const club={name:'Club',logo:'https://example.org/a.png'};
test('Live layouts show both crests, correct chase and legal-ball rates',()=>{
 for(const boardStyle of ['duel','rows','compact'])for(const boardSkin of Object.keys(skins)){
  const s=board(game,club,{boardStyle,boardSkin,boardLogos:{x:'https://example.org/b.png'}});
  assert.equal(s.match(/<img /g).length,2);
  for(const value of ['15.3','38 from 27','8.26','8.44','FREE HIT','sc-'+boardStyle])assert.ok(s.includes(value));
  assert.ok(!s.includes('<script>'));
 }
});
test('No divide by zero, unsafe images or hidden panels',()=>{
 const s=board(game,club,{boardInfo:'off',boardBalls:'off',boardLogos:{x:'javascript:alert(1)'}});
 assert.doesNotMatch(s,/sc-recent|Box|javascript:/);
 assert.equal(rate(5,0),'—');
 assert.equal(ballText({kind:'wide',runs:1}),'1Wd');
 assert.equal(ballText({wicket:true,runs:0}),'W');
});
