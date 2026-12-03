import { useEffect, useState } from "react";
import api from "../services/api";

interface FollowUpItem {
  _id: string;
  recipientEmail: string;
  subject: string;
  thresholdDays: number;
  dueAt: string;
  status: string;
}

export function FollowUpsPage() {
  const [reminders, setReminders] = useState<FollowUpItem[]>([]);

  async function loadFollowUps() {
    try {
      const res = await api.get<{ success: boolean; reminders: FollowUpItem[] }>(
        "/scheduling/follow-ups"
      );
      setReminders(res.data.reminders);
    } catch {
      setReminders([]);
    }
  }

  useEffect(() => {
    loadFollowUps();
  }, []);

  async function updateStatus(id: string, status: "resolved" | "dismissed") {
    await api.patch(`/scheduling/follow-ups/${id}`, { status });
    await loadFollowUps();
  }

  return (
    <div className="max-w-4xl mx-auto bg-white rounded-xl border border-slate-200 p-6 space-y-4">
      <h2 className="text-lg font-semibold">Follow-up Reminders</h2>
      {reminders.length === 0 ? (
        <p className="text-sm text-slate-500">No follow-up reminders.</p>
      ) : (
        <div className="divide-y divide-slate-100">
          {reminders.map((r) => (
            <div key={r._id} className="py-3 flex items-center justify-between gap-4">
              <div>
                <p className="text-sm font-medium text-slate-900">{r.subject}</p>
                <p className="text-xs text-slate-500">
                  {r.recipientEmail} • {r.thresholdDays}-day threshold • Due{" "}
                  {new Date(r.dueAt).toLocaleDateString()} •{" "}
                  <span className="capitalize font-medium">{r.status}</span>
                </p>
              </div>
              {r.status === "pending" && (
                <div className="flex gap-2">
                  <button
                    onClick={() => updateStatus(r._id, "resolved")}
                    className="rounded-lg border border-slate-300 px-3 py-1 text-xs font-medium hover:bg-slate-50"
                  >
                    Resolve
                  </button>
                  <button
                    onClick={() => updateStatus(r._id, "dismissed")}
                    className="rounded-lg border border-slate-200 text-slate-500 px-3 py-1 text-xs font-medium hover:bg-slate-50"
                  >
                    Dismiss
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
