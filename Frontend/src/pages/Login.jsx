import { useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../services/api";
import "./Login.css";

function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();

    try {
      const response = await api.post("/auth/login", {
        email,
        password
      });

      const user = response.data.data;

      localStorage.setItem("token", user.token);
      localStorage.setItem("role", user.role);
      localStorage.setItem("user", JSON.stringify(user));

      if (user.role === "student") {
        navigate("/student-dashboard");
      } else if (user.role === "alumni") {
        navigate("/mentor-dashboard");
      } else if (user.role === "collegeAdmin") {
        navigate("/admin/dashboard");
      } else if (user.role === "superadmin") {
        navigate("/superadmin/dashboard");
      }else {
        localStorage.clear();
        alert("Invalid user role.");
      }

    } catch (error) {
      console.log(error.response?.data);
      alert(error.response?.data?.message || "Login failed");
    }
  };

  return (
    <div className="login-page">

      <div className="login-left">
        <h1>SeniorConnect AI</h1>

        <div className="login-intro">
          <span className="login-tagline">YOUR CAREER. YOUR COMMUNITY.</span>
          <h2>Connect.<br />Learn.<br />Grow.</h2>

          <p>
            Connect with your college alumni,
            get career guidance, and prepare
            confidently for your dream job.
          </p>
        </div>

        <p className="login-footer">
          Empowering students through alumni connections.
        </p>
      </div>

      <div className="login-right">
        <div className="login-card">

          <div className="login-icon">SC</div>

          <h2>Welcome Back!</h2>

          <p className="login-subtitle">
            Sign in to continue your journey.
          </p>

          <form onSubmit={handleLogin}>

            <label htmlFor="email">Email Address</label>

            <input
              id="email"
              type="email"
              placeholder="Enter your email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />

            <label htmlFor="password">Password</label>

            <input
              id="password"
              type="password"
              placeholder="Enter your password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />

            <button className="login-button" type="submit">
              Login to Account
            </button>

            <p className="register-text">
              Don't have an account?{" "}

              <button
                className="register-button"
                type="button"
                onClick={() => navigate("/register")}
              >
                Register
              </button>
            </p>

            <p className="register-text">
              Are you a college representative?{" "}

              <button
                className="register-button"
                type="button"
                onClick={() => navigate("/register-college")}
              >
                Register Your College
              </button>
            </p>

          </form>
        </div>
      </div>

    </div>
  );
}

export default Login;