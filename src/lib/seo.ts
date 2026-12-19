import type { Metadata } from "next";

export const SITE_URL = "https://mohammed-aljazzar.vercel.app";

export type Locale = "ar" | "en";

type LocalizedCopy = {
  ar: { title: string; description: string };
  en: { title: string; description: string };
};

export function localizedMetadata(
  locale: Locale,
  pathname: string,
  copy: LocalizedCopy,
  image = "/assets/images/mohammed-aljazzar.jpg"
): Metadata {
  const normalizedPath = pathname ? `/${pathname.replace(/^\/+/, "")}` : "";
  const localizedPath = `/${locale}${normalizedPath}`;
  const alternatePath = `/${locale === "ar" ? "en" : "ar"}${normalizedPath}`;
  const content = copy[locale];

  return {
    title: { absolute: content.title },
    description: content.description,
    alternates: {
      canonical: localizedPath,
      languages: {
        ar: `/ar${normalizedPath}`,
        en: `/en${normalizedPath}`,
        "x-default": `/ar${normalizedPath}`,
      },
    },
    openGraph: {
      type: "website",
      url: localizedPath,
      title: content.title,
      description: content.description,
      siteName: "Mohammed Aljazzar Portfolio",
      locale: locale === "ar" ? "ar_PS" : "en_US",
      alternateLocale: locale === "ar" ? "en_US" : "ar_PS",
      images: [{ url: image, alt: content.title }],
    },
    twitter: {
      card: "summary_large_image",
      title: content.title,
      description: content.description,
      images: [image],
    },
  };
}

export function breadcrumbJsonLd(
  locale: Locale,
  items: Array<{ name: string; path: string }>
) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, position) => ({
      "@type": "ListItem",
      position: position + 1,
      name: item.name,
      item: `${SITE_URL}/${locale}${item.path}`,
    })),
  };
}

export function absoluteUrl(url: string | undefined) {
  if (!url) return `${SITE_URL}/assets/images/mohammed-aljazzar.jpg`;
  return url.startsWith("http") ? url : `${SITE_URL}${url}`;
}
