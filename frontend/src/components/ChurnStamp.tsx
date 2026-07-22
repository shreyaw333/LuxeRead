import { motion } from "framer-motion";
import "./ChurnStamp.css";

const CONFIG: Record<string, { label: string; className: string }> = {
  low: { label: "STEADY", className: "stamp-low" },
  watch: { label: "WATCH", className: "stamp-watch" },
  high: { label: "AT RISK", className: "stamp-high" },
};

/**
 * Renders churn risk as a literal proofing stamp, the way an editor
 * marks up a galley. It lands with a slight overshoot and off-angle
 * rotation, the way a real ink stamp never sits perfectly straight.
 */
export function ChurnStamp({ risk }: { risk: string }) {
  const config = CONFIG[risk] ?? CONFIG.low;
  const tilt = risk === "high" ? -4 : risk === "watch" ? 3 : -2;

  return (
    <motion.span
      className={`churn-stamp ${config.className}`}
      initial={{ opacity: 0, scale: 1.6, rotate: 0 }}
      animate={{ opacity: 1, scale: 1, rotate: tilt }}
      transition={{ type: "spring", stiffness: 340, damping: 14 }}
    >
      {config.label}
    </motion.span>
  );
}
