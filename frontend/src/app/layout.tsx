import type { Metadata } from "next";
import { Plus_Jakarta_Sans, Inter, JetBrains_Mono } from "next/font/google";
import { INITIAL_HOTELS } from "@/lib/catalog-data";
import "./globals.css";

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["600", "700"],
  variable: "--font-plus-jakarta",
});

const inter = Inter({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-inter",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  weight: ["600", "700"],
  variable: "--font-jetbrains-mono",
});

const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL || "https://bookback.nr525859.workers.dev";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "BookBack — Global Multi-OTA Hotel Comparator & Gift Card Rewards",
    template: "%s | BookBack",
  },
  description:
    "Compare hotel tariffs across Klook, Booking.com, Agoda, Trip.com, and Expedia. Earn 35% of real affiliate profit as Travel Credits redeemable for Airbnb, Hotels.com, Klook, and global Gift Cards.",
  keywords: [
    "hotel price comparison",
    "comparador de hoteles",
    "multi OTA comparator",
    "travel rewards gift cards",
    "Klook hotel deals",
    "Airbnb gift card rewards",
    "group hotel booking",
    "BookBack",
  ],
  alternates: {
    canonical: SITE_URL,
    languages: {
      "en-US": SITE_URL,
      "es-CO": SITE_URL,
      "pt-BR": SITE_URL,
      "en-GB": SITE_URL,
      "zh-CN": SITE_URL,
      "ja-JP": SITE_URL,
    },
  },
  openGraph: {
    type: "website",
    url: SITE_URL,
    siteName: "BookBack",
    title: "BookBack — Compare Hotels Globally & Earn Gift Cards",
    description:
      "Multi-OTA hotel comparator sharing 35% of real affiliate commission as Travel Credits redeemable for Gift Cards from $10 USD.",
    images: [
      {
        url: "/brand/Gemini_Generated_Image_858ot8858ot8858o.jpg",
        width: 1200,
        height: 630,
        alt: "BookBack Shield Monogram Official Logo",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "BookBack — Multi-OTA Hotel Comparator & Gift Card Rewards",
    description:
      "Compare global hotels across top OTAs and redeem Travel Credits for digital Gift Cards.",
    images: ["/brand/Gemini_Generated_Image_858ot8858ot8858o.jpg"],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  icons: {
    icon: "/icon.svg",
  },
};

const STRUCTURED_DATA = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Organization",
      name: "BookBack",
      url: SITE_URL,
      logo: `${SITE_URL}/icon.svg`,
      description:
        "Independent multi-OTA hotel price comparator and Gift Card loyalty rewards platform.",
    },
    {
      "@type": "WebSite",
      name: "BookBack",
      url: SITE_URL,
      inLanguage: ["en-US", "es-CO", "pt-BR", "en-GB", "zh-CN", "ja-JP"],
    },
    {
      "@type": "ItemList",
      name: "Featured Global Hotels on BookBack",
      itemListElement: INITIAL_HOTELS.slice(0, 6).map((h, index) => ({
        "@type": "ListItem",
        position: index + 1,
        item: {
          "@type": "Hotel",
          name: h.name,
          address: {
            "@type": "PostalAddress",
            addressLocality: h.city,
            addressCountry: h.country_code,
          },
          starRating: {
            "@type": "Rating",
            ratingValue: h.stars,
          },
        },
      })),
    },
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${plusJakarta.variable} ${inter.variable} ${jetbrainsMono.variable}`}
    >
      <head>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(STRUCTURED_DATA) }}
        />
        <script
          data-noptimize="1"
          data-cfasync="false"
          data-wpfc-render="false"
          data-no-defer="1"
          data-cmp-ab="2"
          {...({ nowprocket: "", "seraph-accel-crit": "1" } as Record<
            string,
            string
          >)}
          dangerouslySetInnerHTML={{
            __html: `(function () {
      var script = document.createElement("script");
      script.async = 1;
      script.setAttribute("data-cmp-ab","2");
      script.src = 'https://tpembars.com/NjA3ODYw.js?t=607860';
      document.head.appendChild(script);
  })();`,
          }}
        />
      </head>
      <body className="min-h-screen bg-white text-[#0F172A] antialiased">
        {children}
      </body>
    </html>
  );
}
