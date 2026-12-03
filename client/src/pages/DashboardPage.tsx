import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";
import api from "../services/api";

interface GmailStatus {
  connected: boolean;
  email: string | null;
  lastSyncedAt: string | null;
}

interface DashboardSummary {
  importantEmails: number;
  awaitingResponses: number;
  overdueFollowUps: number;
  upcomingScheduled: number;
  recentActivity: { _id: string; action: string; createdAt: string }[];
}

export function DashboardPage() {
  const { user } = useAuth();
  const [gmail, setGmail] = useState<GmailStatus>({
    connected: false,
    email: null,
    lastSyncedAt: null,
  });
  const [summary, setSummary] = useState<DashboardSummary>({
    importantEmails: 0,
    awaitingResponses: 0,
    overdueFollowUps: 0,
    upcomingScheduled: 0,
    recentActivity: [],
  });
  const [syncMessage, setSyncMessage] = useState("");
  const [busy, setBusy] = useState(false);

  async function loadDashboard() {
    try {
      const [gmailRes, summaryRes] = await Promise.all([
        api.get<{ success: boolean } & GmailStatus>("/gmail/status"),
        api.get<{ success: boolean; summary: DashboardSummary }>("/dashboard/summary"),
      ]);
      setGmail({
        connected: gmailRes.data.connected,
        email: gmailRes.data.email,
        lastSyncedAt: gmailRes.data.lastSyncedAt,
      });
      setSummary(summaryRes.data.summary);
    } catch {
      // Ignore if backend is not yet connected
    }
  }

  useEffect(() => {
    loadDashboard();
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
      await loadDashboard();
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

  const cards = [
    { label: "Important Emails", value: summary.importantEmails },
    { label: "Awaiting Responses", value: summary.awaitingResponses },
    { label: "Overdue Follow-ups", value: summary.overdueFollowUps },
    { label: "Upcoming Scheduled", value: summary.upcomingScheduled },
  ];

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <div>
        <h2 className="text-xl font-semibold text-slate-900">
          Welcome back, {user?.name}
        </h2>
        <p className="text-sm text-slate-500">Here is your email overview.</p>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {cards.map((card) => (
          <div
            key={card.label}
            className="rounded-xl bg-white border border-slate-200 p-4 shadow-sm"
          >
            <p className="text-xs text-slate-500">{card.label}</p>
            <p className="text-2xl font-semibold text-slate-900 mt-1">{card.value}</p>
          </div>
        ))}
      </div>

      <section className="rounded-xl bg-white border border-slate-200 p-5 shadow-sm space-y-3">
        <h3 className="text-sm font-semibold text-slate-700">Quick Actions</h3>
        <div className="flex flex-wrap gap-3">
          <Link
            to="/compose"
            className="rounded-lg bg-slate-900 text-white px-4 py-2 text-sm font-medium hover:bg-slate-800"
          >
            Compose
          </Link>
          <Link
            to="/inbox"
            className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium hover:bg-slate-50"
          >
            Inbox
          </Link>
          <Link
            to="/contacts"
            className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium hover:bg-slate-50"
          >
            Contacts
          </Link>
          <Link
            to="/ai-assistant"
            className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium hover:bg-slate-50"
          >
            AI Assistant
          </Link>
        </div>
      </section>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <section className="rounded-xl bg-white border border-slate-200 p-5 shadow-sm space-y-3">
          <h3 className="text-sm font-semibold text-slate-700">Gmail Connection</h3>
          {gmail.connected ? (
            <div className="space-y-3">
              <p className="text-sm text-slate-600">
                Connected: <span className="font-medium text-slate-900">{gmail.email}</span>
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

        <section className="rounded-xl bg-white border border-slate-200 p-5 shadow-sm space-y-3">
          <h3 className="text-sm font-semibold text-slate-700">Recent Activity</h3>
          {summary.recentActivity.length === 0 ? (
            <p className="text-sm text-slate-500">No recent activity.</p>
          ) : (
            <div className="divide-y divide-slate-100">
              {summary.recentActivity.map((item) => (
                <div key={item._id} className="py-2 flex items-center justify-between text-sm">
                  <span className="text-slate-800">{item.action}</span>
                  <span className="text-xs text-slate-400">
                    {new Date(item.createdAt).toLocaleString()}
                  </span>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
