---
name: barefoot-illustration
description: Illustration pipeline of "Đôi chân trần" (Barefoot) — the ink-wash house style, the traveller's look, cultural-accuracy guards, tools/plates.json, generating chapter plates and the watermark washes behind the text (landscape and portrait), and how to prompt and verify believable human anatomy, poses, tools, and crops before an image ships. Use when adding, fixing or regenerating any chapter plate, wash, cover or appendix image, or when a chapter moves position.
---

# Barefoot · Illustration

Every chapter has three images of the same scene: a **plate** (colour-accented ink wash at the head of the chapter) and two **washes** (grey watermark fixed behind the text: landscape for wide screens, portrait for phones). The scene must be the one the chapter actually describes (place, season, time of day, who is there).

## 1. House style

- Vietnamese ink wash (thủy mặc, sumi-e) on warm rice paper (giấy dó). Vast, airy, lots of mist and empty paper. Nature dwarfs people; people are tiny, seen from afar, faces not shown.
- Palette: black and grey ink, silver mist, soft blue-grey; at most one small accent of pale vermilion or dawn gold.
- **The traveller** (`_traveller` in plates.json): slim, from behind or in profile, long dark hair in a topknot, ash-grey jacket, dark trousers, faded canvas backpack, vermilion scarf streaming sideways — the only red in the painting. Never a laptop or phone.
- Never: text, letters, calligraphy, signature, red seal, border.
- Washes: greyscale only, no colour, readable mid-grey forms with a few dark accents; ink fades to mist at the edges. Portrait washes keep a pale, open middle band where the text sits (never a dark band there).

## 2. Cultural accuracy (hard rules)

- This is Vietnam. Architecture is northern Vietnamese: low halls of brick and dark wood, heavy tiled roofs with gently upturned corners. Never Chinese hexagonal pavilions, tall multi-tier pagoda towers, Japanese torii.
- Monks are Vietnamese: shaven head, no beard, plain brown robe. Never a Taoist sage or immortal.
- Houses by people: Red Dao and Hmong — ground-level timber houses on earth floors; Tày — stilt houses. Coracles at Quan Lạn are bamboo *mủng*.
- Boats and crews: count them. **One paddle per rower, every rower holds one**, seen from the side. Same for hands, oars, lanterns: numbers in the prompt must be explicit ("number of paddles equals number of rowers").
- Sea scenes at sea (casuarinas, sandbars, islands), river scenes on rivers; never mix.
- No real martyr's name or readable grave text; no identifiable real private person.

## 3. Human figures: design the pose before the image

- Specify shot distance, view angle, action, and what supports each principal figure: ground, footboard, bench, wall. When the action allows it, use a stable seated or planted stance and a side or three-quarter view. Keep people small in the overall composition, with enough separation to inspect the figure that carries the scene.
- Describe visible points of contact in order. For a seated steerer: hips on the stern bench, knees naturally bent, hands on the same continuous steering oar, blade entering the water. Ask for a readable gap where arms, torso and handle might merge. Give every visible tool a single owner and a plausible place to bind, rest or enter the material. State the visible headcount when the prose gives a count.
- For a failed reference, ask for a full redraw. Specify which parts to carry over, such as palette and setting, and replace the pose or viewpoint that failed. Do not use a distorted close-up as an anatomy reference. For a portrait wash, choose the crop or redraw deliberately and inspect what it enlarges.
- Before exporting, inspect the master at full size. Trace head, neck, shoulders, elbows, wrists, pelvis, knees and feet as far as the scene reveals them. Check that weight has a support, that limb endpoints belong to the right figure, and that grips, blades, overlaps and perspective are plausible. Open the final plate and both wash orientations too. Redraw if a prominent figure has a fused or extra limb, a joint that bends the wrong way, a floating stance or a broken grip. A smaller export does not fix the pose.

## 4. Files

- `tools/plates.json`: `_style` (plate style), `_traveller`, and `plates` keyed by `ch-N`, `appendix`, `appendix-2`; each has `prompt`, `en`, `vi` (captions / alt text, one sentence, describes the picture plainly).
- Plates: `deploy/public/book/barefoot/plates/<id>-{800,1400}.webp` (16:9).
- Washes: `deploy/public/book/barefoot/washes/<id>-{900,1600}.webp` and `<id>-p-{720,1080}.webp`.
- Masters (PNG, gitignored, may be wiped between sessions): `tools/.plate-masters/<id>.png`, `wash-<id>.png`, `wash-<id>-p.png`.
- Ids follow **position**: chapter N is the Nth sorted file. If chapters are reordered, rotate the plates.json keys and rename every plate, wash and master file in the same commit (`git mv`), or the build will attach the wrong picture.

## 5. Generate

Needs `SOLO_ENGINEER_API_URL` and `SOLO_ENGINEER_API_KEY` in the environment (never print them). Model: `codex/gpt-image-2` (override with `PLATE_MODEL`).

```bash
python3 tools/gen-plates.py ch-17                 # plate from plates.json prompt
python3 tools/gen-washes.py ch-17                 # landscape wash
python3 tools/gen-washes.py --portrait ch-17      # portrait wash
python3 tools/gen-washes.py --reprocess ch-17     # re-level from the master, no new generation
```

Several ids may be passed at once; they run in parallel. The wash prompt is the plate prompt plus the wash style in gen-washes.py (`STYLE`, `LAND`, `PORT`); fix the scene in plates.json, the treatment in the script.

## 6. Check before shipping

Look at every new image yourself (Read the webp) and confirm:

- The scene matches the chapter text (place, season, weather, time, who is present).
- Counts are right: rowers = paddles, no empty raised hands, no extra limbs or duplicated figures.
- Culture: roofs, robes, houses, boats as in §2.
- The traveller, if present, has topknot, grey jacket, pack, red scarf; no face.
- No text, seal or border; portrait wash has no black band in the middle; wash reads on both light and dark themes.
- For a batch, build a contact sheet (PIL grid of the 800 px plates) and view it once.

If anything is off, tighten the prompt with explicit negatives and regenerate; do not ship "close enough".
