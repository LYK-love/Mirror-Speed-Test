import { useState, useCallback, useEffect } from "react";
import type { Mirror } from "@/lib/mirrors";
import { testMirror, createEmptyResult } from "@/lib/speedtest";
import type { TestResult } from "@/lib/speedtest";

export type TestPhase = "idle" | "running" | "done";

export function useSpeedTest(mirrors: Mirror[]) {
  const [phase, setPhase] = useState<TestPhase>("idle");
  const [results, setResults] = useState<Record<string, TestResult>>({});
  const [progress, setProgress] = useState(0);

  // Sync results map whenever mirrors change (e.g. category switch)
  useEffect(() => {
    const map: Record<string, TestResult> = {};
    mirrors.forEach((m) => {
      map[m.id] = createEmptyResult(m);
    });
    setResults(map);
    setPhase("idle");
    setProgress(0);
  }, [mirrors]);

  const runTest = useCallback(async () => {
    setPhase("running");
    setProgress(0);

    const initial: Record<string, TestResult> = {};
    mirrors.forEach((m) => {
      initial[m.id] = createEmptyResult(m);
    });
    setResults(initial);

    let completed = 0;

    await Promise.all(
      mirrors.map(async (mirror) => {
        setResults((prev) => ({
          ...prev,
          [mirror.id]: { ...prev[mirror.id], status: "running" as const },
        }));

        const result = await testMirror(mirror);
        completed++;
        setProgress(Math.round((completed / mirrors.length) * 100));
        setResults((prev) => ({ ...prev, [mirror.id]: result }));
      })
    );

    setPhase("done");
  }, [mirrors]);

  const reset = useCallback(() => {
    setPhase("idle");
    setProgress(0);
    const map: Record<string, TestResult> = {};
    mirrors.forEach((m) => {
      map[m.id] = createEmptyResult(m);
    });
    setResults(map);
  }, [mirrors]);

  return { phase, results, progress, runTest, reset };
}
