// Body for POST /local-delivery/request/.
// The backend reads the cart from the server (guest ID header or JWT), so no cart is sent.
// - Saved address (logged-in customers): address_id + email
// - Manual address (guests and logged-in customers): name, phone and address fields
export const buildLocalDeliveryPayload = (form) => {
  if (form.address_id) {
    return { address_id: form.address_id, email: form.email };
  }

  const { address_id, ...manual } = form;
  const name = `${manual.first_name || ""} ${manual.last_name || ""}`.trim();

  return { ...manual, name };
};