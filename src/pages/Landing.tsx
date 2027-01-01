import About from "@/components/landing/About";
import Benefits from "@/components/landing/Benefits";
import Contact from "@/components/landing/Contact";
import { ContactModalProvider } from "@/components/landing/ContactModal";
import Consultation from "@/components/landing/Consultation";
import Expertise from "@/components/landing/Expertise";
import FAQ from "@/components/landing/FAQ";
import Footer from "@/components/landing/Footer";
import Hero from "@/components/landing/Hero";
import Navbar from "@/components/landing/Navbar";
import Packages from "@/components/landing/Packages";
import Portfolio from "@/components/landing/Portfolio";
import Process from "@/components/landing/Process";
import ServiceCategories from "@/components/landing/ServiceCategories";
import Skills from "@/components/landing/Skills";
import StickyMobileCta from "@/components/landing/StickyMobileCta";
import Testimonials from "@/components/landing/Testimonials";
import { useEffect } from "react";
import { useLocation } from "react-router";
import { useLang } from "@/lib/i18n";
import { useSeo } from "@/lib/seo";

export default function Landing() {
  const location = useLocation();
  const { dict, lang } = useLang();

  // The home page is the one every crawler lands on first, so it gets explicit
  // title/description rather than whatever the previous route left in <head>.
  useSeo({
    title: dict.meta.title,
    description: dict.meta.description,
    path: "/",
    lang,
  });

  // When arriving with a hash (e.g. navigating from /about or the dashboard to
  // "/#packages"), scroll to that section once it has rendered.
  useEffect(() => {
    if (!location.hash) return;
    const id = location.hash.slice(1);
    const timer = window.setTimeout(() => {
      document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
    }, 80);
    return () => window.clearTimeout(timer);
  }, [location.hash]);

  return (
    // The provider wraps the navbar and modal so any CTA button on the page
    // can open the modal pre-filled with the chosen service.
    <ContactModalProvider>
      <div className="min-h-screen bg-background text-foreground antialiased">
        <Navbar />
        <main
          id="main-content"
          tabIndex={-1}
          className="focus:outline-none"
        >
          {/* Strategic Psychological Conversion Funnel:
              1. Hook & Authority (Hero)
              2. Immediate Proof of Output (Portfolio)
              3. Persona & Engineering Depth (About & Expertise)
              4. Competitive Advantage (Benefits)
              5. De-risked Execution & Capability (Process & Skills)
              6. Social Validation & Perceived Value Anchor (Testimonials)
              7. Transparent Investment with 1-Click Pre-fill (Packages)
              8. Objection Handling & Risk Reversal (FAQ)
              9. Low-Friction Strategy Bridge (Consultation)
              10. High-Intent Inquiry (Contact) */}
          <Hero />
          <Portfolio />
          <About />
          <div className="relative">
            <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/15 to-transparent" />
            <Expertise />
          </div>
          <ServiceCategories />
          <Benefits />
          <Process />
          <Skills />
          <Testimonials />
          <Packages />
          <FAQ />
          <Consultation />
          <Contact />
        </main>
        <StickyMobileCta />
        <Footer />
      </div>
    </ContactModalProvider>
  );
}
