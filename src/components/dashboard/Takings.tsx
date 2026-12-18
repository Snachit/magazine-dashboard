"use client";

import { useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ArrowUpRightIcon } from "@phosphor-icons/react";
import { gsap, useGSAP } from "@/lib/gsap";
import { BARS, SHOPS, TAKINGS, mad, type Period, type ShopFilter } from "@/lib/data";
import { DotNumber } from "./ui";

function totals(period: Period, shop: ShopFilter) {
  const t = TAKINGS[period].shops;
  const all = Object.values(t).reduce((a, s) => a + s.value, 0);
  const value = shop === "ALL" ? all : t[shop].value;
  return { value, share: value / all };
}

const STEP: Record<Period, number> = { today: 2, week: 1, month: 5 };
const AHEAD_LABEL: Record<Period, string> = { today: "Last Thursday", week: "Last week", month: "November" };

export default function Takings({ period, shop }: { period: Period; shop: ShopFilter }) {
  const { value, share } = totals(period, shop);
  const bars = BARS[period].map((b) => ({
    ...b,
    value: b.value === null ? null : b.value * share,
    previous: b.previous * share,
  }));
  const max = Math.max(...bars.map((b) => Math.max(b.value ?? 0, b.previous))) * 1.08;
  const t = TAKINGS[period];
  const shopName = shop === "ALL" ? "All shops" : SHOPS.find((s) => s.code === shop)!.city;
  const [hover, setHover] = useState<number | null>(null);
  const chart = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      gsap.matchMedia().add("(prefers-reduced-motion: no-preference)", () => {
        gsap.fromTo(
          ".bar-fill",
          { scaleY: 0 },
          { scaleY: 1, duration: 0.7, ease: "expo.out", stagger: { each: 0.018 }, transformOrigin: "50% 100%" },
        );
        gsap.fromTo(".bar-ghost", { opacity: 0 }, { opacity: 1, duration: 0.5, delay: 0.25, stagger: 0.01 });
      });
    },
    { scope: chart, dependencies: [period, shop], revertOnUpdate: true },
  );

  return (
    <section aria-labelledby="takings-title" className="flex h-full flex-col">
      <div className="flex flex-wrap items-end gap-x-6 gap-y-2">
        <div>
          <h2 id="takings-title" className="text-[14px] font-medium">
            Takings <span className="font-normal text-ink-3">· {shopName}</span>
          </h2>
          <p className="mt-2 flex items-baseline gap-2 leading-none">
            <DotNumber value={value} className="text-[60px] font-[800] tracking-[-0.01em] sm:text-[72px]" />
            <span className="text-[15px] font-medium text-ink-2">MAD</span>
          </p>
        </div>
        <AnimatePresence mode="wait" initial={false}>
          <motion.p
            key={period}
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.18 }}
            className="mb-1.5 flex items-center gap-1.5 text-[13px] text-ink-2"
          >
            <span className="inline-flex items-center gap-0.5 rounded-full bg-[#e6f2eb] px-1.5 py-0.5 font-medium text-good">
              <ArrowUpRightIcon size={12} weight="bold" />
              {t.delta}%
            </span>
            vs {t.compare}
          </motion.p>
        </AnimatePresence>
      </div>

      {/* Bar chart */}
      <div ref={chart} className="relative mt-7 flex min-h-[170px] flex-1 flex-col" onMouseLeave={() => setHover(null)}>
        <div className="relative flex flex-1 items-end gap-[3px] sm:gap-1.5">
          {/* Gridlines */}
          <div aria-hidden className="pointer-events-none absolute inset-0 flex flex-col justify-between">
            {[0, 1, 2, 3].map((i) => (
              <span key={i} className="h-px bg-line" />
            ))}
          </div>
          {bars.map((b, i) => {
            const h = ((b.value ?? 0) / max) * 100;
            const ph = (b.previous / max) * 100;
            const isHover = hover === i;
            return (
              <button
                key={`${period}-${b.label}`}
                type="button"
                aria-label={`${b.label}: ${b.value === null ? `${AHEAD_LABEL[period]} ${mad(b.previous)}` : mad(b.value)} MAD`}
                onMouseEnter={() => setHover(i)}
                onFocus={() => setHover(i)}
                className="group relative flex h-full flex-1 cursor-default items-end justify-center focus-visible:outline-none"
              >
                {b.value === null ? (
                  <span
                    className="bar-ghost absolute bottom-0 w-full rounded-[4px] border border-dashed border-line-2 bg-[repeating-linear-gradient(135deg,transparent_0_4px,var(--color-line)_4px_5px)]"
                    style={{ height: `${ph}%` }}
                  />
                ) : (
                  <>
                    <span
                      className={`bar-fill absolute bottom-0 w-full rounded-[4px] transition-[background-color,opacity] duration-200 ${b.state === "live" ? "bg-signal" : isHover ? "bg-ink" : "bg-[#2b2b29]"} ${hover !== null && !isHover && b.state !== "live" ? "opacity-35" : ""}`}
                      style={{ height: `${h}%` }}
                    />
                    <span
                      aria-hidden
                      className="bar-ghost absolute left-[-3px] right-[-3px] h-[2px] rounded-full bg-[#b9b9b3]"
                      style={{ bottom: `${ph}%` }}
                    />
                  </>
                )}
                <AnimatePresence>
                  {isHover && (
                    <motion.span
                      initial={{ opacity: 0, y: 4, scale: 0.96 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: 2 }}
                      transition={{ duration: 0.14 }}
                      className="pointer-events-none absolute z-10 -translate-y-2 whitespace-nowrap rounded-lg bg-ink px-2.5 py-1.5 text-left text-[11.5px] leading-snug text-white shadow-[0_6px_20px_rgba(0,0,0,.2)]"
                      style={{ bottom: `${Math.max(h, ph)}%` }}
                    >
                      <span className="block text-white/60">{b.label}</span>
                      {b.value === null ? (
                        <span className="tnum block">
                          {AHEAD_LABEL[period]}: {mad(b.previous)} MAD
                        </span>
                      ) : (
                        <>
                          <span className="tnum block font-medium">{mad(b.value)} MAD{b.state === "live" ? " so far" : ""}</span>
                          <span className="tnum block text-white/60">
                            {AHEAD_LABEL[period]}: {mad(b.previous)}
                          </span>
                        </>
                      )}
                    </motion.span>
                  )}
                </AnimatePresence>
              </button>
            );
          })}
        </div>
        {/* Axis labels */}
        <div aria-hidden className="mt-2 flex gap-[3px] sm:gap-1.5">
          {bars.map((b, i) => (
            <span
              key={b.label}
              className={`tnum flex-1 text-center text-[11px] ${b.state === "live" ? "font-medium text-signal-ink" : "text-ink-3"}`}
            >
              {i % STEP[period] === 0 || b.state === "live" ? b.label : ""}
            </span>
          ))}
        </div>
        <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-[11.5px] text-ink-3">
          <span className="flex items-center gap-1.5">
            <span className="size-2 rounded-[2px] bg-[#2b2b29]" /> Takings
          </span>
          <span className="flex items-center gap-1.5">
            <span className="size-2 rounded-[2px] bg-signal" /> In progress
          </span>
          <span className="flex items-center gap-1.5">
            <span className="h-[2px] w-2.5 rounded-full bg-ink-3/70" /> {AHEAD_LABEL[period]}
          </span>
        </div>
      </div>
    </section>
  );
}
