import React, { useState } from "react";
import "./Login.css";

function Login({ onLogin, goToSignup }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  const handleLogin = (e) => {
    e.preventDefault();

    if (!email || !password) {
      setError("Please enter both email and password");
      return;
    }

    const users = JSON.parse(localStorage.getItem("users")) || [];

    const user = users.find(
      (u) => u.email === email && u.password === password
    );

    if (!user) {
      setError("Invalid email or password");
      return;
    }

    // ✅ Save full user (role, kycStatus, etc.)
    localStorage.setItem("kyc_user", JSON.stringify(user));
    onLogin(user);
  };

  return (
    <div className="auth-container">
      <form onSubmit={handleLogin}>
        <h2>Welcome Back</h2>

        <input
          type="email"
          placeholder="Email address"
          value={email}
          onChange={(e) => {
            setEmail(e.target.value);
            setError("");
          }}
        />

        <input
          type="password"
          placeholder="Password"
          value={password}
          onChange={(e) => {
            setPassword(e.target.value);
            setError("");
          }}
        />

        {error && <p className="error">{error}</p>}

        <button type="submit">Sign In</button>

        <p className="switch">
          Don’t have an account?{" "}
          <span onClick={goToSignup}>Create one</span>
        </p>
      </form>
    </div>
  );
}

export default Login;
