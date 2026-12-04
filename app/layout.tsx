import type { Metadata, Viewport } from "next";
import { Schibsted_Grotesk } from "next/font/google";
import "./globals.css";
import { CartProvider } from "@/components/cart/CartProvider";
import { CartDrawer } from "@/components/cart/CartDrawer";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";

const face = Schibsted_Grotesk({
  subsets: ["latin"],
  weight: "variable",
  variable: "--font-face",
});

export const metadata: Metadata = {
  metadataBase: new URL("https://rimshot.ph"),
  title: {
    default: "Rimshot Drumsticks | Hickory drumsticks made in the Philippines",
    template: "%s | Rimshot Drumsticks",
  },
  description:
    "Rimshot makes hickory drumsticks in the Philippines: 7A to Battalion, signature sticks for Chi Evora, Genson Viloria and Mar Dizon, from ₱650 a pair.",
  openGraph: {
    title: "Rimshot Drumsticks",
    description: "Hickory drumsticks made in the Philippines, from ₱650 a pair.",
    images: ["/media/img/hero-5ax-5bx.webp"],
    type: "website",
    locale: "en_PH",
  },
  icons: { icon: "/brand/logo-crosshair.png", apple: "/brand/logo-crosshair.png" },
};

export const viewport: Viewport = {
  themeColor: "#0b0b0b",
  viewportFit: "cover",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={face.variable}>
      <body>
        <a className="skip" href="#main">
          Skip to content
        </a>
        <CartProvider>
          <Header />
          <main id="main">{children}</main>
          <Footer />
          <CartDrawer />
        </CartProvider>
      </body>
    </html>
  );
}
