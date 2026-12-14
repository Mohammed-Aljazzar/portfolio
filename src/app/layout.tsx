import type { Metadata } from "next";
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

const personStructuredData = {
  "@context": "https://schema.org",
  "@type": "Person",
  name: "Mohammed Aljazzar",
  alternateName: "محمد الجزار",
  url: "https://mohammed-aljazzar.vercel.app/ar",
  image: "https://mohammed-aljazzar.vercel.app/assets/images/mohammed-aljazzar.jpg",
  jobTitle: "Software Engineer & AI Specialist",
  description: "Full-Stack Software Engineer, ERP developer, UI/UX designer, and technical trainer specializing in Odoo, ERPNext, Frappe, Next.js, and Django.",
  knowsAbout: ["ERP", "Odoo", "ERPNext", "Frappe Framework", "Next.js", "Django", "Python", "UI/UX", "Artificial Intelligence"],
  sameAs: [
    "https://github.com/Mohammed-Aljazzar",
    "https://www.linkedin.com/in/mohammed-aljazzar/",
    "https://behance.net/moh_aljazzar",
  ],
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ar" dir="rtl" className="dark" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Cairo:wght@400;500;600;700;800&family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap"
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(personStructuredData) }}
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
