const STAGES = [
  { key: "hash", label: "Hash", detail: "SHA-256 of ciphertext" },
  { key: "claim", label: "Claim", detail: "atomic dedupe check" },
  { key: "decrypt", label: "Decrypt", detail: "RSA-OAEP + AES-GCM" },
  { key: "freshness", label: "Freshness", detail: "reject if > 24h old" },
  { key: "settle", label: "Settle", detail: "debit, credit, ledger" },
];

function stageStatuses(outcome, reason) {
  // Returns a status per stage: 'pass' | 'fail' | 'skip'
  if (outcome === "SETTLED") {
    return { hash: "pass", claim: "pass", decrypt: "pass", freshness: "pass", settle: "pass" };
  }
  if (outcome === "DUPLICATE_DROPPED") {
    return { hash: "pass", claim: "fail", decrypt: "skip", freshness: "skip", settle: "skip" };
  }
  // INVALID — infer which stage from the reason text
  const r = (reason || "").toLowerCase();
  if (r.includes("stale") || r.includes("expired") || r.includes("fresh")) {
    return { hash: "pass", claim: "pass", decrypt: "pass", freshness: "fail", settle: "skip" };
  }
  return { hash: "pass", claim: "pass", decrypt: "fail", freshness: "skip", settle: "skip" };
}

function StageDot({ status }) {
  const cls =
    status === "pass"
      ? "bg-verified border-verified"
      : status === "fail"
      ? "bg-danger border-danger"
      : "bg-transparent border-hairline";
  return <div className={`w-2.5 h-2.5 rounded-full border ${cls}`} />;
}

function ResultRow({ result }) {
  const statuses = stageStatuses(result.outcome, result.reason);
  const outcomeColor =
    result.outcome === "SETTLED"
      ? "text-verified"
      : result.outcome === "DUPLICATE_DROPPED"
      ? "text-signal"
      : "text-danger";

  return (
    <div className="rounded-xl border border-hairline bg-basement/60 p-3">
      <div className="flex items-center justify-between mb-2.5">
        <span className="text-[11px] font-mono text-text-muted">
          {result.bridgeNode} · pkt {result.packetId}
        </span>
        <span className={`text-[11px] font-mono font-medium ${outcomeColor}`}>{result.outcome}</span>
      </div>
      <div className="flex items-center">
        {STAGES.map((s, i) => (
          <div key={s.key} className="flex items-center flex-1 last:flex-none">
            <div className="flex flex-col items-center gap-1 shrink-0">
              <StageDot status={statuses[s.key]} />
              <span className="text-[9px] font-mono text-text-faint whitespace-nowrap">{s.label}</span>
            </div>
            {i < STAGES.length - 1 && (
              <div
                className={`flex-1 h-px mx-1 mb-3 ${
                  statuses[s.key] === "pass" ? "bg-verified/50" : "bg-hairline"
                }`}
              />
            )}
          </div>
        ))}
      </div>
      {result.reason && (
        <p className="text-[10px] text-text-faint font-mono mt-2">{result.reason}</p>
      )}
    </div>
  );
}

export default function PipelinePanel({ results }) {
  return (
    <section className="rounded-2xl border border-hairline bg-surface p-5 flex flex-col gap-4">
      <div>
        <h2 className="font-display text-sm text-text">Settlement pipeline</h2>
        <p className="text-[12px] text-text-muted mt-0.5">
          Every packet a bridge uploads runs this sequence, in order, before it can move money.
        </p>
      </div>

      <div className="flex flex-col gap-2.5">
        {results.length === 0 ? (
          <div className="rounded-xl border border-dashed border-hairline p-4 text-center">
            <p className="text-[12px] text-text-faint">
              Run “Flush bridges” once a bridge node is holding a packet to see it move through the pipeline.
            </p>
          </div>
        ) : (
          results.map((r, i) => <ResultRow key={`${r.packetId}-${i}`} result={r} />)
        )}
      </div>
    </section>
  );
}
