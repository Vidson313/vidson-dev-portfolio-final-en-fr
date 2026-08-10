import About from "@/components/landing/About";
import Benefits from "@/components/landing/Benefits";
import Contact from "@/components/landing/Contact";
import { ContactModalProvider } from "@/components/landing/ContactModal";
import Consultation from "@/components/landing/Consultation";
import Expertise from "@/components/landing/Expertise";
import FAQ from "@/components/landing/FAQ";
import Footer from "@/components/landing/Footer";
import GithubActivity from "@/components/landing/GithubActivity";
import Hero from "@/components/landing/Hero";
import Navbar from "@/components/landing/Navbar";
import Newsletter from "@/components/landing/Newsletter";
import Packages from "@/components/landing/Packages";
import Portfolio from "@/components/landing/Portfolio";
import Process from "@/components/landing/Process";
import Skills from "@/components/landing/Skills";
import Testimonials from "@/components/landing/Testimonials";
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
    // The provider wraps the navbar too, so its "contact me" buttons can open
    // the modal from anywhere on the page.
    <ContactModalProvider>
      <div className="min-h-screen bg-background text-foreground antialiased">
        <Navbar />
        <main>
          {/* Attract → know the person → why choose them → proof of work →
              how the work runs → capability → price → social proof → doubts
              → stay in touch → act. */}
          <Hero />
          <About />
          <div className="relative">
            <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/15 to-transparent" />
            <Expertise />
          </div>
          <Benefits />
          <Portfolio />
          <Process />
          <Skills />
          <Packages />
          <Testimonials />
          <GithubActivity />
          <FAQ />
          <Consultation />
          <Newsletter source="landing" />
          <Contact />
        </main>
        <Footer />
      </div>
    </ContactModalProvider>
  );
}
