/* georef.js: turn a calibrated satellite screenshot into the model frame used by route_core.js.
   Everything the user draws or you trace is in ORIGINAL IMAGE PIXELS of the screenshot you were given.
   config = {
     image:    { scalePxPerM, cropOrigin:[x,y], cropSize:[w,h] },        // scale from the map's scale bar; crop = the clean texture
     dockFace: { northEnd:[px,py], southEnd:[px,py], shiftTowardYardM, bays, freeBay },  // ends of the line where trailer tails touch the dock
     approachPx: [[px,py,speed,filletR,tag], ...],                        // the route in image px, in driving order
     yard:     { laneOffsetM, uTurnX, laneStartPad, laneEndPad },         // arrival lane distance from the face, where the turn-round starts
   }
   Model frame: x runs along the face (south end positive), z = -30 at the face and grows into the yard.
   Returns { site (for route_core), px2model, model2px, three:{alpha, originX, originZ, mapW, mapH}, bayPitchM } */
(function(root){
'use strict';
function buildSite(cfg){
  const s=cfg.image.scalePxPerM, cx=cfg.image.cropOrigin[0], cy=cfg.image.cropOrigin[1];
  const A=cfg.dockFace.northEnd, B=cfg.dockFace.southEnd;
  let dx=B[0]-A[0], dy=B[1]-A[1]; const L=Math.hypot(dx,dy); dx/=L; dy/=L;
  const nx=-dy, ny=dx, sh=(cfg.dockFace.shiftTowardYardM||0)*s;
  const F=[(A[0]+B[0])/2+nx*sh,(A[1]+B[1])/2+ny*sh];
  const nb=cfg.dockFace.bays, pitch=L/s/nb, MFACE=-30, MROW=0;
  const bayX=[]; for(let i=1;i<=nb;i++) bayX.push(pitch*(i-(nb+1)/2));
  const px2model=(px,py)=>{const ox=(px-F[0])/s, oy=(py-F[1])/s; return [ox*dx+oy*dy+MROW, ox*nx+oy*ny+MFACE];};
  const model2px=(mx,mz)=>{const a=mx-MROW,b=mz-MFACE; return [F[0]+(a*dx+b*nx)*s, F[1]+(a*dy+b*ny)*s];};
  const approach=cfg.approachPx.map(p=>{const m=px2model(p[0],p[1]); return [m[0],m[1],p[2],p[3]||0,p[4]||null];});
  const zE=MFACE+cfg.yard.laneOffsetM;
  approach.push([bayX[0]-(cfg.yard.laneStartPad||6),zE,4,12,null],[bayX[0]+(cfg.yard.laneEndPad||10),zE,3.6,0,null]);
  const alpha=Math.atan2(dy,dx), WF=[(F[0]-cx)/s,(F[1]-cy)/s];
  const rx=MROW*Math.cos(alpha)-MFACE*Math.sin(alpha), rz=MROW*Math.sin(alpha)+MFACE*Math.cos(alpha);
  return {site:{dockZ:MFACE,bayX,freeBay:cfg.dockFace.freeBay,approach,zE,xU:cfg.yard.uTurnX},px2model,model2px,
    three:{alpha,originX:WF[0]-rx,originZ:WF[1]-rz,mapW:cfg.image.cropSize[0]/s,mapH:cfg.image.cropSize[1]/s,scale:s,cropOrigin:[cx,cy]},bayPitchM:pitch};
}
const api={buildSite};
if(typeof module!=='undefined'&&module.exports) module.exports=api; else root.Georef=api;
})(typeof window!=='undefined'?window:globalThis);
