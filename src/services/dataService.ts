// src/services/dataService.ts

// These are your backend endpoints
export const LOCAL_URL = "http://localhost:8080";
export const NGROK_URL = "https://matterless-kathe-uninclosed.ngrok-free.dev";

/**
 * Tries the local backend first. If it fails, switches to ngrok automatically.
 */
export const detectServer = async (): Promise<string> => {
  try {
    const res = await fetch(`${LOCAL_URL}/health`, { mode: "cors" });
    if (res.ok) {
      console.log("✅ Connected to LOCAL server");
      return LOCAL_URL;
    }
  } catch {
    console.warn("⚠️ Local server not reachable, switching to NGROK...");
  }

  console.log("🌍 Connected to NGROK server");
  return NGROK_URL;
};

export const dataService = {
  /**
   * Fetches all Aviator rounds from backend.
   */
  async fetchData() {
    const base = await detectServer();
    const res = await fetch(`${base}/data`, { mode: "cors" });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const json = await res.json();
    return json.rounds || [];
  },

  /**
   * Checks backend health (for connection status)
   */
  async getHealth() {
    const base = await detectServer();
    const res = await fetch(`${base}/health`, { mode: "cors" });
    if (!res.ok) throw new Error("Server not reachable");
    return await res.json();
  },
};
