import { useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import { request } from "../services/api";
import type { Home } from "../types";

export default function HostAddPage() {
  const navigate = useNavigate();
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    setError("");
    setBusy(true);
    try {
      await request<Home>("/host/homes", { method: "POST", body: formData });
      navigate("/host");
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Could not create listing");
    } finally {
      setBusy(false);
    }
  };

  return (
    <main className="shell narrow">
      <Link to="/host">← Back to your listings</Link>
      <small className="eyebrow">BECOME A HOST</small>
      <h1>Share a place you love.</h1>
      <form className="form" onSubmit={submit}>
        {error && <div className="error">{error}</div>}
        <label>Listing name<input name="houseName" required maxLength={100} /></label>
        <label>City or location<input name="location" required maxLength={120} /></label>
        <label>Price per night (Rs)<input name="price" type="number" min="1" step="1" required /></label>
        <label>Describe your stay<textarea name="description" rows={5} maxLength={3000} /></label>
        <label>Cover photo<input name="photo" type="file" accept="image/*" /></label>
        <button className="primary full" disabled={busy}>
          {busy ? "Publishing…" : "Publish listing"}
        </button>
      </form>
    </main>
  );
}
