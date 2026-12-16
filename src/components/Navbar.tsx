import { Link, useSearchParams } from "react-router-dom";
import { MessageCircle, Menu, X, LogOut, LogIn, Search, SlidersHorizontal, ArrowRight, BarChart3 } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import LanguageSwitcher from "@/components/LanguageSwitcher";
import { useLanguage } from "@/i18n/LanguageContext";
import { useAuth } from "@/hooks/useAuth";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger, SheetDescription } from "@/components/ui/sheet";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";

import logo from "@/assets/logo.png";
import { UZ_REGIONS } from "@/data/mockData";
import { getAllMaterials, getAllVehicles, getAllWorkers } from "@/lib/localStore";

const Navbar = () => {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const { t } = useLanguage();
  const { user, userRole, profile, signOut } = useAuth();
  const [searchQuery, setSearchQuery] = useState("");
  const [searchParams, setSearchParams] = useSearchParams();

  const currentFilterLocation = searchParams.get("location") || "all";
  const currentSort = searchParams.get("sort") || "newest";
  const currentPrice = [Number(searchParams.get("maxPrice")) || 10000000];

  const setFilter = (key: string, value: string) => {
    const newParams = new URLSearchParams(searchParams);
    if (value === "all" || !value) {
      newParams.delete(key);
    } else {
      newParams.set(key, value);
    }
    setSearchParams(newParams);
  };

  const setPriceFilter = (values: number[]) => {
    const newParams = new URLSearchParams(searchParams);
    newParams.set("maxPrice", values[0].toString());
    setSearchParams(newParams);
  };

  const workers = getAllWorkers();
  const materials = getAllMaterials();
  const vehicles = getAllVehicles();

  const searchResults =
    searchQuery.trim().length > 1
      ? [
          ...workers
            .filter(
              (w) =>
                w.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                t(w.skill as any).toLowerCase().includes(searchQuery.toLowerCase())
            )
            .map((w) => ({
              id: w.id,
              name: w.name,
              category: t("nav.workers"),
              to: `/workers/profile/${w.id}`,
              type: "worker",
            })),
          ...materials
            .filter((m) => {
              const label = m.customName || t(m.name as any);
              return label.toLowerCase().includes(searchQuery.toLowerCase());
            })
            .map((m) => ({
              id: m.id,
              name: m.customName || t(m.name as any),
              category: t("nav.materials"),
              to: "/materials",
              type: "material",
            })),
          ...vehicles
            .filter((v) => {
              const label = v.customName || t(v.name as any);
              return label.toLowerCase().includes(searchQuery.toLowerCase());
            })
            .map((v) => ({
              id: v.id,
              name: v.customName || t(v.name as any),
              category: t("nav.vehicles"),
              to: "/vehicles",
              type: "vehicle",
            })),
        ]
      : [];

  const navLinks = [
    { to: "/workers", label: t("nav.workers") },
    { to: "/materials", label: t("nav.materials") },
    { to: "/vehicles", label: t("nav.vehicles") },
    { to: "/jobs", label: t("nav.jobs") },
    { to: "/dashboard", label: t("nav.dashboard"), highlight: true },
  ];

  const roleLabel = userRole ? t(`auth.${userRole}` as any) : null;

  return (
    <nav className="sticky top-0 z-50 border-b bg-card/85 backdrop-blur-lg">
      <div className="container flex h-16 items-center justify-between">
        <Link to="/" className="flex items-center gap-2">
          <div className="flex h-10 w-10 items-center justify-center overflow-hidden rounded-xl bg-white shadow-sm ring-1 ring-border">
            <img src={logo} alt="Milliy Qurilish" className="h-full w-full object-contain p-1" />
          </div>
          <span className="font-display text-xl font-bold tracking-tight">Milliy Qurilish</span>
        </Link>

        {/* Desktop nav */}
        <div className="hidden items-center gap-5 lg:flex">
          {navLinks.map((link) => (
            <Link
              key={link.to}
              to={link.to}
              className={`flex items-center gap-1.5 text-sm font-medium transition-colors ${
                link.highlight
                  ? "rounded-full bg-primary/10 px-3 py-1.5 text-primary hover:bg-primary/20"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              {link.highlight && <BarChart3 className="h-3.5 w-3.5" />}
              {link.label}
            </Link>
          ))}
        </div>

        <div className="flex items-center gap-1.5 sm:gap-2">
          <div className="flex items-center gap-1">
            <Dialog
              open={searchOpen}
              onOpenChange={(open) => {
                setSearchOpen(open);
                if (!open) setSearchQuery("");
              }}
            >
              <DialogTrigger asChild>
                <Button variant="ghost" size="icon" title={t("common.search")}>
                  <Search className="h-5 w-5" />
                </Button>
              </DialogTrigger>
              <DialogContent className="sm:max-w-[525px]">
                <DialogHeader>
                  <DialogTitle>{t("common.search")}</DialogTitle>
                </DialogHeader>
                <div className="py-4">
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                    <Input
                      placeholder={t("common.search") + "..."}
                      className="pl-10"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      autoFocus
                    />
                  </div>

                  <div className="mt-4 max-h-[300px] space-y-2 overflow-y-auto">
                    {searchQuery.trim().length > 1 && searchResults.length === 0 && (
                      <p className="py-4 text-center text-sm text-muted-foreground">
                        {t("common.noResults")}
                      </p>
                    )}
                    {searchResults.map((result, idx) => (
                      <Link
                        key={`${result.type}-${result.id}-${idx}`}
                        to={result.to}
                        onClick={() => {
                          setSearchOpen(false);
                          setSearchQuery("");
                        }}
                        className="group flex items-center justify-between rounded-lg border border-transparent p-3 transition-colors hover:border-border hover:bg-muted"
                      >
                        <div className="flex flex-col">
                          <span className="font-medium">{result.name}</span>
                          <span className="text-xs text-muted-foreground">{result.category}</span>
                        </div>
                        <ArrowRight className="h-4 w-4 text-muted-foreground transition-transform group-hover:translate-x-1" />
                      </Link>
                    ))}
                    {!searchQuery && (
                      <div className="mt-8 flex flex-col items-center justify-center gap-2 text-muted-foreground">
                        <Search className="h-12 w-12 opacity-20" />
                        <p className="text-sm">{t("common.search")}...</p>
                      </div>
                    )}
                  </div>
                </div>
              </DialogContent>
            </Dialog>

            <Sheet>
              <SheetTrigger asChild>
                <Button variant="ghost" size="icon" title={t("common.filter")}>
                  <SlidersHorizontal className="h-5 w-5" />
                </Button>
              </SheetTrigger>
              <SheetContent className="w-[300px] sm:w-[400px]">
                <SheetHeader>
                  <SheetTitle className="flex items-center gap-2">
                    <SlidersHorizontal className="h-5 w-5" />
                    {t("common.filter")}
                  </SheetTitle>
                  <SheetDescription>{t("common.filterDesc")}</SheetDescription>
                </SheetHeader>
                <div className="mt-8 space-y-8">
                  <div className="space-y-4">
                    <Label className="text-base">{t("common.location")}</Label>
                    <Select value={currentFilterLocation} onValueChange={(val) => setFilter("location", val)}>
                      <SelectTrigger className="w-full">
                        <SelectValue placeholder={t("location.all")} />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">{t("location.all")}</SelectItem>
                        {UZ_REGIONS.map((region) => (
                          <SelectItem key={region} value={region}>
                            {t(`location.${region}` as any)}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <Label className="text-base">{t("common.maxPrice")}</Label>
                      <span className="text-sm font-medium text-primary">
                        {currentPrice[0].toLocaleString()} {t("unit.sum")}
                      </span>
                    </div>
                    <Slider
                      defaultValue={[10000000]}
                      max={10000000}
                      step={50000}
                      value={currentPrice}
                      onValueChange={setPriceFilter}
                      className="py-4"
                    />
                    <div className="flex justify-between text-xs text-muted-foreground">
                      <span>0</span>
                      <span>10,000,000+</span>
                    </div>
                  </div>

                  <div className="space-y-4">
                    <Label className="text-base">{t("common.sort")}</Label>
                    <Select value={currentSort} onValueChange={(val) => setFilter("sort", val)}>
                      <SelectTrigger className="w-full">
                        <SelectValue placeholder={t("common.sort")} />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="newest">{t("common.sortNewest")}</SelectItem>
                        <SelectItem value="price-low">{t("common.sortPriceLow")}</SelectItem>
                        <SelectItem value="price-high">{t("common.sortPriceHigh")}</SelectItem>
                        <SelectItem value="rating">{t("common.sortRating")}</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="pt-6">
                    <Button
                      variant="outline"
                      className="w-full"
                      onClick={() => setSearchParams(new URLSearchParams())}
                    >
                      {t("common.clearFilters")}
                    </Button>
                  </div>
                </div>
              </SheetContent>
            </Sheet>
          </div>

          <LanguageSwitcher />

          {user ? (
            <>
              <Button variant="ghost" size="icon" className="relative" asChild title={t("chat.title")}>
                <Link to="/chat">
                  <MessageCircle className="h-5 w-5" />
                </Link>
              </Button>
              <div className="hidden items-center gap-2 md:flex">
                <span className="text-sm font-medium text-foreground">
                  {profile?.full_name || user.email?.split("@")[0]}
                </span>
                {roleLabel && (
                  <Badge variant="secondary" className="bg-accent text-accent-foreground text-xs">
                    {roleLabel}
                  </Badge>
                )}
              </div>
              <Button variant="ghost" size="icon" onClick={signOut} title={t("auth.logout")}>
                <LogOut className="h-5 w-5" />
              </Button>
            </>
          ) : (
            <Button variant="ghost" size="sm" asChild>
              <Link to="/login" className="flex items-center gap-1">
                <LogIn className="h-4 w-4" />
                <span className="hidden md:inline">{t("auth.login")}</span>
              </Link>
            </Button>
          )}

          <Button
            variant="ghost"
            size="icon"
            className="lg:hidden"
            onClick={() => setMobileOpen(!mobileOpen)}
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </Button>
        </div>
      </div>

      {/* Mobile menu */}
      {mobileOpen && (
        <div className="border-t bg-card px-4 pb-4 pt-2 lg:hidden">
          <div className="flex flex-col gap-2">
            {navLinks.map((link) => (
              <Link
                key={link.to}
                to={link.to}
                onClick={() => setMobileOpen(false)}
                className="rounded-md px-3 py-2 text-sm font-medium text-foreground transition-colors hover:bg-muted"
              >
                {link.label}
              </Link>
            ))}
            {!user && (
              <Link
                to="/login"
                onClick={() => setMobileOpen(false)}
                className="rounded-md px-3 py-2 text-sm font-medium text-primary transition-colors hover:bg-muted"
              >
                {t("auth.login")} / {t("auth.register")}
              </Link>
            )}
          </div>
        </div>
      )}
    </nav>
  );
};

export default Navbar;
