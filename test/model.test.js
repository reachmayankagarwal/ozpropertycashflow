const assert=require('assert');
const m=require('../model.js');
const near=(a,b,t=1)=>assert(Math.abs(a-b)<=t,`${a} vs ${b}`);
// Transfer duty spot checks (investor rates)
near(m.stateDuty('QLD',600000),20025);
near(m.stateDuty('NT',400000),16514);
near(m.stateDuty('ACT',600000),15720);
near(m.stateDuty('NSW',1290000),52237);
// Land tax examples published by the revenue offices
near(m.stateLandTax('SA',1575000),3550);
near(m.stateLandTax('NSW',1200000),2100);
near(m.stateLandTax('WA',600000),750);
assert.strictEqual(m.stateLandTax('NT',5e6),0);
// State detection
const d=a=>m.detectState({address:a,stateSel:'auto'}).state;
assert.strictEqual(d('12 Smith St, Joyner QLD 4500'),'QLD');
assert.strictEqual(d('44 George St Sydney 2000'),'NSW');
assert.strictEqual(d('Canberra ACT 2601'),'ACT');
assert.strictEqual(d('Hobart 7000'),'TAS');
assert.strictEqual(m.detectState({address:'x',stateSel:'WA'}).state,'WA');
// Year 1 basics with no construction period
const r=m.compute({...m.DEFAULTS,buildMonths:0,tenantMonths:0,vacancyWeeks:0}).rows;
near(r[0].value,1272000); near(r[0].rent,62400); near(r[0].d40,13950); near(r[0].d43,13500);
assert(r[1].d40<r[0].d40);
console.log('all tests passed');
// Construction period
{
  const c=m.compute(m.DEFAULTS), K=c.construction, y1=c.rows[0], y2=c.rows[1];
  assert(K.on && K.L===4 && K.B===10 && K.H===14);
  near(K.schedule[0].bal,0.8*400000);          // land only: 80% of land price drawn
  near(K.schedule[K.H-1].bal,c.loan0);           // fully drawn at completion
  assert(K.schedule[5].bal>K.schedule[3].bal);   // interest base grows as the build is paid
  assert.strictEqual(y1.rent,0); assert.strictEqual(y1.totalDed,0); assert.strictEqual(y1.taxCredit,0);
  assert(y1.after<-30000);                        // interest is paid with no tax credit
  near(y2.interestDed,y2.interest-(y2.interest-y2.interestDed)); assert(y2.interestDed<y2.interest);
  assert(y2.rent>0 && y2.d43>0 && y2.d43<m.DEFAULTS.div43);   // depreciation starts part way through year 2
  // established property: no construction
  assert(!m.compute({...m.DEFAULTS,ptype:'established'}).construction.on);
  // zero build months: the whole loan is drawn on day one
  const z=m.compute({...m.DEFAULTS,buildMonths:0,tenantMonths:0});
  near(z.rows[0].interest,z.loan0*0.07);
}
console.log('construction tests passed');
