// export default function CategoryTabs({ categories = [], activeCategory, setActiveCategory }) {
//   const allTab = { id: null, name: "All Collections", slug: "all" };
//   const tabs = [allTab, ...categories];

//   return (
//     <div className="flex gap-2 overflow-x-auto scrollbar-hide pb-1">
//       {tabs.map((tab) => (
//         <button
//           key={tab.id ?? tab.slug}
//           onClick={() => setActiveCategory(tab.id)}
//           className={`px-4 py-2 text-sm border transition whitespace-nowrap shrink-0
//             ${
//               activeCategory === tab.id
//                 ? "bg-yellow-400 text-black border-yellow-400"
//                 : "border-gray-200 text-gray-500 hover:text-black"
//             }
//           `}
//         >
//           {tab.name}
//         </button>
//       ))}
//     </div>
//   );
// }




import { useCallback, useEffect, useRef, useState } from "react";
import { FiChevronLeft, FiChevronRight } from "react-icons/fi";

export default function CategoryTabs({ categories = [], activeCategory, setActiveCategory }) {
  const allTab = { id: null, name: "All Collections", slug: "all" };
  const tabs = [allTab, ...categories];

  const scrollRef = useRef(null);
  const activeRef = useRef(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(false);

  // decide which arrows to show
  const updateArrows = useCallback(() => {
    const el = scrollRef.current;
    if (!el) return;
    setCanScrollLeft(el.scrollLeft > 4);
    setCanScrollRight(el.scrollLeft + el.clientWidth < el.scrollWidth - 4);
  }, []);

  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;

    updateArrows();
    el.addEventListener("scroll", updateArrows, { passive: true });
    window.addEventListener("resize", updateArrows);

    let observer;
    if (typeof ResizeObserver !== "undefined") {
      observer = new ResizeObserver(updateArrows);
      observer.observe(el);
    }

    return () => {
      el.removeEventListener("scroll", updateArrows);
      window.removeEventListener("resize", updateArrows);
      observer?.disconnect();
    };
  }, [updateArrows, categories.length]);

  // keep the selected tab visible when it changes
  useEffect(() => {
    activeRef.current?.scrollIntoView({ behavior: "smooth", inline: "nearest", block: "nearest" });
  }, [activeCategory]);

  const scrollByAmount = (direction) => {
    const el = scrollRef.current;
    if (!el) return;
    el.scrollBy({ left: direction * Math.max(200, el.clientWidth * 0.6), behavior: "smooth" });
  };

  return (
    <div className="relative w-full min-w-0 max-w-full">
      {/* left fade + arrow */}
      {canScrollLeft && (
        <div className="absolute left-0 top-0 bottom-1 z-10 flex items-center pr-6 bg-gradient-to-r from-white via-white/90 to-transparent">
          <button
            type="button"
            aria-label="Scroll categories left"
            onClick={() => scrollByAmount(-1)}
            className="w-8 h-8 flex items-center justify-center rounded-full border border-gray-200 bg-white text-gray-600 shadow-sm hover:text-black"
          >
            <FiChevronLeft size={16} />
          </button>
        </div>
      )}

      <div
        ref={scrollRef}
        className="flex gap-2 overflow-x-auto scrollbar-hide pb-1 touch-pan-x"
      >
        {tabs.map((tab) => {
          const isActive = activeCategory === tab.id;
          return (
            <button
              key={tab.id ?? tab.slug}
              ref={isActive ? activeRef : null}
              onClick={() => setActiveCategory(tab.id)}
              className={`px-4 py-2 text-sm border transition whitespace-nowrap shrink-0
                ${
                  isActive
                    ? "bg-yellow-400 text-black border-yellow-400"
                    : "border-gray-200 text-gray-500 hover:text-black"
                }
              `}
            >
              {tab.name}
            </button>
          );
        })}
      </div>

      {/* right fade + arrow */}
      {canScrollRight && (
        <div className="absolute right-0 top-0 bottom-1 z-10 flex items-center pl-6 bg-gradient-to-l from-white via-white/90 to-transparent">
          <button
            type="button"
            aria-label="Scroll categories right"
            onClick={() => scrollByAmount(1)}
            className="w-8 h-8 flex items-center justify-center rounded-full border border-gray-200 bg-white text-gray-600 shadow-sm hover:text-black"
          >
            <FiChevronRight size={16} />
          </button>
        </div>
      )}
    </div>
  );
}