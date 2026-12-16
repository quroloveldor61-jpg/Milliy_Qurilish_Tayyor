import Navbar from "@/components/Navbar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Briefcase, Send, BarChart3 } from "lucide-react";
import { useState } from "react";
import { Link } from "react-router-dom";
import { useToast } from "@/hooks/use-toast";
import { useLanguage } from "@/i18n/LanguageContext";
import { db, isFirebaseConfigured } from "@/lib/firebase";
import { collection, addDoc, serverTimestamp } from "firebase/firestore";
import { useAuth } from "@/hooks/useAuth";
import { UZ_REGIONS } from "@/data/mockData";
import { addJobApplication } from "@/lib/localStore";

const Jobs = () => {
  const { toast } = useToast();
  const { t } = useLanguage();
  const { user } = useAuth();
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);

  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [region, setRegion] = useState("tashkent");
  const [skill, setSkill] = useState("builder");
  const [experience, setExperience] = useState("");

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);

    try {
      // Save locally so National Monitoring (/dashboard) immediately reflects the new application
      addJobApplication({
        full_name: fullName.trim(),
        phone: phone.trim(),
        region,
        skill,
        experience: experience.trim(),
      });

      if (isFirebaseConfigured && db) {
        await addDoc(collection(db, "job_applications"), {
          full_name: fullName.trim(),
          phone: phone.trim(),
          region,
          skill,
          experience: experience.trim(),
          user_id: user?.uid || null,
          created_at: serverTimestamp(),
        });
      }

      setSubmitted(true);
      setFullName("");
      setPhone("");
      setExperience("");
      toast({
        title: t("jobs.submitted.title"),
        description: t("jobs.submitted.desc"),
      });
    } catch (error: any) {
      toast({
        title: t("common.error"),
        description: error.message,
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  if (submitted) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <div className="container flex flex-col items-center justify-center py-24 text-center">
          <div className="flex h-20 w-20 items-center justify-center rounded-full bg-accent">
            <Briefcase className="h-10 w-10 text-accent-foreground" />
          </div>
          <h1 className="mt-6 font-display text-3xl font-bold">{t("jobs.sent")}</h1>
          <p className="mt-2 max-w-md text-muted-foreground">{t("jobs.sentDesc")}</p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Button onClick={() => setSubmitted(false)}>{t("jobs.submitAnother")}</Button>
            <Button variant="outline" asChild>
              <Link to="/dashboard">
                <BarChart3 className="mr-2 h-4 w-4" /> {t("jobs.viewMonitoring")}
              </Link>
            </Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <div className="container max-w-xl py-10">
        <h1 className="font-display text-3xl font-bold">{t("jobs.title")}</h1>
        <p className="mt-2 text-muted-foreground">{t("jobs.subtitle")}</p>

        <form onSubmit={handleSubmit} className="mt-8 space-y-5">
          <div>
            <Label htmlFor="name">{t("jobs.fullName")}</Label>
            <Input
              id="name"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder={t("jobs.fullNamePlaceholder")}
              required
              className="mt-1.5"
            />
          </div>
          <div>
            <Label htmlFor="phone">{t("jobs.phone")}</Label>
            <Input
              id="phone"
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="+998 90 123 45 67"
              required
              className="mt-1.5"
            />
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <Label>{t("jobs.region")}</Label>
              <Select value={region} onValueChange={setRegion}>
                <SelectTrigger className="mt-1.5">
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
            <div>
              <Label>{t("jobs.skill")}</Label>
              <Select value={skill} onValueChange={setSkill}>
                <SelectTrigger className="mt-1.5">
                  <SelectValue placeholder={t("jobs.selectSkill")} />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="builder">{t("workers.builder")}</SelectItem>
                  <SelectItem value="electrician">{t("workers.electrician")}</SelectItem>
                  <SelectItem value="plumber">{t("workers.plumber")}</SelectItem>
                  <SelectItem value="welder">{t("workers.welder")}</SelectItem>
                  <SelectItem value="driver">{t("auth.driver")}</SelectItem>
                  <SelectItem value="others">{t("workers.others")}</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <div>
            <Label htmlFor="experience">{t("jobs.experience")}</Label>
            <Textarea
              id="experience"
              value={experience}
              onChange={(e) => setExperience(e.target.value)}
              placeholder={t("jobs.experiencePlaceholder")}
              required
              className="mt-1.5"
              rows={4}
            />
          </div>
          <Button type="submit" className="w-full" size="lg" disabled={loading}>
            <Send className="mr-2 h-4 w-4" /> {loading ? t("common.loading") : t("jobs.submit")}
          </Button>
        </form>
      </div>
    </div>
  );
};

export default Jobs;
