import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Mail, Lock, Eye, EyeOff, KeyRound } from "lucide-react";
import AuthShell from "../components/AuthShell";
import { customerAuthApi } from "../utils/customerAuth";

function ForgotPassword() {
  const navigate = useNavigate();
  const [step, setStep] = useState("email");
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [resending, setResending] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  async function sendCode(targetEmail) {
    return customerAuthApi.forgotPassword(targetEmail);
  }

  async function handleSendCode(e) {
    e.preventDefault();
    setError("");
    setMessage("");
    setSubmitting(true);

    try {
      await sendCode(email.trim());
      setStep("reset");
      setMessage(`A verification code was sent to ${email.trim()}.`);
    } catch (err) {
      setError(err.message || "Failed to send verification code");
    } finally {
      setSubmitting(false);
    }
  }

  async function handleResend() {
    setError("");
    setMessage("");
    setResending(true);

    try {
      await sendCode(email.trim());
      setMessage("A new verification code was sent.");
    } catch (err) {
      setError(err.message || "Failed to resend code");
    } finally {
      setResending(false);
    }
  }

  async function handleResetPassword(e) {
    e.preventDefault();
    setError("");
    setMessage("");

    if (password !== confirmPassword) {
      setError("Passwords do not match");
      return;
    }

    setSubmitting(true);

    try {
      const result = await customerAuthApi.resetPassword({
        email: email.trim(),
        code: code.trim(),
        password,
      });
      setMessage(result.message || "Password updated.");
      setTimeout(() => navigate("/login", { replace: true }), 900);
    } catch (err) {
      setError(err.message || "Failed to reset password");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <AuthShell cardClassName={step === "reset" ? "login-card--signup" : ""}>
      <div className="login-header">
        <h1>{step === "email" ? "Forgot password" : "Reset password"}</h1>
        <p>
          {step === "email"
            ? "Enter your email to receive a verification code"
            : "Enter the code from your email and choose a new password"}
        </p>
      </div>

      {step === "email" ? (
        <form className="login-form" onSubmit={handleSendCode}>
          {error ? <p className="field-error">{error}</p> : null}
          <div className="input-wrapper">
            <Mail size={16} className="input-icon" />
            <input
              id="reset-email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Email address"
              autoComplete="email"
              required
            />
          </div>

          <button type="submit" className="login-btn" disabled={submitting}>
            {submitting ? "Sending..." : "Send reset code"}
          </button>

          <p className="signup-prompt">
            Remembered your password? <Link to="/login">Login</Link>
          </p>
        </form>
      ) : (
        <form className="login-form" onSubmit={handleResetPassword}>
          {error ? <p className="field-error">{error}</p> : null}
          {message ? <p className="auth-success">{message}</p> : null}

          <div className="input-wrapper">
            <KeyRound size={16} className="input-icon" />
            <input
              id="reset-code"
              className="login-code-input"
              type="text"
              inputMode="numeric"
              pattern="\d{6}"
              maxLength={6}
              value={code}
              onChange={(e) => setCode(e.target.value.replace(/\D/g, "").slice(0, 6))}
              placeholder="6-digit code"
              autoComplete="one-time-code"
              required
            />
          </div>

          <div className="input-wrapper">
            <Lock size={16} className="input-icon" />
            <input
              id="new-password"
              type={showPassword ? "text" : "password"}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="New password"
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

          <div className="input-wrapper">
            <Lock size={16} className="input-icon" />
            <input
              id="confirm-new-password"
              type={showPassword ? "text" : "password"}
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="Confirm new password"
              autoComplete="new-password"
              minLength={8}
              required
            />
          </div>

          <button type="submit" className="login-btn" disabled={submitting}>
            {submitting ? "Updating..." : "Reset password"}
          </button>

          <button
            type="button"
            className="login-resend-btn"
            onClick={handleResend}
            disabled={resending}
          >
            {resending ? "Resending..." : "Resend code"}
          </button>

          <p className="signup-prompt">
            Wrong email?{" "}
            <button
              type="button"
              className="login-text-btn"
              onClick={() => {
                setStep("email");
                setCode("");
                setPassword("");
                setConfirmPassword("");
                setError("");
                setMessage("");
              }}
            >
              Change email
            </button>
          </p>
        </form>
      )}
    </AuthShell>
  );
}

export default ForgotPassword;
