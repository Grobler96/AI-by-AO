# The page (template internals)

Three.js r128 from cdnjs, one inline script, no build step. QR code from qrcode-generator on cdnjs. Fonts from Google Fonts. These are the only hosts the Artifact sandbox allows for scripts and styles.

## Frames
- **Map frame (world)**: x east, z south, y up, in metres from the top-left of the clean map crop. The satellite texture is a flat plane here, plus raised building slabs.
- **Model frame**: the docks, vehicles, forklift, people, ribbons and labels live in the `world` group, which is rotated and offset (`GEO.three.alpha`, `originX`, `originZ`) so the model's dock line lands on the real dock face. Everything you place by model coordinates is automatically in the right place on the map.
- **Cameras** are computed in the model frame by `desiredCamLocal` and converted to world by `desiredCam`. The cab view uses `localToWorld` and is already in world coordinates (`camera.userData.cabWorld`).
- **Labels** are DOM elements projected each frame: positions are model coordinates, converted with `world.matrix`.

## Parts
- `makeVehicle(kind)`: cab (grouped in `cabGroup` so it hides in the cab view), chassis, wheels with spinning hubs, steering, trailer or rigid body built from panels (so walls can go see-through), doors that open, pallets.
- Dock block: doors, shutters, bumpers, bay numbers, ghost roof; bay glow for the free bay.
- Gate group: barrier arm and gatehouse in a local frame, placed at the `gate` mark and rotated to the road direction. The gatehouse is on the **left** of travel.
- Forklift and pallets: a keyed cycle (pick, reverse out, turn, stage), driven by time so it scrubs correctly.
- People: driver, banksman, staff; walk loop driven by time.
- Zones: no-go hatch behind a reversing vehicle, dock mouth, assembly ring.
- Route ribbons (yellow cab path, red trailer-tail path) with moving chevrons; swept-path overlay drawn from footprints.
- UI: tabs (Road, Yard, Site rules, Docket), transport bar with step markers, camera views (Follow, Above, Site, Cab), step list, rules, quiz, signature pad, receipt, QR docket.
- Everything that changes with time is a pure function of the timeline time, so scrubbing backwards works.

## Known quirks (fix or accept)
- The template carries hidden generic scenery (public road, car park, fence, trees) from the fictional demo. It is hidden after creation. It reads site fields that no longer exist, which produces invisible NaN meshes. It is harmless. Delete it when convenient.
- `MeshBasicMaterial` on the map ground means no lighting on the photo (that is intended); a `ShadowMaterial` plane above it receives the vehicle shadows.
- Roof photo and ground photo both show from steep angles (see georeference notes).
- Text on 3D signs is painted to canvases, so web fonts must have loaded first: the template waits up to 1.2 s.
- Texture resolution blurs at close range.
- Fog distance must exceed the Site view distance (it is set to 450 to 1500).

## Detail upgrades (what we tried)
- **Environment lighting and clearcoat paint**: tested, ran without errors in a headless render. Build a small scene of bright panels, run `PMREMGenerator.fromScene`, assign to `scene.environment`, and use `MeshPhysicalMaterial` with `clearcoat` for the cab paint. The effect is subtle at the default camera distance.
  ```js
  const pm=new THREE.PMREMGenerator(renderer), es=new THREE.Scene(); es.background=new THREE.Color('#8ea3b8');
  const top=new THREE.Mesh(new THREE.PlaneGeometry(60,60),new THREE.MeshBasicMaterial({color:0xffffff})); top.position.set(0,30,0); top.rotation.x=Math.PI/2; es.add(top);
  scene.environment=pm.fromScene(es,0.03).texture; pm.dispose();
  ```
- **Not tried, but standard**: bevelled panels with `ExtrudeGeometry` (`bevelEnabled`), `LatheGeometry` for wheel hubs, tread normal maps, proper cab shells extruded from a side profile, and importing a licensed glTF truck with `GLTFLoader` from `cdn.jsdelivr.net/npm/three@0.128.0/examples/js/loaders/GLTFLoader.js`. Treat these as ideas to test, not as things known to work here.
- Spend detail where drivers look: landmarks (gate, signs, bollards, buildings on the route) matter more than wing mirrors.

## Publishing constraints (Artifact)
- Do not include `<!doctype>`, `<html>`, `<head>` or `<body>`: the tool adds them. Use `--wrap` only for local files.
- External scripts only from cdnjs.cloudflare.com (preferred), cdn.jsdelivr.net/npm/, unpkg.com. Styles only from Google Fonts. Everything else inline (the map is inline base64).
- Keep the page under 16 MB.
- No `alert`, `confirm`, `prompt`, print, downloads, or `mailto:` links.
- The page has a `<title>` (two to four words) and the first publish needs an `icon`.
