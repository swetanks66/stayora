import { useEffect, useState } from "react";
import { asset, request } from "../services/api";
import type { Booking } from "../types";

export default function BookingsPage() {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [error, setError] = useState("");
  const load = () => request<Booking[]>("/bookings").then(setBookings);

  useEffect(() => {
    load().catch((reason: unknown) =>
      setError(reason instanceof Error ? reason.message : "Could not load trips"),
    );
  }, []);

  return (
    <main className="shell">
      <small className="eyebrow">YOUR TRIPS</small>
      <h1>Upcoming stays.</h1>
      {error && <div className="error">{error}</div>}
      <div className="grid">
        {bookings.map((booking) => (
          <article className="card" key={booking._id}>
            <img src={asset(booking.home.photo)} alt={booking.home.houseName} />
            <div className="card-body">
              <h3>{booking.home.houseName}</h3>
              <small>
                {new Date(booking.checkIn).toLocaleDateString()} –{" "}
                {new Date(booking.checkOut).toLocaleDateString()}
              </small>
              <p>Guests: {booking.guestNames.join(", ")}</p>
              <b>Rs {booking.totalPrice} total</b>
              <button
                className="secondary"
                onClick={async () => {
                  try {
                    await request<{ cancelled: boolean }>(
                      `/bookings/${booking._id}`,
                      { method: "DELETE" },
                    );
                    await load();
                  } catch (reason) {
                    setError(
                      reason instanceof Error ? reason.message : "Could not cancel booking",
                    );
                  }
                }}
              >
                Cancel
              </button>
            </div>
          </article>
        ))}
      </div>
      {!error && bookings.length === 0 && (
        <div className="empty">Your confirmed trips will show up here.</div>
      )}
    </main>
  );
}
