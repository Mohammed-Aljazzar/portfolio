"use client";

import { useState, useEffect } from "react";
import { initialData } from "@/lib/initialData";

const defaultSocialLinks: Record<string, string> = {
  whatsapp: "https://wa.me/970598048284",
  linkedin: "https://www.linkedin.com/in/mohammed-aljazzar/",
  instagram: "https://instagram.com/moh_aljazzar",
  facebook: "https://facebook.com/mohammed.aljazzar",
  x: "https://x.com/moh_aljazzar",
  behance: "https://behance.net/moh_aljazzar",
  github: "https://github.com/Mohammed-Aljazzar",
  email: "mailto:m.i.aljazzar19@gmail.com",
};

const defaultHeroChannels = ["whatsapp", "linkedin", "github"];
const defaultFooterChannels = ["github", "linkedin", "whatsapp", "behance", "instagram", "facebook", "x"];

export function useProfile() {
  const [config, setConfig] = useState<any>({
    ...initialData.config,
    socialLinks: defaultSocialLinks,
    heroChannels: defaultHeroChannels,
    footerChannels: defaultFooterChannels,
    certifications: initialData.certifications,
  });
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    let active = true;
    fetch("/api/profile", { cache: "no-store" })
      .then((res) => res.json())
      .then((res) => {
        if (active && res?.success && res?.data) {
          setConfig((prev: any) => ({
            ...prev,
            ...res.data,
            heroChannels: Array.isArray(res.data.heroChannels)
              ? res.data.heroChannels
              : prev.heroChannels || defaultHeroChannels,
            footerChannels: Array.isArray(res.data.footerChannels)
              ? res.data.footerChannels
              : prev.footerChannels || defaultFooterChannels,
            certifications: Array.isArray(res.data.certifications)
              ? res.data.certifications
              : prev.certifications || initialData.certifications,
            socialLinks: {
              ...defaultSocialLinks,
              ...(res.data.socialLinks || {}),
            },
          }));
        }
      })
      .catch(() => {
        // Keep defaults
      })
      .finally(() => {
        if (active) setIsLoaded(true);
      });

    return () => {
      active = false;
    };
  }, []);

  const socialLinks: Record<string, string> = {
    ...defaultSocialLinks,
    ...(config?.socialLinks || {}),
    email: config?.email ? `mailto:${config.email}` : defaultSocialLinks.email,
  };

  const heroChannels: string[] = Array.isArray(config?.heroChannels)
    ? config.heroChannels
    : defaultHeroChannels;

  const footerChannels: string[] = Array.isArray(config?.footerChannels)
    ? config.footerChannels
    : defaultFooterChannels;

  const certifications = (Array.isArray(config?.certifications)
    ? config.certifications
    : initialData.certifications
  ).filter((c: any) => !c.isHidden);

  return { config, socialLinks, heroChannels, footerChannels, certifications, isLoaded };
}
