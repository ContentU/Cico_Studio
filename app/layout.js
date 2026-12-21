import { SITE_URL } from "../lib/seo";
import "./globals.css";
import Script from "next/script";
import WhatsAppFab from "../components/WhatsAppFab";
import MobileCta from "../components/MobileCta";
import PageLoader from "../components/PageLoader";

export const metadata = {
  metadataBase: new URL(SITE_URL),
  icons: { icon: [{ url: "/favicon.svg", type: "image/svg+xml" }] },
  title: "CICO — Centro Immagine e Comunicazione per l'Ospitalità",
  description:
    "Fotografia, video e contenuti social per hotel, host e progetti di architettura in Sicilia e oltre.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="it">
      <head>
        <link rel="stylesheet" href="https://use.typekit.net/oep4mbq.css" />
      </head>
      <body>
        {/* Cookie banner e privacy policy (Cookie-Script), caricato prima di ogni altro script */}
        <Script
          id="cookie-script"
          src="https://cdn.cookie-script.com/s/2fca76282530948c4198daf0a627a6bf.js"
          strategy="beforeInteractive"
          charSet="UTF-8"
        />
        {children}
        <MobileCta />
        <WhatsAppFab />
        <PageLoader />
      </body>
    </html>
  );
}
