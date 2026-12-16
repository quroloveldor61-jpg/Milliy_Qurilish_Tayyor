import { Link } from "react-router-dom";
import { LucideIcon } from "lucide-react";

interface ModuleCardProps {
  title: string;
  description: string;
  icon: LucideIcon;
  to: string;
  image: string;
  delay?: number;
}

const ModuleCard = ({ title, description, icon: Icon, to, image, delay = 0 }: ModuleCardProps) => {
  return (
    <Link
      to={to}
      className="group relative block overflow-hidden rounded-3xl bg-card shadow-lg transition-all duration-500 hover:shadow-2xl hover:-translate-y-2"
      style={{ animationDelay: `${delay}ms` }}
    >
      <div className="aspect-[16/9] overflow-hidden">
        <img
          src={image}
          alt={title}
          className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-110"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-foreground/90 via-foreground/40 to-transparent opacity-80 transition-opacity duration-500 group-hover:opacity-100" />
      </div>
      <div className="absolute inset-0 flex flex-col justify-end p-8">
        <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-primary/90 text-white shadow-lg backdrop-blur-md transition-transform duration-500 group-hover:scale-110 group-hover:bg-primary">
          <Icon className="h-6 w-6" />
        </div>
        <h3 className="font-display text-2xl font-bold text-white transition-transform duration-500 group-hover:translate-x-2">{title}</h3>
        <p className="mt-2 text-base text-white/80 transition-transform duration-500 group-hover:translate-x-2 line-clamp-2">{description}</p>
      </div>
      <div className="absolute right-8 top-8 opacity-0 transition-all duration-500 group-hover:opacity-100 group-hover:translate-x-0 translate-x-4">
        <div className="flex h-10 w-10 items-center justify-center rounded-full bg-white/20 backdrop-blur-md text-white">
          <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 5l7 7m0 0l-7 7m7-7H3" />
          </svg>
        </div>
      </div>
    </Link>
  );
};

export default ModuleCard;
