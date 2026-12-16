import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { useLanguage } from "@/i18n/LanguageContext";
import { useAuth } from "@/hooks/useAuth";
import type { LocalUser } from "@/lib/localStore";
import logo from "@/assets/logo.png";
import Navbar from "@/components/Navbar";

const Register = () => {
  const { t } = useLanguage();
  const { toast } = useToast();
  const { signUp } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [role, setRole] = useState<LocalUser["role"]>("customer");
  const [loading, setLoading] = useState(false);

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await signUp({ email, password, fullName, phone, role });
      toast({ title: t("auth.register"), description: t("common.success") });
      navigate("/");
    } catch (error: any) {
      toast({ title: t("common.error"), description: error.message, variant: "destructive" });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <div className="container flex items-center justify-center py-12">
        <div className="w-full max-w-md rounded-2xl border bg-card p-8 shadow-sm">
          <div className="flex flex-col items-center gap-2">
            <div className="flex h-16 w-16 items-center justify-center overflow-hidden rounded-2xl bg-white p-2 shadow-xl shadow-primary/10 ring-1 ring-border">
              <img src={logo} alt="Milliy Qurilish" className="h-full w-full object-contain" />
            </div>
            <h1 className="font-display text-2xl font-bold">Milliy Qurilish</h1>
          </div>
          <form onSubmit={handleRegister} className="mt-6 space-y-4">
            <div>
              <Label>{t("auth.fullName")}</Label>
              <Input
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                required
                className="mt-1.5"
              />
            </div>
            <div>
              <Label>{t("auth.selectRole")}</Label>
              <Select value={role} onValueChange={(v) => setRole(v as LocalUser["role"])}>
                <SelectTrigger className="mt-1.5">
                  <SelectValue placeholder={t("auth.selectRole")} />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="customer">{t("auth.customer")}</SelectItem>
                  <SelectItem value="worker">{t("auth.worker")}</SelectItem>
                  <SelectItem value="seller">{t("auth.seller")}</SelectItem>
                  <SelectItem value="driver">{t("auth.driver")}</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label>{t("auth.phone")}</Label>
              <Input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+998 90 123 45 67"
                className="mt-1.5"
              />
            </div>
            <div>
              <Label>{t("auth.email")}</Label>
              <Input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="mt-1.5"
              />
            </div>
            <div>
              <Label>{t("auth.password")}</Label>
              <Input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                minLength={6}
                className="mt-1.5"
              />
            </div>
            <Button type="submit" className="w-full" disabled={loading}>
              {loading ? t("common.loading") : t("auth.register")}
            </Button>
          </form>
          <p className="mt-4 text-center text-sm text-muted-foreground">
            {t("auth.hasAccount")}{" "}
            <Link to="/login" className="font-medium text-primary hover:underline">
              {t("auth.login")}
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default Register;
