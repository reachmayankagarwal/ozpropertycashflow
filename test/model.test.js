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
// Original spreadsheet reconciles (with the sheet's Div 40 alignment)
const r=m.compute({...m.ORIGINAL,sheetDiv40:true}).rows;
near(r[0].value,1380000); near(r[0].weekly,57,1); near(r[9].after,9121);
console.log('all tests passed');
