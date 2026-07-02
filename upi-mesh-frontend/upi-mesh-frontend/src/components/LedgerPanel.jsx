function formatMoney(n) {
  return new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 2 }).format(n);
}

function formatTime(iso) {
  try {
    return new Date(iso).toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit", second: "2-digit" });
  } catch {
    return "—";
  }
}

export default function LedgerPanel({ accounts, transactions }) {
  return (
    <section className="rounded-2xl border border-hairline bg-surface p-5 flex flex-col gap-5">
      <div>
        <h2 className="font-display text-sm text-text">Backend ledger</h2>
        <p className="text-[12px] text-text-muted mt-0.5">
          The only source of truth. Everything upstream is just routing.
        </p>
      </div>

      <div className="grid grid-cols-2 gap-2.5">
        {accounts.map((a) => (
          <div key={a.vpa} className="rounded-xl border border-hairline bg-basement/60 px-3 py-2.5">
            <p className="text-[11px] text-text-muted font-medium">{a.holderName}</p>
            <p className="font-mono text-[15px] text-text mt-0.5">{formatMoney(a.balance)}</p>
            <p className="text-[10px] text-text-faint font-mono mt-0.5">{a.vpa}</p>
          </div>
        ))}
      </div>

      <div>
        <p className="text-[10px] uppercase tracking-[0.15em] text-text-faint font-mono mb-2">
          Transaction log
        </p>
        <div className="flex flex-col gap-1.5 max-h-64 overflow-y-auto pr-1">
          {transactions.length === 0 && (
            <p className="text-[12px] text-text-faint px-1">No settlements yet.</p>
          )}
          {transactions.map((t) => (
            <div
              key={t.id}
              className="flex items-center justify-between rounded-lg border border-hairline/60 px-3 py-2 text-[11px]"
            >
              <div className="flex flex-col">
                <span className="font-mono text-text">
                  {t.senderVpa.split("@")[0]} → {t.receiverVpa.split("@")[0]}
                </span>
                <span className="text-text-faint font-mono">{formatTime(t.settledAt)} · {t.hopCount} hops</span>
              </div>
              <div className="flex flex-col items-end">
                <span className="font-mono text-text">{formatMoney(t.amount)}</span>
                <span
                  className={`text-[10px] font-mono ${
                    t.status === "SETTLED" ? "text-verified" : "text-danger"
                  }`}
                >
                  {t.status}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
