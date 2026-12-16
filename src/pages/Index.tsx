import Navbar from "@/components/Navbar";
import ModuleCard from "@/components/ModuleCard";
import { HardHat, Package, Truck, Briefcase, ArrowRight, BarChart3 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";
import { useLanguage } from "@/i18n/LanguageContext";
import { UZ_REGIONS } from "@/data/mockData";
import { getAllMaterials, getAllVehicles, getAllWorkers } from "@/lib/localStore";
import heroImage from "@/assets/hero-construction.jpg";
import workerImage from "@/assets/worker-placeholder.jpg";
import materialsImage from "@/assets/materials-hero.jpg";
import vehiclesImage from "@/assets/vehicles-hero.jpg";

const Index = () => {
  const { t } = useLanguage();
  const workersCount = getAllWorkers().length;
  const materialsCount = getAllMaterials().length;
  const vehiclesCount = getAllVehicles().length;

  const modules = [
    { title: t("module.findWorkers"), description: t("module.findWorkers.desc"), icon: HardHat, to: "/workers", image: workerImage },
    { title: t("module.orderMaterials"), description: t("module.orderMaterials.desc"), icon: Package, to: "/materials", image: materialsImage },
    { title: t("module.bookVehicles"), description: t("module.bookVehicles.desc"), icon: Truck, to: "/vehicles", image: vehiclesImage },
    { title: t("module.getJob"), description: t("module.getJob.desc"), icon: Briefcase, to: "/jobs", image: heroImage },
  ];

  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      {/* Hero */}
      <section className="relative flex min-h-[calc(100vh-64px)] items-center overflow-hidden">
        <div className="absolute inset-0">
          <img src={heroImage} alt="Construction site" className="h-full w-full object-cover" width={1920} height={1080} />
          <div className="absolute inset-0 bg-gradient-to-r from-foreground/90 via-foreground/70 to-foreground/40" />
        </div>
        <div className="container relative py-20">
          <div className="max-w-2xl">
            <h1 className="animate-fade-in font-display text-4xl font-bold tracking-tight text-card md:text-6xl">
              {t("hero.title1")}<br />
              <span className="text-gradient">{t("hero.title2")}</span>
            </h1>
            <p className="mt-4 animate-fade-in text-lg text-card/85" style={{ animationDelay: "100ms" }}>
              {t("hero.subtitle")}
            </p>
            <div className="mt-8 flex flex-wrap animate-fade-in gap-3" style={{ animationDelay: "200ms" }}>
              <Button size="lg" asChild>
                <Link to="/workers">
                  {t("hero.getStarted")} <ArrowRight className="ml-2 h-4 w-4" />
                </Link>
              </Button>
              <Button size="lg" variant="outline" className="border-card/30 bg-card/10 text-card backdrop-blur-sm hover:bg-card/20" asChild>
                <Link to="/jobs">{t("hero.findWork")}</Link>
              </Button>
              <Button size="lg" variant="outline" className="border-primary/60 bg-primary/20 text-card backdrop-blur-sm hover:bg-primary/35" asChild>
                <Link to="/dashboard">
                  <BarChart3 className="mr-2 h-4 w-4" /> {t("hero.monitoring")}
                </Link>
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Modules Grid */}
      <section className="container py-16">
        <div className="mb-10 text-center">
          <h2 className="font-display text-3xl font-bold">{t("home.whatDoYouNeed")}</h2>
          <p className="mt-2 text-muted-foreground">{t("home.chooseService")}</p>
        </div>
        <div className="mx-auto grid max-w-5xl gap-8 sm:grid-cols-2">
          {modules.map((mod, i) => (
            <ModuleCard key={mod.to} {...mod} delay={i * 100} />
          ))}
        </div>
      </section>

      {/* Live Stats */}
      <section className="border-t bg-card">
        <div className="container grid grid-cols-2 gap-8 py-12 md:grid-cols-4">
          {[
            { value: `${workersCount}`, label: t("stats.workers") },
            { value: `${materialsCount}`, label: t("stats.sellers") },
            { value: `${vehiclesCount}`, label: t("stats.vehicles") },
            { value: `${UZ_REGIONS.length}`, label: t("stats.jobs") },
          ].map((stat) => (
            <div key={stat.label} className="text-center">
              <div className="font-display text-3xl font-bold text-primary">{stat.value}</div>
              <div className="mt-1 text-sm text-muted-foreground">{stat.label}</div>
            </div>
          ))}
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t bg-muted/50 py-12">
        <div className="container text-center text-sm text-muted-foreground">
          © {new Date().getFullYear()} {t("home.footer")}
        </div>
      </footer>
    </div>
  );
};

export default Index;
