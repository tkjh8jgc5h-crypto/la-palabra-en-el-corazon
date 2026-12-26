(function(root){
'use strict';
const copy=x=>JSON.parse(JSON.stringify(x));
const day=86400000,intervals=[1,3,7,14,30,60,90];
const validId=x=>Number.isInteger(x)&&x>=0&&x<198;
function project(s){
 const progress={};for(const [k,p] of Object.entries(s.progress||{})){if(validId(+k)&&Number.isInteger(p.level)&&p.level>=0&&p.level<=7&&Number.isSafeInteger(p.reviews)&&p.reviews>=0&&Number.isSafeInteger(p.due)&&p.due>=0){progress[k]={level:p.level,reviews:p.reviews,due:p.due,last:Number.isSafeInteger(p.last)&&p.last>=0?p.last:Math.max(0,p.due-day)};}}
 const seen=new Set(),counts={},history=[];
 for(const e of s.history||[]){if(!validId(e.id)||![0,1,2].includes(e.rating)||!/^\d{4}-\d{2}-\d{2}$/.test(e.date)||!Number.isFinite(e.seconds))continue;const sec=Math.max(0,Math.min(1800,Math.round(e.seconds))),k=[e.id,e.rating,e.date,sec].join('_'),i=(counts[k]||0)+1;counts[k]=i;const uid=typeof e.uid==='string'&&/^[A-Za-z0-9_-]{1,100}$/.test(e.uid)?e.uid:'legacy_'+k+'_'+i;if(seen.has(uid))continue;seen.add(uid);history.push({id:e.id,rating:e.rating,date:e.date,seconds:sec,uid});}
 return {start:s.start,goal:s.goal,progress,history};
}
function reduce(s,op){
 s=copy(s);if(op.type==='prefs'){if(op.start)s.start=op.start;if(op.goal)s.goal=op.goal;}
 if(op.type==='snapshot'){
  const other=project(op.state);if(op.prefs){s.start=other.start;s.goal=other.goal;}
  const ids=new Set(s.history.map(e=>e.uid));for(const e of other.history)if(!ids.has(e.uid)){ids.add(e.uid);s.history.push(e);}
  for(const [id,p] of Object.entries(other.progress)){const old=s.progress[id];if(!old)s.progress[id]=p;else s.progress[id]={...(p.last>old.last?p:old),reviews:Math.max(p.reviews,old.reviews)};}
 }
 if(op.type==='rating'){
  const e=op.event;if(s.history.some(x=>x.uid===e.uid))return s;
  const prev=s.progress[e.id]||{level:0,reviews:0,last:0};const level=e.rating===2?Math.min(7,prev.level+1):e.rating===1?Math.max(1,prev.level):0;
  const days=e.rating===2?intervals[Math.max(0,level-1)]:1;
  s.progress[e.id]=op.at>=prev.last?{level,reviews:prev.reviews+1,due:op.at+days*day,last:op.at}:{...prev,reviews:prev.reviews+1};
  s.history.push(e);
 }
 return s;
}
root.PalabraSyncCore={project,reduce,copy};
})(globalThis);
