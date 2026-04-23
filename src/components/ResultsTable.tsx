import { useState } from "react";
import { ArrowUpDown, ArrowUp, ArrowDown, Trophy, Clock, Gauge } from "lucide-react";
import type { Mirror } from "@/lib/mirrors";
import type { TestResult } from "@/lib/speedtest";
import { SpeedGrade } from "./SpeedGrade";

type SortKey = "speed" | "latency" | "totalTime" | "name";
type SortDir = "asc" | "desc";

interface ResultsTableProps {
  mirrors: Mirror[];
  results: Record<string, TestResult>;
  maxSpeed: number;
}

function formatSpeed(kbps: number): string {
  if (kbps < 0) return "--";
  if (kbps > 1024) return `${(kbps / 1024).toFixed(1)} MB/s`;
  return `${kbps} KB/s`;
}

function formatLatency(ms: number): string {
  if (ms < 0) return "--";
  return `${ms} ms`;
}

export function ResultsTable({ mirrors, results, maxSpeed }: ResultsTableProps) {
  const [sortKey, setSortKey] = useState<SortKey>("speed");
  const [sortDir, setSortDir] = useState<SortDir>("desc");

  const successMirrors = mirrors.filter((m) => results[m.id]?.status === "success");

  if (successMirrors.length === 0) return null;

  const handleSort = (key: SortKey) => {
    if (sortKey === key) {
      setSortDir((d) => (d === "asc" ? "desc" : "asc"));
    } else {
      setSortKey(key);
      setSortDir(key === "name" ? "asc" : "desc");
    }
  };

  const sorted = [...successMirrors].sort((a, b) => {
    const ra = results[a.id];
    const rb = results[b.id];
    let cmp = 0;
    switch (sortKey) {
      case "speed":
        cmp = ra.speed - rb.speed;
        break;
      case "latency":
        cmp = (ra.latency < 0 ? 9999 : ra.latency) - (rb.latency < 0 ? 9999 : rb.latency);
        break;
      case "totalTime":
        cmp = ra.totalTime - rb.totalTime;
        break;
      case "name":
        cmp = a.name.localeCompare(b.name);
        break;
    }
    return sortDir === "asc" ? cmp : -cmp;
  });

  const SortIcon = ({ column }: { column: SortKey }) => {
    if (sortKey !== column) return <ArrowUpDown className="h-3 w-3 opacity-30" />;
    return sortDir === "asc" ? (
      <ArrowUp className="h-3 w-3 text-primary" />
    ) : (
      <ArrowDown className="h-3 w-3 text-primary" />
    );
  };

  // Compute rankings
  const speedRanking = [...successMirrors].sort((a, b) => results[b.id].speed - results[a.id].speed);
  const latencyRanking = [...successMirrors]
    .filter((m) => results[m.id].latency > 0)
    .sort((a, b) => results[a.id].latency - results[b.id].latency);

  const bestSpeed = speedRanking[0];
  const bestLatency = latencyRanking[0];

  return (
    <div className="space-y-4">
      {/* Recommendation Banner */}
      {bestSpeed && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="rounded-xl border border-emerald-200 bg-emerald-50/60 dark:bg-emerald-950/20 dark:border-emerald-800/40 p-4 flex items-start gap-3">
            <div className="h-8 w-8 rounded-lg bg-emerald-500/10 flex items-center justify-center shrink-0">
              <Trophy className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
            </div>
            <div className="min-w-0">
              <div className="text-[11px] text-muted-foreground mb-0.5">速度最佳</div>
              <div className="font-semibold text-sm font-['Space_Grotesk'] truncate">
                {bestSpeed.name}
              </div>
              <div className="text-xs font-mono text-emerald-700 dark:text-emerald-300 mt-0.5">
                {formatSpeed(results[bestSpeed.id].speed)}
                <span className="text-muted-foreground ml-1">
                  (延迟 {formatLatency(results[bestSpeed.id].latency)})
                </span>
              </div>
            </div>
          </div>
          {bestLatency && (
            <div className="rounded-xl border border-sky-200 bg-sky-50/60 dark:bg-sky-950/20 dark:border-sky-800/40 p-4 flex items-start gap-3">
              <div className="h-8 w-8 rounded-lg bg-sky-500/10 flex items-center justify-center shrink-0">
                <Clock className="h-4 w-4 text-sky-600 dark:text-sky-400" />
              </div>
              <div className="min-w-0">
                <div className="text-[11px] text-muted-foreground mb-0.5">延迟最低</div>
                <div className="font-semibold text-sm font-['Space_Grotesk'] truncate">
                  {bestLatency.name}
                </div>
                <div className="text-xs font-mono text-sky-700 dark:text-sky-300 mt-0.5">
                  {formatLatency(results[bestLatency.id].latency)}
                  <span className="text-muted-foreground ml-1">
                    (速度 {formatSpeed(results[bestLatency.id].speed)})
                  </span>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Sortable Table */}
      <div className="overflow-x-auto rounded-xl border border-border">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-border bg-muted/40">
              <th className="px-3 py-2 text-left text-[11px] font-medium text-muted-foreground w-10">#</th>
              <th
                className="px-3 py-2 text-left text-[11px] font-medium text-muted-foreground cursor-pointer hover:text-foreground transition-colors"
                onClick={() => handleSort("name")}
              >
                <span className="flex items-center gap-1">节点 <SortIcon column="name" /></span>
              </th>
              <th
                className="px-3 py-2 text-left text-[11px] font-medium text-muted-foreground cursor-pointer hover:text-foreground transition-colors"
                onClick={() => handleSort("speed")}
              >
                <span className="flex items-center gap-1"><Gauge className="h-3 w-3" />速度 <SortIcon column="speed" /></span>
              </th>
              <th
                className="px-3 py-2 text-left text-[11px] font-medium text-muted-foreground cursor-pointer hover:text-foreground transition-colors"
                onClick={() => handleSort("latency")}
              >
                <span className="flex items-center gap-1"><Clock className="h-3 w-3" />延迟 <SortIcon column="latency" /></span>
              </th>
              <th className="px-3 py-2 text-left text-[11px] font-medium text-muted-foreground">
                评级
              </th>
              <th
                className="px-3 py-2 text-right text-[11px] font-medium text-muted-foreground cursor-pointer hover:text-foreground transition-colors"
                onClick={() => handleSort("totalTime")}
              >
                <span className="flex items-center justify-end gap-1">总耗时 <SortIcon column="totalTime" /></span>
              </th>
            </tr>
          </thead>
          <tbody>
            {sorted.map((m, idx) => {
              const r = results[m.id];
              return (
                <tr
                  key={m.id}
                  className="border-b border-border/50 hover:bg-muted/30 transition-colors"
                >
                  <td className="px-3 py-2 text-[11px] text-muted-foreground font-mono">
                    {idx + 1}
                  </td>
                  <td className="px-3 py-2">
                    <div className="font-medium text-xs truncate">{m.name}</div>
                    <div className="text-[10px] text-muted-foreground">{m.region}</div>
                  </td>
                  <td className="px-3 py-2 font-mono text-xs">
                    {formatSpeed(r.speed)}
                    <div className="w-16 h-1 bg-muted rounded-full mt-1 overflow-hidden">
                      <div
                        className="h-full rounded-full transition-all"
                        style={{
                          width: `${maxSpeed > 0 ? (r.speed / maxSpeed) * 100 : 0}%`,
                          background:
                            r.speed / maxSpeed > 0.75
                              ? "oklch(0.55 0.18 142)"
                              : r.speed / maxSpeed > 0.4
                                ? "oklch(0.65 0.14 80)"
                                : "oklch(0.60 0.12 30)",
                        }}
                      />
                    </div>
                  </td>
                  <td className="px-3 py-2 font-mono text-xs">
                    {formatLatency(r.latency)}
                    {r.mode === "no-cors" && (
                      <span className="ml-1 text-[9px] text-muted-foreground opacity-50">est.</span>
                    )}
                  </td>
                  <td className="px-3 py-2">
                    <SpeedGrade speed={r.speed} latency={r.latency} maxSpeed={maxSpeed} />
                  </td>
                  <td className="px-3 py-2 text-right font-mono text-xs text-muted-foreground">
                    {r.totalTime > 0 ? `${r.totalTime} ms` : "--"}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Legend */}
      <div className="flex flex-wrap gap-3 text-[10px] text-muted-foreground">
        <span className="flex items-center gap-1"><span className="inline-block h-2 w-2 rounded-full bg-emerald-500" />S 极速</span>
        <span className="flex items-center gap-1"><span className="inline-block h-2 w-2 rounded-full bg-sky-500" />A 优秀</span>
        <span className="flex items-center gap-1"><span className="inline-block h-2 w-2 rounded-full bg-amber-500" />B 良好</span>
        <span className="flex items-center gap-1"><span className="inline-block h-2 w-2 rounded-full bg-orange-500" />C 一般</span>
        <span className="flex items-center gap-1"><span className="inline-block h-2 w-2 rounded-full bg-rose-500" />F 不可用</span>
        <span className="ml-auto">评级 = 速度占比 + 延迟综合评分</span>
      </div>
    </div>
  );
}
