import React from "react";

function Profile({ user, account }) {
  return (
    <div className="card">
      <h2>My Profile</h2>
      <p><b>Name:</b> {user.name}</p>
      <p><b>Email:</b> {user.email}</p>
      <p><b>Wallet:</b> {account || "Not Connected"}</p>
    </div>
  );
}

export default Profile;
