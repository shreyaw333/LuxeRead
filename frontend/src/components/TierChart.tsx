import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from "recharts";
import { tierLabel } from "../lib/format";

const TIER_COLORS: Record<string, string> = {
  digital: "#6b6559",
  print: "#a6a08f",
  all_access: "#b8964f",
  patron: "#c8203a",
};

export function TierChart({ data }: { data: { tier: string; count: number }[] }) {
  const chartData = data.map((d) => ({ ...d, label: tierLabel(d.tier) }));

  return (
    <ResponsiveContainer width="100%" height={220}>
      <BarChart data={chartData} layout="vertical" margin={{ left: 8, right: 24, top: 4, bottom: 4 }}>
        <XAxis type="number" hide />
        <YAxis
          type="category"
          dataKey="label"
          width={90}
          tick={{ fill: "#a6a08f", fontSize: 12, fontFamily: "Inter" }}
          axisLine={false}
          tickLine={false}
        />
        <Tooltip
          cursor={{ fill: "rgba(239,233,219,0.05)" }}
          contentStyle={{
            background: "#1f2126",
            border: "1px solid rgba(239,233,219,0.28)",
            borderRadius: 6,
            fontFamily: "IBM Plex Mono",
            fontSize: 12,
          }}
          labelStyle={{ color: "#efe9db" }}
          itemStyle={{ color: "#efe9db" }}
        />
        <Bar dataKey="count" radius={[0, 3, 3, 0]} barSize={20}>
          {chartData.map((entry) => (
            <Cell key={entry.tier} fill={TIER_COLORS[entry.tier] ?? "#6b6559"} />
          ))}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  );
}
