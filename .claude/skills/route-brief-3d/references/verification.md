# Verification

Do all of this before telling the user anything is ready.

## 1. Numbers
```
node scripts/check_route.js site.json work/chk
```
Every line must say `ok`. Fix the config, not the check.

## 2. Overlay on the user's own image
```
python3 scripts/overlay.py site.json work/chk_artic.json source.jpg work/overlay.png
python3 scripts/overlay.py site.json work/chk_rigid.json source.jpg work/overlay_rigid.png
```
Look at it. Ask: does the route follow the real roads? Does the turn-round fit in tarmac or does it cross grass, buildings or parked vehicles? Do the bay dots sit on the trailer tails? Does the rig end up in a bay? Send it to the user and wait for confirmation.

## 3. Build
```
python3 scripts/build_page.py site.json --map map.jpg --out work/page.html --wrap
```
Read the warnings it prints.

## 4. Headless render
Chromium and Playwright are pre-installed in cloud sessions. Use software GL flags. Serve three.js and the QR library from local copies by intercepting the CDN requests so the test works offline:

```js
const { chromium } = require('playwright');
const browser = await chromium.launch({ args: ['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--no-sandbox'] });
const page = await browser.newPage({ viewport: { width: 1360, height: 860 } });
page.on('console', m => { if (m.type()==='error' && !m.text().includes('ERR_FAILED')) console.log(m.text()); });
page.on('pageerror', e => console.log('PAGEERROR', e.stack));
await page.route('**/*', r => { const u = r.request().url();
  if (u.includes('three.min.js')) return r.fulfill({ path: 'vendor/three.min.js', contentType: 'text/javascript' });
  if (u.includes('qrcode.min.js')) return r.fulfill({ path: 'vendor/qr.min.js', contentType: 'text/javascript' });
  if (u.startsWith('file:')) return r.continue(); return r.abort(); });
await page.goto('file:///abs/path/page.html#debug');   // #debug exposes window.__bb for tests
```
Download the two libraries once: `curl -sSL -o vendor/three.min.js https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js` and `.../qrcode-generator/1.4.4/qrcode.min.js`. A failed Google Fonts request in the sandbox is expected and harmless.

With `#debug`, use `window.__bb.t = seconds`, `__bb.setView('chase'|'over'|'site'|'cab')`, `__bb.setTab('road'|'route'|'rules'|'docket')`, `__bb.setKind('artic'|'rigid')`, `__bb.rule(i)`. Take screenshots at: the approach, the turn into the site road, the barrier (barrier open and closed), the site road, the yard entry, the turn-round, the return lane, the reverse mid-swing, the end at the bay with doors open, each view button, each rules scene, the Road tab, the docket, a 400 px phone width, and the rigid class.

## 5. What to look at in the screenshots
- Does the vehicle stay on the road in the Follow view? Does it clip a building, a trailer or a fence?
- Is the gatehouse on the side the driver said? Is the barrier across the lane?
- Are labels readable and not stacked on each other?
- Does the Cab and mirror view show something sensible during the reverse?
- Are all step texts on screen true to the evidence?
- Does the page work at 400 px wide with no sideways scroll?

## 6. Privacy scrub
Search the build for the real site's name, road names, company names and personal details unless this is the user's own private page. `grep -ril` the output and the config. For anything meant to be shared with a third party, use the fictional example config.

## 7. Report
Tell the user: what is confirmed, what is inferred, what is old imagery, what you could not check (real devices, real signal, real drivers), and what approval the site must give before drivers use it.
