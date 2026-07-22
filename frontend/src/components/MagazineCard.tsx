import { motion } from "framer-motion";
import { formatCompactNumber, formatCurrency } from "../lib/format";
import "./MagazineCard.css";

export interface MagazineData {
  id: string;
  title: string;
  brandFamily: string;
  category: string;
  coverPriceCents: number;
  annualPriceCents: number;
  launchYear: number;
  isDigitalOnly: boolean;
  activeSubscriberCount: number;
}

export function MagazineCard({ magazine, index }: { magazine: MagazineData; index: number }) {
  return (
    <motion.article
      className="magazine-card"
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.05, duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
      whileHover={{ y: -3 }}
    >
      <div className="magazine-card-top">
        <span className="magazine-category">{magazine.category}</span>
        {magazine.isDigitalOnly && <span className="magazine-digital-flag">Digital only</span>}
      </div>
      <h3 className="magazine-title">{magazine.title}</h3>
      <span className="magazine-brand">{magazine.brandFamily}</span>

      <dl className="magazine-stats">
        <div>
          <dt>Since</dt>
          <dd className="u-mono">{magazine.launchYear}</dd>
        </div>
        <div>
          <dt>Cover price</dt>
          <dd className="u-mono">{formatCurrency(magazine.coverPriceCents)}</dd>
        </div>
        <div>
          <dt>Annual</dt>
          <dd className="u-mono">{formatCurrency(magazine.annualPriceCents)}</dd>
        </div>
      </dl>

      <div className="magazine-footer">
        <span className="magazine-subscriber-count u-mono">
          {formatCompactNumber(magazine.activeSubscriberCount)}
        </span>
        <span className="magazine-subscriber-label">active subscribers</span>
      </div>
    </motion.article>
  );
}
