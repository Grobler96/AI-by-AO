#!/usr/bin/env python3
"""overlay.py site.json poses_<kind>.json source_image out.png [--kind artic|rigid]
Draws the computed route over the ORIGINAL screenshot so a person can confirm it matches reality:
yellow = cab path, red = trailer tail while reversing, blue dots = bay centres, white boxes = rig at the end of the forward run and at the bay,
numbered circles = your approach waypoints. Check it before you build the 3D page."""
import sys, json, math
from PIL import Image, ImageDraw, ImageFont
cfg_p, poses_p, src, out = sys.argv[1:5]
kind = sys.argv[sys.argv.index('--kind')+1] if '--kind' in sys.argv else ('rigid' if 'rigid' in poses_p else 'artic')
cfg=json.load(open(cfg_p)); poses=json.load(open(poses_p))
s=cfg['image']['scalePxPerM']; A=cfg['dockFace']['northEnd']; B=cfg['dockFace']['southEnd']
dx,dy=B[0]-A[0],B[1]-A[1]; L=math.hypot(dx,dy); dx/=L; dy/=L; nx,ny=-dy,dx; sh=cfg['dockFace'].get('shiftTowardYardM',0)*s
F=((A[0]+B[0])/2+nx*sh,(A[1]+B[1])/2+ny*sh); nb=cfg['dockFace']['bays']; pitch=L/s/nb
def m2px(mx,mz):
    a=mx; b=mz+30
    return (F[0]+(a*dx+b*nx)*s, F[1]+(a*dy+b*ny)*s)
im=Image.open(src).convert('RGB'); d=ImageDraw.Draw(im,'RGBA')
w=max(4,int(im.width/220))
fw=[m2px(p[0],p[1]) for p in poses if p[3]>0]; rv=[m2px(p[4],p[5]) for p in poses if p[3]<0]
d.line(fw,fill=(255,196,0,255),width=w,joint='curve'); d.line(rv,fill=(229,72,59,255),width=w,joint='curve')
for i in range(1,nb+1):
    c=m2px(pitch*(i-(nb+1)/2),-30); r=w; d.ellipse((c[0]-r,c[1]-r,c[0]+r,c[1]+r),fill=(0,200,255,255))
dims={'artic':(4.6,9.6,2.7,1.3),'rigid':(6.7,0,2.0,4.4)}[kind]; nose,Lt,toh,front=dims
def rect(mx,mz,ph,x0,x1,half):
    pts=[]
    for lx,lz in [(x0,-half),(x1,-half),(x1,half),(x0,half)]:
        X=mx+lx*math.cos(ph)-lz*math.sin(ph); Z=mz+lx*math.sin(ph)+lz*math.cos(ph); pts.append(m2px(X,Z))
    d.polygon(pts,outline=(255,255,255,255),fill=(255,255,255,60))
fe=[p for p in poses if p[3]>0][-1]; en=poses[-1]
for p in (fe,en):
    rect(p[0],p[1],p[2],-1.5 if Lt else -toh,nose,1.28)
    if Lt: rect(p[0],p[1],p[6],-(Lt+toh),front,1.28)
try: f=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',max(14,w*4))
except Exception: f=ImageFont.load_default()
for i,p in enumerate(cfg['approachPx'],1):
    r=w*2; d.ellipse((p[0]-r,p[1]-r,p[0]+r,p[1]+r),fill=(255,255,255,230),outline=(0,0,0,255),width=2); d.text((p[0],p[1]),str(i),fill=(0,0,0),font=f,anchor='mm')
xs=[q[0] for q in fw+rv]+[p[0] for p in cfg['approachPx']]; ys=[q[1] for q in fw+rv]+[p[1] for p in cfg['approachPx']]
m=int(im.width*0.04); im.crop((max(0,min(xs)-m),max(0,min(ys)-m),min(im.width,max(xs)+m),min(im.height,max(ys)+m))).save(out); print('wrote',out)
