'use strict';

// Scenario inputs, not production metrics. All prices are integer USD or cents.
const contract = {
  customer:'Atlas Finch', ref:'AF-204', service:'October 2026',
  pool:50000, committed:42000, newIPs:15000, deliveryDays:12, ipCents:180,
  baseGB:10000, rollGB:2000, includedUSD:30000, extraUSD:3,
  usage:[2450,3120,2780,3150], residentialFloor:360000, otherDevices:242000,
};
const offers = [
  {name:'Birch Transit', cents:35, yieldPct:80, days:7, max:22000, short:400},
  {name:'Northline IP', cents:41, yieldPct:96, days:10, max:20000, short:200},
  {name:'Opal Networks', cents:39, yieldPct:98, days:18, max:25000, short:100},
];
// The first receipt deliberately has the right customer and amount but the wrong invoice.
const receipts=[
  ['TX-917','Atlas Finch','INV-201',57000],
  ['TX-918','Atlas Finch','INV-204',57000],
  ['TX-919','North Elm','INV-209',61500],
];
function matchesReceipt(tx){
  return receipts.some(([id,name,ref,amount])=>id===tx&&name===contract.customer&&
    ref==='INV-204'&&amount===invoice().corrected);
}
const builds=[
  {id:'4.1',active:500000,rate:40},
  {id:'4.2',active:510000,rate:12},
  {id:'4.2.1',active:510000,rate:34}
];
const checks=['The screen explains IP and idle bandwidth use.',
              'Users can decline before sharing starts.',
              'Settings allow withdrawal after acceptance.'];
const pipeline=[{name:'Tern Metric',days:30,ips:4000,p:75},
                {name:'Nacre Labs',days:60,ips:8000,p:50},
                {name:'Oak Signal',days:90,ips:10000,p:30}];
const sum=a=>a.reduce((x,y)=>x+y,0);
const participants=b=>b.active*b.rate/100;
const n=x=>x.toLocaleString('en-US');
const usd=x=>'$'+n(x);
function initial(){
  return {reserve:5000,quote:1,order:0,sdk:0,verified:[false,false,false],
          bill:0,history:[]};
}
function demand(s){
  return contract.committed+contract.newIPs+s.reserve;
}
function quote(s,index=s.quote){
  const o=offers[index];
  const need=demand(s)-contract.pool;
  // Round up to full lots, including the cost of unusable units.
  const quantity=Math.ceil(need/o.yieldPct)*100;
  const expected=quantity*o.yieldPct/100;
  const monthly=quantity*o.cents/100;
  const late=o.days>contract.deliveryDays;
  return {...o,quantity,expected,monthly,need,late,
    unit:monthly/expected,eligible:!late&&quantity<=o.max,
    first:expected-o.short};
}
function best(s){
  return offers.map((_,i)=>i).filter(i=>quote(s,i).eligible)
    .sort((a,b)=>quote(s,a).monthly-quote(s,b).monthly)[0];
}
function supply(s){
  const q=quote(s);
  const added=s.order===3?q.expected:s.order===2?q.first:0;
  return {added,available:contract.pool+added,gap:Math.max(0,q.need-added)};
}
function forecast(s,day,mode){
  const extras=day<30||mode==='Signed'?0:sum(pipeline.filter(p=>p.days<=day)
    .map(p=>mode==='Maximum'?p.ips:p.ips*p.p/100));
  return contract.committed+s.reserve+(day>=14?contract.newIPs:0)+extras;
}
function residential(s){
  const observed=participants(builds[s.sdk>=2?2:1]);
  const counted=s.sdk===3?observed:0;
  return {observed,counted,lost:participants(builds[0])-observed,
    available:contract.otherDevices+counted,
    gap:Math.max(0,contract.residentialFloor-contract.otherDevices-counted)};
}
function invoice(usage=sum(contract.usage)){
  const c=contract;
  const ips=c.newIPs*c.ipCents/100;
  const base=ips+c.includedUSD;
  const over=Math.max(0,usage-c.baseGB-c.rollGB);
  const billedGB=Math.max(0,usage-c.baseGB);
  const original=base+billedGB*c.extraUSD;
  const corrected=base+over*c.extraUSD;
  return {usage,ips,over,billedGB,original,corrected,variance:original-corrected,
          unused:Math.max(0,c.baseGB+c.rollGB-usage)};
}
function ready(s){
  return s.order===3&&s.sdk===3&&!supply(s).gap&&!residential(s).gap;
}
function current(s){
  return s.order!==3?1:s.sdk!==3?2:s.bill!==5?3:4;
}
function log(s,date,owner,action){
  s.history.unshift({step:s.history.length+1,date,owner,action});
}
// Each transition owns its preconditions, including actions invoked outside the UI.
function transition(s,a,v){
  const q=quote(s),inv=invoice();
  const add=(date,owner,action)=>{log(s,date,owner,action);return true};
  switch(a){
    case 'reserve':
      if(s.order||![3000,5000,7000].includes(v)||v===s.reserve)return false;
      s.reserve=v;s.quote=best(s);
      return add('Sep 17','Planning',`Reserve target set to ${n(v)} IPs. Eligible quotes recalculated.`);
    case 'quote':
      if(s.order||!Number.isInteger(v)||!offers[v]||!quote(s,v).eligible||v===s.quote)return false;
      s.quote=v;
      return add('Sep 17','Procurement',`${offers[v].name} selected for review.`);
    case 'order':
      if(s.order||!q.eligible)return false;
      s.order=1;
      return add('Sep 17','Procurement',`PO-817 approved for ${n(q.quantity)} IPs from ${q.name} at ${usd(q.monthly)}/month.`);
    case 'delivery':
      if(s.order!==1)return false;
      s.order=2;
      return add(`Sep ${17+q.days}`,'Network QA',`${n(q.first)} IPs validated. ${n(q.short)} below the usable commitment.`);
    case 'replace':
      if(s.order!==2)return false;
      s.order=3;
      return add(`Sep ${18+q.days}`,'Network QA',`Warranty swap verified. ${n(q.expected)} usable IPs accepted at the original price.`);
    case 'hold':
      if(s.order!==3||s.sdk!==0)return false;
      s.sdk=1;
      return add('Sep 28','Partnerships','Pinewave 4.2 escalation logged. Requested disclosure, decline control and opt-out evidence.');
    case 'patch':
      if(s.sdk!==1)return false;
      s.sdk=2;
      return add('Sep 29','Partnerships','Build 4.2.1 and pilot results received. Capacity remains excluded pending review.');
    case 'check':
      if(s.sdk!==2||!Number.isInteger(v)||!checks[v])return false;
      s.verified[v]=!s.verified[v];
      return add('Sep 29','Partner QA',`${s.verified[v]?'Verified':'Reopened'} — ${checks[v]}`);
    case 'release':
      if(s.sdk!==2||!s.verified.every(Boolean)||supply(s).gap||
         contract.otherDevices+participants(builds[2])<contract.residentialFloor)return false;
      s.sdk=3;
      return add('Sep 30','Partnerships','Build 4.2.1 approved. Both capacity requirements met. Next partner review Oct 30.');
    case 'launch':
      if(!ready(s)||s.bill!==0)return false;
      s.bill=1;
      add('Oct 1','Operations',`Activated ${n(contract.newIPs)} ISP allocations and the residential plan for ${contract.ref}.`);
      add('Oct 30','Partnerships','Monthly review logged. 4.2.1 still deployed, consent unchanged and withdrawal test passed.');
      return add('Oct 31','Billing',`Usage imported. INV-204 held for a ${usd(inv.variance)} discrepancy.`);
    case 'credit':
      if(s.bill!==1||v!==contract.rollGB)return false;
      s.bill=2;
      return add('Oct 31','Billing',`${n(v)} GB carryover restored. Removed ${usd(inv.variance)} of unsupported charges.`);
    case 'issue':
      if(s.bill!==2)return false;
      s.bill=3;
      add('Nov 1','Finance',`Issued corrected invoice for ${usd(inv.corrected)}. Due Nov 15.`);
      return add('Nov 16','Collections','Received a customer reply about a planned transfer. Receipt unverified.');
    case 'promise':
      if(s.bill!==3)return false;
      s.bill=4;
      return add('Nov 16','Collections','Payment promised for Nov 18. Reminders paused pending bank reconciliation.');
    case 'settle':
      if(s.bill!==4||!matchesReceipt(v))return false;
      s.bill=5;
      return add('Nov 18','Finance',`Matched ${v} to INV-204 for ${usd(inv.corrected)}. Balance closed.`);
    default:return false;
  }
}
if(typeof module!=='undefined')module.exports={contract,offers,initial,quote,best,supply,forecast,
  residential,invoice,ready,current,transition,demand,matchesReceipt};
