import { pageMetadata, organization, jsonLd } from "../lib/seo";
import Header from "../components/Header";
import MobileMenu from "../components/MobileMenu";
import Hero from "../components/Hero";
import Portfolio from "../components/Portfolio";
import ServiziHome from "../components/ServiziHome";
import Perche from "../components/Perche";
import Blog from "../components/Blog";
import Footer from "../components/Footer";
import Splash from "../components/Splash";
import ClientInteractions from "../components/ClientInteractions";

// Home: Hero tipografica → Portfolio → Servizi → Perché CICO → Blog → CTA (footer)
export const metadata = pageMetadata("/", {title: "Fotografia e video per l’ospitalità in Sicilia — CICO", description: "Fotografia professionale e produzioni video per l’ospitalità in Sicilia e oltre."});

export default function Home() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(organization) }} />
      <Splash />
      <Header />
      <MobileMenu />
      <Hero />
      <Portfolio />
      <ServiziHome />
      <Perche />
      <Blog />
      <Footer />
      <ClientInteractions />
    </>
  );
}
