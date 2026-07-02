export default function ControlBar({ onGossip, onFlush, onReset, busy, log }) {
  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap gap-2.5">
        <button
          onClick={onGossip}
          disabled={busy}
          className="flex-1 min-w-[140px] rounded-xl border border-hairline bg-surface-raised px-4 py-2.5 text-[13px] font-display text-text hover:border-signal/60 transition disabled:opacity-40"
        >
          Run gossip round
        </button>
        <button
          onClick={onFlush}
          disabled={busy}
          className="flex-1 min-w-[140px] rounded-xl border border-verified/40 bg-verified-soft px-4 py-2.5 text-[13px] font-display text-verified hover:brightness-110 transition disabled:opacity-40"
        >
          Flush bridges → backend
        </button>
        <button
          onClick={onReset}
          disabled={busy}
          className="rounded-xl border border-hairline px-4 py-2.5 text-[13px] font-display text-text-muted hover:text-text hover:border-danger/50 transition disabled:opacity-40"
        >
          Reset mesh
        </button>
      </div>
      <p className="text-[11px] font-mono text-text-faint px-0.5 min-h-[1.4em]">{log}</p>
    </div>
  );
}
