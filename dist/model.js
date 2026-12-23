// Fixed business date keeps the interview scenario reproducible, even offline.
const kinds = ['Collections', 'SDK partners', 'ISP capacity', 'Sales data'];
const teams = ['Finance', 'Partnerships', 'Procurement', 'Sales Ops'];
const evidence = ['Partner paperwork', 'SDK test build', 'Opt-in copy and links', 'Opt-out test'];
const money = n => '$' + n.toLocaleString('en-US');
const dateAt = days => new Date(Date.UTC(2026, 8, 24 + days)).toLocaleDateString('en-US', {month:'short',day:'numeric', timeZone:'UTC'});
const offers = [
  ['Birch Transit',38,7], ['Northline IP',42,2], ['Opal Networks',45,1]
];
const eligible = (r,i) => offers[i][2] <= r.limit;
const cost = (r,i) => r.qty * offers[i][1] / 100;
function sample() {
  const invoice = (id,name,amount,age,priority,dispute=false) =>
    ({id:'INV-'+id,name,amount,age,priority,dispute,kind:0});
  const sdk = (id,name,checks,priority,monthly=false) =>
    ({id:'SDK-'+id,name,checks,priority,monthly,kind:1});
  const isp = (id,name,qty,limit,priority) =>
    ({id:'REQ-'+id,name,qty,limit,priority,kind:2});
  const deal = (id,name,field,old,value,reason,priority) =>
    ({id:'CRM-'+id,name,field,old,value,reason,priority,kind:3});
  const records = [
    invoice(1042,'Orbit Atlas',6480,18,0),
    sdk(218,'Pinewave Studio',[true,true,false,true],0),
    isp(307,'Germany',5000,3,0),
    invoice(1038,'Vale Metric',3900,25,0,true),
    deal(512,'Ember Grid','Monthly value','$24,000','$2,000','Signed quote Q-87 lists $24,000 per year over 12 months.',1),
    invoice(1051,'Bluepeak Labs',2780,9,1),
    sdk(223,'Cedar Pixel',[true,false,false,false],1),
    isp(311,'Netherlands',2000,8,1),
    invoice(1056,'Glint Logic',3150,6,1),
    sdk(209,'Echo Fern',[true,true,true,true],2,true),
    deal(519,'Slope Kite','Account owner','Unassigned','Sales Ops','Handoff note H-16 assigns this account to Sales Ops.',2),
    invoice(1061,'Kiteform',1930,2,2)
  ];
  records.forEach(r => { r.owner = r.kind === 0 ? 'Operations' : teams[r.kind]; });
  return {records,log:[],runs:0};
}
function summary(db) {
  const open=db.records.filter(r=>!r.done);
  const counts=kinds.map((_,k)=>open.filter(r=>r.kind===k).length);
  return {open, counts, urgent:open.filter(r=>!r.wait && !r.escalated && r.priority===0).length,
    total:open.reduce((n,r)=>n+(r.amount||0),0),qty:open.reduce((n,r)=>n+(r.qty||0),0)};
}
function nextStep(r) {
  if(r.done) return r.result;
  if(r.escalated) return 'Finance review due today';
  if(r.wait) return 'Check payment on Sep 26';
  switch(r.kind){
    case 0: return r.dispute?'Route disputed invoice':(r.draft!==undefined?'Review reminder':'Follow up on overdue invoice');
    case 1: return r.monthly?'Monthly partner check-in':r.checks.every(Boolean)?'Review launch approval':r.checks[2]?'Verify onboarding evidence':'Verify opt-in evidence';
    case 2: return 'Compare '+r.qty.toLocaleString('en-US')+' IPs';
    case 3: return 'Correct '+r.field.toLowerCase();
  }
}
function record(db,r,action) {
  db.log.unshift({ref:r.id,name:r.name,action,owner:r.owner,step:db.log.length+1});
}
function finish(db,r,result) {
  r.done=true; r.result=result; delete r.draft; delete r.wait; delete r.escalated;
  record(db,r,result);
}
function draftFor(r) {
  return `Hi ${r.name} team,

Could you confirm the payment date for ${r.id} (${money(r.amount)}), due ${dateAt(-r.age)}? If you have already paid, please share the payment reference so we can match it.

Thank you,
Operations`;
}
function runCheck(db) {
  let created=0,held=0,existing=0;
  for(const r of db.records){
    if(r.kind!==0||r.done) continue;
    if(r.dispute||r.wait||r.escalated){held++;continue}
    if(r.draft!==undefined){existing++;continue}
    r.draft=draftFor(r); created++;
    record(db,r,'Reminder drafted for review');
  }
  db.runs++;
  const message=`${created} new drafts · ${existing} already prepared · ${held} on hold`;
  record(db,{id:'RUN-'+db.runs,name:'Collections check',owner:'Operations'},message);
  return message;
}
function apply(db,r,action,value) {
  if(!r||r.done) return false;
  if(r.kind===0) {
    if(action==='paid') finish(db,r,'Payment confirmed');
    else if(action==='promise'&&r.id==='INV-1042'&&!r.wait&&!r.escalated){
      r.promise=true; r.wait=true; delete r.draft;
      record(db,r,'Payment promise logged · recheck Sep 26');
    } else if(action==='route'&&!r.escalated){
      r.owner='Finance'; r.escalated=true; delete r.draft; delete r.wait;
      record(db,r,'Routed to Finance · reminders paused');
    } else if(!r.dispute&&!r.wait&&!r.escalated&&action==='approve'&&value.trim()){
      r.wait=true; r.approved=value.trim(); delete r.draft;
      record(db,r,'Reminder approved locally · recheck Sep 26');
    } else return false;
  } else if(r.kind===1) {
    if(action==='check'&&!r.monthly&&Number.isInteger(value)&&value>=0&&value<evidence.length){
      r.checks[value]=!r.checks[value];
      record(db,r,evidence[value]+(r.checks[value]?' verified':' reopened'));
    } else if(action==='sign'&&r.checks.every(Boolean)) finish(db,r,r.monthly?'Check-in logged · next Oct 24':'Launch approved · review Oct 24');
    else return false;
  } else if(r.kind===2&&action==='select'&&offers[value]&&eligible(r,value)){
    r.choice=value; finish(db,r,offers[value][0]+' recommended · '+money(cost(r,value))+'/mo');
  } else if(r.kind===3&&action==='fix'){
    r.current=r.value; finish(db,r,r.field+' updated to '+r.value);
  } else return false;
  return true;
}
if(typeof module!=='undefined') module.exports={sample,summary,runCheck,apply,cost,eligible,nextStep};
