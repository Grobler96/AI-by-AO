#!/usr/bin/env python3
"""prep_map.py --src screenshot.jpg --crop x0,y0,x1,y1 --erase "x0,y0,x1,y1;x0,y0,x1,y1" --out map.jpg [--quality 80] [--max-width 1600]
Crops a satellite screenshot to a clean ground texture and paints out map labels, pins and road names inside the --erase rectangles
(rectangles are in ORIGINAL IMAGE PIXELS). Only white label text, its dark outline and red pins are removed, not the ground underneath.
If you resize with --max-width, scale image.scalePxPerM and image.cropSize in the site config by the same factor (it prints the factor)."""
import argparse, io, sys
import numpy as np
from PIL import Image
ap=argparse.ArgumentParser(); ap.add_argument('--src',required=True); ap.add_argument('--crop',required=True); ap.add_argument('--erase',default='')
ap.add_argument('--out',required=True); ap.add_argument('--quality',type=int,default=80); ap.add_argument('--max-width',type=int,default=0)
a=ap.parse_args()
x0,y0,x1,y1=[int(v) for v in a.crop.split(',')]
im=Image.open(a.src).convert('RGB'); crop=np.array(im.crop((x0,y0,x1,y1))).astype(float); H,W=crop.shape[:2]
def dil(m,r):
    out=m.copy()
    for dy in range(-r,r+1):
        for dx in range(-r,r+1):
            if dx*dx+dy*dy<=r*r: out|=np.roll(np.roll(m,dy,0),dx,1)
    return out
mask=np.zeros((H,W),bool)
for r in [r for r in a.erase.split(';') if r.strip()]:
    rx0,ry0,rx1,ry1=[int(v) for v in r.split(',')]; rx0=max(0,rx0-x0); ry0=max(0,ry0-y0); rx1=min(W,rx1-x0); ry1=min(H,ry1-y0)
    if rx1<=rx0 or ry1<=ry0: continue
    sub=crop[ry0:ry1,rx0:rx1]
    white=sub.min(axis=2)>215; near=dil(white,6); dark=(sub.mean(axis=2)<55)&near
    red=((sub[...,0]>170)&(sub[...,1]<110)&(sub[...,2]<110))|((sub[...,0]>110)&(sub[...,1]<45)&(sub[...,2]<45))
    mask[ry0:ry1,rx0:rx1]|=dil(white|dark|dil(red,1),3)
if mask.any():
    ring=dil(mask,10)&~mask; mean=crop[ring].mean(axis=0)
    for c in range(3): crop[...,c][mask]=mean[c]
    for _ in range(250):
        p=np.pad(crop,((1,1),(1,1),(0,0)),mode='edge'); avg=(p[:-2,1:-1]+p[2:,1:-1]+p[1:-1,:-2]+p[1:-1,2:])/4; crop[mask]=avg[mask]
res=Image.fromarray(crop.clip(0,255).astype('uint8')); f=1.0
if a.max_width and res.width>a.max_width: f=a.max_width/res.width; res=res.resize((a.max_width,int(res.height*f)),Image.LANCZOS)
res.save(a.out,'JPEG',quality=a.quality,optimize=True)
print('wrote',a.out,res.size,'| size factor',round(f,4),'| cropOrigin',[x0,y0],'| cropSize',[res.width,res.height] if f==1.0 else [W,H],'(config values are in ORIGINAL pixels; if factor<1 multiply scalePxPerM by it and set cropSize to the resized size)')
