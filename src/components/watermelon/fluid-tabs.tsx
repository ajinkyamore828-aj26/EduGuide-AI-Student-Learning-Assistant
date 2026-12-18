import type { ReactNode } from "react";
import { motion } from "motion/react";
import { cn } from "@/lib/utils";

export interface FluidTabItem {
  id: string;
  label: string;
  icon: ReactNode;
}

interface FluidTabsProps {
  tabs: FluidTabItem[];
  active: string;
  onChange: (id: string) => void;
  className?: string;
}

export function FluidTabs({ tabs, active, onChange, className }: FluidTabsProps) {
  return (
    <div
      role="tablist"
      aria-label="EduGuide Workspace Views"
      className={cn(
        "border-border bg-muted/70 relative flex items-center gap-1 rounded-xl border p-1",
        className,
      )}
    >
      {tabs.map((tab) => {
        const isActive = active === tab.id;
        return (
          <button
            key={tab.id}
            type="button"
            role="tab"
            aria-selected={isActive}
            onClick={() => onChange(tab.id)}
            className="relative rounded-lg px-3 py-1.5 outline-none transition-colors cursor-pointer"
          >
            {isActive && (
              <motion.div
                layoutId="eduguide-fluid-tab-pill"
                transition={{ type: "spring", stiffness: 320, damping: 28, mass: 0.8 }}
                className="border-border bg-card absolute inset-0 rounded-lg border shadow-xs"
              />
            )}
            <span
              className={cn(
                "relative z-10 flex items-center gap-1.5 text-xs font-medium whitespace-nowrap",
                isActive ? "text-foreground font-semibold" : "text-muted-foreground hover:text-foreground",
              )}
            >
              <span className={cn("shrink-0", isActive && "text-primary")}>{tab.icon}</span>
              <span>{tab.label}</span>
            </span>
          </button>
        );
      })}
    </div>
  );
}

export default FluidTabs;
