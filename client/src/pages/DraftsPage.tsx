import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../services/api";

interface DraftItem {
  gmailDraftId: string;
  to: string;
  subject: string;
  snippet: string;
}

export function DraftsPage() {
  const navigate = useNavigate();
  const [drafts, setDrafts] = useState<DraftItem[]>([]);
  const [loading, setLoading] = useState(true);

  async function loadDrafts() {
    setLoading(true);
    try {
      const res = await api.get<{ success: boolean; drafts: DraftItem[] }>("/emails/drafts/list");
      setDrafts(res.data.drafts);
    } catch {
      setDrafts([]);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadDrafts();
  }, []);

  async function handleDelete(draftId: string) {
    await api.delete(`/emails/drafts/${draftId}`);
    await loadDrafts();
  }

  return (
    <div className="max-w-4xl mx-auto bg-white rounded-xl border border-slate-200 p-6 space-y-4">
      <h2 className="text-lg font-semibold">Drafts</h2>
      {loading ? (
        <p className="text-sm text-slate-500">Loading drafts...</p>
      ) : drafts.length === 0 ? (
        <p className="text-sm text-slate-500">No drafts found.</p>
      ) : (
        <div className="divide-y divide-slate-100">
          {drafts.map((draft) => (
            <div key={draft.gmailDraftId} className="py-3 flex items-center justify-between gap-4">
              <div className="min-w-0">
                <p className="text-sm font-medium text-slate-900 truncate">{draft.subject}</p>
                <p className="text-xs text-slate-500 truncate">
                  To: {draft.to || "(No recipient)"} — {draft.snippet}
                </p>
              </div>
              <div className="flex gap-2">
                <button
                  onClick={() =>
                    navigate("/compose", {
                      state: {
                        to: draft.to,
                        subject: draft.subject,
                        gmailDraftId: draft.gmailDraftId,
                      },
                    })
                  }
                  className="rounded-lg border border-slate-300 px-3 py-1 text-xs font-medium hover:bg-slate-50"
                >
                  Edit
                </button>
                <button
                  onClick={() => handleDelete(draft.gmailDraftId)}
                  className="rounded-lg border border-red-200 text-red-600 px-3 py-1 text-xs font-medium hover:bg-red-50"
                >
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
