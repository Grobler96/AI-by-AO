# Vehicle movement: how the route is computed

All of this lives in `scripts/route_core.js`. Read it before changing vehicles or manoeuvres.

## Frame and angles
Model frame: x along the dock face, z away from it into the yard, y up in 3D. A heading `h` means direction `(cos h, sin h)` in `(x, z)`. Because z points into the yard, increasing `h` turns clockwise seen from above.

## Vehicle presets (UK)
| Class | Meaning | Preset |
|---|---|---|
| Class 1 (C+E) | Articulated: tractor unit + semi-trailer | `artic`: trailer axle centre to kingpin 9.6 m, tail overhang 2.7 m, trailer 13.6 m, cab nose 4.6 m ahead of the fifth wheel, tractor wheelbase 3.7 m |
| Class 2 (C) | Rigid lorry | `rigid`: tail overhang 2.0 m, body 6.4 m, cab nose 6.7 m ahead of the rear axle, wheelbase 5.4 m |

Reference point: the fifth wheel (artic) or the rear axle (rigid). The 3D model is placed at that point. Add new presets (drawbar, 7.5 t, tail-lift) by adding a `KINDS` entry and a matching 3D model in the template (`makeVehicle`).

## Forward driving
The reference point follows your waypoint path with rounded corners. The trailer follows by pursuit: `dtheta/ds = sin(phi - theta) / Lt`. This is stable going forward and produces the correct off-tracking (the trailer cuts inside the cab).

## Reversing
Going backwards the same equation is unstable, so the route is **trailer-led**: the trailer axle follows a smooth path and the cab heading is derived from steady-turn geometry:

`cab heading = trailer heading + atan(Lt * curvature)`

The swing has curvature that ramps in and out over 4 m so the cab moves smoothly. The swing angle is a quarter turn plus whatever the trailer is still out of line when the forward run ends, so the trailer finishes exactly square to the dock. The start position is solved by iteration so the tail lands on the bay centre line.

The default is an **offside reverse**: the bays are on the driver's right (the driver sits on the right in a UK cab, so the bay is on the side they can see). The cab ends pointing away from the dock.

## Turn-round
After the yard entry the vehicle drives along an arrival lane with the bays on its left, turns round clockwise at `uTurnX` (radius `RU`, 8 m for an artic, 6 m for a rigid) and comes back with the bays on its right. If the real driver turns round somewhere else, move `uTurnX`, or change the waypoints to match what they do. Do not keep the default if evidence says otherwise.

## Speed and stops
`simulate()` accelerates at 1.7 m/s squared, brakes in time for each stop, dwells 3.6 s at the barrier and 1.4 s before reversing, then holds at the bay (26 s) for the unload scene. Speeds are for pacing the animation. They are not the site's speed limit.

## Checks (`check_route.js`)
- reverse ends on the bay centre line within 0.3 m
- trailer square to the dock within 3 degrees
- final straight run at least 10 m
- tightest forward turn radius at least 5 m (an artic cannot do much less in practice)
- required marks present

## What is approximate (say so)
- The kinematics are a bicycle-model approximation with no tyre slip, no steering limits beyond a clamp and no jack-knife limit: a very tight reverse can look possible when a real driver would shunt it.
- Swept path is drawn from footprints every 0.75 m. It is for orientation, not engineering clearance.
- Real drivers do not drive perfect arcs. The animation shows the intended line.

## Extending
- Blind-side reverse: mirror the reverse arc (turn the other way) and swap the turn-round direction; add a switch in the config and in `reverse()`.
- A second manoeuvre (e.g. pull in forwards to a ground-level door): add a new `finish` in `buildRoute` and a step.
- Weighbridge or a second stop: add another tagged waypoint, a stop entry in `simulate()` and a step.
