# Calibrating a satellite screenshot

Everything is measured in the **original pixels of the screenshot the user gave you**. Do not resize before you measure.

## 1. Scale
Read the map's scale bar. Measure its length in original pixels and divide by the distance it represents. Sanity-check with something you know: a dual carriageway is about 18 to 22 m wide including the central reservation; an artic is 16.5 m long; a standard trailer is 13.6 m. Two scale bars (feet and metres) can look inconsistent: trust the one whose length matches known objects.

## 2. Dock face
The dock face is the line where trailer tails touch the building. Find the two ends (`northEnd` and `southEnd`; the names only fix the order along the line, they do not have to be compass directions). The yard is on the side the trailers extend into. If your line runs along the middle of the dock canopy, set `shiftTowardYardM` to move it to the trailer ends (we needed 5.5 m).

Measure the line on the image, then draw it back on the image (overlay.py draws the bay dots) and confirm the dots sit at the trailer tails.

## 3. Model frame
The page works in a model frame: x runs along the dock face, z = -30 at the face and increases into the yard. `georef.js` converts image pixels to this frame and also gives the rotation and offset that put the model frame back on the map in 3D. You do not do this by hand.

## 4. Crop and clean
Choose a crop that includes the whole approach and yard. Use `scripts/prep_map.py` with `--erase` rectangles over labels, pins and road names. Check the cleaned image by eye: smudges over buildings are acceptable; smudges over the route are not.

`image.cropOrigin` and `image.cropSize` in the config describe the crop in original pixels. If you pass `--max-width` to shrink the texture, `prep_map.py` prints the factor: multiply `scalePxPerM` by it and set `cropSize` to the resized size, and scale every pixel coordinate in the config by it too.

## 5. Buildings
Trace building footprints as polygons (original pixels) inside the actual edges. Stay slightly inside, so the raised roof never overhangs the ground. The template raises each polygon and paints the roof with the same photo. From steep angles you will see the roof photo and the ground photo both: that is expected.

## 6. Limits
- A top-down screenshot is near-orthographic, but tall buildings lean slightly. Use roof outlines, not wall bases.
- Resolution: about 5 px per metre blurs when the camera is close. Say so. A sharper crop (zoom in on the yard and stitch) improves it.
- Imagery date: note it. Skip anything that changed.
- Imagery licence: private use of the user's own screenshot only.
