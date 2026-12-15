import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { asset, getStored, request } from "../services/api";
import type { Home } from "../types";

export default function DetailPage() {
  const { id } = useParams();
  const [home, setHome] = useState<Home | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!id) return;
    request<Home>(`/homes/${id}`)
      .then(setHome)
      .catch((reason: unknown) =>
        setError(reason instanceof Error ? reason.message : "Could not load stay"),
      );
  }, [id]);

  if (error) return <main className="shell"><div className="error">{error}</div></main>;
  if (!home) return <main className="shell">Loading stay…</main>;
  const session = getStored();

  return (
    <main className="shell">
      <Link to="/homes">← Back to all stays</Link>
      <div className="detail">
        <img src={asset(home.photo)} alt={home.houseName} />
        <div>
          <small className="eyebrow">{home.location}</small>
          <h1>{home.houseName}</h1>
          <div className="row">
            <b>Rs {home.price} <small>/ night</small></b>
            <span>★ {home.rating}</span>
          </div>
          <hr />
          <h3>About this stay</h3>
          <p>{home.description || "A welcoming place to slow down and settle in."}</p>
          {session?.user.userType === "guest" ? (
            <Link className="primary" to={`/reserve/${home._id}`}>Reserve this stay</Link>
          ) : (
            <Link className="primary" to={session ? "/host" : "/login"}>
              {session ? "Manage listings" : "Log in to reserve"}
            </Link>
          )}
        </div>
      </div>
    </main>
  );
}
