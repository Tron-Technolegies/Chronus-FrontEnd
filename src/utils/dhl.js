import { parseAmount } from "./currency";

// The backend identifies the DHL partner by name (case-insensitive "dhl").
export const isDhlPartner = (partner) =>
  String(partner?.name ?? "").trim().toLowerCase() === "dhl";

// Rates only make sense once the destination is known.
export const isAddressReadyForRates = (form) => {
  if (form.address_id) return true;
  return Boolean(
    form.address_line_1?.trim() &&
      form.city?.trim() &&
      form.postal_code?.trim() &&
      form.country,
  );
};

// Same address shape the checkout request uses (saved address id, or manual fields).
// ASSUMPTION: /dhl/rates/ accepts this shape. Confirm in Postman.
// export const buildDhlRatesPayload = (form, currency) => {
//   if (form.address_id) {
//     return {
//       address_id: form.address_id,
//       shipping_address_id: form.address_id,
//       email: form.email,
//       currency,
//     };
//   }

//   const { address_id, ...manual } = form;
//   const full_name =
//     manual.full_name || `${manual.first_name || ""} ${manual.last_name || ""}`.trim();

//   return { ...manual, full_name, currency };
// };
export const buildDhlRatesPayload = (form, currency) => {
  const full_name =
    form.full_name ||
    `${form.first_name || ""} ${form.last_name || ""}`.trim();

  if (form.address_id) {
    return {
      address_id: form.address_id,
      shipping_address_id: form.address_id,
      full_name,
      name: full_name,
      email: form.email,
      currency,
    };
  }

  const { address_id, ...manual } = form;

  return {
    ...manual,
    full_name,
    name: full_name,
    currency,
  };
};

const pick = (obj, keys) => {
  for (const key of keys) {
    const value = obj?.[key];
    if (value !== undefined && value !== null && value !== "") return value;
  }
  return null;
};

// Turns the rates response into [{ code, name, price, currency, estimate }].
// ASSUMPTION: field names below. This is the ONLY place that knows the response
// shape, so if Postman shows different names, change them here and nowhere else.
export const normalizeDhlRates = (data) => {
  const list = Array.isArray(data)
    ? data
    : data?.rates ?? data?.services ?? data?.products ?? data?.data ?? [];

  if (!Array.isArray(list)) return [];

  return list
    .map((item) => {
      const code = pick(item, [
        "dhl_service_code",
        "service_code",
        "product_code",
        "code",
        "id",
      ]);
      const name = pick(item, ["service_name", "product_name", "name", "label", "description"]);
      const price = parseAmount(
        pick(item, [
          "final_price",
          "shipping_charge",
          "price",
          "total_price",
          "charge",
          "amount",
        ]),
      );

      return {
        code: code === null ? null : String(code),
        name: name ? String(name) : code === null ? "" : String(code),
        price,
        currency: pick(item, ["currency", "currency_code"]),
        estimate: pick(item, ["estimated_delivery", "delivery_time", "delivery_date"]),
      };
    })
    .filter((rate) => rate.code !== null && Number.isFinite(rate.price));
};