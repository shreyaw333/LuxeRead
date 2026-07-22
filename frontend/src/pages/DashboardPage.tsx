import { TrendingUp, AlertTriangle, Wallet } from "lucide-react";
import { Layout } from "../components/Layout";
import { Panel } from "../components/Panel";
import { SectionHeading } from "../components/SectionHeading";
import { StatStrip } from "../components/StatStrip";
import { TierChart } from "../components/TierChart";
import { RevenueChart } from "../components/RevenueChart";
import { DataSourceNote } from "../components/DataSourceNote";
import { useDashboardMetrics } from "../hooks/useDashboardMetrics";
import { formatCompactNumber, formatCurrency } from "../lib/format";

export function DashboardPage() {
  const { metrics, loading, isLive } = useDashboardMetrics();

  if (loading || !metrics) {
    return (
      <Layout>
        <p className="page-loading">Pulling the numbers together...</p>
      </Layout>
    );
  }

  const stats = [
    {
      label: "Total subscribers",
      value: formatCompactNumber(metrics.totalSubscribers),
      hint: `${formatCompactNumber(metrics.activeSubscriptions)} active subscriptions`,
    },
    {
      label: "Monthly recurring revenue",
      value: formatCurrency(metrics.monthlyRecurringRevenueCents),
      hint: "across all brand families",
    },
    {
      label: "Average engagement",
      value: `${metrics.averageEngagementScore}`,
      hint: "out of 100",
    },
    {
      label: "At-risk subscribers",
      value: formatCompactNumber(metrics.atRiskSubscriberCount),
      hint: "flagged high churn risk",
      tone: "warning" as const,
    },
  ];

  return (
    <Layout>
      <div className="page-intro u-rise-in">
        <span className="page-eyebrow">
          <TrendingUp size={13} strokeWidth={2} /> The overview desk
        </span>
        <h1>Every reader, one signal.</h1>
        <p>
          A running read on how subscribers across every title are engaging, renewing, and
          drifting, so retention teams know exactly who to reach before a subscription lapses.
        </p>
        <DataSourceNote isLive={isLive} />
      </div>

      <div className="page-section">
        <StatStrip stats={stats} />
      </div>

      <div className="page-grid">
        <Panel>
          <SectionHeading eyebrow="Reader composition" title="Subscribers by tier" />
          <TierChart data={metrics.tierBreakdown} />
        </Panel>
        <Panel>
          <SectionHeading
            eyebrow="Where the revenue lives"
            title="Active revenue by brand family"
          />
          <RevenueChart data={metrics.revenueByBrand} />
        </Panel>
      </div>

      <Panel className="callout-panel">
        <div className="callout-icon">
          <AlertTriangle size={18} strokeWidth={1.75} />
        </div>
        <div>
          <h3>Why this number matters</h3>
          <p>
            Churn risk isn't guessed. It's derived from how recently a reader opened an issue,
            whether auto-renew is still on, and how that compares to their own history, the same
            signals a retention editor would look for by hand.
          </p>
        </div>
        <Wallet size={18} strokeWidth={1.75} className="callout-icon-secondary" />
      </Panel>
    </Layout>
  );
}
