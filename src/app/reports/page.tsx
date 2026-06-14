"use client";

import { Sidebar } from "@/components/layout/sidebar";
import { Header } from "@/components/layout/header";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { FileText, Download, Eye } from "lucide-react";

const reports = [
  { id: "R-001", patient: "Emma Johnson", date: "2024-06-14", type: "Full Suite", status: "Ready" },
  { id: "R-002", patient: "Liam Brown", date: "2024-06-13", type: "PLT", status: "Ready" },
  { id: "R-003", patient: "Sophia Davis", date: "2024-06-10", type: "Tumbling E + Color", status: "Generating" },
];

export default function ReportsPage() {
  return (
    <div className="flex h-screen">
      <Sidebar />
      <div className="flex-1 flex flex-col overflow-hidden">
        <Header />
        <main className="flex-1 overflow-y-auto p-6 space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-semibold text-gray-900">Clinical Reports</h2>
            <Button variant="outline">
              <Download className="h-4 w-4 mr-2" /> Export All
            </Button>
          </div>

          <Card>
            <CardContent className="p-0">
              <div className="divide-y divide-gray-100">
                {reports.map((report) => (
                  <div
                    key={report.id}
                    className="flex items-center justify-between px-6 py-4 hover:bg-gray-50"
                  >
                    <div className="flex items-center gap-4">
                      <FileText className="h-5 w-5 text-gray-400" />
                      <div>
                        <p className="text-sm font-medium text-gray-900">{report.patient}</p>
                        <p className="text-xs text-gray-500">
                          {report.id} • {report.date} • {report.type}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className={`text-xs px-2 py-1 rounded-full ${
                        report.status === "Ready" ? "bg-green-50 text-green-700" : "bg-yellow-50 text-yellow-700"
                      }`}>
                        {report.status}
                      </span>
                      <Button variant="ghost" size="sm">
                        <Eye className="h-4 w-4" />
                      </Button>
                      <Button variant="ghost" size="sm">
                        <Download className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </main>
      </div>
    </div>
  );
}
