import { useState } from "react";
import { Link, Navigate, useLocation, useNavigate } from "react-router-dom";
import { User, Lock, Eye, EyeOff } from "lucide-react";
import AuthShell from "../components/AuthShell";
import { useAuth } from "../context/AuthContext";

function Login() {
  const { user, login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const from = location.state?.from || "/profile";
  const fromCheckout = Boolean(location.state?.checkout);

  if (user) {
    return <Navigate to={from} replace />;
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setSubmitting(true);

    try {
      await login(email.trim(), password);
      navigate(from, { replace: true });
    } catch (err) {
      setError(err.message || "Login failed");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <AuthShell>
      <div className="login-header">
        <h1>Login</h1>
        <p>
          {fromCheckout
            ? "Sign in to complete checkout"
            : "Sign in to your account"}
        </p>
      </div>

      <form className="login-form" onSubmit={handleSubmit}>
        {error ? <p className="field-error">{error}</p> : null}

        <div className="input-wrapper">
          <User size={16} className="input-icon" />
          <input
            id="email"
            type="text"
            name="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Email or username"
            autoComplete="username"
            required
          />
        </div>

        <div className="input-wrapper">
          <Lock size={16} className="input-icon" />
          <input
            id="password"
            type={showPassword ? "text" : "password"}
            name="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Password"
            autoComplete="current-password"
            required
          />
          <button
            type="button"
            className="toggle-password"
            onClick={() => setShowPassword((prev) => !prev)}
            aria-label={showPassword ? "Hide password" : "Show password"}
          >
            {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
          </button>
        </div>

        <div className="login-row">
          <label className="login-remember">
            <input
              type="checkbox"
              checked={rememberMe}
              onChange={(e) => setRememberMe(e.target.checked)}
            />
            <span className="login-switch" aria-hidden="true" />
            Remember me
          </label>
          <Link to="/forgot-password" className="login-forgot">
            Forgot password?
          </Link>
        </div>

        <button type="submit" className="login-btn" disabled={submitting}>
          {submitting ? "Signing in..." : "Sign in"}
        </button>

        <p className="signup-prompt">
          Don&apos;t have an account?{" "}
          <Link to="/register" state={location.state}>
            Sign up
          </Link>
        </p>
      </form>
    </AuthShell>
  );
}

export default Login;
