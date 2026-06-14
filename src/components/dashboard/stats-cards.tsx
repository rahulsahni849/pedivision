"use client";

import { Card, CardContent } from "@/components/ui/card";
import { Users, Activity, AlertTriangle, Eye } from "lucide-react";

const stats = [
  {
    label: "Patients Today",
    value: "12",
    icon: Users,
    color: "text-blue-600",
    bg: "bg-blue-50",
  },
  {
    label: "Tests Completed",
    value: "28",
    icon: Activity,
    color: "text-green-600",
    bg: "bg-green-50",
  },
  {
    label: "Referrals Flagged",
    value: "3",
    icon: AlertTriangle,
    color: "text-red-600",
    bg: "bg-red-50",
  },
  {
    label: "Avg. VA Score",
    value: "20/30",
    icon: Eye,
    color: "text-clinical-600",
    bg: "bg-clinical-50",
  },
];

export function StatsCards() {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      {stats.map((stat) => {
        const Icon = stat.icon;
        return (
          <Card key={stat.label}>
            <CardContent className="flex items-center gap-4 py-4">
              <div className={`rounded-lg p-3 ${stat.bg}`}>
                <Icon className={`h-6 w-6 ${stat.color}`} />
              </div>
              <div>
                <p className="text-sm text-gray-500">{stat.label}</p>
                <p className="text-2xl font-bold text-gray-900">{stat.value}</p>
              </div>
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
}
