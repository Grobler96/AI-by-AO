# Capture protocol: what to collect and how to read it

The page is only as good as the evidence. Ask for evidence in this order. Keep a facts table as you go: fact, source, date, confidence (confirmed by driver / seen in imagery / inferred).

## 1. Minimum set

| Need | Why | Good form |
|---|---|---|
| North-up satellite screenshot of the whole site and the last approach road, scale bar visible | Calibrates every distance | Top-down view, not tilted, not zoomed so far that the approach is cut off |
| The route the driver drives, drawn on that map | The route itself | A drawing on a plain north-up image you send back (see below) |
| Where the vehicle stops before the barrier, and which side the gatehouse is on | Gate step | A sentence or a photo |
| Which bays exist, which are used, whether the free bay varies | Bay step | Count, numbering, free or allocated |
| Which way the driver reverses (bays on the left or right) and where they turn round | The manoeuvre | The driver's own words |
| Where paperwork and keys go, and where the driver waits | Final step | A sentence |
| Speed limit and where it is signed | Rules and quiz | A photo of the sign beats memory |
| The site's SSOW or induction rules | The rules tab | The actual document |
| Times that matter (shift change, delivery windows, queueing) | Warnings | A sentence |

## 2. Questions to ask the driver (ask only what you do not already know)

1. After the last main road, what is the first turn, and which side?
2. What do you pass between the gate and the yard? Name things (silos, a brick block, a sign), with the side they are on.
3. Where do you stop at the gate? Which side is the gatehouse? How many barriers?
4. In the yard, which way do you go, and where do you turn round?
5. Which side are the bays when you reverse?
6. Is any bay allocated, or is it whichever is free? What if none is free?
7. Where do you hand in paperwork and keys? Where do you wait? How long does it usually take?
8. What speed limit is signed? Any one-way system, marked lanes, crossings, forklifts, pedestrians?
9. Anything that catches new drivers out?

## 3. Drawing the route (best method)

Make a plain north-up crop of the yard and approach (use `scripts/prep_map.py` to remove labels), save it as an image and send it to the user with the caption "draw the route in red". Ask them to start where the site road meets the yard and end where the vehicle stops before reversing, and to circle the bay they reverse onto. A drawing on a tilted 3D screenshot is not usable: you cannot tell where on the ground the line goes.

## 4. Reading photos

- Say what you can see and what you cannot. Night photos hide detail.
- Note the date shown on any street imagery. Old imagery is old.
- Extract: signs and their text, barrier type, gatehouse side, surface markings, bollards, guardrails, trailer rows, lighting, and what is on each side.

## 5. Reading a video

Run `scripts/video_frames.sh VIDEO 2.5 frames_dir`. It writes frames and contact sheets of 12 frames each, with timestamps. View each sheet and write a landmark list in order:

```
t=0s   gate booth on left, yellow bollards, overhead gantry
t=12s  blue-fronted building on left, yellow bollards
t=22s  long shed wall on left, grass bank and guardrail on right, 10 mph sign on the bank
...
```
Note which side each landmark is on, what the vehicle passes, any turns, and where it ends. Video taken on foot or from a cab is not a measured path: use it for landmarks and order, and take positions from the map. Motion blur and night footage limit what you can read: say so.

## 6. Landmarks make the page useful

A driver follows "past the silos on your left" better than "head south for 120 metres". Put at least one real landmark in every step you can.

## 7. Before you build

Summarise back to the user: the route in words, the facts you are unsure of, and the questions still open. Wait for a yes or a correction.
