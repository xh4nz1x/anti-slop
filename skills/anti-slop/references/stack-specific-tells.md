# Stack-specific tells

> **TL;DR**
> - Every stack has a "fresh install" look. Shipping it untouched reads as template. Own the defaults through tokens: radius, color, type, density, motion.
> - Below: the tells per stack and how to make each look owned, without fighting the library.

## Freshness
Library defaults change. These sections describe the defaults each stack shipped at the date below; check the current release before relying on a tell, and update the row when you do.

| Stack | Section | Last reviewed |
|---|---|---|
| Tailwind CSS | 1 | 2026-12 |
| shadcn/ui and Radix | 2 | 2026-12 |
| MUI | 3 | 2026-12 |
| Bootstrap | 4 | 2026-12 |
| Chakra, Mantine, Ant Design | 5 | 2026-12 |
| Next.js and Vercel-style templates | 6 | 2026-12 |
| Webflow, Framer, site builders | 7 | 2026-12 |
| SwiftUI | 8 | 2026-12 |
| Jetpack Compose | 9 | 2026-12 |
| Flutter | 10 | 2026-12 |
| React Native and Expo | 11 | 2026-12 |

## Contents
1. Tailwind CSS · 2. shadcn/ui & Radix · 3. MUI / Material on the web · 4. Bootstrap · 5. Chakra / Mantine / Ant Design · 6. Next.js/Vercel-style templates · 7. Webflow / Framer / site builders · 8. SwiftUI · 9. Jetpack Compose · 10. Flutter · 11. React Native / Expo · 12. Generic AI-generated code tells

## 1. Tailwind CSS
Tells: `bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500`; `text-transparent bg-clip-text` headings; `rounded-2xl shadow-xl` on everything; `animate-pulse`/`animate-ping` decor; `backdrop-blur-*` cards; `bg-slate-950` + `ring-white/10` glow; `tracking-widest uppercase text-xs` eyebrows; arbitrary values `mt-[13px]`, `w-[347px]`; `hover:scale-105`; `transition-all`; default palette names (`indigo-600`, `violet-500`) as brand; `text-gray-400` body on white (contrast fail).
Owned: define theme tokens (`@theme` in v4 or `theme.extend`) for semantic colors, radius, spacing, fonts; use semantic class names (`bg-surface`, `text-muted`, `rounded-card`); remove arbitrary values; `transition-colors`/`transition-transform` with token durations; logical utilities (`ms-*`, `ps-*`, `text-start`); a small set of component classes or components for repeated patterns.

## 2. shadcn/ui & Radix
Tells: untouched zinc/slate neutral theme with default `--radius: 0.5rem`; default `Card` with `CardHeader/CardTitle/CardDescription` for every block; the stock dashboard example (sidebar + 4 KPI cards + area chart + recent sales); Lucide icons in every button; default `Badge` variants used as decoration; `Sonner` toasts for every feedback.
Owned: edit the CSS variables (neutrals tinted toward the world, accent, radius scale, fonts); adjust component variants (sizes, densities) in the copied source, that's the point of shadcn; restructure layouts beyond the example blocks; keep Radix behavior (a11y) intact.

## 3. MUI / Material on the web
Tells: default Roboto + blue `#1976d2` primary + elevation shadows on paper; AppBar + Drawer stock layout; all-caps buttons; ripples everywhere on desktop.
Owned: `createTheme` with your palette, typography (sentence-case buttons: `textTransform: 'none'`), shape radius, component overrides for density; reduce elevation in favor of borders; consider Material 3 tokens if going Material, fully.

## 4. Bootstrap
Tells: `btn-primary` blue, default navbar, jumbotron-style hero, card decks, default shadows and 0.375rem radius.
Owned: Sass variables / CSS custom properties for colors, fonts, radius, spacing; custom component styles; drop unused components.

## 5. Chakra / Mantine / Ant Design
Tells: default theme colors (teal/blue), default radius and shadows, Ant's dense admin look with blue primary used for everything.
Owned: theme objects with semantic tokens; component default props for sizes; one primary per view (Ant's habit of many primary buttons).

## 6. Next.js/Vercel-style templates
Tells: black page, white text, Geist + Geist Mono, grid background with radial fade, glowing border cards, "Deploy" pill, animated beam lines, marquee logos.
Owned: if the product is a developer tool, keep restraint but find its own world (signature detail, accent, real terminal output); otherwise abandon the aesthetic entirely.

## 7. Webflow / Framer / site builders
Tells: template section order unchanged, template animations (fade-up stagger on every block), placeholder copy partially replaced, stock icon sets, default "Made in Framer" badge.
Owned: rebuild the structure from content; remove template interactions; replace all copy and imagery. Note: detecting a builder in source is not evidence of slop by itself.

## 8. SwiftUI
Tells: `List` with default insets for marketing-like screens, `.shadow()` on cards, gradients via `LinearGradient` purple→blue, custom back buttons breaking swipe-back, fixed font sizes instead of text styles, ignoring Dynamic Type.
Owned: semantic colors and text styles (`.font(.body)`), SF Symbols, native navigation (`NavigationStack`), sheets with detents, tint color as the brand accent, `.sensoryFeedback`, accessibility modifiers.

## 9. Jetpack Compose
Tells: default Material 3 purple baseline theme (`#6750A4`), FAB on every screen, cards with elevation everywhere, ignoring dynamic color and edge-to-edge insets.
Owned: custom `ColorScheme` (or dynamic color with brand seed), typography mapped to brand font, shapes, `Scaffold` with proper insets, predictive back, `sp` units.

## 10. Flutter
Tells: default `ThemeData` blue/purple seed, Material widgets on iOS without adaptation (`Switch` vs `CupertinoSwitch`), `Card` + `ListTile` everywhere, Roboto on iOS.
Owned: `ThemeData`/`ColorScheme.fromSeed` with brand seed, adaptive widgets (`.adaptive` constructors), platform-aware navigation, text scaling respected, `SafeArea`.

## 11. React Native / Expo
Tells: web-like layouts (centered narrow columns), custom headers ignoring platform conventions, `TouchableOpacity` with 0.2 opacity everywhere, JS-driven animations stuttering, `allowFontScaling={false}`.
Owned: platform navigation (React Navigation native stack), `Pressable` with platform feedback (ripple on Android), Reanimated on the UI thread, safe-area context, font scaling on, platform-specific components where conventions differ.

## 12. Generic AI-generated code tells
- Placeholder names (`Section1`, `FeatureCard`, `handleClick2`), duplicated near-identical components, unused imports, invented package names or APIs, `any` everywhere, inline styles mixed with utility classes, magic numbers, comments narrating the obvious ("// This is the hero section"), forms without handlers, `console.log` leftovers, `key={index}` on dynamic lists, `dangerouslySetInnerHTML` for plain text.
- Fix: verify imports exist and build passes; consolidate components; name by meaning; remove dead code; wire or remove fake interactions.
