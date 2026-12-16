import Navbar from "@/components/Navbar";
import { Button } from "@/components/ui/button";
import { MessageCircle, Search, Plus, MapPin, BadgeCheck } from "lucide-react";
import { useLanguage } from "@/i18n/LanguageContext";
import { useChat } from "@/hooks/useChat";
import { useToast } from "@/hooks/use-toast";
import materialsImg from "@/assets/materials-hero.jpg";
import { UZ_REGIONS, type MaterialItem } from "@/data/mockData";
import { addCustomMaterial, getAllMaterials } from "@/lib/localStore";
import { useSearchParams } from "react-router-dom";
import { useState, useMemo } from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";

const Materials = () => {
  const { t } = useLanguage();
  const { toast } = useToast();
  const { startConversation, loading } = useChat();
  const [searchParams] = useSearchParams();
  const [search, setSearch] = useState("");
  const [materials, setMaterials] = useState(() => getAllMaterials());

  // Order Calculator Dialog
  const [selectedMat, setSelectedMat] = useState<MaterialItem | null>(null);
  const [quantity, setQuantity] = useState(10);

  // Add Material Modal
  const [addOpen, setAddOpen] = useState(false);
  const [newName, setNewName] = useState("");
  const [newSeller, setNewSeller] = useState("");
  const [newPrice, setNewPrice] = useState("45000");
  const [newUnit, setNewUnit] = useState("unit.sumPerBag");
  const [newRegion, setNewRegion] = useState("tashkent");
  const [newDesc, setNewDesc] = useState("");

  const locationFilter = searchParams.get("location") || "all";
  const maxPrice = Number(searchParams.get("maxPrice")) || Infinity;
  const sort = searchParams.get("sort") || "newest";

  const filteredMaterials = useMemo(() => {
    let result = materials;
    if (search) {
      result = result.filter((m) => {
        const title = (m.customName || t(m.name as any)).toLowerCase();
        const desc = (m.customDescription || t(m.description as any)).toLowerCase();
        return title.includes(search.toLowerCase()) || desc.includes(search.toLowerCase());
      });
    }
    if (locationFilter !== "all") {
      result = result.filter((m) => m.location === `location.${locationFilter}`);
    }
    if (maxPrice !== Infinity) {
      result = result.filter((m) => m.price <= maxPrice);
    }

    const sorted = [...result];
    if (sort === "price-low") sorted.sort((a, b) => a.price - b.price);
    if (sort === "price-high") sorted.sort((a, b) => b.price - a.price);

    return sorted;
  }, [materials, search, locationFilter, maxPrice, sort, t]);

  const handleConfirmOrder = () => {
    if (!selectedMat) return;
    const title = selectedMat.customName || t(selectedMat.name as any);
    const total = selectedMat.price * Math.max(1, quantity);
    const msg = `${t("materials.order")}: ${title} — ${quantity} x ${selectedMat.price.toLocaleString()} = ${total.toLocaleString()} ${t("unit.sum")}`;
    setSelectedMat(null);
    startConversation(selectedMat.sellerId, msg, selectedMat.sellerName);
  };

  const handleAddMaterial = (e: React.FormEvent) => {
    e.preventDefault();
    addCustomMaterial({
      name: "material.cement",
      customName: newName.trim(),
      price: Math.max(100, Number(newPrice) || 45000),
      unit: newUnit,
      description: "material.cement.desc",
      customDescription: newDesc.trim() || undefined,
      sellerName: newSeller.trim() || "Milliy Qurilish Hamkori",
      phone: "+998 90 100 20 30",
      location: `location.${newRegion}`,
    });
    setMaterials(getAllMaterials());
    setAddOpen(false);
    setNewName("");
    setNewSeller("");
    setNewDesc("");
    toast({ title: t("common.success"), description: t("materials.addListing") });
  };

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <div className="container py-10">
        <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
          <div>
            <h1 className="font-display text-3xl font-bold">{t("materials.title")}</h1>
            <p className="mt-2 text-muted-foreground">{t("materials.subtitle")}</p>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <div className="relative w-full sm:w-64">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                placeholder={t("common.search")}
                className="pl-9"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>

            <Dialog open={addOpen} onOpenChange={setAddOpen}>
              <DialogTrigger asChild>
                <Button>
                  <Plus className="mr-2 h-4 w-4" /> {t("materials.addListing")}
                </Button>
              </DialogTrigger>
              <DialogContent className="sm:max-w-md">
                <DialogHeader>
                  <DialogTitle>{t("materials.addListing")}</DialogTitle>
                </DialogHeader>
                <form onSubmit={handleAddMaterial} className="space-y-4 pt-2">
                  <div>
                    <Label>{t("common.name")}</Label>
                    <Input value={newName} onChange={(e) => setNewName(e.target.value)} required className="mt-1" />
                  </div>
                  <div>
                    <Label>{t("auth.seller")}</Label>
                    <Input value={newSeller} onChange={(e) => setNewSeller(e.target.value)} placeholder="Toshkent Qurilish Bazasi" required className="mt-1" />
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
          {filteredMaterials.map((mat) => (
            <div key={mat.id} className="overflow-hidden rounded-xl border bg-card card-hover">
              <div className="relative aspect-[16/10] overflow-hidden">
                <img src={materialsImg} alt={mat.customName || t(mat.name as any)} className="h-full w-full object-cover" loading="lazy" />
                {mat.verified && (
                  <Badge className="absolute left-3 top-3 gap-1 bg-emerald-600 text-white hover:bg-emerald-600">
                    <BadgeCheck className="h-3.5 w-3.5" /> {mat.sellerName}
                  </Badge>
                )}
              </div>
              <div className="p-4">
                <h3 className="font-display text-lg font-semibold">{mat.customName || t(mat.name as any)}</h3>
                <p className="mt-1 text-sm text-muted-foreground">{mat.customDescription || t(mat.description as any)}</p>
                <div className="mt-2 flex items-center gap-1 text-xs text-muted-foreground">
                  <MapPin className="h-3.5 w-3.5" /> {t(mat.location as any)}
                </div>
                <div className="mt-3 flex items-center justify-between">
                  <span className="font-display text-lg font-bold text-primary">
                    {mat.price.toLocaleString()} {t(mat.unit as any)}
                  </span>
                  <Button
                    size="sm"
                    onClick={() => {
                      setSelectedMat(mat);
                      setQuantity(10);
                    }}
                    disabled={loading}
                  >
                    <MessageCircle className="mr-2 h-4 w-4" /> {t("materials.order")}
                  </Button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Order Cost Calculator Dialog */}
      <Dialog open={!!selectedMat} onOpenChange={(o) => !o && setSelectedMat(null)}>
        <DialogContent className="sm:max-w-sm">
          <DialogHeader>
            <DialogTitle>{selectedMat ? selectedMat.customName || t(selectedMat.name as any) : ""}</DialogTitle>
          </DialogHeader>
          {selectedMat && (
            <div className="space-y-4 py-2">
              <p className="text-sm text-muted-foreground">
                {selectedMat.sellerName} · {selectedMat.price.toLocaleString()} {t(selectedMat.unit as any)}
              </p>
              <div>
                <Label>{t("materials.quantity")}</Label>
                <Input
                  type="number"
                  min={1}
                  value={quantity}
                  onChange={(e) => setQuantity(Math.max(1, Number(e.target.value) || 1))}
                  className="mt-1.5"
                />
              </div>
              <div className="rounded-xl bg-muted/60 p-4 text-center">
                <p className="text-xs text-muted-foreground">{t("materials.total")}</p>
                <p className="mt-1 font-display text-2xl font-bold text-primary">
                  {(selectedMat.price * Math.max(1, quantity)).toLocaleString()} {t("unit.sum")}
                </p>
              </div>
              <Button className="w-full" onClick={handleConfirmOrder} disabled={loading}>
                <MessageCircle className="mr-2 h-4 w-4" /> {t("materials.confirmOrder")}
              </Button>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default Materials;
