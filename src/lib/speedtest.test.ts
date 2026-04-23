import { describe, it, expect, vi, beforeEach } from "vitest";
import { createEmptyResult, testMirror } from "@/lib/speedtest";
import type { Mirror } from "@/lib/mirrors";

const mockFetch = vi.fn();
(globalThis as unknown as { fetch: typeof fetch }).fetch = mockFetch;

let perfNow = 0;
Object.defineProperty(globalThis, "performance", {
  writable: true,
  value: {
    now: () => perfNow,
    clearResourceTimings: vi.fn(),
    getEntriesByType: vi.fn(() => []),
  },
});

Object.defineProperty(globalThis, "Image", {
  writable: true,
  value: class MockImage {
    src = "";
    onload: (() => void) | null = null;
    onerror: (() => void) | null = null;
  },
});

describe("createEmptyResult", () => {
  it("returns idle status with negative metrics", () => {
    const mirror: Mirror = {
      id: "test-mirror",
      name: "Test",
      region: "Beijing",
      category: "general",
      testUrl: "https://example.com/test.js",
      sizeHint: 2048,
    };
    const result = createEmptyResult(mirror);
    expect(result).toEqual({
      mirrorId: "test-mirror",
      latency: -1,
      speed: -1,
      totalTime: -1,
      status: "idle",
      mode: "opaque",
    });
  });
});

describe("testMirror", () => {
  beforeEach(() => {
    mockFetch.mockReset();
    perfNow = 0;
  });

  it("measures speed correctly in cors mode", async () => {
    const mirror: Mirror = {
      id: "fast-mirror",
      name: "Fast",
      region: "Beijing",
      category: "general",
      testUrl: "https://fast.example.com/file.js",
      sizeHint: 10240,
    };

    mockFetch.mockImplementation(async () => {
      perfNow += 100;
      const response = {
        blob: async () => {
          perfNow += 400;
          return { size: 10240 } as Blob;
        },
      };
      return response as Response;
    });

    const result = await testMirror(mirror, 5000);

    expect(result.status).toBe("success");
    expect(result.mode).toBe("cors");
    expect(result.mirrorId).toBe("fast-mirror");
    expect(result.latency).toBe(100);
    expect(result.totalTime).toBe(500);
    expect(mockFetch).toHaveBeenCalledTimes(1);
    expect(mockFetch).toHaveBeenCalledWith(
      mirror.testUrl,
      expect.objectContaining({ mode: "cors", cache: "no-store" })
    );
  });

  it("falls back to no-cors when cors fails", async () => {
    const mirror: Mirror = {
      id: "cors-blocked",
      name: "Blocked",
      region: "Shanghai",
      category: "general",
      testUrl: "https://blocked.example.com/favicon.ico",
      sizeHint: 1024,
    };

    mockFetch
      .mockRejectedValueOnce(new TypeError("Failed to fetch"))
      .mockImplementationOnce(async () => {
        perfNow += 300;
        return {} as Response;
      });

    const result = await testMirror(mirror, 5000);

    expect(result.status).toBe("success");
    expect(result.mode).toBe("no-cors");
    expect(mockFetch).toHaveBeenCalledTimes(2);
    expect(mockFetch).toHaveBeenNthCalledWith(
      2,
      mirror.testUrl,
      expect.objectContaining({ mode: "no-cors", cache: "no-store" })
    );
  });

  it("reports error when all methods fail", async () => {
    const mirror: Mirror = {
      id: "down",
      name: "Down Server",
      region: "Nowhere",
      category: "general",
      testUrl: "https://down.example.com/404",
      sizeHint: 512,
    };

    mockFetch.mockRejectedValue(new Error("Network error"));

    const result = await testMirror(mirror, 3000);

    expect(result.status).toBe("error");
    expect(result.mode).toBe("opaque");
    expect(result.latency).toBe(-1);
    expect(result.speed).toBe(-1);
    expect(result.totalTime).toBe(-1);
    expect(result.error).toBeTruthy();
  });

  it("respects custom timeout via AbortController", async () => {
    const mirror: Mirror = {
      id: "slow",
      name: "Slow",
      region: "Remote",
      category: "general",
      testUrl: "https://slow.example.com/bigfile.zip",
      sizeHint: 1048576,
    };

    mockFetch.mockImplementation((_url, init) => {
      return new Promise((_resolve, reject) => {
        const signal = init?.signal as AbortSignal | undefined;
        if (signal?.aborted) {
          reject(new DOMException("Aborted", "AbortError"));
          return;
        }
        signal?.addEventListener("abort", () => {
          reject(new DOMException("Aborted", "AbortError"));
        }, { once: true });
      });
    });

    const result = await testMirror(mirror, 10);

    expect(result.status).toBe("error");
    expect(result.error).toBeTruthy();
  });

  it("computes speed from actual blob size not sizeHint", async () => {
    const mirror: Mirror = {
      id: "variable-size",
      name: "Variable",
      region: "Beijing",
      category: "general",
      testUrl: "https://var.example.com/pkg.tar.gz",
      sizeHint: 5000,
    };

    mockFetch.mockImplementation(async () => {
      perfNow += 50;
      const response = {
        blob: async () => {
          perfNow += 200;
          return { size: 20000 } as Blob;
        },
      };
      return response as Response;
    });

    const result = await testMirror(mirror, 5000);

    expect(result.status).toBe("success");
    expect(result.mode).toBe("cors");
    expect(result.speed).toBeGreaterThanOrEqual(90);
    expect(result.speed).toBeLessThanOrEqual(110);
  });

  it("uses Performance API when available in no-cors mode", async () => {
    const mirror: Mirror = {
      id: "perf-mirror",
      name: "Perf",
      region: "Beijing",
      category: "general",
      testUrl: "https://perf.example.com/data.json",
      sizeHint: 4096,
    };

    mockFetch
      .mockRejectedValueOnce(new TypeError("Failed to fetch"))
      .mockImplementationOnce(async () => {
        perfNow += 400;
        return {} as Response;
      });

    performance.getEntriesByType = vi.fn(() => [
      {
        name: mirror.testUrl,
        startTime: 0,
        responseStart: 80,
        responseEnd: 400,
      } as PerformanceResourceTiming,
    ]);

    const result = await testMirror(mirror, 5000);

    expect(result.status).toBe("success");
    expect(result.mode).toBe("no-cors");
    expect(result.latency).toBe(80);
    expect(result.totalTime).toBe(400);
  });
});
