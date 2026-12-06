import { NavLink, useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import axios from "axios";
import Swal from "sweetalert2";
import {
  FaBars,
  FaTimes,
  FaShoppingCart,
  FaHome,
  FaPills,
  FaClipboardList,
  FaUserCircle,
  FaSignOutAlt,
  FaTachometerAlt,
  FaSignInAlt,
  FaUserPlus,
  FaAndroid,
  FaBolt,
} from "react-icons/fa";

import useAuth from "../../hooks/useAuth";
import useCart from "../../hooks/useCart";

const APK_DOWNLOAD_URL =
  "https://web2apkpro.com/public_download.php?project_id=20811&token=6e0ada7cc4";

// লাইভ ও লোকাল ব্যাকএন্ডের জন্য ডাইনামিক URL
const API_URL = (
  import.meta.env.VITE_API_URL || " https://medfast-server-1.onrender.com"
).trim();

// স্থায়ী Super Admin ইমেইল তালিকা
const SUPER_ADMIN_EMAILS = [
  "arafatyeasin295@gmail.com",
  "admin@medfast.com.bd",
];

function Navbar() {
  const { user, logoutUser } = useAuth();
  const { cart } = useCart();
  const navigate = useNavigate();

  const [role, setRole] = useState("");
  const [menuOpen, setMenuOpen] = useState(false);

  // ==========================================
  // GET USER ROLE & SUPER ADMIN AUTODETECT
  // ==========================================
  useEffect(() => {
    const getRole = async () => {
      if (!user?.email) {
        setRole("");
        return;
      }

      if (SUPER_ADMIN_EMAILS.includes(user.email.toLowerCase())) {
        setRole("super-admin");
        return;
      }

      try {
        const token = await user.getIdToken?.();
        const config = token
          ? { headers: { Authorization: `Bearer ${token}` } }
          : {};

        const res = await axios.get(
          `${API_URL}/api/users/email/${encodeURIComponent(user.email)}`,
          config,
        );

        if (res.data?.success) {
          setRole(res.data.user?.role || "customer");
        }
      } catch (error) {
        console.log("Role Load Error:", error);
        if (SUPER_ADMIN_EMAILS.includes(user.email.toLowerCase())) {
          setRole("super-admin");
        }
      }
    };

    getRole();
  }, [user]);

  const isAdminOrSuper = role === "admin" || role === "super-admin";
  const cartCount = cart?.length || 0;

  // ==========================================
  // LOGOUT
  // ==========================================
  const handleLogout = async () => {
    try {
      await logoutUser();
      setMenuOpen(false);

      Swal.fire({
        icon: "success",
        title: "Logout Successful",
        confirmButtonColor: "#FC630A",
        timer: 1500,
        showConfirmButton: false,
      });

      navigate("/login");
    } catch (error) {
      console.log("Logout Error:", error);
    }
  };

  // ==========================================
  // DESKTOP NAV LINK STYLE (#FC630A THEME)
  // ==========================================
  const navLinkClass = ({ isActive }) =>
    isActive
      ? "inline-flex items-center gap-1.5 whitespace-nowrap   border-[#FFD6BC] bg-[#FFF4ED] px-3.5 py-2 text-sm font-bold text-[#C2410C] shadow-xs transition"
      : "inline-flex items-center gap-1.5 whitespace-nowrap  px-3.5 py-2 text-sm font-semibold text-slate-700 hover:bg-[#FFF4ED]/70 hover:text-[#FC630A] transition";

  // ==========================================
  // MOBILE BOTTOM TAB STYLE (#FC630A THEME)
  // ==========================================
  const bottomTabClass = ({ isActive }) =>
    `relative flex flex-1 flex-col items-center justify-center gap-1 py-2 text-[11px] font-bold transition ${
      isActive ? "text-[#FC630A]" : "text-slate-500 hover:text-[#FC630A]"
    }`;

  return (
    <>
      {/* TOP EXPRESS STRIP */}
      <div className="bg-slate-950 text-white text-xs">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-1.5 sm:px-6 lg:px-8">
          <div className="flex items-center gap-2 font-medium">
            <span className="inline-flex items-center gap-1 rounded bg-[#FC630A] px-2 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-white">
              <FaBolt className="text-[9px]" /> Express
            </span>
            <span className="truncate text-slate-200">
              ৩০–৬০ মিনিটে আসল ওষুধ হোম ডেলিভারি
            </span>
          </div>
          <a
            href={APK_DOWNLOAD_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="hidden sm:inline-flex items-center gap-1.5 font-semibold text-[#FF853D] hover:text-white transition"
          >
            <FaAndroid /> Android App ডাউনলোড
          </a>
        </div>
      </div>

      {/* MAIN STICKY NAVBAR */}
      <header className="sticky top-0 z-50 border-b border-slate-200/80 bg-white/95 backdrop-blur-md shadow-xs">
        <nav className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
          {/* BRAND LOGO */}
          <NavLink
            to="/"
            onClick={() => setMenuOpen(false)}
            className="flex shrink-0 items-center gap-2.5 group"
          >
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-[#FC630A] to-[#D94E00] text-white shadow-md shadow-[#FC630A]/25 transition-transform group-hover:scale-105">
              <svg
                viewBox="0 0 24 24"
                fill="none"
                className="h-5 w-5"
                stroke="currentColor"
                strokeWidth="2.4"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M12 3v18M3 12h18" opacity="0.35" />
                <path
                  d="M13 2L4.5 13.5H11L10 22L19.5 10.5H13L13 2Z"
                  fill="currentColor"
                  stroke="none"
                />
              </svg>
            </div>
            <div className="leading-none">
              <span className="text-xl font-black tracking-tight text-slate-900">
                Med<span className="text-[#FC630A]">Fast</span>
              </span>
              <span className="block text-[10px] font-bold uppercase tracking-[0.18em] text-slate-500">
                Express Pharmacy
              </span>
            </div>
          </NavLink>

          {/* DESKTOP NAVIGATION LINKS */}
          <div className="hidden lg:flex items-center gap-1.5">
            <NavLink to="/" className={navLinkClass}>
              Home
            </NavLink>

            <NavLink to="/allproduct" className={navLinkClass}>
              Medicines
            </NavLink>

            {user && (
              <NavLink to="/my-orders" className={navLinkClass}>
                My Orders
              </NavLink>
            )}

            {isAdminOrSuper && (
              <NavLink
                to="/dashboard"
                className={({ isActive }) =>
                  isActive
                    ? "inline-flex items-center gap-1.5 whitespace-nowrap text-black bg-[#FC630A] px-3.5 py-2 text-sm font-bold  shadow-sm shadow-[#FC630A]/25 transition"
                    : "inline-flex items-center gap-1.5 whitespace-nowrap   px-3.5 py-2 text-sm font-bold text-black hover:bg-[#FC630A] transition"
                }
              >
                {role === "super-admin" ? "Dashboard" : "Dashboard"}
              </NavLink>
            )}
          </div>

          {/* RIGHT ACTION BUTTONS */}
          <div className="flex items-center gap-2 sm:gap-2.5">
            {/* APK DOWNLOAD (DESKTOP) */}
            <a
              href={APK_DOWNLOAD_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="hidden md:inline-flex items-center gap-1.5 whitespace-nowrap rounded-xl border border-[#FFD6BC] bg-[#FFF4ED] px-3 py-2 text-xs font-bold text-[#C2410C] hover:bg-[#FC630A] hover:border-[#FC630A] hover:text-white transition"
            >
              <FaAndroid className="text-sm" />
              <span>App</span>
            </a>

            {/* CART BUTTON */}
            <NavLink
              to="/cart"
              aria-label="Shopping Cart"
              className="relative flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-700 hover:border-[#FC630A] hover:bg-[#FFF4ED] hover:text-[#FC630A] transition"
            >
              <FaShoppingCart className="text-base" />
              {cartCount > 0 && (
                <span className="absolute -right-1.5 -top-1.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-[#FC630A] px-1 text-[11px] font-extrabold text-white ring-2 ring-white">
                  {cartCount}
                </span>
              )}
            </NavLink>

            {/* AUTH CONTROLS (DESKTOP) */}
            <div className="hidden lg:flex items-center gap-2">
              {user ? (
                <>
                  <NavLink
                    to="/profile"
                    className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-sm font-semibold text-slate-700 hover:border-[#FFD6BC] hover:bg-[#FFF4ED] hover:text-[#C2410C] transition"
                  >
                    {user.photoURL ? (
                      <img
                        src={user.photoURL}
                        alt={user.displayName || "User"}
                        className="h-6 w-6 rounded-full object-cover ring-1 ring-[#FC630A]/40"
                      />
                    ) : (
                      <FaUserCircle className="text-lg text-[#FC630A]" />
                    )}
                    <span className="max-w-[110px] truncate">
                      {user.displayName || "Account"}
                    </span>
                  </NavLink>

                  <button
                    onClick={handleLogout}
                    type="button"
                    className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-sm font-bold text-rose-600 hover:bg-rose-600 hover:text-white transition cursor-pointer"
                  >
                    <FaSignOutAlt /> Logout
                  </button>
                </>
              ) : (
                <>
                  <NavLink
                    to="/login"
                    className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-xl border border-slate-200 px-3.5 py-2 text-sm font-bold text-slate-700 hover:border-[#FC630A] hover:text-[#FC630A] transition"
                  >
                    <FaSignInAlt /> Login
                  </NavLink>
                  <NavLink
                    to="/register"
                    className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-xl bg-[#FC630A] px-4 py-2 text-sm font-bold text-white shadow-md shadow-[#FC630A]/25 hover:bg-[#E05302] transition"
                  >
                    <FaUserPlus /> Register
                  </NavLink>
                </>
              )}
            </div>

            {/* MOBILE MENU TOGGLE */}
            <button
              onClick={() => setMenuOpen((prev) => !prev)}
              type="button"
              aria-label="Toggle Menu"
              className="flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-700 hover:border-[#FC630A] hover:text-[#FC630A] lg:hidden transition cursor-pointer"
            >
              {menuOpen ? (
                <FaTimes className="text-lg" />
              ) : (
                <FaBars className="text-lg" />
              )}
            </button>
          </div>
        </nav>

        {/* MOBILE DROPDOWN DRAWER */}
        {menuOpen && (
          <div className="border-t border-slate-200 bg-white px-4 pb-5 pt-3 shadow-lg lg:hidden">
            <div className="flex flex-col gap-1.5">
              <NavLink
                to="/"
                onClick={() => setMenuOpen(false)}
                className={navLinkClass}
              >
                <FaHome /> Home
              </NavLink>

              <NavLink
                to="/medicines"
                onClick={() => setMenuOpen(false)}
                className={navLinkClass}
              >
                <FaPills /> Medicines
              </NavLink>

              {user && (
                <NavLink
                  to="/my-orders"
                  onClick={() => setMenuOpen(false)}
                  className={navLinkClass}
                >
                  <FaClipboardList /> My Orders
                </NavLink>
              )}

              {isAdminOrSuper && (
                <NavLink
                  to="/dashboard"
                  onClick={() => setMenuOpen(false)}
                  className="inline-flex items-center gap-2 rounded-xl bg-slate-950 px-3.5 py-2.5 text-sm font-bold text-white hover:bg-[#FC630A] transition"
                >
                  <FaTachometerAlt className="text-[#FC630A]" />
                  {role === "super-admin"
                    ? "Super Admin Dashboard"
                    : "Dashboard"}
                </NavLink>
              )}

              <a
                href={APK_DOWNLOAD_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-xl border border-[#FFD6BC] bg-[#FFF4ED] px-3.5 py-2.5 text-sm font-bold text-[#C2410C]"
              >
                <FaAndroid /> Download Android APK
              </a>

              <div className="mt-2 border-t border-slate-100 pt-3 flex flex-col gap-2">
                {user ? (
                  <>
                    <NavLink
                      to="/profile"
                      onClick={() => setMenuOpen(false)}
                      className="inline-flex items-center gap-2 rounded-xl bg-slate-100 px-3.5 py-2.5 text-sm font-bold text-slate-800"
                    >
                      <FaUserCircle className="text-[#FC630A]" />
                      <span className="truncate">{user.email}</span>
                    </NavLink>
                    <button
                      onClick={handleLogout}
                      type="button"
                      className="inline-flex items-center justify-center gap-2 rounded-xl bg-rose-600 px-4 py-2.5 text-sm font-bold text-white hover:bg-rose-700 transition cursor-pointer"
                    >
                      <FaSignOutAlt /> Logout
                    </button>
                  </>
                ) : (
                  <div className="grid grid-cols-2 gap-2">
                    <NavLink
                      to="/login"
                      onClick={() => setMenuOpen(false)}
                      className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-200 py-2.5 text-sm font-bold text-slate-700"
                    >
                      <FaSignInAlt /> Login
                    </NavLink>
                    <NavLink
                      to="/register"
                      onClick={() => setMenuOpen(false)}
                      className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#FC630A] py-2.5 text-sm font-bold text-white hover:bg-[#E05302]"
                    >
                      <FaUserPlus /> Register
                    </NavLink>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </header>

      {/* MOBILE BOTTOM TAB BAR */}
      <div className="fixed bottom-0 inset-x-0 z-40 flex items-center justify-around border-t border-slate-200 bg-white/95 backdrop-blur-md shadow-[0_-4px_20px_rgba(0,0,0,0.05)] md:hidden">
        <NavLink to="/" className={bottomTabClass}>
          <FaHome className="text-lg" />
          <span>Home</span>
        </NavLink>

        <NavLink to="/allproduct" className={bottomTabClass}>
          <FaPills className="text-lg" />
          <span>Medicines</span>
        </NavLink>

        <NavLink to="/cart" className={bottomTabClass}>
          <div className="relative">
            <FaShoppingCart className="text-lg" />
            {cartCount > 0 && (
              <span className="absolute -right-2 -top-1.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#FC630A] px-1 text-[9px] font-black text-white">
                {cartCount}
              </span>
            )}
          </div>
          <span>Cart</span>
        </NavLink>

        {user ? (
          <NavLink
            to={isAdminOrSuper ? "/dashboard" : "/my-orders"}
            className={bottomTabClass}
          >
            {isAdminOrSuper ? (
              <FaTachometerAlt className="text-lg" />
            ) : (
              <FaClipboardList className="text-lg" />
            )}
            <span>{isAdminOrSuper ? "Admin" : "Orders"}</span>
          </NavLink>
        ) : (
          <NavLink to="/login" className={bottomTabClass}>
            <FaUserCircle className="text-lg" />
            <span>Login</span>
          </NavLink>
        )}
      </div>
    </>
  );
}

export default Navbar;
