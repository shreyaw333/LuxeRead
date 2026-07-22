import "./EngagementMeter.css";

export function EngagementMeter({ score }: { score: number }) {
  const tone = score >= 65 ? "high" : score >= 35 ? "mid" : "low";
  return (
    <div className="engagement-meter" title={`Engagement score: ${score}/100`}>
      <div className="engagement-track">
        <div
          className={`engagement-fill engagement-fill-${tone}`}
          style={{ width: `${Math.max(4, score)}%` }}
        />
      </div>
      <span className="engagement-value u-mono">{score}</span>
    </div>
  );
}
