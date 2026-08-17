import {
  CONTACT_ADDRESS,
  CONTACT_EMAIL,
  CONTACT_HOURS,
  PHONE_DISPLAY,
  WHATSAPP_NUMBER,
  getWhatsAppLink,
} from "../constants/contact";
import WhatsAppIcon from "../components/WhatsAppIcon";
import "../styles/pages/Contact.css";

function Contact() {
  function handleSubmit(event) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const name = String(form.get("name") || "").trim();
    const email = String(form.get("email") || "").trim();
    const subject = String(form.get("subject") || "").trim();
    const message = String(form.get("message") || "").trim();

    const lines = [
      "Assalamu alaikum, I want to contact Musab Fashion.",
      name ? `Name: ${name}` : null,
      email ? `Email: ${email}` : null,
      subject ? `Subject: ${subject}` : null,
      message ? `\n${message}` : null,
    ].filter(Boolean);

    window.open(getWhatsAppLink(lines.join("\n")), "_blank", "noopener,noreferrer");
  }

  return (
    <section className="contact-page">
      <div className="contact-hero">
        <div className="contact-intro">
          <small>Get in touch</small>
          <h1>Let us help you find the perfect look.</h1>
          <p>
            Whether you have a question about orders, styling advice, or our
            latest collection, message us on WhatsApp. We typically reply during
            business hours.
          </p>
        </div>

        <div className="contact-card">
          <div className="contact-card-title">Customer Care</div>
          <p>
            Reach out directly for fast answers, order updates, and styling
            support.
          </p>

          <ul className="contact-details">
            <li>
              <span>WhatsApp</span>
              <a
                href={getWhatsAppLink()}
                target="_blank"
                rel="noopener noreferrer"
              >
                {PHONE_DISPLAY}
              </a>
            </li>
            <li>
              <span>Phone</span>
              <a href={`tel:+${WHATSAPP_NUMBER}`}>{PHONE_DISPLAY}</a>
            </li>
            <li>
              <span>Email</span>
              <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>
            </li>
            <li>
              <span>Address</span>
              <p>{CONTACT_ADDRESS}</p>
            </li>
          </ul>

          <a
            className="contact-whatsapp-btn"
            href={getWhatsAppLink()}
            target="_blank"
            rel="noopener noreferrer"
          >
            <WhatsAppIcon size={18} />
            Chat on WhatsApp
          </a>
        </div>
      </div>

      <form className="contact-form" onSubmit={handleSubmit}>
        <div className="form-group">
          <label htmlFor="contact-name">Name</label>
          <input
            id="contact-name"
            name="name"
            type="text"
            placeholder="Your name"
            required
          />
        </div>
        <div className="form-group">
          <label htmlFor="contact-email">Email</label>
          <input
            id="contact-email"
            name="email"
            type="email"
            placeholder="you@example.com"
          />
        </div>
        <div className="form-group full-width">
          <label htmlFor="contact-subject">Subject</label>
          <input
            id="contact-subject"
            name="subject"
            type="text"
            placeholder="How can we help?"
          />
        </div>
        <div className="form-group full-width">
          <label htmlFor="contact-message">Message</label>
          <textarea
            id="contact-message"
            name="message"
            placeholder="Write your message here..."
            required
          />
        </div>
        <button type="submit" className="contact-submit">
          Send on WhatsApp
        </button>
        <div className="contact-footer">
          <strong>Hours:</strong> {CONTACT_HOURS} · Replies usually within a few
          hours.
        </div>
      </form>
    </section>
  );
}

export default Contact;
