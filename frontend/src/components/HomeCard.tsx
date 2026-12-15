import { useState } from "react";
import { Link } from "react-router-dom";
import { asset, getStored } from "../services/api";
import type { Home } from "../types";

type HomeCardProps = {
  home: Home;
  saved?: boolean;
  onSave?: (id: string) => Promise<void>;
};

export default function HomeCard({
  home,
  saved = false,
  onSave,
}: HomeCardProps) {
  const session = getStored();
  const [error, setError] = useState("");

  const toggleSave = async () => {
    if (!onSave) return;
    try {
      await onSave(home._id);
      setError("");
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Could not update saved stays");
    }
  };

  return (
    <article className="card">
      <img src={asset(home.photo)} alt={home.houseName} />
      <div className="card-body">
        <small>{home.location}</small>
        <h3>{home.houseName}</h3>
        <div className="row">
          <b>Rs {home.price} <small>/ night</small></b>
          <span>★ {home.rating}</span>
        </div>
        <div className="actions">
          <Link className="secondary" to={`/homes/${home._id}`}>View stay</Link>
          {session?.user.userType === "guest" && onSave && (
            <button className="secondary" onClick={toggleSave}>
              {saved ? "♥ Saved" : "♡ Save"}
            </button>
          )}
        </div>
        {error && <div className="error">{error}</div>}
      </div>
    </article>
  );
}
