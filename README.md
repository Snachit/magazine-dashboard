# Magasins dashboard

An overview screen for someone who owns several shops. It shows four shops side by side: Casablanca, Rabat, Marrakech and Fès. You can see today's takings, which shop is behind its target, what is about to run out, which orders are late and who is working right now.

All figures are demo data (see [Data](#data)). Amounts are in Moroccan dirham (MAD).

![Overview](docs/screenshots/overview.png)

## What's on the screen

**Takings.** The day's total is in a dot-matrix figure, with a bar for each hour (or day, for the week and month views). The hour in progress is orange. Hours still to come show last week's figure as a hatched outline. Hover a bar to compare it with the same hour last week.

**Shops against target.** Each shop has a bar towards its target and a marker for where it should be by now. A shop more than 5 points under that marker turns orange.

**Running low.** Products sorted by how many days of stock are left, with a seven-day gauge. "Reorder" marks a line as ordered.

**Orders.** Three tabs: *Needs you* (late or waiting), *Moving* (packing or on the way) and *Done*. Cancelled orders stay in the list, struck through.

**On the floor today.** Every shift on one 08:00 to 22:00 axis. The part already worked is black, and an orange line marks the current time. Hours with nobody on shift are flagged and have a "Find cover" button.

![Shift timeline and stock](docs/screenshots/floor.png)

### Filters and menu

- Switch between **Today**, **This week** and **December** at the top right. The figures roll to their new values and the chart redraws.
- Click a shop in the menu or in the target panel to filter the whole page to that shop. Click it again, or the chip in the header, to clear the filter.
- Collapse the side menu with the button next to the name or by pressing `[`. Collapsed, it shows icons with labels on hover, and the orange alert dots stay visible. The page remembers your choice.

![Collapsed menu, December, Fès only](docs/screenshots/collapsed-filtered.png)

On phones the menu becomes a drawer and the panels stack.

| Overview | Menu |
| --- | --- |
| <img src="docs/screenshots/mobile.png" width="300" alt="Overview on a phone"> | <img src="docs/screenshots/mobile-menu.png" width="300" alt="Menu drawer on a phone"> |

## Design rules

- A grey frame holds one white sheet. Thin lines split the sections, so there are no floating cards.
- Orange is reserved for things the owner has to act on: a shop behind pace, a late order, stock running out, an unstaffed shift, and the current-time line. Green marks good changes and finished actions.
- Shops are told apart by three-letter codes (CAS, RBA, MRK, FES), not by colour.
- Fonts: [Host Grotesk](https://fonts.google.com/specimen/Host+Grotesk) for the interface, [Doto](https://fonts.google.com/specimen/Doto) with round dots for the headline figure, and Geist Mono for shop codes and order numbers.
- Motion shows a change of state: the menu, the tab pills, list updates, the figures and the charts redrawing. The page respects the system's reduce-motion setting.

## Stack

- [Next.js 16](https://nextjs.org) (App Router) and React 19
- [Tailwind CSS 4](https://tailwindcss.com). Theme tokens live in `src/app/globals.css`.
- [Motion](https://motion.dev) for interface animation (menu, pills, lists, number roll)
- [GSAP](https://gsap.com) for drawing the charts (bars, shift timeline)
- [Phosphor](https://phosphoricons.com) icons
- three.js with React Three Fiber and drei. It's installed but not used on this screen yet. Blender exports go in `public/models/` (see `blender/README.md`).

## Run it

Requires Node 20.9 or newer.

```sh
npm install
npm run dev
```

Then open http://localhost:3000.

| Command | What it does |
| --- | --- |
| `npm run dev` | Development server |
| `npm run build` | Production build |
| `npm start` | Serve the production build |
| `npm run lint` | ESLint |
| `npm run gltf -- <file.glb> -o <Component.tsx>` | Turn a Blender export into a React component |

## Project layout

```
src/
  app/                 layout, page, global styles and theme tokens
  components/
    dashboard/         Dashboard (shell), Sidebar, Takings, ShopPace,
                       Stock, Orders, Shifts, ui (shared controls)
    three/             client-only three.js canvas, ready for 3D work
  lib/
    data.ts            demo data and number formatting
    gsap.ts            GSAP with its plugins registered once
docs/screenshots/      images used in this README
blender/               .blend sources
```

## Data

Every number, name and product in `src/lib/data.ts` is made up. The demo clock is fixed at Thursday 17 December, 15:40, so the page looks the same on every load. Swap that file for a real data source when there is one.

Only the overview is built so far. Sales, Stock, Orders, Staff & shifts and Suppliers open a placeholder, and "New order" does nothing yet.
