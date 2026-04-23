import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Cell,
} from "recharts";
import type { Mirror } from "@/lib/mirrors";
import type { TestResult } from "@/lib/speedtest";

interface SpeedChartProps {
  mirrors: Mirror[];
  results: Record<string, TestResult>;
}

function formatSpeed(kbps: number): string {
  if (kbps > 1024) return `${(kbps / 1024).toFixed(1)} MB/s`;
  return `${Math.round(kbps)} KB/s`;
}

interface TooltipPayloadItem {
  value: number;
  dataKey: string;
  payload: {
    name: string;
    speed: number;
    latency: number;
    totalTime: number;
  };
}

function CustomTooltip({
  active,
  payload,
}: {
  active?: boolean;
  payload?: TooltipPayloadItem[];
}) {
  if (!active || !payload || payload.length === 0) return null;

  const data = payload[0].payload;

  return (
    <div
      className="rounded-lg border border-border px-3 py-2.5 shadow-xl"
      style={{
        background: "hsl(var(--card))",
        color: "hsl(var(--card-foreground))",
        fontFamily: "Plus Jakarta Sans, system-ui, sans-serif",
        fontSize: 12,
      }}
    >
      <div className="font-semibold mb-1.5 text-[13px]">{data.name}</div>
      <div className="space-y-0.5 text-[12px]">
        <div className="flex items-center justify-between gap-4">
          <span className="text-muted-foreground">下载速度</span>
          <span className="font-mono font-medium">{formatSpeed(data.speed)}</span>
        </div>
        <div className="flex items-center justify-between gap-4">
          <span className="text-muted-foreground">延迟</span>
          <span className="font-mono font-medium">
            {data.latency > 0 ? `${data.latency} ms` : "--"}
          </span>
        </div>
        <div className="flex items-center justify-between gap-4">
          <span className="text-muted-foreground">总耗时</span>
          <span className="font-mono font-medium">
            {data.totalTime > 0 ? `${data.totalTime} ms` : "--"}
          </span>
        </div>
      </div>
    </div>
  );
}

export function SpeedChart({ mirrors, results }: SpeedChartProps) {
  const data = mirrors
    .filter((m) => {
      const r = results[m.id];
      return r && r.status === "success" && r.speed > 0;
    })
    .map((m) => ({
      name: m.name,
      speed: results[m.id].speed,
      latency: results[m.id].latency,
      totalTime: results[m.id].totalTime,
    }))
    .sort((a, b) => b.speed - a.speed);

  if (data.length === 0) return null;

  const maxSpeed = Math.max(...data.map((d) => d.speed));

  return (
    <div className="w-full h-80">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart
          data={data}
          layout="vertical"
          margin={{ top: 8, right: 24, bottom: 8, left: 100 }}
        >
          <CartesianGrid strokeDasharray="3 3" opacity={0.2} horizontal={false} />
          <XAxis
            type="number"
            tick={{ fontSize: 11, fontFamily: "JetBrains Mono" }}
            tickFormatter={(v: number) =>
              v > 1024 ? `${(v / 1024).toFixed(1)}M` : `${v}K`
            }
            axisLine={false}
            tickLine={false}
          />
          <YAxis
            type="category"
            dataKey="name"
            tick={{ fontSize: 11, fontFamily: "Plus Jakarta Sans" }}
            width={110}
            axisLine={false}
            tickLine={false}
          />
          <Tooltip
            cursor={{ fill: "rgba(128,128,128,0.08)" }}
            content={<CustomTooltip />}
          />
          <Bar dataKey="speed" radius={[0, 6, 6, 0]} maxBarSize={22}>
            {data.map((entry, index) => {
              const ratio = entry.speed / maxSpeed;
              const fill =
                ratio > 0.75
                  ? "oklch(0.55 0.18 210)"
                  : ratio > 0.45
                    ? "oklch(0.65 0.14 80)"
                    : "oklch(0.60 0.12 30)";
              return <Cell key={`cell-${index}`} fill={fill} />;
            })}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
