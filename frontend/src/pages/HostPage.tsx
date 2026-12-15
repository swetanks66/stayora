import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import HomeCard from "../components/HomeCard";
import { request } from "../services/api";
import type { Home } from "../types";

export default function HostPage() {
  const [homes, setHomes] = useState<Home[]>([]);
  const [error, setError] = useState("");
  const load = () => request<Home[]>("/host/homes").then(setHomes);

  useEffect(() => {
    load().catch((reason: unknown) =>
      setError(reason instanceof Error ? reason.message : "Could not load listings"),
    );
  }, []);

  return (
    <main className="shell">
      <small className="eyebrow">HOST DASHBOARD</small>
      <h1>Your listed stays.</h1>
      <Link className="primary" to="/host/add">Add a stay</Link>
      {error && <div className="error">{error}</div>}
      <div className="grid">
        {homes.map((home) => <HomeCard key={home._id} home={home} />)}
      </div>
      {!error && homes.length === 0 && (
        <div className="empty">Create your first listing to welcome guests.</div>
      )}
    </main>
  );
}
