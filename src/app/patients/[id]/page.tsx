"use client";

import { Sidebar } from "@/components/layout/sidebar";
import { Header } from "@/components/layout/header";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ArrowLeft, FileText } from "lucide-react";
import Link from "next/link";

export default function PatientDetailPage({ params }: { params: { id: string } }) {
  const { id } = params;

  return (
    <div className="flex h-screen">
      <Sidebar />
      <div className="flex-1 flex flex-col overflow-hidden">
        <Header />
        <main className="flex-1 overflow-y-auto p-6 space-y-6">
          <div className="flex items-center gap-4">
            <Link href="/patients">
              <Button variant="ghost" size="sm">
                <ArrowLeft className="h-4 w-4 mr-1" /> Back
              </Button>
            </Link>
            <h2 className="text-xl font-semibold text-gray-900">Patient Details</h2>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <Card className="lg:col-span-1">
              <CardHeader>
                <h3 className="text-sm font-semibold text-gray-900">Patient Info</h3>
              </CardHeader>
              <CardContent className="space-y-3 text-sm">
                <div><span className="text-gray-500">Name:</span> Emma Johnson</div>
                <div><span className="text-gray-500">DOB:</span> 2021-03-15</div>
                <div><span className="text-gray-500">Guardian:</span> Sarah Johnson</div>
                <div><span className="text-gray-500">Contact:</span> (555) 123-4567</div>
                <div><span className="text-gray-500">ID:</span> {id}</div>
              </CardContent>
            </Card>

            <Card className="lg:col-span-2">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-semibold text-gray-900">Visit History</h3>
                  <Button size="sm">+ New Visit</Button>
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {[1, 2, 3].map((v) => (
                    <div key={v} className="flex items-center justify-between border-b border-gray-100 pb-3 last:border-0">
                      <div>
                        <p className="text-sm font-medium text-gray-900">Visit #{v}</p>
                        <p className="text-xs text-gray-500">2024-06-{10 + v} • Dr. Smith</p>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="text-xs bg-green-50 text-green-700 px-2 py-1 rounded">Completed</span>
                        <Button variant="ghost" size="sm">
                          <FileText className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </main>
      </div>
    </div>
  );
}
