import Navbar from "@/components/Navbar";
import { Link } from "react-router-dom";
import { HardHat, Wrench, Zap, Droplets, Flame, MoreHorizontal, Plus } from "lucide-react";
import { useLanguage } from "@/i18n/LanguageContext";
import type { TranslationKey } from "@/i18n/translations";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { UZ_REGIONS } from "@/data/mockData";
import { addCustomWorker, getAllWorkers } from "@/lib/localStore";

const categoryDefs = [
  { key: "workers.builder" as TranslationKey, slug: "builder", icon: HardHat },
  { key: "workers.electrician" as TranslationKey, slug: "electrician", icon: Zap },
  { key: "workers.plumber" as TranslationKey, slug: "plumber", icon: Droplets },
  { key: "workers.welder" as TranslationKey, slug: "welder", icon: Flame },
  { key: "workers.handyman" as TranslationKey, slug: "handyman", icon: Wrench },
  { key: "workers.others" as TranslationKey, slug: "others", icon: MoreHorizontal },
];

const Workers = () => {
  const { t } = useLanguage();
  const { toast } = useToast();
  const [workers, setWorkers] = useState(() => getAllWorkers());
  const [open, setOpen] = useState(false);

  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [skill, setSkill] = useState("builder");
  const [region, setRegion] = useState("tashkent");
  const [price, setPrice] = useState("100000");
  const [desc, setDesc] = useState("");

  const getCount = (slug: string) => {
    if (slug === "others") return workers.length;
    return workers.filter((w) => w.skill === `workers.${slug}`).length;
  };

  const handleAddWorker = (e: React.FormEvent) => {
    e.preventDefault();
    const numericPrice = Math.max(10000, Number(price) || 100000);
    addCustomWorker({
      name: name.trim(),
      phone: phone.trim() || "+998 90 123 45 67",
      skill: `workers.${skill}`,
      skills: [`workers.${skill}`],
      price: numericPrice,
      location: `location.${region}`,
      description: "worker.desc.1",
      customDescription: desc.trim() || undefined,
      services: [{ name: `workers.${skill}`, price: numericPrice, unit: "unit.sumPerHr" }],
    });
    setWorkers(getAllWorkers());
    setOpen(false);
    setName("");
    setPhone("");
    setDesc("");
    toast({ title: t("common.success"), description: t("workers.addListing") });
  };

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <div className="container py-10">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="font-display text-3xl font-bold">{t("workers.title")}</h1>
            <p className="mt-2 text-muted-foreground">{t("workers.subtitle")}</p>
          </div>

          <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
              <Button>
                <Plus className="mr-2 h-4 w-4" /> {t("workers.addListing")}
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-md">
              <DialogHeader>
                <DialogTitle>{t("workers.addListing")}</DialogTitle>
              </DialogHeader>
              <form onSubmit={handleAddWorker} className="space-y-4 pt-2">
                <div>
                  <Label>{t("jobs.fullName")}</Label>
                  <Input value={name} onChange={(e) => setName(e.target.value)} required className="mt-1" />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <Label>{t("jobs.skill")}</Label>
                    <Select value={skill} onValueChange={setSkill}>
                      <SelectTrigger className="mt-1">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {categoryDefs.map((c) => (
                          <SelectItem key={c.slug} value={c.slug}>
                            {t(c.key)}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label>{t("common.location")}</Label>
                    <Select value={region} onValueChange={setRegion}>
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
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <Label>{t("auth.phone")}</Label>
                    <Input value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="+998 90 123 45 67" required className="mt-1" />
                  </div>
                  <div>
                    <Label>{t("common.price")}</Label>
                    <Input type="number" value={price} onChange={(e) => setPrice(e.target.value)} required className="mt-1" />
                  </div>
                </div>
                <div>
                  <Label>{t("common.description")}</Label>
                  <Textarea value={desc} onChange={(e) => setDesc(e.target.value)} rows={3} className="mt-1" />
                </div>
                <Button type="submit" className="w-full">{t("common.save")}</Button>
              </form>
            </DialogContent>
          </Dialog>
        </div>

        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {categoryDefs.map((cat) => (
            <Link
              key={cat.slug}
              to={`/workers/${cat.slug}`}
              className="group flex items-center gap-4 rounded-xl border bg-card p-5 card-hover"
            >
              <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-accent">
                <cat.icon className="h-7 w-7 text-accent-foreground" />
              </div>
              <div>
                <h3 className="font-display text-lg font-semibold group-hover:text-primary">{t(cat.key)}</h3>
                <p className="text-sm text-muted-foreground">
                  {getCount(cat.slug)} {t("workers.professionals")}
                </p>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
};

export default Workers;
