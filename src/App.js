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
import {
  HomeIcon,
  UsersIcon,
  UserIcon,
  ClipboardIcon,
  Bars3Icon,
  ChevronDoubleLeftIcon,
  ChevronDoubleRightIcon,
  BuildingOffice2Icon,
} from "@heroicons/react/24/outline";
import Layout from "./Layout";
import Patients from "./Patients";
import { getOrCreateDeviceId } from "./utils";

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

const CenteredPage = ({ children }) => (
  <div
    style={{
      minHeight: "100vh",
      width: "100vw",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
    }}
  >
    {children}
  </div>
);

const Login = () => {
  const [form, setForm] = useState({ email: "", password: "" });
  const [error, setError] = useState("");
  const [resendStatus, setResendStatus] = useState("");
  const navigate = useNavigate();
  const { setUser } = useAuth();

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setResendStatus("");
    try {
      const deviceId = getOrCreateDeviceId();
      const res = await fetch(`${environment.apiUrl}/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...form, deviceId }),
      });
      if (res.ok) {
        const data = await res.json();
        if (data && (data.otp_required || data.otpRequired)) {
          console.log("Redirecting to OTP page...", form.email);
          navigate("/verify-otp", { state: { email: form.email } });
          return;
        }
        if (data && data.access_token) {
          setToken(data.access_token);
          const meRes = await fetch(`${environment.apiUrl}/me`, {
            headers: {
              Authorization: `Bearer ${getToken()}`,
            },
          });
          if (meRes.ok) {
            const userData = await meRes.json();
            setUser(userData);
          }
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
    <CenteredPage>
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
          {error && (
            <div className="auth-error">
              {error}
              {error === "Account not verified. Please check your email." && (
                <div className="mt-2 text-xs">
                  <button
                    type="button"
                    className="text-blue-600 underline hover:text-blue-800 ml-1"
                    onClick={async () => {
                      setResendStatus("");
                      try {
                        const res = await fetch(
                          `${environment.apiUrl}/auth/resend-verification`,
                          {
                            method: "POST",
                            headers: { "Content-Type": "application/json" },
                            body: JSON.stringify({ email: form.email }),
                          }
                        );
                        if (res.ok) {
                          setResendStatus("Verification email sent!");
                        } else {
                          setResendStatus("Failed to send verification email.");
                        }
                      } catch {
                        setResendStatus("Failed to send verification email.");
                      }
                    }}
                  >
                    Resend verification email
                  </button>
                  {resendStatus && (
                    <div className="text-green-600 mt-1">{resendStatus}</div>
                  )}
                </div>
              )}
            </div>
          )}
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
    </CenteredPage>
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
        setSuccess(
          "Registration successful! Please check your email to verify your account."
        );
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
    <CenteredPage>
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
    </CenteredPage>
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
    <CenteredPage>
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
    </CenteredPage>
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
  const [resendMsg, setResendMsg] = useState("");
  const navigate = useNavigate();
  const { setUser } = useAuth();

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");
    try {
      const deviceId = getOrCreateDeviceId();
      const res = await fetch(`${environment.apiUrl}/auth/verify-otp`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...form, deviceId }),
      });
      if (res.ok) {
        const data = await res.json();
        if (data && data.access_token) {
          setToken(data.access_token);
        }
        const meRes = await fetch(`${environment.apiUrl}/me`, {
          headers: {
            Authorization: `Bearer ${getToken()}`,
          },
        });
        if (meRes.ok) {
          const userData = await meRes.json();
          setUser(userData);
        }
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

  const handleResend = async () => {
    setResendMsg("");
    setError("");
    try {
      const res = await fetch(`${environment.apiUrl}/auth/resend-otp`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: form.email }),
      });
      if (res.ok) {
        setResendMsg("OTP sent! Check your email.");
      } else {
        const data = await res.json();
        setResendMsg(
          data.detail ? JSON.stringify(data.detail) : "Failed to resend OTP"
        );
      }
    } catch (err) {
      setResendMsg("Network error");
    }
  };

  return (
    <CenteredPage>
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
            <input type="hidden" name="email" value={form.email} />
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
            <div className="mt-4 text-center text-sm">
              Didn&apos;t receive code?{" "}
              <button
                type="button"
                className="text-blue-600 underline hover:text-blue-800"
                onClick={handleResend}
              >
                Resend
              </button>
            </div>
            {resendMsg && (
              <div className="text-green-600 text-sm mt-2">{resendMsg}</div>
            )}
          </form>
        )}
      </AuthCard>
    </CenteredPage>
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
        setSuccess("Password reset successful!");
      } else {
        const data = await res.json();
        setError(data.detail ? JSON.stringify(data.detail) : "Reset failed");
      }
    } catch (err) {
      setError("Network error");
    }
  };
  return (
    <CenteredPage>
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
            <div className="auth-success">
              {success} You can now{" "}
              <Link
                to="/login"
                className="text-blue-600 underline hover:text-blue-800"
              >
                login
              </Link>
              .
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="auth-card-form">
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
    </CenteredPage>
  );
};

// Helper to set and get token
function setToken(token) {
  localStorage.setItem("token", token);
}
function getToken() {
  return localStorage.getItem("token");
}

// Auth context for global state
const AuthContext = React.createContext();

function AuthProvider({ children }) {
  const [user, setUser] = React.useState(null);
  const [loading, setLoading] = React.useState(true);

  useEffect(() => {
    const token = getToken();
    if (!token) {
      setLoading(false);
      return;
    }
    fetch(`${environment.apiUrl}/me`, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        setUser(data);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  const logout = () => {
    localStorage.removeItem("token");
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, setUser, loading, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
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

// Users page (admin only)
const Users = () => {
  const [users, setUsers] = React.useState([]);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState("");
  const [search, setSearch] = React.useState("");
  React.useEffect(() => {
    fetch(`${environment.apiUrl}/users`, {
      headers: { Authorization: `Bearer ${getToken()}` },
    })
      .then((res) => (res.ok ? res.json() : Promise.reject(res)))
      .then((data) => {
        setUsers(data);
        setLoading(false);
      })
      .catch(() => {
        setError("Failed to load users");
        setLoading(false);
      });
  }, []);
  // Filter users by search
  const filteredUsers = users.filter(
    (u) =>
      u.full_name?.toLowerCase().includes(search.toLowerCase()) ||
      u.email?.toLowerCase().includes(search.toLowerCase())
  );
  return (
    <div className="w-full flex flex-col items-center justify-center">
      <h2 className="text-3xl font-extrabold text-slate-800 mb-8 tracking-tight">
        Users
      </h2>
      <div className="w-full max-w-6xl mx-auto bg-white rounded-xl shadow p-6 mb-8">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between mb-6 gap-4">
          <div className="text-2xl font-bold text-slate-800 mb-2 md:mb-0">
            Users
          </div>
          <input
            type="text"
            placeholder="Search by name or email..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full md:w-72 border border-slate-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-400 bg-slate-50"
          />
        </div>
        {loading ? (
          <div>Loading...</div>
        ) : error ? (
          <div className="text-red-500">{error}</div>
        ) : (
          <div className="overflow-x-auto rounded-xl">
            <table className="min-w-full text-sm">
              <thead>
                <tr className="bg-slate-100 text-slate-700">
                  <th className="px-4 py-3 text-left font-semibold">
                    Full Name
                  </th>
                  <th className="px-4 py-3 text-left font-semibold">Email</th>
                  <th className="px-4 py-3 text-left font-semibold">Role</th>
                  <th className="px-4 py-3 text-left font-semibold">Company</th>
                  <th className="px-4 py-3 text-left font-semibold">Active</th>
                  <th className="px-4 py-3 text-left font-semibold">
                    Created At
                  </th>
                </tr>
              </thead>
              <tbody>
                {filteredUsers.map((u, idx) => (
                  <tr
                    key={u.id}
                    className={`border-b last:border-0 transition-colors ${
                      idx % 2 === 0 ? "bg-white" : "bg-gray-50"
                    } hover:bg-blue-50`}
                  >
                    <td className="px-4 py-3 font-medium text-slate-900 whitespace-nowrap">
                      {u.full_name}
                    </td>
                    <td className="px-4 py-3 text-slate-700 whitespace-nowrap">
                      {u.email}
                    </td>
                    <td className="px-4 py-3 text-slate-700 whitespace-nowrap">
                      {u.role_name || u.role_id}
                    </td>
                    <td className="px-4 py-3 text-slate-700 whitespace-nowrap">
                      {u.company_name || u.company_id}
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`px-2 py-1 rounded-full text-xs font-medium ${
                          u.is_active
                            ? "bg-green-100 text-green-700"
                            : "bg-gray-200 text-gray-600"
                        }`}
                      >
                        {u.is_active ? "Active" : "Inactive"}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-slate-500 whitespace-nowrap">
                      {u.created_at}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

// Companies page (admin only)
const Companies = () => {
  const [companies, setCompanies] = React.useState([]);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState("");
  const [search, setSearch] = React.useState("");
  React.useEffect(() => {
    fetch(`${environment.apiUrl}/companies`, {
      headers: { Authorization: `Bearer ${getToken()}` },
    })
      .then((res) => (res.ok ? res.json() : Promise.reject(res)))
      .then((data) => {
        setCompanies(data);
        setLoading(false);
      })
      .catch(() => {
        setError("Failed to load companies");
        setLoading(false);
      });
  }, []);
  // Filter companies by search
  const filteredCompanies = companies.filter(
    (c) =>
      c.name?.toLowerCase().includes(search.toLowerCase()) ||
      c.industry?.toLowerCase().includes(search.toLowerCase()) ||
      c.address?.toLowerCase().includes(search.toLowerCase())
  );
  return (
    <div className="w-full flex flex-col items-center justify-center">
      <h2 className="text-3xl font-extrabold text-slate-800 mb-8 tracking-tight">
        Companies
      </h2>
      <div className="w-full max-w-6xl mx-auto bg-white rounded-xl shadow p-6 mb-8">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between mb-6 gap-4">
          <div className="text-2xl font-bold text-slate-800 mb-2 md:mb-0">
            Companies
          </div>
          <input
            type="text"
            placeholder="Search by name, industry, or address..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full md:w-72 border border-slate-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-400 bg-slate-50"
          />
        </div>
        {loading ? (
          <div>Loading...</div>
        ) : error ? (
          <div className="text-red-500">{error}</div>
        ) : (
          <div className="overflow-x-auto rounded-xl">
            <table className="min-w-full text-sm">
              <thead>
                <tr className="bg-slate-100 text-slate-700">
                  <th className="px-4 py-3 text-left font-semibold">Name</th>
                  <th className="px-4 py-3 text-left font-semibold">
                    Industry
                  </th>
                  <th className="px-4 py-3 text-left font-semibold">Address</th>
                  <th className="px-4 py-3 text-left font-semibold">
                    Created At
                  </th>
                </tr>
              </thead>
              <tbody>
                {filteredCompanies.map((c, idx) => (
                  <tr
                    key={c.id}
                    className={`border-b last:border-0 transition-colors ${
                      idx % 2 === 0 ? "bg-white" : "bg-gray-50"
                    } hover:bg-blue-50`}
                  >
                    <td className="px-4 py-3 font-medium text-slate-900 whitespace-nowrap">
                      {c.name}
                    </td>
                    <td className="px-4 py-3 text-slate-700 whitespace-nowrap">
                      {c.industry}
                    </td>
                    <td className="px-4 py-3 text-slate-700 whitespace-nowrap">
                      {c.address}
                    </td>
                    <td className="px-4 py-3 text-slate-500 whitespace-nowrap">
                      {c.created_at}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

// Modified NavBar
function NavBar() {
  const { user } = useAuth();
  return (
    <nav
      style={{
        width: "100vw",
        minWidth: 370,
        height: 60,
        borderBottom: "1px solid #ccc",
        background: "transparent",
        display: "flex",
        alignItems: "center",
        justifyContent: "flex-end",
        padding: "0 2.5rem",
      }}
    >
      {user && user.role_id === 1 && (
        <Link
          to="/users"
          style={{ marginRight: 24, fontWeight: 500, fontSize: 15 }}
        >
          Users
        </Link>
      )}
    </nav>
  );
}

const SIDEBAR_WIDTH = 220;

const Dashboard = () => (
  <div className="w-full flex flex-col items-center justify-center">
    <h2 className="text-2xl font-bold text-center mb-8">Dashboard</h2>
    <div className="text-lg text-slate-700">
      Welcome to the Noted dashboard!
    </div>
  </div>
);

// Add Profile page
const Profile = () => {
  const [user, setUser] = React.useState(null);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState("");
  const navigate = useNavigate();
  React.useEffect(() => {
    fetch(`${environment.apiUrl}/me`, {
      headers: { Authorization: `Bearer ${getToken()}` },
    })
      .then((res) => (res.ok ? res.json() : Promise.reject(res)))
      .then((data) => {
        setUser(data);
        setLoading(false);
      })
      .catch(() => {
        setError("Failed to load profile");
        setLoading(false);
      });
  }, []);
  return (
    <div className="w-full flex flex-col items-center justify-center">
      <h2 className="text-3xl font-extrabold text-slate-800 mb-8 tracking-tight">
        Profile
      </h2>
      <div className="w-full max-w-xl mx-auto bg-white rounded-xl shadow p-6 mb-8">
        {loading ? (
          <div>Loading...</div>
        ) : error ? (
          <div className="text-red-500">{error}</div>
        ) : user ? (
          <div className="space-y-6">
            <div className="flex items-center space-x-4">
              <div className="w-16 h-16 rounded-full bg-blue-100 flex items-center justify-center text-2xl font-bold text-blue-700">
                {user.full_name
                  ? user.full_name
                      .split(" ")
                      .map((n) => n[0])
                      .join("")
                  : "U"}
              </div>
              <div>
                <div className="text-xl font-semibold text-slate-800">
                  {user.full_name}
                </div>
                <div className="text-slate-500">{user.email}</div>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <div className="text-slate-500 text-sm">Role</div>
                <div className="font-medium text-slate-700">
                  {user.role_name || "N/A"}
                </div>
              </div>
              <div>
                <div className="text-slate-500 text-sm">Company</div>
                <div className="font-medium text-slate-700">
                  {user.company_name || "N/A"}
                </div>
              </div>
              <div>
                <div className="text-slate-500 text-sm">Active</div>
                <span
                  className={`px-2 py-1 rounded-full text-xs font-medium ${
                    user.is_active
                      ? "bg-green-100 text-green-700"
                      : "bg-gray-200 text-gray-600"
                  }`}
                >
                  {user.is_active ? "Active" : "Inactive"}
                </span>
              </div>
              <div>
                <div className="text-slate-500 text-sm">Password</div>
                <div className="flex items-center gap-2">
                  <span className="font-medium text-slate-700">********</span>
                  <button
                    className="text-blue-600 text-xs underline hover:text-blue-800 focus:outline-none"
                    onClick={() => navigate("/forgot-password")}
                    type="button"
                  >
                    Forgot password?
                  </button>
                </div>
              </div>
            </div>
          </div>
        ) : null}
      </div>
    </div>
  );
};

const VerifyEmail = () => {
  const [status, setStatus] = React.useState("loading");
  const [message, setMessage] = React.useState("");
  const location = useLocation();
  React.useEffect(() => {
    const params = new URLSearchParams(location.search);
    const token = params.get("token");
    if (!token) {
      setStatus("error");
      setMessage("No verification token provided.");
      return;
    }
    fetch(
      `https://noteddevapi.objectif.solutions/api/v1/auth/verify-email?token=${encodeURIComponent(
        token
      )}`
    )
      .then((res) => res.json().then((data) => ({ ok: res.ok, data })))
      .then(({ ok, data }) => {
        if (ok) {
          setStatus("success");
          setMessage(
            "Your email has been successfully verified! You can now log in."
          );
        } else {
          setStatus("error");
          setMessage(data.detail || "Verification failed.");
        }
      })
      .catch(() => {
        setStatus("error");
        setMessage("Verification failed.");
      });
  }, [location.search]);
  return (
    <CenteredPage>
      <div className="bg-white rounded-xl shadow p-8 max-w-md w-full flex flex-col items-center">
        <h2 className="text-2xl font-bold mb-4">Verify Email</h2>
        {status === "loading" ? (
          <div>Verifying...</div>
        ) : status === "success" ? (
          <div className="text-green-600 font-semibold mb-2">{message}</div>
        ) : (
          <div className="text-red-500 font-semibold mb-2">{message}</div>
        )}
        <Link to="/login" className="mt-4 text-blue-600 underline">
          Go to Login
        </Link>
      </div>
    </CenteredPage>
  );
};

function App() {
  return (
    <AuthProvider>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />
        <Route path="/verify-otp" element={<VerifyOTP />} />
        <Route path="/reset-password" element={<ResetPassword />} />
        <Route path="/verify-email" element={<VerifyEmail />} />
        <Route
          path="/dashboard"
          element={
            <PrivateRoute>
              <Layout pageTitle="Dashboard">
                <Dashboard />
              </Layout>
            </PrivateRoute>
          }
        />
        <Route
          path="/patients"
          element={
            <PrivateRoute>
              <Layout pageTitle="Patients">
                <Patients />
              </Layout>
            </PrivateRoute>
          }
        />
        <Route
          path="/users"
          element={
            <PrivateRoute>
              <Layout pageTitle="Users">
                <Users />
              </Layout>
            </PrivateRoute>
          }
        />
        <Route
          path="/companies"
          element={
            <PrivateRoute adminOnly>
              <Layout pageTitle="Companies">
                <Companies />
              </Layout>
            </PrivateRoute>
          }
        />
        <Route
          path="/reports"
          element={
            <PrivateRoute>
              <Layout pageTitle="Reports">
                <div className="w-full flex flex-col items-center justify-center">
                  <h2 className="text-2xl font-bold text-center mb-8">
                    Reports
                  </h2>
                  <div className="text-lg text-slate-700">
                    Reports content goes here.
                  </div>
                </div>
              </Layout>
            </PrivateRoute>
          }
        />
        <Route
          path="/profile"
          element={
            <PrivateRoute>
              <Layout pageTitle="Profile">
                <Profile />
              </Layout>
            </PrivateRoute>
          }
        />
        <Route path="/" element={<Navigate to="/dashboard" />} />
      </Routes>
    </AuthProvider>
  );
}

export default App;
