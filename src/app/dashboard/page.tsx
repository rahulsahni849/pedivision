"use client";

import { Sidebar } from "@/components/layout/sidebar";
import { Header } from "@/components/layout/header";
import { StatsCards } from "@/components/dashboard/stats-cards";
import { PatientQueue } from "@/components/dashboard/patient-queue";
import { RecentResults } from "@/components/dashboard/recent-results";
import { SessionStepper } from "@/components/layout/session-stepper";

export default function DashboardPage() {
  return (
    <div className="flex h-screen">
      <Sidebar />
      <div className="flex-1 flex flex-col overflow-hidden">
        <Header />
        <SessionStepper />
        <main className="flex-1 overflow-y-auto p-6 space-y-6">
          <StatsCards />
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <PatientQueue />
            <RecentResults />
          </div>
        </main>
      </div>
    </div>
  );
}
