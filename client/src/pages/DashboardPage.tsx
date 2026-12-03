import { useEffect, useState } from "react";
import { useAuth } from "../contexts/AuthContext";
import api from "../services/api";

interface GmailStatus {
  connected: boolean;
  email: string | null;
  lastSyncedAt: string | null;
}

export function DashboardPage() {
  const { user, logout } = useAuth();
  const [gmail, setGmail] = useState<GmailStatus>({
    connected: false,
    email: null,
    lastSyncedAt: null,
  });
  const [syncMessage, setSyncMessage] = useState("");
  const [busy, setBusy] = useState(false);

  async function loadGmailStatus() {
    try {
      const res = await api.get<{ success: boolean } & GmailStatus>("/gmail/status");
      setGmail({
        connected: res.data.connected,
        email: res.data.email,
        lastSyncedAt: res.data.lastSyncedAt,
      });
    } catch {
      // Ignore if not connected yet
    }
  }

  useEffect(() => {
    loadGmailStatus();
  }, []);

  async function handleConnectGmail() {
    setBusy(true);
    try {
      const res = await api.get<{ success: boolean; authUrl: string }>("/gmail/connect");
      window.location.href = res.data.authUrl;
    } catch {
      setSyncMessage("Failed to initiate Gmail connection.");
      setBusy(false);
    }
  }

  async function handleSync() {
    setBusy(true);
    setSyncMessage("");
    try {
      const res = await api.post<{ success: boolean; syncedCount: number }>("/gmail/sync");
      setSyncMessage(`Synced ${res.data.syncedCount} emails.`);
      await loadGmailStatus();
    } catch {
      setSyncMessage("Failed to sync emails.");
    } finally {
      setBusy(false);
    }
  }

  async function handleDisconnect() {
    setBusy(true);
    setSyncMessage("");
    try {
      await api.post("/gmail/disconnect");
      setGmail({ connected: false, email: null, lastSyncedAt: null });
      setSyncMessage("Gmail disconnected.");
    } catch {
      setSyncMessage("Failed to disconnect Gmail.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="min-h-screen bg-slate-50 text-slate-900 p-6">
      <div className="max-w-4xl mx-auto space-y-6">
        <div className="flex items-center justify-between rounded-xl bg-white border border-slate-200 px-6 py-4 shadow-sm">
          <div>
            <h1 className="text-lg font-semibold">MailLater Dashboard</h1>
            <p className="text-sm text-slate-500">
              Signed in as {user?.name} ({user?.email})
            </p>
          </div>

          <button
            onClick={() => logout()}
            className="rounded-lg border border-slate-300 px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-100"
          >
            Log out
          </button>
        </div>

        <section className="rounded-xl bg-white border border-slate-200 p-6 shadow-sm space-y-3">
          <h2 className="text-base font-semibold">Gmail Connection</h2>
          {gmail.connected ? (
            <div className="space-y-3">
              <p className="text-sm text-slate-600">
                Connected account: <span className="font-medium text-slate-900">{gmail.email}</span>
              </p>
              {gmail.lastSyncedAt && (
                <p className="text-xs text-slate-500">
                  Last synced: {new Date(gmail.lastSyncedAt).toLocaleString()}
                </p>
              )}
              <div className="flex gap-3">
                <button
                  onClick={handleSync}
                  disabled={busy}
                  className="rounded-lg bg-slate-900 text-white px-3 py-1.5 text-sm font-medium hover:bg-slate-800 disabled:opacity-50"
                >
                  Sync 90-day emails
                </button>
                <button
                  onClick={handleDisconnect}
                  disabled={busy}
                  className="rounded-lg border border-slate-300 px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-100 disabled:opacity-50"
                >
                  Disconnect
                </button>
              </div>
            </div>
          ) : (
            <div className="space-y-3">
              <p className="text-sm text-slate-600">
                Connect your Gmail account to synchronize your recent emails.
              </p>
              <button
                onClick={handleConnectGmail}
                disabled={busy}
                className="rounded-lg bg-slate-900 text-white px-4 py-2 text-sm font-medium hover:bg-slate-800 disabled:opacity-50"
              >
                Connect Gmail
              </button>
            </div>
          )}

          {syncMessage && <p className="text-sm text-slate-600">{syncMessage}</p>}
        </section>
      </div>
    </main>
  );
}
