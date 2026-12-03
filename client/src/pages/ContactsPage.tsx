import { useEffect, useState } from "react";
import api from "../services/api";

const CATEGORIES = [
  "Uncategorized",
  "Recruiter",
  "Professor",
  "Client",
  "Colleague",
  "Friend",
  "Family",
  "Other",
];

interface Contact {
  _id: string;
  name: string;
  email: string;
  category: string;
  totalEmails: number;
  lastInteraction: string;
}

interface TimelineEmail {
  gmailMessageId: string;
  subject: string;
  snippet: string;
  date: string;
}

export function ContactsPage() {
  const [contacts, setContacts] = useState<Contact[]>([]);
  const [selected, setSelected] = useState<Contact | null>(null);
  const [timeline, setTimeline] = useState<TimelineEmail[]>([]);
  const [loading, setLoading] = useState(true);
  const [syncing, setSyncing] = useState(false);

  async function loadContacts() {
    setLoading(true);
    try {
      const res = await api.get<{ success: boolean; contacts: Contact[] }>("/contacts");
      setContacts(res.data.contacts);
    } catch {
      setContacts([]);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadContacts();
  }, []);

  async function handleSync() {
    setSyncing(true);
    try {
      await api.post("/contacts/sync");
      await loadContacts();
    } finally {
      setSyncing(false);
    }
  }

  async function handleSelect(contact: Contact) {
    setSelected(contact);
    try {
      const res = await api.get<{ success: boolean; emails: TimelineEmail[] }>(
        `/contacts/${contact._id}/timeline`
      );
      setTimeline(res.data.emails);
    } catch {
      setTimeline([]);
    }
  }

  async function handleCategoryChange(contactId: string, category: string) {
    const res = await api.patch<{ success: boolean; contact: Contact }>(
      `/contacts/${contactId}/category`,
      { category }
    );
    setContacts((prev) =>
      prev.map((c) => (c._id === contactId ? res.data.contact : c))
    );
    if (selected?._id === contactId) {
      setSelected(res.data.contact);
    }
  }

  return (
    <div className="h-[calc(100vh-3rem)] bg-white rounded-xl border border-slate-200 flex overflow-hidden">
      <div className="w-80 border-r border-slate-200 overflow-y-auto divide-y divide-slate-100">
        <div className="px-4 py-3 border-b border-slate-200 flex items-center justify-between">
          <span className="font-semibold text-sm">Contacts</span>
          <button
            onClick={handleSync}
            disabled={syncing}
            className="rounded-md bg-slate-900 text-white px-2.5 py-1 text-xs font-medium hover:bg-slate-800 disabled:opacity-50"
          >
            {syncing ? "Syncing..." : "Sync"}
          </button>
        </div>

        {loading ? (
          <p className="p-4 text-sm text-slate-500">Loading contacts...</p>
        ) : contacts.length === 0 ? (
          <p className="p-4 text-sm text-slate-500">
            No contacts yet. Sync emails first, then click Sync.
          </p>
        ) : (
          contacts.map((c) => (
            <button
              key={c._id}
              onClick={() => handleSelect(c)}
              className={`w-full text-left p-4 hover:bg-slate-50 ${
                selected?._id === c._id ? "bg-slate-100" : ""
              }`}
            >
              <p className="text-sm font-medium text-slate-900 truncate">{c.name || c.email}</p>
              <p className="text-xs text-slate-500 truncate">{c.email}</p>
              <span className="inline-block mt-1 text-[11px] rounded bg-slate-100 px-2 py-0.5 text-slate-600">
                {c.category}
              </span>
            </button>
          ))
        )}
      </div>

      <div className="flex-1 p-6 overflow-y-auto">
        {!selected ? (
          <p className="text-sm text-slate-500">Select a contact to view their timeline.</p>
        ) : (
          <div className="space-y-6">
            <div className="flex items-start justify-between border-b border-slate-200 pb-4">
              <div>
                <h2 className="text-lg font-semibold text-slate-900">
                  {selected.name || selected.email}
                </h2>
                <p className="text-sm text-slate-500">{selected.email}</p>
                <p className="text-xs text-slate-400 mt-1">
                  Total emails: {selected.totalEmails}
                </p>
              </div>

              <select
                value={selected.category}
                onChange={(e) => handleCategoryChange(selected._id, e.target.value)}
                className="rounded-lg border border-slate-300 px-3 py-1.5 text-sm"
              >
                {CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-3">
              <h3 className="text-sm font-semibold text-slate-700">Communication Timeline</h3>
              {timeline.length === 0 ? (
                <p className="text-sm text-slate-500">No emails found for this contact.</p>
              ) : (
                timeline.map((item) => (
                  <div
                    key={item.gmailMessageId}
                    className="rounded-lg border border-slate-200 p-3 space-y-1"
                  >
                    <p className="text-sm font-medium text-slate-900">{item.subject}</p>
                    <p className="text-xs text-slate-500">{item.snippet}</p>
                  </div>
                ))
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
