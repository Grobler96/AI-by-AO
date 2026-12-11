# site.json schema

All pixel values are original pixels of the screenshot.

```json
{
  "name": "short-site-id",
  "image": { "scalePxPerM": 4.8, "cropOrigin": [203, 780], "cropSize": [1139, 1501] },
  "dockFace": { "northEnd": [862.7, 1783.1], "southEnd": [986.0, 1968.9], "shiftTowardYardM": 5.5, "bays": 8, "freeBay": 5 },
  "approachPx": [ [x, y, speed_m_per_s, filletRadius_m, "tag"], ... ],
  "yard": { "laneOffsetM": 18, "uTurnX": 7.5 },
  "buildings": [ { "poly": [[x,y], ...], "h": 8 } ],
  "view": { "siteCenterPx": [x, y] },
  "layout": { "loungeX": 0, "loungeZ": -21, "walkZ": -13, "assembly": [-40, -8] },
  "text": { ... }
}
```

## Fields
- `image.scalePxPerM` pixels per metre, from the scale bar.
- `image.cropOrigin`, `image.cropSize` the clean texture's position and size in original pixels.
- `dockFace` the line, number of bays, which bay is the free or allocated one (1 = the `northEnd` end).
- `approachPx` waypoints in driving order. Speed is in metres per second (11 on a main road, 5 on a site road, 3.6 to 4 in a yard; the animation speed is not the legal limit). Fillet radius 0 means use the vehicle default. The path is straight lines with rounded corners at each waypoint.
  Required tags: `arcRoad` (start of the turn into the site road), `gate` (stop point of the vehicle's reference point before the barrier, the barrier is placed 1.2 m + the cab's nose length ahead), `cross` (a point after the gate where the "slow" step starts), `yardArc` (yard entry). `junction` is optional. Any other tag is stored and available as `mark[tag]`.
  The final waypoint should be in the yard, a few metres before the arrival lane. `georef.js` appends two points along the arrival lane.
- `yard.laneOffsetM` distance of the arrival lane from the dock face (must clear parked trailers: 13.6 m + 3 m minimum; 16 to 20 is normal).
- `yard.uTurnX` model x where the clockwise turn-round starts. Increase to turn round further along the bay row. Run `check_route.js` and look at the overlay after every change.
- `buildings` raised footprints (optional).
- `layout` overrides for the office cabin, walkway and assembly point in the model frame (metres). Defaults are placeholders: set them from evidence.
- `text`: `pageTitle`, `badge`, `routeName`, `bayLabel`, `avoidLabel`, `avoid`, `layoutNote`, `chip`, `speedMph`, `waitInCab` (true if drivers wait in the cab: rewrites the rule and quiz wording), `labels` (3D tag text: entrance, gate, cross, yard, bay, stop, lounge, fork), `steps` (exactly 8 pairs `[title, text]`; `{bay}` is replaced by the bay number), `road` (`heading`, `intro`, `items` of `{badge, cls (m | a | w), title, text, tbc}` or `{callout}`, `side` sections `{h, items[], note}`, `source`), `docketFrom`, `docketRows`, `url`, `siteJson`.
  The eight steps map to: 1 approach, 2 turn into the site road, 3 stop at the barrier, 4 down the site road (slow), 5 into the yard and turn round, 6 back along the bays, 7 reverse on, 8 paperwork and wait.

## Other languages
The template ships Polish and Romanian text for the fictional demo site only. They are not generated from your config. If you need other languages for a real site, translate `text.steps`, rules and quiz properly (with a native speaker check) before enabling the language selector (it is hidden by default).
