const BASE = "http://localhost:8080/api";

async function req(path, options = {}) {
  const res = await fetch(`${BASE}${path}`, {
    headers: { "Content-Type": "application/json" },
    ...options,
  });
  if (!res.ok) {
    let detail = "";
    try {
      detail = JSON.stringify(await res.json());
    } catch {
      /* ignore */
    }
    throw new Error(`${options.method || "GET"} ${path} failed (${res.status}) ${detail}`);
  }
  return res.json();
}

export const api = {
  serverKey: () => req("/server-key"),
  accounts: () => req("/accounts"),
  transactions: () => req("/transactions"),
  meshState: () => req("/mesh/state"),
  demoSend: (body) => req("/demo/send", { method: "POST", body: JSON.stringify(body) }),
  gossip: () => req("/mesh/gossip", { method: "POST" }),
  flush: () => req("/mesh/flush", { method: "POST" }),
  reset: () => req("/mesh/reset", { method: "POST" }),
};
