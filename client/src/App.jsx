import heroImg from './assets/hero.png'
import reactLogo from './assets/react.svg'
import viteLogo from './assets/vite.svg'
import './App.css'

import { useEffect, useState } from "react";
import api from "./services/api";

function App() {
  const [message, setMessage] = useState("Connecting to backend...");

  useEffect(() => {
    api
      .get("/health")
      .then((response) => {
        setMessage(response.data.message);
      })
      .catch((error) => {
        console.error("Backend connection failed:", error);
        setMessage("Could not connect to the backend.");
      });
  }, []);

  return (
    <div>
      <h1>Welcome to MailLater!</h1>
      <p>{message}</p>
    </div>
  );
}

export default App;