import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../services/api";

interface EmailItem {
  gmailMessageId: string;
  threadId: string;
  from: string;
  to: string;
  subject: string;
  snippet: string;
  date: string;
  body?: string;
}

export function InboxPage({ folder = "inbox" }: { folder?: "inbox" | "sent" }) {
  const navigate = useNavigate();
  const [emails, setEmails] = useState<EmailItem[]>([]);
  const [selected, setSelected] = useState<EmailItem | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    setSelected(null);
    api
      .get<{ success: boolean; emails: EmailItem[] }>(`/emails?folder=${folder}`)
      .then((res) => setEmails(res.data.emails))
      .catch(() => setEmails([]))
      .finally(() => setLoading(false));
  }, [folder]);

  async function handleSelect(item: EmailItem) {
    setSelected(item);
    try {
      const res = await api.get<{ success: boolean; email: EmailItem }>(
        `/emails/${item.gmailMessageId}`
      );
      setSelected(res.data.email);
    } catch {
      // Keep metadata if detail fetch fails
    }
  }

  return (
    <div className="h-[calc(100vh-3rem)] bg-white rounded-xl border border-slate-200 flex overflow-hidden">
      <div className="w-80 border-r border-slate-200 overflow-y-auto divide-y divide-slate-100">
        <div className="px-4 py-3 border-b border-slate-200 font-semibold text-sm capitalize">
          {folder}
        </div>
        {loading ? (
          <p className="p-4 text-sm text-slate-500">Loading emails...</p>
        ) : emails.length === 0 ? (
          <p className="p-4 text-sm text-slate-500">No emails found.</p>
        ) : (
          emails.map((email) => (
            <button
              key={email.gmailMessageId}
              onClick={() => handleSelect(email)}
              className={`w-full text-left p-4 hover:bg-slate-50 ${
                selected?.gmailMessageId === email.gmailMessageId ? "bg-slate-100" : ""
              }`}
            >
              <p className="text-sm font-medium text-slate-900 truncate">
                {folder === "sent" ? email.to : email.from}
              </p>
              <p className="text-sm text-slate-700 truncate">{email.subject}</p>
              <p className="text-xs text-slate-500 truncate mt-1">{email.snippet}</p>
            </button>
          ))
        )}
      </div>

      <div className="flex-1 p-6 overflow-y-auto">
        {!selected ? (
          <p className="text-sm text-slate-500">Select an email to read.</p>
        ) : (
          <div className="space-y-4">
            <div className="flex items-start justify-between gap-4 border-b border-slate-200 pb-4">
              <div>
                <h2 className="text-lg font-semibold text-slate-900">{selected.subject}</h2>
                <p className="text-xs text-slate-500 mt-1">
                  From: {selected.from} • To: {selected.to}
                </p>
              </div>
              <div className="flex gap-2">
                <button
                  onClick={() =>
                    navigate("/compose", {
                      state: {
                        to: selected.from,
                        subject: `Re: ${selected.subject}`,
                        threadId: selected.threadId,
                      },
                    })
                  }
                  className="rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-medium hover:bg-slate-50"
                >
                  Reply
                </button>
                <button
                  onClick={() =>
                    navigate("/compose", {
                      state: {
                        to: "",
                        subject: `Fwd: ${selected.subject}`,
                        body: `\n\n--- Forwarded message ---\n${selected.body || selected.snippet}`,
                      },
                    })
                  }
                  className="rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-medium hover:bg-slate-50"
                >
                  Forward
                </button>
              </div>
            </div>

            <pre className="whitespace-pre-wrap font-sans text-sm text-slate-700 leading-relaxed">
              {selected.body || selected.snippet}
            </pre>
          </div>
        )}
      </div>
    </div>
  );
}
