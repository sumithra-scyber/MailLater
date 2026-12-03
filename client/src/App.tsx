import { useEffect, useState } from "react";
import api from "./services/api";

interface HealthResponse {
  success: boolean;
  message: string;
  project: string;
  environment?: string;
}

function App() {
  const [message, setMessage] = useState<string>("Connecting to backend...");

  useEffect(() => {
    api
      .get<HealthResponse>("/health")
      .then((response) => {
        setMessage(response.data.message);
      })
      .catch((error) => {
        console.error("Backend connection failed:", error);
        setMessage("Could not connect to the backend.");
      });
  }, []);

  return (
    <main className="min-h-screen bg-slate-50 text-slate-900 flex items-center justify-center p-6">
      <div className="max-w-md w-full rounded-xl bg-white border border-slate-200 p-8 shadow-sm text-center space-y-3">
        <h1 className="text-2xl font-semibold tracking-tight">MailLater</h1>
        <p className="text-sm text-slate-600">{message}</p>
      </div>
    </main>
  );
}

export default App;
