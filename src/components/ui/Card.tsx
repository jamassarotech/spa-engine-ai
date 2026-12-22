import { cn } from "@/lib/utils/cn";
import type { CardProps } from "@/types/components";

/** Border, radius and surface shared by every card-like box on the Product page. */
export const CARD_SURFACE = "border border-border rounded-xl bg-background";

export function Card({ children, className }: CardProps) {
  return (
    <div
      className={cn(
        "bg-background border border-border rounded-xl p-6 shadow-card",
        className,
      )}
    >
      {children}
    </div>
  );
}
