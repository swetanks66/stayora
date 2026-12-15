import { useEffect, useState } from "react";
import { request } from "../services/api";
import type { Booking } from "../types";

export default function HostBookingsPage() {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [error, setError] = useState("");

  useEffect(() => {
    request<Booking[]>("/host/bookings")
      .then(setBookings)
      .catch((reason: unknown) =>
        setError(reason instanceof Error ? reason.message : "Could not load bookings"),
      );
  }, []);

  return (
    <main className="shell">
      <small className="eyebrow">HOST DASHBOARD</small>
      <h1>Guest reservations.</h1>
      {error && <div className="error">{error}</div>}
      <div className="grid">
        {bookings.map((booking) => (
          <article className="detail mini" key={booking._id}>
            <h3>{booking.home.houseName}</h3>
            <p>
              {booking.guest.firstName} {booking.guest.lastName} · {booking.guest.email}
            </p>
            <p>{booking.guestNames.join(", ")}</p>
            <p>
              {new Date(booking.checkIn).toLocaleDateString()} –{" "}
              {new Date(booking.checkOut).toLocaleDateString()}
            </p>
            <b>Rs {booking.totalPrice}</b>
          </article>
        ))}
      </div>
      {!error && bookings.length === 0 && (
        <div className="empty">Guest reservations will appear here.</div>
      )}
    </main>
  );
}
