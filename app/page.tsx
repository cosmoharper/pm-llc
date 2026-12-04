import { Header } from "@/components/header"
import { HeroSection } from "@/components/hero-section"
import { LogoBar } from "@/components/logo-bar"
import { AboutSection } from "@/components/about-section"
import { SalesRepsSection } from "@/components/sales-reps-section"
import { Footer } from "@/components/footer"

export default function HomePage() {
  return (
    <main className="min-h-screen">
      <Header />
      <HeroSection />
      <LogoBar />
      <AboutSection />
      <SalesRepsSection />
      <Footer />
    </main>
  )
}
