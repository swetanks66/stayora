import { useEffect, useState, type FormEvent } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { asset, request } from "../services/api";
import type { Booking, Home, ReservationForm } from "../types";

export default function ReservePage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [home, setHome] = useState<Home | null>(null);
  const [form, setForm] = useState<ReservationForm>({ guests: 1, guestNames: [""] });
  const [error, setError] = useState("");

  useEffect(() => {
    if (!id) return;
    request<Home>(`/homes/${id}`)
      .then(setHome)
      .catch((reason: unknown) =>
        setError(reason instanceof Error ? reason.message : "Could not load stay"),
      );
  }, [id]);

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    try {
      await request<Booking>("/bookings", {
        method: "POST",
        body: JSON.stringify({ ...form, homeId: id }),
      });
      navigate("/bookings");
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Could not confirm reservation");
    }
  };

  if (!home) {
    return (
      <main className="shell">
        {error ? <div className="error">{error}</div> : "Loading…"}
      </main>
    );
  }

  const today = new Date().toISOString().slice(0, 10);
  return (
    <main className="shell">
      <div className="detail reserve">
        <div>
          <small className="eyebrow">COMPLETE YOUR RESERVATION</small>
          <h1>Plan your stay.</h1>
          {error && <div className="error">{error}</div>}
          <form className="form" onSubmit={submit}>
            <label>
              Check-in
              <input
                type="date"
                min={today}
                required
                value={form.checkIn || ""}
                onChange={(event) => setForm({ ...form, checkIn: event.target.value })}
              />
            </label>
            <label>
              Check-out
              <input
                type="date"
                min={form.checkIn || today}
                required
                value={form.checkOut || ""}
                onChange={(event) => setForm({ ...form, checkOut: event.target.value })}
              />
            </label>
            <select
              value={form.guests}
              onChange={(event) => {
                const guests = Number(event.target.value);
                setForm({
                  ...form,
                  guests,
                  guestNames: Array.from(
                    { length: guests },
                    (_, index) => form.guestNames[index] || "",
                  ),
                });
              }}
            >
              {Array.from({ length: 16 }, (_, index) => (
                <option key={index + 1} value={index + 1}>
                  {index + 1} guest{index ? "s" : ""}
                </option>
              ))}
            </select>
            {Array.from({ length: form.guests }, (_, index) => (
              <input
                key={index}
                placeholder={`Guest ${index + 1} full name`}
                required
                value={form.guestNames[index] || ""}
                onChange={(event) => {
                  const guestNames = [...form.guestNames];
                  guestNames[index] = event.target.value;
                  setForm({ ...form, guestNames });
                }}
              />
            ))}
            <button className="primary">Confirm reservation</button>
          </form>
        </div>
        <div>
          <img src={asset(home.photo)} alt={home.houseName} />
          <h2>{home.houseName}</h2>
          <b>Rs {home.price} / night</b>
        </div>
      </div>
    </main>
  );
}
