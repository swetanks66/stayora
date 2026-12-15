import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import HomeCard from "../components/HomeCard";
import SearchForm from "../components/SearchForm";
import { getStored, request } from "../services/api";
import type { Home } from "../types";

type HomesPageProps = {
  favouritesOnly?: boolean;
};

export default function HomesPage({ favouritesOnly = false }: HomesPageProps) {
  const [params] = useSearchParams();
  const [homes, setHomes] = useState<Home[]>([]);
  const [saved, setSaved] = useState<string[]>([]);
  const [error, setError] = useState("");
  const query = params.get("q") || "";

  useEffect(() => {
    const endpoint = favouritesOnly
      ? "/homes/me/favourites"
      : `/homes?q=${encodeURIComponent(query)}`;
    request<Home[]>(endpoint)
      .then(setHomes)
      .catch((reason: unknown) =>
        setError(reason instanceof Error ? reason.message : "Could not load stays"),
      );
  }, [favouritesOnly, query]);

  useEffect(() => {
    if (getStored()?.user.userType !== "guest") return;
    request<Home[]>("/homes/me/favourites")
      .then((items) => setSaved(items.map((item) => item._id)))
      .catch((reason: unknown) =>
        setError(reason instanceof Error ? reason.message : "Could not load saved stays"),
      );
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
      <small className="eyebrow">
        {favouritesOnly ? "YOUR SAVED STAYS" : "EXPLORE STAYORA"}
      </small>
      <h1>{favouritesOnly ? "Places you love." : "Your next stay starts here."}</h1>
      {!favouritesOnly && <SearchForm />}
      {error && <div className="error">{error}</div>}
      <div className="grid">
        {homes.map((home) => (
          <HomeCard
            key={home._id}
            home={home}
            saved={saved.includes(home._id)}
            onSave={save}
          />
        ))}
      </div>
      {!error && !homes.length && (
        <div className="empty">No stays match your search.</div>
      )}
    </main>
  );
}
