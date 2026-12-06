import { useEffect, useRef, useState, useMemo } from "react";
import axios from "axios";
import Swal from "sweetalert2";
// frontpage
import {
  FaMinus,
  FaPlus,
  FaSearch,
  FaCapsules,
  FaBuilding,
  FaChevronDown,
  FaRegHeart,
  FaHeart,
} from "react-icons/fa";

import useAuth from "../../../hooks/useAuth";
import useCart from "../../../hooks/useCart";
import medisin from "../../../imges/medpharm_pharmacy.jpg";

function AllItemMedicine() {
  const { user } = useAuth();
  const { addToCart, cart, updateQuantity, removeFromCart } = useCart();

  // =====================================================
  // API URL
  // =====================================================
  const API_URL = (
    import.meta.env.VITE_API_URL || " https://medfast-server-1.onrender.com"
  ).trim();

  // =====================================================
  // STATES
  // =====================================================
  const [medicines, setMedicines] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchLoading, setSearchLoading] = useState(false);
  const [search, setSearch] = useState("");
  const [selectedCompany, setSelectedCompany] = useState("");

  // ⚡ প্রতিটি প্রোডাক্টের কার্ট কোয়ান্টিটি ট্র্যাক করার স্টেট (card1 & card2)
  const [cartQuantities, setCartQuantities] = useState({});
  const [wishlist, setWishlist] = useState({});

  // প্রথমে ১২টি প্রোডাক্ট দেখানোর লিমিট
  const [visibleLimit, setVisibleLimit] = useState(12);
  const cancelSourceRef = useRef(null);

  // =====================================================
  // COMPANIES
  // =====================================================
  const companies = [
    { name: "All Medicines", value: "" },
    { name: "Square", value: "Square" },
    { name: "Unimed Unihealth", value: "Unimed Unihealth" },
    { name: "Aci", value: "Aci" },
    { name: "Opsonin", value: "Opsonin" },
    { name: "SKF", value: "SKF" },
    { name: "Radiant", value: "Radiant" },
    { name: "Aristopharma", value: "Aristopharma" },
    { name: "Popular", value: "Popular" },
    { name: "Ibn-Sina", value: "Ibnsina" },
  ];

  // =====================================================
  // LOAD MEDICINES
  // =====================================================
  const loadMedicine = async (
    searchValue = "",
    companyValue = selectedCompany,
    isFirstLoad = false,
  ) => {
    if (cancelSourceRef.current) {
      cancelSourceRef.current.cancel();
    }

    const source = axios.CancelToken.source();
    cancelSourceRef.current = source;

    try {
      if (isFirstLoad) {
        setLoading(true);
      } else {
        setSearchLoading(true);
      }

      const res = await axios.get(`${API_URL}/api/medicines`, {
        params: {
          search: searchValue.trim(),
          company: companyValue,
          sort: "asc",
        },
        timeout: 30000,
        cancelToken: source.token,
      });

      let medicineData = [];
      if (Array.isArray(res.data?.medicines)) {
        medicineData = res.data.medicines;
      } else if (Array.isArray(res.data)) {
        medicineData = res.data;
      }

      setMedicines(medicineData);
      setVisibleLimit(12);
    } catch (error) {
      if (axios.isCancel(error)) return;

      console.error("Medicine Load Error:", error);
      setMedicines([]);

      Swal.fire({
        icon: "error",
        title: "Failed to Load Medicines",
        text:
          error?.response?.data?.message ||
          error?.message ||
          "Unable to load medicines.",
        confirmButtonColor: "#FC630A",
      });
    } finally {
      if (isFirstLoad) {
        setLoading(false);
      }
      setSearchLoading(false);
    }
  };

  // =====================================================
  // SYNC CART QUANTITIES (যদি useCart-এ cart array থাকে)
  // =====================================================
  useEffect(() => {
    if (Array.isArray(cart) && cart.length > 0) {
      const qMap = {};
      cart.forEach((item) => {
        if (item?._id) {
          qMap[item._id] = item.quantity || 1;
        }
      });
      setCartQuantities((prev) => ({ ...prev, ...qMap }));
    }
  }, [cart]);

  // =====================================================
  // INITIAL LOAD & DEBOUNCE SEARCH
  // =====================================================
  useEffect(() => {
    loadMedicine("", "", true);

    return () => {
      if (cancelSourceRef.current) {
        cancelSourceRef.current.cancel();
      }
    };
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      loadMedicine(search, selectedCompany, false);
    }, 400);

    return () => clearTimeout(timer);
  }, [search]);

  // =====================================================
  // FILTERS & WISHLIST
  // =====================================================
  const handleCompanyChange = (company) => {
    setSelectedCompany(company);
    setSearch("");
    loadMedicine("", company, false);
  };

  const handleSearch = (e) => {
    setSearch(e.target.value);
  };

  const toggleWishlist = (medicineId) => {
    setWishlist((prev) => ({
      ...prev,
      [medicineId]: !prev[medicineId],
    }));
  };

  const getCartQuantity = (medicine) => {
    return cartQuantities[medicine._id] || 0;
  };

  // =====================================================
  // ⚡ কোয়ান্টিটি বাড়ানো ও কমানোর হ্যান্ডলারসমূহ (card1 & card2)
  // =====================================================
  // ১. Add to Cart চাপলে কোয়ান্টিটি ১ হবে এবং [- 1 +] দৃশ্যমান হবে
  const handleAddToCart = (medicine) => {
    if (!user) {
      Swal.fire({
        icon: "warning",
        title: "Please Login First",
        text: "You need to login before adding medicine to cart.",
        confirmButtonText: "Login",
        confirmButtonColor: "#FC630A",
      });
      return;
    }

    const stock = Number(medicine.stock) || 0;
    if (stock <= 0) {
      Swal.fire({
        icon: "error",
        title: "Out of Stock",
        text: "This medicine is currently out of stock.",
        confirmButtonColor: "#FC630A",
      });
      return;
    }

    setCartQuantities((prev) => ({
      ...prev,
      [medicine._id]: 1,
    }));

    if (typeof addToCart === "function") {
      addToCart({
        ...medicine,
        quantity: 1,
      });
    }

    Swal.fire({
      icon: "success",
      title: "Added To Cart",
      text: `${medicine.medicineName || "Medicine"} added to cart.`,
      timer: 800,
      showConfirmButton: false,
    });
  };

  // ২. [+] চাপলে কোয়ান্টিটি বাড়বে
  const handleIncrease = (medicine, e) => {
    e?.stopPropagation?.();
    const stock = Number(medicine.stock) || 0;
    const currentQty = cartQuantities[medicine._id] || 1;

    if (stock > 0 && currentQty >= stock) {
      Swal.fire({
        icon: "warning",
        title: "Max Stock Reached",
        text: `Only ${stock} items available in stock.`,
        timer: 1200,
        showConfirmButton: false,
      });
      return;
    }

    const newQty = currentQty + 1;
    setCartQuantities((prev) => ({
      ...prev,
      [medicine._id]: newQty,
    }));

    if (typeof updateQuantity === "function") {
      updateQuantity(medicine._id, newQty);
    } else if (typeof addToCart === "function") {
      addToCart({
        ...medicine,
        quantity: 1,
      });
    }
  };

  // ৩. [-] চাপলে কমবে; ১ থেকে মাইনাস করলে আবার 'Add to Cart' বাটনে ব্যাক করবে
  const handleDecrease = (medicine, e) => {
    e?.stopPropagation?.();
    const currentQty = cartQuantities[medicine._id] || 1;

    if (currentQty > 1) {
      const newQty = currentQty - 1;
      setCartQuantities((prev) => ({
        ...prev,
        [medicine._id]: newQty,
      }));

      if (typeof updateQuantity === "function") {
        updateQuantity(medicine._id, newQty);
      }
    } else {
      setCartQuantities((prev) => {
        const next = { ...prev };
        delete next[medicine._id];
        return next;
      });

      if (typeof removeFromCart === "function") {
        removeFromCart(medicine._id);
      }

      Swal.fire({
        icon: "info",
        title: "Removed from Cart",
        text: `${medicine.medicineName || "Item"} removed from cart.`,
        timer: 800,
        showConfirmButton: false,
      });
    }
  };

  // =====================================================
  // ⚡ শুধুমাত্র স্টক থাকা ওষুধ ফিল্টার করা (stock > 0)
  // =====================================================
  const inStockMedicines = useMemo(() => {
    return medicines.filter((medicine) => {
      const stock = Number(medicine.stock) || 0;
      return stock > 0;
    });
  }, [medicines]);

  const handleSeeMore = () => {
    setVisibleLimit(inStockMedicines.length);
  };

  const displayedMedicines = inStockMedicines.slice(0, visibleLimit);

  // =====================================================
  // LOADING STATE
  // =====================================================
  if (loading) {
    return (
      <div className="flex min-h-[70vh] items-center justify-center bg-[#FAFAFA]">
        <div className="text-center">
          <div className="mx-auto h-12 w-12 animate-spin rounded-full border-4 border-[#FFD6BC] border-t-[#FC630A]" />
          <h2 className="mt-4 text-lg font-bold text-slate-800">
            Loading Medicines...
          </h2>
          <p className="mt-1 text-sm text-slate-500">Please wait a moment</p>
        </div>
      </div>
    );
  }

  // =====================================================
  // MAIN RENDER
  // =====================================================
  return (
    <div className="min-h-screen bg-[#FAFAFA]">
      <div className="mx-auto max-w-7xl px-2 py-5 sm:px-4 lg:px-6">
        {/* HEADER & SEARCH */}
        <div className="mb-5">
          <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-[#FC630A] to-[#D94E00] text-white shadow-md shadow-[#FC630A]/25">
                <FaCapsules className="text-lg" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h1 className="text-xl font-black tracking-tight text-slate-900 sm:text-2xl">
                    Medicines
                  </h1>
                  <span className="rounded-lg border border-[#FFD6BC] bg-[#FFF4ED] px-2 py-0.5 text-[11px] font-extrabold text-[#C2410C]">
                    {inStockMedicines.length} In Stock
                  </span>
                </div>
                <p className="text-[11px] text-slate-500 sm:text-xs">
                  Find genuine medicines from top pharmaceutical companies.
                </p>
              </div>
            </div>

            <div className="relative w-full md:w-80">
              <FaSearch className="absolute left-3.5 top-1/2 -translate-y-1/2 text-xs text-slate-400" />
              <input
                type="text"
                value={search}
                onChange={handleSearch}
                placeholder="Search medicine..."
                className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-9 pr-9 text-xs text-slate-800 shadow-xs outline-none transition focus:border-[#FC630A] focus:ring-3 focus:ring-[#FFF4ED] sm:text-sm"
              />
              {searchLoading && (
                <div className="absolute right-3.5 top-1/2 h-4 w-4 -translate-y-1/2 animate-spin rounded-full border-2 border-[#FFD6BC] border-t-[#FC630A]" />
              )}
            </div>
          </div>
        </div>

        {/* COMPANIES FILTER */}
        <div className="mb-5 rounded-2xl border border-slate-200/90 bg-white p-3 shadow-xs sm:p-4">
          <div className="mb-2.5 flex items-center gap-1.5">
            <FaBuilding className="text-xs text-[#FC630A]" />
            <h2 className="text-xs font-extrabold uppercase tracking-wider text-slate-700">
              Companies
            </h2>
          </div>

          <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-none">
            {companies.map((company) => {
              const active = selectedCompany === company.value;
              return (
                <button
                  key={company.value || "all"}
                  type="button"
                  onClick={() => handleCompanyChange(company.value)}
                  className={`shrink-0 cursor-pointer rounded-xl px-3.5 py-1.5 text-[11px] font-bold transition-all duration-200 sm:px-4 sm:py-2 sm:text-xs ${
                    active
                      ? "bg-[#FC630A] text-white shadow-sm shadow-[#FC630A]/25"
                      : "border border-slate-200 bg-slate-50 text-slate-600 hover:border-[#FFD6BC] hover:bg-[#FFF4ED] hover:text-[#C2410C]"
                  }`}
                >
                  {company.name}
                </button>
              );
            })}
          </div>
        </div>

        {/* EMPTY STATE */}
        {displayedMedicines.length === 0 && (
          <div className="my-8 rounded-2xl border border-dashed border-[#FFD6BC] bg-[#FFF4ED]/40 p-10 text-center">
            <FaCapsules className="mx-auto mb-3 text-3xl text-[#FC630A]" />
            <h3 className="text-sm font-bold text-slate-800">
              No in-stock medicines found
            </h3>
            <p className="mt-1 text-xs text-slate-500">
              Currently all medicines in this criteria are out of stock. They
              will appear as soon as restocked.
            </p>
          </div>
        )}

        {/* =================================================
            📱 MOBILE 3-COLUMN GRID (কার্ড ১ ও ২ এর হুবহু ডিজাইন)
        ================================================= */}
        <div className="grid grid-cols-3 gap-2 sm:gap-3 lg:hidden">
          {displayedMedicines.map((medicine) => {
            const stock = Number(medicine.stock) || 0;
            const sellingPrice = Number(medicine.sellingPrice) || 0;
            const mrpPrice = Number(medicine.mrpePrice) || 0;
            const discount =
              Number(medicine.bikriPercent) ||
              (mrpPrice > sellingPrice && mrpPrice > 0
                ? Math.round(((mrpPrice - sellingPrice) / mrpPrice) * 100)
                : 0);

            const currentQty = getCartQuantity(medicine);
            const isWish = !!wishlist[medicine._id];

            return (
              <div
                key={medicine._id}
                className="flex flex-col justify-between overflow-hidden rounded-xl border border-slate-200/90 bg-white p-2 shadow-[0_1px_3px_rgba(0,0,0,0.04)] transition hover:border-[#FC630A]/45 hover:shadow-md"
              >
                <div>
                  {/* TOP BADGE & WISHLIST HEART */}
                  <div className="relative mb-1 flex h-5 items-center justify-between">
                    {discount > 0 ? (
                      <span className="rounded bg-[#FC630A] px-1.5 py-0.5 text-[8px] font-extrabold text-white">
                        {discount}% OFF
                      </span>
                    ) : (
                      <span />
                    )}
                    <button
                      type="button"
                      onClick={() => toggleWishlist(medicine._id)}
                      className="text-slate-400 transition hover:text-[#FC630A]"
                    >
                      {isWish ? (
                        <FaHeart className="text-[11px] text-[#FC630A]" />
                      ) : (
                        <FaRegHeart className="text-[11px] text-[#FC630A]/70" />
                      )}
                    </button>
                  </div>

                  {/* IMAGE */}
                  <div className="relative mb-1.5 flex h-20 w-full items-center justify-center overflow-hidden rounded-lg bg-slate-50">
                    <img
                      src={medicine.image || medisin}
                      alt={medicine.medicineName || "Medicine"}
                      className="h-full w-full object-contain p-1 transition-transform duration-300 hover:scale-105"
                      onError={(e) => {
                        e.currentTarget.src = medisin;
                      }}
                    />
                  </div>

                  {/* TITLE */}
                  <h3 className="line-clamp-2 min-h-[28px] text-[10px] font-bold leading-tight text-slate-800">
                    {medicine.medicineName || "Unknown Medicine"}
                  </h3>

                  {/* PRICE (SELLING + MRP) */}
                  <div className="mt-1 flex flex-wrap items-baseline gap-1">
                    <span className="text-[11px] font-black text-[#C2410C]">
                      ৳{sellingPrice.toFixed(2)}
                    </span>
                    {mrpPrice > sellingPrice && (
                      <span className="text-[9px] text-slate-400 line-through">
                        ৳{mrpPrice.toFixed(0)}
                      </span>
                    )}
                  </div>
                </div>

                {/* =====================================================
                    ⚡ ACTION: ADD TO CART OR QUANTITY STEPPER (card1 vs card2)
                ===================================================== */}
                <div className="mt-2 w-full">
                  {currentQty === 0 ? (
                    <button
                      type="button"
                      onClick={() => handleAddToCart(medicine)}
                      className="w-full cursor-pointer rounded-lg bg-[#FC630A] py-1.5 text-[10px] font-bold text-white shadow-xs shadow-[#FC630A]/20 transition hover:bg-[#E05302] active:scale-95"
                    >
                      Add to Cart
                    </button>
                  ) : (
                    <div className="flex h-7 w-full items-center justify-between overflow-hidden rounded-lg border border-[#FFD6BC] bg-[#FFF4ED]/50 shadow-2xs">
                      {/* MINUS */}
                      <button
                        type="button"
                        onClick={(e) => handleDecrease(medicine, e)}
                        className="flex h-full w-7 cursor-pointer items-center justify-center font-bold text-slate-700 transition hover:bg-[#FFF4ED] hover:text-[#C2410C] active:scale-90"
                        title="Decrease"
                      >
                        <FaMinus className="text-[8px]" />
                      </button>

                      {/* CURRENT QUANTITY */}
                      <span className="flex-1 text-center font-sans text-xs font-extrabold text-[#C2410C]">
                        {currentQty}
                      </span>

                      {/* PLUS */}
                      <button
                        type="button"
                        onClick={(e) => handleIncrease(medicine, e)}
                        disabled={stock > 0 && currentQty >= stock}
                        className="flex h-full w-7 cursor-pointer items-center justify-center bg-[#FC630A] text-white transition hover:bg-[#E05302] active:scale-90 disabled:opacity-50"
                        title="Increase"
                      >
                        <FaPlus className="text-[8px]" />
                      </button>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {/* =================================================
            💻 DESKTOP 4-COLUMN GRID (একই কোয়ান্টিটি লজিক)
        ================================================= */}
        <div className="hidden gap-5 lg:grid lg:grid-cols-4">
          {displayedMedicines.map((medicine) => {
            const stock = Number(medicine.stock) || 0;
            const sellingPrice = Number(medicine.sellingPrice) || 0;
            const mrpPrice = Number(medicine.mrpePrice) || 0;
            const discount =
              Number(medicine.bikriPercent) ||
              (mrpPrice > sellingPrice && mrpPrice > 0
                ? Math.round(((mrpPrice - sellingPrice) / mrpPrice) * 100)
                : 0);
            const currentQty = getCartQuantity(medicine);
            const isWish = !!wishlist[medicine._id];

            return (
              <div
                key={medicine._id}
                className="group flex flex-col justify-between overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-xs transition-all duration-300 hover:-translate-y-1 hover:border-[#FC630A]/45 hover:shadow-xl"
              >
                <div>
                  <div className="relative overflow-hidden bg-gradient-to-b from-slate-50 to-white">
                    <img
                      src={medicine.image || medisin}
                      alt={medicine.medicineName || "Medicine"}
                      className="h-52 w-full object-contain p-4 transition duration-500 group-hover:scale-105"
                      onError={(e) => {
                        e.currentTarget.src = medisin;
                      }}
                    />
                    <span className="absolute left-3 top-3 rounded-lg bg-slate-950/90 px-3 py-1 text-xs font-bold text-white backdrop-blur-xs">
                      {medicine.company || "Medicine"}
                    </span>
                    {discount > 0 && (
                      <span className="absolute right-3 top-3 rounded-lg bg-[#FC630A] px-2.5 py-1 text-xs font-black text-white shadow-xs">
                        {discount}% OFF
                      </span>
                    )}
                  </div>

                  <div className="p-4">
                    <div className="flex items-start justify-between gap-2">
                      <h2 className="line-clamp-1 text-base font-black text-slate-900 group-hover:text-[#C2410C] transition-colors">
                        {medicine.medicineName || "Unknown Medicine"}
                      </h2>
                      <button
                        type="button"
                        onClick={() => toggleWishlist(medicine._id)}
                        className="shrink-0 cursor-pointer pt-0.5 text-slate-400 transition hover:text-[#FC630A]"
                        title="Wishlist"
                      >
                        {isWish ? (
                          <FaHeart className="text-sm text-[#FC630A]" />
                        ) : (
                          <FaRegHeart className="text-sm" />
                        )}
                      </button>
                    </div>

                    <div className="mt-3 rounded-xl border border-slate-100 bg-slate-50/80 p-3">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-medium text-slate-500">
                          MRP
                        </span>
                        <span className="text-xs text-slate-400 line-through">
                          ৳ {mrpPrice.toFixed(2)}
                        </span>
                      </div>
                      <div className="mt-2 flex items-center justify-between border-t border-slate-200/80 pt-2">
                        <span className="text-sm font-bold text-slate-700">
                          Price
                        </span>
                        <span className="text-xl font-black text-[#C2410C]">
                          ৳ {sellingPrice.toFixed(2)}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="p-4 pt-0">
                  {currentQty === 0 ? (
                    <button
                      type="button"
                      onClick={() => handleAddToCart(medicine)}
                      className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#FC630A] py-3 text-sm font-bold text-white shadow-md shadow-[#FC630A]/25 transition hover:bg-[#E05302] active:scale-[0.99]"
                    >
                      <FaPlus className="text-xs" />
                      <span>Add To Cart</span>
                    </button>
                  ) : (
                    <div className="flex h-11 w-full items-center justify-between overflow-hidden rounded-xl border border-[#FFD6BC] bg-[#FFF4ED]/50 shadow-xs">
                      <button
                        type="button"
                        onClick={(e) => handleDecrease(medicine, e)}
                        className="flex h-full w-12 cursor-pointer items-center justify-center text-slate-700 transition hover:bg-[#FFF4ED] hover:text-[#C2410C] active:scale-95"
                      >
                        <FaMinus />
                      </button>
                      <span className="text-base font-extrabold text-[#C2410C]">
                        {currentQty}
                      </span>
                      <button
                        type="button"
                        onClick={(e) => handleIncrease(medicine, e)}
                        disabled={stock > 0 && currentQty >= stock}
                        className="flex h-full w-12 cursor-pointer items-center justify-center bg-[#FC630A] text-white transition hover:bg-[#E05302] active:scale-95 disabled:opacity-50"
                      >
                        <FaPlus />
                      </button>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {/* SEE MORE */}
        {visibleLimit < inStockMedicines.length && (
          <div className="mt-8 flex flex-col items-center justify-center pb-6">
            <button
              type="button"
              onClick={handleSeeMore}
              className="group flex cursor-pointer items-center gap-2 rounded-xl bg-[#FC630A] px-6 py-2.5 text-xs font-bold text-white shadow-md shadow-[#FC630A]/25 transition-all duration-300 hover:-translate-y-0.5 hover:bg-[#E05302] active:scale-95 sm:text-sm"
            >
              <span>See More</span>
              <FaChevronDown className="text-xs transition-transform duration-300 group-hover:translate-y-0.5" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

export default AllItemMedicine;
