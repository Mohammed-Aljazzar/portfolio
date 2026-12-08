"use client";

import React, { useEffect, useState } from "react";
import dynamic from "next/dynamic";
import { usePathname } from "next/navigation";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import PageTransition from "@/components/layout/PageTransition";
import { ScrollProgressBar } from "@/components/common/ScrollProgressBar";
import { FloatingActions } from "@/components/common/FloatingActions";

// The assistant is valuable, but it is not needed for the first paint. Loading
// it after the page becomes interactive keeps the primary content responsive.
const AiChatAssistant = dynamic(() => import("@/components/common/AiChatAssistant"), {
  ssr: false,
  loading: () => null,
});

export function ClientLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [loadAssistant, setLoadAssistant] = useState(false);
  const isSshRoute = pathname?.startsWith("/ssh") || pathname?.startsWith("/admin");

  useEffect(() => {
    const timer = window.setTimeout(() => setLoadAssistant(true), 800);
    return () => window.clearTimeout(timer);
  }, []);

  if (isSshRoute) {
    return (
      <main className="min-h-screen">
        {children}
      </main>
    );
  }

  return (
    <>
      <ScrollProgressBar />
      <Navbar />
      <main className="flex-1 pt-20">
        <PageTransition>{children}</PageTransition>
      </main>
      <Footer />
      <FloatingActions />
      {loadAssistant && <AiChatAssistant />}
    </>
  );
}
