import { useEffect, useState } from "react";
import api from "../services/api";

interface AuditLogItem {
  _id: string;
  action: string;
  ipAddress: string;
  createdAt: string;
}

export function SettingsPage() {
  const [logs, setLogs] = useState<AuditLogItem[]>([]);

  useEffect(() => {
    api
      .get<{ success: boolean; logs: AuditLogItem[] }>("/security/audit-logs")
      .then((res) => setLogs(res.data.logs))
      .catch(() => setLogs([]));
  }, []);

  return (
    <div className="max-w-4xl mx-auto bg-white rounded-xl border border-slate-200 p-6 space-y-4">
      <div>
        <h2 className="text-lg font-semibold">Security &amp; Audit Logs</h2>
        <p className="text-sm text-slate-500">
          Recent security events for your account (retained for 90 days).
        </p>
      </div>

      {logs.length === 0 ? (
        <p className="text-sm text-slate-500">No audit events recorded yet.</p>
      ) : (
        <div className="divide-y divide-slate-100">
          {logs.map((log) => (
            <div key={log._id} className="py-2.5 flex items-center justify-between text-sm">
              <span className="font-medium text-slate-800">{log.action}</span>
              <span className="text-xs text-slate-500">
                {new Date(log.createdAt).toLocaleString()}
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
