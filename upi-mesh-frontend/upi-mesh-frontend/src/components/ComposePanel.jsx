import { useState } from "react";

export default function ComposePanel({ accounts, onSend, busy, lastPacket }) {
  const [senderVpa, setSenderVpa] = useState("alice@demo");
  const [receiverVpa, setReceiverVpa] = useState("bob@demo");
  const [amount, setAmount] = useState("500");
  const [pin, setPin] = useState("1234");

  function handleSubmit(e) {
    e.preventDefault();
    if (senderVpa === receiverVpa) return;
    onSend({ senderVpa, receiverVpa, amount: Number(amount), pin, ttl: 5, startDevice: "phone-alice" });
  }

  return (
    <section className="rounded-2xl border border-hairline bg-surface p-5 flex flex-col gap-4">
      <div>
        <h2 className="font-display text-sm text-text">Compose payment</h2>
        <p className="text-[12px] text-text-muted mt-0.5">
          Signed on-device, encrypted for the backend. No connection required.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="flex flex-col gap-3">
        <Field label="From">
          <select
            value={senderVpa}
            onChange={(e) => setSenderVpa(e.target.value)}
            className="select"
          >
            {accounts.map((a) => (
              <option key={a.vpa} value={a.vpa}>
                {a.holderName} · {a.vpa}
              </option>
            ))}
          </select>
        </Field>

        <Field label="To">
          <select
            value={receiverVpa}
            onChange={(e) => setReceiverVpa(e.target.value)}
            className="select"
          >
            {accounts.map((a) => (
              <option key={a.vpa} value={a.vpa}>
                {a.holderName} · {a.vpa}
              </option>
            ))}
          </select>
        </Field>

        <div className="grid grid-cols-2 gap-3">
          <Field label="Amount (₹)">
            <input
              type="number"
              min="1"
              step="0.01"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              className="input"
              required
            />
          </Field>
          <Field label="UPI PIN">
            <input
              type="password"
              inputMode="numeric"
              maxLength={6}
              value={pin}
              onChange={(e) => setPin(e.target.value)}
              className="input font-mono tracking-[0.3em]"
              required
            />
          </Field>
        </div>

        {senderVpa === receiverVpa && (
          <p className="text-[11px] text-danger">Sender and receiver must be different.</p>
        )}

        <button
          type="submit"
          disabled={busy || senderVpa === receiverVpa}
          className="mt-1 w-full rounded-xl bg-signal text-basement font-display text-sm font-medium py-2.5 disabled:opacity-40 disabled:cursor-not-allowed hover:brightness-110 transition"
        >
          {busy ? "Encrypting…" : "Inject into mesh"}
        </button>
      </form>

      <div className="rounded-xl border border-hairline bg-basement/60 p-3">
        <p className="text-[10px] uppercase tracking-[0.15em] text-text-faint font-mono mb-1.5">
          Ciphertext on the wire
        </p>
        <p className="font-mono text-[11px] text-text-muted break-all leading-relaxed min-h-[3.2em]">
          {lastPacket ? `${lastPacket.ciphertextPreview}` : "— nothing sent yet —"}
        </p>
        {lastPacket && (
          <div className="flex flex-wrap gap-x-4 gap-y-1 mt-2 text-[10px] font-mono text-text-faint">
            <span>packet {lastPacket.packetId.slice(0, 8)}</span>
            <span>ttl {lastPacket.ttl}</span>
            <span>on {lastPacket.injectedAt}</span>
          </div>
        )}
      </div>
    </section>
  );
}

function Field({ label, children }) {
  return (
    <label className="flex flex-col gap-1.5">
      <span className="text-[11px] text-text-muted font-medium">{label}</span>
      {children}
    </label>
  );
}
