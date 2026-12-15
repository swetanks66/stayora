import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import HomeCard from "../components/HomeCard";
import SearchForm from "../components/SearchForm";
import { request } from "../services/api";
import type { Home } from "../types";

export default function HomePage() {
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
        <SearchForm />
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
