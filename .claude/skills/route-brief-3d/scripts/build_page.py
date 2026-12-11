#!/usr/bin/env python3
"""Build a route-brief page from the template.
usage: build_page.py site.json [--map map.jpg] [--out page.html] [--wrap]
  site.json  site config (see references/site-config.md). Pixel coordinates are in the pixels of the image the user gave you.
  --map      cleaned map texture (JPEG/PNG), already cropped to image.cropOrigin / image.cropSize. Optional: without it the ground is plain.
  --wrap     wrap in a full HTML document (for local testing or hosting as a file). Leave off when publishing as an Artifact:
             the artifact tool adds the <!doctype>, <html>, <head> and <body> itself.
Writes the page and prints any problems it can find."""
import sys, json, base64, re, os, argparse
here=os.path.dirname(os.path.abspath(__file__))
ap=argparse.ArgumentParser(); ap.add_argument('config'); ap.add_argument('--map'); ap.add_argument('--out',default='route-brief.html'); ap.add_argument('--wrap',action='store_true')
a=ap.parse_args()
cfg=json.load(open(a.config))
tpl=open(os.path.join(here,'..','assets','route-brief-template.html')).read()
core=open(os.path.join(here,'route_core.js')).read()
geo=open(os.path.join(here,'georef.js')).read()
img=''
if a.map:
    mime='image/png' if a.map.lower().endswith('.png') else 'image/jpeg'
    img='data:%s;base64,%s'%(mime,base64.b64encode(open(a.map,'rb').read()).decode())
title=(cfg.get('text') or {}).get('pageTitle') or 'Route Brief'
for need in ['image','dockFace','approachPx','yard']:
    if need not in cfg: sys.exit('config is missing "%s"'%need)
tags={p[4] for p in cfg['approachPx'] if len(p)>4 and p[4]}
missing={'arcRoad','gate','cross','yardArc'}-tags
if missing: sys.exit('approachPx needs these tags: %s'%', '.join(sorted(missing)))
out=tpl.replace('__TITLE__',title)
out=out.replace('/*__ROUTE_CORE__*/',core).replace('/*__GEOREF__*/',geo)
out=out.replace('/*__SITE_CONFIG__*/{}',json.dumps(cfg,separators=(',',':')))
out=out.replace("'__MAP_IMG__'","'"+img+"'")
if a.wrap:
    out='<!doctype html><html lang="en-GB"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">'+out+'</html>'
open(a.out,'w').write(out)
print('wrote',a.out,len(out)//1024,'KB')
if len(out)>12*1024*1024: print('WARNING: page is over 12 MB; downscale the map texture')
if '__' in re.sub(r'data:image[^\'"]*','',out).replace('__proto__',''):
    left=set(re.findall(r'__[A-Z_]+__',out)); 
    if left: print('WARNING: unreplaced markers',left)
