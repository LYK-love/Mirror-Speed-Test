import { useState, useMemo } from "react";
import { Play, RotateCcw, Gauge, BarChart3, Sun, Moon, Table2, Info } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Separator } from "@/components/ui/separator";
import { MirrorCard } from "@/components/MirrorCard";
import { SpeedChart } from "@/components/SpeedChart";
import { ResultsTable } from "@/components/ResultsTable";
import { HelpDialog } from "@/components/HelpDialog";
import { TweaksPanel, type TweaksConfig } from "@/components/TweaksPanel";
import { useSpeedTest } from "@/hooks/useSpeedTest";
import { useTheme } from "@/hooks/useTheme";
import {
  CATEGORY_LABELS,
  getMirrorsByCategory,
  type MirrorCategory,
} from "@/lib/mirrors";
import type { TestResult } from "@/lib/speedtest";

const ALL_CATEGORIES: MirrorCategory[] = [
  "general",
  "brew",
  "pip",
  "rustup",
  "npm",
  "docker",
  "ubuntu",
  "conda",
];

const DEFAULT_TWEAKS: TweaksConfig = {
  cardDensity: "comfortable",
  showChart: true,
  animation: true,
};

function computeStats(results: Record<string, TestResult>) {
  const values = Object.values(results);
  const success = values.filter((r) => r.status === "success");
  const errors = values.filter((r) => r.status === "error");

  if (success.length === 0) {
    return null;
  }

  const fastest = success.reduce((best, cur) =>
    cur.speed > best.speed ? cur : best
  );
  const lowestLatency = success
    .filter((r) => r.latency > 0)
    .reduce((best, cur) => (cur.latency < best.latency ? cur : best), success[0]);
  const avgSpeed = Math.round(
    success.reduce((sum, r) => sum + r.speed, 0) / success.length
  );
  const avgLatency = Math.round(
    success.filter((r) => r.latency > 0).reduce((sum, r) => sum + r.latency, 0) /
      success.filter((r) => r.latency > 0).length || 1
  );

  return {
    total: values.length,
    successCount: success.length,
    errorCount: errors.length,
    fastestId: fastest.mirrorId,
    fastestSpeed: fastest.speed,
    lowestLatencyId: lowestLatency?.mirrorId ?? fastest.mirrorId,
    lowestLatency: lowestLatency?.latency ?? -1,
    avgSpeed,
    avgLatency,
    successRate: Math.round((success.length / values.length) * 100),
  };
}

function formatSpeed(kbps: number): string {
  if (kbps > 1024) return `${(kbps / 1024).toFixed(1)} MB/s`;
  return `${kbps} KB/s`;
}

export default function Home() {
  const [activeCategory, setActiveCategory] = useState<MirrorCategory>("general");
  const [tweaks, setTweaks] = useState<TweaksConfig>(DEFAULT_TWEAKS);
  const { resolved, setTheme } = useTheme();

  const mirrors = useMemo(
    () => getMirrorsByCategory(activeCategory),
    [activeCategory]
  );

  const { phase, results, progress, runTest, reset } = useSpeedTest(mirrors);
  const stats = useMemo(() => computeStats(results), [results]);

  const maxSpeed = useMemo(() => {
    const speeds = Object.values(results)
      .filter((r) => r.status === "success")
      .map((r) => r.speed);
    return speeds.length > 0 ? Math.max(...speeds) : 1;
  }, [results]);

  const isRunning = phase === "running";

  const gridCols = useMemo(() => {
    switch (tweaks.cardDensity) {
      case "compact":
        return "grid-cols-1 sm:grid-cols-3 lg:grid-cols-4";
      case "spacious":
        return "grid-cols-1 sm:grid-cols-2";
      default:
        return "grid-cols-1 sm:grid-cols-2 lg:grid-cols-3";
    }
  }, [tweaks.cardDensity]);

  const toggleTheme = () => {
    setTheme(resolved === "dark" ? "light" : "dark");
  };

  return (
    <div className="min-h-screen bg-background text-foreground relative">
      {/* Background ambient glow */}
      <div
        className="fixed inset-0 pointer-events-none z-0 opacity-40"
        style={{
          background:
            resolved === "dark"
              ? "radial-gradient(ellipse 80% 50% at 50% -10%, oklch(0.25 0.08 210 / 0.25), transparent), radial-gradient(ellipse 60% 40% at 80% 80%, oklch(0.20 0.06 80 / 0.15), transparent)"
              : "radial-gradient(ellipse 80% 50% at 50% -10%, oklch(0.95 0.03 210 / 0.6), transparent), radial-gradient(ellipse 60% 40% at 80% 80%, oklch(0.97 0.02 80 / 0.3), transparent)",
        }}
      />

      <div className="relative z-10 max-w-5xl mx-auto px-4 py-8 md:py-12">
        {/* Header */}
        <div className="flex items-start justify-between gap-4 mb-10">
          <div>
            <div className="flex items-center gap-3 mb-3">
              <div className="h-10 w-10 rounded-xl bg-primary/10 flex items-center justify-center">
                <Gauge className="h-5 w-5 text-primary" />
              </div>
              <div>
                <h1 className="text-2xl md:text-3xl font-bold tracking-tight font-['Space_Grotesk']">
                  国内镜像站测速
                </h1>
                <p className="text-xs text-muted-foreground font-mono mt-0.5">
                  MIRROR SPEED TEST
                </p>
              </div>
            </div>
            <p className="text-muted-foreground text-sm md:text-base max-w-lg leading-relaxed">
              测试各大国内开源镜像站的延迟与下载速度，帮助你选择最快的镜像源。支持 Homebrew、pip、Rustup、npm、Docker 等工具分类测速。
            </p>
          </div>

          <div className="shrink-0 flex flex-col items-end gap-2">
            <div className="flex items-center gap-1">
              <HelpDialog />
              <Button
                variant="ghost"
                size="sm"
                className="h-8 w-8 p-0 rounded-full"
                onClick={toggleTheme}
                title={resolved === "dark" ? "切换至亮色" : "切换至暗色"}
              >
                {resolved === "dark" ? (
                  <Sun className="h-4 w-4 text-amber-400" />
                ) : (
                  <Moon className="h-4 w-4 text-slate-500" />
                )}
              </Button>
            </div>

            <div className="flex gap-2">
              {phase === "done" ? (
                <Button variant="outline" onClick={reset} className="gap-2 text-xs h-8">
                  <RotateCcw className="h-3.5 w-3.5" />
                  重置
                </Button>
              ) : (
                <Button
                  onClick={runTest}
                  disabled={isRunning}
                  className="gap-2 text-xs h-8"
                >
                  <Play className="h-3.5 w-3.5" />
                  {isRunning ? "测速中…" : "开始测速"}
                </Button>
              )}
            </div>
          </div>
        </div>

        {/* Progress */}
        {isRunning && (
          <div className="mb-8 space-y-2">
            <div className="flex justify-between text-xs text-muted-foreground font-mono">
              <span>正在测试 {mirrors.length} 个镜像…</span>
              <span>{progress}%</span>
            </div>
            <Progress value={progress} className="h-1.5" />
          </div>
        )}

        {/* Stats Dashboard */}
        {phase === "done" && stats && (
          <div className="mb-8 grid grid-cols-2 md:grid-cols-4 gap-3">
            <StatCard
              label="成功率"
              value={`${stats.successRate}%`}
              sub={`${stats.successCount} / ${stats.total}`}
              tone={stats.successRate >= 80 ? "good" : stats.successRate >= 50 ? "warn" : "bad"}
            />
            <StatCard
              label="平均速度"
              value={formatSpeed(stats.avgSpeed)}
              sub="所有成功节点"
              tone="neutral"
            />
            <StatCard
              label="最快节点"
              value={formatSpeed(stats.fastestSpeed)}
              sub={stats.fastestId}
              tone="good"
            />
            <StatCard
              label="平均延迟"
              value={stats.avgLatency > 0 ? `${stats.avgLatency} ms` : "--"}
              sub="RTT"
              tone={stats.avgLatency < 80 ? "good" : stats.avgLatency < 150 ? "warn" : "bad"}
            />
          </div>
        )}

        {/* Error notice when all fail */}
        {phase === "done" && stats && stats.successCount === 0 && (
          <div className="mb-8 p-4 rounded-xl border border-rose-200 bg-rose-50 dark:bg-rose-950/20 dark:border-rose-800 text-sm text-rose-700 dark:text-rose-300">
            <p className="font-medium mb-1">所有测速请求均失败</p>
            <p className="opacity-80">
              可能原因：当前网络环境无法访问这些镜像站，或浏览器安全策略阻止了跨域请求。建议检查网络连接，或尝试在终端中直接 ping 对应域名。
            </p>
          </div>
        )}

        {/* Category Tabs */}
        <div className="mb-4 flex flex-wrap gap-1.5">
          {ALL_CATEGORIES.map((cat) => (
            <button
              key={cat}
              onClick={() => setActiveCategory(cat)}
              className={`text-xs px-3.5 py-1.5 rounded-lg font-medium transition-all ${
                activeCategory === cat
                  ? "bg-primary text-primary-foreground shadow-sm"
                  : "bg-muted/60 text-muted-foreground hover:bg-muted hover:text-foreground"
              }`}
            >
              {CATEGORY_LABELS[cat]}
            </button>
          ))}
        </div>

        {/* Tool category notice */}
        {activeCategory !== "general" && (
          <div className="mb-6 flex items-start gap-2 rounded-lg border border-border/60 bg-muted/30 px-3 py-2 text-[11px] text-muted-foreground leading-relaxed">
            <Info className="h-3.5 w-3.5 shrink-0 mt-0.5 text-muted-foreground/60" />
            <span>
              测的是镜像站服务器本身的响应速度，无需本地安装 {CATEGORY_LABELS[activeCategory]}。
              浏览器无法检测你本地是否安装了该工具，也无法读取其配置文件。如需使用此工具，请自行安装后手动配置最优镜像源。
            </span>
          </div>
        )}

        {/* Results Grid */}
        <div className={`grid ${gridCols} gap-4 mb-10`}>
          {mirrors.map((mirror) => (
            <MirrorCard
              key={mirror.id}
              mirror={mirror}
              result={results[mirror.id] ?? {
                mirrorId: mirror.id,
                latency: -1,
                speed: -1,
                totalTime: -1,
                status: "idle",
                mode: "opaque",
              }}
              maxSpeed={maxSpeed}
              density={tweaks.cardDensity}
              animate={tweaks.animation}
            />
          ))}
        </div>

        {/* Chart */}
        {phase === "done" && stats && stats.successCount > 0 && tweaks.showChart && (
          <>
            <Separator className="my-8 opacity-50" />
            <div className="glass rounded-2xl p-6">
              <div className="flex items-center gap-2 mb-4">
                <BarChart3 className="h-5 w-5 text-muted-foreground" />
                <h2 className="text-lg font-semibold font-['Space_Grotesk']">
                  速度对比
                </h2>
                <span className="text-xs text-muted-foreground ml-auto font-mono">
                  KB/s
                </span>
              </div>
              <SpeedChart mirrors={mirrors} results={results} />
            </div>
          </>
        )}

        {/* Detailed Results Table */}
        {phase === "done" && stats && stats.successCount > 0 && (
          <>
            <Separator className="my-8 opacity-50" />
            <div className="glass rounded-2xl p-6">
              <div className="flex items-center gap-2 mb-4">
                <Table2 className="h-5 w-5 text-muted-foreground" />
                <h2 className="text-lg font-semibold font-['Space_Grotesk']">
                  详细数据
                </h2>
              </div>
              <ResultsTable mirrors={mirrors} results={results} maxSpeed={maxSpeed} />
            </div>
          </>
        )}
      </div>

      {/* Tweaks Panel */}
      <TweaksPanel config={tweaks} onChange={setTweaks} />
    </div>
  );
}

function StatCard({
  label,
  value,
  sub,
  tone,
}: {
  label: string;
  value: string;
  sub: string;
  tone: "good" | "warn" | "bad" | "neutral";
}) {
  const toneClasses = {
    good: "border-emerald-200 bg-emerald-50/60 dark:bg-emerald-950/20 dark:border-emerald-800/40",
    warn: "border-amber-200 bg-amber-50/60 dark:bg-amber-950/20 dark:border-amber-800/40",
    bad: "border-rose-200 bg-rose-50/60 dark:bg-rose-950/20 dark:border-rose-800/40",
    neutral: "border-border bg-card/60",
  };

  const valueColors = {
    good: "text-emerald-700 dark:text-emerald-300",
    warn: "text-amber-700 dark:text-amber-300",
    bad: "text-rose-700 dark:text-rose-300",
    neutral: "text-foreground",
  };

  return (
    <div className={`rounded-xl border p-3 ${toneClasses[tone]}`}>
      <div className="text-[11px] text-muted-foreground mb-1">{label}</div>
      <div className={`text-lg font-semibold font-['Space_Grotesk'] ${valueColors[tone]}`}>
        {value}
      </div>
      <div className="text-[10px] text-muted-foreground mt-0.5 truncate font-mono">
        {sub}
      </div>
    </div>
  );
}
