import "../styles/pages/Contact.css";

function Contact() {
  return (
    <section className="contact-page">
      <div className="contact-hero">
        <div className="contact-intro">
          <small>Get in touch</small>
          <h1>Let us help you find the perfect look.</h1>
          <p>
            Whether you have a question about orders, styling advice, or our
            latest collection, our team is ready to support you. Send us a
            message and we’ll reply within one business day.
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
              <span>Phone</span>
              <a href="tel:+1234567890">+1 (234) 567-890</a>
            </li>
            <li>
              <span>Email</span>
              <a href="mailto:hello@musabfashion.com">hello@musabfashion.com</a>
            </li>
            <li>
              <span>Address</span>
              <p>123 Fashion Avenue, Style City, CA 90210</p>
            </li>
          </ul>
        </div>
      </div>

      <form className="contact-form" onSubmit={(e) => e.preventDefault()}>
        <div className="form-group">
          <label htmlFor="contact-name">Name</label>
          <input id="contact-name" type="text" placeholder="Your name" />
        </div>
        <div className="form-group">
          <label htmlFor="contact-email">Email</label>
          <input
            id="contact-email"
            type="email"
            placeholder="you@example.com"
          />
        </div>
        <div className="form-group full-width">
          <label htmlFor="contact-subject">Subject</label>
          <input
            id="contact-subject"
            type="text"
            placeholder="How can we help?"
          />
        </div>
        <div className="form-group full-width">
          <label htmlFor="contact-message">Message</label>
          <textarea
            id="contact-message"
            placeholder="Write your message here..."
          ></textarea>
        </div>
        <button type="submit" className="contact-submit">
          Send Message
        </button>
        <div className="contact-footer">
          <strong>Hours:</strong> Mon–Fri, 9am–6pm PST · Response time typically
          within 24 hours.
        </div>
      </form>
    </section>
  );
}

export default Contact;
