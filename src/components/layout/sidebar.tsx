"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { isFeatureEnabled } from "@/lib/features";
import { useAuthStore } from "@/stores/auth-store";
import {
  LayoutDashboard,
  Users,
  Stethoscope,
  Monitor,
  Settings,
  FileText,
  Calendar,
  ClipboardPlus,
  Package,
  Eye,
  Lock,
} from "lucide-react";

interface NavItem {
  href: string;
  label: string;
  icon: typeof LayoutDashboard;
  featureKey?: string;
}

const allNavItems: NavItem[] = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/patients", label: "Patients", icon: Users, featureKey: "emr-basic" },
  { href: "/appointments", label: "Appointments", icon: Calendar, featureKey: "appointments" },
  { href: "/test", label: "Tests", icon: Stethoscope },
  { href: "/emr", label: "EMR Records", icon: ClipboardPlus, featureKey: "emr-full" },
  { href: "/calibration", label: "Calibration", icon: Monitor },
  { href: "/reports", label: "Reports", icon: FileText, featureKey: "reports-basic" },
  { href: "/settings", label: "Settings", icon: Settings },
];

export function Sidebar() {
  const pathname = usePathname();
  const user = useAuthStore((s) => s.user);
  const tier = user?.packageTier || "free";

  const visibleItems = allNavItems.filter((item) => {
    if (!item.featureKey) return true;
    return isFeatureEnabled(item.featureKey, tier as any);
  });

  return (
    <aside className="flex h-screen w-64 flex-col border-r border-gray-200 bg-white">
      <div className="flex items-center gap-2 px-6 py-5 border-b border-gray-100">
        <Eye className="h-7 w-7 text-clinical-600" />
        <div className="flex flex-col">
          <span className="text-lg font-bold text-gray-900 leading-tight">PediVision</span>
          <span className="text-[.6rem] uppercase tracking-widest font-bold text-clinical-500">
            {tier === "enterprise" ? "Enterprise" : tier === "pro" ? "Professional" : tier === "basic" ? "Basic" : "Free"}
          </span>
        </div>
      </div>

      <nav className="flex-1 space-y-1 px-3 py-4 overflow-y-auto">
        {visibleItems.map((item) => {
          const Icon = item.icon;
          const active = pathname === item.href || pathname.startsWith(item.href + "/");
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors",
                active
                  ? "bg-clinical-50 text-clinical-700"
                  : "text-gray-600 hover:bg-gray-50 hover:text-gray-900"
              )}
            >
              <Icon className="h-5 w-5 flex-shrink-0" />
              <span>{item.label}</span>
            </Link>
          );
        })}
      </nav>

      <div className="border-t border-gray-100 px-4 py-3 space-y-2">
        <Link
          href="/settings?tab=package"
          className="flex items-center gap-2 text-xs text-gray-500 hover:text-clinical-600 transition-colors"
        >
          <Package className="h-3.5 w-3.5" />
          <span>Current plan: <span className="font-semibold capitalize">{tier}</span></span>
        </Link>
        <div className="flex items-center gap-3">
          <div className="h-8 w-8 rounded-full bg-clinical-100 flex items-center justify-center flex-shrink-0">
            <span className="text-sm font-medium text-clinical-700">
              {user?.name?.split(" ").map((n) => n[0]).join("") || "DR"}
            </span>
          </div>
          <div className="text-sm min-w-0">
            <p className="font-medium text-gray-900 truncate">{user?.name || "Dr. Smith"}</p>
            <p className="text-xs text-gray-500 capitalize">{user?.role || "clinician"}</p>
          </div>
        </div>
      </div>
    </aside>
  );
}
