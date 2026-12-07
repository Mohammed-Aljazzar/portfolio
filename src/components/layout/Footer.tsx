"use client";

import React from "react";
import Link from "next/link";
import { MonogramLogo } from "@/components/common/MonogramLogo";
import { useLanguage } from "@/context/LanguageContext";
import { useProfile } from "@/hooks/useProfile";
import {
  ArrowUp,
  Github,
  Linkedin,
  Mail,
  Phone,
  MapPin,
  ExternalLink,
  Layers,
  Server,
  Layout,
  Palette,
} from "lucide-react";

export const Footer: React.FC = () => {
  const { language, t } = useLanguage();
  const { config, socialLinks } = useProfile();
  const currentYear = new Date().getFullYear();

  const displayName = language === "ar" ? (config.nameAr || "محمد الجزار") : (config.nameEn || "Mohammed Aljazzar");
  const displayEmail = config.email || "m.i.aljazzar19@gmail.com";
  const displayPhone = config.phone || "+970 59 804 8284";
  const displayWhatsapp = socialLinks.whatsapp || "https://wa.me/970598048284";

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <footer className="relative bg-slate-900 dark:bg-[#060913] text-slate-300 pt-16 pb-12 overflow-hidden border-t border-slate-800/90">
      {/* Subtle Background Monogram Watermark */}
      <div className="absolute -bottom-16 rtl:-right-16 ltr:-left-16 pointer-events-none opacity-5 dark:opacity-10 select-none">
        <MonogramLogo size={360} withWatermark />
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        {/* Main 4-Column Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-8 lg:gap-10 pb-12 border-b border-slate-800/80">
          
          {/* Col 1: Identity & Bio (lg:col-span-4) */}
          <div className="lg:col-span-4 space-y-4 text-start">
            <Link href={`/${language}`} className="inline-flex items-center gap-3 group">
              <MonogramLogo size={42} />
              <div>
                <h3 className="font-bold text-lg text-white tracking-tight group-hover:text-teal-400 transition-colors">
                  {displayName}
                </h3>
                <p className="text-xs font-mono text-teal-400 font-medium line-clamp-1">
                  {language === "ar" ? (config.titleAr || "Full-Stack & ERP Engineer") : (config.titleEn || "Full-Stack & ERP Engineer")}
                </p>
              </div>
            </Link>

            <p className="text-xs sm:text-sm text-slate-400 leading-relaxed font-normal max-w-sm line-clamp-3">
              {language === "ar"
                ? (config.bioAr || "مهندس برمجيات متخصص في بناء وتطوير أنظمة الـ ERP، وتطبيقات الويب المتكاملة عالية الأداء، ونقل المعرفة الهندسية المتقدمة.")
                : (config.bioEn || "Software engineer specialized in scalable ERP systems, modern full-stack web applications, and applied technical training.")}
            </p>

            {/* Live Location / Availability Badge */}
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-teal-950/60 border border-teal-800/60 text-teal-300 text-xs font-medium w-fit">
              <span className={`w-2 h-2 rounded-full ${config.isAvailable !== false ? "bg-emerald-400 animate-pulse" : "bg-slate-400"}`} />
              <span>
                {language === "ar"
                  ? (config.locationAr || "فلسطين • متاح للعمل عن بُعد عالمياً")
                  : (config.locationEn || "Palestine • Available Remote Worldwide")}
              </span>
            </div>
          </div>

          {/* Col 2: Quick Links (lg:col-span-2) */}
          <div className="lg:col-span-2 space-y-4 text-start">
            <h4 className="text-sm font-bold uppercase tracking-wider text-white flex items-center gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-teal-400" />
              <span>{t.footer.quickLinks}</span>
            </h4>
            <ul className="space-y-2.5 text-xs sm:text-sm font-medium">
              <li>
                <Link href={`/${language}`} className="text-slate-400 hover:text-teal-300 transition-colors">
                  {t.nav.home}
                </Link>
              </li>
              <li>
                <Link href={`/${language}/projects`} className="text-slate-400 hover:text-teal-300 transition-colors">
                  {t.nav.projects}
                </Link>
              </li>
              <li>
                <Link href={`/${language}/experience`} className="text-slate-400 hover:text-teal-300 transition-colors">
                  {t.nav.experience}
                </Link>
              </li>
              <li>
                <Link href={`/${language}/training`} className="text-teal-400 hover:text-teal-300 transition-colors inline-flex items-center gap-1.5">
                  <span>{t.nav.training}</span>
                  <span className="text-[10px] bg-teal-950/80 border border-teal-800/80 px-1.5 py-0.5 rounded font-mono">Hub</span>
                </Link>
              </li>
              <li>
                <Link href={`/${language}/about`} className="text-slate-400 hover:text-teal-300 transition-colors">
                  {t.nav.about}
                </Link>
              </li>
              <li>
                <Link href={`/${language}/contact`} className="text-slate-400 hover:text-teal-300 transition-colors">
                  {t.nav.contact}
                </Link>
              </li>
            </ul>
          </div>

          {/* Col 3: Specialties (lg:col-span-3) */}
          <div className="lg:col-span-3 space-y-4 text-start">
            <h4 className="text-sm font-bold uppercase tracking-wider text-white flex items-center gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-teal-400" />
              <span>{t.footer.specialties}</span>
            </h4>
            <ul className="space-y-3 text-xs sm:text-[13px] text-slate-400 font-medium">
              <li className="flex items-center gap-2.5">
                <div className="w-7 h-7 rounded-lg bg-slate-800/80 border border-slate-700/60 flex items-center justify-center shrink-0 text-teal-400">
                  <Layers className="w-3.5 h-3.5" />
                </div>
                <span>Odoo &amp; ERPNext Systems</span>
              </li>
              <li className="flex items-center gap-2.5">
                <div className="w-7 h-7 rounded-lg bg-slate-800/80 border border-slate-700/60 flex items-center justify-center shrink-0 text-teal-400">
                  <Server className="w-3.5 h-3.5" />
                </div>
                <span>Python, Django &amp; REST APIs</span>
              </li>
              <li className="flex items-center gap-2.5">
                <div className="w-7 h-7 rounded-lg bg-slate-800/80 border border-slate-700/60 flex items-center justify-center shrink-0 text-teal-400">
                  <Layout className="w-3.5 h-3.5" />
                </div>
                <span>Next.js, React &amp; TypeScript</span>
              </li>
              <li className="flex items-center gap-2.5">
                <div className="w-7 h-7 rounded-lg bg-slate-800/80 border border-slate-700/60 flex items-center justify-center shrink-0 text-teal-400">
                  <Palette className="w-3.5 h-3.5" />
                </div>
                <span>Figma UI/UX &amp; Design Systems</span>
              </li>
            </ul>
          </div>

          {/* Col 4: Direct Channels & Socials (lg:col-span-3) */}
          <div className="lg:col-span-3 space-y-4 text-start">
            <h4 className="text-sm font-bold uppercase tracking-wider text-white flex items-center gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-teal-400" />
              <span>{language === "ar" ? "قنوات التواصل المباشر" : "Direct Channels"}</span>
            </h4>
            
            <div className="space-y-2.5 text-xs sm:text-sm text-slate-400">
              <a
                href={`mailto:${displayEmail}`}
                className="flex items-center gap-2.5 p-2 rounded-xl bg-slate-800/40 border border-slate-800 hover:border-teal-500/50 hover:bg-slate-800/80 hover:text-teal-300 transition-all group"
              >
                <Mail className="w-4 h-4 text-teal-400 shrink-0 group-hover:scale-110 transition-transform" />
                <span className="font-mono text-xs truncate">{displayEmail}</span>
              </a>

              <a
                href={displayWhatsapp}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2.5 p-2 rounded-xl bg-slate-800/40 border border-slate-800 hover:border-teal-500/50 hover:bg-slate-800/80 hover:text-teal-300 transition-all group"
              >
                <Phone className="w-4 h-4 text-teal-400 shrink-0 group-hover:scale-110 transition-transform" />
                <span className="font-mono text-xs" dir="ltr">{displayPhone}</span>
              </a>
            </div>

            {/* Social Icons row */}
            <div className="pt-2">
              <span className="text-[11px] font-mono text-slate-500 uppercase tracking-wider block mb-2 font-medium">
                {language === "ar" ? "الشبكات المهنية:" : "Social Profiles:"}
              </span>
              <div className="flex flex-wrap items-center gap-2">
                {socialLinks.github && (
                  <a
                    href={socialLinks.github}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-9 h-9 rounded-xl bg-slate-800/90 border border-slate-700/80 hover:bg-slate-700 hover:border-slate-500 flex items-center justify-center text-slate-300 hover:text-white transition-all shadow-xs"
                    title="GitHub"
                    aria-label="GitHub"
                  >
                    <Github className="w-4 h-4" />
                  </a>
                )}

                {socialLinks.linkedin && (
                  <a
                    href={socialLinks.linkedin}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-9 h-9 rounded-xl bg-slate-800/90 border border-slate-700/80 hover:bg-[#0A66C2] hover:border-[#0A66C2] flex items-center justify-center text-slate-300 hover:text-white transition-all shadow-xs"
                    title="LinkedIn"
                    aria-label="LinkedIn"
                  >
                    <Linkedin className="w-4 h-4" />
                  </a>
                )}

                {displayWhatsapp && (
                  <a
                    href={displayWhatsapp}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-9 h-9 rounded-xl bg-slate-800/90 border border-slate-700/80 hover:bg-gradient-to-br hover:from-teal-500 hover:to-teal-700 hover:border-teal-400 flex items-center justify-center text-slate-300 hover:text-white transition-all shadow-xs hover:shadow-teal-500/20"
                    title="WhatsApp"
                    aria-label="WhatsApp"
                  >
                    <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24">
                      <path d="M17.472 14.382c-.301-.15-1.782-.879-2.058-.98-.276-.1-.476-.15-.677.15-.2.3-.777.98-.952 1.18-.176.2-.351.226-.652.076-.301-.15-1.27-.468-2.42-1.493-.895-.798-1.5-1.784-1.675-2.084-.176-.3-.019-.462.132-.612.136-.135.301-.35.452-.526.15-.175.2-.3.301-.5.1-.2.05-.375-.025-.526-.075-.15-.677-1.632-.927-2.235-.243-.587-.49-.508-.677-.518-.175-.008-.376-.01-.577-.01-.2 0-.526.075-.802.375-.276.3-1.053 1.03-1.053 2.511 0 1.48 1.078 2.91 1.228 3.111.15.2 2.122 3.24 5.14 4.544.718.31 1.278.496 1.716.635.722.23 1.378.197 1.897.12.578-.088 1.782-.728 2.033-1.431.25-.703.25-1.306.175-1.431-.075-.125-.276-.2-.577-.35zM12.04 2C6.505 2 2.02 6.485 2.02 12.02c0 1.91.537 3.69 1.47 5.215L2.04 22l4.908-1.412a10.007 10.007 0 0 0 5.092 1.432c5.535 0 10.02-4.485 10.02-10.02C22.06 6.485 17.575 2 12.04 2zm0 18.258a8.214 8.214 0 0 1-4.22-1.163l-.303-.18-3.136.903.9-3.056-.197-.314a8.22 8.22 0 0 1-1.264-4.428c0-4.542 3.696-8.238 8.22-8.238 4.524 0 8.22 3.696 8.22 8.238 0 4.542-3.696 8.238-8.22 8.238z" />
                    </svg>
                  </a>
                )}

                {socialLinks.behance && (
                  <a
                    href={socialLinks.behance}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-9 h-9 rounded-xl bg-slate-800/90 border border-slate-700/80 hover:bg-[#0057ff] hover:border-[#0057ff] flex items-center justify-center text-slate-300 hover:text-white transition-all shadow-xs text-xs font-bold"
                    title="Behance"
                    aria-label="Behance"
                  >
                    Bē
                  </a>
                )}

                {socialLinks.instagram && (
                  <a
                    href={socialLinks.instagram}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-9 h-9 rounded-xl bg-slate-800/90 border border-slate-700/80 hover:bg-pink-600 hover:border-pink-500 flex items-center justify-center text-slate-300 hover:text-white transition-all shadow-xs"
                    title="Instagram"
                    aria-label="Instagram"
                  >
                    <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24">
                      <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z" />
                    </svg>
                  </a>
                )}

                {socialLinks.facebook && (
                  <a
                    href={socialLinks.facebook}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-9 h-9 rounded-xl bg-slate-800/90 border border-slate-700/80 hover:bg-blue-600 hover:border-blue-500 flex items-center justify-center text-slate-300 hover:text-white transition-all shadow-xs"
                    title="Facebook"
                    aria-label="Facebook"
                  >
                    <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24">
                      <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
                    </svg>
                  </a>
                )}

                {socialLinks.x && (
                  <a
                    href={socialLinks.x}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-9 h-9 rounded-xl bg-slate-800/90 border border-slate-700/80 hover:bg-slate-700 hover:border-slate-500 flex items-center justify-center text-slate-300 hover:text-white transition-all shadow-xs"
                    title="X (Twitter)"
                    aria-label="X"
                  >
                    <svg className="w-3.5 h-3.5 fill-current" viewBox="0 0 24 24">
                      <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
                    </svg>
                  </a>
                )}
              </div>
            </div>

          </div>
        </div>

        {/* Bottom Bar: Copyright & Back to Top */}
        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-400">
          <p className="font-normal text-center sm:text-start">
            © {currentYear} {displayName}. {language === "ar" ? "جميع الحقوق محفوظة." : "All rights reserved."}
          </p>

          <button
            onClick={scrollToTop}
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-slate-800/80 hover:bg-teal-600 border border-slate-700/80 hover:border-teal-500 text-slate-300 hover:text-white transition-all font-medium text-xs cursor-pointer group shadow-xs"
          >
            <span>{t.footer.backToTop}</span>
            <ArrowUp className="w-3.5 h-3.5 transition-transform group-hover:-translate-y-0.5" />
          </button>
        </div>
      </div>
    </footer>
  );
};
