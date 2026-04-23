import { ShieldCheck, Shield, AlertTriangle, XCircle } from "lucide-react";

type Grade = "S" | "A" | "B" | "C" | "F";

interface SpeedGradeProps {
  speed: number; // KB/s
  latency: number; // ms
  maxSpeed: number;
}

function computeGrade(speed: number, latency: number, maxSpeed: number): Grade {
  if (speed <= 0 || latency < 0) return "F";
  const speedRatio = maxSpeed > 0 ? speed / maxSpeed : 0;
  if (speedRatio >= 0.75 && latency < 100) return "S";
  if (speedRatio >= 0.5 && latency < 150) return "A";
  if (speedRatio >= 0.25 && latency < 250) return "B";
  if (speedRatio >= 0.1 || latency < 400) return "C";
  return "F";
}

const gradeConfig: Record<Grade, { color: string; bg: string; icon: typeof ShieldCheck }> = {
  S: { color: "text-emerald-700 dark:text-emerald-300", bg: "bg-emerald-100 dark:bg-emerald-900/40 border-emerald-300 dark:border-emerald-700", icon: ShieldCheck },
  A: { color: "text-sky-700 dark:text-sky-300", bg: "bg-sky-100 dark:bg-sky-900/40 border-sky-300 dark:border-sky-700", icon: ShieldCheck },
  B: { color: "text-amber-700 dark:text-amber-300", bg: "bg-amber-100 dark:bg-amber-900/40 border-amber-300 dark:border-amber-700", icon: Shield },
  C: { color: "text-orange-700 dark:text-orange-300", bg: "bg-orange-100 dark:bg-orange-900/40 border-orange-300 dark:border-orange-700", icon: AlertTriangle },
  F: { color: "text-rose-700 dark:text-rose-300", bg: "bg-rose-100 dark:bg-rose-900/40 border-rose-300 dark:border-rose-700", icon: XCircle },
};

export function SpeedGrade({ speed, latency, maxSpeed }: SpeedGradeProps) {
  const grade = computeGrade(speed, latency, maxSpeed);
  const config = gradeConfig[grade];
  const Icon = config.icon;

  return (
    <span
      className={`inline-flex items-center gap-1 text-[10px] font-bold px-1.5 py-0.5 rounded border ${config.bg} ${config.color}`}
      title={`综合评级: 速度 ${speed} KB/s, 延迟 ${latency} ms`}
    >
      <Icon className="h-3 w-3" />
      {grade}
    </span>
  );
}

export { computeGrade };
export type { Grade };
