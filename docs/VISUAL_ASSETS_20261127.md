# Decorative artwork — 27 November 2026

The four-change brief was read from `C:/Users/Jitendra/Downloads/DriveMatch_4_Design_Changes_Codex_Prompt.txt`. The final approved home and revised workflow mockup images were not attached to this message or present among the project's assets. These new clean assets follow the written composition; exact visual matching to the unavailable reference images is not claimed.

All artwork is local under `web/public/scenery/`. No mockup screenshots, interface text, customer records or financial values are baked into it. Background people are fictional and do not represent the selected customer. There are no new runtime providers or remote image links.

| File | Format / dimensions | Purpose |
|---|---|---|
| header-family-suv.webp | Static alpha WebP, 570 × 194, 33,246 bytes | Deep-blue family SUV facing right; drawn at 190 × 62 CSS pixels using contain, without stretching. |
| header-skyline.svg | Native SVG, 900 × 88 viewBox, 830 bytes | Pale skyline and road with fading white edges. |
| sidebar-road-city.webp | WebP, 428 × 642, 13,588 bytes | Pale city and curved road below sidebar text. |
| home-vehicle-showroom.webp | WebP, 1,672 × 941, 88,546 bytes | White sedan, silver SUV and blue hatchback in a showroom. |
| home-vehicle-showroom-v2.webp | WebP, 1,672 × 941, 87,612 bytes | Current Dashboard background: same composition with manufacturer-like grille badges removed. Previous image retained. |
| workflow-consultation.webp | WebP, 1,672 × 941, 72,714 bytes | Two distant round tables: parents, two children and a salesperson; a middle-aged couple and a salesperson. |

The four raster originals were generated with the built-in image-generation tool, not the API/CLI fallback. Original PNGs remain unchanged under `C:/Users/Jitendra/.codex/generated_images/01a0f5c7-9515-71b1-8537-516844cfb7ab/`. They were resized/encoded with the existing Sharp package at WebP quality 84, alpha quality 100. Combined served raster size is 208,094 bytes. The header skyline is simple native vector artwork authored in the repository.

## Generation prompts

### Header SUV

Use case: product-mockup. Asset: decorative cutout for a compact vehicle-finance app header, not a UI mockup. Photorealistic metallic deep-blue family SUV, clean side profile facing RIGHT, entire vehicle including both wheels visible, premium but unbranded generic contemporary SUV with realistic proportions. Transparent alpha background, subtle soft contact shadow only. Wide horizontal composition, tightly framed around car with minimal transparent margins. Car isolated, no road, no skyline, no text, no logo, no number plate text, no frame, no people. Used at approximately 190px wide and 62px high. Deliver one clean transparent image.

Original: `exec-b80ff1c6-b557-4c74-8f82-dfb3d061fa93.png`.

### Home showroom

Use case: photorealistic-natural. Asset: clean photographic decorative background for a vehicle showroom web dashboard, landscape 16:9. Modern cool-blue indoor vehicle showroom with very tall glass walls, pale reflective flooring, daylight and restrained blue architectural lighting. Exactly three generic unbranded vehicles grouped in the UPPER RIGHT third, viewed at consistent natural eye-level three-quarter front angle with generous spacing: on their left a pearl-white sedan clearly with low roofline and separate rear trunk, in centre a silver family SUV with tall cabin, on right a compact blue hatchback with short rear. They must be clearly different body types, not three SUVs. Vehicles small/distant, occupying only about 30% of image width together; ample quiet showroom floor and air around them. The LEFT HALF is mostly soft near-white light and empty neutral showroom, naturally fading from the scene, for dark UI headings added by code. Scene toward the TOP of image, lower two thirds quiet pale floor fading into near-white. Photorealism, no text or logos, no interface, no frames, no people, no watermarks. Do not draw a web page.

Original: `exec-5b50bee5-c97f-4287-9daf-bdc35ae97717.png`.

### Workflow consultation

Use case: photorealistic-natural. Asset: clean decorative background, not a UI mockup, for a customer workflow in a showroom web app. Landscape 16:9 photograph of a contemporary cool-blue glass vehicle showroom with daylight, pale reflective floor and restrained blue architecture. EXACTLY TWO distant ROUND consultation tables in the UPPER-RIGHT portion. LEFT TABLE has exactly FIVE people: mother and father, two primary-school-age children, one professionally dressed salesperson showing the parents ONE TABLET. RIGHT TABLE has exactly THREE people: a middle-aged couple aged about 45-55 and one professionally dressed salesperson using ONE TABLET. Eight people total. Fictional Indian families with natural diverse clothing, believable proportions and seating, tablets not laptops. CLEARLY ROUND TABLES and clear separation between the two groups. Wide shot from far away: small people and furniture, generous showroom space around both groups, no close-up faces. Together groups occupy less than half of the image width; positioned in top-right third vertically. LEFT HALF softly fades to almost white and is empty to support dark interface text later. Lower two thirds are quiet pale showroom floor fading to near-white. No prominent cars, no other people, no labels, no logos, no signage, no typography, no UI, no panels, no frames or watermarks. Calm, realistic, professional photograph.

Original: `exec-1f3205f3-e4ba-493b-a619-c0d4e4b45d6f.png`.

### Sidebar

Use case: illustration-story. Asset: clean vertical 2:3 decorative background for a narrow web app sidebar, NO user interface. Soft pale ice-blue contemporary city skyline on the lower half, a gently curving empty road leading into the city at the bottom, delicate realistic architectural render mixed with soft atmospheric watercolor edges. Top 55% is quiet almost-white to very pale blue, fading seamlessly into the city so menu labels can be added separately by code. Bottom pale powder blue, restrained desaturated tones, no dark heavy areas, no cars, no people, no words, no logos, no buttons, no border. A quiet elegant road-and-city backdrop with generous empty upper space. Do not draw a screen or mockup.

Original: `exec-0e0a392e-60d2-4fc2-b3db-fc0b689832ac.png`.

## Motion and accessibility

Follow-up: the same header WebP now also supplies two circular CSS rim layers that rotate with the car's road speed. No new asset was generated or modified. Pause/Resume includes the rims; reduced motion hides them and shows the original still. [Current wheel-motion implementation and evidence](HEADER_WHEEL_MOTION_20261127.md).

The header uses the same static transparent WebP for normal motion and reduced-motion still treatment. It is translated left-to-right with a 10-second CSS animation, fading at the clipped boundaries; it is not a GIF or video. The pause/resume control stops the CSS timeline. `prefers-reduced-motion: reduce` removes the animation entirely and centers the still image. At 1,200px or narrower, this decorative area is hidden before it can crowd account controls. No new animation library, browser storage or business state is involved.

Images are decorative, non-focusable and cannot intercept pointer events. Existing cards stay opaque, and background failure leaves solid/gradient surfaces. An SUV load error hides only the failed decorative image. Login and branch-login designs are unaffected.

## Home-background follow-up edit

The detailed home brief explicitly excludes manufacturer branding. Visual inspection found small badge-like grille marks, so the existing photograph was edited with the built-in image tool (`precise-object-edit`). The second output below was visually checked and encoded with existing Sharp at quality 84 into `web/public/scenery/home-vehicle-showroom-v2.webp`. Only the home CSS asset URL changed; no layout or business code changed. Current served raster total is 207,160 bytes. Original and intermediate assets are retained.

First edit output: `C:/Users/Jitendra/.codex/generated_images/01a0f5c7-9515-71b1-8537-516844cfb7ab/exec-d9c7c44e-a0f4-4f1a-8970-39116e40f627.png`.

First edit prompt:

> Use case: precise-object-edit. Input image is the EDIT TARGET, an existing decorative background for the DriveMatch dashboard. Change ONLY the tiny manufacturer-like emblems/badges/marks on the vehicle grilles, hoods and wheel centres: remove all brand emblems and replace with natural continuous blank bodywork or uninterrupted grille texture. Specifically the small oval badge on the blue hatchback and any badge on the silver SUV must disappear. No logos or text on any vehicle. Preserve everything else as closely as possible: original wide landscape framing, camera angle, vehicle positions and scale, pearl-white low-roof sedan on LEFT with separate rear trunk, tall silver family SUV in CENTRE, short blue hatchback on RIGHT; three distinct body types. Preserve glass showroom, daylight, blue ceiling lights, pale reflective flooring, white fade on left and quiet floor, reflections, perspective and natural spacing. Do not add people, additional vehicles, UI, text, icons, frames or watermark. This is only a de-branding edit of the provided photographic artwork; do not redesign the scene.

The first edit left a small oval ring. Final output: `C:/Users/Jitendra/.codex/generated_images/01a0f5c7-9515-71b1-8537-516844cfb7ab/exec-74ab8321-c381-45b6-823f-dba15e9202db.png`.

Final edit prompt:

> Precise-object-edit. Edit target: the supplied showroom image. One necessary small correction only: REMOVE the visible chrome oval/ring emblem centered between the headlights of the RIGHTMOST BLUE HATCHBACK. Remove the entire ring and mounting shape, not merely its interior symbol. Replace that exact emblem location with a plain straight continuous unbranded dark grille strip consistent with the surrounding front fascia. No circular/oval badge or decorative emblem may remain there. Similarly no badges on the other two cars. Preserve all car body shapes, colours, placements, showroom, flooring, windows, framing, left white fade and every other part of this image. No new text, logos, people or objects. The rightmost blue car should have a clean blank unbranded front grille.
