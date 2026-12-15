import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { AppProvider }       from "@/context/AppProvider";
import { RouteChangeLoader } from "@/components/ui/RouteChangeLoader";
import { PageTransition }    from "@/components/ui/PageTransition";

const inter = Inter({
  subsets:  ["latin"],
  display:  "swap",
  variable: "--font-inter",
  preload:  true,
});

export const metadata: Metadata = {
  title:       { default: "Nyumba Sure — Find Your Next Home", template: "%s | Nyumba Sure" },
  description: "Browse and list rental properties across Kenya",
  manifest:    "/manifest.json",
  icons: {
    icon: [
      { url: "/icons/icon-192x192.png", sizes: "192x192", type: "image/png" },
      { url: "/icons/icon-512x512.png", sizes: "512x512", type: "image/png" },
    ],
    apple: [{ url: "/icons/icon-192x192.png", sizes: "192x192", type: "image/png" }],
  },
  appleWebApp: { capable: true, statusBarStyle: "default", title: "Nyumba Sure" },
  formatDetection: { telephone: false },
  robots: { index: true, follow: true },
};

export const viewport: Viewport = {
  themeColor:   "#2563eb",
  width:        "device-width",
  initialScale: 1,
  maximumScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={inter.variable}>
      <body className={`${inter.className} antialiased`}>
        <AppProvider>
          <RouteChangeLoader />
          <PageTransition>
            {children}
          </PageTransition>
        </AppProvider>
      </body>
    </html>
  );
}