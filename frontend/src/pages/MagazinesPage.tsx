import { BookOpen } from "lucide-react";
import { Layout } from "../components/Layout";
import { MagazineCard, type MagazineData } from "../components/MagazineCard";
import { DataSourceNote } from "../components/DataSourceNote";
import { useMagazines } from "../hooks/useMagazines";
import "./MagazinesPage.css";

export function MagazinesPage() {
  const { magazines, loading, isLive } = useMagazines();

  return (
    <Layout>
      <div className="page-intro u-rise-in">
        <span className="page-eyebrow">
          <BookOpen size={13} strokeWidth={2} /> The masthead directory
        </span>
        <h1>Every title in the portfolio.</h1>
        <p>Pricing, launch year, and active readership for each publication under management.</p>
        <DataSourceNote isLive={isLive} />
      </div>

      {loading ? (
        <p className="page-loading">Pulling the catalog...</p>
      ) : (
        <div className="magazine-grid">
          {magazines.map((magazine: MagazineData, i: number) => (
            <MagazineCard key={magazine.id} magazine={magazine} index={i} />
          ))}
        </div>
      )}
    </Layout>
  );
}
