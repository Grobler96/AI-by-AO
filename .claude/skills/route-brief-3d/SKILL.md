---
name: route-brief-3d
description: Build a driver-facing delivery brief for UK HGVs from a satellite screenshot, a driver's notes, photos and video. Produces an animated 3D route (road approach, gate, yard, turn-round, reverse onto a bay) for a Class 1 artic and a Class 2 rigid, plus an animated site-rules (SSOW) walkthrough with a quiz and signature, delivered as one self-contained web page opened from a QR code. Use when asked to turn a site map, photos, a video or a driver's account into an animated route or reverse manoeuvre, to build or update a BayBrief-style page, or to write an SSOW walkthrough for drivers.
---

# Route brief (3D) for HGV deliveries

You turn evidence about a delivery site into one web page a driver can open from a QR code. It shows the real route in 3D, the reverse onto the bay, and the site's rules with a short quiz and a signature. The aim is that a new driver does not need another driver to show them the way, and that they understand the rules they sign.

Read this file fully before starting. Then read the reference file for the stage you are on.

## Ground rules (these override everything else)

1. **Never invent a site fact.** Every gate, barrier, turn, bay, sign, speed limit and rule on the page comes from evidence the user gave you (driver account, photo, video, map, document). If you cannot trace a fact to evidence, either leave it out or show it with the amber "to confirm" tag. A wrong animation is worse than none, because a driver will trust it.
2. **Label how sure you are.** Keep a running list of facts as *confirmed by driver*, *seen in imagery (with its date)*, or *inferred by you*. Old imagery (street views years old) is evidence of what was there, not of what is there now. Say so on the page and in your reply.
3. **Rules text must come from the site's real SSOW.** Example rules in the template are placeholders and the page says so. Never present them as a site's rules.
4. **Private by default.** A real, named third-party site, its layout, a driver's account and satellite imagery are not yours to publish. Build as a private artifact or a local file. Do not commit real-site data, imagery or names to a repository or a public page unless the user explicitly says it is theirs to publish. When the user wants to show the idea to another company, use the fictional example instead of a competitor's or third party's real site, and tell the user why.
5. **Map imagery belongs to its provider.** The user's own screenshot is fine for a private test. Do not bulk-fetch or redistribute map tiles. Say this once when you first use imagery.
6. **Safety and liability.** This is a briefing aid, not navigation and not a replacement for the site's induction. A named person at the site must approve the animation and rules before drivers rely on them. Say that in your reply, in plain words, every time you hand something over.
7. **Translations are drafts** until a native speaker has checked them.
8. **Do not guess what you cannot see.** If a photo or video is too dark, blurred or small to read, say what you could and could not read, and ask. Do not fill the gap.

## What to deliver, in order

1. A short list of what evidence you have, what is missing, and the questions only the driver can answer (see `references/capture-protocol.md`).
2. A **route overlay image**: your computed route drawn on the user's own map so they can confirm it. Do not build the 3D page before they confirm the route.
3. The 3D page (private), plus a one-paragraph list of everything still marked "to confirm".

## Workflow

### Stage 0. Intake
Ask for evidence before building. A route brief needs: a north-up satellite screenshot with the scale bar visible; the road approach from the main road; the gate; the route through the yard; where the bays are; which way the driver reverses; where paperwork and keys go; the speed limit; and the site's SSOW if one exists. Read `references/capture-protocol.md`. For video, use `scripts/video_frames.sh`.

### Stage 1. Calibrate the map
Read `references/georeference.md`. You need the scale (pixels per metre, from the scale bar) and the two ends of the dock face (the line where trailer tails touch the building). Clean the screenshot with `scripts/prep_map.py` to remove labels and pins.

### Stage 2. Trace the route
Write `site.json` (schema in `references/site-config.md`). Trace the approach as waypoints in the pixels of the user's original screenshot, in driving order, with speed, an optional fillet radius, and these tags: `arcRoad` (start of the turn into the site road), `gate` (where the vehicle stops before the barrier), `cross` (a point after the gate), `yardArc` (yard entry).
**Ask the user to draw the route on a plain north-up image you send them.** A route drawn on a tilted 3D screenshot cannot be turned into positions reliably. We learned this the hard way.

### Stage 3. Check the numbers, then show the overlay
Run `node scripts/check_route.js site.json out_prefix`. It prints checks (reverse ends on the bay centre line, trailer square to the dock, final straight at least 10 m, no impossibly tight turn). Fix the config until every check passes. Then run `python3 scripts/overlay.py site.json out_prefix_artic.json source.jpg overlay.png` and show the user. Ask them to confirm or mark up the overlay. Repeat until they agree it is the route their drivers drive.

### Stage 4. Write the words
Fill `text` in `site.json`: eight step titles and texts, labels, the road tab, the docket. Rules for wording are in `references/ssow-and-quiz.md`. Use only facts from evidence. Put anything unconfirmed in the "to confirm" lists or tag it.

### Stage 5. Build, look, fix
`python3 scripts/build_page.py site.json --map map.jpg --out page.html --wrap` for a local test. Then render it headless and look at it. Use `references/verification.md`. Look at: the approach, the gate, the yard turn-round, the reverse, the unload, the Site view, the Cab and mirror view, the Road tab, the docket, a phone-width screen. Fix what you see. Do not publish blind.

### Stage 6. Publish privately and report
Publish without `--wrap` as a private Artifact (the artifact tool adds the document wrapper). Give the link and the plain-English list of what is confirmed and what is not. Offer the next step.

## Hard-won lessons (do not relearn these)

- **The user's picture of the route beats your reading of it.** If you cannot tell from an image which way a line goes or where it ends, ask for a drawing on a plain map. Do not guess.
- **Tilted 3D screenshots cannot be georeferenced by eye.** Use a north-up map for tracing.
- **Check the arithmetic, not just the look.** `check_route.js` caught a trailer that finished 5 degrees out of square. Looks fine on screen, wrong in fact. Always run it.
- **The turn-round is where reality bites.** The real yard is smaller than your clean geometry. Overlay the swept path on the real image and look for grass, buildings and parked trailers. The default clockwise turn-round at the end of the bay row is a convention: confirm with the driver where they actually turn.
- **Reversing with the bays on the driver's right (offside) is the safe default for UK right-hand-drive cabs.** If the driver says they reverse blind-side, say so on the page and model it, do not hide it.
- **Real details change the answer.** In our test the gatehouse was on the passenger side and the speed limit was 10 mph, not 5. Ask.
- **Names matter.** Use the road names, signs and buildings the driver actually sees ("past the silos on your left"), not compass directions alone.
- **One free bay or any bay?** Ask. It changes the whole step wording.
- **Keep file size sane.** A 1100 x 1500 JPEG at quality 80 is about 180 KB and is fine. The page must stay far under 16 MB.
- **Fonts:** wait briefly for the web fonts before painting canvas text (the template does).
- **Always test with a headless browser.** Software rendering is slow but good enough to catch errors and layout faults.

## File map

- `scripts/route_core.js` route, reverse and timeline maths (runs in Node and inside the page)
- `scripts/georef.js` image pixels to model frame
- `scripts/check_route.js` numeric checks and pose export
- `scripts/overlay.py` draw the computed route on the source image
- `scripts/prep_map.py` crop the screenshot and paint out labels
- `scripts/video_frames.sh` frames and contact sheets from a video
- `scripts/build_page.py` template + config + map to one HTML page
- `assets/route-brief-template.html` the page (3D scene, UI, quiz, signature, QR docket)
- `assets/example-site.json` a fictional site config that builds and passes every check
- `references/` capture-protocol, georeference, site-config, vehicle-kinematics, scene-architecture, ssow-and-quiz, verification
