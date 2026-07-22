import { Radio } from "lucide-react";
import "./DataSourceNote.css";

export function DataSourceNote({ isLive }: { isLive: boolean }) {
  return (
    <div className={`data-source-note${isLive ? "" : " is-demo"}`}>
      <Radio size={11} strokeWidth={2} />
      <span>{isLive ? "Live from the GraphQL API" : "Demo data (API not reachable)"}</span>
    </div>
  );
}
