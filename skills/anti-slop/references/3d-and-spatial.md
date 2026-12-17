# 3D and spatial design

> **TL;DR**
> - 3D earns its place when it shows something a photo or diagram can't: an object to inspect, a mechanism, a space to move through, a structure in layers. Decoration in 3D is still decoration (IMG-05).
> - Choose the lightest tool that does the job: pre-rendered frames or video → CSS 3D → a 3D viewer component → Three.js / React Three Fiber → custom WebGL.
> - Every 3D moment has a budget, a static fallback, a reduced-motion version and a phone plan, and the page works without it.

## Contents
1. When 3D is justified · 2. Choosing the technique · 3. Budgets · 4. Fallbacks and accessibility · 5. Phones · 6. Art direction for 3D · 7. Checks

## 1. When 3D is justified
| Job | Example | Without 3D |
|---|---|---|
| Inspect an object | a product the buyer wants to turn, a part, packaging | 3–6 photos from fixed angles |
| Explain a mechanism or process | how a device works, a production line, a flow | an annotated diagram, a step sequence |
| Move through a space | a building, a site plan, a showroom, a venue | plans, photos, a map |
| Show structure in layers | a material's layers, a system architecture, a building section | an exploded diagram |
| One authored moment | the product appearing in the hook screen | a well-lit photo or a short video |

Not justified: abstract blobs, floating cubes, a spinning logo, 3D because the template had it. Ask: what does the visitor learn or do with this that they couldn't otherwise?

A site can be expressive with no 3D at all: composition, type, photography and one good transition carry most pages.

## 2. Choosing the technique
| Technique | Good for | Cost | Notes |
|---|---|---|---|
| Pre-rendered image sequence or video | a hero object that moves with scroll, a product reveal | asset weight; no runtime GPU | frames on a 2D canvas or a `<video>` scrubbed by scroll; works without WebGL; poster frame for reduced motion |
| CSS 3D transforms | cards flipping, a layered parallax, a simple box or cube, perspective tilt of a flat image | almost free | `perspective`, `transform-style: preserve-3d`; flat content only |
| 3D viewer component (glTF viewer, embed from a scene editor) | inspect one model, AR on phones | a few hundred KB of script plus the model | fastest path for "turn the product"; check licence and loading |
| Three.js | custom scenes, several objects, camera paths, shaders | 150 KB+ plus assets; GPU | one renderer per page; dispose on leave |
| React Three Fiber | Three.js inside a React app with state | as Three.js plus React | keep scene state out of React re-renders |
| Raw WebGL / WebGPU | particles, custom effects, data at scale | engineering time | only with a reason and a fallback |

Models: glTF/GLB, Draco or Meshopt compression, KTX2 textures, baked lighting where possible. Typical target: under 2–3 MB for the hero scene on desktop, under 1 MB on phones.

## 3. Budgets
- Loading: the page is usable before the scene loads; the scene streams in behind a poster image of the same framing.
- Frame time: under 16 ms on a mid-range laptop; pause rendering when off-screen (`IntersectionObserver`) and when the tab is hidden.
- One WebGL context per view (`performance.md` §6).
- Device pixel ratio capped at 1.5–2.
- No 3D on pages whose job is reading or quick tasks (docs, checkout, forms).

## 4. Fallbacks and accessibility
- Detect WebGL; without it show the poster or a frame sequence. Never let a failed context crash the page: catch renderer creation errors and keep the content.
- Reduced motion: no camera flights, no auto-rotation; a still frame with controls if the object can be inspected.
- Keyboard: the model viewer is focusable, rotate with arrow keys, has a reset.
- Text alternative: what the scene shows, in a sentence, and any data the scene conveys as HTML.
- Never put essential text inside the 3D scene only.

## 5. Phones
- Decide per scene: keep, simplify (fewer objects, baked lighting, lower resolution) or replace with video or images.
- Touch: one-finger rotation conflicts with page scroll; require a tap to activate, or use horizontal drag only.
- Measure on a real mid-range phone or throttled CPU. If it stutters, replace it.

## 6. Art direction for 3D
- Style follows the direction: photoreal for products bought by look and quality; simplified, matte or plaster-like for explaining use cases and placing the product in context; schematic for engineering.
- Light and palette match the page background so the scene doesn't sit in a box.
- One camera language: slow, deliberate moves; no random orbiting.
- Materials from the product's world (glass, metal, wood, paper), not generic glossy plastic.

## 7. Checks
- Remove the 3D: does the page still explain the product? It must.
- Turn off WebGL in the browser: no crash, a fallback appears.
- Reduced motion on: nothing flies.
- Phone at 390 px with a throttled CPU: smooth or replaced.
- Lighthouse/Web Vitals: LCP not blocked by the scene.
