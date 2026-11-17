import { Link } from "react-router-dom";
import {
  FaAndroid,
  FaDownload,
  FaShippingFast,
  FaShieldAlt,
  FaPills,
} from "react-icons/fa";
import HeroSlider from "./HeroSlider";
import AllitemMedicine from "../../pages/Dashboard/Customer/AllItemMedicine";
import NewProducts from "../Headline/NewProducts";

const APK_DOWNLOAD_URL =
  "https://web2apkpro.com/public_download.php?project_id=20811&token=6e0ada7cc4";

const Mainbody = () => {
  return (
    <div className="min-h-screen bg-[#FAFAFA] pb-24 md:pb-12">
      {/* =====================================================
          MOBILE APP TOP ANNOUNCEMENT / APP DOWNLOAD STRIP
      ===================================================== */}
      <div className="border-b border-white/10 bg-gradient-to-r from-slate-950 via-slate-900 to-slate-950 px-3 py-2.5 text-white shadow-sm">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-2">
          <div className="flex min-w-0 items-center gap-2.5">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border border-[#FC630A]/35 bg-[#FC630A]/15 text-[#FF853D]">
              <FaAndroid className="text-lg" />
            </div>
            <div className="truncate">
              <p className="truncate text-xs font-extrabold tracking-wide text-white">
                MedFast BD Mobile App
              </p>
              <p className="truncate text-[10px] text-slate-300">
                ১০০% ফ্রি হোম ডেলিভারি • দ্রুত অর্ডার করুন
              </p>
            </div>
          </div>

          <a
            href={APK_DOWNLOAD_URL}
            target="_blank"
            rel="noreferrer"
            className="inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-[#FC630A] px-3.5 py-1.5 text-xs font-black text-white shadow-md shadow-[#FC630A]/30 transition hover:bg-[#E05302] active:scale-95"
          >
            <FaDownload className="text-[10px]" />
            <span>Install App</span>
          </a>
        </div>
      </div>

      {/* =====================================================
          HERO SLIDER
      ===================================================== */}
      <div className="mx-auto max-w-7xl px-2.5 pt-3 sm:px-4">
        <HeroSlider />
        {/* <NewProducts /> */}
      </div>

      {/* =====================================================
          MOBILE APP TRUST & QUICK ACTION CARDS
      ===================================================== */}
      <div className="mx-auto max-w-7xl px-2.5 pt-3 sm:px-4">
        <div className="grid grid-cols-3 gap-2 sm:gap-3">
          {/* Free Delivery */}
          <div className="flex items-center gap-2 rounded-2xl border border-[#FFD6BC] bg-white p-2.5 shadow-xs transition hover:border-[#FC630A]/50 hover:shadow-sm sm:p-3">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[#FFF4ED] text-[#FC630A] sm:h-9 sm:w-9">
              <FaShippingFast className="text-sm sm:text-base" />
            </div>
            <div className="min-w-0">
              <p className="truncate text-[11px] font-extrabold text-slate-900 sm:text-xs">
                Free Delivery
              </p>
              <p className="truncate text-[9px] text-slate-500 sm:text-[11px]">
                সারা বাংলাদেশে
              </p>
            </div>
          </div>

          {/* 100% Genuine */}
          <div className="flex items-center gap-2 rounded-2xl border border-slate-200/90 bg-white p-2.5 shadow-xs transition hover:border-[#FC630A]/50 hover:shadow-sm sm:p-3">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-slate-950 text-[#FF853D] sm:h-9 sm:w-9">
              <FaShieldAlt className="text-sm sm:text-base" />
            </div>
            <div className="min-w-0">
              <p className="truncate text-[11px] font-extrabold text-slate-900 sm:text-xs">
                100% Genuine
              </p>
              <p className="truncate text-[9px] text-slate-500 sm:text-[11px]">
                অরিজিনাল ওষুধ
              </p>
            </div>
          </div>

          {/* Up to 16% OFF CTA */}
          <Link
            to="/allproduct"
            className="group flex items-center gap-2 rounded-2xl border border-[#FFD6BC] bg-gradient-to-r from-[#FFF4ED] to-white p-2.5 shadow-xs transition hover:border-[#FC630A] hover:shadow-md active:scale-95 sm:p-3"
          >
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#FC630A] to-[#D94E00] text-white shadow-xs shadow-[#FC630A]/25 sm:h-9 sm:w-9">
              <FaPills className="text-sm sm:text-base" />
            </div>
            <div className="min-w-0">
              <p className="truncate text-[11px] font-extrabold text-slate-900 sm:text-xs">
                Up to 16% OFF
              </p>
              <p className="truncate text-[9px] font-extrabold text-[#C2410C] group-hover:underline sm:text-[11px]">
                Order Now →
              </p>
            </div>
          </Link>
        </div>
      </div>

      {/* =====================================================
          ALL MEDICINES CATALOG SECTION
      ===================================================== */}
      <div className="mx-auto max-w-7xl pt-2">
        <AllitemMedicine />
      </div>
    </div>
  );
};

export default Mainbody;
