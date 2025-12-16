import React, { useState } from "react";
import "./Auth.css";

function Signup({ goToLogin }) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  const handleSignup = (e) => {
    e.preventDefault();

    if (!name || !email || !password) {
      setError("All fields are required");
      return;
    }

    const users = JSON.parse(localStorage.getItem("users")) || [];

    // ❌ Check if user already exists
    if (users.find((u) => u.email === email)) {
      setError("User already exists");
      return;
    }

    // ✅ Assign role
    const role = email === "admin@kyc.com" ? "admin" : "user";

    // ✅ NEW USER OBJECT (IMPORTANT)
    const newUser = {
      name,
      email,
      password,
      role,
      kycStatus: "Pending",          // 🔐 for admin approval
      createdAt: new Date().toLocaleString(),
    };

    users.push(newUser);
    localStorage.setItem("users", JSON.stringify(users));

    alert("Signup successful! Please Sign In.");
    goToLogin();
  };

  return (
    <div className="auth-container">
      <h2>Sign Up</h2>

      <form onSubmit={handleSignup}>
        <input
          type="text"
          placeholder="Full Name"
          value={name}
          onChange={(e) => setName(e.target.value)}
        />

        <input
          type="email"
          placeholder="Email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />

        <input
          type="password"
          placeholder="Password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />

        {error && <p className="error">{error}</p>}

        <button type="submit">Sign Up</button>
      </form>

      <p className="switch">
        Already have an account?{" "}
        <span onClick={goToLogin}>Sign In</span>
      </p>

      <p className="hint">
        Admin Account: <b>admin@kyc.com</b>
      </p>
    </div>
  );
}

export default Signup;
