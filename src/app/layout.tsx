import type { Metadata, Viewport } from "next";
import { IdentitySurface } from "@/components/brand/identity-surface";
import { TravelDesk } from "@/components/layout/travel-desk";
import "./globals.css";
import { Providers } from "@/components/providers";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { isMagazineSubscribeEnabled } from "@/lib/magazine-subscribe/config";
import "./edition.css";
import { WebAnalytics } from "@/components/web-analytics";
import { SITE_ROBOTS } from "@/lib/seo";
import { SITE_URL } from "@/lib/site-url";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "سافر بوعي — SafrBwai | قبل لا تدفع، افهم قرار سفرك",
    template: "%s | سافر بوعي",
  },
  description:
    "سافر بوعي أداة تساعدك على مراجعة المعلومات الواردة في عروض السفر واتخاذ قرار أوضح قبل الحجز. SafrBwai helps you review the information stated in travel offers and make a clearer decision before booking.",
  keywords: [
    "سافر بوعي",
    "SafrBwai",
    "تحليل عرض سفر نصي",
    "قرار السفر",
    "مراجعة عرض السفر",
    "travel decisions",
    "text travel offer",
    "rule-based analysis",
  ],
  authors: [{ name: "Abdullah Travel Lab" }],
  creator: "Abdullah Travel Lab",
  openGraph: {
    type: "website",
    locale: "ar_SA",
    alternateLocale: "en_US",
    url: SITE_URL,
    title: "سافر بوعي — SafrBwai",
    description:
      "أداة لمراجعة المعلومات الواردة في عروض السفر قبل الحجز. A tool for reviewing information stated in travel offers before booking.",
    siteName: "SafrBwai",
    images: [{ url: "/og/site.png", width: 1200, height: 630, alt: "سافر بوعي — SafrBwai" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "سافر بوعي — SafrBwai",
    description:
      "أداة لمراجعة المعلومات الواردة في عروض السفر قبل الحجز. A tool for reviewing information stated in travel offers before booking.",
    images: ["/og/site.png"],
  },
  robots: SITE_ROBOTS,
  // iPhone "Add to Home Screen": opens full screen with this name; the icon
  // comes from src/app/apple-icon.png.
  appleWebApp: {
    capable: true,
    title: "سافر بوعي",
    statusBarStyle: "default",
  },
  // Next emits only mobile-web-app-capable; iOS before 16.4 still needs the
  // Apple tag to open the home-screen icon full screen.
  other: { "apple-mobile-web-app-capable": "yes" },
  alternates: {
    canonical: "/",
    languages: {
      ar: "/",
      en: "/",
    },
  },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#ffffff" },
    { media: "(prefers-color-scheme: dark)", color: "#0D1B3A" },
  ],
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ar" dir="rtl" suppressHydrationWarning>
      <body className="font-sans">
        <Providers>
          <IdentitySurface>
            <Navbar />
            <TravelDesk />
            <main className="flex-1">{children}</main>
            <Footer subscribeEnabled={isMagazineSubscribeEnabled()} />
          </IdentitySurface>

          <WebAnalytics />
        </Providers>
      </body>
    </html>
  );
}
