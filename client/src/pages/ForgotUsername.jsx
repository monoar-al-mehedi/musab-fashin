import { useState } from "react";
import { Link } from "react-router-dom";
import "../styles/pages/ForgotUsername.css";

function ForgotUsername() {
  const [email, setEmail] = useState("");

  function handleSubmit(e) {
    e.preventDefault();
    // TODO: integrate username recovery flow
    alert(
      `If ${email} is registered, we will send your username to that email.`,
    );
  }

  return (
    <section className="forgot-username-page">
      <div className="forgot-username-card">
        <div className="forgot-username-header">
          <small>Account Recovery</small>
          <h1>Forgot your username?</h1>
          <p>
            Enter your email address and we’ll send a reminder with your account
            username.
          </p>
        </div>

        <form className="forgot-username-form" onSubmit={handleSubmit}>
          <label htmlFor="username-email">Email Address</label>
          <input
            id="username-email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
            autoComplete="email"
            required
          />

          <button type="submit" className="forgot-username-submit">
            Send Username Reminder
          </button>
        </form>

        <div className="forgot-username-footer">
          <p>
            Remembered your username?{" "}
            <Link to="/login" className="forgot-username-link">
              Back to Login
            </Link>
          </p>
        </div>
      </div>
    </section>
  );
}

export default ForgotUsername;
