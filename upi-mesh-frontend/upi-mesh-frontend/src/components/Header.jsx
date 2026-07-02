export default function Header({ connected }) {
  return (
    <header className="flex items-center justify-between px-5 sm:px-8 py-5 border-b border-hairline">
      <div className="flex items-center gap-3">
        <div className="w-8 h-8 rounded-lg bg-signal-soft border border-signal/40 flex items-center justify-center">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
            <path d="M4 12a8 8 0 0 1 16 0M7 15a4.5 4.5 0 0 1 10 0M12 18v.01" stroke="#FF9B4D" strokeWidth="1.8" strokeLinecap="round" />
          </svg>
        </div>
        <div>
          <h1 className="font-display text-[17px] leading-none tracking-tight text-text">UPI Mesh</h1>
          <p className="text-[11px] text-text-faint font-mono mt-1">mesh-routed deferred settlement</p>
        </div>
      </div>
      <div className="flex items-center gap-2 text-[11px] font-mono text-text-muted">
        <span className={`w-1.5 h-1.5 rounded-full ${connected ? "bg-verified" : "bg-danger"}`} />
        {connected ? "backend online" : "backend unreachable"}
      </div>
    </header>
  );
}
