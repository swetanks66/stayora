import { FormEvent, ReactNode, useEffect, useState } from "react";
import { createRoot } from "react-dom/client";
import {
  BrowserRouter,
  Link,
  Navigate,
  Route,
  Routes,
  useNavigate,
  useParams,
  useSearchParams,
} from "react-router-dom";
import "./styles.css";

type UserRole = "guest" | "host";
type User = {
  id: string;
  firstName: string;
  lastName?: string;
  email: string;
  userType: UserRole;
};
type Session = { token: string; user: User };
type HostProfile = Pick<User, "firstName" | "lastName">;
type Home = {
  _id: string;
  houseName: string;
  price: number;
  location: string;
  rating: number;
  photo?: string;
  description?: string;
  host?: HostProfile;
};
type Booking = {
  _id: string;
  home: Home;
  checkIn: string;
  checkOut: string;
  guestNames: string[];
  totalPrice: number;
  guest: User;
};
type AuthResponse = Session;
type ReservationForm = {
  guests: number;
  guestNames: string[];
  checkIn?: string;
  checkOut?: string;
};
type RequestOptions = Omit<RequestInit, "headers"> & {
  headers?: Record<string, string>;
};

const API = import.meta.env.VITE_API_URL || "http://localhost:5001/api";
const asset = (photo?: string) =>
  photo?.startsWith("http") ? photo : `${API.replace(/\/api\/?$/, "")}${photo || ""}`;

function getStored(): Session | null {
  const stored = localStorage.getItem("stayora_session");
  if (!stored) return null;
  try {
    const value: unknown = JSON.parse(stored);
    if (
      typeof value === "object" &&
      value !== null &&
      "token" in value &&
      typeof value.token === "string" &&
      "user" in value &&
      typeof value.user === "object" &&
      value.user !== null &&
      "id" in value.user &&
      typeof value.user.id === "string" &&
      "userType" in value.user &&
      (value.user.userType === "guest" || value.user.userType === "host")
    ) {
      return value as Session;
    }
    console.warn("Ignoring malformed Stayora session stored in this browser");
  } catch (error) {
    console.error("Could not parse the Stayora session stored in this browser", error);
  }
  localStorage.removeItem("stayora_session");
  return null;
}

async function request<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const session = getStored();
  const isForm = options.body instanceof FormData;
  const headers = {
    ...(!isForm && options.body ? { "Content-Type": "application/json" } : {}),
    ...(session?.token ? { Authorization: `Bearer ${session.token}` } : {}),
    ...options.headers,
  };
  const response = await fetch(`${API}${path}`, { ...options, headers });
  const data: unknown = await response.json();
  if (!response.ok) {
    const message =
      typeof data === "object" && data !== null && "message" in data
        ? String(data.message)
        : "Something went wrong";
    throw new Error(message);
  }
  return data as T;
}

function Layout({ children }: { children: ReactNode }) {
  const [session, setSession] = useState(getStored());
  const logout = () => {
    localStorage.removeItem("stayora_session");
    setSession(null);
    window.location.href = "/";
  };

  return (
    <>
      <header>
        <nav>
          <Link className="logo" to="/">stay<span>ora</span></Link>
          <div className="nav-links">
            <Link to="/homes">Explore stays</Link>
            {session?.user.userType === "guest" && (
              <>
                <Link to="/favourites">Saved</Link>
                <Link to="/bookings">My trips</Link>
              </>
            )}
            {session?.user.userType === "host" && (
              <>
                <Link to="/host">My listings</Link>
                <Link to="/host/bookings">Guest bookings</Link>
              </>
            )}
            {session ? (
              <button className="link-button" onClick={logout}>Log out</button>
            ) : (
              <>
                <Link to="/login">Log in</Link>
                <Link className="pill" to="/register">Join stayora</Link>
              </>
            )}
          </div>
        </nav>
      </header>
      {children}
    </>
  );
}

function Protected({
  role,
  children,
}: {
  role: UserRole;
  children: ReactNode;
}) {
  const session = getStored();
  if (!session) return <Navigate to="/login" />;
  if (session.user.userType !== role) return <Navigate to="/homes" />;
  return children;
}

function HomeCard({
  home,
  saved = false,
  onSave,
}: {
  home: Home;
  saved?: boolean;
  onSave?: (id: string) => Promise<void>;
}) {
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

function Search() {
  const [value, setValue] = useState("");
  const navigate = useNavigate();
  return (
    <form
      className="search"
      onSubmit={(event) => {
        event.preventDefault();
        navigate(`/homes?q=${encodeURIComponent(value.trim())}`);
      }}
    >
      <input
        value={value}
        onChange={(event) => setValue(event.target.value)}
        placeholder="Search by home, city, or feeling"
      />
      <button>Search stays</button>
    </form>
  );
}

function HomePage() {
  const [homes, setHomes] = useState<Home[]>([]);
  useEffect(() => {
    request<Home[]>("/homes").then(setHomes).catch(console.error);
  }, []);
  return (
    <main className="shell">
      <section className="hero">
        <small>TRAVEL, MADE PERSONAL</small>
        <h1>Find a stay that feels like yours.</h1>
        <p>Thoughtful homes, clear prices, and a simpler way to plan the trip.</p>
        <Search />
        <Link className="secondary hero-button" to="/homes">Explore stays →</Link>
      </section>
      <section>
        <small className="eyebrow">STAYORA PICKS</small>
        <h2>Places guests love</h2>
        <div className="grid">
          {homes.slice(0, 6).map((home) => <HomeCard key={home._id} home={home} />)}
        </div>
      </section>
    </main>
  );
}

function Homes({ favouritesOnly = false }: { favouritesOnly?: boolean }) {
  const [params] = useSearchParams();
  const [homes, setHomes] = useState<Home[]>([]);
  const [saved, setSaved] = useState<string[]>([]);
  const [error, setError] = useState("");
  const query = params.get("q") || "";

  useEffect(() => {
    const endpoint = favouritesOnly ? "/homes/me/favourites" : `/homes?q=${encodeURIComponent(query)}`;
    request<Home[]>(endpoint)
      .then(setHomes)
      .catch((reason: unknown) => setError(reason instanceof Error ? reason.message : "Could not load stays"));
  }, [favouritesOnly, query]);

  useEffect(() => {
    if (getStored()?.user.userType !== "guest") return;
    request<Home[]>("/homes/me/favourites")
      .then((items) => setSaved(items.map((item) => item._id)))
      .catch((reason: unknown) => setError(reason instanceof Error ? reason.message : "Could not load saved stays"));
  }, []);

  const save = async (id: string) => {
    const isSaved = saved.includes(id);
    await request<{ saved: boolean }>(`/homes/${id}/favourite`, {
      method: isSaved ? "DELETE" : "POST",
    });
    setSaved(isSaved ? saved.filter((item) => item !== id) : [...saved, id]);
  };

  return (
    <main className="shell">
      <small className="eyebrow">{favouritesOnly ? "YOUR SAVED STAYS" : "EXPLORE STAYORA"}</small>
      <h1>{favouritesOnly ? "Places you love." : "Your next stay starts here."}</h1>
      {!favouritesOnly && <Search />}
      {error && <div className="error">{error}</div>}
      <div className="grid">
        {homes.map((home) => (
          <HomeCard key={home._id} home={home} saved={saved.includes(home._id)} onSave={save} />
        ))}
      </div>
      {!error && !homes.length && <div className="empty">No stays match your search.</div>}
    </main>
  );
}

function Detail() {
  const { id } = useParams();
  const [home, setHome] = useState<Home | null>(null);
  const [error, setError] = useState("");
  useEffect(() => {
    if (!id) return;
    request<Home>(`/homes/${id}`)
      .then(setHome)
      .catch((reason: unknown) => setError(reason instanceof Error ? reason.message : "Could not load stay"));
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

function Auth({ register = false }: { register?: boolean }) {
  const [form, setForm] = useState<Record<string, string>>({ userType: "guest" });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError("");
    setBusy(true);
    try {
      const data = await request<AuthResponse>(`/auth/${register ? "register" : "login"}`, {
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
            <input placeholder="First name" required onChange={(event) => setForm({ ...form, firstName: event.target.value })} />
            <input placeholder="Last name" onChange={(event) => setForm({ ...form, lastName: event.target.value })} />
          </>
        )}
        <input type="email" placeholder="Email address" required onChange={(event) => setForm({ ...form, email: event.target.value })} />
        <input type="password" placeholder="Password" required minLength={8} onChange={(event) => setForm({ ...form, password: event.target.value })} />
        {register && (
          <div className="role-grid">
            <label>
              <input type="radio" name="role" checked={form.userType === "guest"} onChange={() => setForm({ ...form, userType: "guest" })} />
              Guest<small>Book stays</small>
            </label>
            <label>
              <input type="radio" name="role" checked={form.userType === "host"} onChange={() => setForm({ ...form, userType: "host" })} />
              Host<small>List stays</small>
            </label>
          </div>
        )}
        <button className="primary full" disabled={busy}>{busy ? "Please wait…" : register ? "Create account" : "Log in"}</button>
      </form>
      <p>
        {register ? "Already a member?" : "New to stayora?"}{" "}
        <Link to={register ? "/login" : "/register"}>{register ? "Log in" : "Create account"}</Link>
      </p>
    </main>
  );
}

function Reserve() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [home, setHome] = useState<Home | null>(null);
  const [form, setForm] = useState<ReservationForm>({ guests: 1, guestNames: [""] });
  const [error, setError] = useState("");
  useEffect(() => {
    if (!id) return;
    request<Home>(`/homes/${id}`)
      .then(setHome)
      .catch((reason: unknown) => setError(reason instanceof Error ? reason.message : "Could not load stay"));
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
  if (!home) return <main className="shell">{error ? <div className="error">{error}</div> : "Loading…"}</main>;
  const today = new Date().toISOString().slice(0, 10);
  return (
    <main className="shell">
      <div className="detail reserve">
        <div>
          <small className="eyebrow">COMPLETE YOUR RESERVATION</small>
          <h1>Plan your stay.</h1>
          {error && <div className="error">{error}</div>}
          <form className="form" onSubmit={submit}>
            <label>Check-in<input type="date" min={today} required value={form.checkIn || ""} onChange={(event) => setForm({ ...form, checkIn: event.target.value })} /></label>
            <label>Check-out<input type="date" min={form.checkIn || today} required value={form.checkOut || ""} onChange={(event) => setForm({ ...form, checkOut: event.target.value })} /></label>
            <select
              value={form.guests}
              onChange={(event) => {
                const guests = Number(event.target.value);
                setForm({ ...form, guests, guestNames: Array.from({ length: guests }, (_, index) => form.guestNames[index] || "") });
              }}
            >
              {Array.from({ length: 16 }, (_, index) => (
                <option key={index + 1} value={index + 1}>{index + 1} guest{index ? "s" : ""}</option>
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

function Bookings() {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [error, setError] = useState("");
  const load = () => request<Booking[]>("/bookings").then(setBookings);
  useEffect(() => {
    load().catch((reason: unknown) => setError(reason instanceof Error ? reason.message : "Could not load trips"));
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
              <small>{new Date(booking.checkIn).toLocaleDateString()} – {new Date(booking.checkOut).toLocaleDateString()}</small>
              <p>Guests: {booking.guestNames.join(", ")}</p>
              <b>Rs {booking.totalPrice} total</b>
              <button
                className="secondary"
                onClick={async () => {
                  try {
                    await request<{ cancelled: boolean }>(`/bookings/${booking._id}`, { method: "DELETE" });
                    await load();
                  } catch (reason) {
                    setError(reason instanceof Error ? reason.message : "Could not cancel booking");
                  }
                }}
              >
                Cancel
              </button>
            </div>
          </article>
        ))}
      </div>
      {!error && bookings.length === 0 && <div className="empty">Your confirmed trips will show up here.</div>}
    </main>
  );
}

function Host() {
  const [homes, setHomes] = useState<Home[]>([]);
  const [error, setError] = useState("");
  const load = () => request<Home[]>("/host/homes").then(setHomes);
  useEffect(() => {
    load().catch((reason: unknown) => setError(reason instanceof Error ? reason.message : "Could not load listings"));
  }, []);
  return (
    <main className="shell">
      <small className="eyebrow">HOST DASHBOARD</small>
      <h1>Your listed stays.</h1>
      <Link className="primary" to="/host/add">Add a stay</Link>
      {error && <div className="error">{error}</div>}
      <div className="grid">{homes.map((home) => <HomeCard key={home._id} home={home} />)}</div>
      {!error && homes.length === 0 && <div className="empty">Create your first listing to welcome guests.</div>}
    </main>
  );
}

function HostAdd() {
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
        <button className="primary full" disabled={busy}>{busy ? "Publishing…" : "Publish listing"}</button>
      </form>
    </main>
  );
}

function HostBookings() {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [error, setError] = useState("");
  useEffect(() => {
    request<Booking[]>("/host/bookings")
      .then(setBookings)
      .catch((reason: unknown) => setError(reason instanceof Error ? reason.message : "Could not load bookings"));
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
            <p>{booking.guest.firstName} {booking.guest.lastName} · {booking.guest.email}</p>
            <p>{booking.guestNames.join(", ")}</p>
            <p>{new Date(booking.checkIn).toLocaleDateString()} – {new Date(booking.checkOut).toLocaleDateString()}</p>
            <b>Rs {booking.totalPrice}</b>
          </article>
        ))}
      </div>
      {!error && bookings.length === 0 && <div className="empty">Guest reservations will appear here.</div>}
    </main>
  );
}

function App() {
  return (
    <Layout>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/homes" element={<Homes />} />
        <Route path="/homes/:id" element={<Detail />} />
        <Route path="/favourites" element={<Protected role="guest"><Homes favouritesOnly /></Protected>} />
        <Route path="/login" element={<Auth />} />
        <Route path="/register" element={<Auth register />} />
        <Route path="/reserve/:id" element={<Protected role="guest"><Reserve /></Protected>} />
        <Route path="/bookings" element={<Protected role="guest"><Bookings /></Protected>} />
        <Route path="/host" element={<Protected role="host"><Host /></Protected>} />
        <Route path="/host/add" element={<Protected role="host"><HostAdd /></Protected>} />
        <Route path="/host/bookings" element={<Protected role="host"><HostBookings /></Protected>} />
        <Route path="*" element={<Navigate to="/" />} />
      </Routes>
    </Layout>
  );
}

createRoot(document.getElementById("root")!).render(
  <BrowserRouter><App /></BrowserRouter>,
);
