@AGENTS.md

# Project

Dashboard built with Next.js 16 (App Router, `src/`), React 19, Tailwind CSS 4, Motion, GSAP and three.js.

## Stack notes

- **Motion** (the package formerly called Framer Motion): import from `motion/react`, never `framer-motion`.
- **GSAP**: import `gsap`, `ScrollTrigger`, `SplitText` and `useGSAP` from `@/lib/gsap`. Plugins are registered there once. Use `useGSAP` with a `scope` instead of `useEffect`.
- **three.js**: use React Three Fiber and drei. Canvases are client-only: put them behind `next/dynamic` with `ssr: false` in a client component (see `src/components/three/SceneClient.tsx`).
- **Blender**: `.blend` sources go in `blender/`, `.glb` exports in `public/models/`. See `blender/README.md`.
- Tailwind 4 is configured in CSS (`src/app/globals.css`, `@theme`), not in a `tailwind.config` file.

## Design

- Look: aluminium-grey frame (`frame`) around one white sheet (`sheet`); sections are split by hairlines, not floating cards.
- Colour: ink on grey. International orange (`signal`) is only for things that need the owner (behind pace, late, out of stock, no cover, the "now" line). Green only for good deltas and completed actions.
- Shops are told apart by 3-letter codes (CAS, RBA, MRK, FES), never by a colour per shop.
- Type: Host Grotesk for UI, Doto (dot matrix, round dots) only for the headline figure, Geist Mono only for codes and order numbers.
- Motion: Motion for UI state (sidebar, segmented pills, lists, number roll); GSAP for chart drawing (bars, shift timeline). Respect reduced motion.
- All figures live in `src/lib/data.ts` and are demo data.
- Write copy with the `no-ai-slop` skill. Do not use the Impeccable skill on this project: the owner rejected its output.
