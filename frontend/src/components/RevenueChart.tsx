import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from "recharts";
import { formatCurrency } from "../lib/format";

export function RevenueChart({
  data,
}: {
  data: { brandFamily: string; revenueCents: number }[];
}) {
  const chartData = [...data].sort((a, b) => b.revenueCents - a.revenueCents);

  return (
    <ResponsiveContainer width="100%" height={220}>
      <BarChart data={chartData} margin={{ top: 8, right: 8, left: 8, bottom: 8 }}>
        <XAxis
          dataKey="brandFamily"
          tick={{ fill: "#a6a08f", fontSize: 11, fontFamily: "Inter" }}
          axisLine={{ stroke: "rgba(239,233,219,0.28)" }}
          tickLine={false}
          interval={0}
          angle={-12}
          textAnchor="end"
          height={50}
        />
        <YAxis hide />
        <Tooltip
          cursor={{ fill: "rgba(239,233,219,0.05)" }}
          formatter={(value) => formatCurrency(Number(value))}
          contentStyle={{
            background: "#1f2126",
            border: "1px solid rgba(239,233,219,0.28)",
            borderRadius: 6,
            fontFamily: "IBM Plex Mono",
            fontSize: 12,
          }}
          labelStyle={{ color: "#efe9db" }}
          itemStyle={{ color: "#b8964f" }}
        />
        <Bar dataKey="revenueCents" fill="#b8964f" radius={[3, 3, 0, 0]} barSize={36} />
      </BarChart>
    </ResponsiveContainer>
  );
}
