// import { useState, useEffect, useCallback, useRef } from "react";
// import { FiTruck, FiEdit2, FiInfo } from "react-icons/fi";
// import { useTranslation } from "react-i18next"; // CHANGED
// import { getAddressesAPI } from "../../api/auth";
// import { COUNTRIES } from "../../utils/countries";
// import { formatMoney, parseAmount } from "../../utils/currency";
// import { extractErrorMessage } from "../../utils/errorHandler";

// const inputBase =
//   "w-full border rounded-sm px-4 py-3 text-sm outline-none transition-all placeholder:text-gray-400 bg-white";
// const inputOk = "border-gray-200 focus:border-[#CBA61F] focus:ring-1 focus:ring-[#CBA61F]";
// const inputErr = "border-red-400 focus:border-red-400 focus:ring-1 focus:ring-red-300 bg-red-50";

// const EMPTY_ADDRESS_FIELDS = {
//   first_name: "",
//   last_name: "",
//   address_line_1: "",
//   address_line_2: "",
//   city: "",
//   state: "",
//   postal_code: "",
//   country: "",
//   phone: "",
// };

// function Field({ error, children }) {
//   return (
//     <div>
//       {children}
//       {error && <p className="mt-1 text-xs text-red-500">{error}</p>}
//     </div>
//   );
// }

// export default function ShippingForm({
//   form,
//   setForm,
//   touched,
//   fieldErrors,
//   handleChange,
//   handleBlur,
//   onContinue,
//   partners = [],
//   partnersLoading = false,
//   selectedPartnerId = null,
//   onSelectPartner,
//   partnerError = "",
//   currency = "AED",
//   onSaveAddress,
// }) {
//   const { t } = useTranslation(); // CHANGED

//   const ic = (name) =>
//     `${inputBase} ${fieldErrors[name] && touched[name] ? inputErr : inputOk}`;

//   const [addresses, setAddresses] = useState([]);
//   const [loadingAddrs, setLoadingAddrs] = useState(false);
//   const [saving, setSaving] = useState(false);
//   const [saveMsg, setSaveMsg] = useState(""); // CHANGED: holds "saved" | "updated", translated when shown
//   const [saveErr, setSaveErr] = useState("");
//   const [editingId, setEditingId] = useState(null);
//   const isLoggedIn = !!localStorage.getItem("accessToken");

//   // FIX: auto-select a saved address only once, on the initial load
//   const initialSelectDone = useRef(false);

//   const selectAddress = useCallback(
//     (addr) => {
//       if (!addr) return;
//       const [first = "", ...rest] = (addr.full_name || "").trim().split(" ");
//       setForm((prev) => ({
//         ...prev,
//         address_id: addr.id,
//         first_name: first,
//         last_name: rest.join(" "),
//         address_line_1: addr.address_line_1 || "",
//         address_line_2: addr.address_line_2 || "",
//         city: addr.city || "",
//         state: addr.state || "",
//         postal_code: addr.postal_code || "",
//         country: addr.country || "",
//         phone: addr.phone || "",
//       }));
//     },
//     [setForm]
//   );

//   const loadAddresses = useCallback(async () => {
//     const res = await getAddressesAPI();
//     const list = Array.isArray(res.data)
//       ? res.data
//       : (res.data?.results || res.data?.addresses || res.data?.data || []);
//     setAddresses(list);
//     return list;
//   }, []);

//   // FIX: runs once on mount (and if login state changes), not on every form change
//   useEffect(() => {
//     if (!isLoggedIn) return;
//     setLoadingAddrs(true);
//     loadAddresses()
//       .then((list) => {
//         if (initialSelectDone.current) return;
//         initialSelectDone.current = true;

//         if (list.length > 0 && !form.address_id) {
//           const defaultAddr = list.find((a) => a.is_default) || list[0];
//           selectAddress(defaultAddr);
//         } else if (form.address_id && list.length > 0) {
//           const current = list.find((a) => a.id === form.address_id);
//           if (current && !form.first_name && !form.address_line_1) {
//             selectAddress(current);
//           }
//         }
//       })
//       .catch(console.error)
//       .finally(() => setLoadingAddrs(false));
//     // eslint-disable-next-line react-hooks/exhaustive-deps
//   }, [isLoggedIn]);

//   const clearMessages = () => {
//     setSaveMsg("");
//     setSaveErr("");
//   };

//   // Open the form pre-filled with the chosen saved address
//   const handleEditClick = (addr) => {
//     clearMessages();
//     const [first = "", ...rest] = (addr.full_name || "").trim().split(" ");
//     setEditingId(addr.id);
//     setForm((prev) => ({
//       ...prev,
//       address_id: "",
//       first_name: first,
//       last_name: rest.join(" "),
//       address_line_1: addr.address_line_1 || "",
//       address_line_2: addr.address_line_2 || "",
//       city: addr.city || "",
//       state: addr.state || "",
//       postal_code: addr.postal_code || "",
//       country: addr.country || "",
//       phone: addr.phone || "",
//     }));
//   };

//   const handleCancelEdit = () => {
//     const id = editingId;
//     clearMessages();
//     setEditingId(null);
//     if (id) {
//       const original = addresses.find((a) => a.id === id);
//       if (original) {
//         selectAddress(original);
//         return;
//       }
//     }
//     setForm((prev) => ({ ...prev, ...EMPTY_ADDRESS_FIELDS, address_id: id ?? "" }));
//   };

//   const handleSaveClick = async () => {
//     clearMessages();
//     setSaving(true);
//     try {
//       const current = addresses.find((a) => a.id === editingId);
//       const saved = await onSaveAddress(editingId, current?.is_default ?? false);
//       const list = await loadAddresses();

//       const newId =
//         editingId ??
//         saved?.id ??
//         saved?.address?.id ??
//         saved?.address_id ??
//         (list.length ? Math.max(...list.map((a) => a.id)) : "");

//       setEditingId(null);
//       const savedObj = list.find((a) => a.id === newId);
//       if (savedObj) {
//         selectAddress(savedObj);
//       } else {
//         setForm((prev) => ({ ...prev, ...EMPTY_ADDRESS_FIELDS, address_id: newId }));
//       }
//       setSaveMsg(editingId ? "updated" : "saved"); // CHANGED
//     } catch (err) {
//       setSaveErr(
//         extractErrorMessage(err, t("shippingForm.save_failed", "Could not save the address.")) // CHANGED
//       );
//     } finally {
//       setSaving(false);
//     }
//   };

//   return (
//     <>
//       <div className="flex items-center gap-3 mb-2">
//         <FiTruck className="text-[#CBA61F]" size={18} />
//         <h2 className="text-sm tracking-[0.15em] font-medium uppercase">
//           {t("shippingForm.title", "Shipping Information")}
//         </h2>
//       </div>
//       <hr className="border-gray-100" />

//       {/* Saved Addresses (if logged in) */}
//       {isLoggedIn && addresses.length > 0 && (
//         <div className="mb-6 space-y-3">
//           <p className="text-sm font-medium text-gray-700">
//             {t("shippingForm.select_saved", "Select a Saved Address:")}
//           </p>
//           <div className="grid grid-cols-1 gap-3">
//             {addresses.map((addr) => (
//               <label
//                 key={addr.id}
//                 className={`flex items-start gap-3 border rounded-md p-4 cursor-pointer transition ${
//                   form.address_id === addr.id ? "border-[#CBA61F] bg-[#fff9e8]" : "border-gray-200 hover:border-gray-300"
//                 }`}
//               >
//                 <input
//                   type="radio"
//                   name="address_id"
//                   value={addr.id}
//                   checked={form.address_id === addr.id}
//                   onChange={() => {
//                     clearMessages();
//                     setEditingId(null);
//                     selectAddress(addr);
//                   }}
//                   className="mt-1 text-[#CBA61F] focus:ring-[#CBA61F]"
//                 />
//                 <div className="flex-1">
//                   <p className="font-medium text-sm text-gray-800">{addr.full_name}</p>
//                   <p className="text-xs text-gray-500 mt-0.5">
//                     {addr.address_line_1} {addr.address_line_2 && `, ${addr.address_line_2}`}
//                   </p>
//                   <p className="text-xs text-gray-500">
//                     {addr.city}, {addr.state} {addr.postal_code}, {addr.country}
//                   </p>
//                   <p className="text-xs text-gray-500 mt-1">
//                     {t("shippingForm.phone_label", "Phone")}: {addr.phone}
//                   </p>
//                 </div>
//                 <button
//                   type="button"
//                   onClick={(e) => {
//                     e.preventDefault();
//                     e.stopPropagation();
//                     handleEditClick(addr);
//                   }}
//                   className="flex items-center gap-1 text-xs text-gray-600 hover:text-[#3D1613] transition shrink-0"
//                 >
//                   <FiEdit2 size={13} /> {t("shippingForm.edit", "Edit")}
//                 </button>
//               </label>
//             ))}
//             <label
//               className={`flex items-center gap-3 border rounded-md p-4 cursor-pointer transition ${
//                 !form.address_id && !editingId ? "border-[#CBA61F] bg-[#fff9e8]" : "border-gray-200 hover:border-gray-300"
//               }`}
//             >
//               <input
//                 type="radio"
//                 name="address_id"
//                 value=""
//                 checked={!form.address_id && !editingId}
//                 onChange={() => {
//                   clearMessages();
//                   setEditingId(null);
//                   setForm((f) => ({ ...f, ...EMPTY_ADDRESS_FIELDS, address_id: "" }));
//                 }}
//                 className="text-[#CBA61F] focus:ring-[#CBA61F]"
//               />
//               <span className="font-medium text-sm text-gray-800">
//                 {t("shippingForm.new_address", "Enter a new address")}
//               </span>
//             </label>
//           </div>
//         </div>
//       )}

//       {saveMsg && form.address_id && (
//         <p className="text-xs text-green-600 mb-3">
//           {saveMsg === "updated"
//             ? t("shippingForm.address_updated", "Address updated.")
//             : t("shippingForm.address_saved", "Address saved.")}
//         </p>
//       )}

//       {/* Email (Always shown) */}
//       <Field error={touched.email && fieldErrors.email}>
//         <input
//           className={ic("email")}
//           name="email"
//           placeholder={t("shippingForm.email", "Email Address *")}
//           type="email"
//           value={form.email}
//           onChange={handleChange}
//           onBlur={handleBlur}
//         />
//       </Field>

//       {/* Manual Address Fields */}
//       {!form.address_id && (
//         <div className="space-y-4 mt-4">
//           {editingId && (
//             <p className="text-sm font-medium text-gray-700">
//               {t("shippingForm.editing_saved", "Editing saved address")}
//             </p>
//           )}

//           <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
//             <Field error={touched.first_name && fieldErrors.first_name}>
//               <input
//                 className={ic("first_name")}
//                 name="first_name"
//                 placeholder={t("shippingForm.first_name", "First Name *")}
//                 value={form.first_name}
//                 onChange={handleChange}
//                 onBlur={handleBlur}
//               />
//             </Field>
//             <Field error={touched.last_name && fieldErrors.last_name}>
//               <input
//                 className={ic("last_name")}
//                 name="last_name"
//                 placeholder={t("shippingForm.last_name", "Last Name *")}
//                 value={form.last_name}
//                 onChange={handleChange}
//                 onBlur={handleBlur}
//               />
//             </Field>
//           </div>

//           <Field error={touched.address_line_1 && fieldErrors.address_line_1}>
//             <input
//               className={ic("address_line_1")}
//               name="address_line_1"
//               placeholder={t("shippingForm.address_line_1", "Street Address 1 *")}
//               maxLength={45}
//               value={form.address_line_1}
//               onChange={handleChange}
//               onBlur={handleBlur}
//             />
//           </Field>

//           <Field error={touched.address_line_2 && fieldErrors.address_line_2}>
//             <input
//               className={ic("address_line_2")}
//               name="address_line_2"
//               placeholder={t("shippingForm.address_line_2", "Street Address 2 (Optional)")}
//               value={form.address_line_2}
//               onChange={handleChange}
//               onBlur={handleBlur}
//             />
//           </Field>

//           <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 items-start">
//             <Field error={touched.city && fieldErrors.city}>
//               <input
//                 className={ic("city")}
//                 name="city"
//                 placeholder={t("shippingForm.city", "City *")}
//                 value={form.city}
//                 onChange={handleChange}
//                 onBlur={handleBlur}
//               />
//             </Field>
//             <Field error={touched.state && fieldErrors.state}>
//               <input
//                 className={ic("state")}
//                 name="state"
//                 placeholder={t("shippingForm.state", "State *")}
//                 value={form.state}
//                 onChange={handleChange}
//                 onBlur={handleBlur}
//               />
//             </Field>
//             <Field error={touched.postal_code && fieldErrors.postal_code}>
//               <input
//                 className={ic("postal_code")}
//                 name="postal_code"
//                 placeholder={t("shippingForm.postal_code", "Postal Code *")}
//                 value={form.postal_code}
//                 onChange={handleChange}
//                 onBlur={handleBlur}
//               />
//               {!(touched.postal_code && fieldErrors.postal_code) && !form.postal_code && (
//                 <div className="mt-1.5 flex items-start gap-1.5 text-[11px] leading-snug text-gray-500">
//                   <FiInfo size={12} className="mt-[1px] shrink-0 text-[#CBA61F]" />
//                   <p>
//                     {t("shippingForm.no_postal", "No postal code?")}{" "}
//                     <button
//                       type="button"
//                       onClick={() => setForm((prev) => ({ ...prev, postal_code: "0000" }))}
//                       className="font-semibold text-[#3D1613] underline underline-offset-2 hover:text-[#CBA61F]"
//                     >
//                       {t("shippingForm.use_0000", "Use 0000")}
//                     </button>{" "}
//                     {t("shippingForm.to_continue", "to continue.")}
//                   </p>
//                 </div>
//               )}
//             </Field>
//             <Field error={touched.country && fieldErrors.country}>
//               <select
//                 className={ic("country")}
//                 name="country"
//                 value={form.country}
//                 onChange={handleChange}
//                 onBlur={handleBlur}
//               >
//                 <option value="">{t("shippingForm.country", "Country *")}</option>
//                 {COUNTRIES.map((c) => (
//                   <option key={c.code} value={c.code}>
//                     {c.name}
//                   </option>
//                 ))}
//               </select>
//             </Field>
//           </div>

//           <Field error={touched.phone && fieldErrors.phone}>
//             <input
//               className={ic("phone")}
//               name="phone"
//               placeholder={t("shippingForm.phone", "Phone Number *")}
//               type="tel"
//               value={form.phone}
//               onChange={handleChange}
//               onBlur={handleBlur}
//             />
//           </Field>

//           {/* Save / update address (logged-in users only) */}
//           {isLoggedIn && onSaveAddress && (
//             <div>
//               <div className="flex items-center gap-3">
//                 <button
//                   type="button"
//                   onClick={handleSaveClick}
//                   disabled={saving}
//                   className="border border-[#CBA61F] text-[#3D1613] px-5 py-2.5 text-xs tracking-[0.15em] font-semibold hover:bg-[#fff9e8] transition-colors disabled:opacity-60 flex items-center gap-2"
//                 >
//                   {saving ? (
//                     <>
//                       <span className="w-3.5 h-3.5 border-2 border-[#CBA61F]/40 border-t-[#CBA61F] rounded-full animate-spin" />
//                       {t("shippingForm.saving", "SAVING...")}
//                     </>
//                   ) : editingId ? (
//                     t("shippingForm.update_address", "UPDATE ADDRESS")
//                   ) : (
//                     t("shippingForm.save_address", "SAVE ADDRESS")
//                   )}
//                 </button>

//                 {editingId && (
//                   <button
//                     type="button"
//                     onClick={handleCancelEdit}
//                     disabled={saving}
//                     className="text-xs text-gray-500 hover:text-gray-800 underline"
//                   >
//                     {t("shippingForm.cancel", "Cancel")}
//                   </button>
//                 )}
//               </div>
//               {saveErr && <p className="mt-2 text-xs text-red-500">{saveErr}</p>}
//             </div>
//           )}
//         </div>
//       )}

//       {/* Shipping method */}
//       <div className="mt-6 space-y-3">
//         <p className="text-sm font-medium text-gray-700">
//           {t("shippingForm.partners", "Shipping Partners")}
//         </p>

//         {partnersLoading ? (
//           <p className="text-xs text-gray-400">
//             {t("shippingForm.loading_options", "Loading shipping options…")}
//           </p>
//         ) : partners.length === 0 ? (
//           <p className="text-xs text-red-500">
//             {t(
//               "shippingForm.no_options",
//               "No shipping options are available right now. Please try again later."
//             )}
//           </p>
//         ) : (
//           partners.map((p) => {
//             const deliveryEstimate =
//               p.estimated_delivery ||
//               p.delivery_time ||
//               p.estimated_days ||
//               (p.min_delivery_days && p.max_delivery_days
//                 ? t("shippingForm.days_range", "{{min}} - {{max}} days", {
//                     min: p.min_delivery_days,
//                     max: p.max_delivery_days,
//                   })
//                 : null);

//             return (
//               <label
//                 key={p.id}
//                 className={`flex items-center justify-between gap-4 border rounded-md p-4 cursor-pointer transition ${
//                   selectedPartnerId === p.id
//                     ? "border-[#CBA61F] bg-[#fff9e8]"
//                     : "border-gray-200 hover:border-gray-300"
//                 }`}
//               >
//                 <div className="flex items-center gap-3">
//                   <input
//                     type="radio"
//                     name="shipping_partner"
//                     checked={selectedPartnerId === p.id}
//                     onChange={() => onSelectPartner(p.id)}
//                     className="text-[#CBA61F] focus:ring-[#CBA61F]"
//                   />
//                   <div>
//                     <p className="font-medium text-sm text-gray-800">{p.name}</p>
//                     {deliveryEstimate && (
//                       <p className="text-xs text-gray-500 mt-0.5">{deliveryEstimate}</p>
//                     )}
//                   </div>
//                 </div>
//                 <span className="text-sm font-medium text-gray-800">
//                   {(parseAmount(p.shipping_charge) ?? 0) > 0
//                     ? formatMoney(parseAmount(p.shipping_charge), p.currency || currency)
//                     : t("shippingForm.free", "Free")}
//                 </span>
//               </label>
//             );
//           })
//         )}

//         {partnerError && <p className="text-xs text-red-500">{partnerError}</p>}
//       </div>

//       <button
//         type="button"
//         onClick={onContinue}
//         className="bg-[#FFCA0A] w-full mt-6 py-3.5 text-xs sm:text-sm tracking-[0.2em] font-semibold hover:bg-[#e6b600] transition-colors"
//       >
//         {t("shippingForm.continue", "CONTINUE TO REVIEW")}
//       </button>
//     </>
//   );
// }




// import { useState, useEffect, useCallback, useRef } from "react";
// import { FiTruck, FiEdit2, FiInfo } from "react-icons/fi";
// import { useTranslation } from "react-i18next"; // CHANGED
// import { getAddressesAPI } from "../../api/auth";
// import { COUNTRIES } from "../../utils/countries";
// import { formatMoney, parseAmount } from "../../utils/currency";
// import { extractErrorMessage } from "../../utils/errorHandler";
// import { isDhlPartner } from "../../utils/dhl"; // NEW

// const inputBase =
//   "w-full border rounded-sm px-4 py-3 text-sm outline-none transition-all placeholder:text-gray-400 bg-white";
// const inputOk = "border-gray-200 focus:border-[#CBA61F] focus:ring-1 focus:ring-[#CBA61F]";
// const inputErr = "border-red-400 focus:border-red-400 focus:ring-1 focus:ring-red-300 bg-red-50";

// const EMPTY_ADDRESS_FIELDS = {
//   first_name: "",
//   last_name: "",
//   address_line_1: "",
//   address_line_2: "",
//   city: "",
//   state: "",
//   postal_code: "",
//   country: "",
//   phone: "",
// };

// function Field({ error, children }) {
//   return (
//     <div>
//       {children}
//       {error && <p className="mt-1 text-xs text-red-500">{error}</p>}
//     </div>
//   );
// }

// export default function ShippingForm({
//   form,
//   setForm,
//   touched,
//   fieldErrors,
//   handleChange,
//   handleBlur,
//   onContinue,
//   partners = [],
//   partnersLoading = false,
//   selectedPartnerId = null,
//   onSelectPartner,
//   partnerError = "",
//   currency = "AED",
//   onSaveAddress,
//   // NEW: DHL live rates (all values come from the backend)
//   dhlRates = [],
//   dhlRatesLoading = false,
//   dhlRatesError = "",
//   dhlAddressReady = false,
//   selectedDhlServiceCode = null,
//   onSelectDhlService,
// }) {
//   const { t } = useTranslation(); // CHANGED

//   const ic = (name) =>
//     `${inputBase} ${fieldErrors[name] && touched[name] ? inputErr : inputOk}`;

//   const [addresses, setAddresses] = useState([]);
//   const [loadingAddrs, setLoadingAddrs] = useState(false);
//   const [saving, setSaving] = useState(false);
//   const [saveMsg, setSaveMsg] = useState(""); // CHANGED: holds "saved" | "updated", translated when shown
//   const [saveErr, setSaveErr] = useState("");
//   const [editingId, setEditingId] = useState(null);
//   const isLoggedIn = !!localStorage.getItem("accessToken");

//   // FIX: auto-select a saved address only once, on the initial load
//   const initialSelectDone = useRef(false);

//   const selectAddress = useCallback(
//     (addr) => {
//       if (!addr) return;
//       const [first = "", ...rest] = (addr.full_name || "").trim().split(" ");
//       setForm((prev) => ({
//         ...prev,
//         address_id: addr.id,
//         first_name: first,
//         last_name: rest.join(" "),
//         address_line_1: addr.address_line_1 || "",
//         address_line_2: addr.address_line_2 || "",
//         city: addr.city || "",
//         state: addr.state || "",
//         postal_code: addr.postal_code || "",
//         country: addr.country || "",
//         phone: addr.phone || "",
//       }));
//     },
//     [setForm]
//   );

//   const loadAddresses = useCallback(async () => {
//     const res = await getAddressesAPI();
//     const list = Array.isArray(res.data)
//       ? res.data
//       : (res.data?.results || res.data?.addresses || res.data?.data || []);
//     setAddresses(list);
//     return list;
//   }, []);

//   // FIX: runs once on mount (and if login state changes), not on every form change
//   useEffect(() => {
//     if (!isLoggedIn) return;
//     setLoadingAddrs(true);
//     loadAddresses()
//       .then((list) => {
//         if (initialSelectDone.current) return;
//         initialSelectDone.current = true;

//         if (list.length > 0 && !form.address_id) {
//           const defaultAddr = list.find((a) => a.is_default) || list[0];
//           selectAddress(defaultAddr);
//         } else if (form.address_id && list.length > 0) {
//           const current = list.find((a) => a.id === form.address_id);
//           if (current && !form.first_name && !form.address_line_1) {
//             selectAddress(current);
//           }
//         }
//       })
//       .catch(console.error)
//       .finally(() => setLoadingAddrs(false));
//     // eslint-disable-next-line react-hooks/exhaustive-deps
//   }, [isLoggedIn]);

//   const clearMessages = () => {
//     setSaveMsg("");
//     setSaveErr("");
//   };

//   // Open the form pre-filled with the chosen saved address
//   const handleEditClick = (addr) => {
//     clearMessages();
//     const [first = "", ...rest] = (addr.full_name || "").trim().split(" ");
//     setEditingId(addr.id);
//     setForm((prev) => ({
//       ...prev,
//       address_id: "",
//       first_name: first,
//       last_name: rest.join(" "),
//       address_line_1: addr.address_line_1 || "",
//       address_line_2: addr.address_line_2 || "",
//       city: addr.city || "",
//       state: addr.state || "",
//       postal_code: addr.postal_code || "",
//       country: addr.country || "",
//       phone: addr.phone || "",
//     }));
//   };

//   const handleCancelEdit = () => {
//     const id = editingId;
//     clearMessages();
//     setEditingId(null);
//     if (id) {
//       const original = addresses.find((a) => a.id === id);
//       if (original) {
//         selectAddress(original);
//         return;
//       }
//     }
//     setForm((prev) => ({ ...prev, ...EMPTY_ADDRESS_FIELDS, address_id: id ?? "" }));
//   };

//   const handleSaveClick = async () => {
//     clearMessages();
//     setSaving(true);
//     try {
//       const current = addresses.find((a) => a.id === editingId);
//       const saved = await onSaveAddress(editingId, current?.is_default ?? false);
//       const list = await loadAddresses();

//       const newId =
//         editingId ??
//         saved?.id ??
//         saved?.address?.id ??
//         saved?.address_id ??
//         (list.length ? Math.max(...list.map((a) => a.id)) : "");

//       setEditingId(null);
//       const savedObj = list.find((a) => a.id === newId);
//       if (savedObj) {
//         selectAddress(savedObj);
//       } else {
//         setForm((prev) => ({ ...prev, ...EMPTY_ADDRESS_FIELDS, address_id: newId }));
//       }
//       setSaveMsg(editingId ? "updated" : "saved"); // CHANGED
//     } catch (err) {
//       setSaveErr(
//         extractErrorMessage(err, t("shippingForm.save_failed", "Could not save the address.")) // CHANGED
//       );
//     } finally {
//       setSaving(false);
//     }
//   };

//   return (
//     <>
//       <div className="flex items-center gap-3 mb-2">
//         <FiTruck className="text-[#CBA61F]" size={18} />
//         <h2 className="text-sm tracking-[0.15em] font-medium uppercase">
//           {t("shippingForm.title", "Shipping Information")}
//         </h2>
//       </div>
//       <hr className="border-gray-100" />

//       {/* Saved Addresses (if logged in) */}
//       {isLoggedIn && addresses.length > 0 && (
//         <div className="mb-6 space-y-3">
//           <p className="text-sm font-medium text-gray-700">
//             {t("shippingForm.select_saved", "Select a Saved Address:")}
//           </p>
//           <div className="grid grid-cols-1 gap-3">
//             {addresses.map((addr) => (
//               <label
//                 key={addr.id}
//                 className={`flex items-start gap-3 border rounded-md p-4 cursor-pointer transition ${
//                   form.address_id === addr.id ? "border-[#CBA61F] bg-[#fff9e8]" : "border-gray-200 hover:border-gray-300"
//                 }`}
//               >
//                 <input
//                   type="radio"
//                   name="address_id"
//                   value={addr.id}
//                   checked={form.address_id === addr.id}
//                   onChange={() => {
//                     clearMessages();
//                     setEditingId(null);
//                     selectAddress(addr);
//                   }}
//                   className="mt-1 text-[#CBA61F] focus:ring-[#CBA61F]"
//                 />
//                 <div className="flex-1">
//                   <p className="font-medium text-sm text-gray-800">{addr.full_name}</p>
//                   <p className="text-xs text-gray-500 mt-0.5">
//                     {addr.address_line_1} {addr.address_line_2 && `, ${addr.address_line_2}`}
//                   </p>
//                   <p className="text-xs text-gray-500">
//                     {addr.city}, {addr.state} {addr.postal_code}, {addr.country}
//                   </p>
//                   <p className="text-xs text-gray-500 mt-1">
//                     {t("shippingForm.phone_label", "Phone")}: {addr.phone}
//                   </p>
//                 </div>
//                 <button
//                   type="button"
//                   onClick={(e) => {
//                     e.preventDefault();
//                     e.stopPropagation();
//                     handleEditClick(addr);
//                   }}
//                   className="flex items-center gap-1 text-xs text-gray-600 hover:text-[#3D1613] transition shrink-0"
//                 >
//                   <FiEdit2 size={13} /> {t("shippingForm.edit", "Edit")}
//                 </button>
//               </label>
//             ))}
//             <label
//               className={`flex items-center gap-3 border rounded-md p-4 cursor-pointer transition ${
//                 !form.address_id && !editingId ? "border-[#CBA61F] bg-[#fff9e8]" : "border-gray-200 hover:border-gray-300"
//               }`}
//             >
//               <input
//                 type="radio"
//                 name="address_id"
//                 value=""
//                 checked={!form.address_id && !editingId}
//                 onChange={() => {
//                   clearMessages();
//                   setEditingId(null);
//                   setForm((f) => ({ ...f, ...EMPTY_ADDRESS_FIELDS, address_id: "" }));
//                 }}
//                 className="text-[#CBA61F] focus:ring-[#CBA61F]"
//               />
//               <span className="font-medium text-sm text-gray-800">
//                 {t("shippingForm.new_address", "Enter a new address")}
//               </span>
//             </label>
//           </div>
//         </div>
//       )}

//       {saveMsg && form.address_id && (
//         <p className="text-xs text-green-600 mb-3">
//           {saveMsg === "updated"
//             ? t("shippingForm.address_updated", "Address updated.")
//             : t("shippingForm.address_saved", "Address saved.")}
//         </p>
//       )}

//       {/* Email (Always shown) */}
//       <Field error={touched.email && fieldErrors.email}>
//         <input
//           className={ic("email")}
//           name="email"
//           placeholder={t("shippingForm.email", "Email Address *")}
//           type="email"
//           value={form.email}
//           onChange={handleChange}
//           onBlur={handleBlur}
//         />
//       </Field>

//       {/* Manual Address Fields */}
//       {!form.address_id && (
//         <div className="space-y-4 mt-4">
//           {editingId && (
//             <p className="text-sm font-medium text-gray-700">
//               {t("shippingForm.editing_saved", "Editing saved address")}
//             </p>
//           )}

//           <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
//             <Field error={touched.first_name && fieldErrors.first_name}>
//               <input
//                 className={ic("first_name")}
//                 name="first_name"
//                 placeholder={t("shippingForm.first_name", "First Name *")}
//                 value={form.first_name}
//                 onChange={handleChange}
//                 onBlur={handleBlur}
//               />
//             </Field>
//             <Field error={touched.last_name && fieldErrors.last_name}>
//               <input
//                 className={ic("last_name")}
//                 name="last_name"
//                 placeholder={t("shippingForm.last_name", "Last Name *")}
//                 value={form.last_name}
//                 onChange={handleChange}
//                 onBlur={handleBlur}
//               />
//             </Field>
//           </div>

//           <Field error={touched.address_line_1 && fieldErrors.address_line_1}>
//             <input
//               className={ic("address_line_1")}
//               name="address_line_1"
//               placeholder={t("shippingForm.address_line_1", "Street Address 1 *")}
//               maxLength={45}
//               value={form.address_line_1}
//               onChange={handleChange}
//               onBlur={handleBlur}
//             />
//           </Field>

//           <Field error={touched.address_line_2 && fieldErrors.address_line_2}>
//             <input
//               className={ic("address_line_2")}
//               name="address_line_2"
//               placeholder={t("shippingForm.address_line_2", "Street Address 2 (Optional)")}
//               value={form.address_line_2}
//               onChange={handleChange}
//               onBlur={handleBlur}
//             />
//           </Field>

//           <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 items-start">
//             <Field error={touched.city && fieldErrors.city}>
//               <input
//                 className={ic("city")}
//                 name="city"
//                 placeholder={t("shippingForm.city", "City *")}
//                 value={form.city}
//                 onChange={handleChange}
//                 onBlur={handleBlur}
//               />
//             </Field>
//             <Field error={touched.state && fieldErrors.state}>
//               <input
//                 className={ic("state")}
//                 name="state"
//                 placeholder={t("shippingForm.state", "State *")}
//                 value={form.state}
//                 onChange={handleChange}
//                 onBlur={handleBlur}
//               />
//             </Field>
//             <Field error={touched.postal_code && fieldErrors.postal_code}>
//               <input
//                 className={ic("postal_code")}
//                 name="postal_code"
//                 placeholder={t("shippingForm.postal_code", "Postal Code *")}
//                 value={form.postal_code}
//                 onChange={handleChange}
//                 onBlur={handleBlur}
//               />
//               {!(touched.postal_code && fieldErrors.postal_code) && !form.postal_code && (
//                 <div className="mt-1.5 flex items-start gap-1.5 text-[11px] leading-snug text-gray-500">
//                   <FiInfo size={12} className="mt-[1px] shrink-0 text-[#CBA61F]" />
//                   <p>
//                     {t("shippingForm.no_postal", "No postal code?")}{" "}
//                     <button
//                       type="button"
//                       onClick={() => setForm((prev) => ({ ...prev, postal_code: "0000" }))}
//                       className="font-semibold text-[#3D1613] underline underline-offset-2 hover:text-[#CBA61F]"
//                     >
//                       {t("shippingForm.use_0000", "Use 0000")}
//                     </button>{" "}
//                     {t("shippingForm.to_continue", "to continue.")}
//                   </p>
//                 </div>
//               )}
//             </Field>
//             <Field error={touched.country && fieldErrors.country}>
//               <select
//                 className={ic("country")}
//                 name="country"
//                 value={form.country}
//                 onChange={handleChange}
//                 onBlur={handleBlur}
//               >
//                 <option value="">{t("shippingForm.country", "Country *")}</option>
//                 {COUNTRIES.map((c) => (
//                   <option key={c.code} value={c.code}>
//                     {c.name}
//                   </option>
//                 ))}
//               </select>
//             </Field>
//           </div>

//           <Field error={touched.phone && fieldErrors.phone}>
//             <input
//               className={ic("phone")}
//               name="phone"
//               placeholder={t("shippingForm.phone", "Phone Number *")}
//               type="tel"
//               value={form.phone}
//               onChange={handleChange}
//               onBlur={handleBlur}
//             />
//           </Field>

//           {/* Save / update address (logged-in users only) */}
//           {isLoggedIn && onSaveAddress && (
//             <div>
//               <div className="flex items-center gap-3">
//                 <button
//                   type="button"
//                   onClick={handleSaveClick}
//                   disabled={saving}
//                   className="border border-[#CBA61F] text-[#3D1613] px-5 py-2.5 text-xs tracking-[0.15em] font-semibold hover:bg-[#fff9e8] transition-colors disabled:opacity-60 flex items-center gap-2"
//                 >
//                   {saving ? (
//                     <>
//                       <span className="w-3.5 h-3.5 border-2 border-[#CBA61F]/40 border-t-[#CBA61F] rounded-full animate-spin" />
//                       {t("shippingForm.saving", "SAVING...")}
//                     </>
//                   ) : editingId ? (
//                     t("shippingForm.update_address", "UPDATE ADDRESS")
//                   ) : (
//                     t("shippingForm.save_address", "SAVE ADDRESS")
//                   )}
//                 </button>

//                 {editingId && (
//                   <button
//                     type="button"
//                     onClick={handleCancelEdit}
//                     disabled={saving}
//                     className="text-xs text-gray-500 hover:text-gray-800 underline"
//                   >
//                     {t("shippingForm.cancel", "Cancel")}
//                   </button>
//                 )}
//               </div>
//               {saveErr && <p className="mt-2 text-xs text-red-500">{saveErr}</p>}
//             </div>
//           )}
//         </div>
//       )}

//       {/* Shipping method */}
//       <div className="mt-6 space-y-3">
//         <p className="text-sm font-medium text-gray-700">
//           {t("shippingForm.partners", "Shipping Partners")}
//         </p>

//         {partnersLoading ? (
//           <p className="text-xs text-gray-400">
//             {t("shippingForm.loading_options", "Loading shipping options…")}
//           </p>
//         ) : partners.length === 0 ? (
//           <p className="text-xs text-red-500">
//             {t(
//               "shippingForm.no_options",
//               "No shipping options are available right now. Please try again later."
//             )}
//           </p>
//         ) : (
//           partners.map((p) => {
//             const isDhl = isDhlPartner(p);

//             const deliveryEstimate =
//               p.estimated_delivery ||
//               p.delivery_time ||
//               p.estimated_days ||
//               (p.min_delivery_days && p.max_delivery_days
//                 ? t("shippingForm.days_range", "{{min}} - {{max}} days", {
//                     min: p.min_delivery_days,
//                     max: p.max_delivery_days,
//                   })
//                 : null);

//             return (
//               <div key={p.id}>
//                 <label
//                   className={`flex items-center justify-between gap-4 border rounded-md p-4 cursor-pointer transition ${
//                     selectedPartnerId === p.id
//                       ? "border-[#CBA61F] bg-[#fff9e8]"
//                       : "border-gray-200 hover:border-gray-300"
//                   }`}
//                 >
//                   <div className="flex items-center gap-3">
//                     <input
//                       type="radio"
//                       name="shipping_partner"
//                       checked={selectedPartnerId === p.id}
//                       onChange={() => onSelectPartner(p.id)}
//                       className="text-[#CBA61F] focus:ring-[#CBA61F]"
//                     />
//                     <div>
//                       <p className="font-medium text-sm text-gray-800">{p.name}</p>
//                       {deliveryEstimate && !isDhl && (
//                         <p className="text-xs text-gray-500 mt-0.5">{deliveryEstimate}</p>
//                       )}
//                     </div>
//                   </div>
//                   {/* DHL never shows the stored static charge: its price comes from live rates */}
//                   <span className="text-sm font-medium text-gray-800">
//                     {isDhl
//                       ? t("shippingForm.live_rates", "Live rates")
//                       : (parseAmount(p.shipping_charge) ?? 0) > 0
//                         ? formatMoney(parseAmount(p.shipping_charge), p.currency || currency)
//                         : t("shippingForm.free", "Free")}
//                   </span>
//                 </label>

//                 {/* DHL services, shown once DHL is selected */}
//                 {isDhl && selectedPartnerId === p.id && (
//                   <div className="mt-2 border border-gray-200 rounded-md p-4 bg-white space-y-2">
//                     <p className="text-xs font-medium text-gray-700">
//                       {t("shippingForm.dhl_services", "Choose a DHL service")}
//                     </p>

//                     {!dhlAddressReady ? (
//                       <p className="text-xs text-gray-500">
//                         {t(
//                           "shippingForm.dhl_enter_address",
//                           "Enter your delivery address to see DHL rates."
//                         )}
//                       </p>
//                     ) : dhlRatesLoading ? (
//                       <p className="text-xs text-gray-400">
//                         {t("shippingForm.dhl_loading", "Fetching DHL rates…")}
//                       </p>
//                     ) : dhlRatesError ? (
//                       <p className="text-xs text-red-500">{dhlRatesError}</p>
//                     ) : dhlRates.length === 0 ? (
//                       <p className="text-xs text-red-500">
//                         {t(
//                           "shippingForm.dhl_none",
//                           "No DHL services are available for this address."
//                         )}
//                       </p>
//                     ) : (
//                       dhlRates.map((rate) => (
//                         <label
//                           key={rate.code}
//                           className={`flex items-center justify-between gap-4 border rounded-md p-3 cursor-pointer transition ${
//                             selectedDhlServiceCode === rate.code
//                               ? "border-[#CBA61F] bg-[#fff9e8]"
//                               : "border-gray-200 hover:border-gray-300"
//                           }`}
//                         >
//                           <div className="flex items-center gap-3">
//                             <input
//                               type="radio"
//                               name="dhl_service"
//                               checked={selectedDhlServiceCode === rate.code}
//                               onChange={() => onSelectDhlService(rate.code)}
//                               className="text-[#CBA61F] focus:ring-[#CBA61F]"
//                             />
//                             <div>
//                               <p className="text-sm text-gray-800">{rate.name}</p>
//                               {rate.estimate && (
//                                 <p className="text-xs text-gray-500 mt-0.5">{rate.estimate}</p>
//                               )}
//                             </div>
//                           </div>
//                           <span className="text-sm font-medium text-gray-800">
//                             {formatMoney(rate.price, rate.currency || currency)}
//                           </span>
//                         </label>
//                       ))
//                     )}
//                   </div>
//                 )}
//               </div>
//             );
//           })
//         )}

//         {partnerError && <p className="text-xs text-red-500">{partnerError}</p>}
//       </div>

//       <button
//         type="button"
//         onClick={onContinue}
//         className="bg-[#FFCA0A] w-full mt-6 py-3.5 text-xs sm:text-sm tracking-[0.2em] font-semibold hover:bg-[#e6b600] transition-colors"
//       >
//         {t("shippingForm.continue", "CONTINUE TO REVIEW")}
//       </button>
//     </>
//   );
// }





import { useState, useEffect, useCallback, useRef } from "react";
import { FiTruck, FiEdit2, FiInfo } from "react-icons/fi";
import { useTranslation } from "react-i18next"; // CHANGED
import { getAddressesAPI } from "../../api/auth";
import { COUNTRIES } from "../../utils/countries";
import { formatMoney, parseAmount } from "../../utils/currency";
import { extractErrorMessage } from "../../utils/errorHandler";
import { isDhlPartner } from "../../utils/dhl"; // NEW

const inputBase =
  "w-full border rounded-sm px-4 py-3 text-sm outline-none transition-all placeholder:text-gray-400 bg-white";
const inputOk = "border-gray-200 focus:border-[#CBA61F] focus:ring-1 focus:ring-[#CBA61F]";
const inputErr = "border-red-400 focus:border-red-400 focus:ring-1 focus:ring-red-300 bg-red-50";

const EMPTY_ADDRESS_FIELDS = {
  first_name: "",
  last_name: "",
  address_line_1: "",
  address_line_2: "",
  city: "",
  state: "",
  postal_code: "",
  country: "",
  phone: "",
};

function Field({ error, children }) {
  return (
    <div>
      {children}
      {error && <p className="mt-1 text-xs text-red-500">{error}</p>}
    </div>
  );
}

export default function ShippingForm({
  form,
  setForm,
  touched,
  fieldErrors,
  handleChange,
  handleBlur,
  onContinue,
  partners = [],
  partnersLoading = false,
  selectedPartnerId = null,
  onSelectPartner,
  partnerError = "",
  currency = "AED",
  onSaveAddress,
  // NEW: DHL live rates (all values come from the backend)
  dhlRates = [],
  dhlRatesLoading = false,
  dhlRatesError = "",
  dhlAddressReady = false,
  selectedDhlServiceCode = null,
  onSelectDhlService,
  // NEW: Local Same-Day Delivery (a WhatsApp request, not a normal order)
  localDeliverySelected = false,
  onSelectLocalDelivery,
  localDeliveryLoading = false,
  localDeliveryMessage = null, // { type: "success" | "error", text, whatsappUrl }
}) {
  const { t } = useTranslation(); // CHANGED

  // No shipping partner is active while Local Same-Day Delivery is selected
  const activePartnerId = localDeliverySelected ? null : selectedPartnerId;

  const ic = (name) =>
    `${inputBase} ${fieldErrors[name] && touched[name] ? inputErr : inputOk}`;

  const [addresses, setAddresses] = useState([]);
  const [loadingAddrs, setLoadingAddrs] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saveMsg, setSaveMsg] = useState(""); // CHANGED: holds "saved" | "updated", translated when shown
  const [saveErr, setSaveErr] = useState("");
  const [editingId, setEditingId] = useState(null);
  const isLoggedIn = !!localStorage.getItem("accessToken");

  // FIX: auto-select a saved address only once, on the initial load
  const initialSelectDone = useRef(false);

  const selectAddress = useCallback(
    (addr) => {
      if (!addr) return;
      const [first = "", ...rest] = (addr.full_name || "").trim().split(" ");
      setForm((prev) => ({
        ...prev,
        address_id: addr.id,
        first_name: first,
        last_name: rest.join(" "),
        address_line_1: addr.address_line_1 || "",
        address_line_2: addr.address_line_2 || "",
        city: addr.city || "",
        state: addr.state || "",
        postal_code: addr.postal_code || "",
        country: addr.country || "",
        phone: addr.phone || "",
      }));
    },
    [setForm]
  );

  const loadAddresses = useCallback(async () => {
    const res = await getAddressesAPI();
    const list = Array.isArray(res.data)
      ? res.data
      : (res.data?.results || res.data?.addresses || res.data?.data || []);
    setAddresses(list);
    return list;
  }, []);

  // FIX: runs once on mount (and if login state changes), not on every form change
  useEffect(() => {
    if (!isLoggedIn) return;
    setLoadingAddrs(true);
    loadAddresses()
      .then((list) => {
        if (initialSelectDone.current) return;
        initialSelectDone.current = true;

        if (list.length > 0 && !form.address_id) {
          const defaultAddr = list.find((a) => a.is_default) || list[0];
          selectAddress(defaultAddr);
        } else if (form.address_id && list.length > 0) {
          const current = list.find((a) => a.id === form.address_id);
          if (current && !form.first_name && !form.address_line_1) {
            selectAddress(current);
          }
        }
      })
      .catch(console.error)
      .finally(() => setLoadingAddrs(false));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isLoggedIn]);

  const clearMessages = () => {
    setSaveMsg("");
    setSaveErr("");
  };

  // Open the form pre-filled with the chosen saved address
  const handleEditClick = (addr) => {
    clearMessages();
    const [first = "", ...rest] = (addr.full_name || "").trim().split(" ");
    setEditingId(addr.id);
    setForm((prev) => ({
      ...prev,
      address_id: "",
      first_name: first,
      last_name: rest.join(" "),
      address_line_1: addr.address_line_1 || "",
      address_line_2: addr.address_line_2 || "",
      city: addr.city || "",
      state: addr.state || "",
      postal_code: addr.postal_code || "",
      country: addr.country || "",
      phone: addr.phone || "",
    }));
  };

  const handleCancelEdit = () => {
    const id = editingId;
    clearMessages();
    setEditingId(null);
    if (id) {
      const original = addresses.find((a) => a.id === id);
      if (original) {
        selectAddress(original);
        return;
      }
    }
    setForm((prev) => ({ ...prev, ...EMPTY_ADDRESS_FIELDS, address_id: id ?? "" }));
  };

  const handleSaveClick = async () => {
    clearMessages();
    setSaving(true);
    try {
      const current = addresses.find((a) => a.id === editingId);
      const saved = await onSaveAddress(editingId, current?.is_default ?? false);
      const list = await loadAddresses();

      const newId =
        editingId ??
        saved?.id ??
        saved?.address?.id ??
        saved?.address_id ??
        (list.length ? Math.max(...list.map((a) => a.id)) : "");

      setEditingId(null);
      const savedObj = list.find((a) => a.id === newId);
      if (savedObj) {
        selectAddress(savedObj);
      } else {
        setForm((prev) => ({ ...prev, ...EMPTY_ADDRESS_FIELDS, address_id: newId }));
      }
      setSaveMsg(editingId ? "updated" : "saved"); // CHANGED
    } catch (err) {
      setSaveErr(
        extractErrorMessage(err, t("shippingForm.save_failed", "Could not save the address.")) // CHANGED
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <>
      <div className="flex items-center gap-3 mb-2">
        <FiTruck className="text-[#CBA61F]" size={18} />
        <h2 className="text-sm tracking-[0.15em] font-medium uppercase">
          {t("shippingForm.title", "Shipping Information")}
        </h2>
      </div>
      <hr className="border-gray-100" />

      {/* Saved Addresses (if logged in) */}
      {isLoggedIn && addresses.length > 0 && (
        <div className="mb-6 space-y-3">
          <p className="text-sm font-medium text-gray-700">
            {t("shippingForm.select_saved", "Select a Saved Address:")}
          </p>
          <div className="grid grid-cols-1 gap-3">
            {addresses.map((addr) => (
              <label
                key={addr.id}
                className={`flex items-start gap-3 border rounded-md p-4 cursor-pointer transition ${
                  form.address_id === addr.id ? "border-[#CBA61F] bg-[#fff9e8]" : "border-gray-200 hover:border-gray-300"
                }`}
              >
                <input
                  type="radio"
                  name="address_id"
                  value={addr.id}
                  checked={form.address_id === addr.id}
                  onChange={() => {
                    clearMessages();
                    setEditingId(null);
                    selectAddress(addr);
                  }}
                  className="mt-1 text-[#CBA61F] focus:ring-[#CBA61F]"
                />
                <div className="flex-1">
                  <p className="font-medium text-sm text-gray-800">{addr.full_name}</p>
                  <p className="text-xs text-gray-500 mt-0.5">
                    {addr.address_line_1} {addr.address_line_2 && `, ${addr.address_line_2}`}
                  </p>
                  <p className="text-xs text-gray-500">
                    {addr.city}, {addr.state} {addr.postal_code}, {addr.country}
                  </p>
                  <p className="text-xs text-gray-500 mt-1">
                    {t("shippingForm.phone_label", "Phone")}: {addr.phone}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    handleEditClick(addr);
                  }}
                  className="flex items-center gap-1 text-xs text-gray-600 hover:text-[#3D1613] transition shrink-0"
                >
                  <FiEdit2 size={13} /> {t("shippingForm.edit", "Edit")}
                </button>
              </label>
            ))}
            <label
              className={`flex items-center gap-3 border rounded-md p-4 cursor-pointer transition ${
                !form.address_id && !editingId ? "border-[#CBA61F] bg-[#fff9e8]" : "border-gray-200 hover:border-gray-300"
              }`}
            >
              <input
                type="radio"
                name="address_id"
                value=""
                checked={!form.address_id && !editingId}
                onChange={() => {
                  clearMessages();
                  setEditingId(null);
                  setForm((f) => ({ ...f, ...EMPTY_ADDRESS_FIELDS, address_id: "" }));
                }}
                className="text-[#CBA61F] focus:ring-[#CBA61F]"
              />
              <span className="font-medium text-sm text-gray-800">
                {t("shippingForm.new_address", "Enter a new address")}
              </span>
            </label>
          </div>
        </div>
      )}

      {saveMsg && form.address_id && (
        <p className="text-xs text-green-600 mb-3">
          {saveMsg === "updated"
            ? t("shippingForm.address_updated", "Address updated.")
            : t("shippingForm.address_saved", "Address saved.")}
        </p>
      )}

      {/* Email (Always shown) */}
      <Field error={touched.email && fieldErrors.email}>
        <input
          className={ic("email")}
          name="email"
          placeholder={t("shippingForm.email", "Email Address *")}
          type="email"
          value={form.email}
          onChange={handleChange}
          onBlur={handleBlur}
        />
      </Field>

      {/* Manual Address Fields */}
      {!form.address_id && (
        <div className="space-y-4 mt-4">
          {editingId && (
            <p className="text-sm font-medium text-gray-700">
              {t("shippingForm.editing_saved", "Editing saved address")}
            </p>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Field error={touched.first_name && fieldErrors.first_name}>
              <input
                className={ic("first_name")}
                name="first_name"
                placeholder={t("shippingForm.first_name", "First Name *")}
                value={form.first_name}
                onChange={handleChange}
                onBlur={handleBlur}
              />
            </Field>
            <Field error={touched.last_name && fieldErrors.last_name}>
              <input
                className={ic("last_name")}
                name="last_name"
                placeholder={t("shippingForm.last_name", "Last Name *")}
                value={form.last_name}
                onChange={handleChange}
                onBlur={handleBlur}
              />
            </Field>
          </div>

          <Field error={touched.address_line_1 && fieldErrors.address_line_1}>
            <input
              className={ic("address_line_1")}
              name="address_line_1"
              placeholder={t("shippingForm.address_line_1", "Street Address 1 *")}
              maxLength={45}
              value={form.address_line_1}
              onChange={handleChange}
              onBlur={handleBlur}
            />
          </Field>

          <Field error={touched.address_line_2 && fieldErrors.address_line_2}>
            <input
              className={ic("address_line_2")}
              name="address_line_2"
              placeholder={t("shippingForm.address_line_2", "Street Address 2 (Optional)")}
              value={form.address_line_2}
              onChange={handleChange}
              onBlur={handleBlur}
            />
          </Field>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 items-start">
            <Field error={touched.city && fieldErrors.city}>
              <input
                className={ic("city")}
                name="city"
                placeholder={t("shippingForm.city", "City *")}
                value={form.city}
                onChange={handleChange}
                onBlur={handleBlur}
              />
            </Field>
            <Field error={touched.state && fieldErrors.state}>
              <input
                className={ic("state")}
                name="state"
                placeholder={t("shippingForm.state", "State *")}
                value={form.state}
                onChange={handleChange}
                onBlur={handleBlur}
              />
            </Field>
            <Field error={touched.postal_code && fieldErrors.postal_code}>
              <input
                className={ic("postal_code")}
                name="postal_code"
                placeholder={t("shippingForm.postal_code", "Postal Code *")}
                value={form.postal_code}
                onChange={handleChange}
                onBlur={handleBlur}
              />
              {!(touched.postal_code && fieldErrors.postal_code) && !form.postal_code && (
                <div className="mt-1.5 flex items-start gap-1.5 text-[11px] leading-snug text-gray-500">
                  <FiInfo size={12} className="mt-[1px] shrink-0 text-[#CBA61F]" />
                  <p>
                    {t("shippingForm.no_postal", "No postal code?")}{" "}
                    <button
                      type="button"
                      onClick={() => setForm((prev) => ({ ...prev, postal_code: "0000" }))}
                      className="font-semibold text-[#3D1613] underline underline-offset-2 hover:text-[#CBA61F]"
                    >
                      {t("shippingForm.use_0000", "Use 0000")}
                    </button>{" "}
                    {t("shippingForm.to_continue", "to continue.")}
                  </p>
                </div>
              )}
            </Field>
            <Field error={touched.country && fieldErrors.country}>
              <select
                className={ic("country")}
                name="country"
                value={form.country}
                onChange={handleChange}
                onBlur={handleBlur}
              >
                <option value="">{t("shippingForm.country", "Country *")}</option>
                {COUNTRIES.map((c) => (
                  <option key={c.code} value={c.code}>
                    {c.name}
                  </option>
                ))}
              </select>
            </Field>
          </div>

          <Field error={touched.phone && fieldErrors.phone}>
            <input
              className={ic("phone")}
              name="phone"
              placeholder={t("shippingForm.phone", "Phone Number *")}
              type="tel"
              value={form.phone}
              onChange={handleChange}
              onBlur={handleBlur}
            />
          </Field>

          {/* Save / update address (logged-in users only) */}
          {isLoggedIn && onSaveAddress && (
            <div>
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={handleSaveClick}
                  disabled={saving}
                  className="border border-[#CBA61F] text-[#3D1613] px-5 py-2.5 text-xs tracking-[0.15em] font-semibold hover:bg-[#fff9e8] transition-colors disabled:opacity-60 flex items-center gap-2"
                >
                  {saving ? (
                    <>
                      <span className="w-3.5 h-3.5 border-2 border-[#CBA61F]/40 border-t-[#CBA61F] rounded-full animate-spin" />
                      {t("shippingForm.saving", "SAVING...")}
                    </>
                  ) : editingId ? (
                    t("shippingForm.update_address", "UPDATE ADDRESS")
                  ) : (
                    t("shippingForm.save_address", "SAVE ADDRESS")
                  )}
                </button>

                {editingId && (
                  <button
                    type="button"
                    onClick={handleCancelEdit}
                    disabled={saving}
                    className="text-xs text-gray-500 hover:text-gray-800 underline"
                  >
                    {t("shippingForm.cancel", "Cancel")}
                  </button>
                )}
              </div>
              {saveErr && <p className="mt-2 text-xs text-red-500">{saveErr}</p>}
            </div>
          )}
        </div>
      )}

      {/* Shipping method */}
      <div className="mt-6 space-y-3">
        <p className="text-sm font-medium text-gray-700">
          {t("shippingForm.partners", "Shipping Partners")}
        </p>

        {partnersLoading ? (
          <p className="text-xs text-gray-400">
            {t("shippingForm.loading_options", "Loading shipping options…")}
          </p>
        ) : partners.length === 0 ? (
          <p className="text-xs text-red-500">
            {t(
              "shippingForm.no_options",
              "No shipping options are available right now. Please try again later."
            )}
          </p>
        ) : (
          partners.map((p) => {
            const isDhl = isDhlPartner(p);

            const deliveryEstimate =
              p.estimated_delivery ||
              p.delivery_time ||
              p.estimated_days ||
              (p.min_delivery_days && p.max_delivery_days
                ? t("shippingForm.days_range", "{{min}} - {{max}} days", {
                    min: p.min_delivery_days,
                    max: p.max_delivery_days,
                  })
                : null);

            return (
              <div key={p.id}>
                <label
                  className={`flex items-center justify-between gap-4 border rounded-md p-4 cursor-pointer transition ${
                    activePartnerId === p.id
                      ? "border-[#CBA61F] bg-[#fff9e8]"
                      : "border-gray-200 hover:border-gray-300"
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <input
                      type="radio"
                      name="shipping_partner"
                      checked={activePartnerId === p.id}
                      onChange={() => onSelectPartner(p.id)}
                      className="text-[#CBA61F] focus:ring-[#CBA61F]"
                    />
                    <div>
                      <p className="font-medium text-sm text-gray-800">{p.name}</p>
                      {deliveryEstimate && !isDhl && (
                        <p className="text-xs text-gray-500 mt-0.5">{deliveryEstimate}</p>
                      )}
                    </div>
                  </div>
                  {/* DHL never shows the stored static charge: its price comes from live rates */}
                  <span className="text-sm font-medium text-gray-800">
                    {isDhl
                      ? t("shippingForm.live_rates", "Live rates")
                      : (parseAmount(p.shipping_charge) ?? 0) > 0
                        ? formatMoney(parseAmount(p.shipping_charge), p.currency || currency)
                        : t("shippingForm.free", "Free")}
                  </span>
                </label>

                {/* DHL services, shown once DHL is selected */}
                {isDhl && activePartnerId === p.id && (
                  <div className="mt-2 border border-gray-200 rounded-md p-4 bg-white space-y-2">
                    <p className="text-xs font-medium text-gray-700">
                      {t("shippingForm.dhl_services", "Choose a DHL service")}
                    </p>

                    {!dhlAddressReady ? (
                      <p className="text-xs text-gray-500">
                        {t(
                          "shippingForm.dhl_enter_address",
                          "Enter your delivery address to see DHL rates."
                        )}
                      </p>
                    ) : dhlRatesLoading ? (
                      <p className="text-xs text-gray-400">
                        {t("shippingForm.dhl_loading", "Fetching DHL rates…")}
                      </p>
                    ) : dhlRatesError ? (
                      <p className="text-xs text-red-500">{dhlRatesError}</p>
                    ) : dhlRates.length === 0 ? (
                      <p className="text-xs text-red-500">
                        {t(
                          "shippingForm.dhl_none",
                          "No DHL services are available for this address."
                        )}
                      </p>
                    ) : (
                      dhlRates.map((rate) => (
                        <label
                          key={rate.code}
                          className={`flex items-center justify-between gap-4 border rounded-md p-3 cursor-pointer transition ${
                            selectedDhlServiceCode === rate.code
                              ? "border-[#CBA61F] bg-[#fff9e8]"
                              : "border-gray-200 hover:border-gray-300"
                          }`}
                        >
                          <div className="flex items-center gap-3">
                            <input
                              type="radio"
                              name="dhl_service"
                              checked={selectedDhlServiceCode === rate.code}
                              onChange={() => onSelectDhlService(rate.code)}
                              className="text-[#CBA61F] focus:ring-[#CBA61F]"
                            />
                            <div>
                              <p className="text-sm text-gray-800">{rate.name}</p>
                              {rate.estimate && (
                                <p className="text-xs text-gray-500 mt-0.5">{rate.estimate}</p>
                              )}
                            </div>
                          </div>
                          <span className="text-sm font-medium text-gray-800">
                            {formatMoney(rate.price, rate.currency || currency)}
                          </span>
                        </label>
                      ))
                    )}
                  </div>
                )}
              </div>
            );
          })
        )}

        {/* NEW: Local Same-Day Delivery (separate from the shipping partners) */}
        <div>
          <label
            className={`flex items-center justify-between gap-4 border rounded-md p-4 cursor-pointer transition ${
              localDeliverySelected
                ? "border-[#CBA61F] bg-[#fff9e8]"
                : "border-gray-200 hover:border-gray-300"
            }`}
          >
            <div className="flex items-center gap-3">
              <input
                type="radio"
                name="shipping_partner"
                checked={localDeliverySelected}
                onChange={onSelectLocalDelivery}
                className="text-[#CBA61F] focus:ring-[#CBA61F]"
              />
              <div>
                <p className="font-medium text-sm text-gray-800">
                  {t("shippingForm.local_delivery", "Local Same-Day Delivery")}
                </p>
                <p className="text-xs text-gray-500 mt-0.5">
                  {t("shippingForm.local_delivery_sub", "Confirmed with our team on WhatsApp")}
                </p>
              </div>
            </div>
            <span className="text-sm font-medium text-gray-800">
              {t("shippingForm.local_quote", "Quote on request")}
            </span>
          </label>

          {localDeliverySelected && (
            <div className="mt-2 border border-gray-200 rounded-md p-4 bg-white space-y-2">
              <p className="text-xs text-gray-600 leading-relaxed">
                {t(
                  "shippingForm.local_delivery_info",
                  "Send us a request and our team will contact you on WhatsApp to confirm availability, the delivery charge and payment. No order is placed and no payment is taken now."
                )}
              </p>

              {localDeliveryMessage && (
                <div
                  className={`text-xs rounded-sm px-3 py-2 ${
                    localDeliveryMessage.type === "success"
                      ? "bg-green-50 text-green-700 border border-green-200"
                      : "bg-red-50 text-red-600 border border-red-200"
                  }`}
                >
                  <p>{localDeliveryMessage.text}</p>
                  {localDeliveryMessage.type === "success" && localDeliveryMessage.whatsappUrl && (
                    <a
                      href={localDeliveryMessage.whatsappUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-block mt-1 font-semibold underline"
                    >
                      {t("shippingForm.open_whatsapp", "Open WhatsApp")}
                    </a>
                  )}
                </div>
              )}
            </div>
          )}
        </div>

        {partnerError && <p className="text-xs text-red-500">{partnerError}</p>}
      </div>

      <button
        type="button"
        onClick={onContinue}
        disabled={localDeliveryLoading}
        className="bg-[#FFCA0A] w-full mt-6 py-3.5 text-xs sm:text-sm tracking-[0.2em] font-semibold hover:bg-[#e6b600] transition-colors disabled:opacity-60"
      >
        {localDeliverySelected
          ? localDeliveryLoading
            ? t("shippingForm.sending_request", "SENDING REQUEST...")
            : t("shippingForm.request_local", "REQUEST LOCAL DELIVERY")
          : t("shippingForm.continue", "CONTINUE TO REVIEW")}
      </button>
    </>
  );
}