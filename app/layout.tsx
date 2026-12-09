import type { Metadata, Viewport } from "next";
import { Abel, Barlow, Barlow_Condensed } from "next/font/google";
import "./globals.css";
import { CartProvider } from "@/components/cart/CartProvider";
import { CartDrawer } from "@/components/cart/CartDrawer";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";

const display = Barlow_Condensed({
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  variable: "--font-barlow-condensed",
});
const body = Barlow({ subsets: ["latin"], weight: ["400", "500", "600"], variable: "--font-barlow" });
const label = Abel({ subsets: ["latin"], weight: "400", variable: "--font-abel" });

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
    // data-scroll-behavior tells Next to switch smooth scrolling off while it changes pages,
    // so a new page starts at the top instead of gliding up from where the last one was
    <html lang="en" data-scroll-behavior="smooth" className={`${display.variable} ${body.variable} ${label.variable}`}>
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
