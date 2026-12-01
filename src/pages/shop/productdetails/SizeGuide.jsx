import { useState } from "react";
import { useTranslation } from "react-i18next";

// EU / UK / US conversion with the foot length each size fits (inches).
// US (Women) = US (Men) + 1.5, a common rule of thumb.
// Static, nothing is stored in the database. Edit or add rows to match the sizes you sell.
export const SIZE_CHART = [
//   { eu: "36", uk: "3", usMen: "4", usWomen: "5.5", inch: "8.9" },
//   { eu: "37", uk: "3.5", usMen: "4.5", usWomen: "6", inch: "9.1" },
//   { eu: "38", uk: "4", usMen: "5", usWomen: "6.5", inch: "9.4" },
//   { eu: "39", uk: "5", usMen: "6", usWomen: "7.5", inch: "9.6" },
//   { eu: "40", uk: "6", usMen: "7", usWomen: "8.5", inch: "10.0" },
//   { eu: "41", uk: "7", usMen: "8", usWomen: "9.5", inch: "10.4" },
//   { eu: "42", uk: "8", usMen: "9", usWomen: "10.5", inch: "10.6" },
//   { eu: "43", uk: "9", usMen: "10", usWomen: "11.5", inch: "10.8" },
//   { eu: "44", uk: "9.5", usMen: "10.5", usWomen: "12", inch: "11.0" },
//   { eu: "45", uk: "10", usMen: "11", usWomen: "12.5", inch: "11.2" },
    { eu: "36", uk: "3", usMen: "4",},
    { eu: "37", uk: "3.5", usMen: "4.5",},
    { eu: "38", uk: "4", usMen: "5",},
    { eu: "39", uk: "5", usMen: "6",},
    { eu: "40", uk: "6", usMen: "7",},
    { eu: "41", uk: "7", usMen: "8",},
    { eu: "42", uk: "8", usMen: "9",},
    { eu: "43", uk: "9", usMen: "10",},
    { eu: "44", uk: "9.5", usMen: "10.5",},
    { eu: "45", uk: "10", usMen: "11",},
];

const FOOTWEAR_WORDS = [
  "shoe", "sheo", "chappal", "sandal", "slipper",
  "sneaker", "boot", "loafer", "footwear", "flip flop",
];

// footwear = a footwear word in the name / category / subcategory,
// or every size is a plain number in the shoe range (e.g. 36, 37, 38)
export function isFootwearProduct(product, sizeNames = []) {
  const text = [
    product?.name,
    product?.category?.name ?? product?.category,
    product?.subcategory?.name ?? product?.subcategory,
  ]
    .filter((v) => typeof v === "string")
    .join(" ")
    .toLowerCase();

  if (FOOTWEAR_WORDS.some((word) => text.includes(word))) return true;

  const names = sizeNames.map((s) => String(s ?? "").trim()).filter(Boolean);
  return (
    names.length > 0 &&
    names.every((s) => /^\d+(\.\d+)?$/.test(s) && Number(s) >= 30 && Number(s) <= 50)
  );
}

// unavailableSizes (optional): EU sizes to show struck through, like sold-out sizes
export default function SizeGuide({ selectedSize = null, unavailableSizes = [] }) {
  const { t } = useTranslation();
  const [open, setOpen] = useState(false);

  const unavailable = unavailableSizes.map(String);

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="px-3 py-2 text-xs border border-gray-400 text-gray-400 hover:border-black hover:text-black transition-colors tracking-wide"
      >
        {t("shop.product_info.size_guide", "Size Guide")}
      </button>

      {open && (
        <div
          className="fixed inset-0 z-[80] flex items-center justify-center bg-black/50 px-4"
          onClick={() => setOpen(false)}
        >
          <div
            className="bg-white w-full max-w-[680px] max-h-[90vh] overflow-y-auto p-6 relative"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="absolute top-3 right-4 text-lg text-gray-400 hover:text-black"
              aria-label="Close"
            >
              ×
            </button>

            <h3 className="text-sm tracking-[0.15em] font-semibold mb-4">
              {t("shop.product_info.size_guide", "Size Guide")}
            </h3>

            <div className="overflow-x-auto w-full">
                <table className="w-full min-w-[500px] text-center text-sm text-black">
                    <thead>
                    <tr className="border-t border-b border-gray-200">
                        <th className="py-3 px-2 font-normal">Chronos Size</th>
                        <th className="py-3 px-2 font-normal">UK</th>
                        <th className="py-3 px-2 font-normal">US (Men)</th>
                    </tr>
                    </thead>

                    <tbody>
                    {SIZE_CHART.map((row) => {
                        const active = String(selectedSize) === row.eu;
                        const struck = unavailable.includes(row.eu);

                        return (
                        <tr
                            key={row.eu}
                            className={`border-b border-gray-200 ${
                            struck ? "text-gray-400 line-through" : ""
                            } ${active ? "bg-[#F5C518]/30 font-semibold" : ""}`}
                        >
                            <td className="py-3 px-2">{row.eu}</td>
                            <td className="py-3 px-2">{row.uk}</td>
                            <td className="py-3 px-2">{row.usMen}</td>
                        </tr>
                        );
                    })}
                    </tbody>
                </table>
            </div>

            <p className="text-xs text-gray-500 mt-4 leading-5">
              {t(
                "shop.product_info.size_guide_note",
                "Size conversions are approximate and may vary by brand. For the best fit, measure your foot length and refer to the product's sizing.",
              )}
            </p>
          </div>
        </div>
      )}
    </>
  );
}