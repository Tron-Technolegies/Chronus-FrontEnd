// The WhatsApp number that receives order messages and local delivery requests.
// Put your number here with the country code, e.g. "971561110811" (no +, spaces or dashes).
const WHATSAPP_NUMBER = "971561110811";

// Returns digits only. If the number above has not been filled in properly,
// this returns "" so the WhatsApp buttons stay hidden instead of opening a wrong chat.
export const getWhatsAppNumber = () => {
  const digits = String(WHATSAPP_NUMBER).replace(/\D/g, "");
  return digits.length >= 8 && !/X/i.test(String(WHATSAPP_NUMBER)) ? digits : "";
};

const itemOptions = (p) =>
  [
    (p.color || p.selectedColor) && `Color: ${p.color || p.selectedColor}`,
    (p.size || p.selectedSize) && `Size: ${p.size || p.selectedSize}`,
    (p.frame || p.selectedFrame) && `Frame: ${p.frame || p.selectedFrame}`,
    (p.material || p.selectedMaterial) && `Material: ${p.material || p.selectedMaterial}`,
    ...(p.variant?.options || []).map((o) => `${o.option_name}: ${o.option_value}`),
  ].filter(Boolean);

export const buildWhatsAppMessage = ({
  cart,
  form = {},
  subtotalText,
  shippingLine, // e.g. "Shipping (DHL – EXPRESS DOMESTIC): AED 43.77". Pass null if not chosen yet.
  totalText,
  orderId,
}) => {
  const lines = ["Hello Chronos Gallery, I would like to order the following:", ""];

  cart.forEach((p, index) => {
    lines.push(`${index + 1}. ${p.product || p.name || "Product"}`);
    itemOptions(p).forEach((option) => lines.push(`   ${option}`));
    lines.push(`   Quantity: ${p.quantity || p.qty || 1}`);
    if (p.price) lines.push(`   Price: ${p.price}`);
    lines.push("");
  });

  if (subtotalText) lines.push(`Subtotal: ${subtotalText}`);
  if (shippingLine) lines.push(shippingLine);
  if (totalText) lines.push(`Total: ${totalText}`);

  const name = `${form.first_name || ""} ${form.last_name || ""}`.trim();
  const address = [
    form.address_line_1,
    form.address_line_2,
    form.city,
    form.state,
    form.postal_code,
    form.country,
  ]
    .filter((part) => part && String(part).trim())
    .join(", ");

  const customer = [
    name && `Name: ${name}`,
    form.phone && `Phone: ${form.phone}`,
    form.email && `Email: ${form.email}`,
    address && `Address: ${address}`,
  ].filter(Boolean);

  if (customer.length) {
    lines.push("", "My details:", ...customer);
  }

  if (orderId) lines.push("", `Reference: Order #${orderId}`);

  return lines.join("\n");
};

export const buildWhatsAppUrl = (number, message) =>
  `https://wa.me/${number}?text=${encodeURIComponent(message)}`;