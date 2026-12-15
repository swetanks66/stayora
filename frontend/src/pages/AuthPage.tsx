import { useState, type FormEvent } from "react";
import { Link } from "react-router-dom";
import { request } from "../services/api";
import type { Session } from "../types";

type AuthPageProps = {
  register?: boolean;
};

export default function AuthPage({ register = false }: AuthPageProps) {
  const [form, setForm] = useState<Record<string, string>>({ userType: "guest" });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError("");
    setBusy(true);
    try {
      const data = await request<Session>(`/auth/${register ? "register" : "login"}`, {
        method: "POST",
        body: JSON.stringify(form),
      });
      localStorage.setItem("stayora_session", JSON.stringify(data));
      window.location.href = data.user.userType === "host" ? "/host" : "/homes";
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Could not sign in");
    } finally {
      setBusy(false);
    }
  };

  return (
    <main className="shell narrow">
      <small className="eyebrow">{register ? "JOIN STAYORA" : "WELCOME BACK"}</small>
      <h1>{register ? "Make room for more travel." : "Ready for your next stay?"}</h1>
      <form className="form" onSubmit={submit}>
        {error && <div className="error">{error}</div>}
        {register && (
          <>
            <input
              placeholder="First name"
              required
              onChange={(event) => setForm({ ...form, firstName: event.target.value })}
            />
            <input
              placeholder="Last name"
              onChange={(event) => setForm({ ...form, lastName: event.target.value })}
            />
          </>
        )}
        <input
          type="email"
          placeholder="Email address"
          required
          onChange={(event) => setForm({ ...form, email: event.target.value })}
        />
        <input
          type="password"
          placeholder="Password"
          required
          minLength={8}
          onChange={(event) => setForm({ ...form, password: event.target.value })}
        />
        {register && (
          <div className="role-grid">
            <label>
              <input
                type="radio"
                name="role"
                checked={form.userType === "guest"}
                onChange={() => setForm({ ...form, userType: "guest" })}
              />
              Guest<small>Book stays</small>
            </label>
            <label>
              <input
                type="radio"
                name="role"
                checked={form.userType === "host"}
                onChange={() => setForm({ ...form, userType: "host" })}
              />
              Host<small>List stays</small>
            </label>
          </div>
        )}
        <button className="primary full" disabled={busy}>
          {busy ? "Please wait…" : register ? "Create account" : "Log in"}
        </button>
      </form>
      <p>
        {register ? "Already a member?" : "New to stayora?"}{" "}
        <Link to={register ? "/login" : "/register"}>
          {register ? "Log in" : "Create account"}
        </Link>
      </p>
    </main>
  );
}
