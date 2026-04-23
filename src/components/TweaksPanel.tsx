import { useState } from "react";
import { Settings, X } from "lucide-react";
import { Button } from "@/components/ui/button";

export interface TweaksConfig {
  cardDensity: "compact" | "comfortable" | "spacious";
  showChart: boolean;
  animation: boolean;
}

interface TweaksPanelProps {
  config: TweaksConfig;
  onChange: (c: TweaksConfig) => void;
}

export function TweaksPanel({ config, onChange }: TweaksPanelProps) {
  const [open, setOpen] = useState(false);

  return (
    <>
      <button
        onClick={() => setOpen(!open)}
        className="fixed bottom-5 right-5 z-50 h-10 w-10 rounded-full glass-strong flex items-center justify-center shadow-lg hover:scale-105 transition-transform duration-200"
        aria-label="Tweaks"
      >
        {open ? (
          <X className="h-4 w-4" />
        ) : (
          <Settings className="h-4 w-4" />
        )}
      </button>

      {open && (
        <div
          className="fixed bottom-20 right-5 z-50 w-64 rounded-xl glass-strong p-4 shadow-2xl"
          style={{ animation: "slideIn 0.2s ease-out" }}
        >
          <div className="text-sm font-semibold mb-3 font-['Space_Grotesk']">
            Tweaks
          </div>

          <div className="space-y-3">
            <div>
              <label className="block text-xs opacity-70 mb-1">
                Card Density
              </label>
              <div className="flex gap-1">
                {(["compact", "comfortable", "spacious"] as const).map(
                  (d) => (
                    <Button
                      key={d}
                      variant={config.cardDensity === d ? "default" : "outline"}
                      size="sm"
                      className="text-xs flex-1 h-7 capitalize"
                      onClick={() => onChange({ ...config, cardDensity: d })}
                    >
                      {d}
                    </Button>
                  )
                )}
              </div>
            </div>

            <ToggleRow
              label="Show Chart"
              checked={config.showChart}
              onChange={(v) => onChange({ ...config, showChart: v })}
            />
            <ToggleRow
              label="Animations"
              checked={config.animation}
              onChange={(v) => onChange({ ...config, animation: v })}
            />
          </div>
        </div>
      )}

      <style>{`
        @keyframes slideIn {
          from { opacity: 0; transform: translateY(8px); }
          to { opacity: 1; transform: translateY(0); }
        }
      `}</style>
    </>
  );
}

function ToggleRow({
  label,
  checked,
  onChange,
}: {
  label: string;
  checked: boolean;
  onChange: (v: boolean) => void;
}) {
  return (
    <div className="flex items-center justify-between">
      <span className="text-xs opacity-70">{label}</span>
      <button
        onClick={() => onChange(!checked)}
        className={`relative h-5 w-9 rounded-full transition-colors duration-200 ${
          checked ? "bg-primary" : "bg-muted-foreground/30"
        }`}
      >
        <span
          className={`absolute top-0.5 left-0.5 h-4 w-4 rounded-full bg-white shadow-sm transition-transform duration-200 ${
            checked ? "translate-x-4" : "translate-x-0"
          }`}
        />
      </button>
    </div>
  );
}
