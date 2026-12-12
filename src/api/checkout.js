// import axiosInstance from "./axios";

// export const placeOrderAPI = (payload) => {
//   return axiosInstance.post("/checkout/", payload);
// };

// export const applyCouponAPI = (order_id, coupon_code) =>
//   axiosInstance.post("/coupon/apply/", { order_id, coupon_code });

// export const getShippingQuoteAPI = () => axiosInstance.get("/shipping-quote/");

// export const getShippingPartnersAPI = (currency) =>
//   axiosInstance.get("/view_shipping_partners_by_user", {
//     params: currency ? { currency } : {},
//   });



// import axiosInstance from "./axios";

// export const placeOrderAPI = (payload) => {
//   return axiosInstance.post("/checkout/", payload);
// };

// export const applyCouponAPI = (order_id, coupon_code) =>
//   axiosInstance.post("/coupon/apply/", { order_id, coupon_code });

// export const getShippingQuoteAPI = () => axiosInstance.get("/shipping-quote/");

// export const getShippingPartnersAPI = (currency) =>
//   axiosInstance.get("/view_shipping_partners_by_user", {
//     params: currency ? { currency } : {},
//   });

// // NEW: live DHL rates. Guests send the X-Guest-Id header explicitly.
// // (Harmless if your axios instance already adds it.)
// export const getDhlRatesAPI = (payload) => {
//   const token = localStorage.getItem("accessToken");
//   const guestId = localStorage.getItem("guest_id");
//   const headers = !token && guestId ? { "X-Guest-Id": guestId } : {};

//   return axiosInstance.post("/dhl/rates/", payload, { headers });
// };




import axiosInstance from "./axios";

export const placeOrderAPI = (payload) => {
  return axiosInstance.post("/checkout/", payload);
};

export const applyCouponAPI = (order_id, coupon_code) =>
  axiosInstance.post("/coupon/apply/", { order_id, coupon_code });

export const getShippingQuoteAPI = () => axiosInstance.get("/shipping-quote/");

export const getShippingPartnersAPI = (currency) =>
  axiosInstance.get("/view_shipping_partners_by_user", {
    params: currency ? { currency } : {},
  });

// NEW: live DHL rates. Guests send the X-Guest-Id header explicitly.
// (Harmless if your axios instance already adds it.)
export const getDhlRatesAPI = (payload) => {
  const token = localStorage.getItem("accessToken");
  const guestId = localStorage.getItem("guest_id");
  const headers = !token && guestId ? { "X-Guest-Id": guestId } : {};

  return axiosInstance.post("/dhl/rates/", payload, { headers });
};

// NEW: Local Same-Day Delivery request. Not an order: no payment, no stock change.
// Guests send the X-Guest-Id header, logged-in customers send their JWT (added by axiosInstance).
export const createLocalDeliveryRequestAPI = (payload) => {
  const token = localStorage.getItem("accessToken");
  const guestId = localStorage.getItem("guest_id");
  const headers = !token && guestId ? { "X-Guest-Id": guestId } : {};

  return axiosInstance.post("/local-delivery/request/", payload, { headers });
};