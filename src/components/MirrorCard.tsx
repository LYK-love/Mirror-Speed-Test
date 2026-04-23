import { Activity, MapPin, Server, Zap } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import type { Mirror } from "@/lib/mirrors";
import type { TestResult } from "@/lib/speedtest";
import { SpeedGrade } from "./SpeedGrade";

interface MirrorCardProps {
  mirror: Mirror;
  result: TestResult;
  maxSpeed: number;
  density?: "compact" | "comfortable" | "spacious";
  animate?: boolean;
}

function formatSpeed(kbps: number): string {
  if (kbps < 0) return "--";
  if (kbps > 1024) {
    return `${(kbps / 1024).toFixed(1)} MB/s`;
  }
  return `${Math.round(kbps)} KB/s`;
}

function formatLatency(ms: number): string {
  if (ms < 0) return "--";
  return `${Math.round(ms)} ms`;
}

function latencyColor(ms: number): string {
  if (ms < 0) return "bg-slate-400 dark:bg-slate-600";
  if (ms < 50) return "bg-emerald-500";
  if (ms < 120) return "bg-amber-500";
  return "bg-rose-500";
}

function latencyGlow(ms: number): string {
  if (ms < 0) return "";
  if (ms < 50) return "shadow-[0_0_6px_rgba(16,185,129,0.5)]";
  if (ms < 120) return "shadow-[0_0_6px_rgba(245,158,11,0.5)]";
  return "shadow-[0_0_6px_rgba(244,63,94,0.5)]";
}

function statusBadge(status: TestResult["status"]) {
  switch (status) {
    case "idle":
      return (
        <Badge variant="outline" className="text-[10px] px-1.5 py-0 h-5">
          等待中
        </Badge>
      );
    case "running":
      return (
        <Badge
          variant="secondary"
          className="text-[10px] px-1.5 py-0 h-5 animate-pulse"
        >
          测速中
        </Badge>
      );
    case "success":
      return (
        <Badge className="text-[10px] px-1.5 py-0 h-5 bg-emerald-600 hover:bg-emerald-700">
          完成
        </Badge>
      );
    case "error":
      return (
        <Badge
          variant="destructive"
          className="text-[10px] px-1.5 py-0 h-5"
        >
          失败
        </Badge>
      );
  }
}

const densityPadding: Record<string, string> = {
  compact: "p-3",
  comfortable: "p-4",
  spacious: "p-5",
};

export function MirrorCard({
  mirror,
  result,
  maxSpeed,
  density = "comfortable",
  animate = true,
}: MirrorCardProps) {
  const speedPercent =
    result.speed > 0 && maxSpeed > 0 ? (result.speed / maxSpeed) * 100 : 0;

  const isSuccess = result.status === "success";

  return (
    <Card
      className={`glass overflow-hidden transition-all duration-300 hover:shadow-lg hover:-translate-y-0.5 ${
        animate && isSuccess ? "animate-in fade-in slide-in-from-bottom-2 duration-500" : ""
      }`}
    >
      <CardContent className={`${densityPadding[density]} space-y-3`}>
        {/* Header */}
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2">
              <Server className="h-3.5 w-3.5 shrink-0 text-muted-foreground" />
              <h3 className="font-semibold text-sm truncate font-['Space_Grotesk']">
                {mirror.name}
              </h3>
            </div>
            <p className="text-[11px] text-muted-foreground mt-0.5 truncate">
              {mirror.description}
            </p>
          </div>
          <div className="shrink-0 flex items-center gap-1.5">
            {isSuccess && (
              <SpeedGrade
                speed={result.speed}
                latency={result.latency}
                maxSpeed={maxSpeed}
              />
            )}
            {statusBadge(result.status)}
          </div>
        </div>

        {/* Meta row */}
        <div className="flex items-center gap-3 text-[11px] text-muted-foreground">
          <div className="flex items-center gap-1">
            <MapPin className="h-3 w-3" />
            <span>{mirror.region}</span>
          </div>
          <div className="flex items-center gap-1">
            <Activity className="h-3 w-3" />
            <span>延迟 {formatLatency(result.latency)}</span>
            {result.latency > 0 && (
              <span
                className={`inline-block h-2 w-2 rounded-full ${latencyColor(
                  result.latency
                )} ${latencyGlow(result.latency)}`}
              />
            )}
          </div>
          {result.mode === "no-cors" && isSuccess && (
            <span
              className="ml-auto text-[10px] opacity-50"
              title="CORS 限制，使用估算模式"
            >
              est.
            </span>
          )}
        </div>

        {/* Speed bar */}
        <div>
          <div className="flex items-center justify-between text-[11px] mb-1">
            <div className="flex items-center gap-1 text-muted-foreground">
              <Zap className="h-3 w-3" />
              <span>下载速度</span>
            </div>
            <span className="font-mono font-medium text-xs">
              {formatSpeed(result.speed)}
            </span>
          </div>
          <Progress
            value={speedPercent}
            className="h-1"
            style={{
              background: "var(--n-200)",
            }}
          />
        </div>

        {/* Total time */}
        {isSuccess && result.totalTime > 0 && (
          <div className="text-[10px] text-muted-foreground/60 text-right">
            总耗时 {result.totalTime} ms
          </div>
        )}
      </CardContent>
    </Card>
  );
}
