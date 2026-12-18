import { Footer } from "@/components/layout/Footer";
import { Header } from "@/components/layout/Header";
import { HeroSection } from "@/components/landing/HeroSection";
import { OptimizerWorkspace } from "@/components/workload/OptimizerWorkspace";

export default function HomePage() {
  return (
    <div className="flex min-h-screen flex-col bg-[#FAF7F2]">
      <Header />
      <main id="main-content" className="flex-1 overflow-x-clip">
        <HeroSection />
        <OptimizerWorkspace />
      </main>
      <Footer />
    </div>
  );
}
