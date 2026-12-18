"use client";

import { motion } from "motion/react";
import { SHOPS, TAKINGS, mad, type Period, type ShopFilter } from "@/lib/data";
import { PanelHead, ShopTag } from "./ui";

export default function ShopPace({
  period,
  shop,
  onShop,
}: {
  period: Period;
  shop: ShopFilter;
  onShop: (s: ShopFilter) => void;
}) {
  const t = TAKINGS[period];
  const behind = SHOPS.filter((s) => t.shops[s.code].value / t.shops[s.code].target < t.pace - 0.05).length;

  return (
    <section aria-labelledby="pace-title" className="flex h-full flex-col">
      <PanelHead title="Shops against target" meta={behind ? `${behind} behind pace` : "All on pace"} />
      <div className="relative flex flex-1 flex-col justify-between gap-1">
        {SHOPS.map((s) => {
          const { value, target } = t.shops[s.code];
          const pct = value / target;
          const isBehind = pct < t.pace - 0.05;
          const dim = shop !== "ALL" && shop !== s.code;
          return (
            <button
              key={s.code}
              onClick={() => onShop(shop === s.code ? "ALL" : s.code)}
              aria-pressed={shop === s.code}
              className={`group grid grid-cols-[auto_1fr_auto] items-center gap-x-3 gap-y-2 rounded-xl px-2 py-2.5 text-left transition-[opacity,background-color] duration-200 hover:bg-frame/60 ${dim ? "opacity-40" : ""}`}
            >
              <ShopTag code={s.code} />
              <span className="truncate text-[13.5px]">{s.city}</span>
              <span className="tnum text-right text-[13.5px] font-medium">
                {mad(value)} <span className="font-normal text-ink-3">MAD</span>
              </span>
              <span className="col-span-3 grid grid-cols-[1fr_44px] items-center gap-3">
                <span className="relative h-2 overflow-visible rounded-full bg-frame">
                  <motion.span
                    className={`absolute inset-y-0 left-0 rounded-full ${isBehind ? "bg-signal" : "bg-ink"}`}
                    initial={false}
                    animate={{ width: `${Math.min(pct, 1) * 100}%` }}
                    transition={{ type: "spring", stiffness: 160, damping: 26 }}
                  />
                  {/* Pace marker: where this shop should be by now */}
                  <motion.span
                    aria-hidden
                    className="absolute -inset-y-1.5 w-[2px] -translate-x-1/2 rounded-full bg-ink/70"
                    initial={false}
                    animate={{ left: `${t.pace * 100}%` }}
                    transition={{ type: "spring", stiffness: 160, damping: 26 }}
                  />
                </span>
                <span className={`tnum text-right text-[12.5px] ${isBehind ? "font-medium text-signal-ink" : "text-ink-2"}`}>
                  {Math.round(pct * 100)}%
                </span>
              </span>
            </button>
          );
        })}
      </div>
      <p className="mt-3 flex items-center gap-2 px-2 text-[11.5px] text-ink-3">
        <span className="h-3 w-[2px] rounded-full bg-ink/70" />
        {t.paceLabel}, {Math.round(t.pace * 100)}% of target
        <span className="ml-auto flex items-center gap-1.5">
          <span className="size-2 rounded-full bg-signal" /> Behind pace
        </span>
      </p>
    </section>
  );
}
