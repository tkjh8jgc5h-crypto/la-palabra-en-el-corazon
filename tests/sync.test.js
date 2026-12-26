import test from 'node:test';import assert from 'node:assert/strict';import '../public/sync-core.js';
const {project,reduce}=globalThis.PalabraSyncCore;
const initial=()=>project({start:'2026-12-25',goal:15,progress:{},history:[],texts:{0:'privado'}});
const rating=(uid,at,id=0,rating=2)=>({type:'rating',at,event:{uid,id,rating,date:'2026-12-25',seconds:10}});
test('texts remain local',()=>assert.equal(initial().texts,undefined));
test('two devices preserve both ratings and deduplicate retries',()=>{let s=reduce(initial(),rating('a',100));s=reduce(s,rating('b',200));s=reduce(s,rating('a',100));assert.equal(s.progress[0].reviews,2);assert.equal(s.progress[0].level,2);assert.equal(s.history.length,2)});
test('late offline rating does not roll back schedule',()=>{let s=reduce(initial(),rating('a',500));const due=s.progress[0].due;s=reduce(s,rating('b',100));assert.equal(s.progress[0].reviews,2);assert.equal(s.progress[0].due,due)});
test('legacy backup merge is idempotent',()=>{const old={...initial(),history:[{id:0,rating:2,date:'2026-12-25',seconds:12}],progress:{0:{level:1,reviews:1,due:900,last:800}}};let s=reduce(initial(),{type:'snapshot',state:old});s=reduce(s,{type:'snapshot',state:old});assert.equal(s.history.length,1);assert.equal(s.progress[0].reviews,1)});
test('preferences and independent verses survive',()=>{let s=reduce(initial(),rating('a',100));s=reduce(s,{type:'prefs',goal:20});s=reduce(s,rating('b',200,2));assert.equal(s.goal,20);assert.equal(Object.keys(s.progress).length,2)});
