const test=require('node:test');
const assert=require('node:assert/strict');
const {initial,transition,quote,supply,best,demand,forecast,residential,invoice,ready,current,matchesReceipt}=require('./dist/v2/model.js');

function run(s,...steps){
  for(const item of steps){
    const [action,value]=Array.isArray(item)?item:[item];
    assert.equal(transition(s,action,value),true,`Failed at ${action}`);
  }
  return s;
}
function reject(s,action,value){
  const before=JSON.stringify(s);
  assert.equal(transition(s,action,value),false,action);
  assert.equal(JSON.stringify(s),before);
}
const procure=['order','delivery','replace'];
const partner=['hold','patch',['check',0],['check',1],['check',2],'release'];
const bill=['launch',['credit',2000],'issue','promise',['settle','TX-918']];
test('The reserve is part of the gap, never added twice',()=>{
  const s=initial();
  assert.equal(demand(s),62000);
  assert.equal(supply(s).gap,12000);
  assert.equal(current(s),1);
});
test('Possible deals change the outlook without inflating the approved order',()=>{
  const s=initial();
  assert.equal(forecast(s,0,'Maximum'),47000);
  assert.equal(forecast(s,14,'Weighted'),62000);
  assert.equal(forecast(s,30,'Weighted'),65000);
  assert.equal(forecast(s,60,'Weighted'),69000);
  assert.equal(forecast(s,90,'Weighted'),72000);
  assert.equal(forecast(s,90,'Maximum'),84000);
  assert.equal(forecast(s,90,'Signed'),62000);
  assert.equal(quote(s).need,12000);
});
test('Choose by usable delivery and deadline, not unit price alone',()=>{
  const s=initial();
  assert.equal(best(s),1);
  assert.equal(quote(s,0).monthly,5250);
  assert.equal(quote(s,1).monthly,5125);
  assert.ok(quote(s,2).monthly<quote(s,1).monthly);
  reject(s,'quote',2);
  reject(s,'quote',5);
  reject(s,'reserve',-1);
});
test('Unverified delivery stays outside the available pool',()=>{
  const s=run(initial(),'order');
  assert.equal(supply(s).available,50000);
  reject(s,'reserve',3000);
  reject(s,'quote',0);
  reject(s,'order');
  run(s,'delivery');
  assert.equal(supply(s).gap,200);
  reject(s,'hold');
  run(s,'replace');
  assert.equal(supply(s).available,62000);
  assert.equal(quote(s).monthly,5125);
  reject(s,'replace');
});
test('An observed device is not automatically eligible',()=>{
  const s=run(initial(),...procure);
  assert.equal(residential(s).lost,138800);
  assert.equal(residential(s).gap,118000);
  run(s,'hold','patch');
  assert.equal(residential(s).observed,173400);
  assert.equal(residential(s).counted,0);
  reject(s,'release');
  reject(s,'launch');
  run(s,['check',0],['check',1],['check',2],['check',2]);
  reject(s,'release');
  run(s,['check',2],'release');
  assert.equal(residential(s).available,415400);
  assert.equal(ready(s),true);
  reject(s,'check',1);
});
test('The shared launch depends on both completed reviews',()=>{
  const s=initial();
  for(const action of ['hold','release','launch','issue','settle'])reject(s,action);
  run(s,...procure);
  reject(s,'launch');
  run(s,...partner,'launch');
  assert.ok(s.history.some(e=>e.date==='Oct 30'));
  reject(s,'launch');
});
test('Rollover covers exactly the correct usage band',()=>{
  const v=invoice();
  assert.equal(v.usage,11500);
  assert.equal(v.original,61500);
  assert.equal(v.corrected,57000);
  assert.equal(v.unused,500);
  assert.equal(v.variance,4500);
  assert.equal(invoice(9000).variance,0);
  assert.equal(invoice(12000).over,0);
  assert.equal(invoice(12500).corrected,58500);
});
test('Unsupported credits never release the invoice',()=>{
  const s=run(initial(),...procure,...partner,'launch');
  for(const value of [0,1500,2001,NaN])reject(s,'credit',value);
  reject(s,'issue');
  run(s,['credit',2000]);
  reject(s,'credit',2000);
});
test('A promise or a receipt with the same amount cannot close the wrong invoice',()=>{
  const s=run(initial(),...procure,...partner,...bill.slice(0,3));
  reject(s,'settle','TX-918');
  run(s,'promise');
  for(const tx of ['TX-917','TX-919','',undefined]){
    assert.equal(matchesReceipt(tx),false);
    reject(s,'settle',tx);
  }
  run(s,['settle','TX-918']);
  reject(s,'settle','TX-918');
  assert.equal(current(s),4);
  assert.equal(s.history.length,17);
  assert.equal(s.history.filter(e=>e.date==='Oct 30').length,1);
});
for(const reserve of [3000,5000,7000]){
  for(const vendor of [0,1]){
    test(`Full workflow with reserve ${reserve}, quote ${vendor+1} and reload`,()=>{
      const s=initial();
      if(reserve!==s.reserve)run(s,['reserve',reserve]);
      if(vendor!==s.quote)run(s,['quote',vendor]);
      assert.equal(quote(s).quantity%100,0);
      assert.ok(quote(s).expected>=quote(s).need);
      run(s,...procure,...partner);
      const restored=JSON.parse(JSON.stringify(s));
      run(restored,...bill);
      assert.equal(current(restored),4);
      assert.equal(supply(restored).gap,0);
      assert.equal(restored.history.at(0).step,restored.history.length);
    });
  }
}

test('Every view renders throughout the case, including corrected and settled invoices',()=>{
  const fs=require('node:fs');
  const vm=require('node:vm');
  const elements={};
  const context=vm.createContext({
    document:{
      getElementById(id){return elements[id]??={innerHTML:''}},
      addEventListener(){}
    },
    localStorage:{getItem(){return null}}
  });
  const render=vm.runInContext(['model.js','app.js'].map(file=>
    fs.readFileSync(`${__dirname}/dist/v2/${file}`,'utf8')).join('\n')+
    '\n(state,page)=>{s=state;view=page;draw();return $("main").innerHTML}',context);
  const s=initial();
  for(const item of [null,...procure,...partner,...bill]){
    if(item)run(s,item);
    for(let page=0;page<=4;page++){
      const html=render(s,page);
      assert.match(html,/<h1>/);
      assert.doesNotMatch(html,/undefined|NaN/);
      if(page===3&&s.bill>=2){
        assert.match(html,/Excluded overcharge/);
        assert.match(html,/\$4,500/);
        assert.match(html,/\$57,000/);
      }
      if(page===3&&s.bill===5)assert.match(html,/Case closed/);
    }
  }
});
