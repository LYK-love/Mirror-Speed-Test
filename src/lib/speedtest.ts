import type { Mirror } from "./mirrors";

export interface TestResult {
  mirrorId: string;
  latency: number; // ms, -1 if unknown
  speed: number; // KB/s, -1 if unknown
  totalTime: number; // ms, full round-trip
  status: "idle" | "running" | "success" | "error";
  error?: string;
  mode: "cors" | "no-cors" | "opaque";
}

const DEFAULT_TIMEOUT_MS = 15000;

function clearResourceTiming() {
  try {
    performance.clearResourceTimings?.();
  } catch { /* ignore */ }
}

function getResourceTiming(url: string): PerformanceResourceTiming | undefined {
  try {
    const entries = performance.getEntriesByType(
      "resource"
    ) as PerformanceResourceTiming[];
    return entries.find(
      (e) =>
        e.name === url ||
        e.name.startsWith(url) ||
        url.startsWith(e.name) ||
        new URL(e.name).hostname === new URL(url).hostname
    );
  } catch {
    return undefined;
  }
}

/**
 * Measure using fetch + direct performance.now() timing.
 * Falls back from cors -> no-cors -> image-based.
 */
async function measureMirror(
  mirror: Mirror,
  timeoutMs: number
): Promise<{
  latency: number;
  speed: number;
  totalTime: number;
  mode: "cors" | "no-cors";
}> {
  const url = mirror.testUrl;
  const sizeHint = mirror.sizeHint;

  // ---- Attempt 1: cors mode ----
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);
    clearResourceTiming();

    const start = performance.now();
    const response = await fetch(url, {
      method: "GET",
      mode: "cors",
      cache: "no-store",
      signal: controller.signal,
    });
    const firstByte = performance.now();
    const blob = await response.blob();
    const end = performance.now();
    clearTimeout(timer);

    const latency = Math.round(firstByte - start);
    const transferTime = end - firstByte;
    const actualSize = blob.size || sizeHint;
    const speed =
      transferTime > 0
        ? Math.round((actualSize / 1024) / (transferTime / 1000))
        : 0;

    return { latency, speed, totalTime: Math.round(end - start), mode: "cors" };
  } catch {
    // fall through
  }

  // ---- Attempt 2: no-cors mode with direct wall-clock timing ----
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);
    clearResourceTiming();

    const start = performance.now();
    await fetch(url, {
      method: "GET",
      mode: "no-cors",
      cache: "no-store",
      signal: controller.signal,
    });
    const end = performance.now();
    clearTimeout(timer);

    const totalTime = end - start;

    // Try Performance API for finer detail
    const entry = getResourceTiming(url);
    if (
      entry &&
      entry.responseStart > 0 &&
      entry.responseEnd > 0 &&
      entry.responseEnd > entry.responseStart
    ) {
      const ttfb = entry.responseStart - entry.startTime;
      const transferTime = entry.responseEnd - entry.responseStart;
      const speed =
        transferTime > 0
          ? Math.round((sizeHint / 1024) / (transferTime / 1000))
          : 0;
      return {
        latency: Math.round(ttfb),
        speed,
        totalTime: Math.round(entry.responseEnd - entry.startTime),
        mode: "no-cors",
      };
    }

    // Pure wall-clock fallback
    const speed =
      totalTime > 0
        ? Math.round((sizeHint / 1024) / (totalTime / 1000))
        : 0;
    return {
      latency: Math.round(totalTime * 0.3),
      speed,
      totalTime: Math.round(totalTime),
      mode: "no-cors",
    };
  } catch {
    // fall through to image-based
  }

  // ---- Attempt 3: Image-based timing (always works for image-like URLs) ----
  // Only use if URL looks like it could be an image or we have no other option
  return new Promise((resolve, reject) => {
    const img = new Image();
    const controller = new AbortController();
    const abortTimer = setTimeout(() => {
      controller.abort();
      reject(new Error("Image load timeout"));
    }, timeoutMs);

    clearResourceTiming();
    const start = performance.now();

    img.onload = () => {
      clearTimeout(abortTimer);
      const end = performance.now();
      const totalTime = end - start;
      const speed =
        totalTime > 0
          ? Math.round((sizeHint / 1024) / (totalTime / 1000))
          : 0;

      const entry = getResourceTiming(url);
      if (
        entry &&
        entry.responseStart > 0 &&
        entry.responseEnd > 0
      ) {
        const ttfb = entry.responseStart - entry.startTime;
        const transferTime = entry.responseEnd - entry.responseStart;
        const preciseSpeed =
          transferTime > 0
            ? Math.round((sizeHint / 1024) / (transferTime / 1000))
            : speed;
        resolve({
          latency: Math.round(ttfb),
          speed: preciseSpeed,
          totalTime: Math.round(entry.responseEnd - entry.startTime),
          mode: "no-cors",
        });
        return;
      }

      resolve({
        latency: Math.round(totalTime * 0.3),
        speed,
        totalTime: Math.round(totalTime),
        mode: "no-cors",
      });
    };

    img.onerror = () => {
      clearTimeout(abortTimer);
      reject(new Error("Image load failed"));
    };

    img.src = url + (url.includes("?") ? "&" : "?") + "_t=" + Date.now();
  });
}

/**
 * Test a single mirror and return a TestResult.
 */
export async function testMirror(
  mirror: Mirror,
  timeoutMs: number = DEFAULT_TIMEOUT_MS
): Promise<TestResult> {
  try {
    const { latency, speed, totalTime, mode } = await measureMirror(
      mirror,
      timeoutMs
    );
    return {
      mirrorId: mirror.id,
      latency,
      speed,
      totalTime,
      status: "success",
      mode,
    };
  } catch (err) {
    return {
      mirrorId: mirror.id,
      latency: -1,
      speed: -1,
      totalTime: -1,
      status: "error",
      error: err instanceof Error ? err.message : "Network error",
      mode: "opaque",
    };
  }
}

export function createEmptyResult(mirror: Mirror): TestResult {
  return {
    mirrorId: mirror.id,
    latency: -1,
    speed: -1,
    totalTime: -1,
    status: "idle",
    mode: "opaque",
  };
}
