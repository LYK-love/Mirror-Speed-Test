# Design Document

## Problem

Developers in China often struggle with slow or unstable connections to international package repositories. Domestic mirrors provide faster access, but choosing the optimal mirror for a given tool and location requires empirical speed data. Existing tools are either CLI-only, lack visual feedback, or do not cover the full range of popular mirrors.

## Overall Approach

Build a single-page web application that performs client-side speed tests against Chinese mirror endpoints. The tool measures two key metrics for each mirror:

1. **Latency** — time to first byte (TTFB) via a lightweight HEAD or GET request.
2. **Download Speed** — throughput measured by downloading a small test payload.

Results are displayed in real time with sortable tables and visual charts. The UI also provides tool-specific guidance for package managers (Homebrew, pip, Rustup, npm, etc.) that users commonly configure.

Because browsers cannot directly inspect the host filesystem, local tool detection is provided through copy-paste shell commands rather than automated checks.

## Main Components

- **Mirror Registry** (`src/lib/mirrors.ts`) — Static catalog of all supported mirrors, grouped by tool type. Each entry carries test URLs and metadata.
- **Speed Test Engine** (`src/lib/speedtest.ts`) — Async test runner that performs timed HTTP requests using `fetch` with `no-cors` fallback. Handles timeout, error classification, and result aggregation.
- **Mirror Card** (`src/components/MirrorCard.tsx`) — Compact result card showing a single mirror's name, region, latency badge, and speed bar.
- **Results Chart** (`src/components/SpeedChart.tsx`) — Horizontal bar chart (Recharts) comparing download speeds across mirrors.
- **Tool Guide** (`src/components/ToolGuide.tsx`) — Accordion-style panel with per-tool configuration snippets and manual detection commands.
- **Home Page** (`src/pages/Home.tsx`) — Orchestrates state, renders the control header, tab filter, result grid, chart, and tool guide.

## Interaction

1. User clicks **Start Test**.
2. Engine iterates over the selected mirror group, firing timed requests.
3. Cards update live as each test completes.
4. Chart redraws once all tests finish.
5. User filters by tool tabs (All / General / Brew / Pip / Rustup / npm / Docker) to narrow results.
6. Tool Guide shows copy-paste commands for the selected tool.

## Constraints & Trade-offs

- **CORS**: Many mirrors do not send cross-origin headers. The engine uses `no-cors` mode and measures timing from `performance.now()` around the promise lifecycle. This yields connection + transfer time rather than true TTFB, but is sufficient for relative comparison.
- **Browser Security**: Local tool installation cannot be auto-detected. The UI explicitly states this and offers shell commands.
- **No Backend**: All tests run in the browser to keep deployment simple (static site or CDN). A backend would enable more accurate TCP-level pings and local tool detection, but at the cost of infrastructure.
- **Test File Size**: Using very small files (~1 KB) keeps tests fast but makes speed measurement noisy. The engine uses a ~50 KB test payload for smoother throughput estimates.

## Extensibility

- New mirrors are added by extending the static registry.
- New tool categories are added as filter tabs with their own test-file URLs.
- The speed test engine is mirror-agnostic; any HTTP endpoint can be targeted.
