import { useState } from "react";
import Navbar from "@/components/Navbar";
import { useParams } from "react-router-dom";
import { MapPin, Star, MessageCircle, Phone, BadgeCheck, Copy, Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { useLanguage } from "@/i18n/LanguageContext";
import { useToast } from "@/hooks/use-toast";
import workerImg from "@/assets/worker-placeholder.jpg";
import { getAllWorkers } from "@/lib/localStore";
import { useChat } from "@/hooks/useChat";

const WorkerProfile = () => {
  const { id } = useParams();
  const { t } = useLanguage();
  const { toast } = useToast();
  const { startConversation, loading } = useChat();
  const [callOpen, setCallOpen] = useState(false);
  const [copied, setCopied] = useState(false);

  const allWorkers = getAllWorkers();
  const worker = allWorkers.find((w) => w.id === Number(id)) || allWorkers[0];

  const handleContact = () => {
    startConversation(
      worker.userId,
      `Assalomu alaykum, ${worker.name}! Sizning xizmatlaringiz (${t(worker.skill as any)}) bo'yicha bog'lanayotgan edim.`,
      worker.name
    );
  };

  const handleCopyPhone = async () => {
    try {
      await navigator.clipboard.writeText(worker.phone);
      setCopied(true);
      toast({ title: t("worker.phoneCopied"), description: worker.phone });
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast({ title: worker.phone });
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <div className="container max-w-4xl py-10">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-start">
          <img src={workerImg} alt={worker.name} className="h-32 w-32 rounded-2xl object-cover shadow-lg" />
          <div className="flex-1">
            <div className="flex flex-wrap items-center gap-3">
              <h1 className="font-display text-3xl font-bold">{worker.name}</h1>
              {worker.verified && (
                <Badge className="gap-1 bg-emerald-600 text-white hover:bg-emerald-600">
                  <BadgeCheck className="h-3.5 w-3.5" /> {t("workers.verified")}
                </Badge>
              )}
            </div>
            <div className="mt-2 flex flex-wrap gap-2">
              {worker.skills.map((skill) => (
                <Badge key={skill} variant="secondary" className="bg-accent text-accent-foreground">
                  {t(skill as any)}
                </Badge>
              ))}
            </div>
            <div className="mt-3 flex flex-wrap items-center gap-4 text-sm text-muted-foreground">
              <span className="flex items-center gap-1">
                <MapPin className="h-4 w-4" /> {t(worker.location as any)}
              </span>
              <span className="flex items-center gap-1">
                <Star className="h-4 w-4 fill-primary text-primary" /> {worker.rating} ({worker.reviews} {t("worker.reviews")})
              </span>
              <span>
                {worker.completedJobs} {t("workers.completedJobs")}
              </span>
            </div>
            <div className="mt-4 flex flex-wrap gap-3">
              <Button onClick={handleContact} disabled={loading}>
                <MessageCircle className="mr-2 h-4 w-4" /> {t("worker.contact")}
              </Button>
              <Button variant="outline" onClick={() => setCallOpen(true)}>
                <Phone className="mr-2 h-4 w-4" /> {t("worker.call")}
              </Button>
            </div>
          </div>
        </div>

        <div className="mt-10">
          <h2 className="font-display text-xl font-bold">{t("worker.about")}</h2>
          <p className="mt-3 leading-relaxed text-muted-foreground">
            {worker.customDescription || t(worker.description as any)}
          </p>
        </div>

        <div className="mt-10">
          <h2 className="font-display text-xl font-bold">{t("worker.services")}</h2>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            {worker.services.map((service) => (
              <div key={service.name} className="flex items-center justify-between rounded-xl border bg-card p-4">
                <span className="font-medium">{t(service.name as any)}</span>
                <span className="font-display font-bold text-primary">
                  {service.price > 0 ? `${service.price.toLocaleString()} ` : ""}
                  {t(service.unit as any)}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Call Modal */}
      <Dialog open={callOpen} onOpenChange={setCallOpen}>
        <DialogContent className="sm:max-w-sm">
          <DialogHeader>
            <DialogTitle>{t("worker.callModalTitle")}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-2 text-center">
            <p className="text-sm text-muted-foreground">{worker.name}</p>
            <p className="font-display text-2xl font-bold tracking-wide text-primary">{worker.phone}</p>
            <div className="flex gap-2">
              <Button className="flex-1" asChild>
                <a href={`tel:${worker.phone.replace(/\s+/g, "")}`}>
                  <Phone className="mr-2 h-4 w-4" /> {t("worker.callNow")}
                </a>
              </Button>
              <Button variant="outline" onClick={handleCopyPhone}>
                {copied ? <Check className="h-4 w-4 text-emerald-600" /> : <Copy className="h-4 w-4" />}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default WorkerProfile;
