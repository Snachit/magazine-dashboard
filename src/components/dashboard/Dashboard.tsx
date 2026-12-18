"use client";

import { useCallback, useEffect, useState } from "react";
import { AnimatePresence, MotionConfig, motion } from "motion/react";
import { ListIcon, PlusIcon, XIcon } from "@phosphor-icons/react";
import { DEMO_NOW, PERIODS, SHOPS, type Period, type ShopFilter } from "@/lib/data";
import Sidebar, { type View } from "./Sidebar";
import Takings from "./Takings";
import ShopPace from "./ShopPace";
import Stock from "./Stock";
import Orders from "./Orders";
import Shifts from "./Shifts";
import { Segmented } from "./ui";

const STORAGE_KEY = "magasins:sidebar-collapsed";

const TITLES: Record<View, string> = {
  overview: "Overview",
  sales: "Sales",
  stock: "Stock",
  orders: "Orders",
  staff: "Staff & shifts",
  suppliers: "Suppliers",
};

const rise = {
  hidden: { opacity: 0, y: 10 },
  show: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: { delay: 0.05 + i * 0.06, duration: 0.5, ease: [0.16, 1, 0.3, 1] as const },
  }),
};

export default function Dashboard() {
  const [collapsed, setCollapsed] = useState(false);
  const [ready, setReady] = useState(false);
  const [drawer, setDrawer] = useState(false);
  const [view, setView] = useState<View>("overview");
  const [period, setPeriod] = useState<Period>("today");
  const [shop, setShop] = useState<ShopFilter>("ALL");

  // Restore the menu state without animating it on first paint.
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- reading a browser-only preference after hydration
    setCollapsed(localStorage.getItem(STORAGE_KEY) === "1");
    const id = requestAnimationFrame(() => setReady(true));
    return () => cancelAnimationFrame(id);
  }, []);

  const toggle = useCallback(() => {
    setCollapsed((c) => {
      localStorage.setItem(STORAGE_KEY, c ? "0" : "1");
      return !c;
    });
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const el = e.target as HTMLElement;
      if (el.closest("input, textarea, [contenteditable]")) return;
      if (e.key === "[" && !e.metaKey && !e.ctrlKey) {
        e.preventDefault();
        toggle();
      }
      if (e.key === "Escape") setDrawer(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [toggle]);

  const pickView = (v: View) => {
    setView(v);
    setDrawer(false);
  };
  const shopInfo = SHOPS.find((s) => s.code === shop);

  return (
    <MotionConfig reducedMotion="user">
      <div className="flex h-dvh">
        {/* Desktop menu */}
        <div className="hidden lg:block">
          <Sidebar
            collapsed={collapsed}
            onToggle={toggle}
            view={view}
            onView={pickView}
            shop={shop}
            onShop={setShop}
            instant={!ready}
          />
        </div>

        {/* Mobile drawer */}
        <AnimatePresence>
          {drawer && (
            <>
              <motion.div
                className="fixed inset-0 z-40 bg-ink/25 lg:hidden"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={() => setDrawer(false)}
              />
              <motion.div
                role="dialog"
                aria-modal
                aria-label="Menu"
                className="fixed inset-y-0 left-0 z-50 bg-frame shadow-[8px_0_40px_rgba(0,0,0,.15)] lg:hidden"
                initial={{ x: "-100%" }}
                animate={{ x: 0 }}
                exit={{ x: "-100%" }}
                transition={{ type: "spring", stiffness: 420, damping: 42 }}
              >
                <Sidebar
                  collapsed={false}
                  onToggle={() => setDrawer(false)}
                  view={view}
                  onView={pickView}
                  shop={shop}
                  onShop={(s) => {
                    setShop(s);
                    setDrawer(false);
                  }}
                  instant
                  drawer
                />
              </motion.div>
            </>
          )}
        </AnimatePresence>

        {/* Sheet */}
        <main className="min-w-0 flex-1 p-0 lg:py-2 lg:pr-2">
          <div className="h-full overflow-y-auto bg-sheet lg:rounded-[16px] lg:shadow-[0_0_0_1px_var(--color-line-2),0_1px_3px_rgba(0,0,0,.05),0_12px_32px_-12px_rgba(0,0,0,.08)]">
            <header className="sticky top-0 z-20 flex flex-wrap items-center gap-x-4 gap-y-3 border-b border-line bg-sheet px-5 py-4 sm:px-8 lg:rounded-t-[16px]">
              <button
                onClick={() => setDrawer(true)}
                aria-label="Open menu"
                className="-ml-1 grid size-9 place-items-center rounded-lg text-ink-2 hover:bg-frame lg:hidden"
              >
                <ListIcon size={20} />
              </button>
              <div className="min-w-0">
                <h1 className="text-[20px] font-semibold leading-tight tracking-[-0.02em]">{TITLES[view]}</h1>
                <p className="tnum text-[12.5px] text-ink-3">
                  {DEMO_NOW.label} · {DEMO_NOW.time}
                  <span className="ml-2 rounded-full border border-line-2 px-1.5 py-px text-[10.5px] text-ink-2">Demo data</span>
                </p>
              </div>

              <AnimatePresence>
                {shopInfo && (
                  <motion.button
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.9 }}
                    transition={{ duration: 0.16 }}
                    onClick={() => setShop("ALL")}
                    className="flex h-8 items-center gap-2 rounded-full bg-ink pl-1 pr-2.5 text-[12.5px] text-white"
                    aria-label={`Showing ${shopInfo.city} only. Show all shops`}
                  >
                    <span className="rounded-full bg-white/15 px-1.5 font-mono text-[10.5px] leading-6">{shopInfo.code}</span>
                    {shopInfo.city} only
                    <XIcon size={12} weight="bold" className="text-white/70" />
                  </motion.button>
                )}
              </AnimatePresence>

              <div className="ml-auto flex items-center gap-2">
                {view === "overview" && (
                  <Segmented id="period" label="Period" value={period} onChange={setPeriod} options={PERIODS} />
                )}
                <button className="inline-flex h-9 items-center gap-1.5 rounded-[10px] bg-ink px-3.5 text-[13px] font-medium text-white transition-[background-color,transform] hover:bg-[#2b2b29] active:scale-[0.97]">
                  <PlusIcon size={14} weight="bold" />
                  <span className="hidden sm:inline">New order</span>
                </button>
              </div>
            </header>

            <AnimatePresence mode="wait" initial={false}>
              {view === "overview" ? (
                <motion.div
                  key="overview"
                  initial="hidden"
                  animate="show"
                  exit={{ opacity: 0, transition: { duration: 0.12 } }}
                  className="grid grid-cols-1 xl:grid-cols-12"
                >
                  <motion.div variants={rise} custom={0} className="border-b border-line px-5 py-7 sm:px-8 xl:col-span-7 xl:border-r">
                    <Takings period={period} shop={shop} />
                  </motion.div>
                  <motion.div variants={rise} custom={1} className="border-b border-line px-5 py-7 sm:px-8 xl:col-span-5">
                    <ShopPace period={period} shop={shop} onShop={setShop} />
                  </motion.div>
                  <motion.div variants={rise} custom={2} className="border-b border-line px-5 py-7 sm:px-8 xl:col-span-6 xl:border-r">
                    <Stock shop={shop} />
                  </motion.div>
                  <motion.div variants={rise} custom={3} className="border-b border-line px-5 py-7 sm:px-8 xl:col-span-6">
                    <Orders shop={shop} />
                  </motion.div>
                  <motion.div variants={rise} custom={4} className="px-5 pb-10 pt-7 sm:px-8 xl:col-span-12">
                    <Shifts shop={shop} />
                  </motion.div>
                </motion.div>
              ) : (
                <motion.div
                  key={view}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, transition: { duration: 0.12 } }}
                  transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
                  className="grid min-h-[60vh] place-items-center px-8 text-center"
                >
                  <div>
                    <p className="text-[15px] font-medium">{TITLES[view]} has no screen yet</p>
                    <p className="mt-1 text-[13px] text-ink-2">The overview is the first screen built. This one comes next.</p>
                    <button
                      onClick={() => setView("overview")}
                      className="mt-4 h-9 rounded-[10px] border border-line-2 px-3.5 text-[13px] hover:bg-frame"
                    >
                      Back to overview
                    </button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </main>
      </div>
    </MotionConfig>
  );
}
