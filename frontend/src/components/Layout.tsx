import type { ReactNode } from "react";
import { Masthead } from "./Masthead";
import "./Layout.css";

export function Layout({ children }: { children: ReactNode }) {
  return (
    <div className="layout">
      <Masthead />
      <main className="layout-main">{children}</main>
      <footer className="layout-footer">
        <span>LuxeRead -- subscription intelligence for editorial media brands</span>
        <span>React &middot; TypeScript &middot; GraphQL &middot; MySQL</span>
      </footer>
    </div>
  );
}
