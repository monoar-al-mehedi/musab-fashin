import { useState } from "react";
import { Link } from "react-router-dom";
import "../styles/pages/ForgotPassword.css";

function ForgotPassword() {
  const [email, setEmail] = useState("");

  function handleSubmit(e) {
    e.preventDefault();
    // TODO: integrate password recovery flow
    alert(`If ${email} is registered, a recovery email will be sent.`);
  }

  return (
    <section className="forgot-password-page">
      <div className="forgot-password-card">
        <div className="forgot-password-header">
          <small>Password Reset</small>
          <h1>Forgot your password?</h1>
          <p>
            Enter the email address associated with your account and we’ll send
            you instructions to reset your password.
          </p>
        </div>

        <form className="forgot-password-form" onSubmit={handleSubmit}>
          <label htmlFor="reset-email">Email Address</label>
          <input
            id="reset-email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
            autoComplete="email"
            required
          />

          <button type="submit" className="forgot-password-submit">
            Send Reset Link
          </button>
        </form>

        <div className="forgot-password-footer">
          <p>
            Remembered your password?{" "}
            <Link to="/login" className="forgot-password-link">
              Back to Login
            </Link>
          </p>
        </div>
      </div>
    </section>
  );
}

export default ForgotPassword;
