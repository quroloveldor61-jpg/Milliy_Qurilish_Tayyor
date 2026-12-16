import Navbar from "@/components/Navbar";
import { Button } from "@/components/ui/button";
import { MessageCircle, Search, Plus, MapPin, BadgeCheck } from "lucide-react";
import { useChat } from "@/hooks/useChat";
import { useToast } from "@/hooks/use-toast";
import { UZ_REGIONS, type VehicleItem } from "@/data/mockData";
import { addCustomVehicle, getAllVehicles } from "@/lib/localStore";
import { useLanguage } from "@/i18n/LanguageContext";
import vehiclesImg from "@/assets/vehicles-hero.jpg";
import { useSearchParams } from "react-router-dom";
import { useState, useMemo } from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";

const Vehicles = () => {
  const { t } = useLanguage();
  const { toast } = useToast();
  const { startConversation, loading } = useChat();
  const [searchParams] = useSearchParams();
  const [search, setSearch] = useState("");
  const [type, setType] = useState("all");
  const [vehicles, setVehicles] = useState(() => getAllVehicles());

  // Booking Calculator Dialog
  const [selectedVeh, setSelectedVeh] = useState<VehicleItem | null>(null);
  const [days, setDays] = useState(2);

  // Add Vehicle Modal
  const [addOpen, setAddOpen] = useState(false);
  const [newName, setNewName] = useState("");
  const [newDriver, setNewDriver] = useState("");
  const [newType, setNewType] = useState("truck");
  const [newPrice, setNewPrice] = useState("800000");
  const [newRegion, setNewRegion] = useState("tashkent");
  const [newDesc, setNewDesc] = useState("");

  const locationFilter = searchParams.get("location") || "all";
  const maxPrice = Number(searchParams.get("maxPrice")) || Infinity;
  const sort = searchParams.get("sort") || "newest";

  const filteredVehicles = useMemo(() => {
    let result = vehicles;
    if (search) {
      result = result.filter((v) =>
        (v.customName || t(v.name as any)).toLowerCase().includes(search.toLowerCase())
      );
    }
    if (type !== "all") {
      result = result.filter((v) => v.type === `vehicle.type.${type}`);
    }
    if (locationFilter !== "all") {
      result = result.filter((v) => v.location === `location.${locationFilter}`);
    }
    if (maxPrice !== Infinity) {
      result = result.filter((v) => v.price <= maxPrice);
    }

    const sorted = [...result];
    if (sort === "price-low") sorted.sort((a, b) => a.price - b.price);
    if (sort === "price-high") sorted.sort((a, b) => b.price - a.price);

    return sorted;
  }, [vehicles, search, type, locationFilter, maxPrice, sort, t]);

  const handleConfirmBook = () => {
    if (!selectedVeh) return;
    const title = selectedVeh.customName || t(selectedVeh.name as any);
    const total = selectedVeh.price * Math.max(1, days);
    const msg = `${t("vehicles.book")}: ${title} — ${days} kun (${total.toLocaleString()} ${t("unit.sum")})`;
    setSelectedVeh(null);
    startConversation(selectedVeh.driverId, msg, selectedVeh.driverName);
  };

  const handleAddVehicle = (e: React.FormEvent) => {
    e.preventDefault();
    addCustomVehicle({
      name: "vehicle.cargoTruck",
      customName: newName.trim(),
      type: `vehicle.type.${newType}`,
      price: Math.max(50000, Number(newPrice) || 800000),
      unit: "unit.sumPerDay",
      description: "vehicle.cargoTruck.desc",
      customDescription: newDesc.trim() || undefined,
      driverName: newDriver.trim() || "Milliy Texnika Hamkori",
      phone: "+998 90 500 60 70",
      location: `location.${newRegion}`,
    });
    setVehicles(getAllVehicles());
    setAddOpen(false);
    setNewName("");
    setNewDriver("");
    setNewDesc("");
    toast({ title: t("common.success"), description: t("vehicles.addListing") });
  };

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <div className="container py-10">
        <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
          <div>
            <h1 className="font-display text-3xl font-bold">{t("vehicles.title")}</h1>
            <p className="mt-2 text-muted-foreground">{t("vehicles.subtitle")}</p>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <div className="relative w-full sm:w-56">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                placeholder={t("common.search")}
                className="pl-9"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
            <Select value={type} onValueChange={setType}>
              <SelectTrigger className="w-full sm:w-40">
                <SelectValue placeholder={t("vehicles.allTypes")} />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">{t("vehicles.allTypes")}</SelectItem>
                <SelectItem value="truck">{t("vehicle.type.truck")}</SelectItem>
                <SelectItem value="crane">{t("vehicle.type.crane")}</SelectItem>
                <SelectItem value="heavy">{t("vehicle.type.heavy")}</SelectItem>
              </SelectContent>
            </Select>

            <Dialog open={addOpen} onOpenChange={setAddOpen}>
              <DialogTrigger asChild>
                <Button>
                  <Plus className="mr-2 h-4 w-4" /> {t("vehicles.addListing")}
                </Button>
              </DialogTrigger>
              <DialogContent className="sm:max-w-md">
                <DialogHeader>
                  <DialogTitle>{t("vehicles.addListing")}</DialogTitle>
                </DialogHeader>
                <form onSubmit={handleAddVehicle} className="space-y-4 pt-2">
                  <div>
                    <Label>{t("common.name")}</Label>
                    <Input value={newName} onChange={(e) => setNewName(e.target.value)} required className="mt-1" />
                  </div>
                  <div>
                    <Label>{t("auth.driver")}</Label>
                    <Input value={newDriver} onChange={(e) => setNewDriver(e.target.value)} required className="mt-1" />
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <Label>{t("common.price")}</Label>
                      <Input type="number" value={newPrice} onChange={(e) => setNewPrice(e.target.value)} required className="mt-1" />
                    </div>
                    <div>
                      <Label>{t("common.location")}</Label>
                      <Select value={newRegion} onValueChange={setNewRegion}>
                        <SelectTrigger className="mt-1">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {UZ_REGIONS.map((r) => (
                            <SelectItem key={r} value={r}>
                              {t(`location.${r}` as any)}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                  <div>
                    <Label>{t("vehicles.allTypes")}</Label>
                    <Select value={newType} onValueChange={setNewType}>
                      <SelectTrigger className="mt-1">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="truck">{t("vehicle.type.truck")}</SelectItem>
                        <SelectItem value="crane">{t("vehicle.type.crane")}</SelectItem>
                        <SelectItem value="heavy">{t("vehicle.type.heavy")}</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label>{t("common.description")}</Label>
                    <Textarea value={newDesc} onChange={(e) => setNewDesc(e.target.value)} rows={2} className="mt-1" />
                  </div>
                  <Button type="submit" className="w-full">{t("common.save")}</Button>
                </form>
              </DialogContent>
            </Dialog>
          </div>
        </div>

        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filteredVehicles.map((v) => (
            <div key={v.id} className="overflow-hidden rounded-xl border bg-card card-hover">
              <div className="relative aspect-[16/10] overflow-hidden">
                <img src={vehiclesImg} alt={v.customName || t(v.name as any)} className="h-full w-full object-cover" loading="lazy" />
                {v.verified && (
                  <Badge className="absolute left-3 top-3 gap-1 bg-emerald-600 text-white hover:bg-emerald-600">
                    <BadgeCheck className="h-3.5 w-3.5" /> {v.driverName}
                  </Badge>
                )}
              </div>
              <div className="p-4">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="font-display text-lg font-semibold">{v.customName || t(v.name as any)}</h3>
                  <span className="shrink-0 rounded-full bg-accent px-2.5 py-0.5 text-xs font-medium text-accent-foreground">
                    {t(v.type as any)}
                  </span>
                </div>
                <p className="mt-1 text-sm text-muted-foreground">{v.customDescription || t(v.description as any)}</p>
                <div className="mt-2 flex items-center gap-1 text-xs text-muted-foreground">
                  <MapPin className="h-3.5 w-3.5" /> {t(v.location as any)}
                </div>
                <div className="mt-3 flex items-center justify-between">
                  <span className="font-display text-lg font-bold text-primary">
                    {v.price.toLocaleString()} {t(v.unit as any)}
                  </span>
                  <Button
                    size="sm"
                    onClick={() => {
                      setSelectedVeh(v);
                      setDays(2);
                    }}
                    disabled={loading}
                  >
                    <MessageCircle className="mr-2 h-4 w-4" /> {t("vehicles.book")}
                  </Button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Rental Days Calculator Dialog */}
      <Dialog open={!!selectedVeh} onOpenChange={(o) => !o && setSelectedVeh(null)}>
        <DialogContent className="sm:max-w-sm">
          <DialogHeader>
            <DialogTitle>{selectedVeh ? selectedVeh.customName || t(selectedVeh.name as any) : ""}</DialogTitle>
          </DialogHeader>
          {selectedVeh && (
            <div className="space-y-4 py-2">
              <p className="text-sm text-muted-foreground">
                {selectedVeh.driverName} · {selectedVeh.price.toLocaleString()} {t(selectedVeh.unit as any)}
              </p>
              <div>
                <Label>{t("vehicles.days")}</Label>
                <Input
                  type="number"
                  min={1}
                  value={days}
                  onChange={(e) => setDays(Math.max(1, Number(e.target.value) || 1))}
                  className="mt-1.5"
                />
              </div>
              <div className="rounded-xl bg-muted/60 p-4 text-center">
                <p className="text-xs text-muted-foreground">{t("materials.total")}</p>
                <p className="mt-1 font-display text-2xl font-bold text-primary">
                  {(selectedVeh.price * Math.max(1, days)).toLocaleString()} {t("unit.sum")}
                </p>
              </div>
              <Button className="w-full" onClick={handleConfirmBook} disabled={loading}>
                <MessageCircle className="mr-2 h-4 w-4" /> {t("materials.confirmOrder")}
              </Button>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default Vehicles;
