import Navbar from "@/components/Navbar";
import { useLanguage } from "@/i18n/LanguageContext";
import { UZ_REGIONS } from "@/data/mockData";
import {
  getAllConversationsCount,
  getAllMaterials,
  getAllVehicles,
  getAllWorkers,
  getJobApplications,
} from "@/lib/localStore";
import { HardHat, Package, MessageCircle, Briefcase, BadgeCheck } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from "recharts";

const Dashboard = () => {
  const { t } = useLanguage();
  const workers = getAllWorkers();
  const materials = getAllMaterials();
  const vehicles = getAllVehicles();
  const applications = getJobApplications();
  const activeChats = getAllConversationsCount();

  // Compute regional chart data dynamically from real catalog + job applications
  const regionalData = UZ_REGIONS.map((region) => {
    const regionWorkers = workers.filter((w) => w.location === `location.${region}`).length;
    const regionMaterials = materials.filter((m) => m.location === `location.${region}`).length;
    const regionVehicles = vehicles.filter((v) => v.location === `location.${region}`).length;
    const regionApps = applications.filter((a) => a.region === region).length;

    return {
      name: t(`location.${region}` as any).split(" ")[0],
      workers: regionWorkers,
      orders: regionMaterials + regionVehicles + regionApps,
    };
  });

  const kpis = [
    {
      label: t("dashboard.kpiWorkers"),
      value: workers.length,
      icon: HardHat,
      accent: "text-primary bg-primary/10",
    },
    {
      label: t("dashboard.kpiCatalog"),
      value: materials.length + vehicles.length,
      icon: Package,
      accent: "text-blue-600 bg-blue-500/10",
    },
    {
      label: t("dashboard.kpiChats"),
      value: activeChats,
      icon: MessageCircle,
      accent: "text-emerald-600 bg-emerald-500/10",
    },
    {
      label: t("dashboard.kpiJobs"),
      value: applications.length,
      icon: Briefcase,
      accent: "text-amber-600 bg-amber-500/10",
    },
  ];

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <div className="container py-10">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/10 px-3 py-1 text-xs font-semibold text-emerald-700">
              <BadgeCheck className="h-3.5 w-3.5" /> Milliy Qurilish · Live Monitoring
            </div>
            <h1 className="mt-2 font-display text-3xl font-bold">{t("dashboard.title")}</h1>
            <p className="mt-1 text-muted-foreground">{t("dashboard.subtitle")}</p>
          </div>
        </div>

        {/* KPI Cards */}
        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {kpis.map((kpi) => (
            <div key={kpi.label} className="rounded-2xl border bg-card p-5 shadow-sm">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium text-muted-foreground">{kpi.label}</span>
                <div className={`flex h-10 w-10 items-center justify-center rounded-xl ${kpi.accent}`}>
                  <kpi.icon className="h-5 w-5" />
                </div>
              </div>
              <div className="mt-3 font-display text-3xl font-bold">{kpi.value}</div>
            </div>
          ))}
        </div>

        {/* Regional Bar Chart */}
        <div className="mt-8 rounded-2xl border bg-card p-6 shadow-sm">
          <h2 className="font-display text-xl font-bold">{t("dashboard.chartTitle")}</h2>
          <div className="mt-6 h-[320px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={regionalData} margin={{ top: 10, right: 20, left: 0, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 12 }} />
                <Tooltip />
                <Legend />
                <Bar dataKey="workers" name={t("dashboard.chartWorkers")} fill="#C86414" radius={[6, 6, 0, 0]} />
                <Bar dataKey="orders" name={t("dashboard.chartOrders")} fill="#1E3A5F" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Live Job Applications Table */}
        <div className="mt-8 rounded-2xl border bg-card p-6 shadow-sm">
          <h2 className="font-display text-xl font-bold">{t("dashboard.applicationsTitle")}</h2>
          <div className="mt-4 overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b text-xs uppercase text-muted-foreground">
                  <th className="py-3 pr-4">{t("dashboard.colName")}</th>
                  <th className="py-3 pr-4">{t("dashboard.colSkill")}</th>
                  <th className="py-3 pr-4">{t("dashboard.colRegion")}</th>
                  <th className="py-3 pr-4">{t("dashboard.colPhone")}</th>
                  <th className="py-3">{t("dashboard.colStatus")}</th>
                </tr>
              </thead>
              <tbody>
                {applications.map((app) => (
                  <tr key={app.id} className="border-b last:border-0 hover:bg-muted/40">
                    <td className="py-3.5 pr-4 font-medium">{app.full_name}</td>
                    <td className="py-3.5 pr-4">
                      {app.skill === "driver"
                        ? t("auth.driver")
                        : t(`workers.${app.skill}` as any)}
                    </td>
                    <td className="py-3.5 pr-4">{t(`location.${app.region}` as any)}</td>
                    <td className="py-3.5 pr-4 text-muted-foreground">{app.phone}</td>
                    <td className="py-3.5">
                      <Badge
                        variant={app.status === "new" ? "default" : "secondary"}
                        className={app.status === "new" ? "bg-emerald-600 text-white" : ""}
                      >
                        {app.status === "new" ? t("dashboard.statusNew") : t("dashboard.statusReviewed")}
                      </Badge>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
