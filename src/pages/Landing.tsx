import Contact from "@/components/landing/Contact";
import Consultation from "@/components/landing/Consultation";
import Expertise from "@/components/landing/Expertise";
import FAQ from "@/components/landing/FAQ";
import Footer from "@/components/landing/Footer";
import Hero from "@/components/landing/Hero";
import Navbar from "@/components/landing/Navbar";
import Packages from "@/components/landing/Packages";
import Portfolio from "@/components/landing/Portfolio";
import { useEffect } from "react";
import { useLocation } from "react-router";

export default function Landing() {
  const location = useLocation();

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
    <div className="min-h-screen bg-background text-foreground antialiased">
      <Navbar />
      <main>
        <Hero />
        <div className="relative">
          <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/15 to-transparent" />
          <Expertise />
        </div>
        <Portfolio />
        <Packages />
        <FAQ />
        <Consultation />
        <Contact />
      </main>
      <Footer />
    </div>
  );
}
