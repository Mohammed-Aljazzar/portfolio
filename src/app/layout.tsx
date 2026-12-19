import type { Metadata } from "next";
import { headers } from "next/headers";
import "./globals.css";
import { LanguageProvider } from "@/context/LanguageContext";
import { ThemeProvider } from "@/context/ThemeContext";
import { ClientLayout } from "@/components/layout/ClientLayout";

export const metadata: Metadata = {
  metadataBase: new URL("https://mohammed-aljazzar.vercel.app"),
  title: {
    default: "محمد الجزار | Mohammed Aljazzar — مهندس برمجيات وذكاء اصطناعي",
    template: "%s | Mohammed Aljazzar",
  },
  description: "الموقع الشخصي ومعرض الأعمال للمهندس محمد الجزار — مهندس برمجيات Full-Stack ومطور أنظمة ERP (Odoo & ERPNext) ومصمم UI/UX ومدرب تقني.",
  keywords: [
    "Mohammed Aljazzar", "محمد الجزار", "ERP Developer", "Odoo Certified",
    "ERPNext", "Frappe Framework", "Full Stack Developer", "Python", "Django",
    "React", "Next.js", "UI/UX Designer", "Figma", "Technical Trainer",
  ],
  authors: [{ name: "Mohammed Aljazzar" }],
  creator: "Mohammed Aljazzar",
  publisher: "Mohammed Aljazzar",
  verification: {
    google: "Lf9q7pDwF7DNT60uWv1c2uT1BqOnvrpW-Y6aIw_YIdY",
    // Add BING_SITE_VERIFICATION in Vercel after claiming the site in Bing
    // Webmaster Tools. Keeping the value in an environment variable avoids
    // hard-coding a provider-specific verification token.
    other: process.env.BING_SITE_VERIFICATION
      ? { "msvalidate.01": process.env.BING_SITE_VERIFICATION }
      : {},
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
      "max-video-preview": -1,
    },
  },
  openGraph: {
    title: "محمد الجزار | Mohammed Aljazzar — مهندس برمجيات وذكاء اصطناعي",
    description: "مهندس برمجيات Full-Stack ومطور أنظمة ERP (Odoo & ERPNext) ومصمم UI/UX ومدرب تقني.",
    images: ["/assets/images/mohammed-aljazzar.jpg"],
    type: "website",
    url: "/ar",
    siteName: "Mohammed Aljazzar Portfolio",
    locale: "ar_PS",
    alternateLocale: "en_US",
  },
  twitter: {
    card: "summary_large_image",
    title: "Mohammed Aljazzar — Software Engineer & AI",
    description: "Portfolio of enterprise ERP systems, web applications, and technical training.",
    images: ["/assets/images/mohammed-aljazzar.jpg"],
  },
  icons: { icon: "/favicon.svg", apple: "/favicon.svg" },
};

const structuredData = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebSite",
      "@id": "https://mohammed-aljazzar.vercel.app/#website",
      url: "https://mohammed-aljazzar.vercel.app/ar",
      name: "Mohammed Aljazzar Portfolio",
      inLanguage: ["ar", "en"],
      publisher: { "@id": "https://mohammed-aljazzar.vercel.app/#person" },
    },
    {
      "@type": "Person",
      "@id": "https://mohammed-aljazzar.vercel.app/#person",
      name: "Mohammed Ibrahim Aljazzar",
      alternateName: ["Mohammed Aljazzar", "محمد إبراهيم الجزار", "محمد الجزار"],
      url: "https://mohammed-aljazzar.vercel.app/ar",
      image: "https://mohammed-aljazzar.vercel.app/assets/images/mohammed-aljazzar.jpg",
      jobTitle: "Software Engineer & AI Solutions Developer",
      description: "Full-Stack Software Engineer, ERP developer, UI/UX designer, and technical trainer specializing in Odoo, ERPNext, Frappe, Next.js, and Django.",
      knowsAbout: ["ERP", "Odoo", "ERPNext", "Frappe Framework", "Next.js", "Django", "Python", "UI/UX", "Artificial Intelligence"],
      sameAs: [
        "https://github.com/Mohammed-Aljazzar",
        "https://www.linkedin.com/in/mohammed-aljazzar/",
        "https://behance.net/moh_aljazzar",
      ],
    },
    {
      "@type": "ProfilePage",
      "@id": "https://mohammed-aljazzar.vercel.app/ar#profile",
      url: "https://mohammed-aljazzar.vercel.app/ar",
      mainEntity: { "@id": "https://mohammed-aljazzar.vercel.app/#person" },
      inLanguage: "ar",
    },
  ],
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const requestHeaders = await headers();
  const locale = requestHeaders.get("x-portfolio-locale") === "en" ? "en" : "ar";
  return (
    <html lang={locale} dir={locale === "ar" ? "rtl" : "ltr"} className="dark" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Cairo:wght@400;500;600;700;800&family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap"
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
        />
      </head>
      <body className="min-h-screen flex flex-col bg-slate-50 text-slate-900 dark:bg-[#0B1120] dark:text-slate-100 antialiased selection:bg-teal-500 selection:text-white">
        <LanguageProvider>
          <ThemeProvider>
            <ClientLayout>{children}</ClientLayout>
          </ThemeProvider>
        </LanguageProvider>
      </body>
    </html>
  );
}
