import React, { useState, useEffect } from "react";
import Login from "./Login";
import Signup from "./Signup";
import { connectWallet, switchNetwork, generateEncryptionKey } from "./utils/web3";
import axios from "axios";
import { CONFIG } from "./config";
import "./App.css";

function App() {
  // 🔐 AUTH STATE
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem("kyc_user");
    return saved ? JSON.parse(saved) : null;
  });
  const [authPage, setAuthPage] = useState("login");

  // 🦊 WALLET STATE
  const [account, setAccount] = useState("");
  const [message, setMessage] = useState("");

  // 📄 KYC STATES
  const [encryptionKey, setEncryptionKey] = useState("");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");

  const [aadhaarFile, setAadhaarFile] = useState(null);
  const [panFile, setPanFile] = useState(null);

  const [ipfsHash, setIpfsHash] = useState("");
  const [entityAddress, setEntityAddress] = useState("");

  const [targetUserAddress, setTargetUserAddress] = useState("");
  const [retrievalKey, setRetrievalKey] = useState("");
  const [identityData, setIdentityData] = useState(null);

  // 🦊 WALLET LISTENERS
  useEffect(() => {
    if (window.ethereum) {
      window.ethereum.request({ method: "eth_accounts" }).then((accs) => {
        if (accs.length > 0) setAccount(accs[0]);
      });

      window.ethereum.on("accountsChanged", (accs) => {
        setAccount(accs.length > 0 ? accs[0] : "");
      });
    }
  }, []);

  // 🔐 AUTH PAGES
  if (!user) {
    return authPage === "login" ? (
      <Login
        onLogin={(u) => {
          localStorage.setItem("kyc_user", JSON.stringify(u));
          setUser(u);
        }}
        goToSignup={() => setAuthPage("signup")}
      />
    ) : (
      <Signup goToLogin={() => setAuthPage("login")} />
    );
  }

  // 🔓 LOGOUT
  const handleLogout = () => {
    localStorage.removeItem("kyc_user");
    setUser(null);
    setAuthPage("login");
  };

  // 🦊 CONNECT METAMASK
  const handleConnect = async () => {
    try {
      const wallet = await connectWallet();
      await switchNetwork();
      setAccount(wallet.address);
      setMessage("Wallet connected successfully");
    } catch (err) {
      setMessage(err.message);
    }
  };

  // 🧑‍💼 ADMIN DASHBOARD
  if (user.role === "admin") {
    const users = JSON.parse(localStorage.getItem("users")) || [];

    const updateStatus = (email, status) => {
      const updated = users.map((u) =>
        u.email === email ? { ...u, kycStatus: status } : u
      );
      localStorage.setItem("users", JSON.stringify(updated));
      setMessage(`KYC ${status} for ${email}`);
    };

    return (
      <div className="App">
        <header className="App-header">
          <h1>Admin Dashboard</h1>
          <p>{user.name} ({user.email})</p>
          <button onClick={handleLogout}>Logout</button>
        </header>

        {message && <p className="message">{message}</p>}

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

  // 👤 USER DASHBOARD (FULL KYC PAGE)
  return (
    <div className="App">
      <header className="App-header">
        <h1>Decentralized KYC System</h1>
        <p>{user.name} ({user.email})</p>
        <p>KYC Status: <b>{user.kycStatus || "Pending"}</b></p>

        <button onClick={handleLogout}>Logout</button>

        {!account ? (
          <button onClick={handleConnect}>Connect MetaMask</button>
        ) : (
          <p>Connected: {account}</p>
        )}
      </header>

      {message && <p className="message">{message}</p>}

      {/* 🔑 GENERATE KEY */}
      <div className="main-content">
        <h2>Generate Encryption Key</h2>
        <button onClick={() => setEncryptionKey(generateEncryptionKey())}>
          Generate Key
        </button>
        <input value={encryptionKey} readOnly />
      </div>

      {/* 📄 UPLOAD DOCUMENTS */}
      <div className="main-content">
        <h2>Upload Documents</h2>
        <input placeholder="Name" onChange={(e) => setName(e.target.value)} />
        <input placeholder="Email" onChange={(e) => setEmail(e.target.value)} />
        <input placeholder="Phone" onChange={(e) => setPhone(e.target.value)} />
        <input type="file" onChange={(e) => setAadhaarFile(e.target.files[0])} />
        <input type="file" onChange={(e) => setPanFile(e.target.files[0])} />

        <button onClick={async () => {
          const formData = new FormData();
          formData.append("aadhaar", aadhaarFile);
          formData.append("pan", panFile);
          formData.append("userAddress", account);
          formData.append("encryptionKey", encryptionKey);
          formData.append("name", name);
          formData.append("email", email);
          formData.append("phone", phone);

          const res = await axios.post(
            `${CONFIG.API_URL}/upload-documents`,
            formData
          );
          setIpfsHash(res.data.ipfsHash);
          setMessage("Documents uploaded successfully");
        }}>
          Upload
        </button>
      </div>

      {/* 🧾 REGISTER IDENTITY */}
      <div className="main-content">
        <h2>Register Identity</h2>
        <button onClick={async () => {
          const pk = prompt("Enter your private key");
          const res = await axios.post(`${CONFIG.API_URL}/register-identity`, {
            userAddress: account,
            ipfsHash,
            privateKey: pk,
          });
          setMessage(`TX Hash: ${res.data.txHash}`);
        }}>
          Register
        </button>
      </div>

      {/* 🔐 GRANT / REVOKE */}
      <div className="main-content">
        <h2>Grant / Revoke Access</h2>
        <input
          placeholder="Entity Address"
          onChange={(e) => setEntityAddress(e.target.value)}
        />
        <button onClick={async () => {
          const pk = prompt("Enter private key");
          const res = await axios.post(`${CONFIG.API_URL}/grant-access`, {
            entityAddress,
            privateKey: pk,
          });
          setMessage(`TX Hash: ${res.data.txHash}`);
        }}>
          Grant
        </button>

        <button onClick={async () => {
          const pk = prompt("Enter private key");
          const res = await axios.post(`${CONFIG.API_URL}/revoke-access`, {
            entityAddress,
            privateKey: pk,
          });
          setMessage(`TX Hash: ${res.data.txHash}`);
        }}>
          Revoke
        </button>
      </div>

      {/* 🔍 RETRIEVE IDENTITY */}
      <div className="main-content">
        <h2>Retrieve Identity</h2>
        <input
          placeholder="User Address"
          onChange={(e) => setTargetUserAddress(e.target.value)}
        />
        <input
          placeholder="Encryption Key"
          onChange={(e) => setRetrievalKey(e.target.value)}
        />
        <button onClick={async () => {
          const pk = prompt("Enter private key");
          const res = await axios.post(`${CONFIG.API_URL}/get-identity`, {
            userAddress: targetUserAddress,
            requesterPrivateKey: pk,
            encryptionKey: retrievalKey,
          });
          setIdentityData(res.data);
        }}>
          Retrieve
        </button>

        {identityData && (
          <pre>{JSON.stringify(identityData, null, 2)}</pre>
        )}
      </div>
    </div>
  );
}

export default App;

