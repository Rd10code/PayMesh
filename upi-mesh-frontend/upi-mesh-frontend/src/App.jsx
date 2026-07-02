import { useCallback, useEffect, useRef, useState } from "react";
import { api } from "./api";
import Header from "./components/Header";
import MeshGraph from "./components/MeshGraph";
import ControlBar from "./components/ControlBar";
import ComposePanel from "./components/ComposePanel";
import PipelinePanel from "./components/PipelinePanel";
import LedgerPanel from "./components/LedgerPanel";

const NEIGHBOR_HINT = {
  "phone-alice": ["phone-stranger1", "phone-stranger2"],
  "phone-stranger1": ["phone-alice", "phone-stranger3"],
  "phone-stranger2": ["phone-alice", "phone-bridge"],
  "phone-stranger3": ["phone-stranger1", "phone-bridge"],
  "phone-bridge": ["phone-stranger2", "phone-stranger3"],
};

export default function App() {
  const [connected, setConnected] = useState(true);
  const [accounts, setAccounts] = useState([]);
  const [transactions, setTransactions] = useState([]);
  const [deviceCounts, setDeviceCounts] = useState({});
  const [cacheSize, setCacheSize] = useState(0);
  const [busy, setBusy] = useState(false);
  const [log, setLog] = useState("Waiting for your first move.");
  const [lastPacket, setLastPacket] = useState(null);
  const [flushResults, setFlushResults] = useState([]);
  const [pulses, setPulses] = useState([]);
  const [backendPulse, setBackendPulse] = useState(false);

  const deviceCountsRef = useRef(deviceCounts);
  deviceCountsRef.current = deviceCounts;

  const refreshAll = useCallback(async () => {
    try {
      const [accs, txs, mesh] = await Promise.all([
        api.accounts(),
        api.transactions(),
        api.meshState(),
      ]);
      setAccounts(accs);
      setTransactions(txs);
      const counts = {};
      mesh.devices.forEach((d) => (counts[d.deviceId] = d.packetCount));
      setDeviceCounts(counts);
      setCacheSize(mesh.idempotencyCacheSize);
      setConnected(true);
    } catch (err) {
      console.error(err);
      setConnected(false);
    }
  }, []);

  useEffect(() => {
    refreshAll();
  }, [refreshAll]);

  async function handleSend(payload) {
    setBusy(true);
    setLog(`Signing payment on ${payload.senderVpa}'s phone...`);
    try {
      const res = await api.demoSend(payload);
      setLastPacket(res);
      setLog(`Packet ${res.packetId.slice(0, 8)} injected at ${res.injectedAt}. It has zero signal - it's stuck until it gets carried.`);
      await refreshAll();
    } catch (err) {
      setLog(`Send failed: ${err.message}`);
    } finally {
      setBusy(false);
    }
  }

  async function handleGossip() {
    setBusy(true);
    const before = { ...deviceCountsRef.current };
    try {
      const res = await api.gossip();
      const newPulses = [];
      Object.entries(res.deviceCounts).forEach(([id, count]) => {
        if (count > 0 && (before[id] ?? 0) === 0) {
          const neighbors = NEIGHBOR_HINT[id] || [];
          const from = neighbors.find((n) => (res.deviceCounts[n] ?? 0) > 0 || (before[n] ?? 0) > 0) || neighbors[0];
          if (from) newPulses.push({ id: `${id}-${Date.now()}`, from, to: id });
        }
      });
      setPulses(newPulses);
      setDeviceCounts(res.deviceCounts);
      setLog(
        res.transfers > 0
          ? `Gossip round complete - ${res.transfers} packet transfer(s) across the mesh.`
          : "Gossip round complete - nothing new to spread. Every reachable phone already has it."
      );
      setCacheSize((await api.meshState()).idempotencyCacheSize);
      window.setTimeout(() => setPulses([]), 950);
    } catch (err) {
      setLog(`Gossip failed: ${err.message}`);
    } finally {
      setBusy(false);
    }
  }

  async function handleFlush() {
    setBusy(true);
    try {
      const res = await api.flush();
      if (res.uploadsAttempted === 0) {
        setLog("No bridge node is currently holding a packet. Inject and gossip first.");
        setBusy(false);
        return;
      }
      setBackendPulse(true);
      setLog(`${res.uploadsAttempted} bridge upload(s) sent to /api/bridge/ingest simultaneously.`);
      window.setTimeout(async () => {
        setFlushResults(res.results);
        setBackendPulse(false);
        await refreshAll();
        const settled = res.results.filter((r) => r.outcome === "SETTLED").length;
        const dup = res.results.filter((r) => r.outcome === "DUPLICATE_DROPPED").length;
        setLog(`Settled ${settled}, dropped ${dup} duplicate(s) of the same packet.`);
      }, 900);
    } catch (err) {
      setLog(`Flush failed: ${err.message}`);
      setBusy(false);
      return;
    }
    setBusy(false);
  }

  async function handleReset() {
    setBusy(true);
    try {
      await api.reset();
      setFlushResults([]);
      setLastPacket(null);
      setLog("Mesh and idempotency cache cleared. Fresh basement.");
      await refreshAll();
    } catch (err) {
      setLog(`Reset failed: ${err.message}`);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="min-h-screen bg-bg text-text font-body">
      <Header connected={connected} />

      <main className="max-w-6xl mx-auto px-5 sm:px-8 py-8 flex flex-col gap-8">
        {!connected && (
          <div className="rounded-xl border border-danger/40 bg-danger-soft px-4 py-3 text-[13px] text-danger">
            Can't reach the backend at <span className="font-mono">localhost:8080</span>. Start it with{" "}
            <span className="font-mono">./mvnw spring-boot:run</span> in the project folder, then reload this page.
          </div>
        )}

        <section className="flex flex-col gap-4">
          <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-2">
            <div>
              <h2 className="font-display text-lg text-text">The mesh</h2>
              <p className="text-[13px] text-text-muted mt-0.5">
                Four phones with zero signal, one that's near the door. Money moves only when someone carries it.
              </p>
            </div>
          </div>
          <MeshGraph deviceCounts={deviceCounts} pulses={pulses} backendPulse={backendPulse} cacheSize={cacheSize} />
          <ControlBar onGossip={handleGossip} onFlush={handleFlush} onReset={handleReset} busy={busy} log={log} />
        </section>

        <section className="grid grid-cols-1 lg:grid-cols-3 gap-5">
          <ComposePanel accounts={accounts} onSend={handleSend} busy={busy} lastPacket={lastPacket} />
          <PipelinePanel results={flushResults} />
          <LedgerPanel accounts={accounts} transactions={transactions} />
        </section>
      </main>

      <footer className="max-w-6xl mx-auto px-5 sm:px-8 pb-10 pt-2">
        <p className="text-[11px] text-text-faint font-mono leading-relaxed">
          Payload: RSA-2048/OAEP wraps a per-packet AES-256-GCM key. Duplicate settlement is prevented by an atomic
          claim on SHA-256(ciphertext), not on the packet ID. This is a teaching demo - the mesh is simulated,
          not real Bluetooth.
        </p>
      </footer>
    </div>
  );
}
