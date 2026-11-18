import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "Chase Autos and Logistics — Drive Smart. Live Better.",
    template: "%s | Chase Autos and Logistics",
  },
  description:
    "Chase Autos and Logistics is a premium marketplace for imported vehicles, smart cars, EVs, luxury cars, SUVs and sedans, alongside laptops, smartphones, smartwatches, gaming consoles and smart home devices.",
  keywords: [
    "Chase Autos and Logistics",
    "imported cars",
    "electric vehicles",
    "luxury cars",
    "electronics",
    "smart home",
    "Nigeria",
  ],
  metadataBase: new URL(process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000"),
  openGraph: {
    title: "Chase Autos and Logistics — Drive Smart. Live Better.",
    description:
      "Premium imported vehicles and electronics marketplace. Buy or preorder with secure Paystack payments.",
    type: "website",
  },
};

export const viewport: Viewport = {
  themeColor: "#071B3A",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Poppins:wght@500;600;700;800&display=swap"
        />
      </head>
      <body className="min-h-screen bg-white font-sans text-navy-900">
        {children}
      </body>
    </html>
  );
}
