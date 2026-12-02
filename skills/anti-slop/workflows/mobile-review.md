# Workflow: mobile review (native apps and mobile web)

## Steps
1. **Identify platform(s)** — iOS, Android, cross-platform (RN/Expo/Flutter), mobile web/PWA. Load `mobile-and-native.md`.
2. **Evidence source** — real device, simulator/emulator, browser device emulation, or code only. State it for every finding (emulation misses safe areas, keyboard behavior, performance).
3. **Conformance** — score 0–4 per platform; list web-port or wrong-platform tells (MOB-02/03).
4. **Navigation & modality** — tab bar/nav bar/rail, back behavior (swipe-back, system back, predictive back), sheets, dialogs.
5. **Touch** — target sizes, spacing, thumb zone for primary actions, hover-only interactions, gesture alternatives.
6. **Layout** — safe areas, notches, keyboard avoidance, orientation, small (320/360) and large phones, tablets/foldables.
7. **Type & accessibility** — platform scale, largest Dynamic Type / 200% font scale, VoiceOver/TalkBack labels and order, Reduce Motion/Transparency, contrast in both themes.
8. **Motion & gestures** — 1:1 tracking, interruptibility, velocity, UI-thread animations, haptics restraint.
9. **Performance** — startup, list scrolling (virtualization), images, low-end Android, poor network/offline.
10. **Mobile web specifics** — viewport meta, `dvh/svh`, 16px inputs, zoom allowed, tap highlight + pressed states, `touch-action`, `theme-color`, safe-area `env()`.
11. **Report** — findings P0–P3 with platform, device/evidence, screenshot reference; conformance scores; **Approve/Block**.
