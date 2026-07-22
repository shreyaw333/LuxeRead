import { ChurnStamp } from "./ChurnStamp";
import { EngagementMeter } from "./EngagementMeter";
import { formatCurrency, formatDate, tierLabel } from "../lib/format";
import "./SubscriberTable.css";

export interface SubscriberRow {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  city: string;
  country: string;
  joinedAt: string;
  tier: string;
  engagementScore: number;
  churnRisk: string;
  lifetimeValueCents: number;
  subscriptions: { id: string; status: string; magazine: { title: string } }[];
}

export function SubscriberTable({ subscribers }: { subscribers: SubscriberRow[] }) {
  if (subscribers.length === 0) {
    return (
      <div className="subscriber-table-empty">
        <p>No subscribers match this filter.</p>
        <span>Try widening the search or clearing a filter.</span>
      </div>
    );
  }

  return (
    <div className="subscriber-table-wrap">
      <table className="subscriber-table">
        <thead>
          <tr>
            <th>Reader</th>
            <th>Location</th>
            <th>Tier</th>
            <th>Titles</th>
            <th>Joined</th>
            <th>Engagement</th>
            <th>Status</th>
            <th className="align-right">Lifetime value</th>
          </tr>
        </thead>
        <tbody>
          {subscribers.map((s, i) => (
            <tr key={s.id} className="u-rise-in" style={{ animationDelay: `${Math.min(i, 12) * 0.03}s` }}>
              <td>
                <div className="reader-cell">
                  <span className="reader-name">
                    {s.firstName} {s.lastName}
                  </span>
                  <span className="reader-email">{s.email}</span>
                </div>
              </td>
              <td className="cell-muted">
                {s.city}, {s.country}
              </td>
              <td>
                <span className={`tier-chip tier-${s.tier}`}>{tierLabel(s.tier)}</span>
              </td>
              <td className="cell-muted">
                {s.subscriptions.map((sub) => sub.magazine.title).join(", ") || "--"}
              </td>
              <td className="cell-muted u-mono">{formatDate(s.joinedAt)}</td>
              <td>
                <EngagementMeter score={s.engagementScore} />
              </td>
              <td>
                <ChurnStamp risk={s.churnRisk} />
              </td>
              <td className="align-right u-mono">{formatCurrency(s.lifetimeValueCents)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
