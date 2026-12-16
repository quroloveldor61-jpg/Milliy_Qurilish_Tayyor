import { Link, useLocation } from "react-router-dom";
import { useEffect } from "react";
import { useLanguage } from "@/i18n/LanguageContext";

const NotFound = () => {
  const location = useLocation();
  const { t } = useLanguage();

  useEffect(() => {
    console.error("404 Error: User attempted to access non-existent route:", location.pathname);
  }, [location.pathname]);

  return (
    <div className="flex min-h-screen items-center justify-center bg-muted">
      <div className="text-center">
        <h1 className="mb-4 font-display text-5xl font-bold text-primary">404</h1>
        <p className="mb-6 text-xl text-muted-foreground">{t("common.notFoundTitle")}</p>
        <Link to="/" className="font-medium text-primary underline hover:text-primary/90">
          {t("common.returnHome")}
        </Link>
      </div>
    </div>
  );
};

export default NotFound;
