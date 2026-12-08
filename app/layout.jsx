import { Suspense } from "react";
import { Inter, Newsreader } from "next/font/google";
import Script from "next/script";
import Analytics from "@/components/Analytics";
import "../packages/shared/theme.css";
import "./globals.css";
import "./public.css";

const newsreader = Newsreader({
  subsets: ["latin"],
  axes: ["opsz"],
  variable: "--font-newsreader",
  display: "swap",
});

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

export const metadata = {
  title: "Central Interior Business Accelerator",
  description:
    "Central Interior Business Accelerator — helping businesses in the Central Interior launch, grow, and thrive.",
  icons: {
    icon: [{ url: "/favicon.png", type: "image/png" }],
    apple: [{ url: "/apple-icon.png", type: "image/png" }],
  },
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={`${newsreader.variable} ${inter.variable}`}>
      <body>
        {children}
        <Suspense fallback={null}>
          <Analytics />
        </Suspense>
        <Script
          src="https://tag.simpli.fi/sifitag/5fa92fda-5148-457d-9d41-964bd6194640"
          strategy="afterInteractive"
        />
      </body>
    </html>
  );
}
