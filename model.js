const DEFAULTS = {
  price:1200000, ptype:'new', address:'', stateSel:'auto', dutyMode:'auto', dutiable:600000, stampManual:22000, otherPurchase:2500, grant:0,
  lvr:80, lmi:0, rate:7, ioYears:5, termYears:30, loanSetup:800, loanFees:0,
  growth:6, infl:3.5, weeklyRent:1200, vacancyWeeks:2, landMonths:4, buildMonths:10, tenantMonths:1, landPrice:400000, lettingWeeks:1.1, relet:3,
  mgmtPct:7.7, insurance:1800, strata:0, council:1800, water:800, maint:1000, other:0, landValue:400000,
  taxRate:37, medicare:2, bcYears:5, div40First:13950, div40Decline:37.5, div43:13500,
  drawMode:'auto', stages:[], exitYear:10, sellCostPct:2.5, cgtMethod:'discount', saleRate:47, cgtDiscount:50
};
function qldDuty(v){
  const c=x=>Math.ceil(x/100);
  if(v<=5000) return 0;
  if(v<=75000) return 1.5*c(v-5000);
  if(v<=540000) return 1050+3.5*c(v-75000);
  if(v<=1000000) return 17325+4.5*c(v-540000);
  return 38025+5.75*c(v-1000000);
}
function qldLandTax(v){
  if(v<600000) return 0;
  if(v<1000000) return 500+0.01*(v-600000);
  if(v<3000000) return 4500+0.0165*(v-1000000);
  if(v<5000000) return 37500+0.0125*(v-3000000);
  if(v<10000000) return 62500+0.0175*(v-5000000);
  return 150000+0.0225*(v-10000000);
}
const STATES={
 NSW:{name:'New South Wales',duty:'NSW general transfer duty (2026-27), with premium duty above $3,870,000 for residential land.',lt:'NSW land tax: nothing below $1,075,000 (frozen threshold), then $100 plus 1.6%, and 2% above $6,571,000. It uses a 3-year average of land values.'},
 VIC:{name:'Victoria',duty:'Victorian land transfer duty at the general (non principal place of residence) rates. Confirm the table with the State Revenue Office before you rely on it.',lt:'Victorian land tax starts at $50,000 of total taxable land value for individuals. Absentee owner and trust surcharges are not included.'},
 QLD:{name:'Queensland',duty:'Queensland general (investor) transfer duty rates, with no home concession.',lt:'Queensland land tax: nothing under $600,000 for individuals (2026-27 rates). Companies and trusts start at $350,000.'},
 SA:{name:'South Australia',duty:'South Australian stamp duty on conveyances.',lt:'South Australian land tax: nothing up to $936,000 for 2026-27 (the threshold is indexed every year). Trusts start at $25,000.'},
 WA:{name:'Western Australia',duty:'Western Australian general transfer duty. The first-home and concessional rates do not apply to an investment.',lt:'Western Australian land tax starts above $300,000. Metropolitan region improvement tax (0.14% above $300,000 in the Perth region) is not included.'},
 TAS:{name:'Tasmania',duty:'Tasmanian property transfer duty.',lt:'Tasmanian land tax starts at $125,000 of land value (2025-26 scale, check 2026-27 on your assessment).'},
 ACT:{name:'Australian Capital Territory',duty:'ACT conveyance duty at the investor (not eligible owner occupier) rates.',lt:'ACT land tax on a rental is a fixed charge of $1,778 plus a valuation charge on average unimproved value, from the first dollar. General rates are separate: enter them as council rates.'},
 NT:{name:'Northern Territory',duty:'Northern Territory stamp duty formula, the same for all buyers. A house and land package exemption can apply to some new builds and is not included.',lt:'The Northern Territory does not charge land tax.'}
};
function stateFromPostcode(p){
  if((p>=800&&p<=999)) return 'NT';
  if((p>=200&&p<=299)||(p>=2600&&p<=2618)||(p>=2900&&p<=2920)) return 'ACT';
  if((p>=1000&&p<=1999)||(p>=2000&&p<=2599)||(p>=2619&&p<=2899)||(p>=2921&&p<=2999)) return 'NSW';
  if((p>=3000&&p<=3999)||(p>=8000&&p<=8999)) return 'VIC';
  if((p>=4000&&p<=4999)||(p>=9000&&p<=9999)) return 'QLD';
  if(p>=5000&&p<=5999) return 'SA';
  if((p>=6000&&p<=6797)||(p>=6800&&p<=6999)) return 'WA';
  if(p>=7000&&p<=7999) return 'TAS';
  return null;
}
function detectState(i){
  const a=(i.address||'').trim(), sel=i.stateSel||'auto';
  if(sel!=='auto') return {state:sel, how:'chosen', note:null};
  if(!a) return {state:'QLD', how:'default', note:null};
  let tok=null;
  const up=a.match(/\b(NSW|VIC|QLD|TAS|ACT|SA|WA|NT)\b/);
  if(up) tok=up[1];
  else {
    const low=a.toLowerCase();
    const names=[['new south wales','NSW'],['northern territory','NT'],['australian capital territory','ACT'],['western australia','WA'],['south australia','SA'],['queensland','QLD'],['victoria','VIC'],['tasmania','TAS'],['nsw','NSW'],['qld','QLD'],['vic','VIC'],['tas','TAS']];
    for(const [n,s] of names) if(new RegExp('\\b'+n+'\\b').test(low)){tok=s;break;}
    if(!tok){const m=low.match(/\b(act|sa|wa|nt)\s*\d{4}\b/); if(m) tok=m[1].toUpperCase();}
  }
  let pc=null, m2=a.match(/\b(\d{4})\s*$/);
  if(!m2 && tok){ const r=new RegExp('\\b'+tok+'\\b\\s*,?\\s*(\\d{4})\\b','i'); m2=a.match(r); }
  if(m2) pc=parseInt(m2[1],10);
  const ps=pc!=null?stateFromPostcode(pc):null;
  if(tok&&ps&&tok!==ps) return {state:tok, how:'text', note:`The address says ${tok} but postcode ${pc} belongs to ${ps}. Using ${tok}. Pick the state yourself if that is wrong.`};
  if(tok) return {state:tok, how:'text', pc};
  if(ps) return {state:ps, how:'postcode', pc};
  return {state:'QLD', how:'unknown', note:'No state or postcode found in the address, so Queensland is used. Add a postcode or pick a state.'};
}
function stateDuty(s,v){
  const c=x=>Math.ceil(x/100);
  if(!(v>0)) return 0;
  switch(s){
  case 'NSW':
    if(v<=18000) return Math.max(20,1.25*c(v));
    if(v<=38000) return 225+1.5*c(v-18000);
    if(v<=103000) return 525+1.75*c(v-38000);
    if(v<=387000) return 1662+3.5*c(v-103000);
    if(v<=1290000) return 11602+4.5*c(v-387000);
    if(v<=3870000) return 52237+5.5*c(v-1290000);
    return 194137+7*c(v-3870000);
  case 'VIC':
    if(v<=25000) return 0.014*v;
    if(v<=130000) return 350+0.024*(v-25000);
    if(v<=960000) return 2870+0.06*(v-130000);
    if(v<=2000000) return 0.055*v;
    return 110000+0.065*(v-2000000);
  case 'QLD': return qldDuty(v);
  case 'SA':
    if(v<=12000) return c(v);
    if(v<=30000) return 120+2*c(v-12000);
    if(v<=50000) return 480+3*c(v-30000);
    if(v<=100000) return 1080+3.5*c(v-50000);
    if(v<=200000) return 2830+4*c(v-100000);
    if(v<=250000) return 6830+4.25*c(v-200000);
    if(v<=300000) return 8955+4.75*c(v-250000);
    if(v<=500000) return 11330+5*c(v-300000);
    return 21330+5.5*c(v-500000);
  case 'WA':
    if(v<=120000) return 1.9*c(v);
    if(v<=150000) return 2280+2.85*c(v-120000);
    if(v<=360000) return 3135+3.8*c(v-150000);
    if(v<=725000) return 11115+4.75*c(v-360000);
    return 28453+5.15*c(v-725000);
  case 'TAS':
    if(v<=3000) return 50;
    if(v<=25000) return 50+1.75*c(v-3000);
    if(v<=75000) return 435+2.25*c(v-25000);
    if(v<=200000) return 1560+3.5*c(v-75000);
    if(v<=375000) return 5935+4*c(v-200000);
    if(v<=725000) return 12935+4.25*c(v-375000);
    return 27810+4.5*c(v-725000);
  case 'ACT':
    if(v<=200000) return 1.2*c(v);
    if(v<=300000) return 2400+2.2*c(v-200000);
    if(v<=500000) return 4600+3.4*c(v-300000);
    if(v<=750000) return 11400+4.32*c(v-500000);
    if(v<=1000000) return 22200+5.9*c(v-750000);
    if(v<=1455000) return 36950+6.4*c(v-1000000);
    return 4.54*c(v);
  case 'NT': {
    if(v<=525000){const V=v/1000; return 0.06571441*V*V+15*V;}
    if(v<3000000) return 0.0495*v;
    if(v<5000000) return 0.0575*v;
    return 0.0595*v;
  }}
  return 0;
}
function stateLandTax(s,v){
  if(!(v>0)) return 0;
  switch(s){
  case 'NSW':
    if(v<=1075000) return 0;
    if(v<=6571000) return 100+0.016*(v-1075000);
    return 88036+0.02*(v-6571000);
  case 'VIC':
    if(v<50000) return 0;
    if(v<100000) return 500;
    if(v<300000) return 975;
    if(v<600000) return 1350+0.003*(v-300000);
    if(v<1000000) return 2250+0.006*(v-600000);
    if(v<1800000) return 4650+0.009*(v-1000000);
    if(v<3000000) return 11850+0.0165*(v-1800000);
    return 31650+0.0265*(v-3000000);
  case 'QLD': return qldLandTax(v);
  case 'SA':
    if(v<=936000) return 0;
    if(v<=1504000) return 0.005*(v-936000);
    if(v<=2188000) return 2840+0.01*(v-1504000);
    if(v<=3504000) return 9680+0.02*(v-2188000);
    return 36000+0.024*(v-3504000);
  case 'WA':
    if(v<=300000) return 0;
    if(v<=420000) return 300;
    if(v<=1000000) return 300+0.0025*(v-420000);
    if(v<=1800000) return 1750+0.009*(v-1000000);
    if(v<=5000000) return 8950+0.018*(v-1800000);
    if(v<=11000000) return 66550+0.02*(v-5000000);
    return 186550+0.0267*(v-11000000);
  case 'TAS':
    if(v<125000) return 0;
    if(v<500000) return 50+0.0045*(v-125000);
    return 1737.5+0.015*(v-500000);
  case 'ACT': {
    let ch;
    if(v<=150000) ch=0.0054*v;
    else if(v<=275000) ch=810+0.0064*(v-150000);
    else if(v<=1000000) ch=1610+0.0124*(v-275000);
    else if(v<=2000000) ch=10600+0.0125*(v-1000000);
    else ch=23100+0.0126*(v-2000000);
    return 1778+ch;
  }
  case 'NT': return 0;
  }
  return 0;
}
// Typical progress payment stages: [position through the build, share of the build contract]
const STAGES=[[0,0.05],[0.2,0.15],[0.4,0.20],[0.6,0.25],[0.8,0.20],[1,0.15]];
const STAGE_NAMES=['Deposit','Base / slab','Frame','Lock-up','Fixing','Completion'];
// Typical schedule as editable rows: month counted from settlement, pct = % of the build contract
function autoStages(L,B){
  return STAGES.map(([f,p],ix)=>({name:STAGE_NAMES[ix],month:L+1+Math.round(f*(Math.max(B,1)-1)),pct:Math.round(p*1000)/10}));
}
function compute(i){
  const N=15, g=i.growth/100, f=i.infl/100, t=(i.taxRate+i.medicare)/100;
  const est=i.ptype==='established';
  const st=detectState(i);
  const duty=i.dutyMode==='manual'? i.stampManual : stateDuty(st.state,i.dutiable);
  const loan0=i.price*i.lvr/100+i.lmi;
  const deposit=i.price-i.price*i.lvr/100;
  const cashRequired=deposit+duty+i.otherPurchase-i.grant;
  const bcTotal=i.loanSetup+i.lmi;
  const rows=[]; let cumDiv43=0, cumAfter=0, pool=0;
  const r=i.rate/100/12;
  // Construction phase (new builds only): land settles first, then the build is paid in stages
  const build=!est && i.buildMonths>0;
  const L=build?Math.max(0,Math.round(i.landMonths)):0, B=build?Math.round(i.buildMonths):0;
  const H=L+B;                                   // handover month: property available for rent after this
  const R=H+Math.max(0,Math.round(i.tenantMonths||0));   // rent starts after this month
  const landShare=build?Math.min(1,Math.max(0,i.landPrice/i.price)):1;
  const landDraw=loan0*landShare, buildLoan=loan0-landDraw;
  const draws={}; // month -> amount drawn at start of that month
  draws[1]=(draws[1]||0)+landDraw;
  let stageList=autoStages(L,B), customUsed=false;
  if(build && i.drawMode==='custom' && Array.isArray(i.stages) && i.stages.some(x=>(+x.pct||0)>0)){ customUsed=true; stageList=i.stages.map(x=>({name:x.name||'Stage',month:Math.min(180,Math.max(1,Math.round(+x.month||1))),pct:Math.max(0,+x.pct||0)})); }
  const pctTotal=stageList.reduce((a,x)=>a+x.pct,0);
  const stagesUsed=stageList.map(x=>({name:x.name,month:x.month,pct:x.pct/pctTotal*100})); // always adds to 100
  if(build) stagesUsed.forEach(x=>{draws[x.month]=(draws[x.month]||0)+buildLoan*x.pct/100;});
  const ioM=Math.max(Math.min(i.ioYears,i.termYears)*12,H), piM=Math.max(i.termYears*12-ioM,0);
  let bal=0, pmt=0, m=0, constructionInterest=0, constructionHolding=0;
  const nStart=H>0?Math.floor(H/12)+1:1;          // first year the property is available for rent
  const n0=Math.floor(R/12)+1;
  const schedule=[];
  for(let n=1;n<=N;n++){
    let interest=0, interestDed=0, principal=0;
    for(let k=0;k<12;k++){
      m++;
      if(draws[m]) bal+=draws[m];
      const int=bal*r; interest+=int;
      if(m>H) interestDed+=int; else {constructionInterest+=int;}
      if(m<=H) schedule.push({m,bal,int,phase:m<=L?'Land only':'Building'});
      if(m>ioM && piM>0){
        if(m===ioM+1) pmt = r===0? bal/piM : bal*r/(1-Math.pow(1+r,-piM));
        const p=Math.min(pmt-int,bal); principal+=p; bal-=p;
      }
    }
    const value=i.price*Math.pow(1+g,n);
    const gf=Math.pow(1+f,n-1);
    const monthsIn=(from)=>Math.min(12,Math.max(0,12*n-Math.max(from,12*(n-1))));
    const frac=monthsIn(R)/12, occ=monthsIn(H)/12;
    const rent=i.weeklyRent*(52-i.vacancyWeeks)*frac*gf;
    const mgmt=rent*i.mgmtPct/100;
    const letting=(n>=n0 && (n-n0)%Math.max(1,i.relet)===0)? i.lettingWeeks*i.weeklyRent*gf : 0;
    const ins=i.insurance*gf*occ, strata=i.strata*gf*occ, maint=i.maint*gf*occ, other=i.other*gf*occ;
    const council=i.council*gf, water=i.water*gf, loanFees=i.loanFees;
    const landTax=stateLandTax(st.state,i.landValue*Math.pow(1+g,n));
    const expenses=mgmt+letting+ins+strata+council+water+maint+other+landTax+loanFees;
    const holdCosts=(council+water+landTax+loanFees);          // land holding costs, charged all year
    const nonDed=(interest-interestDed)+holdCosts*(1-occ);     // costs paid before the property is available for rent
    const expensesDed=expenses-holdCosts*(1-occ);
    constructionHolding+=nonDed;
    const repayment=interest+principal;
    const pretax=rent-repayment-expenses;
    const bc = (n>=nStart && n<nStart+i.bcYears) ? bcTotal/i.bcYears : 0;
    const k=n-nStart+1;
        const d40=k>=1? i.div40First*Math.pow(1-i.div40Decline/100,k-1)*(k===1?occ:1) : 0;
    const d43=k>=1? i.div43*(k===1?occ:1) : 0; cumDiv43+=d43;
    const totalDed=interestDed+expensesDed+bc+d40+d43;
    const nett=totalDed-rent;
    let taxCredit;
    if(!est) taxCredit=nett*t;
    else if(nett>0){ pool+=nett; taxCredit=0; }
    else { const profit=-nett, off=Math.min(pool,profit); pool-=off; taxCredit=-(profit-off)*t; }
    const after=pretax+taxCredit;
    cumAfter+=after;
    rows.push({n,value,loan:bal,equity:value-bal,lvr:bal/value*100,cumAfter,cashOnCash:after/cashRequired*100,pool,
      rent,repayment,interest,interestDed,nonDed,occ,principal,expenses,expensesDed,mgmt,letting,ins,strata,council,water,maint,other,landTax,loanFees,
      pretax,bc,d40,d43,totalDed,nett,taxCredit,after,weekly:after/52,cumDiv43});
  }
  const X=Math.min(Math.max(Math.round(i.exitYear),1),N), x=rows[X-1];
  const sale=x.value, sellCosts=sale*i.sellCostPct/100;
  const method=est?'index':i.cgtMethod;
  const baseCost=i.price+duty+i.otherPurchase;
  let gain, taxable, cgt;
  if(method==='discount'){
    gain=sale-sellCosts-(baseCost-x.cumDiv43);
    taxable=Math.max(0,gain-x.pool)*(1-i.cgtDiscount/100);
    cgt=taxable*i.saleRate/100;
  } else {
    gain=sale-sellCosts-(baseCost*Math.pow(1+f,X)-x.cumDiv43);
    taxable=Math.max(0,gain-x.pool);
    cgt=taxable*Math.max(i.saleRate,30)/100;
  }
  const netProceeds=sale-sellCosts-x.loan-cgt;
  const flows=[-cashRequired]; for(let n=1;n<=X;n++) flows.push(rows[n-1].after);
  flows[X]+=netProceeds;
  const totalProfit=flows.reduce((a,b)=>a+b,0);
  const npv=rate=>flows.reduce((a,c,k)=>a+c/Math.pow(1+rate,k),0);
  let lo=-0.99, hi=5, irr=null;
  if(npv(lo)*npv(hi)<0){ for(let k=0;k<200;k++){const mid=(lo+hi)/2; if(npv(lo)*npv(mid)<=0) hi=mid; else lo=mid;} irr=(lo+hi)/2; }
    const firstPre=rows.find(r=>r.pretax>=0), firstAfter=rows.find(r=>r.after>=0);
  return {rows,loan0,deposit,duty,st,construction:{on:build,L,B,H,R,landDraw,buildLoan,interest:constructionInterest,holding:constructionHolding,schedule,stages:stagesUsed,pctTotal,custom:customUsed},cashRequired,cashToHandover:cashRequired+constructionHolding,bcTotal,
    grossYield:i.weeklyRent*52/i.price*100, netYield:(()=>{const f=rows[Math.min(14,Math.ceil(R/12))];return (f.rent-f.expenses)/i.price*100;})(),
    breakEvenPre:firstPre?firstPre.n:null, breakEvenAfter:firstAfter?firstAfter.n:null,
    exit:{year:X,sale,sellCosts,gain,taxable,cgt,method,netProceeds,totalProfit,irr,multiple:totalProfit/cashRequired}};
}
if(typeof module!=='undefined') module.exports={DEFAULTS,compute,qldDuty,qldLandTax,stateDuty,stateLandTax,detectState,STATES,autoStages};
