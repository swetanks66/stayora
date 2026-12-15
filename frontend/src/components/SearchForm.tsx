import { useState, type FormEvent } from "react";
import { useNavigate } from "react-router-dom";

export default function SearchForm() {
  const [value, setValue] = useState("");
  const navigate = useNavigate();

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    navigate(`/homes?q=${encodeURIComponent(value.trim())}`);
  };

  return (
    <form className="search" onSubmit={submit}>
      <input
        value={value}
        onChange={(event) => setValue(event.target.value)}
        placeholder="Search by home, city, or feeling"
      />
      <button>Search stays</button>
    </form>
  );
}
