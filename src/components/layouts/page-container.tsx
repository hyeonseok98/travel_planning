import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

type PageContainerProps = { children: ReactNode; className?: string; size?: "page" | "planner" };

function PageContainer({ children, className, size = "page" }: PageContainerProps) {
  return (
    <div
      className={cn(
        "mx-auto w-full px-5 sm:px-6 lg:px-8",
        size === "page" ? "max-w-page" : "max-w-planner",
        className,
      )}
    >
      {children}
    </div>
  );
}

export { PageContainer };