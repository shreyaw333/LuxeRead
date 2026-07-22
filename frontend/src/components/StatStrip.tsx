import { motion } from "framer-motion";
import "./StatStrip.css";

export interface Stat {
  label: string;
  value: string;
  hint?: string;
  tone?: "default" | "warning";
}

export function StatStrip({ stats }: { stats: Stat[] }) {
  return (
    <div className="stat-strip">
      {stats.map((stat, i) => (
        <motion.div
          key={stat.label}
          className={`stat-card${stat.tone === "warning" ? " stat-card-warning" : ""}`}
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: i * 0.06, duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
        >
          <span className="stat-label">{stat.label}</span>
          <span className="stat-value u-mono">{stat.value}</span>
          {stat.hint && <span className="stat-hint">{stat.hint}</span>}
        </motion.div>
      ))}
    </div>
  );
}
