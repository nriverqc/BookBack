import type { Metadata } from "next";
import { Plus_Jakarta_Sans, Inter, JetBrains_Mono } from "next/font/google";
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

export const metadata: Metadata = {
  title: "BookBack — Global Multi-OTA Hotel Comparator & Gift Card Rewards",
  description:
    "Compare hotel tariffs across global OTAs and earn 35% of real affiliate profit as non-withdrawable Travel Credits redeemable for Gift Cards.",
  icons: {
    icon: "/icon.svg",
  },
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
          data-noptimize="1"
          data-cfasync="false"
          data-wpfc-render="false"
          data-no-defer="1"
          data-cmp-ab="2"
          {...({ nowprocket: "", "seraph-accel-crit": "1" } as Record<string, string>)}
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
