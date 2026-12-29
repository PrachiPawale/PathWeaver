import { useEffect, useState } from "react";
import api from "./services/api";

function App() {
  const [status, setStatus] = useState("Connecting...");

  useEffect(() => {
    api.get("/health")
      .then((response) => {
        setStatus(response.data.status);
      })
      .catch(() => {
        setStatus("Backend connection failed");
      });
  }, []);

  return (
    <main>
      <h1>PathWeaver</h1>
      <p>Explore your future after TY BSc IT.</p>
      <p>Backend status: {status}</p>
    </main>
  );
}

export default App;