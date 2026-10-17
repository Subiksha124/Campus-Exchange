import React from "react";
import "./login.scss";
import axios from "axios";
import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import newRequest from "../../utils/newRequest";

function Login() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState(null);
  const [unverifiedEmail, setUnverifiedEmail] = useState(null);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setUnverifiedEmail(null);
    try {
    const res = await newRequest.post("/auth/login", { username, password });
      localStorage.setItem("currentUser", JSON.stringify(res.data));
      navigate("/")
    } catch (err) {
      console.log(err.response);
    console.log(err.response?.data);
    console.log(err);

    // Handle unverified email — surface a targeted message with a link
    if (err.response?.status === 403 && err.response?.data?.isUnverified) {
      setUnverifiedEmail(err.response.data.email || null);
      setError("Your university email is not yet verified.");
    } else {
      setError(err.response?.data?.message || "Login failed");
    }
    }}
  return (
    <div className="login">
      <form onSubmit={handleSubmit}>
        <h1>Sign in</h1>
        <label htmlFor="username">Username</label>
        <input
          name="username"
          type="text"
          placeholder="Username"
          value={username}
          onChange={(e) => setUsername(e.target.value)}
        />
        <label htmlFor="password">Password</label>
        <input
          type="password"
          name="password"
          placeholder="Password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />
        {error && (
        <span className="error">
          {error}
          {unverifiedEmail && (
            <>
              {" "}
              <Link
                to="/verify-otp"
                state={{ email: unverifiedEmail }}
                style={{ color: "#1dbf73", fontWeight: 600 }}
              >
                Verify Email
              </Link>
            </>
          )}
        </span>
      )}
        <button type="submit">Login</button>
      </form>
    </div>
  );
};

export default Login;






