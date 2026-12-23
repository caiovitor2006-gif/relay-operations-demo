
const test=require('node:test');
const assert=require('node:assert/strict');
const {sample,summary,runCheck,apply,cost,eligible,nextStep}=require('./dist/model.js');

test('Dashboard totals match the records',()=>{
 const s=summary(sample());
 assert.deepEqual(s.counts,[5,3,2,2]);
 assert.equal(s.total,18240);
 assert.equal(s.qty,7000);
 assert.equal(s.urgent,4);
});
test('Repeated checks skip disputed invoices and preserve edits',()=>{
 const db=sample(), [r,,,dispute]=db.records;
 assert.match(runCheck(db),/^4 new drafts/);
 r.draft='Reviewed by operator';
 assert.match(runCheck(db),/^0 new drafts · 4 already prepared · 1 on hold/);
 assert.equal(r.draft,'Reviewed by operator');
 assert.equal(dispute.draft,undefined);
 assert.equal(apply(db,dispute,'approve','test'),false);
 assert.ok(apply(db,dispute,'route'));
 assert.equal(dispute.owner,'Finance');
 assert.equal(summary(db).total,18240);
 assert.equal(apply(db,dispute,'route'),false);
});
test('A promise pauses reminders without reducing the outstanding amount',()=>{
 const db=sample(),r=db.records[0];
 runCheck(db);
 assert.ok(apply(db,r,'promise'));
 assert.equal(summary(db).total,18240);
 assert.match(nextStep(r),/Sep 26/);
 assert.match(runCheck(db),/2 on hold/);
 assert.equal(r.draft,undefined);
 assert.ok(apply(db,r,'paid'));
 assert.equal(summary(db).total,11760);
 assert.equal(apply(db,r,'paid'),false);
 assert.match(runCheck(db),/^0 new drafts/);
});
test('Blank drafts cannot be approved and approved drafts are held',()=>{
 const db=sample(),r=db.records[0];
 assert.equal(apply(db,r,'approve','  '),false);
 assert.ok(apply(db,r,'approve','Local review'));
 assert.equal(r.approved,'Local review');
 runCheck(db);
 assert.equal(r.draft,undefined);
});
test('SDK approval requires all four checks',()=>{
 const db=sample(),r=db.records[1];
 assert.equal(apply(db,r,'sign'),false);
 assert.ok(apply(db,r,'check',2));
 assert.ok(apply(db,r,'sign'));
 assert.match(nextStep(r),/Oct 24/);
});
test('An offer that misses the deadline cannot be chosen',()=>{
 const db=sample(),r=db.records[2];
 assert.equal(eligible(r,0),false);
 assert.equal(apply(db,r,'select',0),false);
 assert.equal(cost(r,1),2100);
 assert.ok(apply(db,r,'select',1));
 assert.equal(summary(db).qty,2000);
});
test('Sales correction is recorded once',()=>{
 const db=sample(),r=db.records[4];
 assert.ok(apply(db,r,'fix'));
 assert.equal(r.current,'$2,000');
 assert.equal(apply(db,r,'fix'),false);
 assert.equal(db.log.length,1);
});

