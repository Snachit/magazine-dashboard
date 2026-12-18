"use client";

import { useRef, useState } from "react";
import { CheckIcon, PlusIcon } from "@phosphor-icons/react";
import { gsap, useGSAP } from "@/lib/gsap";
import { DEMO_NOW, GAPS, SHIFTS, SHOPS, type ShopFilter } from "@/lib/data";
import { PanelHead, ShopTag } from "./ui";

const OPEN = 8;
const CLOSE = 22;
const pos = (h: number) => ((h - OPEN) / (CLOSE - OPEN)) * 100;
const hh = (h: number) => `${String(Math.floor(h)).padStart(2, "0")}:${String(Math.round((h % 1) * 60)).padStart(2, "0")}`;

export default function Shifts({ shop }: { shop: ShopFilter }) {
  const scope = useRef<HTMLDivElement>(null);
  const [assigned, setAssigned] = useState<Set<string>>(new Set());
  const shops = SHOPS.filter((s) => shop === "ALL" || s.code === shop);
  const onNow = SHIFTS.filter((s) => (shop === "ALL" || s.shop === shop) && s.start <= DEMO_NOW.hour && s.end > DEMO_NOW.hour).length;

  useGSAP(
    () => {
      gsap.matchMedia().add("(prefers-reduced-motion: no-preference)", () => {
        gsap.fromTo(".shift", { scaleX: 0 }, { scaleX: 1, transformOrigin: "0% 50%", duration: 0.8, ease: "expo.out", stagger: 0.035 });
        gsap.fromTo(".now-line", { scaleY: 0 }, { scaleY: 1, transformOrigin: "50% 0%", duration: 0.6, ease: "power3.out", delay: 0.15 });
      });
    },
    { scope, dependencies: [shop], revertOnUpdate: true },
  );

  return (
    <section aria-labelledby="shifts-title" className="flex h-full flex-col">
      <PanelHead title="On the floor today" meta={`${onNow} working now`} />
      <div ref={scope} className="relative">
        {/* Hour scale */}
        <div className="grid grid-cols-[112px_1fr] gap-3">
          <span />
          <div className="relative h-5 text-[11px] text-ink-3">
            {[8, 10, 12, 14, 16, 18, 20, 22].filter((h) => Math.abs(h - DEMO_NOW.hour) > 0.75).map((h) => (
              <span key={h} className={`tnum absolute ${h === OPEN ? "" : h === CLOSE ? "-translate-x-full" : "-translate-x-1/2"}`} style={{ left: `${pos(h)}%` }}>
                {h}
              </span>
            ))}
          </div>
        </div>

        <div className="relative">
          {/* Now line, drawn over every row */}
          <div className="pointer-events-none absolute inset-y-0 left-[124px] right-0">
            {[8, 10, 12, 14, 16, 18, 20, 22].map((h) => (
              <span key={h} className="absolute inset-y-0 w-px bg-line" style={{ left: `${pos(h)}%` }} />
            ))}
            <span className="now-line absolute -top-1 bottom-0 z-10 w-[2px] -translate-x-1/2 rounded-full bg-signal" style={{ left: `${pos(DEMO_NOW.hour)}%` }}>
              <span className="tnum absolute -top-5 left-1/2 -translate-x-1/2 rounded bg-signal px-1 text-[10px] font-medium leading-4 text-white">
                {DEMO_NOW.time}
              </span>
            </span>
          </div>

          {shops.map((s) => {
            const people = SHIFTS.filter((p) => p.shop === s.code);
            const gaps = GAPS.filter((g) => g.shop === s.code);
            return (
              <div key={s.code} className="border-t border-line py-1.5 first:border-t-0">
                {people.map((p) => {
                  const worked = Math.max(0, Math.min(DEMO_NOW.hour, p.end) - p.start) / (p.end - p.start);
                  return (
                    <div key={p.name} className="grid h-7 grid-cols-[112px_1fr] items-center gap-3">
                      <span className="flex min-w-0 items-center gap-2 text-[12.5px]">
                        <ShopTag code={s.code} dim />
                        <span className="truncate">{p.name}</span>
                      </span>
                      <span className="relative h-full">
                        <span
                          title={`${p.name} · ${hh(p.start)}–${hh(p.end)}`}
                          className="shift absolute top-1/2 flex h-[14px] -translate-y-1/2 overflow-hidden rounded-[4px] bg-ink/12"
                          style={{ left: `${pos(p.start)}%`, width: `${pos(p.end) - pos(p.start)}%` }}
                        >
                          <span className="h-full bg-ink" style={{ width: `${worked * 100}%` }} />
                        </span>
                      </span>
                    </div>
                  );
                })}
                {gaps.map((g) => {
                  const key = `${g.shop}-${g.start}`;
                  const done = assigned.has(key);
                  return (
                    <div key={key} className="grid h-8 grid-cols-[112px_1fr] items-center gap-3">
                      <span className={`text-[12px] ${done ? "text-good" : "font-medium text-signal-ink"}`}>
                        {done ? "Cover requested" : "Nobody on shift"}
                      </span>
                      <span className="relative h-full">
                        <span
                          className={`shift absolute top-1/2 flex h-6 -translate-y-1/2 items-center justify-end rounded-md border border-dashed pr-1 transition-colors ${done ? "border-good/50 bg-[#e6f2eb]" : "border-signal/70 bg-signal-soft"}`}
                          style={{ left: `${pos(g.start)}%`, width: `${pos(g.end) - pos(g.start)}%` }}
                        >
                          <button
                            onClick={() => setAssigned((prev) => new Set(prev).add(key))}
                            disabled={done}
                            className={`inline-flex h-[18px] items-center gap-1 whitespace-nowrap rounded px-1.5 text-[11px] font-medium transition-colors ${done ? "text-good" : "bg-signal text-white hover:bg-signal-ink"}`}
                          >
                            {done ? <CheckIcon size={11} weight="bold" /> : <PlusIcon size={11} weight="bold" />}
                            {done ? "Sent" : "Find cover"}
                            {!done && <span className="tnum hidden sm:inline">{g.start}–{g.end}</span>}
                          </button>
                        </span>
                      </span>
                    </div>
                  );
                })}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
