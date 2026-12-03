import { useEffect, useState, type FormEvent } from "react";
import api from "../services/api";

interface ScheduledItem {
  _id: string;
  to: string;
  subject: string;
  body: string;
  scheduledFor: string;
  status: string;
}

export function ScheduledPage() {
  const [items, setItems] = useState<ScheduledItem[]>([]);
  const [to, setTo] = useState("");
  const [subject, setSubject] = useState("");
  const [body, setBody] = useState("");
  const [scheduledFor, setScheduledFor] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function loadScheduled() {
    try {
      const res = await api.get<{ success: boolean; scheduled: ScheduledItem[] }>(
        "/scheduling/emails"
      );
      setItems(res.data.scheduled);
    } catch {
      setItems([]);
    }
  }

  useEffect(() => {
    loadScheduled();
  }, []);

  async function handleSchedule(e: FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    try {
      await api.post("/scheduling/emails", {
        to,
        subject,
        body,
        scheduledFor: new Date(scheduledFor).toISOString(),
      });
      setTo("");
      setSubject("");
      setBody("");
      setScheduledFor("");
      await loadScheduled();
    } finally {
      setSubmitting(false);
    }
  }

  async function handleCancel(id: string) {
    await api.post(`/scheduling/emails/${id}/cancel`);
    await loadScheduled();
  }

  async function handleSendNow(id: string) {
    await api.post(`/scheduling/emails/${id}/send-now`);
    await loadScheduled();
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <form
        onSubmit={handleSchedule}
        className="bg-white rounded-xl border border-slate-200 p-6 space-y-4"
      >
        <h2 className="text-lg font-semibold">Schedule Email</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <input
            type="email"
            required
            value={to}
            onChange={(e) => setTo(e.target.value)}
            placeholder="Recipient email"
            className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
          />
          <input
            type="datetime-local"
            required
            value={scheduledFor}
            onChange={(e) => setScheduledFor(e.target.value)}
            className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
          />
        </div>
        <input
          type="text"
          required
          value={subject}
          onChange={(e) => setSubject(e.target.value)}
          placeholder="Subject"
          className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
        />
        <textarea
          required
          rows={3}
          value={body}
          onChange={(e) => setBody(e.target.value)}
          placeholder="Message body..."
          className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
        />
        <button
          type="submit"
          disabled={submitting}
          className="rounded-lg bg-slate-900 text-white px-4 py-2 text-sm font-medium hover:bg-slate-800 disabled:opacity-50"
        >
          {submitting ? "Scheduling..." : "Schedule"}
        </button>
      </form>

      <div className="bg-white rounded-xl border border-slate-200 p-6 space-y-3">
        <h2 className="text-base font-semibold">Scheduled Queue</h2>
        {items.length === 0 ? (
          <p className="text-sm text-slate-500">No scheduled emails.</p>
        ) : (
          <div className="divide-y divide-slate-100">
            {items.map((item) => (
              <div key={item._id} className="py-3 flex items-center justify-between gap-4">
                <div>
                  <p className="text-sm font-medium text-slate-900">{item.subject}</p>
                  <p className="text-xs text-slate-500">
                    To: {item.to} • {new Date(item.scheduledFor).toLocaleString()} •{" "}
                    <span className="capitalize font-medium">{item.status}</span>
                  </p>
                </div>
                {item.status === "scheduled" && (
                  <div className="flex gap-2">
                    <button
                      onClick={() => handleSendNow(item._id)}
                      className="rounded-lg border border-slate-300 px-3 py-1 text-xs font-medium hover:bg-slate-50"
                    >
                      Send Now
                    </button>
                    <button
                      onClick={() => handleCancel(item._id)}
                      className="rounded-lg border border-red-200 text-red-600 px-3 py-1 text-xs font-medium hover:bg-red-50"
                    >
                      Cancel
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
