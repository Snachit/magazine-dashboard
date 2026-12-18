"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ORDERS, mad, type OrderStatus, type ShopFilter } from "@/lib/data";
import { PanelHead, Segmented, ShopTag } from "./ui";

type Tab = "attention" | "moving" | "done";

const GROUPS: Record<Tab, OrderStatus[]> = {
  attention: ["late", "pending"],
  moving: ["packing", "delivering"],
  done: ["delivered", "cancelled"],
};

const STATUS: Record<OrderStatus, { label: string; dot: string; text: string }> = {
  late: { label: "Late", dot: "bg-signal", text: "text-signal-ink font-medium" },
  pending: { label: "Waiting", dot: "bg-[#c9a227]", text: "text-ink" },
  packing: { label: "Packing", dot: "bg-ink", text: "text-ink" },
  delivering: { label: "On the way", dot: "bg-ink", text: "text-ink" },
  delivered: { label: "Delivered", dot: "bg-good", text: "text-ink-2" },
  cancelled: { label: "Cancelled", dot: "bg-ink-3", text: "text-ink-3 line-through decoration-ink-3/60" },
};

export default function Orders({ shop }: { shop: ShopFilter }) {
  const [tab, setTab] = useState<Tab>("attention");
  const scoped = ORDERS.filter((o) => shop === "ALL" || o.shop === shop);
  const count = (t: Tab) => scoped.filter((o) => GROUPS[t].includes(o.status)).length;
  const list = scoped.filter((o) => GROUPS[tab].includes(o.status));

  return (
    <section aria-labelledby="orders-title" className="flex h-full flex-col">
      <PanelHead title="Orders" meta={`${scoped.length} today`} />
      <div className="mb-3">
        <Segmented
          id="orders"
          size="sm"
          label="Order status"
          value={tab}
          onChange={setTab}
          options={[
            { id: "attention", label: <>Needs you <Count n={count("attention")} alert /></> },
            { id: "moving", label: <>Moving <Count n={count("moving")} /></> },
            { id: "done", label: <>Done <Count n={count("done")} /></> },
          ]}
        />
      </div>
      <ul className="-mx-2 flex flex-col">
        <AnimatePresence initial={false} mode="popLayout">
          {list.length === 0 && (
            <motion.li
              key="empty"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="mx-2 rounded-xl border border-dashed border-line-2 px-4 py-8 text-center text-[13px] text-ink-2"
            >
              {tab === "attention" ? "Nothing waiting on you." : "No orders here yet."}
            </motion.li>
          )}
          {list.map((o, i) => {
            const s = STATUS[o.status];
            return (
              <motion.li
                key={o.id}
                layout
                initial={{ opacity: 0, x: -8 }}
                animate={{ opacity: 1, x: 0, transition: { delay: i * 0.03, duration: 0.24, ease: [0.16, 1, 0.3, 1] } }}
                exit={{ opacity: 0, x: 8, transition: { duration: 0.12 } }}
                className="grid grid-cols-[auto_1fr_auto] items-center gap-3 rounded-lg px-2 py-2.5 transition-colors hover:bg-frame/50 [&+&]:border-t [&+&]:border-line"
              >
                <ShopTag code={o.shop} />
                <span className="min-w-0">
                  <span className="flex items-baseline gap-2 text-[13.5px]">
                    <span className="font-mono text-[12px] text-ink-3">#{o.id}</span>
                    <span className="truncate">{o.customer}</span>
                  </span>
                  <span className="flex items-center gap-1.5 text-[12px]">
                    <span className={`size-1.5 rounded-full ${s.dot}`} />
                    <span className={s.text}>{s.label}</span>
                    <span className="text-ink-3">· {o.when}</span>
                  </span>
                </span>
                <span className="tnum text-right">
                  <span className="block text-[13.5px] font-medium">{mad(o.total)}</span>
                  <span className="block text-[11.5px] text-ink-3">{o.items} items</span>
                </span>
              </motion.li>
            );
          })}
        </AnimatePresence>
      </ul>
    </section>
  );
}

function Count({ n, alert }: { n: number; alert?: boolean }) {
  return (
    <span
      className={`tnum ml-1 inline-grid min-w-[18px] place-items-center rounded-full px-1 text-[10.5px] leading-[16px] ${alert && n > 0 ? "bg-signal text-white" : "bg-frame-2 text-ink-2"}`}
    >
      {n}
    </span>
  );
}
