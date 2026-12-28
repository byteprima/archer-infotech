import {
  Brain,
  BriefcaseBusiness,
  ClipboardList,
  Cloud,
  Code,
  Cpu,
  Database,
  FileText,
  Globe,
  Laptop,
  Rocket,
  type LucideIcon,
} from "lucide-react";
import type { InternshipIconKey } from "@/data/internships";

const ICONS: Record<InternshipIconKey, LucideIcon> = {
  ojt: ClipboardList,
  project: Rocket,
  mca: FileText,
  jobready: BriefcaseBusiness,
  code: Code,
  web: Globe,
  laptop: Laptop,
  data: Database,
  ai: Brain,
  cloud: Cloud,
  iot: Cpu,
};

export function InternshipIcon({ name, className }: { name: InternshipIconKey; className?: string }) {
  const Icon = ICONS[name];
  return <Icon className={className} aria-hidden />;
}
