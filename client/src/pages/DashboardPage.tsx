import { useAuth } from "../contexts/AuthContext";

export function DashboardPage() {
  const { user, logout } = useAuth();

  return (
    <main className="min-h-screen bg-slate-50 text-slate-900 p-6">
      <div className="max-w-4xl mx-auto flex items-center justify-between rounded-xl bg-white border border-slate-200 px-6 py-4 shadow-sm">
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
    </main>
  );
}
