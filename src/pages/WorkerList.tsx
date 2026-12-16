import Navbar from "@/components/Navbar";
import { useSearchParams, useParams, Link } from "react-router-dom";
import { MapPin, Star, Search, BadgeCheck } from "lucide-react";
import { useLanguage } from "@/i18n/LanguageContext";
import workerImg from "@/assets/worker-placeholder.jpg";
import { useState, useMemo } from "react";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { UZ_REGIONS } from "@/data/mockData";
import { getAllWorkers } from "@/lib/localStore";

const WorkerList = () => {
  const { category } = useParams<{ category: string }>();
  const [searchParams, setSearchParams] = useSearchParams();
  const { t } = useLanguage();
  const [search, setSearch] = useState("");

  const location = searchParams.get("location") || "all";
  const maxPrice = Number(searchParams.get("maxPrice")) || Infinity;
  const sort = searchParams.get("sort") || "newest";

  const setLocation = (val: string) => {
    const newParams = new URLSearchParams(searchParams);
    if (val === "all") {
      newParams.delete("location");
    } else {
      newParams.set("location", val);
    }
    setSearchParams(newParams);
  };

  const allWorkers = getAllWorkers();

  const workers = useMemo(() => {
    let result =
      category === "others"
        ? allWorkers
        : allWorkers.filter((w) => w.skill.split(".")[1] === category);

    if (search) {
      result = result.filter((w) => w.name.toLowerCase().includes(search.toLowerCase()));
    }

    if (location !== "all") {
      result = result.filter((w) => w.location === `location.${location}`);
    }

    if (maxPrice !== Infinity) {
      result = result.filter((w) => w.price <= maxPrice);
    }

    const sorted = [...result];
    if (sort === "price-low") sorted.sort((a, b) => a.price - b.price);
    if (sort === "price-high") sorted.sort((a, b) => b.price - a.price);
    if (sort === "rating") sorted.sort((a, b) => b.rating - a.rating);

    return sorted;
  }, [allWorkers, category, search, location, maxPrice, sort]);

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <div className="container py-10">
        <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
          <div>
            <h1 className="font-display text-3xl font-bold capitalize">
              {category === "others" ? t("workers.others") : t(`workers.${category}` as any)} — {t("nav.workers")}
            </h1>
            <p className="mt-2 text-muted-foreground">
              {workers.length} {t("workers.available")}
            </p>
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
            <Select value={location} onValueChange={setLocation}>
              <SelectTrigger className="w-full sm:w-48">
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
        </div>

        {workers.length === 0 ? (
          <div className="mt-16 text-center text-muted-foreground">{t("common.noResults")}</div>
        ) : (
          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {workers.map((worker) => (
              <Link
                key={worker.id}
                to={`/workers/profile/${worker.id}`}
                className="group overflow-hidden rounded-xl border bg-card card-hover"
              >
                <div className="relative aspect-[3/2] overflow-hidden">
                  <img
                    src={workerImg}
                    alt={worker.name}
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                    loading="lazy"
                  />
                  {worker.verified && (
                    <Badge className="absolute left-3 top-3 gap-1 bg-emerald-600 text-white hover:bg-emerald-600">
                      <BadgeCheck className="h-3.5 w-3.5" /> {t("workers.verified")}
                    </Badge>
                  )}
                </div>
                <div className="p-4">
                  <h3 className="font-display text-lg font-semibold">{worker.name}</h3>
                  <p className="text-sm font-medium text-primary">{t(worker.skill as any)}</p>
                  <div className="mt-3 flex items-center justify-between text-sm">
                    <div className="flex items-center gap-1 text-muted-foreground">
                      <MapPin className="h-3.5 w-3.5" /> {t(worker.location as any)}
                    </div>
                    <div className="flex items-center gap-1 font-medium">
                      <Star className="h-3.5 w-3.5 fill-primary text-primary" /> {worker.rating}
                    </div>
                  </div>
                  <div className="mt-3 flex items-baseline justify-between">
                    <div className="font-display text-lg font-bold">
                      {t("common.from")} {worker.price.toLocaleString()} {t("unit.sum")}
                    </div>
                    <span className="text-xs text-muted-foreground">
                      {worker.completedJobs} {t("workers.completedJobs")}
                    </span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default WorkerList;
