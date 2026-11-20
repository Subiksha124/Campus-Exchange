import React, { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import "./Navbar.scss";
import newRequest from "../../utils/newRequest";
import { useNavigate } from "react-router-dom";
import { useQueryClient } from "@tanstack/react-query";

function Navbar() {
  const [active, setActive] = useState(false);
  const [open, setOpen] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const [logoutError, setLogoutError] = useState(null);

  const { pathname } = useLocation();
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const [currentUser, setCurrentUser] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("currentUser"));
    } catch {
      return null;
    }
  });

  const isActive = () => {
    window.scrollY > 0 ? setActive(true) : setActive(false);
  };

  useEffect(() => {
    window.addEventListener("scroll", isActive);
    return () => {
      window.removeEventListener("scroll", isActive);
    };
  }, []);

  useEffect(() => {
    const syncUser = () => {
      try {
        setCurrentUser(JSON.parse(localStorage.getItem("currentUser")));
      } catch {
        setCurrentUser(null);
      }
    };
    syncUser();
    window.addEventListener("storage", syncUser);
    return () => window.removeEventListener("storage", syncUser);
  }, [pathname]);

  const handleLogout = async (e) => {
    if (e) {
      e.preventDefault();
      e.stopPropagation();
    }
    if (isLoggingOut) return;

    setIsLoggingOut(true);
    setLogoutError(null);

    try {
      await newRequest.post("/auth/logout");
      localStorage.removeItem("currentUser");
      setCurrentUser(null);
      setOpen(false);
      queryClient.clear();
      navigate("/login");
    } catch (err) {
      console.error("Logout error:", err);
      const msg =
        err.response?.data?.message ||
        err.response?.data ||
        "Logout failed. Please try again.";
      setLogoutError(typeof msg === "string" ? msg : "Logout failed");
    } finally {
      setIsLoggingOut(false);
    }
  };

  return (
    <div className={active || pathname !== "/" ? "navbar active" : "navbar"}>
      <div className="container">
        <div className="logo">
          <Link className="link" to="/">
            <span className="logo-badge">🎓</span>
            <span className="text">CampusExchange</span>
          </Link>
        </div>

        <div className="links">
          <Link className="link nav-item" to="/gigs">
            <span>Explore Services</span>
          </Link>
          <Link className="link nav-item" to="/gigs?cat=tutoring">
            <span>Tutoring</span>
          </Link>
          <Link className="link nav-item" to="/gigs?cat=coding">
            <span>Tech Support</span>
          </Link>

          {!currentUser?.isSeller && currentUser && (
            <Link className="link nav-item" to="/profile">
              <span className="seller-callout">Offer a Service</span>
            </Link>
          )}

          {currentUser ? (
            <div className="user" onClick={() => setOpen(!open)}>
              <img
                src={
                  currentUser?.img ||
                  "/img/noavatar.jpg"
                }
                alt=""
                onError={(e) => {
                  e.currentTarget.src =
                    "https://images.pexels.com/photos/774909/pexels-photo-774909.jpeg";
                }}
              />
              <div className="user-details-nav">
                <span className="username-text">{currentUser?.username}</span>
                {currentUser?.isVerified && (
                  <span className="verified-mini">✓ Verified</span>
                )}
              </div>

              {open && (
                <div className="options" onClick={(e) => e.stopPropagation()}>
                  <Link className="link" to="/profile" onClick={() => setOpen(false)}>
                    My Student Profile
                  </Link>
                  {currentUser.isSeller && (
                    <>
                      <Link className="link" to="/mygigs" onClick={() => setOpen(false)}>
                        My Published Services
                      </Link>
                      <Link className="link" to="/add" onClick={() => setOpen(false)}>
                        Publish New Service
                      </Link>
                    </>
                  )}
                  <Link className="link" to="/orders" onClick={() => setOpen(false)}>
                    My Orders
                  </Link>
                  <Link className="link" to="/messages" onClick={() => setOpen(false)}>
                    Messages
                  </Link>
                  {logoutError && (
                    <span style={{ color: "red", fontSize: "12px" }}>
                      {logoutError}
                    </span>
                  )}
                  <span
                    className="link logout-link"
                    onClick={handleLogout}
                    style={{
                      cursor: isLoggingOut ? "not-allowed" : "pointer",
                      color: isLoggingOut ? "#aaa" : "#e74c3c",
                    }}
                  >
                    {isLoggingOut ? "Logging out..." : "Logout"}
                  </span>
                </div>
              )}
            </div>
          ) : (
            <>
              <Link className="link" to="/login">
                <span>Sign In</span>
              </Link>
              <Link className="link" to="/register">
                <button className="join-btn">Register with University Email</button>
              </Link>
            </>
          )}
        </div>
      </div>

      {(active || pathname !== "/") && (
        <>
          <div className="category-subnav">
            <Link className="link menuLink" to="/gigs?cat=tutoring">
              📚 Tutoring & Academics
            </Link>
            <Link className="link menuLink" to="/gigs?cat=coding">
              💻 Coding & Tech
            </Link>
            <Link className="link menuLink" to="/gigs?cat=writing">
              ✍️ Writing & Editing
            </Link>
            <Link className="link menuLink" to="/gigs?cat=design">
              🎨 Design & Media
            </Link>
            <Link className="link menuLink" to="/gigs?cat=campus-errands">
              📦 Campus Errands & Moving
            </Link>
            <Link className="link menuLink" to="/gigs?cat=music">
              🎵 Music & Audio
            </Link>
          </div>
        </>
      )}
    </div>
  );
}

export default Navbar;