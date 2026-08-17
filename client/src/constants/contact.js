export const WHATSAPP_NUMBER = "8801787836136";
export const PHONE_DISPLAY = "+880 1787-836136";
export const CONTACT_EMAIL = "hello@musabfashion.com";
export const CONTACT_ADDRESS = "Dhaka, Bangladesh";
export const CONTACT_HOURS = "Everyday, 10am–10pm (Bangladesh time)";

const DEFAULT_MESSAGE =
  "Assalamu alaikum, I would like to know more about Musab Fashion products.";

export function getWhatsAppLink(message = DEFAULT_MESSAGE) {
  const text = encodeURIComponent(message.trim() || DEFAULT_MESSAGE);
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${text}`;
}

export function getProductWhatsAppMessage(product, { size, color, price } = {}) {
  const lines = [
    "Assalamu alaikum, I want to know about this product:",
    product?.name ? `Product: ${product.name}` : null,
    price ? `Price: ${price}` : null,
    size ? `Size: ${size}` : null,
    color ? `Color: ${color}` : null,
  ].filter(Boolean);

  return lines.join("\n");
}
