import { useState, type ReactNode } from "react";
import { Link } from "react-router-dom";
import { getStored } from "../services/api";

export default function SiteLayout({ children }: { children: ReactNode }) {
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
