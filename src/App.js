import React, { useState, useEffect } from "react";
import {
  BrowserRouter as Router,
  Route,
  Routes,
  Navigate,
  Link,
  useNavigate,
  useLocation,
} from "react-router-dom";
import logo from "./logo.svg";
import "./App.css";
import { environment } from "./environment";

// Placeholder components for each page
function AuthCard({ title, children }) {
  return (
    <div
      className="auth-card"
      style={{
        width: 370,
        padding: "0 1.3rem 1.5rem 1.3rem",
        borderRadius: 24,
        boxShadow: "0 4px 24px 0 rgba(60,72,100,0.09)",
        border: "none",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "flex-start",
      }}
    >
      <img
        src={logo}
        alt="Noted logo"
        style={{
          width: 40,
          height: 40,
          margin: "2.1rem auto 1.1rem auto",
          display: "block",
        }}
      />
      <h2
        style={{
          marginBottom: 22,
          fontWeight: 700,
          fontSize: 25,
          color: "#2d3a4a",
          textAlign: "center",
          letterSpacing: "-0.5px",
        }}
      >
        {title}
      </h2>
      {children}
    </div>
  );
}

const Login = () => {
  const [form, setForm] = useState({ email: "", password: "" });
  const [error, setError] = useState("");
  const navigate = useNavigate();

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    try {
      const res = await fetch(`${environment.apiUrl}/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(form),
      });
      if (res.ok) {
        // Check if OTP verification is required
        const data = await res.json().catch(() => ({}));
        if (data && data.otp_required) {
          // Redirect to verify-otp page, optionally pass email
          navigate("/verify-otp", { state: { email: form.email } });
        } else {
          navigate("/patients");
        }
      } else {
        if ([401, 403, 422].includes(res.status)) {
          setError("Invalid email or password");
        } else {
          const data = await res.json().catch(() => ({}));
          setError(data.detail ? JSON.stringify(data.detail) : "Login failed");
        }
      }
    } catch (err) {
      setError("Network error");
    }
  };

  return (
    <AuthCard title="Sign in to Noted">
      <form
        onSubmit={handleSubmit}
        style={{
          width: "100%",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
        }}
      >
        <label
          htmlFor="login-email"
          style={{
            display: "block",
            width: "100%",
            marginBottom: 4,
            color: "#2d3a4a",
            fontWeight: 500,
            fontSize: 15,
          }}
        >
          Email
        </label>
        <input
          id="login-email"
          name="email"
          type="email"
          placeholder="Enter your email"
          value={form.email}
          onChange={handleChange}
          required
          style={{
            width: "100%",
            padding: "0.8rem 1rem",
            marginBottom: 16,
            border: "1px solid #dbeafe",
            borderRadius: 10,
            fontSize: 15,
            background: "#f7fafd",
            transition: "border 0.2s",
            boxSizing: "border-box",
          }}
        />
        <label
          htmlFor="login-password"
          style={{
            display: "block",
            width: "100%",
            marginBottom: 4,
            color: "#2d3a4a",
            fontWeight: 500,
            fontSize: 15,
          }}
        >
          Password
        </label>
        <input
          id="login-password"
          name="password"
          type="password"
          placeholder="Enter your password"
          value={form.password}
          onChange={handleChange}
          required
          style={{
            width: "100%",
            padding: "0.8rem 1rem",
            marginBottom: 20,
            border: "1px solid #dbeafe",
            borderRadius: 10,
            fontSize: 15,
            background: "#f7fafd",
            transition: "border 0.2s",
            boxSizing: "border-box",
          }}
        />
        <button
          type="submit"
          style={{
            width: "100%",
            padding: "0.85rem 0",
            background: "#4f8cff",
            color: "#fff",
            border: "none",
            borderRadius: 10,
            fontSize: 16,
            fontWeight: 500,
            cursor: "pointer",
            marginBottom: 14,
            transition: "background 0.2s",
          }}
        >
          Login
        </button>
        {error && <div className="auth-error">{error}</div>}
      </form>
      <Link
        to="/forgot-password"
        className="auth-link forgot"
        style={{ width: 290, margin: "0 auto 0.2rem auto", fontSize: 15 }}
      >
        Forgot Password?
      </Link>
      <div style={{ marginTop: 10, fontSize: 15, textAlign: "center" }}>
        Don't have an account?
        <Link to="/register" className="auth-link" style={{ marginLeft: 4 }}>
          Register
        </Link>
      </div>
    </AuthCard>
  );
};

const Register = () => {
  const [form, setForm] = useState({
    email: "",
    password: "",
    full_name: "",
    company_name: "",
    company_industry: "",
    company_address: "",
  });
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const navigate = useNavigate();

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");
    try {
      const userRes = await fetch(`${environment.apiUrl}/auth/register`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          email: form.email,
          password: form.password,
          full_name: form.full_name,
          company_name: form.company_name,
          industry: form.company_industry,
          address: form.company_address,
        }),
      });
      if (userRes.ok) {
        setSuccess("Registration successful! Please login.");
        setTimeout(() => navigate("/login"), 1500);
      } else {
        const data = await userRes.json().catch(() => ({}));
        setError(
          data.detail ? JSON.stringify(data.detail) : "Registration failed"
        );
      }
    } catch (err) {
      setError("Network error");
    }
  };

  const industryOptions = [
    "Technology",
    "Healthcare",
    "Finance",
    "Education",
    "Retail",
    "Manufacturing",
    "Real Estate",
    "Transportation",
    "Hospitality",
    "Construction",
    "Energy",
    "Media",
    "Government",
    "Nonprofit",
    "Other",
  ];

  return (
    <AuthCard title="Register">
      <form
        onSubmit={handleSubmit}
        style={{
          width: "100%",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
        }}
      >
        <label
          htmlFor="register-email"
          style={{
            display: "block",
            width: "100%",
            marginBottom: 5,
            color: "#2d3a4a",
            fontWeight: 500,
            fontSize: 15,
          }}
        >
          Email
        </label>
        <input
          id="register-email"
          name="email"
          type="email"
          placeholder="Enter your email"
          value={form.email}
          onChange={handleChange}
          required
          style={{
            width: "100%",
            padding: "0.85rem 1rem",
            marginBottom: 8,
            border: "1px solid #dbeafe",
            borderRadius: 10,
            fontSize: 16,
            background: "#f7fafd",
            transition: "border 0.2s",
            boxSizing: "border-box",
          }}
        />
        <label
          htmlFor="register-password"
          style={{
            display: "block",
            width: "100%",
            marginBottom: 5,
            color: "#2d3a4a",
            fontWeight: 500,
            fontSize: 15,
          }}
        >
          Password
        </label>
        <input
          id="register-password"
          name="password"
          type="password"
          placeholder="Enter your password"
          value={form.password}
          onChange={handleChange}
          required
          style={{
            width: "100%",
            padding: "0.85rem 1rem",
            marginBottom: 8,
            border: "1px solid #dbeafe",
            borderRadius: 10,
            fontSize: 16,
            background: "#f7fafd",
            transition: "border 0.2s",
            boxSizing: "border-box",
          }}
        />
        <label
          htmlFor="register-fullname"
          style={{
            display: "block",
            width: "100%",
            marginBottom: 5,
            color: "#2d3a4a",
            fontWeight: 500,
            fontSize: 15,
          }}
        >
          Full Name
        </label>
        <input
          id="register-fullname"
          name="full_name"
          type="text"
          placeholder="Enter your full name"
          value={form.full_name}
          onChange={handleChange}
          required
          style={{
            width: "100%",
            padding: "0.85rem 1rem",
            marginBottom: 8,
            border: "1px solid #dbeafe",
            borderRadius: 10,
            fontSize: 16,
            background: "#f7fafd",
            transition: "border 0.2s",
            boxSizing: "border-box",
          }}
        />
        <label
          htmlFor="register-company-name"
          style={{
            display: "block",
            width: "100%",
            marginBottom: 5,
            color: "#2d3a4a",
            fontWeight: 500,
            fontSize: 15,
          }}
        >
          Company Name
        </label>
        <input
          id="register-company-name"
          name="company_name"
          type="text"
          placeholder="Enter company name"
          value={form.company_name}
          onChange={handleChange}
          required
          style={{
            width: "100%",
            padding: "0.85rem 1rem",
            marginBottom: 8,
            border: "1px solid #dbeafe",
            borderRadius: 10,
            fontSize: 16,
            background: "#f7fafd",
            transition: "border 0.2s",
            boxSizing: "border-box",
          }}
        />
        <label
          htmlFor="register-company-industry"
          style={{
            display: "block",
            width: "100%",
            marginBottom: 5,
            color: "#2d3a4a",
            fontWeight: 500,
            fontSize: 15,
          }}
        >
          Industry
        </label>
        <select
          id="register-company-industry"
          name="company_industry"
          value={form.company_industry}
          onChange={handleChange}
          required
          style={{
            width: "100%",
            padding: "0.85rem 1rem",
            marginBottom: 8,
            border: "1px solid #dbeafe",
            borderRadius: 10,
            fontSize: 16,
            background: "#f7fafd",
            transition: "border 0.2s",
            boxSizing: "border-box",
          }}
        >
          <option value="" disabled>
            Select industry
          </option>
          {industryOptions.map((option) => (
            <option key={option} value={option}>
              {option}
            </option>
          ))}
        </select>
        <label
          htmlFor="register-company-address"
          style={{
            display: "block",
            width: "100%",
            marginBottom: 5,
            color: "#2d3a4a",
            fontWeight: 500,
            fontSize: 15,
          }}
        >
          Address
        </label>
        <input
          id="register-company-address"
          name="company_address"
          type="text"
          placeholder="Enter company address"
          value={form.company_address}
          onChange={handleChange}
          required
          style={{
            width: "100%",
            padding: "0.85rem 1rem",
            marginBottom: 10,
            border: "1px solid #dbeafe",
            borderRadius: 10,
            fontSize: 16,
            background: "#f7fafd",
            transition: "border 0.2s",
            boxSizing: "border-box",
          }}
        />
        <button
          type="submit"
          style={{
            width: "100%",
            padding: "1rem 0",
            background: "#4f8cff",
            color: "#fff",
            border: "none",
            borderRadius: 10,
            fontSize: 17,
            fontWeight: 500,
            cursor: "pointer",
            marginBottom: 0,
            transition: "background 0.2s",
          }}
        >
          Register
        </button>
        {error && <div className="auth-error">{error}</div>}
        {success && <div className="auth-success">{success}</div>}
      </form>
      <div style={{ marginTop: 10, fontSize: 15, textAlign: "center" }}>
        Already have an account?
        <Link to="/login" className="auth-link" style={{ marginLeft: 4 }}>
          Login
        </Link>
      </div>
    </AuthCard>
  );
};

const ForgotPassword = () => {
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");
    try {
      const res = await fetch(`${environment.apiUrl}/auth/forgot-password`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ email }),
      });
      if (res.ok) {
        setSuccess("OTP sent to your email.");
      } else {
        const data = await res.json();
        setError(data.detail ? JSON.stringify(data.detail) : "Request failed");
      }
    } catch (err) {
      setError("Network error");
    }
  };
  return (
    <AuthCard title={success ? "" : "Forgot Password"}>
      {success ? (
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            height: "220px",
          }}
        >
          <SuccessCheck />
          <div className="auth-success">{success}</div>
        </div>
      ) : (
        <form
          onSubmit={handleSubmit}
          style={{
            width: "100%",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
          }}
        >
          <label
            htmlFor="forgot-email"
            style={{
              display: "block",
              width: "100%",
              marginBottom: 4,
              color: "#2d3a4a",
              fontWeight: 500,
              fontSize: 15,
            }}
          >
            Email
          </label>
          <input
            id="forgot-email"
            name="email"
            type="email"
            placeholder="Enter your email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            style={{
              width: "100%",
              padding: "0.8rem 1rem",
              marginBottom: 18,
              border: "1px solid #dbeafe",
              borderRadius: 10,
              fontSize: 15,
              background: "#f7fafd",
              transition: "border 0.2s",
              boxSizing: "border-box",
            }}
          />
          <button
            type="submit"
            style={{
              width: "100%",
              padding: "0.85rem 0",
              background: "#4f8cff",
              color: "#fff",
              border: "none",
              borderRadius: 10,
              fontSize: 16,
              fontWeight: 500,
              cursor: "pointer",
              marginBottom: 14,
              transition: "background 0.2s",
            }}
          >
            Send Reset Link
          </button>
          {error && <div className="auth-error">{error}</div>}
        </form>
      )}
      {!success && (
        <div style={{ marginTop: 10, fontSize: 15, textAlign: "center" }}>
          Remembered your password?
          <Link to="/login" className="auth-link" style={{ marginLeft: 4 }}>
            Login
          </Link>
        </div>
      )}
    </AuthCard>
  );
};

const SuccessCheck = () => (
  <div
    style={{
      display: "flex",
      justifyContent: "center",
      alignItems: "center",
      margin: "1.2rem 0 0.7rem 0",
    }}
  >
    <svg
      width="100"
      height="100"
      viewBox="0 0 100 100"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <circle cx="50" cy="50" r="50" fill="#22c55e" />
      <path
        d="M32 54L48 70L76 38"
        stroke="#fff"
        strokeWidth="7"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  </div>
);

const VerifyOTP = () => {
  const location = useLocation();
  const [form, setForm] = useState({
    email: (location.state && location.state.email) || "",
    otp_code: "",
  });
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const navigate = useNavigate();
  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };
  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");
    try {
      const res = await fetch(`${environment.apiUrl}/auth/verify-otp`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(form),
      });
      if (res.ok) {
        setSuccess("OTP verified! You can now proceed.");
        setTimeout(() => navigate("/patients"), 1200);
      } else {
        const data = await res.json();
        setError(
          data.detail ? JSON.stringify(data.detail) : "Verification failed"
        );
      }
    } catch (err) {
      setError("Network error");
    }
  };
  return (
    <AuthCard title={success ? "" : "Verify OTP"}>
      {success ? (
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            height: "220px",
          }}
        >
          <SuccessCheck />
          <div className="auth-success">{success}</div>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="auth-card-form">
          <input
            className="auth-input"
            name="email"
            type="email"
            placeholder="Email"
            value={form.email}
            onChange={handleChange}
            required
          />
          <input
            className="auth-input"
            name="otp_code"
            type="text"
            placeholder="OTP Code"
            value={form.otp_code}
            onChange={handleChange}
            required
          />
          <button className="auth-btn" type="submit">
            Verify
          </button>
          {error && <div className="auth-error">{error}</div>}
        </form>
      )}
    </AuthCard>
  );
};

const ResetPassword = () => {
  const location = useLocation();
  const query = new URLSearchParams(location.search);
  const token = query.get("token") || "";
  const [form, setForm] = useState({
    new_password: "",
  });
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };
  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");
    try {
      const res = await fetch(`${environment.apiUrl}/auth/reset-password`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          token,
          new_password: form.new_password,
        }),
      });
      if (res.ok) {
        setSuccess("Password reset successful! You can now login.");
      } else {
        const data = await res.json();
        setError(data.detail ? JSON.stringify(data.detail) : "Reset failed");
      }
    } catch (err) {
      setError("Network error");
    }
  };
  return (
    <AuthCard title={success ? "" : "Reset Password"}>
      {success ? (
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            height: "220px",
          }}
        >
          <SuccessCheck />
          <div className="auth-success">{success}</div>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="auth-card-form">
          {/* Hidden field for token */}
          <input type="hidden" name="token" value={token} />
          <input
            className="auth-input"
            name="new_password"
            type="password"
            placeholder="New Password"
            value={form.new_password}
            onChange={handleChange}
            required
          />
          <button className="auth-btn" type="submit">
            Reset Password
          </button>
          {error && <div className="auth-error">{error}</div>}
        </form>
      )}
    </AuthCard>
  );
};

// Helper to get token
const getToken = () => localStorage.getItem("token");

// Auth context for global state
const AuthContext = React.createContext();

function AuthProvider({ children }) {
  const [user, setUser] = React.useState(null);
  const [loading, setLoading] = React.useState(true);

  useEffect(() => {
    fetch(`${environment.apiUrl}/me`, {
      credentials: "include",
    })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        setUser(data);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  const logout = () => {
    // No need to remove token from localStorage, just clear user
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, setUser, loading, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

function useAuth() {
  return React.useContext(AuthContext);
}

// Protected Route
function PrivateRoute({ children, adminOnly }) {
  const { user, loading } = useAuth();
  if (loading) return <div>Loading...</div>;
  if (!user) return <Navigate to="/login" />;
  if (adminOnly && user.role_id !== 1) return <Navigate to="/patients" />;
  return children;
}

// Modified Patients page (mock data)
const mockPatients = [
  { id: 1, name: "John Doe", age: 34, diagnosis: "Hypertension" },
  { id: 2, name: "Jane Smith", age: 28, diagnosis: "Diabetes" },
  { id: 3, name: "Alice Johnson", age: 45, diagnosis: "Asthma" },
  { id: 4, name: "Bob Brown", age: 52, diagnosis: "COPD" },
  { id: 5, name: "Maria Garcia", age: 39, diagnosis: "Arthritis" },
];

const Patients = () => {
  return (
    <div style={{ maxWidth: 700, margin: "2.5rem auto", padding: 24 }}>
      <h2
        style={{
          textAlign: "center",
          marginBottom: 32,
          fontWeight: 700,
          fontSize: 28,
        }}
      >
        Patients
      </h2>
      <div
        style={{
          display: "flex",
          flexWrap: "wrap",
          gap: 24,
          justifyContent: "center",
        }}
      >
        {mockPatients.map((p) => (
          <div
            key={p.id}
            style={{
              background: "#fff",
              borderRadius: 18,
              boxShadow: "0 2px 12px 0 rgba(60,72,100,0.09)",
              padding: "1.5rem 2rem",
              minWidth: 220,
              maxWidth: 260,
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
            }}
          >
            <div
              style={{
                fontWeight: 600,
                fontSize: 20,
                color: "#2563eb",
                marginBottom: 8,
              }}
            >
              {p.name}
            </div>
            <div style={{ fontSize: 16, color: "#2d3a4a", marginBottom: 4 }}>
              Age: {p.age}
            </div>
            <div style={{ fontSize: 15, color: "#64748b" }}>
              Diagnosis: {p.diagnosis}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

// Users page (admin only)
const Users = () => {
  const [users, setUsers] = React.useState([]);
  const [error, setError] = React.useState("");
  useEffect(() => {
    fetch(`${environment.apiUrl}/users`, {
      credentials: "include",
    })
      .then((res) => (res.ok ? res.json() : Promise.reject(res)))
      .then(setUsers)
      .catch(() => setError("Failed to fetch users"));
  }, []);
  return (
    <div style={{ maxWidth: 600, margin: "2rem auto" }}>
      <h2>All Users</h2>
      {error && <div style={{ color: "red" }}>{error}</div>}
      <table style={{ width: "100%", borderCollapse: "collapse" }}>
        <thead>
          <tr>
            <th style={{ border: "1px solid #ccc", padding: 8 }}>ID</th>
            <th style={{ border: "1px solid #ccc", padding: 8 }}>Email</th>
            <th style={{ border: "1px solid #ccc", padding: 8 }}>Full Name</th>
            <th style={{ border: "1px solid #ccc", padding: 8 }}>Role ID</th>
          </tr>
        </thead>
        <tbody>
          {users.map((u) => (
            <tr key={u.id}>
              <td style={{ border: "1px solid #ccc", padding: 8 }}>{u.id}</td>
              <td style={{ border: "1px solid #ccc", padding: 8 }}>
                {u.email}
              </td>
              <td style={{ border: "1px solid #ccc", padding: 8 }}>
                {u.full_name}
              </td>
              <td style={{ border: "1px solid #ccc", padding: 8 }}>
                {u.role_id}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

// Modified NavBar
function NavBar() {
  const { user, logout } = useAuth();
  return (
    <nav style={{ padding: "1rem", borderBottom: "1px solid #ccc" }}>
      {user ? (
        <>
          <Link to="/patients" style={{ marginRight: "1rem" }}>
            Patients
          </Link>
          {user.role_id === 1 && (
            <Link to="/users" style={{ marginRight: "1rem" }}>
              Users
            </Link>
          )}
          <button onClick={logout} style={{ marginLeft: "1rem" }}>
            Logout
          </button>
        </>
      ) : null}
    </nav>
  );
}

const API_BASE = environment.apiUrl;

function App() {
  return (
    <AuthProvider>
      <NavBar />
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />
        <Route path="/verify-otp" element={<VerifyOTP />} />
        <Route path="/reset-password" element={<ResetPassword />} />
        <Route
          path="/patients"
          element={
            <PrivateRoute>
              <Patients />
            </PrivateRoute>
          }
        />
        <Route
          path="/users"
          element={
            <PrivateRoute adminOnly={true}>
              <Users />
            </PrivateRoute>
          }
        />
        <Route path="/" element={<Navigate to="/login" />} />
      </Routes>
    </AuthProvider>
  );
}

export default App;
