import { useEffect, useState, type FormEvent } from "react";
import api from "../services/api";

type Capability = "generate" | "rewrite" | "tone" | "context-generate" | "smart-reply";

interface AiInteraction {
  _id: string;
  capability: Capability;
  prompt: string;
  output: string;
  createdAt: string;
}

export function AiAssistantPage() {
  const [capability, setCapability] = useState<Capability>("generate");
  const [inputText, setInputText] = useState("");
  const [goal, setGoal] = useState("clarity");
  const [contactEmail, setContactEmail] = useState("");
  const [output, setOutput] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [history, setHistory] = useState<AiInteraction[]>([]);

  async function loadHistory() {
    try {
      const res = await api.get<{ success: boolean; history: AiInteraction[] }>("/ai/history");
      setHistory(res.data.history);
    } catch {
      setHistory([]);
    }
  }

  useEffect(() => {
    loadHistory();
  }, []);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError("");
    setOutput("");

    try {
      let endpoint = "/ai/generate";
      let payload: Record<string, string> = { instruction: inputText };

      if (capability === "rewrite") {
        endpoint = "/ai/rewrite";
        payload = { text: inputText, goal };
      } else if (capability === "tone") {
        endpoint = "/ai/tone";
        payload = { text: inputText };
      } else if (capability === "context-generate") {
        endpoint = "/ai/context-generate";
        payload = contactEmail
          ? { instruction: inputText, contactEmail }
          : { instruction: inputText };
      } else if (capability === "smart-reply") {
        endpoint = "/ai/smart-reply";
        payload = { incomingText: inputText };
      }

      const res = await api.post<{ success: boolean; interaction: AiInteraction }>(
        endpoint,
        payload
      );
      setOutput(res.data.interaction.output);
      await loadHistory();
    } catch (err: unknown) {
      const msg =
        (err as { response?: { data?: { message?: string } } })?.response?.data?.message ||
        "AI request failed";
      setError(msg);
    } finally {
      setLoading(false);
    }
  }

  async function handleDeleteHistory(id: string) {
    await api.delete(`/ai/history/${id}`);
    await loadHistory();
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <form
        onSubmit={handleSubmit}
        className="bg-white rounded-xl border border-slate-200 p-6 space-y-4"
      >
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold">AI Email Assistant</h2>
          <select
            value={capability}
            onChange={(e) => setCapability(e.target.value as Capability)}
            className="rounded-lg border border-slate-300 px-3 py-1.5 text-sm"
          >
            <option value="generate">1. Email Generation</option>
            <option value="rewrite">2. Email Rewriting</option>
            <option value="tone">3. Tone Analysis</option>
            <option value="context-generate">4. Context-Aware Generation</option>
            <option value="smart-reply">5. Smart Reply Suggestions</option>
          </select>
        </div>

        {capability === "rewrite" && (
          <select
            value={goal}
            onChange={(e) => setGoal(e.target.value)}
            className="rounded-lg border border-slate-300 px-3 py-1.5 text-sm"
          >
            <option value="clarity">Clarity</option>
            <option value="grammar">Grammar</option>
            <option value="professionalism">Professionalism</option>
            <option value="tone">Tone</option>
            <option value="conciseness">Conciseness</option>
          </select>
        )}

        {capability === "context-generate" && (
          <input
            type="email"
            value={contactEmail}
            onChange={(e) => setContactEmail(e.target.value)}
            placeholder="Optional contact email for conversation context"
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
          />
        )}

        <textarea
          required
          rows={4}
          value={inputText}
          onChange={(e) => setInputText(e.target.value)}
          placeholder="Enter your instruction or email text..."
          className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
        />

        <button
          type="submit"
          disabled={loading}
          className="rounded-lg bg-slate-900 text-white px-4 py-2 text-sm font-medium hover:bg-slate-800 disabled:opacity-50"
        >
          {loading ? "Generating..." : "Run Assistant"}
        </button>

        {error && (
          <p className="text-sm text-red-600 bg-red-50 border border-red-200 rounded-lg px-3 py-2">
            {error}
          </p>
        )}

        {output && (
          <div className="rounded-lg bg-slate-50 border border-slate-200 p-4">
            <p className="text-xs font-semibold text-slate-500 mb-2">AI Output</p>
            <pre className="whitespace-pre-wrap font-sans text-sm text-slate-800">{output}</pre>
          </div>
        )}
      </form>

      <div className="bg-white rounded-xl border border-slate-200 p-6 space-y-3">
        <h3 className="text-base font-semibold">AI Interaction History</h3>
        {history.length === 0 ? (
          <p className="text-sm text-slate-500">No AI interactions yet.</p>
        ) : (
          <div className="divide-y divide-slate-100">
            {history.map((item) => (
              <div key={item._id} className="py-3 flex items-start justify-between gap-4">
                <div className="min-w-0 space-y-1">
                  <span className="inline-block text-[11px] rounded bg-slate-100 px-2 py-0.5 text-slate-600">
                    {item.capability}
                  </span>
                  <p className="text-sm font-medium text-slate-900 truncate">{item.prompt}</p>
                  <p className="text-xs text-slate-500 line-clamp-2">{item.output}</p>
                </div>
                <button
                  onClick={() => handleDeleteHistory(item._id)}
                  className="rounded-lg border border-red-200 text-red-600 px-2.5 py-1 text-xs hover:bg-red-50"
                >
                  Delete
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
