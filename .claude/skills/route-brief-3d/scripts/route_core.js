/* route_core.js: pure route + timeline maths for an HGV delivery brief.
   Works in Node (module.exports) and inline in a page (window.RouteCore).
   Coordinates are the MODEL FRAME: x along the dock face, z away from the dock (yard is +z), y up in the 3D scene.
   Heading angle h means direction (cos h, sin h) in (x,z). Increasing h turns clockwise seen from above (z is south).
   site = { dockZ, bayX:[...], freeBay, approach:[[x,z,speed,filletR,tag]...], zE, xU, tailGap? }
   Required approach tags: 'arcRoad' (start of the turn into the site road), 'gate' (stop point of the vehicle's reference point
   before the barrier), 'cross' (a point after the gate, used to start the "slow" step), 'yardArc' (yard entry).
   Optional tags are stored in mark[tag] and mark[tag+'Pose']. */
(function(root){
'use strict';
const PI=Math.PI, DS=0.25, DT=0.04;
const clamp=(v,a,b)=>Math.min(b,Math.max(a,v)), lerp=(a,b,t)=>a+(b-a)*t;

/* UK vehicle presets. Lt: trailer axle centre to kingpin. nose: front of cab ahead of the reference point
   (artic: fifth wheel, rigid: rear axle). tailOH: rear axle to tail. wb: tractor wheelbase. Rf: default fillet radius.
   RU: radius of the turn-round. Rrev: radius of the reversing swing. */
const KINDS={
 artic:{id:'artic',Lt:9.6,cargo:13.6,front:1.3,tailOH:2.7,nose:4.6,wb:3.7,Rf:13,RU:8,Rrev:13,pallets:22,eye:[3.5,3.0,0.55],mir:[4.0,2.75,1.5]},
 rigid:{id:'rigid',Lt:0,cargo:6.4,front:4.4,tailOH:2.0,nose:6.7,wb:5.4,Rf:10,RU:6,Rrev:9,pallets:10,eye:[5.6,2.95,0.55],mir:[6.0,2.7,1.45]}
};

function buildRoute(k,site){
  const bx=site.bayX[site.freeBay-1], zEnd=site.dockZ+(site.tailGap==null?0.35:site.tailGap)+k.tailOH;
  const R=k.Rrev;
  const wrapA=a=>{while(a>PI)a-=2*PI;while(a<-PI)a+=2*PI;return a;};
  // reverse swing, relative to its start (motion direction east); curvature ramps in and out so the cab swings smoothly.
  // Theta is the angle the trailer must swing through: a quarter turn plus whatever the trailer is still out of line when the forward run ends,
  // so the trailer finishes exactly square to the dock.
  function makeArc(Theta){
    const ramp=4, kap=1/R, arcLen=Theta*R+ramp, arc=[{x:0,z:0,m:0,k:0}];
    let x=0,z=0,m=0; const n=Math.ceil(arcLen/DS), d=arcLen/n;
    for(let i=1;i<=n;i++){const sm=(i-.5)*d, kk=kap*Math.min(1,sm/ramp,(arcLen-sm)/ramp); const mm=m-kk*d/2; x+=Math.cos(mm)*d; z+=Math.sin(mm)*d; m-=kk*d; arc.push({x,z,m,k:kk});}
    return arc;
  }

  function gen(stopX){
    const A=site.approach; const pts=[]; let x=A[0][0],z=A[0][1],ph=Math.atan2(A[1][1]-A[0][1],A[1][0]-A[0][0]),s=0; const mark={};
    const push=v=>pts.push({x,z,ph,s,v,dir:1});
    push(A[0][2]);
    const line=(len,v)=>{const n=Math.max(1,Math.ceil(len/DS)),d=len/n; for(let i=0;i<n;i++){x+=Math.cos(ph)*d;z+=Math.sin(ph)*d;s+=d;push(v);}};
    const arcL=(Rr,ang,v)=>{const Ln=Rr*ang,n=Math.max(1,Math.ceil(Ln/DS)),d=Ln/n,dp=-d/Rr; for(let i=0;i<n;i++){const pm=ph+dp/2; x+=Math.cos(pm)*d;z+=Math.sin(pm)*d;ph+=dp;s+=d;push(v);}};
    const arcR=(Rr,ang,v)=>{const Ln=Rr*ang,n=Math.max(1,Math.ceil(Ln/DS)),d=Ln/n,dp=d/Rr; for(let i=0;i<n;i++){const pm=ph+dp/2; x+=Math.cos(pm)*d;z+=Math.sin(pm)*d;ph+=dp;s+=d;push(v);}};
    const wrap=a=>{while(a>PI)a-=2*PI;while(a<-PI)a+=2*PI;return a;};
    for(let i=1;i<A.length;i++){
      const P=A[i], prev=A[i-1], dl=Math.hypot(P[0]-x,P[1]-z), v=P[2];
      if(i<A.length-1){
        const N=A[i+1], h1=Math.atan2(P[1]-prev[1],P[0]-prev[0]), h2=Math.atan2(N[1]-P[1],N[0]-P[0]), dphi=wrap(h2-h1), ad=Math.abs(dphi);
        let Rr=P[3]||k.Rf, t=Rr*Math.tan(ad/2); const lim=0.45*Math.min(Math.hypot(P[0]-prev[0],P[1]-prev[1]),Math.hypot(N[0]-P[0],N[1]-P[1]));
        if(ad<1e-4) t=0; else if(t>lim){t=lim; Rr=t/Math.tan(ad/2);}
        line(Math.max(0,dl-t),v);
        if(P[4]){mark[P[4]]=s; mark[P[4]+'Pose']={x,z,ph}; if(P[4]==='gate') mark.barrier={x:x+Math.cos(ph)*(k.nose+1.2),z:z+Math.sin(ph)*(k.nose+1.2),ph};}
        if(ad>=1e-4){ if(dphi<0) arcL(Rr,ad,v); else arcR(Rr,ad,v); }
      }else{ line(dl,v); }
    }
    // turn round in the open yard (clockwise, away from the dock), then run back along the bays
    line(site.xU-x,3.6);
    arcR(k.RU,PI,3.2); mark.uturn=s;
    line(x-stopX,3.6); mark.fwdEnd=s;
    // the trailer follows the fifth wheel by pursuit (stable going forward)
    let th=pts[0].ph; pts[0].th=th;
    for(let i=1;i<pts.length;i++){const p=pts[i],d=p.s-pts[i-1].s; if(k.Lt>0) th+=Math.sin(p.ph-th)/k.Lt*d; else th=p.ph; p.th=th;}
    return {pts,mark};
  }
  // Reversing: the TRAILER AXLE follows a smooth path; the cab heading is trailer heading + atan(Lt*curvature) (steady-turn geometry).
  function reverse(F,sStart){
    const th0=F.th, a=th0+PI, ca=Math.cos(a), sa=Math.sin(a); const arc=makeArc(PI/2+wrapA(th0+PI));
    let Px=F.x-k.Lt*Math.cos(th0), Pz=F.z-k.Lt*Math.sin(th0); const out=[]; let s=sStart;
    const x0=Px,z0=Pz; let prev={x:x0,z:z0};
    const emit=(px,pz,th,kk,v)=>{
      s+=Math.hypot(px-prev.x,pz-prev.z); prev={x:px,z:pz};
      const ph=k.Lt>0?th+Math.atan(k.Lt*kk):th;
      const hx=px+k.Lt*Math.cos(th), hz=pz+k.Lt*Math.sin(th);
      out.push({x:hx,z:hz,ph,th,s,v,dir:-1,tx:px-k.tailOH*Math.cos(th),tz:pz-k.tailOH*Math.sin(th)});
    };
    for(let i=1;i<arc.length;i++){const q=arc[i]; const rx=q.x*ca-q.z*sa, rz=q.x*sa+q.z*ca; emit(x0+rx,z0+rz,th0+q.m,q.k,1.8); Px=x0+rx; Pz=z0+rz;}
    const m=arc[arc.length-1].m, md=a+m, dx=Math.cos(md), dz=Math.sin(md);
    const S=(zEnd-Pz)/dz; const n=Math.max(1,Math.ceil(Math.abs(S)/DS)), d=S/n;
    for(let i=0;i<n;i++){Px+=dx*d;Pz+=dz*d;emit(Px,Pz,th0+m,0,1.8);}
    return {out,endX:Px,endZ:Pz};
  }
  // iterate so the reverse ends exactly on the bay centre line
  let stopX=bx-R-k.Lt-2, fw, rv;
  for(let it=0;it<4;it++){fw=gen(stopX); rv=reverse(fw.pts[fw.pts.length-1],fw.pts[fw.pts.length-1].s); stopX+=bx-rv.endX;}
  const poses=fw.pts.concat(rv.out);
  poses.forEach(p=>{ if(p.tx===undefined){const px=p.x-k.Lt*Math.cos(p.th),pz=p.z-k.Lt*Math.sin(p.th); p.tx=px-k.tailOH*Math.cos(p.th); p.tz=pz-k.tailOH*Math.sin(p.th);} });
  let roll=0; poses[0].roll=0;
  for(let i=1;i<poses.length;i++){roll+=poses[i].dir*(poses[i].s-poses[i-1].s); poses[i].roll=roll;}
  for(let i=0;i<poses.length;i++){const a=poses[Math.max(0,i-2)],b=poses[Math.min(poses.length-1,i+2)],ds=b.s-a.s||1; const dphi=(b.ph-a.ph)/ds*poses[i].dir; poses[i].steer=clamp(Math.atan(k.wb*dphi),-.62,.62);}
  const sArr=Float32Array.from(poses.map(p=>p.s)), mark=fw.mark; mark.revEnd=poses[poses.length-1].s;
  const iPull=poses.findIndex(p=>p.s>mark.uturn&&p.x<bx+26); mark.pull=poses[iPull].s;
  return {k,site,poses,sArr,mark,bx,zEnd,sMax:mark.revEnd,stopX};
}
function poseAt(R,u){
  const s=R.sArr, n=s.length; if(u<=s[0]) return R.poses[0]; if(u>=s[n-1]) return R.poses[n-1];
  let lo=0,hi=n-1; while(hi-lo>1){const m=(lo+hi)>>1; if(s[m]<=u) lo=m; else hi=m;}
  const a=R.poses[lo],b=R.poses[hi],f=(u-s[lo])/((s[hi]-s[lo])||1);
  return {x:lerp(a.x,b.x,f),z:lerp(a.z,b.z,f),ph:lerp(a.ph,b.ph,f),th:lerp(a.th,b.th,f),roll:lerp(a.roll,b.roll,f),steer:lerp(a.steer,b.steer,f),dir:f<.5?a.dir:b.dir,tx:lerp(a.tx,b.tx,f),tz:lerp(a.tz,b.tz,f)};
}
/* Speed profile, stops and step boundaries. holdSeconds = time parked at the bay after the reverse. */
function simulate(R,opts){
  const HOLD=(opts&&opts.hold)||26, gateDwell=(opts&&opts.gateDwell)||3.6;
  const stops=[{u:R.mark.gate,dwell:gateDwell},{u:R.mark.fwdEnd,dwell:1.4},{u:R.sMax,dwell:0}];
  const vAt=u=>{const s=R.sArr; let lo=0,hi=s.length-1; while(hi-lo>1){const m=(lo+hi)>>1; if(s[m]<=u) lo=m; else hi=m;} return R.poses[lo].v;};
  const Tu=[0]; let u=0,v=8,dwell=0,si=0; const A=1.7; let guard=0; const tStop={};
  while(u<R.sMax-1e-4 && guard++<400000){
    const st=stops[si];
    if(dwell>0){dwell-=DT; v=0;}
    else{
      let vt=vAt(u); if(st){const dist=st.u-u; vt=Math.min(vt,Math.sqrt(Math.max(0,2*A*dist))+0.3);}
      v+=clamp(vt-v,-A*1.6*DT,A*DT); u+=v*DT;
      if(st&&u>=st.u-0.03){u=st.u; v=0; dwell=st.dwell; tStop[si]=Tu.length*DT; si++;}
    }
    if(u>R.sMax) u=R.sMax; Tu.push(u);
  }
  const tHold=(Tu.length-1)*DT; const n=Math.round(HOLD/DT); for(let i=0;i<n;i++) Tu.push(R.sMax);
  const tAt=uu=>{for(let i=0;i<Tu.length;i++) if(Tu[i]>=uu-1e-6) return i*DT; return tHold;};
  const m=R.mark;
  const stepU=[0,m.arcRoad-20,m.gate-14,m.gate+3,m.cross+3,m.pull,m.fwdEnd];
  const stepT=stepU.map(tAt); stepT.push(tHold);
  return {Tu:Float32Array.from(Tu),dur:(Tu.length-1)*DT,tHold,stepT,tGate:tStop[0],tFwd:tStop[1]};
}
const uAt=(TL,t)=>{const f=clamp(t/DT,0,TL.Tu.length-1),i=Math.floor(f),j=Math.min(TL.Tu.length-1,i+1); return lerp(TL.Tu[i],TL.Tu[j],f-i);};

const api={DS,DT,KINDS,buildRoute,poseAt,simulate,uAt};
if(typeof module!=='undefined'&&module.exports) module.exports=api; else root.RouteCore=api;
})(typeof window!=='undefined'?window:globalThis);
