import { NavLink, Outlet, useNavigate } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";

const navItems = [
  { to: "/dashboard", label: "Dashboard" },
  { to: "/inbox", label: "Inbox" },
  { to: "/sent", label: "Sent" },
  { to: "/drafts", label: "Drafts" },
  { to: "/contacts", label: "Contacts" },
  { to: "/scheduled", label: "Scheduled" },
  { to: "/follow-ups", label: "Follow-ups" },
  { to: "/ai-assistant", label: "AI Assistant" },
  { to: "/settings", label: "Settings" },
];

export function AppLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex">
      <aside className="w-56 bg-white border-r border-slate-200 flex flex-col justify-between p-4">
        <div className="space-y-6">
          <div className="px-2">
            <h1 className="text-lg font-semibold tracking-tight">MailLater</h1>
            <p className="text-xs text-slate-500 truncate">{user?.email}</p>
          </div>

          <button
            onClick={() => navigate("/compose")}
            className="w-full rounded-lg bg-slate-900 text-white py-2 text-sm font-medium hover:bg-slate-800"
          >
            Compose
          </button>

          <nav className="space-y-1">
            {navItems.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  `block rounded-lg px-3 py-2 text-sm font-medium ${
                    isActive
                      ? "bg-slate-100 text-slate-900"
                      : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>
        </div>

        <button
          onClick={() => logout()}
          className="w-full rounded-lg border border-slate-200 px-3 py-1.5 text-sm text-slate-600 hover:bg-slate-50"
        >
          Log out
        </button>
      </aside>

      <main className="flex-1 p-6 overflow-auto">
        <Outlet />
      </main>
    </div>
  );
}
