# Visual storytelling

> **TL;DR**
> - Design a page as a sequence of screens with a plot, not as a stack of blocks. Each screen answers one question and sets up the next.
> - Alternate density: a sparse, emotional screen, then a dense, factual one. Transitions between screens are design decisions too.
> - Metaphors come from the product's own world and must help understanding. Derive them per project; never carry the last project's metaphor over.

## Contents
1. Plot · 2. Order of disclosure · 3. Density rhythm · 4. Finding the metaphor · 5. Transitions between screens · 6. Interactive demonstrations · 7. Storyboard format · 8. Checks

## 1. Plot
Write the page as 5–9 beats before choosing layouts. A common arc, to be adapted:
1. **Hook** — the one thing only this product has (object, place, result).
2. **Context** — what problem or desire it meets.
3. **Proof of substance** — how it works, what it is made of, the process.
4. **Detail** — specs, options, formats, prices.
5. **People or place** — who stands behind it, where it is.
6. **Action** — the next step with the information needed to take it.

Persuade pages need the action reachable from every beat (navigation, a sticky action on phones). Read and Operate surfaces barely need a plot; they need structure.

## 2. Order of disclosure
- From general to specific: the visitor first decides "is this for me", then "is it good", then "how do I get it".
- Put the answer to the most common objection before the visitor would leave with it.
- In catalogs and services the plot is short: one screen of context, then the tool.
- Business goals set the end of the plot: request, booking, purchase, application, call.

## 3. Density rhythm
| Beat type | Density | Typical forms (`composition-library.md`) |
|---|---|---|
| Emotional | low: one image, one sentence | full-screen photograph, large object, type-led |
| Explanatory | medium | diagram, split screen, layered |
| Factual | high | technical composition, tables, specs |
| Proof | medium | case with numbers and sources, real quotes |
| Action | low | one form or one button with context |

Do not run three emotional beats in a row (the visitor waits for facts) or three dense beats (they stop reading). Background changes (light → dark → light) can mark beats.

## 4. Finding the metaphor
1. List the product's physical and measurable facts: material, size, depth, speed, temperature, origin, process steps, place.
2. List what the audience feels or needs: safety, status, calm, control, speed, belonging.
3. Connect one fact to one need through something visible: light, depth, layering, grid, cut, flow, map, time of day.
4. Test: would a person from this industry recognise it? Does it explain something? Does it survive on a phone? Would it still fit if you swapped in a competitor? If yes to the last, it is too generic.
5. Use it in 2–3 places (first screen, one transition, one detail), not everywhere.

Illustrations of the method, not ready answers: a water brand might use depth and transparency; heavy machinery might use mechanism geometry and technical drawings; a hotel might use the time of day in its city. Another water brand may need none of these.

## 5. Transitions between screens
- **Cut**: hard background change; fast, clear. The default.
- **Continuation**: an element carries over (the object stays, the line continues, an image grows into the next section). Use once or twice for the main story.
- **Reveal**: a mask opens to the next scene. Use for the hook or a chapter change.
- **Pause**: a calm screen with one sentence before dense content.
Motion for transitions follows `motion.md` §12; everything must read without motion.

## 6. Interactive demonstrations
Use when the visitor understands by doing: choose a plan on a map, configure, compare, calculate, try a sample. Rules: real data, default state visible without interaction, keyboard and touch, a text summary of the result.

## 7. Storyboard format
Write one line per screen before building:
```
#  Beat         Question answered          Form                    Density  Transition   Phone
1  Hook         what is it                 large object, centred   low      reveal       object + 1 line
2  Substance    why it is different        diagram of the process  medium   cut          stepped list
3  Detail       which one for me           table of formats        high     cut          stacked cards
...
```

## 8. Checks
- Read only the headings in order: do they tell the story?
- Delete one screen: if nothing is lost, remove it.
- Phone: the plot still holds at 390 px.
- The metaphor appears where it helps and nowhere else.
