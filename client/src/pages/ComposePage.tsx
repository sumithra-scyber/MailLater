import { useState, type FormEvent } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import api from "../services/api";

interface ComposeState {
  to?: string;
  subject?: string;
  body?: string;
  threadId?: string;
  gmailDraftId?: string;
}

export function ComposePage() {
  const location = useLocation();
  const navigate = useNavigate();
  const initial = (location.state as ComposeState) || {};

  const [to, setTo] = useState(initial.to || "");
  const [subject, setSubject] = useState(initial.subject || "");
  const [body, setBody] = useState(initial.body || "");
  const [statusMessage, setStatusMessage] = useState("");
  const [warnings, setWarnings] = useState<string[]>([]);
  const [confirmedSensitive, setConfirmedSensitive] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  async function handleSend(e: FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setStatusMessage("");

    try {
      if (!confirmedSensitive) {
        const scan = await api.post<{
          success: boolean;
          hasSensitiveData: boolean;
          warnings: { id: string; label: string }[];
        }>("/security/scan-email", { subject, body });

        if (scan.data.hasSensitiveData) {
          setWarnings(scan.data.warnings.map((w) => w.label));
          setConfirmedSensitive(true);
          setSubmitting(false);
          return;
        }
      }

      await api.post("/emails/send", {
        to,
        subject,
        body,
        threadId: initial.threadId,
      });
      navigate("/sent");
    } catch {
      setStatusMessage("Failed to send email.");
    } finally {
      setSubmitting(false);
    }
  }

  async function handleSaveDraft() {
    setSubmitting(true);
    setStatusMessage("");
    try {
      await api.post("/emails/drafts", {
        to,
        subject,
        body,
        gmailDraftId: initial.gmailDraftId,
      });
      setStatusMessage("Draft saved to Gmail.");
    } catch {
      setStatusMessage("Failed to save draft.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="max-w-2xl mx-auto bg-white rounded-xl border border-slate-200 p-6 space-y-4">
      <h2 className="text-lg font-semibold">Compose Email</h2>

      {warnings.length > 0 && (
        <div className="rounded-lg bg-amber-50 border border-amber-200 px-4 py-3 text-sm text-amber-900 space-y-1">
          <p className="font-semibold">Sensitive information detected:</p>
          <p>{warnings.join(", ")}. Click Send again if you still want to send.</p>
        </div>
      )}

      {statusMessage && (
        <p className="text-sm text-slate-600 bg-slate-50 border border-slate-200 rounded-lg px-3 py-2">
          {statusMessage}
        </p>
      )}

      <form onSubmit={handleSend} className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">To</label>
          <input
            type="email"
            required
            value={to}
            onChange={(e) => setTo(e.target.value)}
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            placeholder="recipient@example.com"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">Subject</label>
          <input
            type="text"
            required
            value={subject}
            onChange={(e) => {
              setSubject(e.target.value);
              setConfirmedSensitive(false);
              setWarnings([]);
            }}
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            placeholder="Subject"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">Message</label>
          <textarea
            required
            rows={8}
            value={body}
            onChange={(e) => {
              setBody(e.target.value);
              setConfirmedSensitive(false);
              setWarnings([]);
            }}
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            placeholder="Write your message..."
          />
        </div>

        <div className="flex gap-3">
          <button
            type="submit"
            disabled={submitting}
            className="rounded-lg bg-slate-900 text-white px-4 py-2 text-sm font-medium hover:bg-slate-800 disabled:opacity-50"
          >
            {submitting ? "Sending..." : confirmedSensitive ? "Send Anyway" : "Send"}
          </button>
          <button
            type="button"
            onClick={handleSaveDraft}
            disabled={submitting}
            className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium hover:bg-slate-50 disabled:opacity-50"
          >
            Save Draft
          </button>
        </div>
      </form>
    </div>
  );
}
