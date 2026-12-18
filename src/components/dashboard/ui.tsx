"use client";

import { useEffect } from "react";
import { animate, motion, useMotionValue, useTransform } from "motion/react";
import { mad } from "@/lib/data";

export const spring = { type: "spring", stiffness: 420, damping: 38 } as const;

export function Segmented<T extends string>({
  id,
  value,
  options,
  onChange,
  label,
  size = "md",
}: {
  id: string;
  value: T;
  options: { id: T; label: React.ReactNode; title?: string }[];
  onChange: (v: T) => void;
  label: string;
  size?: "sm" | "md";
}) {
  return (
    <div role="radiogroup" aria-label={label} className="flex w-fit rounded-[10px] bg-frame p-[3px]">
      {options.map((o) => {
        const on = o.id === value;
        return (
          <button
            key={o.id}
            role="radio"
            aria-checked={on}
            title={o.title}
            onClick={() => onChange(o.id)}
            className={`relative rounded-[7px] ${size === "sm" ? "h-7 px-2.5 text-[12px]" : "h-8 px-3 text-[13px]"} transition-colors ${on ? "text-ink" : "text-ink-2 hover:text-ink"}`}
          >
            {on && (
              <motion.span
                layoutId={`seg-${id}`}
                className="absolute inset-0 rounded-[7px] bg-sheet shadow-[0_1px_2px_rgba(0,0,0,.08),0_0_0_1px_rgba(0,0,0,.04)]"
                transition={spring}
              />
            )}
            <span className="relative">{o.label}</span>
          </button>
        );
      })}
    </div>
  );
}

/** A figure that rolls to its new value, set in the dot-matrix face. */
export function DotNumber({ value, className }: { value: number; className?: string }) {
  const mv = useMotionValue(value);
  // Thousands are separated by a thin space: a comma reads as noise in dots.
  const text = useTransform(mv, (v) => mad(v).replace(/,/g, "\u2009"));
  useEffect(() => {
    const controls = animate(mv, value, { duration: 0.9, ease: [0.16, 1, 0.3, 1] });
    return () => controls.stop();
  }, [mv, value]);
  return (
    <motion.span
      className={`tnum font-dot ${className ?? ""}`}
      style={{ fontVariationSettings: '"ROND" 100' }}
    >
      {text}
    </motion.span>
  );
}

export function PanelHead({
  title,
  meta,
  children,
}: {
  title: string;
  meta?: React.ReactNode;
  children?: React.ReactNode;
}) {
  return (
    <div className="mb-4 flex min-h-8 items-center gap-3">
      <h2 className="text-[14px] font-medium tracking-[-0.005em]">{title}</h2>
      {meta && <span className="tnum text-[12.5px] text-ink-3">{meta}</span>}
      <div className="ml-auto flex items-center gap-2">{children}</div>
    </div>
  );
}

export function ShopTag({ code, dim }: { code: string; dim?: boolean }) {
  return (
    <span
      className={`inline-grid h-[20px] w-[32px] shrink-0 place-items-center rounded-[5px] font-mono text-[10px] font-medium tracking-wide ${dim ? "bg-frame text-ink-2" : "bg-frame-2 text-ink"}`}
    >
      {code}
    </span>
  );
}

export function GhostButton({ children, onClick }: { children: React.ReactNode; onClick?: () => void }) {
  return (
    <button
      onClick={onClick}
      className="inline-flex h-7 items-center gap-1.5 rounded-lg px-2.5 text-[12.5px] text-ink-2 transition-colors hover:bg-frame hover:text-ink"
    >
      {children}
    </button>
  );
}
