'use strict';
const $=id=>document.getElementById(id);
const paths={
  grid:'M3 3h7v7H3z M14 3h7v7h-7z M3 14h7v7H3z M14 14h7v7h-7z',
  bill:'M5 3l2 1 3-1 2 1 3-1 2 1 2-1v18l-3-1-2 1-3-1-2 1-2-1-2 1z M9 8h6 M9 12h6 M9 16h3',
  people:'M15 20v-1a5 5 0 00-5-5H7a5 5 0 00-5 5v1 M12 7a3.5 3.5 0 11-7 0 3.5 3.5 0 017 0 M16 4a3.5 3.5 0 010 7 M17 14a5 5 0 015 5v1',
  globe:'M22 12a10 10 0 11-20 0 10 10 0 0120 0 M2 12h20 M12 2c-6 6-6 14 0 20 6-6 6-14 0-20',
  bars:'M4 20V10h3v10z M11 20V4h3v16z M18 20v-7h3v7z',
  time:'M3 11a9 9 0 119 10 9 9 0 01-7-3 M3 5v6h6 M12 7v5l3 2',
  play:'M6 4l13 8-13 8z',
  export:'M12 3v12 M7 10l5 5 5-5 M4 15v5h16v-5',
  menu:'M3 5h18 M3 12h18 M3 19h18',
  x:'M5 5l14 14 M19 5L5 19',
  calendar:'M4 5h16v16H4z M8 3v5 M16 3v5 M4 11h16',
  guide:'M3 4q5-2 9 1 4-3 9-1v15q-5-2-9 1-4-3-9-1z M12 5v15',
  code:'M7 6l-6 6 6 6 M17 6l6 6-6 6 M14 3l-4 18',
  search:'M18 10a8 8 0 11-16 0 8 8 0 0116 0 M16 16l6 6',
  star:'M10 3q0 9 9 9-9 0-9 9 0-9-9-9 9 0 9-9z M19 2v6 M16 5h6',
  filter:'M3 7h5 M12 7h9 M3 17h10 M17 17h4 M12 7a2 2 0 11-4 0 2 2 0 014 0 M17 17a2 2 0 11-4 0 2 2 0 014 0',
  down:'M6 9l6 6 6-6',
  ok:'M4 12l5 5L20 6',
  layers:'M2 7l10-5 10 5-10 5z M2 12l10 5 10-5 M2 17l10 5 10-5'
};
const ico=(k,n=18)=>`<svg aria-hidden="true" width="${n}" height="${n}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round"><path d="${paths[k]}"/></svg>`;

const btn=(a,t,cl='',attrs='')=>`<button data-a="${a}" class="${cl}" ${attrs}>${t}</button>`;
const source='https://github.com/caiovitor2006-gif/relay-operations-demo';

const pages=['Overview','ISP procurement','SDK partner review','Billing & collections','Activity log'];
const icons=['grid','globe','people','bill','time'];
const key='relay-ops-v2';
const panel=$('panel');
let s=initial(),view=0,mode='Weighted',storage=true;
try{
  const snapshot=JSON.parse(localStorage.getItem(key));
  if(snapshot?.history && Array.isArray(snapshot.verified))s=snapshot;
}catch{storage=false}
const tag=(t,c='')=>`<span class="tag ${c}">${t}</span>`;
const primary=(a,t,disabled=false)=>btn(a,t,'primary',disabled?'disabled':'');
const info=(t,p,c='')=>`<div class="info ${c}"><strong>${t}</strong><p>${p}</p></div>`;
const pairs=rows=>`<dl>${rows.map(([t,v])=>`<div><dt>${t}</dt><dd>${v}</dd></div>`).join('')}</dl>`;
const section=(title,body,aside='',cl='')=>`<article class="${cl}"><div class="section"><h2>${title}</h2>${aside}</div>${body}</article>`;
const select=(id,label,options,chosen)=>`<label class="picker"><select id="${id}" aria-label="${label}">${options.map(([k,t])=>`<option value="${k}" ${chosen===k?'selected':''}>${t}</option>`).join('')}</select>${ico('down',16)}</label>`;
const next=()=>['','Review capacity','Review SDK partner','Review billing','View case history'][current(s)];
const goNext=()=>primary('go'+current(s),next());
const stateText=i=>i<current(s)?'Complete':i===current(s)?'In progress':'Preview';
const statuses=()=>[
  '',
  ['Compare supplier quotes','Validate delivery','Resolve delivery shortfall','Capacity verified'][s.order],
  ['Inspect the consent change','Review the partner response','Verify the updated build','Partner approved'][s.sdk],
  ['Launch and review usage','Resolve billing discrepancy','Issue the corrected invoice','Review the payment promise','Match the bank receipt','Payment confirmed'][s.bill]
];
function draw(){
 const stage=current(s);
 const nav=i=>btn('go'+i,ico(icons[i],19)+pages[i]+(i>0&&i<4&&i<stage?ico('ok',15):''),view===i?'on':'',view===i?'aria-current="page"':'');
 $('rail').innerHTML=`<div class="brand"><svg viewBox="0 0 36 36" width="35" height="35" aria-hidden="true"><path d="M1 22L13 3H23L11 22Z" fill="#85b5ff"/><path d="M8 32L26 3H36L18 32Z" fill="#416eff"/><path d="M22 32L29 21L36 32Z" fill="#adceff"/></svg>Relay <small>V2</small></div>
 <nav><h4>Workspace</h4>${nav(0)}${nav(4)}<h4>Workflows</h4>${[1,2,3].map(nav).join('')}
 <h4>Tools</h4>${btn('brief',ico('star',19)+'Case brief')}${btn('export',ico('export')+'Export CSV')}</nav>
 <div class="flex"></div><div class="lower"><a href="${source}" target="_blank" rel="noopener">${ico('code')}Source code</a>
 ${btn('reset',ico('time')+'Reset demo')}
 <div class="user"><span>DO</span><div>Demo Operator<small>Business Operations</small></div></div></div>`;
 $('top').innerHTML=btn('menu',ico('menu',22),'mobile','aria-label="Toggle navigation"')+`<span class="crumb">${ico('layers',19)} Workspace <b>/</b></span><strong>${pages[view]}</strong><span class="flex"></span><span class="demo">Fictional data</span><span class="day">${ico('calendar',16)} ${s.history[0]?.date||'Sep 17'}, 2026</span>${btn('guide',ico('guide',17)+'Demo guide','guide')}`;
 const title=['Operations overview','US capacity planning','Pinewave Studio','Invoice reconciliation','Case history'][view];
 const desc=['Prepare the US expansion, verify partner consent and reconcile October usage.','Meet the October 1 launch target and protect the operating reserve.','Check consent evidence before counting residential devices.','Verify both products against the signed terms before collecting payment.','All recorded decisions for this simulated contract, newest first.'][view];
 const actions=!view?goNext():view===4?btn('go0',ico('grid',16)+'Overview'):btn('go0',ico('grid',16)+'Overview');
 $('main').innerHTML=`<section class="headline"><div><div class="context">ATLAS FINCH <span>/</span> AF-204 <span>/</span> ${view>0&&view<4?'WORKFLOW '+view+' OF 3':'US EXPANSION'}</div><h1>${title}</h1><p>${desc}</p></div>${actions}</section>
 ${!storage?info('Temporary session','This browser cannot save progress. Export your case before closing.','amber'):''}
 ${[overview,procurement,partner,billing,historyView][view]()}
 <footer>Independent case study inspired by Massive’s public role description. All data and actions are simulated. <a href="${source}" target="_blank" rel="noopener">View project</a></footer>`;
}
function cards(items){
 return `<section class="cards">${items.map(([i,label,value,note])=>btn('go'+i,`<div class="kpi">${label}<i class="c${i}">${ico(icons[i],20)}</i></div><strong>${value}</strong><span>${note}</span>`,'card')).join('')}</section>`;
}
function overview(){
 const a=supply(s),b=residential(s),inv=invoice(),stage=current(s);
 const steps=[1,2,3].map(i=>btn('go'+i,`<span class="step">${i<stage?ico('ok',17):i}</span><div><strong>${pages[i]}</strong><small>${statuses()[i]}</small></div>`,i===stage?'active':i<stage?'complete':'')).join('');
 const ledger=[['US ISP expansion','15,000 IPs','Oct 1','Procurement'],['Residential plan','10,000 GB','Oct 1','Partnerships'],['October invoice',s.bill>=5?'Paid':usd(inv.corrected)+' expected','Nov 15','Finance']];
 return cards([
 [1,a.gap?'US ISP shortfall':'US ISP headroom',n(a.gap||a.available-contract.committed-contract.newIPs)+' IPs',a.gap?'Includes a '+n(s.reserve)+' IP reserve':'Reserve target met'],
 [2,b.gap?'Residential shortfall':'Residential surplus',n(b.gap||b.available-contract.residentialFloor),s.sdk===3?'Verified devices above target':'Devices needed without Pinewave'],
 [3,s.bill===5?'Open balance':s.bill>=2?'Corrected invoice':'Contract value',usd(s.bill===5?0:inv.corrected),s.bill===5?'Matched to receipt TX-918':s.bill===1?'On hold · '+usd(inv.variance)+' variance':'October · both products']
 ])+`<section class="visuals">${chart()}${section('Case progress',`<div class="progressbar"><div style="width:${(stage-1)/3*100}%"></div></div><div class="steps">${steps}</div>`,tag((stage-1)+' of 3',stage===4?'green':'blue'))}</section>`+
 section('Contract commitments',`<div class="commitments">${ledger.map(([k,v,d,o],i)=>btn('go'+(i+1),`<span class="who"><i class="c${i+1}">${ico(icons[i+1])}</i><strong>${k}</strong></span><span>${v}</span><span>${o}</span><span>${d}</span>${tag(stateText(i+1),i+1<stage?'green':i+1===stage?'blue':'')}`,'commit')).join('')}</div>`,btn('terms','View terms','link'),'ledger');
}
function chart(){
 const days=[0,14,30,60,90],vals=days.map(d=>forecast(s,d,mode));
 const capacity=supply(s).available;
 const high=Math.max(0,vals.at(-1)-capacity);
 const y=v=>(90000-v)/500;
 const points=vals.map((v,i)=>[i*125,y(v)]);
 const line=points.map(([x,h],i)=>i?`H${x}V${h}`:`M0 ${h}`).join(' ');
 const picker=select('mode','Pipeline scenario',['Signed','Weighted','Maximum'].map(k=>[k,k+' demand']),mode);
 return section('ISP capacity outlook',`<div class="legend"><em></em>Demand + reserve<em></em>Verified supply</div>
 <div class="plot">
 ${[90000,75000,60000,45000,30000].map(v=>`<div class="gridline" style="top:${y(v)/1.2}%"><span>${v/1000}k</span></div>`).join('')}
 <svg width="100%" height="100%" viewBox="0 0 500 120" preserveAspectRatio="none" role="img" aria-label="Demand with reserve ${vals.map(n).join(' then ')} IPs. Verified supply ${n(capacity)}.">
 <defs><linearGradient id="fill" x2="0" y2="1"><stop stop-color="#487fff" stop-opacity=".24"/><stop offset="1" stop-color="#487fff" stop-opacity=".02"/></linearGradient></defs>
 <path d="${line} V120 H0 Z" fill="url(#fill)"/><path d="${line}" fill="none" stroke="#3268ff" stroke-width="2.8" vector-effect="non-scaling-stroke"/>
 <path d="M0 ${y(capacity)}H500" stroke="#0a9980" stroke-dasharray="6 4" stroke-width="2.3" vector-effect="non-scaling-stroke"/></svg>
 ${points.map(([x,h],i)=>`<span class="point" tabindex="0" style="left:${x/5}%;top:${h/1.2}%"><span>${n(vals[i])} IPs</span></span>`).join('')}
 <div class="dates">${['Sep 17','Oct 1','Oct 17','Nov 16','Dec 16'].map((label,i)=>`<span style="left:${i*25}%">${label}</span>`).join('')}</div></div>
 <div class="chartfoot"><span>90-day gap <b>${n(high)} IPs</b></span>${btn('pipeline','View forecast','link')}</div>`,picker,'forecast');
}
function procurement(){
 const q=quote(s),a=supply(s);
 const detail=section('Launch requirement',pairs([
   ['Committed allocations','42,000 IPs'],['Atlas Finch expansion','15,000 IPs'],
   ['Operating reserve',s.order?n(s.reserve)+' IPs':select('reserve','Reserve target',[3000,5000,7000].map(v=>[v,n(v)+' IPs']),s.reserve)],
   ['Required capacity',n(demand(s))+' IPs'],['Verified supply',n(a.available)+' IPs'],
   ['Remaining gap',n(a.gap)+' IPs']])+`<p class="hint">Only signed demand drives this purchase. Quotes include a no-cost replacement guarantee.</p>`,btn('pipeline','Forecast','link'));
 let decision='';
 if(!s.order)decision=info('Buy for usable capacity',`At ${q.yieldPct}% expected yield, ${n(q.quantity)} ordered IPs cover the ${n(q.need)} IP gap. Delivery is due within 12 days.`)+
 primary('confirmOrder','Review purchase order');
 if(s.order===1)decision=info('PO-817 approved','The supplier accepted the order. The purchase adds no verified capacity until Network QA checks delivery.')+primary('delivery','Simulate delivery & QA');
 if(s.order===2)decision=info(`${n(q.short)} IPs below commitment`,`${n(q.first)} passed QA. Request a one-day warranty exchange and retest the missing units. No extra charge.`,'amber')+primary('replace','Replace & retest');
 if(s.order===3)decision=info('ISP requirement met',`${n(q.expected)} verified additions. ${n(a.available-57000)} IPs remain after the expansion.`,'green')+primary('go2','Review SDK partner');
 const chosen=section(q.name,pairs([['Order size',n(q.quantity)+' IPs'],['Expected usable',n(q.expected)+' IPs'],['Monthly cost',usd(q.monthly)]])+decision,tag(s.order?'PO-817':'Selected','blue'),'action');
 return `<section class="two">${detail}${chosen}</section>`+section('Supplier comparison',`<p class="hint">Quotes use lots of 100. Effective cost includes units that fail acceptance. Select any on-time quote to compare its order.</p>
 <div class="quotes">${offers.map((o,i)=>{
   const p=quote(s,i);
   return btn('vendor'+i,`<div class="section"><h3>${o.name}</h3>${tag(p.late?'Too late':i===best(s)?'Best eligible':'On time',p.late?'amber':i===best(s)?'green':'')}</div>
   ${pairs([['Unit price','$'+(o.cents/100).toFixed(2)],['Expected yield',o.yieldPct+'%'],['Cost per usable IP','$'+p.unit.toFixed(3)],['Lead time',p.days+' days'],['Monthly quote',usd(p.monthly)]])}
   <span class="selectText">${p.late?'Misses Sep 29 deadline':s.quote===i?ico('ok',16)+' Selected':s.order?'Order locked':'Select quote'}</span>`,'quote '+(s.quote===i?'selected':''),(s.order||!p.eligible?'disabled ':'')+`aria-pressed="${s.quote===i}"`);
 }).join('')}</div>`,tag('US · USD'),'vendors');
}


function partner(){
 const b=residential(s),patched=s.sdk>=2;
 const allowed=s.order===3;
 let action='';
 if(!allowed)action=info('Preview only','Complete the ISP delivery review to advance to the partner checkpoint.')+primary('go1','Review capacity');
 else if(!s.sdk)action=info('Consent review required','The new screen omits the IP disclosure and a visible way to decline. Keep this partner excluded and ask for evidence.','amber')+primary('request','Review partner request');
 else if(s.sdk===1)action=info('Request logged · SDK-218','Pinewave is preparing a revised build. The partner remains excluded from the plan.')+primary('patch','Load revised build');
 else if(s.sdk===2)action=`<p>Verify the revised evidence before approval.</p>`+checks.map((t,i)=>`<label class="check"><input type="checkbox" data-index="${i}" ${s.verified[i]?'checked':''}>${t}</label>`).join('')+primary('release','Approve revised build',!s.verified.every(Boolean));
 else action=info('Partner approved',`Build 4.2.1 meets the demo checks. ${n(b.counted)} devices now count toward launch. ${s.bill?'October 30 review passed.':'Next review Oct 30.'}`,'green')+primary('go3','Review billing');
 const metrics=section('Residential readiness',pairs([['Other verified devices',n(contract.otherDevices)],['Pinewave observed',n(b.observed)],['Pinewave counted',n(b.counted)],['Network target',n(contract.residentialFloor)],['Verified devices',n(b.available)]])+`<p class="hint">The target comes from a separate network plan. A device count is not a bandwidth estimate.</p>`,tag(b.gap?n(b.gap)+' short':'Ready',b.gap?'amber':'green'));
 const changes=section('Partner health',`<p class="hint">Opt-in fell 28 percentage points after the release. Investigate the change without assuming its cause. Approval depends on evidence, independent of the opt-in rate.</p>
 <div class="builds">${builds.slice(0,patched?3:2).map((b,i)=>`<div><div class="section"><strong>Build ${b.id}</strong>${tag(['Baseline','Flagged','Revised pilot'][i],['','amber','blue'][i])}</div><div class="meter"><div style="width:${b.rate}%"></div></div><b>${b.rate}% opt-in</b> · ${n(participants(b))} of ${n(b.active)} active devices</div>`).join('')}</div>`,tag('Android · US'));
 const evidence=section('Consent evidence',`<small>Build 4.2 · Screen capture transcript</small><blockquote>“Help support our free app. Tap Continue to unlock premium features.”<br><b>Continue</b></blockquote>
 ${patched?`<small>Build 4.2.1 · Revised screen transcript</small><blockquote>“Share a small amount of idle bandwidth and your IP address with the network for public web access in exchange for premium features. Participation is optional. Stop anytime in Settings.”<br><b>Decline &nbsp; / &nbsp; Accept</b><br>FAQ · License · Privacy</blockquote>
 <small>QA note · A tester disabled sharing in Settings. The test recorded no further sharing.</small>`:'<p>Build 4.1 explained resource use and offered separate Accept and Decline controls. No withdrawal test was provided for 4.2.</p>'}
 <p class="hint">Illustrative excerpts for review. The partner must provide full evidence in a real launch.</p>`);
 return `<section class="two">${metrics}${section('Partner decision',action,tag('SDK-218','blue'),'action')}</section>
 <section class="two">${evidence}${changes}</section>`;
}
function billing(){
 const v=invoice(),fixed=s.bill>=2;
 let action='';
 if(!ready(s))action=info('Launch blocked','Both ISP supply and residential approval are required before the October usage file can be loaded.','amber')+goNext();
 else if(!s.bill)action=info('Ready to launch','Activate the two products on October 1, then simulate the monthly partner check and October 31 usage review.','green')+primary('launch','Launch & load October usage');
 else if(s.bill===1)action=info('Collection hold',`Billing counted ${n(v.billedGB)} excess GB. The signed plan carries over unused bandwidth. Verify the September ledger before issuing the invoice.`,'amber')+primary('reconcile','Reconcile usage');
 else if(s.bill===2)action=info('Adjustment verified',`Removed ${usd(v.variance)} of unsupported charges. Issue the corrected invoice and advance to the customer reply on November 16.`,'green')+primary('issue','Issue & load customer reply');
 else if(s.bill===3)action=`<blockquote>“Our finance team approved the payment today. We plan to transfer the funds on November 18.”</blockquote>`+
 info('Simulated AI suggestion','Mark the invoice as paid and close the account.')+`<div class="buttons">${primary('promise','Log payment promise')}${btn('challenge','Accept suggestion')}</div>`;
 else if(s.bill===4)action=info('Payment promised · Nov 18','Reminders are paused. No funds have been confirmed. Advance to November 18 and check the statement against the invoice.')+primary('bank','Match bank receipt');
 else action=info('Payment matched · TX-918',`Finance received ${usd(v.corrected)} on November 18. The case is closed and reminders are stopped.`,'green')+`<div class="buttons">${primary('go4','View case history')}${btn('export','Export CSV')}</div>`;
 const items=[['US ISP · 15,000 × $1.80',usd(v.ips)],['Residential · 10,000 GB',usd(contract.includedUSD)]];
 if(s.bill)items.push(['Recorded usage',n(v.usage)+' GB'],['Rollover applied',fixed?'2,000 GB':'0 GB'],['Overage · $3/GB',usd((fixed?v.over:v.billedGB)*3)]);
 items.push([s.bill?'Invoice total':'Planned recurring fees',usd(s.bill===1?v.original:v.corrected)]);
 if(s.bill>=2)items.push(['Excluded overcharge',usd(inv.variance)]);
 if(s.bill>=3)items.push(['Open balance',usd(s.bill===5?0:v.corrected)]);
 return `<section class="two">${section('INV-204 · Atlas Finch',pairs(items),tag(['Preview','On hold','Corrected','Overdue','Promised','Paid'][s.bill],s.bill===5?'green':s.bill===1?'amber':'blue'))}
 ${section(['Service activation','Billing exception','Invoice approval','Review customer reply','Bank reconciliation','Case closed'][s.bill],action,btn('terms','Terms','link'),'action')}</section>
 <section class="two">${section('Usage evidence',s.bill?pairs(contract.usage.map((x,i)=>[['Oct 1–7','Oct 8–14','Oct 15–21','Oct 22–31'][i],n(x)+' GB']).concat([['Total usage',n(v.usage)+' GB']])):'<p>The usage report is available after activation.</p>')}
 ${section('Contract handoff',pairs([['Verified US ISP additions',n(supply(s).added)],['Partner status',s.bill?'Oct 30 check passed':s.sdk===3?'Approved':'Pending'],['ISP purchase cost',s.order?usd(quote(s).monthly)+'/mo':'Pending'],['September credit · CR-208','2,000 GB']])+`<p class="hint">The purchase price affects internal cost. The signed customer price stays fixed.</p>`)}</section>`;
}
function historyView(){
 return section('Decision log',s.history.map(l=>`<div class="event"><small>#${l.step} · ${l.date}</small><strong>${l.owner}</strong><span>${l.action}</span></div>`).join('')||'<p>Review the first supplier order to begin the case.</p>',tag(s.history.length+' entries','blue'))+
 `<div class="buttons bottom">${current(s)===4?primary('export','Export CSV'):goNext()}${btn('reset','Reset demo')}</div>`;
}
function modal(title,sub,body){
 panel.innerHTML=`<div class="modalHead"><div><small>${sub}</small><h2 id="modalHeading">${title}</h2></div>${btn('close',ico('x',20),'close','aria-label="Close"')}</div><div class="body">${body}</div>`;
 if(!panel.open)panel.showModal();
 panel.scrollTop=0;
}
function guide(){
 modal('Three decisions, one contract','Interview walkthrough · 3–5 minutes',`<p>Atlas Finch is adding US ISP capacity to an existing residential plan. Every step is fictional, including the dates and prices.</p>
 <h3>1. Buy usable capacity</h3><p>Compare quotes against the reserve. Approve an eligible order, simulate delivery and replace failed units. Only verified supply counts.</p>
 <h3>2. Investigate an SDK release</h3><p>Review the consent change, request a fix and check the revised screen and withdrawal test. Approval unlocks the launch.</p>
 <h3>3. Challenge the invoice</h3><p>Activate service and apply the September credit. Issue the corrected invoice. A scripted AI suggestion mistakes a promise for payment. Match the actual receipt before closing.</p>
 ${info('Safe to explore','Nothing is sent or purchased. No live AI is connected. Reset demo clears this browser’s V2 history.')}
 ${goNext()}`);
}
function openDialog(a){
 const q=quote(s),inv=invoice();
 switch(a){
   case 'terms':return modal('Signed expansion','AF-204 · Atlas Finch',pairs([['Service period','Oct 1–31, 2026'],['US ISP','15,000 IPs at $1.80'],['Residential','10,000 GB at $30,000'],['Opening credit · CR-208','2,000 GB'],['Excess bandwidth','$3 per GB'],['Payment terms','Due Nov 15']])+'<p>Both services start together. The September credit applies to October residential usage only. Prices exclude taxes.</p>');
   case 'pipeline':return modal('Sales pipeline','Planning snapshot · Sep 17',`<p>These opportunities sit outside the signed expansion. The weighted view multiplies volume by close probability.</p>`+
     pairs(pipeline.map(p=>[`${p.name} · day ${p.days}`,`${n(p.ips)} IPs × ${p.p}%`]))+
     pairs(['Signed','Weighted','Maximum'].map(k=>[k+' · day 90',n(forecast(s,90,k))+' IPs']))+
     '<p>All totals include the reserve. The chart uses planning milestones and compares each one with currently verified supply. Only signed demand triggers purchasing.</p>');
   case 'confirmOrder':return modal('Review purchase order','PO-817 · US · Simulated',pairs([['Supplier',q.name],['Gross order',n(q.quantity)+' IPs'],['Price per ordered IP','$'+(q.cents/100).toFixed(2)],['Expected usable',n(q.expected)+' IPs'],['Delivery',`Sep ${17+q.days}`],['Monthly commitment',usd(q.monthly)]])+info('Approval locks this order','Check the quantity and cost. No external order will be sent.')+primary('order','Approve simulated order'));
   case 'request':return modal('Partner follow-up','SDK-218 · Draft only',`<p>Hi Pinewave team,</p><p>We found two changes in 4.2. The screen omits the IP and bandwidth explanation, and the user cannot decline from this screen.</p><p>Please share a revised build with both options, the disclosure links and evidence that withdrawal stops sharing. We’ll keep this build out of the launch plan until verified.</p>${primary('hold','Log request & keep on hold')}`);
   case 'reconcile':return modal('Check the missing credit','October · INV-204',pairs([['Usage',n(inv.usage)+' GB'],['Included',n(contract.baseGB)+' GB'],['September ledger · CR-208',n(contract.rollGB)+' GB'],['Draft overage',usd(inv.variance)]])+`<p>How much rollover does the ledger support?</p><label class="field">Verified rollover in GB<input id="creditInput" inputmode="numeric" type="number" min="0" step="1" placeholder="Enter GB"></label>
   <div id="preview" aria-live="polite"></div>${primary('credit','Apply verified credit')}<p role="status" id="feedback"></p>`);
   case 'challenge':return modal('Receipt still missing','AI review · Scripted example',info('The suggestion is incorrect','A payment approval is a promise. Only a matching receipt can close the invoice. The full balance remains open.','amber')+primary('promise','Log payment promise'));
   case 'bank':return modal('Match a receipt','Nov 18 · Simulated statement',`<p>Match the customer, reference and full amount for INV-204 (${usd(inv.corrected)}).</p>
     ${receipts.map(([tx,c,id,amount])=>`<label class="check"><input type="radio" name="tx" value="${tx}"><span><strong>${c} · ${usd(amount)}</strong><small>${tx} · ${id}</small></span></label>`).join('')}
     ${primary('settle','Confirm receipt')}<p role="status" id="feedback"></p>`);
   case 'reset':return modal('Reset this case?','Local simulation','<p>Restore the original forecast, quotes, evidence and invoice. This clears your V2 activity in this browser.</p>'+primary('restore','Reset demo')+btn('close','Cancel','wide'));
   case 'brief':return modal('Case brief','Rule-based · AF-204',pairs([['US ISP gap',n(supply(s).gap)+' IPs'],['Residential gap',n(residential(s).gap)+' devices'],['ISP cost',s.order?usd(q.monthly)+'/mo':'Awaiting order'],['Invoice',s.bill===5?'Paid':s.bill===1?'On hold':s.bill>=2?usd(inv.corrected):'Pending launch']])+info('Next action',statuses()[current(s)]||'Export the case history or reset for a new run.')+goNext());
 }
}


function exportCSV(){
 const rows=[['Contract','Step','Date','Owner','Decision'],
 ['AF-204',0,'Sep 17','Planning','Fictional 2026 case. Signed expansion of 15,000 US ISP IPs and 10,000 GB residential.'],
 ...s.history.slice().reverse().map(l=>['AF-204',l.step,l.date,l.owner,l.action]),
 ['AF-204','','Snapshot','Operations',`Verified IPs ${supply(s).available} | eligible devices ${residential(s).available} | ${statuses()[current(s)]||'Paid and closed'}`]];
 const csv=rows.map(row=>row.map(cell=>`"${String(cell).replaceAll('"','""')}"`).join(',')).join('\r\n');
 const a=document.createElement('a');
 a.href=URL.createObjectURL(new Blob([csv],{type:'text/csv;charset=utf-8'}));
 a.download='Relay-AF-204.csv';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000);
}
function save(){
 try{localStorage.setItem(key,JSON.stringify(s))}catch{storage=false}
}
function move(i){
 panel.close();view=i;draw();window.scrollTo(0,0);
}
function change(a,v){
 if(!transition(s,a,v)){
   if($('feedback'))$('feedback').textContent=a==='settle'?'Check the reference, customer and amount. The invoice is still open.':'Check the September ledger amount. The invoice is still on hold.';
   return;
 }
 save();panel.close();draw();
 if(a==='quote'&&window.innerWidth<=850)document.querySelector('.action')?.scrollIntoView();
 if(a==='check')document.querySelector(`[data-index="${v}"]`)?.focus({preventScroll:true});
 else if(!['quote','reserve'].includes(a)){
   if(window.innerWidth<=850)document.querySelector('.action')?.scrollIntoView({block:'start'});
   else window.scrollTo(0,0);
 }
}
document.addEventListener('click',e=>{
 const a=e.target.closest('[data-a]')?.dataset.a;
 if(a==='menu'){document.body.classList.toggle('expanded');return}
 if(!e.target.closest('#rail')||a)document.body.classList.remove('expanded');
 if(!a)return;
 if(a.startsWith('go'))return move(Number(a.slice(2)));
 if(a.startsWith('vendor'))return change('quote',Number(a.slice(6)));
 switch(a){
   case 'close':panel.close();return;
   case 'guide':return guide();
   case 'export':return exportCSV();
   case 'restore':s=initial();mode='Weighted';save();return move(0);
   case 'credit':return change(a,Number($('creditInput').value));
   case 'settle':return change(a,document.querySelector('[name=tx]:checked')?.value);
   case 'order':case 'delivery':case 'replace':case 'hold':case 'patch':
   case 'release':case 'launch':case 'issue':case 'promise':return change(a);
   default:return openDialog(a);
 }
});
document.addEventListener('change',e=>{
 const t=e.target;
 if(t.id==='mode'){mode=t.value;draw()}
 if(t.id==='reserve')change('reserve',Number(t.value));
 if(t.dataset.index!==undefined)change('check',Number(t.dataset.index));
});
document.addEventListener('input',e=>{
 const t=e.target;
 if(t.id!=='creditInput')return;
 const value=Number(t.value);
 $('feedback').textContent='';
 const inv=invoice(),excess=Math.max(0,inv.billedGB-value);
 $('preview').innerHTML=t.value&&Number.isInteger(value)&&value>=0?pairs([['Billable overage',n(excess)+' GB'],['Revised amount',usd(inv.corrected+excess*contract.extraUSD)]]):'';
});
document.addEventListener('keydown',e=>{if(e.key==='Escape')document.body.classList.remove('expanded')});
draw();
