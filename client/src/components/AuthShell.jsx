import { Link } from "react-router-dom";
import "../styles/pages/Login.css";

function AuthShell({ children, cardClassName = "" }) {
  return (
    <section className="login-page">
      <div className="login-stage">
        <div className={`login-card is-visible ${cardClassName}`.trim()}>
          {children}
        </div>
      </div>
      <Link to="/" className="login-home-link">
        Back to store
      </Link>
    </section>
  );
}

export default AuthShell;
