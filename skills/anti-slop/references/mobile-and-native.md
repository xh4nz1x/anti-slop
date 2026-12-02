# Mobile and native

> **TL;DR**
> - Native slop tests: on iOS, "would a fluent iPhone user trust this, or does it feel ported from a website?"; on Android, "is this an iOS app wearing Android's skin?"
> - Targets ≥ 44×44pt (iOS) / 48×48dp (Android); safe areas respected; platform navigation, back behavior, type scales and system controls used.
> - Gestures track the finger 1:1, are interruptible, carry release velocity, and always have a visible alternative.
> - Mobile web: `dvh/svh` not `vh`, 16px inputs, hover gated to fine pointers, `touch-action: manipulation`, safe-area insets, never disable zoom.
> - Dynamic Type / font scale up to 200% must reflow, not clip.

## Contents
1. Platform conformance score · 2. Shared mobile rules · 3. iOS · 4. Android · 5. Cross-platform (React Native, Flutter, Expo) · 6. Gestures & physics · 7. Haptics & sound · 8. Mobile web baseline · 9. Never ship · 10. Checklist

## 1. Platform conformance score (0–4)
0 web port (hover states, web nav, tiny targets) · 1 cosmetic native (looks native, behaves like web) · 2 mostly native navigation, custom controls with gaps · 3 native patterns + brand expression, minor gaps · 4 indistinguishable from a first-class app on that OS, with a clear brand.
Report this score in mobile audits.

## 2. Shared mobile rules
- Thumb zone: frequent actions in the bottom half; destructive actions away from frequent ones.
- One primary action per screen; sticky bottom action bar for the main task (full-width 48–56pt button, safe-area padded).
- Content first; chrome minimal; no desktop-style multi-column layouts.
- Type: platform scale; body 17pt iOS / 14–16sp Android; nothing < 11pt; support text scaling.
- Lists: full-width rows, 44–56pt tall, separators inset to text, leading icon/avatar, trailing chevron/value/switch.
- Keyboard: correct keyboard type, return key action, field scrolls into view, "Next" moves focus, keyboard dismiss on scroll/tap outside.
- Loading: skeletons and pull-to-refresh where users expect it; optimistic updates for small actions.
- Offline and poor network (3G) are normal conditions, not edge cases.
- Orientation and large screens (tablets, foldables): adapt layout (split view, rails), don't letterbox a phone UI.
- Dark mode via system colors/tokens; test both.
- Accessibility: VoiceOver/TalkBack labels, traits/roles, focus order, Dynamic Type, Reduce Motion, Reduce Transparency, Increase Contrast, Bold Text.

## 3. iOS (Human Interface Guidelines essentials)
- Navigation: tab bar (3–5 top-level destinations, always visible, labels under icons), navigation stack with large titles that collapse on scroll, back button with previous title, swipe-from-edge to go back (never break it).
- Modality: sheets with detents (medium/large) for focused subtasks; grabber; swipe down to dismiss (confirm if unsaved); full-screen covers only for immersive flows. Alerts for critical, short decisions only; action sheets for choices tied to an element.
- Controls: system buttons (filled/tinted/gray/plain), toggles, segmented controls, steppers, pickers, menus (UIMenu) from buttons, context menus on long-press, swipe actions on rows.
- Type: SF Pro via Dynamic Type styles (Large Title 34, Title1 28, Title2 22, Title3 20, Headline 17 semibold, Body 17, Callout 16, Subhead 15, Footnote 13, Caption1 12, Caption2 11).
- Color: semantic system colors (label, secondaryLabel, systemBackground, secondarySystemBackground, separator) + one tint color.
- Materials: system blur materials over content for bars and sheets; not as card decoration.
- Icons: SF Symbols matching text weight and scale.
- Spacing: 16pt margins (20 on larger screens), 8pt grid.
- Haptics: selection change, success/warning/error notifications, impact for snapping — sparingly.
- Motion: springs, interruptible, from current state; respect Reduce Motion (crossfades instead of zooms/slides).
- Tells of a web port: hamburger menus, centered web headers, custom back arrows, hover effects, web-style toasts at top, bottom sheets without grabbers, links styled as underlined text, tiny tap targets, no large titles, non-native date pickers.

## 4. Android (Material 3 essentials)
- Navigation: navigation bar (3–5 destinations) on phones, navigation rail on medium, drawer on large; top app bar (small/center/medium/large) with up arrow; system back (gesture and button) must work everywhere, predictive back animation supported.
- Components: FAB only for the single primary creative action of a screen (not on every screen); extended FAB with label when space allows; bottom sheets; dialogs; snackbars (with one action) instead of iOS-style alerts; chips for filters; segmented buttons.
- Type: Material type roles (Display L/M/S, Headline L/M/S, Title L/M/S, Body L 16sp / M 14sp / S 12sp, Label L 14sp / M 12sp / S 11sp) in `sp`, scaling to 200%.
- Color: dynamic color (Material You) where appropriate, with brand tint; tonal surfaces (surface containers) for elevation rather than shadows.
- Targets: 48×48dp, 8dp spacing between targets.
- Spacing: 4dp grid; 16dp margins on phones, 24dp on larger.
- Edge-to-edge: draw behind system bars with correct insets; status/navigation bar contrast.
- Motion: Material motion (container transform, shared axis, fade through), 200–300ms typical; respect animator duration scale (Remove animations setting).
- Tells of an iOS skin: iOS chevrons and back labels, iOS switches, action sheets instead of bottom sheets/menus, no system back handling, SF-like fonts, centered titles everywhere, swipe-back gestures fighting system back.

## 5. Cross-platform (React Native, Expo, Flutter)
- Use platform-adaptive components (or explicitly branch): navigation patterns, date/time pickers, alerts, switches, haptics.
- Animations on the UI thread (Reanimated worklets, Flutter's raster thread) — never JS-driven per-frame animation for gestures.
- `Pressable` with immediate pressed feedback (opacity/scale ~0.97, 100ms) and Android ripple.
- Safe areas via the platform library (react-native-safe-area-context, SafeArea in Flutter).
- Keyboard handling: KeyboardAvoidingView/Flutter insets tested on both OSes.
- Fonts: load custom fonts before first render; scale with `allowFontScaling`/textScaler; never clamp to 1.0.
- Lists: virtualized (FlashList/FlatList, ListView.builder) with stable keys; no ScrollView of 500 items.
- Images: cached, sized, placeholder with aspect ratio.
- Test on a real low-end Android device and an iPhone with the largest text size.

## 6. Gestures & physics
- Respond on pointer-down (immediate visual feedback); track 1:1 with the finger, respecting the grab offset.
- Interruptible: a new touch catches a moving element from its current position; never lock input during an animation.
- Release: project momentum (e.g. `projection = velocity / 1000 × d / (1 − d)` with deceleration `d ≈ 0.998`) and snap to the nearest valid resting point.
- Dismiss threshold by distance **or** velocity (e.g. velocity > ~0.11 px/ms dismisses regardless of distance).
- Rubber-band at boundaries instead of hard stops (resistance grows with distance; e.g. `offset × D × 0.55 / (D + 0.55 × |offset|)`).
- Springs: critically damped by default (damping ratio 1.0, response ~0.3–0.4s); slight bounce (damping ~0.8) only after momentum releases.
- Small hysteresis (~10px) before committing to a gesture direction; ignore extra touch points after a drag starts; use pointer capture on web.
- Every gesture has a visible alternative (button, menu) for accessibility and discoverability.

## 7. Haptics & sound
- Haptics for: confirmation of significant actions, selection changes in pickers, reaching boundaries/snaps, errors. Not for every tap, not for scrolling.
- Respect system settings; no sound by default in productivity apps.

## 8. Mobile web baseline
```html
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover, interactive-widget=resizes-content">
<meta name="theme-color" content="#f7f6f3" media="(prefers-color-scheme: light)">
<meta name="theme-color" content="#151514" media="(prefers-color-scheme: dark)">
```
```css
html { -webkit-text-size-adjust: 100%; text-size-adjust: 100%; }
body { overscroll-behavior-y: none; }                 /* root; use `contain` on inner scrollers */
button, a, [role="button"] { touch-action: manipulation; -webkit-tap-highlight-color: transparent; }
input, select, textarea { font-size: 16px; }           /* prevents iOS focus zoom */
.app { min-height: 100dvh; }  .hero { min-height: 100svh; }
.bottom-bar { padding-bottom: max(12px, env(safe-area-inset-bottom, 0px)); }
.header { padding-top: env(safe-area-inset-top, 0px); }
@media (hover: hover) and (pointer: fine) { .card:hover { /* hover styles only here */ } }
.carousel { touch-action: pan-y; overscroll-behavior-x: contain; scroll-snap-type: x mandatory; }
.control-label { user-select: none; }                 /* only on controls, never on content */
```
- If you replace the tap highlight, provide your own pressed state.
- Inputs: `inputmode`, `enterkeyhint`, `autocomplete`, `autocapitalize`.
- Use media queries and feature detection, not user-agent sniffing.
- Fixed bottom bars must not hide content (pad the page) or fight the browser toolbar.

## 9. Never ship
| Don't | Instead |
|---|---|
| `user-scalable=no` / `maximum-scale=1` | let users zoom |
| `100vh` full-height layouts | `100dvh` / `100svh` |
| inputs < 16px | 16px |
| hover-only menus/actions | visible or long-press + visible alternative |
| custom back buttons breaking system back | platform back |
| tap targets < 44pt/48dp | enlarge hit area |
| content under notch/home indicator | safe-area insets |
| JS-thread gesture animations | UI-thread/compositor animations |
| desktop typography on phones | fluid type, phone sizes |
| text clipped at large font sizes | reflow, wrap, scroll |

## 10. Checklist
- [ ] Conformance score stated (0–4) per platform.
- [ ] Navigation, back, modality match the platform.
- [ ] Targets, safe areas, keyboard handling verified on device or simulator (say which).
- [ ] Largest text size and 200% font scale: no clipping.
- [ ] Gestures interruptible with alternatives; Reduce Motion respected.
- [ ] Light/dark, low-end device performance, poor network checked.
