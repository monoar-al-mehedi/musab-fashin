import { getWhatsAppLink } from "../constants/contact";
import WhatsAppIcon from "./WhatsAppIcon";
import "../styles/components/WhatsAppButton.css";

function WhatsAppButton() {
  return (
    <a
      className="whatsapp-float"
      href={getWhatsAppLink()}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat with Musab Fashion on WhatsApp"
    >
      <span className="whatsapp-float-pulse" />
      <WhatsAppIcon size={30} />
      <span className="whatsapp-float-label">Chat on WhatsApp</span>
    </a>
  );
}

export default WhatsAppButton;
