import test from 'node:test';
import assert from 'node:assert/strict';
import {controllerView} from '../src/adapter.js';
import {renderView} from '../src/view.js';
const clock={remaining:()=>1000};
function snapshot(phase='WRITING'){return {protocol_version:'0.2',type:'room_snapshot',room_id:'ABCDEF',public:{phase,round:phase==='WRITING'?1:4,players:[{player_id:'p',name:'Player',character_id:'01-orange'}],capabilities:{dunce_answers:true}},private:{role:'player',player_id:'p',assignments:[{assignment_id:'a',prompt:{prompt_id:'q',text:'Prompt'},committed:false,dunce_choices:[{option_id:'q-d1',text:'Safe <answer>'},{option_id:'q-d2',text:'Other answer'}]}]}};}
const local={active:0,drafts:{},pending:{},dunceOpened:null};
for(const phase of ['WRITING','ROYALE_WRITING'])test(phase+' exposes private choices, warning, and accepted receipt',()=>{
 const s=snapshot(phase),v=controllerView(s,clock,true);
 assert.equal(v.assignments[0].dunceChoices.length,2);
 assert.match(renderView(v,local),/Dunce button/);
 assert.doesNotMatch(renderView(v,local),/data-dunce-choice/);
 const open=renderView(v,{...local,dunceOpened:'a'});assert.match(open,/half your points/);assert.match(open,/Safe &lt;answer&gt;/);assert.match(open,/data-dunce-choice="q-d1"/);
 s.private.assignments[0].committed=true;s.private.assignments[0].text='Safe <answer>';s.private.assignments[0].dunce=true;
 const receipt=renderView(controllerView(s,clock,true),local);assert.match(receipt,/Dunce answer: half points/);assert.doesNotMatch(receipt,/data-action="dunce"/);
});
test('old rooms or absent choices hide helper and never invent choices',()=>{
 const s=snapshot();delete s.public.capabilities;
 assert.doesNotMatch(renderView(controllerView(s,clock,true),local),/data-action="dunce"/);
 s.public.capabilities={dunce_answers:true};s.private.assignments[0].dunce_choices=[];
 assert.doesNotMatch(renderView(controllerView(s,clock,true),local),/data-action="dunce"/);
});
test('pending and expired state disables choices',()=>{
 for(const [connected,pending] of [[false,{}],[true,{'answer:a':true}]]){const html=renderView(controllerView(snapshot(),clock,connected),{...local,pending,dunceOpened:'a'});assert.match(html,/data-action="dunce"[^>]*disabled/);assert.match(html,/data-dunce-choice="q-d1"[^>]*disabled/);}
});
