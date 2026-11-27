import React from "react";
import { FaHeart } from "react-icons/fa";
import { LuShoppingBag } from "react-icons/lu";
import { Link, useNavigate } from "react-router-dom";
import { useWishlistToggle } from "../../hooks/useWishlistToggle";
import { useAddToCart } from "../../hooks/useAddToCart";
import { useProductSizePricing } from "../../hooks/useProductSizePricing";

const IMAGE_PLACEHOLDER = "https://via.placeholder.com/400x500?text=Product";

export default function ProductCard({ product }) {
  const navigate = useNavigate();
  const { handleAddToCart, loading: cartLoading } = useAddToCart();
  const { handleToggle, isWishlisted } = useWishlistToggle();
  const { productForCart } = useProductSizePricing(product);

  const productImage =
    product.images?.[0] || product.image || IMAGE_PLACEHOLDER;

  return (
    <div className="bg-white group cursor-pointer">
      <div className="border border-gray-200 bg-[#f7f1e7] p-3 relative overflow-hidden">
        <button
          onClick={(e) => {
            e.preventDefault();
            handleToggle(product);
          }}
          className={`absolute top-2 right-2 flex items-center justify-center w-11 h-11 rounded-full bg-white shadow transition
            ${isWishlisted(product.id) ? "border border-[#CBA61F]" : ""}`}
        >
          <FaHeart
            size={22}
            className={`${isWishlisted(product.id) ? "text-[#CBA61F]" : "text-gray-300 hover:text-gray-400"}`}
          />
        </button>

        <Link to={`/product/${product.id}`}>
          <div className=" w-full overflow-hidden flex items-center justify-center">
            <img
              src={productImage}
              alt={product.name}
              loading="lazy"
              className="max-w-[400px] md:h-[400px] h-[200px] object-cover"
              onError={(e) => {
                e.currentTarget.src = IMAGE_PLACEHOLDER;
              }}
            />
          </div>
        </Link>

        <div
          className="
          flex gap-2 items-center justify-center w-full mt-3
          md:absolute md:bottom-0 md:left-0 md:px-3 md:py-4 z-10
          md:transition-all md:duration-300
          md:translate-y-full md:opacity-0 group-hover:translate-y-0 group-hover:opacity-100
        "
        >
          <Link to={`/product/${product.id}`} className="w-full">
            <button className="bg-yellow-400 text-xs md:text-sm p-2 w-full">
              Buy Now
            </button>
          </Link>

          <button
            onClick={async (e) => {
              e.preventDefault();
              e.stopPropagation();
              // CHANGED: size-priced products need a size first, so open the product page
              if (product.hasSizePricing) {
                navigate(`/product/${product.id}`);
                return;
              }
              await handleAddToCart(productForCart);
            }}
            disabled={cartLoading}
            className="bg-gray-50 p-2 shrink-0 disabled:opacity-50"
          >
            {cartLoading ? (
              <span className="w-4 h-4 border-2 border-gray-400 border-t-gray-700 rounded-full animate-spin block" />
            ) : (
              <LuShoppingBag />
            )}
          </button>
        </div>
      </div>

      <Link to={`/product/${product.id}`}>
        <div className="text-center text-black py-3 px-2">
          <p className="text-sm sm:text-base font-medium">{product.name}</p>
          <p className="text-xs sm:text-sm text-gray-500">
            {product.categoryName === "Fine Art" || product.hasSizePricing
              ? `Starts from ${product.price}`
              : product.price}
          </p>
        </div>
      </Link>
    </div>
  );
}



// import React from "react";
// import { FaHeart } from "react-icons/fa";
// import { LuShoppingBag } from "react-icons/lu";
// import { Link, useNavigate } from "react-router-dom";
// import { useWishlistToggle } from "../../hooks/useWishlistToggle";
// import { useAddToCart } from "../../hooks/useAddToCart";
// import { useProductSizePricing } from "../../hooks/useProductSizePricing";

// const IMAGE_PLACEHOLDER = "https://via.placeholder.com/400x500?text=Product";

// export default function ProductCard({ product }) {
//   const navigate = useNavigate();
//   const { handleAddToCart, loading: cartLoading } = useAddToCart();
//   const { handleToggle, isWishlisted } = useWishlistToggle();
//   const { productForCart } = useProductSizePricing(product);

//   const productImage =
//     product.images?.[0] || product.image || IMAGE_PLACEHOLDER;

//   return (
//     <div className="bg-white group cursor-pointer">
//       <div className="border border-gray-200 bg-gray-100 p-0 relative overflow-hidden">
//         <button
//           onClick={(e) => {
//             e.preventDefault();
//             handleToggle(product);
//           }}
//           className={`absolute top-2 right-2 z-10 flex items-center justify-center w-11 h-11 rounded-full bg-white shadow transition
//             ${isWishlisted(product.id) ? "border border-[#CBA61F]" : ""}`}
//         >
//           <FaHeart
//             size={22}
//             className={`${isWishlisted(product.id) ? "text-[#CBA61F]" : "text-gray-300 hover:text-gray-400"}`}
//           />
//         </button>

//         <Link to={`/product/${product.id}`}>
//           {/* Whole photo is always visible; a blurred copy fills the empty space.
//               To change the box size, edit the heights below. */}
//           <div className="relative w-full h-[260px] md:h-[320px] overflow-hidden">
//             <img
//               src={productImage}
//               alt=""
//               aria-hidden="true"
//               className="absolute inset-0 w-full h-full object-cover blur-2xl scale-110 opacity-70"
//             />
//             <img
//               src={productImage}
//               alt={product.name}
//               loading="lazy"
//               className="relative w-full h-full object-contain"
//               onError={(e) => {
//                 e.currentTarget.src = IMAGE_PLACEHOLDER;
//               }}
//             />
//           </div>
//         </Link>

//         <div
//           className="
//           flex gap-2 items-center justify-center w-full mt-3
//           md:absolute md:bottom-0 md:left-0 md:px-3 md:py-4 z-10
//           md:transition-all md:duration-300
//           md:translate-y-full md:opacity-0 group-hover:translate-y-0 group-hover:opacity-100
//         "
//         >
//           <Link to={`/product/${product.id}`} className="w-full">
//             <button className="bg-yellow-400 text-xs md:text-sm p-2 w-full">
//               Buy Now
//             </button>
//           </Link>

//           <button
//             onClick={async (e) => {
//               e.preventDefault();
//               e.stopPropagation();
//               // size-priced products need a size first, so open the product page
//               if (product.hasSizePricing) {
//                 navigate(`/product/${product.id}`);
//                 return;
//               }
//               await handleAddToCart(productForCart);
//             }}
//             disabled={cartLoading}
//             className="bg-gray-50 p-2 shrink-0 disabled:opacity-50"
//           >
//             {cartLoading ? (
//               <span className="w-4 h-4 border-2 border-gray-400 border-t-gray-700 rounded-full animate-spin block" />
//             ) : (
//               <LuShoppingBag />
//             )}
//           </button>
//         </div>
//       </div>

//       <Link to={`/product/${product.id}`}>
//         <div className="text-center text-black py-3 px-2">
//           <p className="text-sm sm:text-base font-medium">{product.name}</p>
//           <p className="text-xs sm:text-sm text-gray-500">
//             {product.categoryName === "Fine Art" || product.hasSizePricing
//               ? `Starts from ${product.price}`
//               : product.price}
//           </p>
//         </div>
//       </Link>
//     </div>
//   );
// }