import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { useLanguage } from "@/i18n/LanguageContext";
import { useAuth } from "@/hooks/useAuth";
import { User, HardHat, BarChart3 } from "lucide-react";
import logo from "@/assets/logo.png";
import Navbar from "@/components/Navbar";

const Login = () => {
  const { t } = useLanguage();
  const { toast } = useToast();
  const { signIn, demoLogin } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await signIn(email, password);
      navigate("/");
    } catch (error: any) {
      toast({ title: t("common.error"), description: error.message, variant: "destructive" });
    } finally {
      setLoading(false);
    }
  };

  const handleQuickDemo = (preset: "customer" | "worker" | "admin") => {
    demoLogin(preset);
    toast({ title: t("auth.login"), description: t(`auth.${preset}` as any) });
    navigate(preset === "admin" ? "/dashboard" : "/");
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

          {/* 1-Click Demo Login for fast executive presentation */}
          <div className="mt-6 rounded-xl border bg-muted/40 p-4">
            <p className="mb-3 text-center text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              {t("auth.quickDemo")}
            </p>
            <div className="grid grid-cols-1 gap-2">
              <Button
                type="button"
                variant="outline"
                className="justify-start gap-2 bg-card"
                onClick={() => handleQuickDemo("customer")}
              >
                <User className="h-4 w-4 text-primary" />
                <span>{t("auth.customer")} — Alisher Karimov</span>
              </Button>
              <Button
                type="button"
                variant="outline"
                className="justify-start gap-2 bg-card"
                onClick={() => handleQuickDemo("worker")}
              >
                <HardHat className="h-4 w-4 text-primary" />
                <span>{t("auth.worker")} — Rustam Toshmatov</span>
              </Button>
              <Button
                type="button"
                variant="outline"
                className="justify-start gap-2 bg-card"
                onClick={() => handleQuickDemo("admin")}
              >
                <BarChart3 className="h-4 w-4 text-primary" />
                <span>{t("auth.admin")} — Vazirlik Nazorati</span>
              </Button>
            </div>
          </div>

          <form onSubmit={handleLogin} className="mt-6 space-y-4">
            <div>
              <Label>{t("auth.email")}</Label>
              <Input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@milliyqurilish.uz"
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
                className="mt-1.5"
              />
            </div>
            <Button type="submit" className="w-full" disabled={loading}>
              {loading ? t("common.loading") : t("auth.login")}
            </Button>
          </form>

          <p className="mt-4 text-center text-sm text-muted-foreground">
            {t("auth.noAccount")}{" "}
            <Link to="/register" className="font-medium text-primary hover:underline">
              {t("auth.register")}
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default Login;
