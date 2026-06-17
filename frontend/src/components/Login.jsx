import { useState } from "react";
import axios from "axios";
import { User, Lock, BarChart3 } from "lucide-react";

// ============================================================
// Login Component
// Handles user authentication and provides access
// to the Employee Performance Management System.
// ============================================================
function Login({ onLogin }) {
  // Stores login credentials and authentication errors.
  const [formData, setFormData] = useState({
    username: "",
    password: "",
  });

  const [error, setError] = useState("");

  // Updates form fields when the user enters credentials.
  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  // Sends login credentials to the backend and
  // stores authentication details on successful login.
  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    try {
      const response = await axios.post(
        "http://127.0.0.1:8000/login",
        formData
      );

      localStorage.setItem("token", response.data.access_token);
      localStorage.setItem("username", response.data.username);
      localStorage.setItem("role", response.data.role);

      onLogin(response.data);
    } catch {
      setError("Invalid username or password");
    }
  };

  // Render login page including branding,
  // authentication form and demo account details.
  return (
    <div className="login-shell">
      <div className="login-wrapper">

        {/* Application branding and dashboard preview */}
        <div className="login-brand-panel">
          <div className="brand-logo-row">
            <div className="brand-logo">
              <BarChart3 size={28} />
            </div>
            <h2>Performance Hub</h2>
          </div>

          <h1>
            Empowering teams. <br />
            Driving performance. <br />
            <span>Building the future.</span>
          </h1>

          <p>
            Track performance, set goals, identify skill gaps, and support
            employee growth from one secure platform.
          </p>

          <div className="mock-dashboard-card">
            <h3>Welcome back, Admin 👋</h3>

            <div className="mock-stats">
              <div>
                <span>Total Employees</span>
                <strong>128</strong>
              </div>

              <div>
                <span>Avg. Rating</span>
                <strong>4.3</strong>
              </div>

              <div>
                <span>Goals Completed</span>
                <strong>76%</strong>
              </div>
            </div>

            <div className="mock-chart">
              <div></div>
            </div>
          </div>
        </div>

        {/* User authentication form */}
        <div className="login-form-panel">
          <div className="login-form-box">
            <h1>Welcome back!</h1>
            <p>Sign in to continue to Performance Hub</p>

            <form onSubmit={handleSubmit}>
              <label>Username</label>

              <div className="login-input-row">
                <User size={20} />
                <input
                  type="text"
                  name="username"
                  placeholder="Enter your username"
                  value={formData.username}
                  onChange={handleChange}
                />
              </div>

              <label>Password</label>

              <div className="login-input-row">
                <Lock size={20} />
                <input
                  type="password"
                  name="password"
                  placeholder="Enter your password"
                  value={formData.password}
                  onChange={handleChange}
                />
              </div>

              {error && <p className="login-error">{error}</p>}

              <button className="signin-btn" type="submit">
                Sign In
              </button>
            </form>

            <div className="demo-login-box">
              <strong>Demo users</strong>
              <p>admin / admin123</p>
              <p>manager / manager123</p>
              <p>employee / employee123</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// Export component for use throughout the application.
export default Login;