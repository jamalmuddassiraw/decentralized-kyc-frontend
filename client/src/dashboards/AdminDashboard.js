import React, { useEffect, useState } from "react";
import { addLog } from "../utils/audit";

function AdminDashboard() {
  const [users, setUsers] = useState([]);

  useEffect(() => {
    const stored = JSON.parse(localStorage.getItem("users")) || [];
    setUsers(stored);
  }, []);

  const updateStatus = (email, status) => {
    const updated = users.map((u) =>
      u.email === email ? { ...u, kycStatus: status } : u
    );

    localStorage.setItem("users", JSON.stringify(updated));
    setUsers(updated);
    addLog(`Admin ${status} KYC for ${email}`);
  };

  return (
    <div>
      <h2>Admin Dashboard</h2>

      <table border="1" cellPadding="10">
        <thead>
          <tr>
            <th>Name</th>
            <th>Email</th>
            <th>KYC Status</th>
            <th>Action</th>
          </tr>
        </thead>

        <tbody>
          {users.filter(u => u.role === "user").map((u, i) => (
            <tr key={i}>
              <td>{u.name}</td>
              <td>{u.email}</td>
              <td>{u.kycStatus || "Pending"}</td>
              <td>
                <button onClick={() => updateStatus(u.email, "Approved")}>
                  Approve
                </button>
                <button onClick={() => updateStatus(u.email, "Rejected")}>
                  Reject
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default AdminDashboard;

