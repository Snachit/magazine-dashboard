"use client";

import { AnimatePresence, motion } from "motion/react";
import {
  ChartLineUpIcon,
  GearSixIcon,
  HouseIcon,
  PackageIcon,
  ReceiptIcon,
  SidebarSimpleIcon,
  TruckIcon,
  UsersThreeIcon,
  XIcon,
  type Icon,
} from "@phosphor-icons/react";
import { SHOPS, type ShopCode, type ShopFilter } from "@/lib/data";

export type View = "overview" | "sales" | "stock" | "orders" | "staff" | "suppliers";

const NAV: { id: View; label: string; icon: Icon; badge?: { text: string; alert?: boolean } }[] = [
  { id: "overview", label: "Overview", icon: HouseIcon },
  { id: "sales", label: "Sales", icon: ChartLineUpIcon },
  { id: "stock", label: "Stock", icon: PackageIcon, badge: { text: "7" } },
  { id: "orders", label: "Orders", icon: ReceiptIcon, badge: { text: "2 late", alert: true } },
  { id: "staff", label: "Staff & shifts", icon: UsersThreeIcon },
  { id: "suppliers", label: "Suppliers", icon: TruckIcon },
];

// Shops that need attention right now get the signal dot.
const SHOP_ALERTS: Partial<Record<ShopCode, string>> = {
  FES: "Behind pace, nobody on shift from 16:00",
  CAS: "2 orders late",
};

const spring = { type: "spring", stiffness: 420, damping: 40, mass: 0.9 } as const;

function Label({ show, children }: { show: boolean; children: React.ReactNode }) {
  return (
    <AnimatePresence initial={false}>
      {show && (
        <motion.span
          className="min-w-0 flex-1 overflow-hidden whitespace-nowrap text-left"
          initial={{ opacity: 0, x: -6 }}
          animate={{ opacity: 1, x: 0, transition: { delay: 0.06, duration: 0.2 } }}
          exit={{ opacity: 0, x: -4, transition: { duration: 0.08 } }}
        >
          {children}
        </motion.span>
      )}
    </AnimatePresence>
  );
}

function Mark() {
  return (
    <span className="grid grid-cols-3 gap-[3px]">
      {Array.from({ length: 9 }).map((_, i) => (
        <span key={i} className={`size-[3px] rounded-full ${i === 4 ? "bg-signal" : "bg-white/85"}`} />
      ))}
    </span>
  );
}

function Tip({ show, children }: { show: boolean; children: React.ReactNode }) {
  if (!show) return null;
  return (
    <span
      role="tooltip"
      className="pointer-events-none absolute left-[calc(100%+10px)] top-1/2 z-50 -translate-y-1/2 translate-x-1 whitespace-nowrap rounded-md bg-ink px-2 py-1 text-xs text-white opacity-0 shadow-[0_4px_14px_rgba(0,0,0,.18)] transition duration-150 group-hover:translate-x-0 group-hover:opacity-100 group-focus-visible:translate-x-0 group-focus-visible:opacity-100"
    >
      {children}
    </span>
  );
}

export default function Sidebar({
  collapsed,
  onToggle,
  view,
  onView,
  shop,
  onShop,
  instant,
  drawer,
}: {
  collapsed: boolean;
  onToggle: () => void;
  view: View;
  onView: (v: View) => void;
  shop: ShopFilter;
  onShop: (s: ShopFilter) => void;
  instant?: boolean;
  /** Rendered inside the phone drawer: the toggle closes it. */
  drawer?: boolean;
}) {
  const open = !collapsed;

  return (
    <motion.aside
      aria-label="Main navigation"
      className="relative flex h-full shrink-0 flex-col py-4 pl-3 pr-2"
      initial={false}
      animate={{ width: collapsed ? 68 : 244 }}
      transition={instant ? { duration: 0 } : spring}
    >
      {/* Brand and collapse control */}
      <div className="mb-6 flex h-9 items-center gap-2.5 pl-1.5">
        {collapsed ? (
          <button
            onClick={onToggle}
            aria-label="Expand menu"
            aria-expanded={false}
            className="group relative grid size-8 shrink-0 place-items-center rounded-[9px] bg-ink text-white"
          >
            <span className="transition-opacity duration-150 group-hover:opacity-0 group-focus-visible:opacity-0">
              <Mark />
            </span>
            <SidebarSimpleIcon
              size={17}
              className="absolute opacity-0 transition-opacity duration-150 group-hover:opacity-100 group-focus-visible:opacity-100"
            />
            <Tip show>
              Expand <kbd className="ml-1 rounded bg-white/15 px-1 font-mono text-[10px]">[</kbd>
            </Tip>
          </button>
        ) : (
          <span aria-hidden className="grid size-8 shrink-0 place-items-center rounded-[9px] bg-ink">
            <Mark />
          </span>
        )}
        <Label show={open}>
          <span className="text-[15px] font-semibold tracking-[-0.01em]">Magasins</span>
        </Label>
        {open && (
          <button
            onClick={onToggle}
            aria-label={drawer ? "Close menu" : "Collapse menu"}
            aria-expanded
            className="group relative grid size-8 shrink-0 place-items-center rounded-lg text-ink-2 transition-colors hover:bg-frame-2 hover:text-ink"
          >
            {drawer ? <XIcon size={18} /> : <SidebarSimpleIcon size={18} />}
            <Tip show={!drawer}>
              Collapse <kbd className="ml-1 rounded bg-white/15 px-1 font-mono text-[10px]">[</kbd>
            </Tip>
          </button>
        )}
      </div>

      {/* Primary navigation */}
      <nav className="flex flex-col gap-0.5">
        {NAV.map(({ id, label, icon: IconC, badge }) => {
          const active = view === id;
          return (
            <button
              key={id}
              onClick={() => onView(id)}
              aria-current={active ? "page" : undefined}
              className={`group relative flex h-9 items-center gap-3 rounded-lg px-2.5 text-[13.5px] transition-colors ${active ? "text-ink" : "text-ink-2 hover:text-ink"}`}
            >
              {active && (
                <motion.span
                  layoutId="nav-active"
                  className="absolute inset-0 rounded-lg bg-sheet shadow-[0_1px_2px_rgba(0,0,0,.07),0_0_0_1px_var(--color-line)]"
                  transition={spring}
                />
              )}
              <span className="relative grid size-[18px] shrink-0 place-items-center">
                <IconC size={18} weight={active ? "fill" : "regular"} />
                {collapsed && badge?.alert && (
                  <span className="absolute -right-1 -top-1 size-2 rounded-full bg-signal ring-2 ring-frame" />
                )}
              </span>
              <Label show={open}>
                <span className="relative flex items-center justify-between gap-2">
                  {label}
                  {badge && (
                    <span
                      className={`tnum rounded-full px-1.5 text-[11px] leading-[18px] ${badge.alert ? "bg-signal-soft text-signal-ink" : "bg-frame-2 text-ink-2"}`}
                    >
                      {badge.text}
                    </span>
                  )}
                </span>
              </Label>
              <Tip show={collapsed}>{label}</Tip>
            </button>
          );
        })}
      </nav>

      {/* Shops */}
      <div className="mt-7">
        <div className="mb-2 flex h-5 items-center px-2.5 text-xs text-ink-3">
          <Label show={open}>Shops</Label>
          {collapsed && <span className="mx-auto h-px w-5 bg-line-2" />}
        </div>
        <div className="flex flex-col gap-0.5">
          {SHOPS.map((s) => {
            const active = shop === s.code;
            const alert = SHOP_ALERTS[s.code];
            return (
              <button
                key={s.code}
                onClick={() => onShop(active ? "ALL" : s.code)}
                aria-pressed={active}
                className={`group relative flex h-9 items-center gap-3 rounded-lg px-1.5 text-[13.5px] transition-colors ${active ? "bg-sheet text-ink shadow-[0_0_0_1px_var(--color-line)]" : "text-ink-2 hover:text-ink"}`}
              >
                <span
                  className={`relative grid h-[22px] w-[34px] shrink-0 place-items-center rounded-md font-mono text-[10.5px] font-medium tracking-wide transition-colors ${active ? "bg-ink text-white" : "bg-frame-2 text-ink"}`}
                >
                  {s.code}
                  {alert && <span className="absolute -right-1 -top-1 size-2 rounded-full bg-signal ring-2 ring-frame" />}
                </span>
                <Label show={open}>
                  <span className="block truncate">
                    {s.city} <span className="text-ink-3">{s.area}</span>
                  </span>
                </Label>
                <Tip show={collapsed}>
                  {s.city} {s.area}
                  {alert && <span className="block text-[11px] text-white/70">{alert}</span>}
                </Tip>
              </button>
            );
          })}
        </div>
      </div>

      {/* Footer */}
      <div className="mt-auto flex flex-col gap-0.5">
        <button className="group relative flex h-9 items-center gap-3 rounded-lg px-2.5 text-[13.5px] text-ink-2 transition-colors hover:text-ink">
          <GearSixIcon size={18} className="shrink-0" />
          <Label show={open}>Settings</Label>
          <Tip show={collapsed}>Settings</Tip>
        </button>
        <div className="group relative mt-1 flex h-11 items-center gap-3 rounded-lg px-1.5">
          <span className="grid size-8 shrink-0 place-items-center rounded-full bg-ink text-[12px] font-medium text-white">
            OW
          </span>
          <Label show={open}>
            <span className="block text-[13px] leading-tight">Owner</span>
            <span className="block text-[11.5px] leading-tight text-ink-3">4 shops</span>
          </Label>
        </div>
      </div>
    </motion.aside>
  );
}
