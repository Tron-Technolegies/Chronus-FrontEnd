// import { useCallback, useRef } from "react";
// import { useTranslation } from "react-i18next";

// const STEP = 500;

// const ProductPriceFilter = ({
//   priceRange,
//   setPriceRange,
//   onApply,
//   min = 0,
//   max = 100000,
// }) => {
//   const { t } = useTranslation();
//   const dragRef = useRef(null);

//   const clamp = useCallback((value, lower, upper) => Math.min(Math.max(value, lower), upper), []);
//   const toStep = useCallback((value) => Math.round(value / STEP) * STEP, []);

//   const minVal = clamp(priceRange?.[0] ?? min, min, max - STEP);
//   const maxVal = clamp(priceRange?.[1] ?? max, minVal + STEP, max);

//   const getPercent = useCallback(
//     (value) => Math.round(((value - min) / (max - min)) * 100),
//     [min, max],
//   );

//   const formatPrice = (val) =>
//     `$${Number(val).toLocaleString("en-US", { minimumFractionDigits: 0 })}`;

//   const minPercent = getPercent(minVal);
//   const maxPercent = getPercent(maxVal);

//   const updateMin = useCallback(
//     (value) => {
//       const nextMin = clamp(toStep(value), min, maxVal - STEP);
//       setPriceRange([nextMin, maxVal]);
//     },
//     [clamp, maxVal, min, setPriceRange, toStep],
//   );

//   const updateMax = useCallback(
//     (value) => {
//       const nextMax = clamp(toStep(value), minVal + STEP, max);
//       setPriceRange([minVal, nextMax]);
//     },
//     [clamp, max, minVal, setPriceRange, toStep],
//   );

//   const startNumberDrag = useCallback(
//     (e, target) => {
//       if (e.pointerType === "mouse" && e.button !== 0) return;

//       dragRef.current = {
//         target,
//         startX: e.clientX,
//         startMin: minVal,
//         startMax: maxVal,
//       };

//       const onMove = (moveEvent) => {
//         if (!dragRef.current) return;

//         const deltaX = moveEvent.clientX - dragRef.current.startX;
//         const offset = Math.round(deltaX / 8) * STEP;

//         if (dragRef.current.target === "min") {
//           updateMin(dragRef.current.startMin + offset);
//           return;
//         }

//         updateMax(dragRef.current.startMax + offset);
//       };

//       const onUp = () => {
//         dragRef.current = null;
//         window.removeEventListener("pointermove", onMove);
//         window.removeEventListener("pointerup", onUp);
//       };

//       window.addEventListener("pointermove", onMove);
//       window.addEventListener("pointerup", onUp);
//     },
//     [maxVal, minVal, updateMax, updateMin],
//   );

//   return (
//     <div className="w-full px-4 md:px-5 py-5 border-b border-gray-200 lg:sticky lg:top-24">
//       <div className="flex justify-between items-center mb-4">
//         <span className="text-sm font-semibold text-gray-900">{t("shop.price_filter.title")}</span>
//         <span className="text-xs text-gray-400">{formatPrice(max)}</span>
//       </div>

//       <div className="relative w-full h-6 flex items-center mb-4">
//         <div className="absolute w-full h-[3px] bg-gray-200 rounded-full" />

//         <div
//           className="absolute h-[3px] bg-gray-900 rounded-full"
//           style={{
//             left: `${minPercent}%`,
//             width: `${maxPercent - minPercent}%`,
//           }}
//         />

//         <input
//           type="range"
//           min={min}
//           max={max}
//           step={STEP}
//           value={minVal}
//           onChange={(e) => updateMin(Number(e.target.value))}
//           className="price-thumb absolute w-full appearance-none bg-transparent cursor-pointer"
//           style={{ zIndex: minVal > max - STEP * 2 ? 5 : 3 }}
//         />

//         <input
//           type="range"
//           min={min}
//           max={max}
//           step={STEP}
//           value={maxVal}
//           onChange={(e) => updateMax(Number(e.target.value))}
//           className="price-thumb absolute w-full appearance-none bg-transparent cursor-pointer"
//           style={{ zIndex: 4 }}
//         />
//       </div>

//       <div className="grid grid-cols-1 sm:grid-cols-[1fr_auto_1fr] items-center gap-2">
//         <label className="text-[11px] text-gray-500 uppercase tracking-wide flex flex-col gap-1">
//           {t("shop.price_filter.min")}
//           <input
//             type="number"
//             min={min}
//             max={maxVal - STEP}
//             step={STEP}
//             value={minVal}
//             onChange={(e) => updateMin(Number(e.target.value))}
//             onPointerDown={(e) => startNumberDrag(e, "min")}
//             className="w-full bg-gray-50 border border-gray-200 rounded-md py-2 text-xs sm:text-sm text-center touch-none"
//           />
//         </label>

//         <span className="hidden sm:inline text-xs text-gray-400">-</span>

//         <label className="text-[11px] text-gray-500 uppercase tracking-wide flex flex-col gap-1">
//           {t("shop.price_filter.max")}
//           <input
//             type="number"
//             min={minVal + STEP}
//             max={max}
//             step={STEP}
//             value={maxVal}
//             onChange={(e) => updateMax(Number(e.target.value))}
//             onPointerDown={(e) => startNumberDrag(e, "max")}
//             className="w-full bg-gray-50 border border-gray-200 rounded-md py-2 text-xs sm:text-sm text-center touch-none"
//           />
//         </label>
//       </div>

//       {typeof onApply === "function" && (
//         <button
//           type="button"
//           onClick={onApply}
//           className="mt-4 w-full py-2.5 text-xs tracking-widest font-semibold bg-[#FFCA0A] text-black rounded-md"
//         >
//           {t("shop.price_filter.apply")}
//         </button>
//       )}

//       <style>{`
//         .price-thumb::-webkit-slider-thumb {
//           -webkit-appearance: none;
//           width: 18px;
//           height: 18px;
//           border-radius: 50%;
//           background: #111827;
//           border: 2px solid white;
//           box-shadow: 0 2px 6px rgba(0,0,0,0.25);
//           cursor: pointer;
//           transition: transform 0.15s ease;
//         }

//         .price-thumb::-webkit-slider-thumb:hover {
//           transform: scale(1.15);
//         }

//         .price-thumb::-moz-range-thumb {
//           width: 18px;
//           height: 18px;
//           border-radius: 50%;
//           background: #111827;
//           border: 2px solid white;
//           cursor: pointer;
//         }

//         .price-thumb:focus {
//           outline: none;
//         }

//         .price-thumb {
//           touch-action: none;
//         }
//       `}</style>
//     </div>
//   );
// };

// export default ProductPriceFilter;




import { useState } from "react";
import { useTranslation } from "react-i18next";

const STEP = 500;

const clamp = (value, lower, upper) => Math.min(Math.max(value, lower), upper);
const toStep = (value) => Math.round(value / STEP) * STEP;
const formatPrice = (value) => `$${Number(value).toLocaleString("en-US")}`;

// Holds what the user is typing and commits it only on blur or Enter,
// so partial values like "1" are not clamped mid-typing.
const PriceInput = ({ label, value, onCommit }) => {
  const [draft, setDraft] = useState(null);

  const commit = () => {
    if (draft !== null && draft.trim() !== "") onCommit(Number(draft));
    setDraft(null);
  };

  return (
    <label className="min-w-0 text-[11px] text-gray-500 uppercase tracking-wide flex flex-col gap-1">
      {label}
      <input
        type="number"
        inputMode="numeric"
        value={draft ?? value}
        onChange={(e) => setDraft(e.target.value)}
        onBlur={commit}
        onKeyDown={(e) => {
          if (e.key === "Enter") e.currentTarget.blur();
        }}
        className="w-full min-w-0 bg-gray-50 border border-gray-200 rounded-md py-2 text-xs sm:text-sm text-center"
      />
    </label>
  );
};

const ProductPriceFilter = ({
  priceRange,
  setPriceRange,
  onApply,
  min = 0,
  max = 100000,
}) => {
  const { t } = useTranslation();

  // Snap the bounds to the step so both thumbs can reach the ends.
  const lowest = Math.floor(min / STEP) * STEP;
  const highest = Math.max(Math.ceil(max / STEP) * STEP, lowest + STEP);

  const minVal = clamp(priceRange?.[0] ?? lowest, lowest, highest - STEP);
  const maxVal = clamp(priceRange?.[1] ?? highest, minVal + STEP, highest);

  const getPercent = (value) => ((value - lowest) / (highest - lowest)) * 100;
  const minPercent = getPercent(minVal);
  const maxPercent = getPercent(maxVal);

  const updateMin = (value) =>
    setPriceRange([clamp(toStep(value), lowest, maxVal - STEP), maxVal]);

  const updateMax = (value) =>
    setPriceRange([minVal, clamp(toStep(value), minVal + STEP, highest)]);

  return (
    <div className="w-full px-4 md:px-5 py-5 border-b border-gray-200 lg:sticky lg:top-24">
      <div className="flex flex-wrap justify-between items-center gap-1 mb-4">
        <span className="text-sm font-semibold text-gray-900">{t("shop.price_filter.title")}</span>
        <span className="text-xs text-gray-400">
          {formatPrice(minVal)} - {formatPrice(maxVal)}
        </span>
      </div>

      <div className="relative w-full h-6 mb-4">
        <div className="absolute top-1/2 -translate-y-1/2 w-full h-[3px] bg-gray-200 rounded-full" />
        <div
          className="absolute top-1/2 -translate-y-1/2 h-[3px] bg-gray-900 rounded-full"
          style={{ left: `${minPercent}%`, width: `${maxPercent - minPercent}%` }}
        />

        <input
          type="range"
          min={lowest}
          max={highest}
          step={STEP}
          value={minVal}
          aria-label={t("shop.price_filter.min")}
          onChange={(e) => updateMin(Number(e.target.value))}
          className="price-thumb"
          style={{ zIndex: minPercent > 90 ? 5 : 3 }}
        />
        <input
          type="range"
          min={lowest}
          max={highest}
          step={STEP}
          value={maxVal}
          aria-label={t("shop.price_filter.max")}
          onChange={(e) => updateMax(Number(e.target.value))}
          className="price-thumb"
          style={{ zIndex: 4 }}
        />
      </div>

      <div className="grid grid-cols-[1fr_auto_1fr] items-end gap-2">
        <PriceInput label={t("shop.price_filter.min")} value={minVal} onCommit={updateMin} />
        <span className="pb-2 text-xs text-gray-400">-</span>
        <PriceInput label={t("shop.price_filter.max")} value={maxVal} onCommit={updateMax} />
      </div>

      {typeof onApply === "function" && (
        <button
          type="button"
          onClick={onApply}
          className="mt-4 w-full py-2.5 text-xs tracking-widest font-semibold bg-[#FFCA0A] text-black rounded-md"
        >
          {t("shop.price_filter.apply")}
        </button>
      )}

      <style>{`
        /* The inputs overlap, so only their thumbs may receive pointer events. */
        .price-thumb {
          position: absolute;
          inset: 0;
          width: 100%;
          height: 100%;
          margin: 0;
          -webkit-appearance: none;
          appearance: none;
          background: transparent;
          pointer-events: none;
        }

        .price-thumb::-webkit-slider-thumb {
          -webkit-appearance: none;
          width: 18px;
          height: 18px;
          border-radius: 50%;
          background: #111827;
          border: 2px solid white;
          box-shadow: 0 2px 6px rgba(0,0,0,0.25);
          cursor: pointer;
          pointer-events: auto;
          touch-action: none;
          transition: transform 0.15s ease;
        }

        .price-thumb::-webkit-slider-thumb:hover {
          transform: scale(1.15);
        }

        .price-thumb::-moz-range-thumb {
          width: 18px;
          height: 18px;
          border-radius: 50%;
          background: #111827;
          border: 2px solid white;
          cursor: pointer;
          pointer-events: auto;
        }

        .price-thumb::-moz-range-track {
          background: transparent;
        }

        .price-thumb:focus-visible::-webkit-slider-thumb {
          box-shadow: 0 0 0 3px #FFCA0A;
        }

        .price-thumb:focus-visible::-moz-range-thumb {
          box-shadow: 0 0 0 3px #FFCA0A;
        }
      `}</style>
    </div>
  );
};

export default ProductPriceFilter;