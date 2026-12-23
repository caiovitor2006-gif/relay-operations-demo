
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
const pages=['Overview',...kinds,'Activity log'];
const icons=['grid','bill','people','globe','bars','time'];
const palette=['#3466f6','#8853ed','#10ac94','#f4ac36'];
const safe=t=>String(t).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const btn=(a,t,cl='',attrs='')=>`<button data-a="${a}" class="${cl}" ${attrs}>${t}</button>`;
const source='https://github.com/caiovitor2006-gif/relay-operations-demo';
const key='relay-demo-v1';
let db=sample(),view=0,filter='Open',search='',range=14,selected,notice;
try{const saved=JSON.parse(localStorage.getItem(key));if(saved?.records?.length===12)db=saved}catch{}
function save(){
  try{localStorage.setItem(key,JSON.stringify(db))}catch{notify('Changes last until you reload this page.')}
}
function notify(text){
  $('toast').textContent=text; $('toast').className='show';
  clearTimeout(notice); notice=setTimeout(()=>$('toast').className='',3500);
}
function pick(id,list,value,label){
  return `<label class="picker">${id==='filter'?ico('filter',16):''}<select aria-label="${label}" id="${id}">${list.map(t=>`<option ${t==value?'selected':''}>${t}</option>`).join('')}</select>${ico('down',15)}</label>`;
}
function draw(){
 const s=summary(db);
 const nav=i=>btn('go'+i,ico(icons[i],19)+pages[i]+(i>0&&i<5?`<small>${s.counts[i-1]}</small>`:''),view===i?'on':'',view===i?'aria-current="page"':'');
 $('rail').innerHTML=`<div class="brand"><svg viewBox="0 0 36 36" width="36" height="36" aria-hidden="true"><path d="M1 22L13 3H23L11 22Z" fill="#85b5ff"/><path d="M8 32L26 3H36L18 32Z" fill="#416eff"/><path d="M22 32L29 21L36 32Z" fill="#adceff"/></svg>Relay</div>
 <nav><h4>Workspace</h4>${[0,1,2,3,4].map(nav).join('')}
 <h4>Tools</h4>${btn('brief',ico('star',19)+'Daily brief')}${nav(5)}
 </nav><div class="flex"></div>
 <div class="lower"><a href="${source}" target="_blank" rel="noopener">${ico('code')}Source code</a>
 ${btn('reset',ico('time')+'Reset demo')}
 <div class="user"><span>DO</span><div>Demo Operator<small>Business Operations</small></div></div></div>`;
 $('top').innerHTML=btn('menu',ico('menu',22),'mobile','aria-label="Toggle navigation"')+`<span class="crumb">${ico('layers',19)} Workspace <b>/</b></span><strong>${pages[view]}</strong><span class="flex"></span><span class="demo">Demo data</span><span class="day">${ico('calendar',16)} Sep 24, 2026</span>${btn('guide',ico('guide',17)+'Demo guide','guide')}`;
 const description=['Review open work and decide what needs attention first.','Review drafts, hold disputed invoices and reconcile payments.','Verify launch evidence and track monthly reviews.','Compare monthly costs against delivery deadlines.','Check proposed corrections against the source record.','Review changes made in this browser, newest first.'][view];
 $('main').innerHTML=`<section class="headline"><div><h1>${view?pages[view]:'Operations overview'}</h1><p>${description}</p></div><div class="buttons">${btn('export',ico('export')+'Export CSV')}${view<2?btn('run',ico('play',17)+'Run daily check','primary'):btn('brief',ico('star')+'Daily brief','primary')}</div></section>
 ${!view?cards(s)+`<section class="visuals"><article id="history">${chart(s)}</article>${donut(s)}</section>`:''}
 ${view===5?logView():`<article class="queue"><div class="sectionHead"><h2>${view?'Records':'Action queue'} <span id="count"></span></h2><div class="controls"><label class="search">${ico('search',16)}<input type="search" aria-label="Search records" id="query" placeholder="Search records" value="${safe(search)}"></label>${pick('filter',['Open','High priority','On hold','Completed','All'],filter,'Filter records')}</div></div><div id="rows"></div></article>`}
 <footer>Independent case study inspired by Massive’s public job description. All data is fictional. <a href="${source}" target="_blank" rel="noopener">View project</a></footer>`;
 if(view!==5)rows();
}
function cards(s){
 const metrics=[['Overdue balance',money(s.total),s.counts[0]+' overdue invoices'],['SDK partners',s.counts[1],'Pending reviews'],['ISP capacity',s.qty.toLocaleString('en-US')+' IPs',s.counts[2]+' open requests'],['Sales data',s.counts[3],'Records to verify']];
 return `<section class="cards">${metrics.map(([label,val,desc],k)=>btn('go'+(k+1),`<span class="kpi">${label}<i class="c${k}">${ico(icons[k+1],19)}</i></span><strong>${val}</strong><span>${desc}</span>`,'card')).join('')}</section>`;
}
function chart(s){
 const values=[31500,29200,30400,26900,25600,28100,24200,22100,24800,21800,20600,23400,19900,s.total].slice(-range);
 const pts=values.map((v,i)=>[i*600/(range-1),160-v/225]);
 const d=pts.map(([x,y],i)=>{if(!i)return `M0 ${y}`;const [px,py]=pts[i-1],m=(x+px)/2;return `C${m} ${py} ${m} ${y} ${x} ${y}`}).join(' ');
 const pct=Math.round((1-s.total/values[0])*100);
 return `<div class="sectionHead"><h2>Overdue balance</h2>${pick('range',['Last 7 days','Last 14 days'],'Last '+range+' days','Chart period')}</div>
 <div class="trend"><b>↓ ${pct}%</b> since ${dateAt(1-range)}</div>
 <div class="plot">${[36,27,18,9,0].map((v,i)=>`<div class="gridline" style="top:${i*25}%"><span>$${v?v+'k':0}</span></div>`).join('')}
 <svg width="100%" height="100%" viewBox="0 0 600 160" preserveAspectRatio="none" aria-label="Overdue balance fell from ${money(values[0])} to ${money(s.total)}" role="img">
 <defs><linearGradient id="fill" x2="0" y2="1"><stop stop-color="#487fff" stop-opacity=".26"/><stop offset="1" stop-color="#487fff" stop-opacity=".02"/></linearGradient></defs>
 <path d="${d} L600 160 H0Z" fill="url(#fill)"/><path d="${d}" fill="none" stroke="#3268ff" stroke-width="3" vector-effect="non-scaling-stroke"/></svg>
 ${pts.map(([x,y],i)=>`<div class="point ${i===range-1?'last':''}" tabindex="0" style="left:${x/6}%;top:${y/1.6}%" aria-label="${dateAt(i-range+1)} ${money(values[i])}"><span>${dateAt(i-range+1)} · ${money(values[i])}</span></div>`).join('')}
 <div class="dates">${values.map((v,i)=>range===14&&![0,3,6,9,13].includes(i)?'':`<span style="left:${i*100/(range-1)}%">${dateAt(i-range+1)}</span>`).join('')}</div></div>`;
}
function donut(s){
 let start=0;
 const ring=s.counts.map((n,k)=>{
  const size=100*n/(s.open.length||1),offset=start;start+=size;
  return n?`<circle cx="70" cy="70" r="60" pathLength="100" stroke="${palette[k]}" stroke-dasharray="${size-(size===100?0:0.65)} 100" stroke-dashoffset="${-offset}"/>`:'';
 }).join('');
 return `<article class="breakdown"><h2>Open work</h2><div class="donutwrap"><div class="ring"><svg viewBox="0 0 140 140" fill="none" stroke-width="15" aria-hidden="true"><circle cx="70" cy="70" r="60" stroke="#eff2f8"/>${ring}</svg><div><strong>${s.open.length}</strong>Open items</div></div>
 <div class="legend">${kinds.map((t,i)=>btn('go'+(i+1),`<em style="background:${palette[i]}"></em>${t}<b>${s.counts[i]}</b>`)).join('')}</div></div>${btn('urgent',`<span>${s.urgent} high priority</span>Review queue`,'urgent')}</article>`;
}
function list(){
 return db.records.filter(r=>(!view||view===r.kind+1)&&
 (filter==='All'||(filter==='Completed'?r.done:!r.done&&(filter==='Open'||(filter==='High priority'?!r.priority&&!r.wait&&!r.escalated:r.wait||r.escalated||r.dispute))))&&
 [r.id,r.name,kinds[r.kind],r.owner,nextStep(r)].join(' ').toLowerCase().includes(search.trim().toLowerCase()));
}
function rows(){
 const items=list();
 $('count').textContent=items.length;
 $('rows').innerHTML=items.length?`<div class="row heading"><span>Account / Request</span><span>Next action</span><span>Priority</span><span>Owner</span><span></span></div>`+items.map(r=>{
 const status=r.done?'Done':r.escalated?'Routed':r.wait?'Waiting':['High','Medium','Low'][r.priority];
 const sub=[r.id+' · '+money(r.amount||0),r.id+' · SDK',r.id+' · ISP',r.id+' · CRM'][r.kind];
 return btn('open'+r.id,`<div class="who"><i class="c${r.kind}">${ico(icons[r.kind+1],19)}</i><div><strong>${r.name}</strong><small>${sub}</small></div></div><span class="next">${nextStep(r)}</span><span class="tag ${status}">${status}</span><span class="owner">${r.owner}</span><span class="review">${r.done?'View':'Review'}</span>`,'row item');
 }).join(''):'<p class="empty">No records match this view. Try another filter.</p>';
}
function logView(){
 return `<article class="logs"><h2>Activity history</h2>${db.log.map(l=>`<div><small>#${l.step} · ${l.ref}</small><strong>${l.name}</strong><span>${l.action}</span><small>${l.owner}</small></div>`).join('')||'<p>Run a daily check or review an item to start the history.</p>'}</article>`;
}


const panel=$('panel');
function modal(title,sub,body){
 panel.innerHTML=`<div class="modalHead"><div><small>${sub}</small><h2 id="modalHeading">${title}</h2></div>${btn('close',ico('x',20),'close','aria-label="Close"')}</div><div class="body">${body}</div>`;
 if(!panel.open)panel.showModal();
 panel.scrollTop=0;
}
function detail(r){
 selected=r;
 let body='';
 if(r.done) body=`<div class="note good">${r.result}</div><p>This record has left the open queue.</p>`;
 else if(r.kind===0){
   body=`<div class="note"><strong>${money(r.amount)} outstanding</strong> · ${r.age} days overdue<p>Due ${dateAt(-r.age)} · Owner: ${r.owner}</p></div>`;
   if(r.id==='INV-1042'&&!r.wait&&!r.escalated) body+=btn('reply',ico('star')+'Review sample reply','reply');
   if(r.dispute) body+=`<h3>Customer dispute</h3><p>“Our contract shows a credit for last month. Can you check the amount before we pay?”</p><p>Reminders are paused. Finance must reconcile the credit.</p>`;
   if(r.escalated) body+='<div class="note">Assigned to Finance for review today. The balance stays open until payment is confirmed.</div>';
   else if(r.promise)body+='<h3>Payment promised for Sep 26</h3><p>Payment is still unverified. Reminders are paused until the promised date.</p>';
   else if(r.wait)body+=`<h3>Approved reminder</h3><p class="message">${safe(r.approved)}</p><p>Simulated only. Reminders paused until Sep 26.</p>`;
   else if(!r.dispute)body+=`<label class="draft">Reminder draft <small>Editable template · no email is sent</small><textarea maxlength="1500" id="draft">${safe(r.draft??draftFor(r))}</textarea></label>${btn('approve','Approve reminder','primary wide')}`;
   body+=`<div class="buttons">${!r.escalated?btn('route','Route to Finance'):''}${btn('pay','Record payment',r.escalated?'primary':'')}</div>`;
 }else if(r.kind===1){
   body=r.monthly?'<p>Monthly review due today. The partner confirms that the consent flow is unchanged and no issues are open.</p>':'<p>Verify the sample evidence before approving the launch. All four checks are required.</p>';
   body+=evidence.map((t,i)=>`<label class="check"><input type="checkbox" data-index="${i}" ${r.checks[i]?'checked':''} ${r.monthly?'disabled':''}><span><strong>${t}</strong><small>${['The partner agreement is signed.','The sample build passed its startup test.','The screen describes IP and bandwidth use, links to terms and gives a choice.','A test user withdrew consent in settings.'][i]}</small></span></label>`).join('');
   body+=btn('sign',r.monthly?'Log monthly review':'Approve launch','primary wide',r.checks.every(Boolean)?'':'disabled');
 }else if(r.kind===2){
   const best=offers.findIndex((o,i)=>eligible(r,i));
   body=`<p>${r.qty.toLocaleString('en-US')} IPs needed within ${r.limit} days. Compare eligible monthly prices before recommending a supplier.</p>`+
   offers.map(([name,price,days],i)=>`<label class="check ${eligible(r,i)?'':'muted'}"><input type="radio" name="quote" value="${i}" ${i===best?'checked':''} ${eligible(r,i)?'':'disabled'}><span><strong>${name}</strong><small>$${(price/100).toFixed(2)}/IP · ${days} day${days===1?'':'s'} ${i===best?'· Best eligible price':!eligible(r,i)?'· Too late':''}</small></span><b>${money(cost(r,i))}</b></label>`).join('')+
   `<p>All quotes assume the same service level. A recommendation goes to procurement for approval.</p>${btn('select','Save recommendation','primary wide')}`;
 }else body=`<h3>${r.field}</h3><p>${r.reason}</p><div class="note">Current record <strong>${r.old}</strong><p>Proposed value <strong>${r.value}</strong></p></div>${btn('fix','Apply correction','primary wide')}`;
 if(r.approved&&r.done)body+=`<p class="message">${safe(r.approved)}</p>`;
 const history=db.log.filter(l=>l.ref===r.id);
 if(history.length)body+='<h3>Record history</h3>'+history.map(l=>`<p>#${l.step} · ${l.action}</p>`).join('');
 modal(r.name,kinds[r.kind]+' / '+r.id,body);
}
function report(){
 const msg=runCheck(db);save();draw();
 const open=summary(db).open.filter(r=>!r.kind);
 modal('Daily check complete','Collections / Run '+db.runs,`<div class="note good">${msg}</div><p>Only open, eligible invoices get a draft. Running this check again preserves existing drafts. No emails are sent.</p>`+open.map(r=>btn('open'+r.id,`<span>${r.name}</span><small>${r.draft!==undefined?'Review draft':r.wait?'Waiting':r.escalated?'Finance review':'Disputed'}</small>`,'result')).join('')+btn('run','Run again','wide'));
}
function brief(){
 const s=summary(db);
 const first=s.open.filter(r=>!r.wait&&!r.escalated).slice(0,3);
 modal('Daily brief','Rule-based summary / Sep 24',`<div class="note">${money(s.total)} is outstanding across ${s.counts[0]} invoices. ${s.urgent} high-priority items need a decision.</div><h3>Next up</h3>`+
 first.map(r=>btn('open'+r.id,`<span>${r.name}</span><small>${nextStep(r)}</small>`,'result')).join('')+
 `<p>${first.length?'':'No immediate actions. '}${s.counts[1]} SDK reviews, ${s.counts[2]} ISP requests and ${s.counts[3]} sales checks remain open.</p><p>${s.open.filter(r=>r.wait||r.escalated).length} invoices are waiting for follow-up or Finance review.</p>`+btn('run','Run daily check','primary wide'));
}
function guide(){
 modal('Demo guide','Independent case study',`<p>Explore a fictional workday based on the public <a target="_blank" rel="noopener" href="https://www.joinmassive.com/careers/business-operations-associate">Massive operations role</a>.</p>
 <h3>1. Catch duplicate reminders</h3><p>Run the daily check twice. The second pass creates zero new drafts. Vale Metric has disputed its invoice, so it stays on hold.</p>
 <h3>2. Close the loop</h3><p>Review Orbit Atlas. Open Review sample reply. Catch the incorrect AI suggestion and log a promise. Reopen the invoice and simulate a confirmed payment. The balance falls by $6,480. Check Activity log for the history.</p>
 <h3>3. Challenge the lowest quote</h3><p>Open Germany in ISP capacity. The cheapest supplier misses the delivery deadline. Compare the eligible quotes.</p>
 <div class="note">All data and rules are fictional. Templates and summaries run locally. The AI example is scripted. No live AI, emails, payments or purchases. Use Reset demo to start over.</div>${btn('run','Run daily check','primary wide')}`);
}
function exportCSV(){
 const data=view===5?[['Step','ID','Account','Action','Owner'],...db.log.map(l=>[l.step,l.ref,l.name,l.action,l.owner])]:
 [['ID','Account','Workstream','Owner','Status','Action or outcome','Open USD','IP request','Due date','Priority'],...list().map(r=>[r.id,r.name,kinds[r.kind],r.owner,r.done?'Closed':r.escalated?'Routed':r.wait||r.dispute?'On hold':'Open',nextStep(r),r.done?0:r.amount||0,r.qty||'',r.age?dateAt(-r.age)+' 2026':'',['High','Medium','Low'][r.priority]])];
 const text=data.map(row=>row.map(cell=>`"${String(cell).replaceAll('"','""')}"`).join(',')).join('\r\n');
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([text],{type:'text/csv;charset=utf-8'}));a.download='relay-'+pages[view].toLowerCase().replaceAll(' ','-')+'.csv';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1500);
}
function go(i){
 panel.close();view=i;filter='Open';search='';draw();window.scrollTo(0,0);
}
document.addEventListener('click',e=>{
 const a=e.target.closest('[data-a]')?.dataset.a;
 if(a==='menu'){document.body.classList.toggle('expanded');return}
 if(!e.target.closest('#rail')||a)document.body.classList.remove('expanded');
 if(!a)return;
 if(a.startsWith('go'))return go(Number(a.slice(2)));
 if(a.startsWith('open'))return detail(db.records.find(r=>r.id===a.slice(4)));
 switch(a){
   case 'close':panel.close();return;
   case 'run':return report();
   case 'guide':return guide();
   case 'brief':return brief();
   case 'export':return exportCSV();
   case 'urgent':filter='High priority';search='';draw();document.querySelector('.queue').scrollIntoView();return;
   case 'reset':return modal('Reset demo?','Local data','<p>Restore the 12 original records and clear this browser’s demo activity.</p>'+btn('restore','Reset demo','primary wide'));
   case 'restore':db=sample();range=14;save();go(0);notify('Original records restored');return;
   case 'reply':return modal('Would you close this invoice?', 'AI review exercise / Scripted example', `<h3>Sample customer reply</h3><p>“Our finance team approved the payment today. We expect to transfer the funds on September 26.”</p><div class="note"><strong>Simulated AI suggestion</strong><p>Mark ${selected.id} as paid and close the balance.</p></div><p>Which action is supported by the evidence?</p>${btn('promise','Log promise and recheck Sep 26','primary wide')}${btn('challenge','Accept suggestion','wide')}<p id="feedback" role="status"></p>`);
   case 'challenge': $('feedback').textContent='Payment approval is not proof of receipt. The balance stays open until Finance confirms the transfer.';return;
   case 'pay':return modal('Record payment?',selected.id,`<p>Confirm that Finance matched the full ${money(selected.amount)} payment for ${selected.name} in this simulation. This closes the invoice and stops reminders.</p>${btn('paid','Confirm payment','primary wide')}${btn('open'+selected.id,'Back to invoice','wide')}`);
 }
 const val=a==='select'?Number(document.querySelector('[name=quote]:checked').value):$('draft')?.value;
 if(a==='approve'&&!val.trim()){$('draft').setCustomValidity('Enter a reminder first');$('draft').reportValidity();return}
 if(apply(db,selected,a,val)){save();panel.close();draw();notify(db.log[0].action)}
});
document.addEventListener('change',e=>{
 const t=e.target;
 if(t.id==='filter'){filter=t.value;rows()}
 if(t.id==='range'){range=t.value.includes('14')?14:7;$('history').innerHTML=chart(summary(db))}
 if(t.dataset.index!==undefined){
   apply(db,selected,'check',Number(t.dataset.index));save();draw();
   panel.querySelector('[data-a=sign]').disabled=!selected.checks.every(Boolean);
 }
});
document.addEventListener('input',e=>{
 if(e.target.id==='draft'&&selected){e.target.setCustomValidity('');selected.draft=e.target.value;save()}
 if(e.target.id==='query'){search=e.target.value;rows()}
});
document.addEventListener('keydown',e=>{if(e.key==='Escape')document.body.classList.remove('expanded')});
draw();

