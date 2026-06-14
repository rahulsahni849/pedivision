"use client";

import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { ArrowUpRight } from "lucide-react";

const results = [
  { patient: "Emma Johnson", test: "Tumbling E", result: "20/25", date: "Today", flag: false },
  { patient: "Liam Brown", test: "PLT Grating", result: "6 cpd", date: "Today", flag: true },
  { patient: "Sophia Davis", test: "Color Vision", result: "Normal", date: "Yesterday", flag: false },
  { patient: "Noah Wilson", test: "Stereopsis", result: "60 arc sec", date: "Yesterday", flag: false },
];

export function RecentResults() {
  return (
    <Card>
      <CardHeader>
        <h3 className="text-sm font-semibold text-gray-900">Recent Results</h3>
      </CardHeader>
      <CardContent className="p-0">
        <div className="divide-y divide-gray-100">
          {results.map((r, i) => (
            <div key={i} className="flex items-center justify-between px-6 py-3">
              <div className="flex items-center gap-3">
                {r.flag && (
                  <div className="h-2 w-2 rounded-full bg-red-500" title="Referral flagged" />
                )}
                <div>
                  <p className="text-sm font-medium text-gray-900">{r.patient}</p>
                  <p className="text-xs text-gray-500">{r.test}</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <span className={`text-sm font-semibold ${r.flag ? 'text-red-600' : 'text-green-600'}`}>
                  {r.result}
                </span>
                <ArrowUpRight className="h-3 w-3 text-gray-400" />
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
