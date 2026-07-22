import { useState } from "react";
import { Search, Users } from "lucide-react";
import { Layout } from "../components/Layout";
import { Panel } from "../components/Panel";
import { SectionHeading } from "../components/SectionHeading";
import { SubscriberTable } from "../components/SubscriberTable";
import { DataSourceNote } from "../components/DataSourceNote";
import { useSubscribers } from "../hooks/useSubscribers";
import "./SubscribersPage.css";

const PAGE_SIZE = 20;

export function SubscribersPage() {
  const [search, setSearch] = useState("");
  const [tier, setTier] = useState("");
  const [churnRisk, setChurnRisk] = useState("");
  const [page, setPage] = useState(0);

  const { subscribers, total, loading, isLive } = useSubscribers(
    { search, tier, churnRisk },
    PAGE_SIZE,
    page * PAGE_SIZE
  );

  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));

  return (
    <Layout>
      <div className="page-intro u-rise-in">
        <span className="page-eyebrow">
          <Users size={13} strokeWidth={2} /> The subscriber ledger
        </span>
        <h1>Every reader, on the record.</h1>
        <p>Filter by tier or churn risk to find exactly who needs a retention nudge.</p>
        <DataSourceNote isLive={isLive} />
      </div>

      <Panel>
        <SectionHeading
          eyebrow={`${total.toLocaleString()} readers on file`}
          title="Subscribers"
          action={
            <div className="subscriber-filters">
              <div className="filter-search">
                <Search size={14} strokeWidth={2} />
                <input
                  value={search}
                  onChange={(e) => {
                    setPage(0);
                    setSearch(e.target.value);
                  }}
                  placeholder="Search name or email"
                />
              </div>
              <select
                value={tier}
                onChange={(e) => {
                  setPage(0);
                  setTier(e.target.value);
                }}
              >
                <option value="">All tiers</option>
                <option value="digital">Digital</option>
                <option value="print">Print</option>
                <option value="all_access">All-Access</option>
                <option value="patron">Patron</option>
              </select>
              <select
                value={churnRisk}
                onChange={(e) => {
                  setPage(0);
                  setChurnRisk(e.target.value);
                }}
              >
                <option value="">Any churn risk</option>
                <option value="low">Steady</option>
                <option value="watch">Watch</option>
                <option value="high">At risk</option>
              </select>
            </div>
          }
        />

        {loading ? (
          <p className="page-loading">Loading readers...</p>
        ) : (
          <SubscriberTable subscribers={subscribers} />
        )}

        <div className="pager">
          <button disabled={page === 0} onClick={() => setPage((p) => Math.max(0, p - 1))}>
            Previous
          </button>
          <span className="u-mono">
            Page {page + 1} of {totalPages}
          </span>
          <button
            disabled={page + 1 >= totalPages}
            onClick={() => setPage((p) => Math.min(totalPages - 1, p + 1))}
          >
            Next
          </button>
        </div>
      </Panel>
    </Layout>
  );
}
