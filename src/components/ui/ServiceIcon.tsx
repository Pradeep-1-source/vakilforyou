import {
  Briefcase,
  Building2,
  FileCheck2,
  FileText,
  Gavel,
  HeartHandshake,
  HardHat,
  Laptop,
  MailWarning,
  Scale,
  ShieldAlert,
  ShoppingBag,
  Users,
  type LucideProps,
} from "lucide-react";

const ICON_MAP: Record<string, React.ComponentType<LucideProps>> = {
  Scale,
  ShieldAlert,
  Users,
  HeartHandshake,
  Building2,
  Briefcase,
  Laptop,
  ShoppingBag,
  HardHat,
  FileCheck2,
  FileText,
  MailWarning,
  Gavel,
};

export function ServiceIcon({
  name,
  className = "h-6 w-6",
}: {
  name?: string | null;
  className?: string;
}) {
  const IconComponent = (name && ICON_MAP[name]) || Scale;
  return <IconComponent className={className} />;
}
