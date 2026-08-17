import { useState } from "react";
import { Link, Navigate, useLocation, useNavigate } from "react-router-dom";
import { User, Lock, Eye, EyeOff, Mail, UserCircle } from "lucide-react";
import AuthShell from "../components/AuthShell";
import { useAuth } from "../context/AuthContext";

function Registration() {
  const { user, register } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const from = location.state?.from || "/profile";
  const fromCheckout = Boolean(location.state?.checkout);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    username: "",
    password: "",
    confirmPassword: "",
    email: "",
  });

  if (user) {
    return <Navigate to={from} replace />;
  }

  function handleChange(e) {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    setErrors((prev) => ({ ...prev, [name]: "" }));
  }

  function validate() {
    const newErrors = {};

    if (!formData.name.trim()) newErrors.name = "Name is required";
    if (!formData.username.trim()) newErrors.username = "Username is required";

    if (!formData.email.trim()) {
      newErrors.email = "Email is required";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      newErrors.email = "Enter a valid email";
    }

    if (!formData.password) {
      newErrors.password = "Password is required";
    } else if (formData.password.length < 8) {
      newErrors.password = "Minimum 8 characters";
    }

    if (!formData.confirmPassword) {
      newErrors.confirmPassword = "Confirm your password";
    } else if (formData.password !== formData.confirmPassword) {
      newErrors.confirmPassword = "Passwords do not match";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (!validate()) return;
    setSubmitting(true);

    try {
      await register({
        name: formData.name.trim(),
        username: formData.username.trim(),
        email: formData.email.trim(),
        password: formData.password,
      });
      navigate(from, { replace: true });
    } catch (err) {
      setErrors((prev) => ({ ...prev, email: err.message || "Sign up failed" }));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <AuthShell cardClassName="login-card--signup">
      <div className="login-header">
        <h1>Sign up</h1>
        <p>
          {fromCheckout
            ? "Create an account to complete checkout"
            : "Create your Musab Fashion account"}
        </p>
      </div>

      <form className="login-form" onSubmit={handleSubmit} noValidate>
        <div className="input-wrapper">
          <UserCircle size={16} className="input-icon" />
          <input
            id="name"
            type="text"
            name="name"
            value={formData.name}
            onChange={handleChange}
            placeholder="Full name"
            autoComplete="name"
            required
          />
        </div>
        {errors.name ? <span className="field-error">{errors.name}</span> : null}

        <div className="input-wrapper">
          <User size={16} className="input-icon" />
          <input
            id="reg-username"
            type="text"
            name="username"
            value={formData.username}
            onChange={handleChange}
            placeholder="Username"
            autoComplete="username"
            required
          />
        </div>
        {errors.username ? <span className="field-error">{errors.username}</span> : null}

        <div className="input-wrapper">
          <Mail size={16} className="input-icon" />
          <input
            id="reg-email"
            type="email"
            name="email"
            value={formData.email}
            onChange={handleChange}
            placeholder="Email address"
            autoComplete="email"
            required
          />
        </div>
        {errors.email ? <span className="field-error">{errors.email}</span> : null}

        <div className="input-wrapper">
          <Lock size={16} className="input-icon" />
          <input
            id="reg-password"
            type={showPassword ? "text" : "password"}
            name="password"
            value={formData.password}
            onChange={handleChange}
            placeholder="Password"
            autoComplete="new-password"
            minLength={8}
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
        {errors.password ? <span className="field-error">{errors.password}</span> : null}

        <div className="input-wrapper">
          <Lock size={16} className="input-icon" />
          <input
            id="confirm-password"
            type={showConfirmPassword ? "text" : "password"}
            name="confirmPassword"
            value={formData.confirmPassword}
            onChange={handleChange}
            placeholder="Confirm password"
            autoComplete="new-password"
            required
          />
          <button
            type="button"
            className="toggle-password"
            onClick={() => setShowConfirmPassword((prev) => !prev)}
            aria-label={
              showConfirmPassword ? "Hide password" : "Show password"
            }
          >
            {showConfirmPassword ? <EyeOff size={16} /> : <Eye size={16} />}
          </button>
        </div>
        {errors.confirmPassword ? (
          <span className="field-error">{errors.confirmPassword}</span>
        ) : null}

        <button type="submit" className="login-btn" disabled={submitting}>
          {submitting ? "Creating..." : "Sign up"}
        </button>

        <p className="signup-prompt">
          Already have an account?{" "}
          <Link to="/login" state={location.state}>
            Login
          </Link>
        </p>
      </form>
    </AuthShell>
  );
}

export default Registration;
