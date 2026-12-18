"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { CheckIcon } from "@phosphor-icons/react";
import { STOCK, type ShopFilter } from "@/lib/data";
import { GhostButton, PanelHead, ShopTag } from "./ui";

function daysLeft(left: number, perDay: number) {
  return left / perDay;
}

function Runway({ days }: { days: number }) {
  // Seven segments, one per day of cover. Critical when under two days.
  const critical = days < 1.5;
  return (
    <span className="flex gap-[2px]" aria-hidden>
      {Array.from({ length: 7 }).map((_, i) => {
        const fill = Math.max(0, Math.min(1, days - i));
        return (
          <span key={i} className="relative h-3 w-[5px] overflow-hidden rounded-[2px] bg-frame">
            <span
              className={`absolute inset-x-0 bottom-0 ${critical ? "bg-signal" : "bg-ink"}`}
              style={{ height: `${fill * 100}%` }}
            />
          </span>
        );
      })}
    </span>
  );
}

export default function Stock({ shop }: { shop: ShopFilter }) {
  const [ordered, setOrdered] = useState<Set<string>>(new Set());
  const items = STOCK.filter((s) => shop === "ALL" || s.shop === shop).sort(
    (a, b) => daysLeft(a.left, a.perDay) - daysLeft(b.left, b.perDay),
  );
  const open = items.filter((i) => !ordered.has(i.id));

  return (
    <section aria-labelledby="stock-title" className="flex h-full flex-col">
      <PanelHead title="Running low" meta={open.length ? `${open.length} to reorder` : "All reordered"}>
        {open.length > 1 && (
          <GhostButton onClick={() => setOrdered(new Set(items.map((i) => i.id)))}>Reorder all</GhostButton>
        )}
      </PanelHead>

      {items.length === 0 ? (
        <p className="grid flex-1 place-items-center rounded-xl border border-dashed border-line-2 px-6 py-10 text-center text-[13px] text-ink-2">
          Nothing running low in this shop.
        </p>
      ) : (
        <ul className="-mx-2 flex flex-col">
          <AnimatePresence initial={false} mode="popLayout">
            {items.map((item) => {
              const d = daysLeft(item.left, item.perDay);
              const done = ordered.has(item.id);
              return (
                <motion.li
                  key={item.id}
                  layout
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
                  className="grid grid-cols-[auto_1fr_auto_auto] items-center gap-3 rounded-lg px-2 py-2.5 transition-colors hover:bg-frame/50 [&+&]:border-t [&+&]:border-line"
                >
                  <ShopTag code={item.shop} dim={done} />
                  <span className={`min-w-0 transition-opacity ${done ? "opacity-45" : ""}`}>
                    <span className="block truncate text-[13.5px]">{item.product}</span>
                    <span className="tnum block text-[12px] text-ink-3">
                      {item.size} · {item.left} left · sells {item.perDay}/day
                    </span>
                  </span>
                  <span className={`flex flex-col items-end gap-1 transition-opacity ${done ? "opacity-45" : ""}`}>
                    <Runway days={d} />
                    <span className={`tnum text-[11.5px] ${d < 1.5 ? "font-medium text-signal-ink" : "text-ink-3"}`}>
                      {d < 1 ? "Out tomorrow" : `${Math.floor(d)} ${Math.floor(d) === 1 ? "day" : "days"}`}
                    </span>
                  </span>
                  <button
                    onClick={() =>
                      setOrdered((prev) => {
                        const next = new Set(prev);
                        if (next.has(item.id)) next.delete(item.id);
                        else next.add(item.id);
                        return next;
                      })
                    }
                    aria-pressed={done}
                    className={`relative h-8 w-[92px] overflow-hidden rounded-lg text-[12.5px] font-medium transition-colors ${done ? "bg-[#e6f2eb] text-good" : "bg-ink text-white hover:bg-[#2b2b29]"}`}
                  >
                    <AnimatePresence mode="popLayout" initial={false}>
                      <motion.span
                        key={done ? "done" : "todo"}
                        initial={{ y: 14, opacity: 0 }}
                        animate={{ y: 0, opacity: 1 }}
                        exit={{ y: -14, opacity: 0 }}
                        transition={{ type: "spring", stiffness: 520, damping: 34 }}
                        className="absolute inset-0 flex items-center justify-center gap-1"
                      >
                        {done ? (
                          <>
                            <CheckIcon size={13} weight="bold" /> Ordered
                          </>
                        ) : (
                          "Reorder"
                        )}
                      </motion.span>
                    </AnimatePresence>
                  </button>
                </motion.li>
              );
            })}
          </AnimatePresence>
        </ul>
      )}
    </section>
  );
}
