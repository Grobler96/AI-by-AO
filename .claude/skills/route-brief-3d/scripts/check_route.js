#!/usr/bin/env node
/* check_route.js site.json [out_prefix]
   Builds the route for both vehicle classes from a site config, prints sanity checks, and writes <prefix>_<kind>.json poses
   (every 4th pose) for overlay.py. Exit code 1 if a check fails. */
const fs=require('fs'), path=require('path');
const G=require('./georef.js'), C=require('./route_core.js');
const cfgPath=process.argv[2]; if(!cfgPath){console.error('usage: check_route.js site.json [out_prefix]');process.exit(2);}
const prefix=process.argv[3]||'poses';
const g=G.buildSite(JSON.parse(fs.readFileSync(cfgPath,'utf8')));
let bad=0;
for(const id of Object.keys(C.KINDS)){
  const R=C.buildRoute(C.KINDS[id],g.site), TL=C.simulate(R);
  const rev=R.poses.filter(p=>p.dir<0), fwd=R.poses.filter(p=>p.dir>0);
  const last=rev[rev.length-1], end=C.poseAt(R,R.sMax);
  const alignErr=Math.abs(((end.th-Math.PI/2)%(2*Math.PI)+3*Math.PI)%(2*Math.PI)-Math.PI); // trailer should face away from the dock (+z)
  const xErr=Math.abs(last.tx-R.bx);
  const straightRun=(()=>{let n=0; for(let i=rev.length-1;i>0&&Math.abs(rev[i].th-rev[i-1].th)<1e-4;i--) n++; return n*C.DS;})();
  const minTurnR=(()=>{let m=1e9; for(let i=4;i<fwd.length-4;i+=4){const d=(fwd[i+4].ph-fwd[i-4].ph); const L=fwd[i+4].s-fwd[i-4].s; if(Math.abs(d)>1e-3) m=Math.min(m,Math.abs(L/d));} return m;})();
  const checks=[
    ['reverse ends on the bay centre line (tail within 0.3 m)', xErr<0.3, xErr.toFixed(2)+' m'],
    ['trailer square to the dock at the end (within 3 degrees)', alignErr<0.052, (alignErr*57.3).toFixed(1)+'°'],
    ['final straight run at least 10 m', straightRun>=10, straightRun.toFixed(1)+' m'],
    ['tightest forward turn radius at least 5 m', minTurnR>=5, minTurnR.toFixed(1)+' m'],
    ['required marks present', ['arcRoad','gate','cross','yardArc','uturn','fwdEnd'].every(k=>typeof R.mark[k]==='number'), '']
  ];
  console.log('\n== '+id+'  duration '+TL.dur.toFixed(0)+' s, route '+R.sMax.toFixed(0)+' m, steps at '+TL.stepT.map(x=>x.toFixed(0)).join(', ')+' s');
  checks.forEach(c=>{console.log((c[1]?'  ok   ':'  FAIL ')+c[0]+(c[2]?'  ['+c[2]+']':'')); if(!c[1]) bad++;});
  fs.writeFileSync(prefix+'_'+id+'.json',JSON.stringify(R.poses.filter((p,i)=>i%4==0).map(p=>[p.x,p.z,p.ph,p.dir,p.tx,p.tz,p.th])));
}
console.log('\nwrote '+prefix+'_<kind>.json. Next: overlay.py to see the route on the source image.');
process.exit(bad?1:0);
