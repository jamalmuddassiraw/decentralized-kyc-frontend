import React from "react";

function UserDashboard({ user, account, kycStatus, children }) {
  return (
    <div>
      <h2>User Profile</h2>

      <div className="card">
        <p><b>Name:</b> {user.name}</p>
        <p><b>Email:</b> {user.email}</p>
        <p><b>Wallet:</b> {account || "Not Connected"}</p>
        <p>
          <b>KYC Status:</b>{" "}
          <span className={`status ${kycStatus}`}>
            {kycStatus}
          </span>
        </p>
      </div>

      <hr />

      {children}
    </div>
  );
}

export default UserDashboard;

