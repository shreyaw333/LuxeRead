import type { ReactNode } from "react";
import "./Panel.css";

export function Panel({
  children,
  className = "",
  padded = true,
}: {
  children: ReactNode;
  className?: string;
  padded?: boolean;
}) {
  return <div className={`panel ${padded ? "panel-padded" : ""} ${className}`}>{children}</div>;
}
