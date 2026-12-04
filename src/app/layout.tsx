import type { Metadata } from "next";
import {
  Geist,
  Geist_Mono,
  Playfair_Display,
  Cormorant_Garamond,
} from "next/font/google";
import { Toaster } from "react-hot-toast";
import "./globals.css";
import Navbar from "@/components/Navbar";
import MobileBottomNav from "@/components/MobileBottomNav";
import SessionRestore from "@/components/SessionRestore";
import { ThemeProvider } from "@/lib/ThemeProvider";
import ServiceWorkerRegister from "@/components/ServiceWorkerRegister";
import SessionKeepalive from "@/components/SessionKeepalive";
import AdoniAIChat from "@/components/AdoniAIChat";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const playfair = Playfair_Display({
  variable: "--font-playfair",
  subsets: ["latin"],
});

const cormorant = Cormorant_Garamond({
  variable: "--font-cormorant",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

export const metadata: Metadata = {
  title: "Adonay TikTok Academy",
  description:
    "Adonay TikTok Academy - በኢትዮጵያ ውስጥ ለሁሉም ሰው ተደራሽ የሆነ የመስመር ላይ ትምህርት መድረክ",
  icons: {
    icon: "/logo-adlms.jpg",
    apple: "/logo-adlms.jpg",
    shortcut: "/logo-adlms.jpg",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="am" className="h-full antialiased" suppressHydrationWarning>
      <head>
        {/* Preconnect to Bunny Stream CDN for faster video loading */}
        <link rel="preconnect" href="https://iframe.mediadelivery.net" />
        <link rel="dns-prefetch" href="https://iframe.mediadelivery.net" />
      </head>
      <body
        className={`${geistSans.variable} ${geistMono.variable} ${playfair.variable} ${cormorant.variable} min-h-full flex flex-col pb-[calc(4.25rem_+_env(safe-area-inset-bottom))] md:pb-0`}
      >
        <ThemeProvider>
          <ServiceWorkerRegister />
          <SessionRestore />
          <SessionKeepalive />
          <Navbar />
          <main className="flex-1">{children}</main>
          <AdoniAIChat />
          <footer className="mt-auto border-t border-slate-200 bg-white py-3 sm:py-4">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
              <p className="text-[11px] font-medium tracking-wide text-slate-500 sm:text-xs">
                © 2026 Adonay TikTok Academy
              </p>
            </div>
          </footer>
          <MobileBottomNav />
          <Toaster
            position="top-right"
            toastOptions={{
              duration: 4000,
              style: {
                borderRadius: "12px",
                padding: "14px 18px",
                fontSize: "14px",
                fontWeight: 500,
              },
              success: {
                iconTheme: { primary: "#7c3aed", secondary: "#fff" },
                style: { borderLeft: "4px solid #7c3aed" },
              },
              error: {
                style: { borderLeft: "4px solid #ef4444" },
              },
            }}
          />
        </ThemeProvider>
      </body>
    </html>
  );
}
