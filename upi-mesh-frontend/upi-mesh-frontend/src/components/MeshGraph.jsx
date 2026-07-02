import { useEffect, useMemo, useRef, useState } from "react";

// Fixed layout of the demo's 5 virtual devices, positioned like phones
// scattered in a basement, with the bridge node closest to the door out.
const LAYOUT = {
  "phone-alice": { x: 14, y: 28, label: "Alice", role: "sender" },
  "phone-stranger1": { x: 30, y: 68, label: "Stranger", role: "relay" },
  "phone-stranger2": { x: 48, y: 20, label: "Stranger", role: "relay" },
  "phone-stranger3": { x: 40, y: 82, label: "Stranger", role: "relay" },
  "phone-bridge": { x: 72, y: 50, label: "Bridge", role: "bridge" },
};

const BOUNDARY_X = 62;
const BACKEND_X = 92;
const BACKEND_Y = 50;

function edgeKey(a, b) {
  return [a, b].sort().join("::");
}

export default function MeshGraph({ deviceCounts, pulses, backendPulse, cacheSize }) {
  const containerRef = useRef(null);

  const deviceIds = Object.keys(LAYOUT);

  // All possible edges within the basement mesh (fully connected, faint by default)
  const edges = useMemo(() => {
    const list = [];
    for (let i = 0; i < deviceIds.length; i++) {
      for (let j = i + 1; j < deviceIds.length; j++) {
        list.push([deviceIds[i], deviceIds[j]]);
      }
    }
    return list;
  }, []);

  return (
    <div className="relative w-full aspect-[16/10] sm:aspect-[16/9] rounded-2xl border border-hairline bg-basement overflow-hidden">
      {/* Outside region */}
      <div
        className="absolute inset-y-0 right-0 bg-outside"
        style={{ left: `${BOUNDARY_X}%` }}
      />
      {/* Boundary line — the wall with the door */}
      <div
        className="absolute inset-y-0 border-l border-dashed border-hairline"
        style={{ left: `${BOUNDARY_X}%` }}
      />
      <div
        className="absolute text-[10px] tracking-[0.2em] uppercase text-text-faint font-mono"
        style={{ left: `${BOUNDARY_X}%`, top: "8px", transform: "translateX(6px)" }}
      >
        no signal
      </div>
      <div
        className="absolute text-[10px] tracking-[0.2em] uppercase text-text-faint font-mono"
        style={{ right: "12px", top: "8px" }}
      >
        4G
      </div>

      {/* Backend node (outside) */}
      <div
        className="absolute -translate-x-1/2 -translate-y-1/2 flex flex-col items-center gap-1.5"
        style={{ left: `${BACKEND_X}%`, top: `${BACKEND_Y}%` }}
      >
        <div
          className={`relative w-11 h-11 rounded-xl border flex items-center justify-center transition-colors duration-300 ${
            backendPulse
              ? "border-verified bg-verified-soft shadow-[0_0_20px_rgba(94,234,212,0.35)]"
              : "border-hairline bg-surface"
          }`}
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
            <rect x="3" y="4" width="18" height="16" rx="2" stroke="currentColor" strokeWidth="1.6" className={backendPulse ? "text-verified" : "text-text-muted"} />
            <path d="M7 9h10M7 13h6" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" className={backendPulse ? "text-verified" : "text-text-muted"} />
          </svg>
        </div>
        <div className="text-[11px] font-mono text-text-muted">backend</div>
        <div className="text-[9px] font-mono text-text-faint">cache: {cacheSize}</div>
      </div>

      {/* SVG layer: faint mesh lines + traveling packets */}
      <svg className="absolute inset-0 w-full h-full" viewBox="0 0 100 100" preserveAspectRatio="none">
        {edges.map(([a, b]) => {
          const pa = LAYOUT[a];
          const pb = LAYOUT[b];
          return (
            <line
              key={edgeKey(a, b)}
              x1={pa.x}
              y1={pa.y}
              x2={pb.x}
              y2={pb.y}
              stroke="#2A2F3F"
              strokeWidth="0.3"
              vectorEffect="non-scaling-stroke"
            />
          );
        })}
        {/* bridge -> backend link */}
        <line
          x1={LAYOUT["phone-bridge"].x}
          y1={LAYOUT["phone-bridge"].y}
          x2={BACKEND_X}
          y2={BACKEND_Y}
          stroke="#2A2F3F"
          strokeWidth="0.3"
          strokeDasharray="1.2 1.2"
          vectorEffect="non-scaling-stroke"
        />

        {pulses.map((p) => {
          const from = LAYOUT[p.from];
          const to = LAYOUT[p.to];
          if (!from || !to) return null;
          return (
            <circle key={p.id} r="1.1" fill="#FF9B4D">
              <animateMotion dur="0.85s" fill="freeze" path={`M ${from.x} ${from.y} L ${to.x} ${to.y}`} />
              <animate attributeName="opacity" values="0;1;1;0" keyTimes="0;0.1;0.8;1" dur="0.85s" fill="freeze" />
            </circle>
          );
        })}

        {backendPulse && (
          <circle r="1.3" fill="#5EEAD4">
            <animateMotion
              dur="0.9s"
              fill="freeze"
              path={`M ${LAYOUT["phone-bridge"].x} ${LAYOUT["phone-bridge"].y} L ${BACKEND_X} ${BACKEND_Y}`}
            />
            <animate attributeName="opacity" values="0;1;1;0" keyTimes="0;0.1;0.8;1" dur="0.9s" fill="freeze" />
          </circle>
        )}
      </svg>

      {/* Device nodes */}
      {deviceIds.map((id) => {
        const pos = LAYOUT[id];
        const count = deviceCounts?.[id] ?? 0;
        const isBridge = pos.role === "bridge";
        return (
          <div
            key={id}
            className="absolute -translate-x-1/2 -translate-y-1/2 flex flex-col items-center gap-1.5"
            style={{ left: `${pos.x}%`, top: `${pos.y}%` }}
          >
            <div
              className={`relative w-10 h-10 rounded-full border flex items-center justify-center transition-all duration-300 ${
                count > 0
                  ? "border-signal bg-signal-soft shadow-[0_0_16px_rgba(255,155,77,0.3)]"
                  : "border-hairline bg-surface"
              }`}
            >
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none">
                <rect x="6" y="2" width="12" height="20" rx="2.5" stroke="currentColor" strokeWidth="1.6" className={count > 0 ? "text-signal" : "text-text-faint"} />
                <path d="M10 19h4" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" className={count > 0 ? "text-signal" : "text-text-faint"} />
              </svg>
              {isBridge && (
                <span className="absolute -top-1 -right-1 w-3.5 h-3.5 rounded-full bg-outside border border-hairline flex items-center justify-center">
                  <span className="w-1.5 h-1.5 rounded-full bg-verified" />
                </span>
              )}
              {count > 0 && (
                <span className="absolute -bottom-1.5 min-w-[16px] h-4 px-1 rounded-full bg-signal text-basement text-[10px] font-mono font-semibold flex items-center justify-center">
                  {count}
                </span>
              )}
            </div>
            <div className="text-[10px] font-mono text-text-muted whitespace-nowrap">{pos.label}</div>
          </div>
        );
      })}
    </div>
  );
}
