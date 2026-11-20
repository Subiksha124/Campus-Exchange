import React, { useState } from "react";
import "./Featured.scss";
import { useNavigate } from "react-router-dom";

function Featured() {
  const [input, setInput] = useState("");
  const navigate = useNavigate();

  const handleSearch = () => {
    if (input.trim()) {
      navigate(`/gigs?search=${encodeURIComponent(input.trim())}`);
    } else {
      navigate("/gigs");
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter") {
      handleSearch();
    }
  };

  return (
    <div className="featured">
      <div className="container">
        <div className="left">
          <div className="campus-pill">🎓 Verified University Student Marketplace</div>
          <h1>
            Connect with <span>talented peers</span> for tutoring, tech, and campus services
          </h1>
          <p className="hero-sub">
            Built exclusively for verified university students to publish skills, exchange help, and collaborate safely.
          </p>

          <div className="search">
            <div className="searchInput">
              <img src="/img/search.png" alt="" />
              <input
                type="text"
                placeholder='Search services (e.g. "Calculus Tutoring", "Python Project", "Moving")'
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={handleKeyDown}
              />
            </div>
            <button onClick={handleSearch}>Find Services</button>
          </div>

          <div className="popular">
            <span>Popular on Campus:</span>
            <button onClick={() => navigate("/gigs?cat=tutoring")}>Tutoring</button>
            <button onClick={() => navigate("/gigs?cat=coding")}>Python & Web</button>
            <button onClick={() => navigate("/gigs?cat=writing")}>Proofreading</button>
            <button onClick={() => navigate("/gigs?cat=campus-errands")}>Campus Moving</button>
          </div>
        </div>

        <div className="right">
          <div className="hero-visual-card">
            <div className="stat-card">
              <span className="icon">🛡️</span>
              <div>
                <strong>100% University Verified</strong>
                <small>Requires institutional .edu / .ac.in email</small>
              </div>
            </div>
            <div className="stat-card">
              <span className="icon">🤝</span>
              <div>
                <strong>Peer-to-Peer Booking</strong>
                <small>Coordinate on-campus or remotely</small>
              </div>
            </div>
            <div className="stat-card">
              <span className="icon">⚡</span>
              <div>
                <strong>Zero Commercial Markups</strong>
                <small>Affordable student-friendly rates</small>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Featured;